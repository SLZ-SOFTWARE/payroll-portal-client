# Development-first operating policy

## Execution order
1. Pick one READY functional slice per squad.
2. Read only the files, diffs, contracts, and tests needed for that slice.
3. Implement code before writing reports.
4. Run deterministic tests and security checks before publishing.
5. Require independent review for every PR; never treat the author or an automated bot as independent approval.

## Token and agent economy
- Token economy is an operating skill, not a prerequisite infrastructure project.
- Prefer narrow context, reused SHAs/evidence, short diagnostics, and deterministic tooling.
- Use the least expensive capable model/tool available; do not simulate agents or reviews.
- Stop early when no material change is possible and report the exact actionable blocker.

## Safety and quality gates
- Tenant context must come from authenticated trusted context, never from a client payload/header alone.
- Preserve original time/attendance events; use additive, auditable derived records.
- Use expand-only schema changes; avoid destructive migrations.
- Never commit secrets, private keys, tokens, passwords, real tenant/employee data, or sensitive biometric/health data.
- Logs, metrics, and examples must be redacted and synthetic.
- Required gates: CI green, deterministic tests, security/secret scan, independent review, and evidence attached to the PR.

## Hourly squad cadence
- PO keeps one READY functional item per squad.
- The **Ponto squad owns EPIC-PONTO #59 and its H07-H11 execution path**. This is a separate workstream from Holerite.
- The **Holerite squad must not claim #59/H07-H11**; it owns only payroll stories and their correct backend/portal repositories.
- When a H07-H11 implementation belongs in a backend/time-tracking repository, record the handoff in the portal and advance only a non-blocking portal slice here.
- If the correct implementation repository is not this portal repository, record the handoff and advance a non-blocking portal slice instead.
