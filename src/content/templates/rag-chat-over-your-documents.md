---
name: "RAG chat over your own documents"
dek: "Chunking, embeddings, citations, and a retrieval path that cannot leak across tenants."
tool: claude
stack: "Python · pgvector"
order: 5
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

The interesting security property of a retrieval system is that the leak does not look like a leak. A vector search returns the nearest chunks; if the filter is applied after ranking, or in application code that one caller forgets, another tenant's text arrives inside an answer that reads perfectly well.

So the tenant filter is in the policy, not in the query builder. Every similarity search runs against a view that is already scoped, and the raw table is not reachable from the application role at all.

Answers carry citations by construction: a response that cannot name the chunks it used is rejected before it reaches the client, which turns a hallucination into an error instead of a paragraph.

```sql title="migrations/0002_policies.sql"
alter table chunks enable row level security;

create policy "owner reads" on chunks
  for select using (auth.uid() = tenant_id);

create policy "owner writes" on chunks
  for all using (auth.uid() = tenant_id)
  with check (auth.uid() = tenant_id);
```
