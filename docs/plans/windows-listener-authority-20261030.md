# Windows listener authority on the 2026-10-30 host

The administrator repeated the prepared read-only check: CIM still returned
LISTENER_STATE_UNKNOWN and the retained record still referenced exited PID 29224.
Elevation therefore did not resolve the observation mismatch.

Direct native table research found an unstable raw state column: ALL reports 0
for the responding native endpoint; LISTENER-only samples reported 0, 1 or 2.
Sentinel-initialized buffers did not explain this as uninitialized caller memory.
The underlying Windows/driver cause is not established. A few state=2 samples
were insufficient to qualify the old raw-state predicate.

## Replacement evidence contract

Microsoft defines [TCP_TABLE_OWNER_PID_LISTENER](https://github.com/MicrosoftDocs/sdk-api/blob/docs/sdk-api-src/content/iprtrmib/ne-iprtrmib-tcp_table_class.md)
as containing all listening endpoints, including owner PID, for IPv4 or IPv6.
The exact 2.0.6 reader now requests this specific native table class for **both**
families. Classification derives from that documented API selection, never from
interpreting an unknown raw number as LISTEN. ALL/CONNECTIONS responses are denied.
Raw state is retained only as a bounded observation, not a source of authority.

Require one and only one row at fixed 17281 across both families, IPv4 address
127.0.0.1 and a positive owner PID. Read the whole pair of native tables twice;
the owner executable path and exact UTC creation must agree across both samples.
Any duplicate/wildcard/LAN/IPv6 listener, unreadable/partial/overflow/failed table,
changed owner or missing native process denies readiness. Existing artifact/tree,
transaction, recorded PID/creation and sampled source/account fences still apply.

The old 2.0.5 reader remains unchanged. No raw state=0 exception is added to CIM,
MP-5 or historical diagnostics. No HTTP response serves as listener ownership
evidence. This is an alternate documented native query with the same exclusive
loopback requirement, not a port-state waiver.

Real local socket controls separately exercise an IPv4 loopback listener, wildcard,
IPv6, simultaneous IPv4+IPv6 and bound-without-listen socket. They verify the actual
Windows filter/owner behavior and close their temporary sockets. These controls
do not qualify native login, provider semantics, security software or multi-account
isolation. No permanent network, firewall or security-policy change is required.

Only after this native evidence and full pinned-payload proof may the fixed
already-started 2.0.6 process replace its stale record. Preserve the old record
in the protected maintenance backup, take the existing installation lock, create
the new file exclusively and recheck the owner. This authorizes no general process
adoption or startup actuator; native data/state and credentials remain untouched.
