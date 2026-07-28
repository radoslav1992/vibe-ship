---
title: Debugging output you did not write
dek: The bug is rarely where the model says it is. Bisecting generated code with the generator watching.
tool: claude-code
topic: Debugging
date: 2026-05-14
pairedTemplate: authenticated-saas-starter
---

## Two disadvantages at once

Debugging generated code is harder than debugging your own for two compounding reasons. You have no memory of writing it, so you have no instinct for where the bad assumption lives. And the tool that can read it fastest is the same tool that made the mistake, which means its first hypothesis is drawn from the same flawed model of the problem that produced the bug.

Ask "why is this broken" and you get a confident answer about the wrong line, followed by a fix that changes behaviour somewhere else.

## Ask for hypotheses, not fixes

The single change that makes the biggest difference is refusing to accept a fix as the first output:

```text title="prompt · debugging"
Symptom: <exact observed behaviour, verbatim, with the input that causes it>
Expected: <what should happen>

List the five most likely causes, ranked, each with:
  - the file and line you would inspect to confirm or rule it out
  - the one-line check that distinguishes it from the others

Do not propose a fix. Do not edit anything.
```

Five ranked hypotheses with a discriminating check each is a debugging session. One confident fix is a coin flip with extra steps.

## Bisect the generation, not just the commits

Generated features arrive in large commits, which makes `git bisect` blunter than usual. Two things help:

- **Commit per prompt.** One prompt, one commit, message quoting the prompt. It feels excessive and it is the single best debugging investment in an agent workflow.
- **Bisect within the diff.** When a commit is too large, revert half its hunks and re-run. Crude, mechanical, and faster than reading.

## Instrument before you theorise

Generated code tends to fail at boundaries: the shape coming back from an API, the type after a parse, the value of a variable that is `undefined` only in the third code path. Print the actual values at the boundary before forming any theory. Most sessions end at this step, because the actual value is obviously wrong the moment you look at it.

## When to stop and rewrite

If three hypotheses have failed and the function is under about fifty lines, delete it and write it yourself from the test. This is not defeat. Generated code has no sunk cost — the whole point is that producing it was cheap, so throwing it away should be cheap too. The instinct to keep repairing something you did not write in the first place is the expensive part.
