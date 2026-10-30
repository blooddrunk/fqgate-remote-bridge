// Exact-version, GET-only inspection. No start/stop/adopt/repair or authentication commands.
import { readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import process from "node:process";
import { TextDecoder } from "node:util";

const args = process.argv.slice(2),
  options = {};
for (let i = 0; i < args.length; i += 2) {
  if (
    !["--compiled-directory", "--config", "--output"].includes(args[i]) ||
    !args[i + 1] ||
    options[args[i]]
  )
    throw Error("INVALID_ARGUMENTS");
  options[args[i]] = args[i + 1];
}
if (Object.keys(options).length !== 3 || Object.values(options).some((v) => !isAbsolute(v)))
  throw Error("THREE_ABSOLUTE_PATHS_REQUIRED");
const load = (p) => import(pathToFileURL(join(options["--compiled-directory"], p)).href);
const { loadConfig } = await load("config/config.js");
const { createFqgateLayout } = await load("fqgate/install/layout.js");
const { FetchHttpTransport } = await load("fqgate/release/http.js");
const { ChildProcessRunner } = await load("fqgate/process/runner.js");
const { verifyV2LookupIdentity } = await load("fqgate/market/v2-identity.js");
const { verifyV2QrIdentity } = await load("bridge/qr/v2-identity.js");
const { verifyInstalledQrClient, QR_CENSUS_CONTRACTS } = await load(
  "fqgate/diagnostics/qr-contract.js",
);
const { V2_LOOKUP_CONTRACTS, FqgateV2InstrumentLookup } = await load("fqgate/market/v2.js");
const { FqgateV2QrAdapter } = await load("bridge/qr/v2.js");
const { operationContractFingerprint } = await load("fqgate/market/contract.js");
const { v2OperationProfile } = await load("fqgate/v2/operation-profile.js");
const c = await loadConfig(options["--config"]),
  layout = createFqgateLayout(c.installDirectory),
  profile = v2OperationProfile("2.0.6"),
  runner = new ChildProcessRunner();
const protectedPaths = [options["--config"], layout.stateFile, layout.processFile];
const hash = (x) => createHash("sha256").update(x).digest("hex");
const snapshot = () =>
  Promise.all(
    protectedPaths.map(async (p) => {
      try {
        return hash(await readFile(p));
      } catch {
        return "UNREADABLE";
      }
    }),
  );
const before = await snapshot(),
  gates = [],
  counters = { get: 0, post: 0, qrBegin: 0, qrPoll: 0 };
const add = (id, status, reason) => gates.push({ id, status, reason });
const http = {
  request: async (url, opts) => {
    if (opts.method !== "GET") throw Error("GET_ONLY");
    counters.get++;
    return new FetchHttpTransport().request(url, opts);
  },
};
const check = async (id, run) => {
  try {
    await run();
    add(id, "PASS", "VERIFIED");
  } catch (e) {
    const reason =
      typeof e?.code === "string" && /^[A-Z_]{1,64}$/.test(e.code) ? e.code : "NOT_VERIFIED";
    add(id, "BLOCKED", reason);
  }
};
const get = async (path, maxBytes = 65536) => {
  const r = await http.request("http://127.0.0.1:17281" + path, {
    method: "GET",
    redirect: "error",
    timeoutMs: 5000,
    maxBytes,
  });
  if (r.status !== 200 || r.body.length > maxBytes) throw Error();
  return JSON.parse(new TextDecoder("utf8", { fatal: true }).decode(r.body));
};
await check("VERSION_HEALTH", async () => {
  const v = await get("/v2/system/version"),
    h = await get("/v2/system/health");
  if (v.version !== profile.version || v.product !== "FQGate" || h.status !== "ready")
    throw Error();
});
await check("SCOPED_CONTRACTS", async () => {
  const d = await get("/openapi.json", 4194304);
  if (
    operationContractFingerprint(d, V2_LOOKUP_CONTRACTS) !== profile.lookupFingerprint ||
    operationContractFingerprint(d, QR_CENSUS_CONTRACTS) !== profile.qrFingerprint
  )
    throw Error();
});
await check("INSTALLED_STATIC_CLIENT", () =>
  verifyInstalledQrClient(layout.currentExecutable, "2.0.6"),
);
await check("SOURCE_INVENTORY", async () => {
  const v = await get("/v2/source-instances");
  if (!Array.isArray(v.instances) || v.instances.length > 16) throw Error();
  const n = v.instances.filter((s) => s.session?.state === "connected").length;
  add(
    "CONNECTED_SOURCE_COUNT",
    n === 1 ? "PASS" : "BLOCKED",
    n === 0 ? "LOGIN_REQUIRED" : n === 1 ? "ONE_CONNECTED" : "MULTIPLE_CONNECTED",
  );
});
await check("PROCESS_RECORD", async () => {
  const record = JSON.parse(await readFile(layout.processFile, "utf8"));
  if (!Number.isSafeInteger(record.pid) || record.pid <= 0 || record.pid > 2147483647)
    throw Object.assign(Error(), { code: "RECORD_INVALID" });
  const result = await runner.run(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `$ErrorActionPreference='Stop';$p=Get-CimInstance Win32_Process -Filter 'ProcessId = ${record.pid}';if($null -eq $p){exit 4};[pscustomobject]@{path=$p.ExecutablePath;created=$p.CreationDate.ToUniversalTime().ToString('o')}|ConvertTo-Json -Compress`,
    ],
    { timeoutMs: 5000, maxOutputBytes: 4096 },
  );
  if (result.exitCode === 4) throw Object.assign(Error(), { code: "RECORD_PID_STALE" });
  if (result.exitCode !== 0 || result.timedOut || result.truncated) throw Error();
  const native = JSON.parse(result.stdout);
  if (
    typeof native.path !== "string" ||
    native.path.toLowerCase() !== layout.currentExecutable.toLowerCase() ||
    native.created !== record.startedAt
  )
    throw Object.assign(Error(), { code: "RECORD_IDENTITY_MISMATCH" });
});
await check("LISTENER_17281", async () => {
  const r = await runner.run(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      "$ErrorActionPreference='Stop';$l=@(Get-NetTCPConnection -LocalPort 17281);[pscustomobject]@{total=$l.Count;listenersTotal=@($l|Where-Object {$_.CimInstanceProperties['State'].Value -eq 2}).Count;strictListen=@($l|Where-Object {$_.CimInstanceProperties['State'].Value -eq 2 -and $_.LocalAddress -eq '127.0.0.1'}).Count;unknown=@($l|Where-Object {$_.CimInstanceProperties['State'].Value -eq 0}).Count}|ConvertTo-Json -Compress",
    ],
    { timeoutMs: 5000, maxOutputBytes: 4096 },
  );
  if (r.exitCode !== 0 || r.timedOut || r.truncated) throw Error();
  const l = JSON.parse(r.stdout);
  if (l.unknown > 0) throw Object.assign(Error(), { code: "LISTENER_STATE_UNKNOWN" });
  if (l.strictListen !== 1 || l.listenersTotal !== 1)
    throw Object.assign(Error(), { code: "LISTENER_NOT_EXCLUSIVE_LOOPBACK" });
});
await check("LOOKUP_PROCESS_LISTENER", () => verifyV2LookupIdentity(layout, runner, "2.0.6"));
await check("QR_PROCESS_PROFILE", () => verifyV2QrIdentity(layout, runner, "2.0.6"));
const version = async () => "2.0.6";
await check("QR_READ_ONLY_READINESS", () =>
  new FqgateV2QrAdapter({
    http,
    version,
    identity: () => verifyV2QrIdentity(layout, runner, "2.0.6"),
    ...(c.qrV2 === undefined ? {} : { instanceNumber: c.qrV2.instanceNumber }),
  }).inspect(),
);
await check("LOOKUP_SEMANTICS", () =>
  new FqgateV2InstrumentLookup({
    http,
    version,
    identity: () => verifyV2LookupIdentity(layout, runner, "2.0.6"),
  }).lookup({ code: "600000" }),
);
const after = await snapshot();
const preserved =
  before.every((v) => /^[a-f0-9]{64}$/.test(v)) && JSON.stringify(before) === JSON.stringify(after);
add(
  "PROTECTED_FILES",
  preserved ? "PASS" : "FAIL",
  preserved ? "UNCHANGED" : "CHANGED_OR_UNREADABLE",
);
const receipt = {
  schemaVersion: 1,
  utc: new Date().toISOString(),
  version: profile.version,
  gates,
  counters,
  rawResponsesPersisted: false,
  signatureVerified: false,
  multiAccount: "LIVE_MULTI_ACCOUNT_ISOLATION_NOT_QUALIFIED",
  result: gates.every((g) => g.status === "PASS") ? "PASS" : "BLOCKED",
};
const body = JSON.stringify(receipt, null, 2) + "\n";
await writeFile(options["--output"], body, { flag: "wx" });
await writeFile(options["--output"] + ".sha256", hash(body) + "\n", { flag: "wx" });
process.stdout.write(body);
process.exitCode = receipt.result === "PASS" ? 0 : 1;
