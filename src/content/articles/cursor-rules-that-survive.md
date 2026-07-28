---
title: Cursor rules that survive a refactor
dek: Most rules files are wishes. These four are constraints, and the model obeys constraints.
tool: cursor
topic: Prompting
date: 2026-06-05
pairedTemplate: editor-friendly-component-library
---

## Wishes versus constraints

Here is a wish: *write clean, maintainable code*. Here is a constraint: *no file in `src/db` may be imported from `src/components`*. The first is agreeable and unenforceable. The second is checkable, and a checkable rule is one the model can actually follow — and one you can prove it followed.

Almost every rules file I read is the first kind. They are long, they read like a style manifesto, and they have no observable effect on output.

## The four that hold

**1. Import boundaries.** State which layers may import which. Pair it with a lint rule so the constraint has teeth outside the editor.

**2. The one authorisation path.** Name the function. "Every data access goes through `authorize()` in `src/auth/authorize.ts`. There is no second path and no admin bypass." Models respect named, singular entry points far better than described principles.

**3. What to do when uncertain.** Without this, uncertainty resolves as invention. `If the requirement is ambiguous, stop and ask. Do not choose a default and continue.` Alone, this line removes a category of bug.

**4. The forbidden list, with reasons.** Not `avoid any`, but `never use "any"; use "unknown" and narrow — we have been burned by silent shape drift in the API layer`. The reason is not decoration; it lets the model apply the rule to cases you did not enumerate.

## Ordering changed in May

Project rules now win over global ones. If your constraints stopped being honoured around then, that is why — a global rule you had relied on for a year is now being overridden by something narrower and probably staler in the project file. Read both, delete the duplicates, keep the specific one.

## Keep it under a page

Every additional line dilutes the ones that matter. My rules file is about twenty-five lines and I delete something whenever I add something. The test for keeping a line: can I name a diff it would have prevented? If not, it is a wish, and it goes.
