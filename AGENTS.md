# Agent Operating Policy

## Development first
- Deliver the smallest functional, testable slice available in the current round.
- Do not turn token budgeting, model routing, or agent infrastructure into a prerequisite.
- Read only the files and diffs needed for the task; reuse known SHAs and evidence.
- Prefer deterministic tooling and minimum context. Stop early when no material action is available.

## Squad flow
- PO keeps one READY functional item per squad.
- Executor implements the slice and tests it.
- Independent reviewer checks the diff, security, tenant isolation, and acceptance criteria.
- QA runs applicable tests and records concrete evidence.
- Merge only after CI is green and review is real and independent.

## Security and privacy gates
- Never commit credentials, tokens, private keys, connection strings, or real tenant/employee data.
- Redact secrets in logs and reports.
- Preserve tenant isolation and authenticated context boundaries.
- Treat biometrics and other sensitive personal data as out of scope unless explicitly required and reviewed.

## Cost and model use
- Use the cheapest capable model/tool for each task.
- Keep prompts and file reads narrow.
- Never simulate an agent, review, test, or approval.
- If the preferred executor is unavailable, continue with deterministic implementation and tests.

## Reporting
- Report only concrete changes, tests, SHAs, PRs, or actionable blockers.
- Do not repeat unchanged status.
