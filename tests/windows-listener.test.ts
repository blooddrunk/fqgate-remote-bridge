import { describe, expect, it, vi } from "vitest";
import { readWindowsFqgateListener } from "../src/fqgate/process/windows-listener.js";
function fixture() {
  const owner = {
    pid: 123,
    path: "C:\\fixture\\FQGate.exe",
    created: "2026-10-30T06:20:30.8550280Z",
  };
  const row = { family: 2, port: 17281, address: "127.0.0.1", rawState: 0, pid: 123 };
  const value = {
    provider: "TCP_TABLE_OWNER_PID_LISTENER",
    families: [2, 23],
    listeners: [{ ...row }],
    listenersAfter: [{ ...row }],
    owner: { ...owner },
    ownerAfter: { ...owner },
  };
  const f = {
    exitCode: 0 as number | null,
    stdout: "",
    stderr: "private-native-error",
    timedOut: false,
    truncated: false,
  };
  const run = vi.fn(async () => ({ ...f, stdout: f.stdout || JSON.stringify(value) }));
  return { value, f, run, owner, row };
}
describe("Windows LISTENER-only native table authority", () => {
  it("requires one stable IPv4 loopback LISTEN owner across both native tables", async () => {
    const f = fixture();
    await expect(readWindowsFqgateListener({ run: f.run })).resolves.toEqual(f.owner);
    expect(f.run.mock.calls[0]).toHaveLength(3);
  });
  it.each([
    "absent",
    "wildcard",
    "lan",
    "ipv6",
    "duplicate",
    "untrustedQuery",
    "partialFamily",
    "invalidRawField",
    "established",
    "port",
    "badPid",
    "ownerPid",
    "ownerPath",
    "ownerCreation",
    "pidRace",
    "creationRace",
    "missingTable",
    "json",
    "timeout",
    "truncated",
    "exit",
  ])("fails closed for %s", async (kind) => {
    const f = fixture(),
      r = f.value.listeners[0]!;
    if (kind === "absent") f.value.listeners = [];
    if (kind === "wildcard") r.address = "0.0.0.0";
    if (kind === "lan") r.address = "192.0.2.1";
    if (kind === "ipv6") f.value.listeners.push({ ...f.row, family: 23, address: "::1" });
    if (kind === "duplicate") f.value.listeners.push({ ...f.row });
    if (kind === "untrustedQuery") f.value.provider = "TCP_TABLE_OWNER_PID_ALL";
    if (kind === "partialFamily") f.value.families = [2];
    if (kind === "invalidRawField") r.rawState = -1;
    if (kind === "established") {
      r.rawState = 5;
      f.value.provider = "TCP_TABLE_OWNER_PID_CONNECTIONS";
    }
    if (kind === "port") r.port = 17282;
    if (kind === "badPid") r.pid = 0;
    if (kind === "ownerPid") f.value.owner.pid++;
    if (kind === "ownerPath") f.value.owner.path = "private\npath";
    if (kind === "ownerCreation") f.value.owner.created = "2026-10-30T06:20:30.855Z";
    if (kind === "pidRace") {
      f.value.ownerAfter.pid++;
      f.value.listenersAfter[0]!.pid++;
    }
    if (kind === "creationRace") f.value.ownerAfter.created = "2026-10-30T06:20:30.8550281Z";
    if (kind === "missingTable")
      (f.value as unknown as Record<string, unknown>).listenersAfter = undefined;
    if (kind === "json") f.f.stdout = "not-json";
    if (kind === "timeout") f.f.timedOut = true;
    if (kind === "truncated") f.f.truncated = true;
    if (kind === "exit") f.f.exitCode = 4;
    const error = await readWindowsFqgateListener({ run: f.run }).catch((e) => e);
    expect(error).toMatchObject({ code: "PROCESS_IDENTITY_MISMATCH" });
    expect(String(error)).not.toContain("private");
  });
});
