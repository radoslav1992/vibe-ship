---
name: "Dashboard kit with real empty states"
dek: "Charts, tables, filters, and the four states generators always skip."
tool: v0
stack: "Next.js · Recharts"
order: 10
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

Every view ships with four states rather than one: empty with an action, loading with reserved space, error with a cause and a next step, and overflow — the long name, the four-hundred-row table, the nine-digit number.

Charts degrade honestly. A series with no data says so instead of drawing a flat line at zero, which is a different and much more expensive claim.

Keyboard reachability is a test, not an intention: the suite tabs through every interactive element and fails on anything that cannot be reached or activated without a mouse.

```sql title="migrations/0002_policies.sql"
alter table metrics enable row level security;

create policy "owner reads" on metrics
  for select using (auth.uid() = owner_id);

create policy "owner writes" on metrics
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
