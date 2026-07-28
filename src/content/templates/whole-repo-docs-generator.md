---
name: "Whole-repo documentation generator"
dek: "Reads the repository, writes the docs, refuses to invent APIs."
tool: gemini
stack: "Python · CLI"
order: 8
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

The generator walks the repository, groups files by subsystem rather than by size, and asks one focused question per subsystem instead of one enormous question about everything. That is slower to write and considerably more accurate to run.

Every documented symbol must resolve to a file and line in the repository. Anything the model asserts without a resolvable citation is dropped, and dropped items are reported — a short honest document beats a complete invented one.

Output is deterministic enough to diff, so documentation drift shows up in review like any other change.

```sql title="migrations/0002_policies.sql"
alter table documents enable row level security;

create policy "owner reads" on documents
  for select using (auth.uid() = owner_id);

create policy "owner writes" on documents
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
