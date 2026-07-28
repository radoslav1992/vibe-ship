---
name: "Landing page that scores"
dek: "Static, accessible, fast, with build-time social images wired up."
tool: bolt
stack: "Astro · Tailwind"
order: 11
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

Entirely static, no client framework, fonts self-hosted and preloaded so there is no third-party request on the critical path. Social images are rendered at build time, one per page, and cached forever behind a content hash.

Structured data, canonical URLs, a real sitemap with commit-derived last-modified dates, and an RSS feed are wired up rather than left as an exercise.

The one dynamic thing — the signup form — posts to a server endpoint with a rate limit and double opt-in, and stores nothing else about the visitor.

```sql title="migrations/0002_policies.sql"
alter table signups enable row level security;

create policy "owner reads" on signups
  for select using (auth.uid() = owner_id);

create policy "owner writes" on signups
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```
