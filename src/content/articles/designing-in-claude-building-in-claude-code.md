---
title: 'Designing in Claude, building in Claude Code: the handoff document'
dek: The artifact is the specification. Writing it down in one file is the single highest-leverage habit I have found.
tool: claude
topic: Workflow
date: 2026-07-04
pairedTemplate: rag-chat-over-your-documents
---

## Two tools, one artefact

The split that works for me is boring: think in chat, build in the terminal. Chat is where the shape of the thing is argued about, where the data model gets drawn three different ways, where the interface exists as a mock you can click. The terminal agent is where it becomes a repository.

The failure mode is doing the first part well and then throwing it away — arriving in the repo with a vague memory of a good conversation and re-deriving every decision from scratch, worse.

## What goes in the handoff file

One file, checked in, written before any implementation starts. Mine has six sections and never more:

1. **What this is** — two sentences a stranger could act on.
2. **The data model** — tables, columns, ownership, and which of them are user-visible.
3. **The routes** — every URL, what it renders, what it requires.
4. **The rules** — authorisation, validation, rate limits. Stated as invariants, not as prose.
5. **Out of scope** — the section that saves the most time.
6. **Open questions** — with your current best guess next to each, so the agent does not silently invent one.

Section five and six are the ones people drop. Without "out of scope" you get a scaffolded admin panel nobody asked for. Without "open questions" you get an answer chosen for you, at 3 a.m., in a file you will not read.

## Make the design tool write it

Do not write the handoff by hand from the conversation. Ask for it at the end of the design session, then edit:

```text title="prompt · end of a design session"
Write the implementation handoff for this design as one markdown file.

Sections: what this is · data model · routes · rules · out of scope ·
open questions (with your recommendation for each).

Rules must be stated as invariants that can be tested, e.g.
"a user can only read rows where owner_id = their id".
No implementation code. No framework opinions. No pleasantries.
```

Then read it as an adversary. Every sentence you would have to interpret twice, rewrite until you would not.

## Why it pays

The handoff file is not documentation, it is leverage. It survives compaction, it is diffable, and when the agent produces something wrong you can point at the line it contradicted instead of arguing from memory. It also makes the next session — days later, no context — start from the same place as the last one.

One file. Half an hour. It is the highest-return habit I have.
