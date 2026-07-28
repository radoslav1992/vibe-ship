---
title: 'v0 to production: what to keep and what to delete'
dek: Generated interfaces carry assumptions in their markup. A pruning pass before the first commit.
tool: v0
topic: Architecture
date: 2026-05-21
pairedTemplate: dashboard-kit-real-empty-states
---

## Generated markup is an argument

Every generated interface encodes decisions you did not make: that this list is never empty, that this name is always short, that this number always fits, that the user is signed in and their session never expires mid-interaction. The markup does not state these assumptions; it just breaks when they turn out to be false.

The pruning pass is where you make them explicit, and it belongs before the first commit — not because the code is bad, but because after the first commit it stops being generated code and starts being your code.

## Delete first

- **Wrapper divs with no styling role.** Generators nest defensively. Half the tree usually goes.
- **Placeholder copy.** Lorem text ships to production more often than anyone admits. Grep for it now.
- **Fixed dimensions on text containers.** They look correct in the mock and clip in German.
- **Duplicated colour and spacing values.** Every hard-coded hex is a future inconsistency; move them to tokens on the way in.
- **The parts of the component library you did not use.** A generated dashboard often drags in three chart libraries. Keep one.

## Then add the four states

Generated interfaces are built for the loaded, populated, successful, wide case. Before committing, add:

1. **Empty** — with an action, not just a shrug. "No documents yet" plus the button that creates one.
2. **Loading** — with reserved space, so nothing shifts when it arrives.
3. **Error** — with what happened and what to do, not a spinner that never stops.
4. **Too much** — the long name, the 400-item list, the number with nine digits.

State four is the one nobody adds and everybody eventually needs.

## Accessibility, done once

Generated markup uses `div` where it means `button` roughly half the time. Fixing this at the pruning stage is fifteen minutes; fixing it after two months of feature work on top is a project. Tab through the whole interface with the mouse physically unplugged. Anything you cannot reach is a bug, and it is a bug that costs you search rankings as well as users.

## What to keep

The layout, honestly. Composition, spacing rhythm, the responsive grid — generated interfaces are genuinely good at these now, and rewriting them by hand is a waste of an afternoon. Keep the shape, delete the assumptions, add the states.
