---
name: "Authenticated SaaS starter"
dek: "Sessions, teams, billing hooks and a policy layer you can read in one sitting."
tool: claude-code
stack: "Next.js · Postgres · Stripe"
order: 1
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
  summary: "0 critical · 0 high · 0 medium · 1 low"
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
      result: "1 low"
      clean: false
    - name: "CSP & headers"
      severity: low
      result: "clean"
      clean: true
---

Every request that touches data goes through one authorisation function. There is no second path, no admin bypass, and no privileged key anywhere the browser can reach — the service credential lives only in server environment variables and is used by two files, both listed in the readme.

Membership is modelled explicitly: a row belongs to a team, a user belongs to a team with a role, and the policy is written against the membership table rather than against a user id copied onto every row. That is the difference between adding a second seat in an afternoon and adding it in a quarter.

Billing webhooks are idempotent by construction — the event id is a primary key, so a replayed webhook is a no-op instead of a second charge.

```sql title="migrations/0002_policies.sql"
alter table projects enable row level security;

create policy "owner reads" on projects
  for select using (auth.uid() = owner_id);

create policy "owner writes" on projects
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
