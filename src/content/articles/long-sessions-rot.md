---
title: 'Long sessions rot: how to compact context without losing the plot'
dek: Hour four is when the agent starts contradicting hour one. A written spec in the repo beats a longer window every time.
tool: claude-code
topic: Prompting
date: 2026-07-17
pairedTemplate: authenticated-saas-starter
---

## The failure has a shape

It is always the same shape. Early in the session you establish something structural — we use server actions, never fetch from client components; every table gets a policy in the migration — and four hours later the agent writes a client-side fetch with a privileged key, cheerfully, as if the conversation never happened.

That is not the model forgetting in the human sense. It is compaction. Somewhere in the middle the transcript was summarised, and your constraint was a single sentence from hour one competing with two hundred lines of recent diff. The summary kept the diff.

## Constraints belong in files, not in transcripts

The fix is unglamorous: anything you would be annoyed to repeat goes in a file that is read on every turn, not in a message that gets summarised away.

- Project conventions in a checked-in instructions file at the repo root.
- Architecture decisions in `docs/decisions/*.md`, one per decision, dated.
- The security constraints as an actual CI job, so violating them fails the build rather than disappointing you.

A rule that lives in the repository survives compaction, survives a new session, and survives you being on holiday. A rule that lives in the chat survives about ninety minutes.

## Compact deliberately

Do not wait for automatic compaction to pick for you. At the end of each unit of work, ask for a handoff note and put it in the repo:

```text title="prompt · end of a work unit"
Write a handoff note for the next session. Include:
  - what changed, by file
  - what is deliberately unfinished, and why
  - every decision you made that a reasonable person would make differently
  - the exact command to verify the work

No summary of our conversation. Facts about the repository only.
```

The last line matters more than it looks. Left alone, models write handoff notes about the discussion; you want notes about the code, because the next session will have the code and not the discussion.

## Signals that it is time to stop

Three tells, in the order they usually appear: the agent starts re-reading files it already read this session; it re-explains something it explained an hour ago; it proposes a refactor nobody asked for. Any of those means the working set has degraded. Commit, write the note, start clean.

Starting a fresh session feels like losing progress. It costs about ninety seconds, and it is cheaper than reviewing a two-thousand-line diff written by something that had already lost the plot.
