---
title: 'Codex on a branch: reviewing work you did not watch happen'
dek: Async agents produce diffs nobody saw being written. A review protocol that scales past three files.
tool: codex
topic: Workflow
date: 2026-06-27
pairedTemplate: async-review-pipeline
---

## The new thing is the absence

With an editor-native agent you watch the work happen; you catch the wrong turn at the moment it is taken. With an async task on a branch you get a finished diff and no memory of how it got there. Everything about review changes when the process is invisible and only the artefact remains.

The instinct is to read the diff top to bottom. Past about three files that stops working — you end up approving structure you never examined because the individual hunks each looked fine.

## Read it in four passes

**Pass one: the file list, nothing else.** Before a single line of code. Are these the files you would have touched? An unexpected file is the highest-signal thing in the entire review, and it takes eight seconds to spot.

**Pass two: deletions.** `git diff --diff-filter=D` and every removed block. Agents remove things to make tests pass. Removed validation, removed error branches, removed `await` — all of it reads as "cleanup" in a large diff and none of it is.

**Pass three: the boundaries.** Anything touching authorisation, money, file writes, or the network. Read these as if a stranger wrote them, because one did.

**Pass four: the rest, quickly.** By now you know the shape and can move fast without pretending you gave every line equal attention.

## Make the task produce its own evidence

The cheapest review improvement is to require the agent to leave a trail, and to state that requirement in the task, not afterwards:

```text title="task template"
When done, output in this order:
  1. Files touched, with one line each on why.
  2. Anything you deleted, and what depended on it.
  3. The verification you ran, verbatim, with output.
  4. What you would test next but did not.

If you could not verify something, say so. Do not describe intent as if it were a result.
```

Item four is the one that finds real problems. An honest agent will tell you which part of its own work it is least sure about, and that is almost always the part worth reading twice.

## A human gate that means something

Branch protection with one required review is theatre if the reviewer is the person who wrote the prompt. Make the gate concrete: the CI job must pass, the deletions pass must be signed off, and any diff touching the authorisation layer needs a second pair of eyes. Three rules, mechanical, no judgement required at 6 p.m. on a Friday.
