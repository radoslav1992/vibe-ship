---
name: "Document workspace with per-row policies"
dek: "Owner-scoped documents, signed uploads, audit trail on every write."
tool: claude-code
stack: "Next.js · Supabase"
order: 2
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

Every request that touches data goes through one authorisation function. There is no second path, no admin bypass, and no privileged key anywhere the browser can reach — the service credential lives only in server environment variables and is used by two files, both listed below.

Row-level policies are declared in the migration, not the dashboard, so they travel with the repo and cannot be silently switched off in a hurry. Uploads are typed, size-capped and stored outside the web root. Writes are rate-limited per session and per address.

Every mutation appends to an audit table in the same transaction as the change itself, so the trail cannot drift from the data it describes.

```sql title="migrations/0002_policies.sql"
alter table documents enable row level security;

create policy "owner reads" on documents
  for select using (auth.uid() = owner_id);

create policy "owner writes" on documents
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
