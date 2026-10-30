# Exact 2.0.6 operation contract review

2026-10-30, permanent Windows host. Source: bounded GETs of installed 2.0.6 and
non-executing review of its exact official executable. Publisher reference:
[2.0.6 release](https://github.com/fqgate/FQGate-releases/releases/tag/fqgate-v2.0.6).
No authentication POST, Source CRUD or trading operation was used.

## Reviewed operation semantics

| Boundary              | 2.0.6 evidence                                                                                                             | Bridge decision                                                                                                                             |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Version/health        | Required product/version/api_version/platform/architecture; health status ready                                            | Exact 2.0.6/windows/x86_64; health ready, checked again after lookup                                                                        |
| Source inventory      | Source ID/provider/number, optional worker PID, restart count and session; ready does not mean logged in                   | Require safe unique IDs, positive PID, ready tonghuashun and exactly one connected source; never use native defaults                        |
| Account               | AccountView descriptor/snapshot; saved login and observed_at remain observations                                           | Independently check connected account. No restore, logout, saved-login modification or invented epoch                                       |
| Search                | GET /v2/instruments/search, query plus private instance header; optional market omitted searches XSHG/XSHE/XBEI            | Existing six-digit input and exact-code filtering; strict code/message/data, coverage, row count, data_state and 16-item/64-KiB bounds      |
| Search errors         | Explicit unsupported capability/parameter, protocol response limits, login/permission and cancellation/backpressure errors | Only existing login/permission normalization; other failures remain bounded errors without retries, protocol fallback or response splitting |
| Authentication        | Discriminated app_qr_begin and app_qr_poll with positive flow_id; generic result data remains extensible                   | Only those two existing commands; no other action enabled by discovery                                                                      |
| QR pending/completion | New bundled UI retains waiting_for_scan, waiting_for_confirmation, image/media/flow fields and connected=true completion   | Preserve strict decoding, canonical Base64, sampled account/worker/peer checks, private numeric handle and public Bridge UUID               |
| QR terminals          | Bundled UI has terminal code set {1003,3014}; same executable contains exact expired/replaced/no-pending messages          | Code plus exact message required; no code-only inference, native automatic QR retry/refresh not copied                                      |

The selected operations still fit the existing defensive parsers. The fingerprints
include descriptions, examples and referenced schemas as well as wire structure;
both differ from 2.0.5. There is no retained full old runtime document, so this
review does not claim a complete two-document diff or that changes are merely
editorial. It reviews the new complete selected contracts against the prior Bridge
requirements, then repeats the same synthetic negative/race/permission suite for
each exact version. Raw runtime OpenAPI/account replies are not persisted.

## Exact evidence pins

The new profile in `src/fqgate/v2/operation-profile.ts` independently pins:

- executable: 58,236,416 bytes, SHA-256
  f69ab04f75c6b2b20e1776aad3cec51c0b4df4658aaf46fd05367f4ec857e8eb;
- nine-file tree: e98a9ce676a3f149cd0abee6de3b9248d3f4b601621a282819a466079120fd42;
- lookup scope: 617ac95aa71962842c9b552682e70459f00a5cd61147bb10557b95c7b9092ec6;
- QR scope: 7523bf89456396cdb6be5456692bf945c799dff8c7de434ab080843de1131cb7;
- installed UI bundle bytes [46434771, 46456620):
  d488bb353be3ca565bc5d809cb9726d0a512a33caafe180e1f641e4239f0acec;
- installed localApi-C9hKEk-X.js bytes [44195775, 44199675):
  9214dff802e03716afe1c15ca9f646ba61023e15061b48251cfcd8a4c2482a8c.

The complete old profile and default adapter behavior remain 2.0.5. Runtime
selects a reviewed profile from private installed state and fences it against
native payload, version, contract and process identity. An unknown version is
denied. QR bindings retain their starting version; a profile change invalidates
the flow even if native flow numbers happen to coincide. New 2.0.6 process records
must match native UTC creation to all seven fractional digits, remain byte-stable
and retain identical installed state through the identity check.

## Initial native blockers (historical)

The runtime record from the previous launch is stale after the process stopped.
It is retained unchanged. Windows CIM and independent GetExtendedTcpTable both
return numeric state 0 for the responding 17281 endpoint. This is not accepted as
MIB_TCP_STATE_LISTEN=2 ([Microsoft definition](https://learn.microsoft.com/en-us/windows/win32/api/tcpmib/ns-tcpmib-mib_tcprow_owner_pid)). Do not replace the listener gate with a successful HTTP GET,
delete the record from a diagnostic or adopt a new PID automatically.

Real lookup requires a trusted native identity and a connected account. Real QR,
remote service-token acceptance, account epoch and multi-account isolation remain
separate from static/client/fixture evidence. Global lifecycle compatibility and
all financial endpoints remain unchanged.

## Subsequent native and selected-session continuation

The administrator reproduced the CIM limitation. The reviewed alternate
[Windows native LISTENER-only authority](windows-listener-authority-20261030.md)
now verifies both address families and stable owner creation. The stale record
was privately retained before exclusive creation of the exact already-started
2.0.6 record; installed state was unchanged. The user explicitly confirmed
continuing the connected existing instance 3; only qrV2.instanceNumber changed
from 1 to 3, with all other config fields retained and the original backed up.

Exact 2.0.6 status now derives health/session from that verified selected Source,
not the legacy default alias. HTTP service ready and connected account do not
prove provider network/query readiness: networkReady and unknown L2/subscription
fields remain null. Global lifecycle qualification remains separate. Old 2.0.5
and v1 status semantics are preserved. No authentication command is involved.
