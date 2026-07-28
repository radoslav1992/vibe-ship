---
title: A million tokens of context does not mean a million tokens of attention
dek: What Gemini actually reads when you hand it the whole repository, measured rather than assumed.
tool: gemini
topic: Cost
date: 2026-06-12
pairedTemplate: whole-repo-docs-generator
---

## The claim and the test

An enormous context window suggests an obvious workflow: stop curating, paste the repository, ask the question. I wanted to know how far that actually holds, so I ran the boring version of the experiment — a fact planted at a known position in a large repository dump, then asked for.

The setup: one real repository, about 480k tokens of source. A single distinctive line inserted at eleven positions, one run each. The question is trivially answerable if the line is read at all.

## What came back

Retrieval near the start of the context is near-perfect. Retrieval near the end is near-perfect. The middle sags — not to zero, but far enough that "it read everything" is the wrong mental model. Worse, the failures are not honest failures: instead of "I could not find it", you get a confident, plausible, wrong answer synthesised from the surrounding code.

That last part is the operationally important bit. A model that says nothing is a nuisance. A model that invents an API signature that almost matches the real one costs you an hour.

## What I do instead

- **Split by subsystem, not by size.** Three focused 60k-token conversations beat one 480k-token conversation, and they cost less.
- **Put the question before the corpus.** Stating the task first measurably improves what gets attended to.
- **Ask for citations by file and line, always.** An answer with no citation is a draft; an answer with a citation you can check is a result.
- **Re-ask the important question with the corpus in a different order.** Agreement across orderings is the cheapest confidence signal available.

## On cost

Whole-repo prompting is not free, and the per-question price rises with every paste. Caching helps when the corpus is stable and the questions are many; it helps not at all for one-off questions on a moving repository. Measure it for a week before designing a workflow around it — the bill is usually the argument that wins.

The window is real, and it is genuinely useful for whole-repository questions no smaller context could answer at all. It is not a replacement for knowing which four files matter.
