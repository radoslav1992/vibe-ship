---
title: The data model is the part you should still write yourself
dek: Generated schemas are plausible and wrong in expensive ways. Where I draw the line and why.
tool: claude
topic: Databases
date: 2026-05-29
pairedTemplate: rag-chat-over-your-documents
---

## Plausible is the problem

Ask for a schema and you get one. It will have sensible table names, reasonable columns, foreign keys in the right direction, and timestamps. It will look like something a competent person wrote, because it is a very good average of the schemas competent people write.

The trouble is that a schema is not an average. It is a set of decisions about your specific domain, and the ones that hurt later are exactly the ones a generic answer cannot make for you.

## The four decisions nobody can make for you

**Ownership.** Who owns a row, and is that single or shared? Generated schemas default to a single `user_id`, and then the first team feature requires touching every table and every policy. Decide this before anything else — it is the decision every authorisation rule is written against.

**Deletion.** Hard delete, soft delete, or archive? Generated schemas hard delete via cascade, cheerfully, including audit history you are legally required to keep.

**Time.** Does this row have one timestamp or three? Created, effective-from, observed-at are different things, and collapsing them is invisible on day one and unrecoverable on day two hundred.

**Money.** Integer minor units and a currency column. Never a float, never a bare number. Generated schemas produce `numeric` and move on.

## Where the model is genuinely useful

Not writing it — attacking it. Once you have a schema you believe in:

```text title="prompt · schema review"
Here is a schema and the six operations the product performs.

For each operation: the exact query, the index it uses, and the row count
at which it stops being acceptable.

Then list every write that is not a single atomic statement, and what a
partial failure leaves behind.

Do not propose a redesign. Report only.
```

That produces genuinely good work, because it is analysis of something concrete rather than invention of something plausible. The partial-failure list in particular finds problems most people find in production.

## The rule I actually follow

I write the tables, the keys, the ownership column and the constraints. The model writes the migrations, the seed data, the query layer, the types, and the tests. That split has been stable for a year and I have not been tempted to move the line.
