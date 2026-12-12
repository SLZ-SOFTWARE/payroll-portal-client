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
- Ponto squad owns the attendance epic #59 and H07-H11 execution path; Holerite work must stay on its own payroll stories and repositories.
- Holerite squad: prioritize the smallest testable Java/Spring slice linked to its current READY payroll story.
- Ponto squad: prioritize the next tenant-safe, idempotent, auditable attendance slice under #59/H07-H11.
- If the correct implementation repository is not this portal repository, record the handoff and advance a non-blocking portal slice instead.
