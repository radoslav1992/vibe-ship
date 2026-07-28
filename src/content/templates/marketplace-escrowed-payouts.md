---
name: "Marketplace with escrowed payouts"
dek: "Two-sided flows, webhook idempotency, no privileged key on the client."
tool: lovable
stack: "React · Supabase · Stripe"
order: 4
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

Two-sided marketplaces fail at the seam between the two sides, so that seam is where the code is deliberately boring. Money moves only in server code, only through one function, and every state transition is a row in a ledger table rather than a mutable status column.

Webhooks are idempotent: the provider event id is the primary key of the processed-events table, and processing happens in the same transaction as the insert. A replayed event does nothing twice.

Payouts are escrowed by default with an explicit release step, because the expensive marketplace bug is not a wrong balance — it is a payout that cannot be reversed.

```sql title="migrations/0002_policies.sql"
alter table orders enable row level security;

create policy "owner reads" on orders
  for select using (auth.uid() = owner_id);

create policy "owner writes" on orders
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
