import { BridgeError, ERROR_CODES } from "../../shared/errors.js";
import type { ProcessRunner } from "./types.js";

/** LISTENER-only IPv4 + IPv6 tables, not the inconsistent ALL/CIM state projection. */
export const FQGATE_LISTENER_COMMAND = String.raw`
$ErrorActionPreference='Stop';
Add-Type -TypeDefinition @'
using System;
using System.Net;
using System.Runtime.InteropServices;
using System.Collections.Generic;
public static class FqgateListenerTable {
 public sealed class Row { public int family,port,rawState,pid; public string address; }
 [DllImport("iphlpapi.dll", SetLastError=true)]
 static extern uint GetExtendedTcpTable(IntPtr table,ref int size,bool order,int family,int tableClass,uint reserved);
 public static Row[] Read() {
  var rows=new List<Row>();
  foreach(int family in new int[]{2,23}) {
   int size=0;uint code=GetExtendedTcpTable(IntPtr.Zero,ref size,false,family,3,0);
   if(code!=122||size<4||size>16777216)throw new Exception("TCP_TABLE_SIZE");
   IntPtr buffer=Marshal.AllocHGlobal(size);
   try {
    code=GetExtendedTcpTable(buffer,ref size,false,family,3,0);if(code!=0)throw new Exception("TCP_TABLE_READ");
    int count=Marshal.ReadInt32(buffer),stride=family==2?24:56;
    if(count<0||count>65536||4L+count*(long)stride>size)throw new Exception("TCP_TABLE_BOUNDS");
    for(int i=0;i<count;i++) {
     IntPtr p=IntPtr.Add(buffer,4+i*stride);int raw=Marshal.ReadInt32(p,family==2?8:20);
     int port=((raw&255)<<8)|((raw>>8)&255);if(port!=17281)continue;
     string address;
     if(family==2)address=new IPAddress((long)(uint)Marshal.ReadInt32(p,4)).ToString();
     else {byte[] b=new byte[16];Marshal.Copy(p,b,0,16);address=new IPAddress(b,(long)(uint)Marshal.ReadInt32(p,16)).ToString();}
     rows.Add(new Row{family=family,port=port,address=address,rawState=Marshal.ReadInt32(p,family==2?0:48),pid=Marshal.ReadInt32(p,family==2?20:52)});
     if(rows.Count>128)throw new Exception("TCP_TABLE_LIMIT");
    }
   }finally{Marshal.FreeHGlobal(buffer);}
  }
  return rows.ToArray();
 }
}
'@;
function Read-Owner($rows) {
 if($rows.Count -ne 1 -or $rows[0].family -ne 2 -or $rows[0].address -cne '127.0.0.1' -or $rows[0].pid -le 0){throw 'LISTENER_NOT_EXCLUSIVE_LOOPBACK'};
 $p=Get-CimInstance Win32_Process -Filter ('ProcessId = '+$rows[0].pid);
 if(-not $p.ExecutablePath -or -not $p.CreationDate){throw 'OWNER_UNREADABLE'};
 [pscustomobject]@{pid=[int]$p.ProcessId;path=$p.ExecutablePath;created=$p.CreationDate.ToUniversalTime().ToString('o')}
};
$first=@([FqgateListenerTable]::Read());$owner=Read-Owner $first;
$second=@([FqgateListenerTable]::Read());$ownerAfter=Read-Owner $second;
[pscustomobject]@{provider='TCP_TABLE_OWNER_PID_LISTENER';families=@(2,23);listeners=$first;listenersAfter=$second;owner=$owner;ownerAfter=$ownerAfter}|ConvertTo-Json -Depth 4 -Compress
`;

interface Listener {
  family: number;
  port: number;
  address: string;
  rawState: number;
  pid: number;
}
export interface WindowsListenerOwner {
  readonly pid: number;
  readonly path: string;
  readonly created: string;
}
function record(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw Error();
  return v as Record<string, unknown>;
}
function listener(v: unknown): Listener {
  if (!Array.isArray(v) || v.length !== 1) throw Error();
  const r = record(v[0]);
  if (
    r.family !== 2 ||
    r.port !== 17281 ||
    r.address !== "127.0.0.1" ||
    !Number.isSafeInteger(r.rawState) ||
    Number(r.rawState) < 0 ||
    Number(r.rawState) > 2147483647 ||
    !Number.isSafeInteger(r.pid) ||
    Number(r.pid) <= 0 ||
    Number(r.pid) > 2147483647
  )
    throw Error();
  return {
    family: 2,
    port: 17281,
    address: "127.0.0.1",
    rawState: Number(r.rawState),
    pid: Number(r.pid),
  };
}
function owner(v: unknown, expectedPid: number): WindowsListenerOwner {
  const p = record(v);
  if (
    p.pid !== expectedPid ||
    typeof p.path !== "string" ||
    p.path.length < 1 ||
    p.path.length > 4096 ||
    /[\p{Cc}\p{Cf}]/u.test(p.path) ||
    typeof p.created !== "string" ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{7}Z$/.test(p.created) ||
    !Number.isFinite(Date.parse(p.created))
  )
    throw Error();
  return { pid: expectedPid, path: p.path, created: p.created };
}
/** Authority is the documented LISTENER-only query, never a raw state or HTTP result. */
export async function readWindowsFqgateListener(
  runner: ProcessRunner,
): Promise<WindowsListenerOwner> {
  try {
    const r = await runner.run(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-Command", FQGATE_LISTENER_COMMAND],
      { timeoutMs: 5000, maxOutputBytes: 8192 },
    );
    if (r.exitCode !== 0 || r.timedOut || r.truncated) throw Error();
    const v = record(JSON.parse(r.stdout));
    if (v.provider !== "TCP_TABLE_OWNER_PID_LISTENER" || JSON.stringify(v.families) !== "[2,23]")
      throw Error();
    const before = listener(v.listeners),
      after = listener(v.listenersAfter);
    const first = owner(v.owner, before.pid),
      last = owner(v.ownerAfter, after.pid);
    if (JSON.stringify(first) !== JSON.stringify(last)) throw Error();
    return first;
  } catch {
    throw new BridgeError(
      ERROR_CODES.PROCESS_IDENTITY_MISMATCH,
      "Exclusive native loopback listener/owner could not be verified",
    );
  }
}
