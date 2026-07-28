---
title: Lovable ships row-level security off by default — read this first
dek: The generator gives you a database and a client. What it does not give you is the policy layer between them. Twelve minutes of work, in order.
tool: lovable
topic: Security
date: 2026-07-11
updated: 2026-07-20
pairedTemplate: lovable-app-shell-hardened
errata:
  body: Since the July release new tables arrive with policies scaffolded — but tables added by a later prompt still do not. The audit below is still required.
  changelog: 2026-07-18-lovable-policies
---

## What you actually shipped

A Lovable project hands the browser a database client and an anonymous key. That is a perfectly reasonable architecture — it is how the whole platform is designed to work — but it only holds if the database itself refuses to answer questions it should not answer. Without row-level security, the anonymous key is a read of every row in every table by anyone who opens the network tab.

The demo will not show you this, because in the demo you are the only user.

## Twelve minutes, in order

**Minute 0–2. Prove the hole exists.** Open the app in a private window, signed out, and run a select against a table that should be private. If you get rows, you have confirmed it in the cheapest possible way.

**Minute 2–6. Enable and write policies in a migration.** Not in the dashboard. A dashboard toggle is invisible to code review, does not travel with the repo, and cannot be reverted with a revert.

```sql title="migrations/0002_policies.sql"
alter table documents enable row level security;

create policy "owner reads" on documents
  for select using (auth.uid() = owner_id);

create policy "owner writes" on documents
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
```

The `with check` clause is the half people skip. Without it a user can update a row they own and set `owner_id` to somebody else, which is a strange and very effective way to give away data.

**Minute 6–9. Enumerate every table.** Ask the database, not the model:

```sql title="psql"
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by rowsecurity, tablename;
```

Anything with `rowsecurity = false` is a finding. Every join table, every "temporary" table from a prompt three weeks ago.

**Minute 9–12. Re-run the signed-out check.** Same private window, same query, now empty. Write that check down as a test so the next generated feature cannot undo it quietly.

## Why the generator keeps doing this

Because policies make the happy path fail. The model writes a feature, the feature reads rows, and the fastest route to rows on the screen is a table that answers everyone. It is optimising for the thing you asked for. You have to ask for the other thing explicitly, every time, in a file it reads every time.
