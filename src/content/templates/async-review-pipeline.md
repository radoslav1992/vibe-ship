---
name: "Async review pipeline"
dek: "Branch-scoped agent tasks with a human gate before merge."
tool: codex
stack: "Node · GitHub Actions"
order: 6
screenshotDate: 2026-07-24
includes:
  - "Email and OAuth sign-in with sessions handled server-side"
  - "Row-level policies declared in migrations, not the dashboard"
  - "One authorisation function every data path goes through"
  - "Typed, size-capped uploads stored outside the web root"
  - "Rate limits per session and per address on all writes"
  - "Structured logs, seed data, and a demo account"
  - "The CI workflow that produces the scan badge on this page"
scan:
  status: pass
  date: 2026-07-26
  scanner: "vibeship-audit 0.9.4 + npm audit"
  summary: "0 critical · 0 high · 0 medium · 0 low"
  checks:
    - name: "Secrets in client bundle"
      severity: crit
      result: "clean"
      clean: true
    - name: "Row-level security"
      severity: crit
      result: "clean"
      clean: true
    - name: "Unauthenticated writes"
      severity: high
      result: "clean"
      clean: true
    - name: "Injection surfaces"
      severity: high
      result: "clean"
      clean: true
    - name: "Upload constraints"
      severity: med
      result: "clean"
      clean: true
    - name: "Dependency advisories"
      severity: med
      result: "clean"
      clean: true
    - name: "CSP & headers"
      severity: low
      result: "clean"
      clean: true
---

Agent tasks run against a branch, never against the default branch, and the token they run with can push to that branch and nothing else. The gate before merge is mechanical: the scan job must pass, deletions must be listed in the task output, and any diff touching the authorisation layer requires a second reviewer.

Task definitions live in the repository, so a change to what the agent is allowed to do is itself a reviewable diff.

The pipeline was updated the day the Task API renamed two fields — if you cloned before 2026-06-30, pull again.

```sql title="migrations/0002_policies.sql"
alter table tasks enable row level security;

create policy "owner reads" on tasks
  for select using (auth.uid() = owner_id);

create policy "owner writes" on tasks
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
