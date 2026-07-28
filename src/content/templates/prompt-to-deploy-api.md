---
name: "Prompt-to-deploy API service"
dek: "Rate limits, key rotation and structured logs from the first commit."
tool: replit
stack: "FastAPI · Postgres"
order: 12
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

Keys are hashed at rest, prefixed for identification, and rotatable without downtime — two keys are valid at once during a rotation window, which is the difference between rotating keys and threatening to.

Rate limits are per key and per address, enforced at the edge and again in the application, because the edge is not always there.

Secrets are read at request time, not at module load. Since the May boot-sequence change, anything reading environment variables at import sees undefined — this template was patched the same week.

```sql title="migrations/0002_policies.sql"
alter table api_keys enable row level security;

create policy "owner reads" on api_keys
  for select using (auth.uid() = owner_id);

create policy "owner writes" on api_keys
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
