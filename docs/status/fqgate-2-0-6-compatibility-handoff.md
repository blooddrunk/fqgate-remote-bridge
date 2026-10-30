# Exact 2.0.6 compatibility handoff

2026-10-30 (Asia/Taipei). User authorized compatibility work after permanent
native upgrade. **Engineering implemented; native/real-account acceptance BLOCKED.**
`LIVE_MULTI_ACCOUNT_ISOLATION_NOT_QUALIFIED` remains unchanged.

## Delivered

One reviewed operation-profile registry keeps separate exact 2.0.5 and 2.0.6
executable, payload, lookup/QR fingerprints and bundled-client slices. Existing
lookup and QR/status adapters select the private installed version, fail closed
on unknown versions and retain old defaults. They preserve the single-connected
Source guard, time/response bounds, public DTOs, Host/JWT/Origin/CSRF checks and
existing context permissions. A version change invalidates a pending QR binding.

The 2.0.6 lookup identity also requires exact seven-fractional-digit native
creation, unchanged record bytes and unchanged installed state. There is no
automatic record adoption or removal in this new gate/preflight. v1, global
supportedRange/validatedVersions, update authority, financial routes, Cloudflare
and the production-unwired MP-1 Resolver remain unchanged.

[Contract/semantic review](../plans/fqgate206-operation-contract-review.md) records
new wire requirements and static client evidence. It does not claim a complete
old/new OpenAPI diff where no full old document was retained.

## Validation

| Check                                                                                     | Result                                                                                    |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Typecheck, lint, format, diff                                                             | PASS                                                                                      |
| Complete unit suite                                                                       | PASS, 989 tests / 39 files, includes both exact versions, v1 and four-context regressions |
| CLI TypeScript and production Bridge build                                                | PASS; isolated build directory, prior served artifact retained                            |
| Production/prototype import audit                                                         | PASS, 129 production files, zero Resolver/readiness-diagnostic imports                    |
| Windows PowerShell QR preflight behavior fixtures                                         | PASS, 28/28; fixtures only                                                                |
| New human launcher                                                                        | PASS, actual Windows PowerShell 5.1 parsing and full no-pause execution; UTF-8 BOM        |
| Native 2.0.6 version/health, both selected contract fingerprints, installed static client | PASS, bounded GET/static inspection                                                       |
| Native process record                                                                     | BLOCKED, RECORD_PID_STALE after prior process exit; not silently replaced                 |
| Native listener                                                                           | BLOCKED, LISTENER_STATE_UNKNOWN; CIM and Win32 table report state 0                       |
| Connected account                                                                         | BLOCKED, LOGIN_REQUIRED; no Source is connected                                           |
| Real lookup and QR readiness                                                              | BLOCKED, PROCESS_IDENTITY_MISMATCH; results are not fabricated with a fake identity       |
| Real QR begin/poll, phone/account, service-token remote acceptance                        | NOT EXECUTED                                                                              |
| Hosted CI and browser E2E                                                                 | SKIPPED for this local maintenance delivery; no UI change, not claimed as PASS            |

The final version-specific preflight executed four fixed GETs, zero POST/QR
commands and verified byte-identical config/state/process records before/after.
No raw OpenAPI/account/market response was saved. These request counters cover
the preflight, not autonomous native-program traffic.

## Local artifact and next action

Branch: `codex/fqgate206-compatibility`, continuing the preserved recovery branch
and unmerged MP-5 work. PR #27 remains open; this work does not merge it. Code and
docs are committed locally; no push, PR, merge or release is implied.

Staged artifact: `D:\code\research\fqgate-bridge-builds\compat206-20261030`.
CLI output is under `dist`, production output under `.output`; existing repo and
481db65 served output were not used as build destinations. This candidate has
**not replaced or started the permanent Bridge**. The old lifecycle status path
can remove stale records; do not start it merely to make the new check appear ready.

Current ordinary-token native launch used the exact permanent 2.0.6 with external
WebView data. It does not repair the stale previous record or grant future PID
adoption. The native listener gate remains strict; HTTP success is not proof of
an exclusive LISTEN owner. No firewall, security-software or OS-policy workaround
was applied.

The prepared desktop-folder entry `05-check-compatibility.cmd` runs a fresh
read-only receipt and prints three human-readable lines. Ask the operator to run
it as administrator to distinguish the token's observation view. Full steps and
the later original-account-only procedure are in the
[Chinese operator guide](../operations/windows-fqgate206-compatibility.md).

After trusted listener/creation evidence, safely preserve and refresh the stale
record before running a newly reviewed Bridge candidate. Only then proceed to
the explicitly approved original-account connection and real read-only lookup.
Real QR or another-account experimentation remains separately authorized.
Unsigned publisher trust, authenticated replay, full data rollback, Saved Login,
L2, native identity/epoch and multi-account isolation are not qualified here.

External build manifest, native reports and final delivery receipt are in
`D:\code\research\fqgate-recovery-20261030`; the receipt binds the local source
commit, staged file hashes, prior-build preservation and explicit test boundaries.
