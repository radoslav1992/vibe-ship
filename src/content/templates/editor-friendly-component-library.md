---
name: "Editor-friendly component library"
dek: "Typed primitives with rules files that keep generated code inside them."
tool: cursor
stack: "React · TypeScript"
order: 9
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

A component library is only a constraint if the generator can be kept inside it. This one ships with the rules file that does that: import boundaries between layers, a single named entry point for data access, an explicit instruction to stop and ask rather than invent, and a forbidden list with reasons attached.

The boundaries are enforced twice — once by the rules file so the model follows them, once by lint so the build fails when it does not.

Primitives are typed narrowly on purpose. Where a prop could be a string, it is a union, because a union is a constraint a model reads and a string is a suggestion it ignores.

```sql title="migrations/0002_policies.sql"
alter table entries enable row level security;

create policy "owner reads" on entries
  for select using (auth.uid() = owner_id);

create policy "owner writes" on entries
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
