import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { v2OperationProfile } from "../src/fqgate/v2/operation-profile.js";
import { createFqgateLayout } from "../src/fqgate/install/layout.js";
import { verifyV2LookupIdentity } from "../src/fqgate/market/v2-identity.js";
import * as tree from "../src/fqgate/v2/directory-transaction.js";

const roots: string[] = [];
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  await Promise.all(roots.splice(0).map((p) => rm(p, { recursive: true, force: true })));
});
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "fqgate206-identity-"));
  roots.push(root);
  const layout = createFqgateLayout(root),
    profile = v2OperationProfile("2.0.6");
  await mkdir(layout.currentDirectory, { recursive: true });
  const state = {
    schemaVersion: 1,
    active: {
      version: profile.version,
      fileName: "FQGate.exe",
      size: profile.executableBytes,
      sha256: profile.executableSha256,
    },
    lastActivation: "succeeded",
    updatedAt: "2026-10-30T03:45:35.433Z",
  };
  const record = {
    pid: 123,
    executablePath: layout.currentExecutable,
    startedAt: "2026-10-30T03:45:35.4335430Z",
  };
  const native = { pid: record.pid, path: record.executablePath, created: record.startedAt };
  await writeFile(layout.stateFile, JSON.stringify(state));
  await writeFile(layout.processFile, JSON.stringify(record));
  vi.stubGlobal("process", { ...process, platform: "win32" });
  vi.spyOn(tree, "payloadTreeHash").mockResolvedValue(profile.treeSha256);
  const mutate = vi.fn(async () => {});
  const run = vi.fn(async () => {
    await mutate();
    return {
      exitCode: 0,
      stdout: JSON.stringify({
        provider: "TCP_TABLE_OWNER_PID_LISTENER",
        families: [2, 23],
        listeners: [{ family: 2, port: 17281, address: "127.0.0.1", rawState: 0, pid: native.pid }],
        listenersAfter: [
          { family: 2, port: 17281, address: "127.0.0.1", rawState: 0, pid: native.pid },
        ],
        owner: native,
        ownerAfter: native,
      }),
      stderr: "",
      timedOut: false,
      truncated: false,
    };
  });
  return { layout, state, record, native, run, mutate };
}
describe("exact 2.0.6 operation identity", () => {
  it.each([undefined, null, "2.0.7", "2.1.0", "2.0.6+other", {}, "__proto__"])(
    "denies unreviewed profile %j",
    (version) => {
      expect(() => v2OperationProfile(version)).toThrow();
    },
  );
  it("does not mix exact old/new artifacts or operation evidence", () => {
    const old = v2OperationProfile("2.0.5"),
      next = v2OperationProfile("2.0.6");
    for (const key of [
      "executableSha256",
      "treeSha256",
      "lookupFingerprint",
      "qrFingerprint",
    ] as const)
      expect(next[key]).not.toBe(old[key]);
  });
  it("accepts exact native creation without changing state or process records", async () => {
    const f = await fixture(),
      before = await readFile(f.layout.processFile);
    await expect(verifyV2LookupIdentity(f.layout, { run: f.run }, "2.0.6")).resolves.toMatch(
      /^[a-f0-9]{64}$/,
    );
    expect(await readFile(f.layout.processFile)).toEqual(before);
    expect(f.run.mock.calls[0]).toHaveLength(3);
  });
  it.each([
    "stalePid",
    "pidReuse",
    "subMillisecondReuse",
    "truncatedCreation",
    "recordRace",
    "stateRace",
    "oldTree",
    "oldArtifact",
    "unknownListener",
  ])("rejects %s without record adoption", async (kind) => {
    const f = await fixture();
    if (kind === "stalePid") f.native.pid++;
    if (kind === "pidReuse") f.native.created = "2026-10-30T03:45:36.4335430Z";
    if (kind === "subMillisecondReuse") f.native.created = "2026-10-30T03:45:35.4335431Z";
    if (kind === "truncatedCreation")
      await writeFile(
        f.layout.processFile,
        JSON.stringify({ ...f.record, startedAt: "2026-10-30T03:45:35.433Z" }),
      );
    if (kind === "recordRace")
      f.mutate.mockImplementation(async () => {
        await writeFile(f.layout.processFile, JSON.stringify({ ...f.record, pid: 456 }));
      });
    if (kind === "stateRace")
      f.mutate.mockImplementation(async () => {
        await writeFile(
          f.layout.stateFile,
          JSON.stringify({ ...f.state, updatedAt: "2026-10-30T03:45:36.433Z" }),
        );
      });
    if (kind === "oldTree")
      vi.mocked(tree.payloadTreeHash).mockResolvedValue(v2OperationProfile("2.0.5").treeSha256);
    if (kind === "oldArtifact")
      await writeFile(
        f.layout.stateFile,
        JSON.stringify({
          ...f.state,
          active: { ...f.state.active, sha256: v2OperationProfile("2.0.5").executableSha256 },
        }),
      );
    if (kind === "unknownListener")
      f.run.mockResolvedValue({
        exitCode: 4,
        stdout: "",
        stderr: "",
        timedOut: false,
        truncated: false,
      });
    await expect(verifyV2LookupIdentity(f.layout, { run: f.run }, "2.0.6")).rejects.toMatchObject({
      code: "PROCESS_IDENTITY_MISMATCH",
    });
  });
});
