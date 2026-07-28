---
name: "Lovable app shell, hardened"
dek: "The default Lovable scaffold with the four things it leaves out already added."
tool: lovable
stack: "React · Supabase"
order: 3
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

This is the stock scaffold with the gap closed. Four additions, all of them in migrations and server code rather than in the dashboard: policies on every table including the join tables, a server-side session check on every write, validation at the boundary, and rate limits.

The anonymous key stays anonymous — it is in the client bundle by design, and it is harmless there precisely because the database refuses to answer questions the policy layer does not allow.

A signed-out smoke test runs in CI against a seeded database. If a later prompt adds a table without a policy, the test fails before the deploy.

```sql title="migrations/0002_policies.sql"
alter table items enable row level security;

create policy "owner reads" on items
  for select using (auth.uid() = owner_id);

create policy "owner writes" on items
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
