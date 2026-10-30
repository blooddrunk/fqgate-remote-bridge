# Exact FQGate 2.0.6 compatibility maintenance

User authorization on 2026-10-30: 开始处理兼容性, following the permanent native
2.0.6 upgrade. Implement version/artifact-specific compatibility for the existing
lookup and review the existing QR/session contract. Preserve v1 and exact 2.0.5.

Read runtime OpenAPI and installed client bytes without authentication mutation.
Record structural/semantic changes before allowing the new contract. Pin the
exact executable, complete payload and operation contracts; never accept arbitrary
2.x versions, self-declared versions or runtime-discovered operations as authority.

Preserve single-connected-source selection, caller permissions, Host/JWT/Origin
checks and private native identifiers. No Source CRUD, Saved Login restore, real
QR begin/poll, account switch, financial operation, Cloudflare write, automatic
restart or global lifecycle qualification. LIVE_MULTI_ACCOUNT_ISOLATION_NOT_QUALIFIED.

Use the permanent Windows checkout, stage builds outside all served outputs and
retain existing artifacts/configuration. Existing authorization covers native
startup for inspection; live QR requires a separate explicit instruction. Complete
engineering and local read-only checks first. Report unavailable credentials,
login, process identity and real provider checks independently from fixture PASS.

Acceptance: version-scoped schema review, negative/race/old-version and four-context
regressions, typecheck/lint/build, import audit, Windows native identity/read-only
preflight, and an understandable Chinese manual procedure for remaining steps.

Follow-up: the operator's elevated check reproduced the state anomaly. Native
LISTENER-only table authority and fixed-process record refresh are reviewed in
`docs/plans/windows-listener-authority-20261030.md`. The operator then explicitly
confirmed continuing instance 3. Back up configuration and change only the private
QR target from 1 to 3; do not reauthenticate or switch accounts. Selected 2.0.6
health/session must agree without inferring network availability from login.
