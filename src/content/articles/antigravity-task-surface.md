---
title: 'Antigravity and the task surface: when the agent owns the plan'
dek: Delegating the plan as well as the code changes what you are responsible for. Mostly for the better, occasionally not.
tool: antigravity
topic: Architecture
date: 2026-06-19
pairedTemplate: agent-task-board
---

## Planning is the thing being delegated

Most agent tooling delegates execution: you decide what to do, it types. An agent-first surface delegates the decomposition too — you state an outcome, it produces a plan of tasks, and the plan is the artefact you approve or reject.

That is a genuine improvement in one specific way: the plan is legible before any code exists, and rejecting a plan costs nothing while rejecting a branch costs an afternoon. It is a genuine risk in another: a plan that looks reasonable is not the same as a plan that is correct, and it is much harder to spot a missing step than a wrong line.

## What I read in a generated plan

- **Steps that touch data.** Any migration, any backfill, anything irreversible. These need to be separate, ordered, and individually approvable.
- **The verification step.** If the plan has no step that proves the outcome, the plan is a wish list. Add it before approving.
- **Ordering assumptions.** Agents produce plans that read as sequential but execute in whatever order they get to. If step 4 assumes step 2's output, say so explicitly.
- **The missing rollback.** Almost never present unless asked for.

## Confirmation defaults changed, and it matters

The June default change — edits applied without an explicit confirm step — is the kind of thing that is fine for ninety-five percent of tasks and catastrophic for the rest. My rule now: the confirm gate stays on for any workspace with uncommitted changes, full stop. Commit first, then let it run unattended.

That is not caution for its own sake. Git is the undo button, and an unattended agent working on a dirty tree removes the undo button.

## What it is genuinely good at

Long mechanical sequences with a clear definition of done: migrations across many call sites, mechanical refactors, test scaffolding, dependency upgrades with a real test suite behind them. Give it work where "correct" is checkable by a machine, keep the plan visible, and it is very good.

Give it work where correct is a judgement call, and you have delegated the judgement without noticing.
