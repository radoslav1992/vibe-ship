---
title: What a semester of generated projects taught me about failure modes
dek: One hundred and four student submissions, one rubric, and a very consistent set of mistakes.
tool: lovable
topic: Case study
date: 2026-05-06
pairedTemplate: lovable-app-shell-hardened
---

## The setup

One semester, one hundred and four submissions, one rubric. Students built a small full-stack application with the tool of their choice; most chose a prompt-to-app generator, a minority used an editor-native agent, a handful wrote everything by hand. Every submission got the same forty-minute review, in the same order, by the same person.

That last part is what makes the numbers worth anything. It is not a benchmark. It is one consistent reviewer applying one checklist to a hundred pieces of real work.

## What the review found

- **Row-level security absent or partial: 71 of 104.** By far the largest category, and almost entirely on generated projects.
- **A privileged key reachable from the client bundle: 34.** Of those, 9 had it in a committed `.env` in the repository as well.
- **At least one unauthenticated write endpoint: 46.**
- **No upload constraints where uploads existed: 28 of the 39 with uploads.**
- **Raw string interpolation into a query: 22.**

The hand-written projects were not better across the board. They had fewer security defects and considerably more broken features — which is roughly what you would expect, and worth saying out loud when someone claims generated code is simply worse.

## The interesting part is the explanations

I asked every student with a finding to explain what had happened. Three answers, over and over:

1. *"I asked it to make it secure."* They had. Once, in one message, early. Nothing in the repository recorded the constraint, so nothing enforced it.
2. *"It worked when I tested it."* They had tested as themselves, signed in, in one browser. Every check passed.
3. *"I didn't know that was my job."* The honest one. The tool presents a finished product; nothing in the experience signals that the boundary layer is missing.

None of these is a knowledge gap you fix with a lecture on SQL injection. They are process gaps.

## What changed the numbers

The following semester I added one requirement: submit the output of a fixed security checklist alongside the project, with evidence — the actual grep output, the actual signed-out query result, the actual policy listing.

Missing row-level security fell from 71 of 104 to 12 of 98. Not because the students knew more, but because the check moved from the end of the process, where it is optional, to the middle, where it is a deliverable.

That is the whole finding, and it generalises well past a classroom: with these tools, the checklist is the curriculum.
