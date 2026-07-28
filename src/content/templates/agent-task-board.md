---
name: "Agent task board"
dek: "Plan, run, inspect. Every agent action logged and reversible."
tool: antigravity
stack: "TypeScript · SQLite"
order: 7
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

Three surfaces: the plan, the run, and the log. The plan is approved before anything executes; the run is a sequence of steps each of which records its own inputs and outputs; the log is append-only and is the only source of truth about what happened.

Reversibility is a design constraint rather than a feature. Every step declares its inverse, and a step that cannot declare one is required to ask for confirmation, whatever the global setting says.

The workspace is checked for uncommitted changes before an unattended run starts. A dirty tree means the undo button does not exist, so the run does not start.

```sql title="migrations/0002_policies.sql"
alter table runs enable row level security;

create policy "owner reads" on runs
  for select using (auth.uid() = owner_id);

create policy "owner writes" on runs
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
