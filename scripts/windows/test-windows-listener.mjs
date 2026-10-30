import process from "node:process";
import { Buffer } from "node:buffer";
import { createServer } from "node:net";
import { isAbsolute, join } from "node:path";
import { pathToFileURL } from "node:url";
const directory = process.argv[2];
if (
  process.platform !== "win32" ||
  !directory ||
  !isAbsolute(directory) ||
  process.argv.length !== 3
)
  throw Error("ABSOLUTE_WINDOWS_COMPILED_DIRECTORY_REQUIRED");
const { FQGATE_LISTENER_COMMAND } = await import(
  pathToFileURL(join(directory, "fqgate/process/windows-listener.js")).href
);
const { ChildProcessRunner } = await import(
  pathToFileURL(join(directory, "fqgate/process/runner.js")).href
);
const runner = new ChildProcessRunner();
let count = 0;
for (const mode of ["loopback", "wildcard", "ipv6", "duplicate"]) {
  const servers = [];
  const listen = async (host, port = 0) => {
    const s = createServer((c) => c.destroy());
    servers.push(s);
    await new Promise((ok, no) => s.once("error", no).listen({ host, port, ipv6Only: true }, ok));
    return s.address().port;
  };
  try {
    const port = await listen(
      mode === "wildcard" ? "0.0.0.0" : mode === "ipv6" ? "::1" : "127.0.0.1",
    );
    if (mode === "duplicate") await listen("::1", port);
    const r = await runner.run(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        FQGATE_LISTENER_COMMAND.replaceAll("17281", String(port)),
      ],
      { timeoutMs: 10000, maxOutputBytes: 8192 },
    );
    if (r.timedOut || r.truncated || (r.exitCode === 0) !== (mode === "loopback"))
      throw Error("NATIVE_LISTENER_FIXTURE_FAILED");
    if (mode !== "loopback" && !r.stderr.includes("LISTENER_NOT_EXCLUSIVE_LOOPBACK"))
      throw Error("NATIVE_LISTENER_DENIAL_REASON_INVALID");
    if (mode === "loopback") {
      const v = JSON.parse(r.stdout);
      if (
        v.provider !== "TCP_TABLE_OWNER_PID_LISTENER" ||
        v.owner.pid !== process.pid ||
        v.listeners.length !== 1 ||
        v.listeners[0].port !== port ||
        JSON.stringify(v.families) !== "[2,23]"
      )
        throw Error("NATIVE_OWNER_FIXTURE_FAILED");
    }
    count++;
  } finally {
    await Promise.all(
      servers.filter((s) => s.listening).map((s) => new Promise((ok) => s.close(ok))),
    );
  }
}
// A real socket that is only bound must not appear in the native LISTENER query.
const encoded = Buffer.from(FQGATE_LISTENER_COMMAND, "utf8").toString("base64");
const boundCommand = `$ErrorActionPreference='Stop';$s=New-Object Net.Sockets.Socket ([Net.Sockets.AddressFamily]::InterNetwork),([Net.Sockets.SocketType]::Stream),([Net.Sockets.ProtocolType]::Tcp);try{$s.Bind((New-Object Net.IPEndPoint ([Net.IPAddress]::Loopback),0));$c=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${encoded}')).Replace('17281',[string]$s.LocalEndPoint.Port);&([scriptblock]::Create($c))}finally{$s.Dispose()}`;
const b = await runner.run(
  "powershell.exe",
  ["-NoProfile", "-NonInteractive", "-Command", boundCommand],
  { timeoutMs: 10000, maxOutputBytes: 8192 },
);
if (
  b.exitCode === 0 ||
  b.timedOut ||
  b.truncated ||
  !b.stderr.includes("LISTENER_NOT_EXCLUSIVE_LOOPBACK")
)
  throw Error("BOUND_SOCKET_MUST_NOT_PASS_LISTENER_GATE");
count++;
process.stdout.write(
  `PASS real Windows listener controls ${count}/${count}; temporary sockets closed; no FQGate authentication requests\n`,
);
