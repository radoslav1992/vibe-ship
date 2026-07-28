---
title: The forty-minute security pass every vibe-coded app needs
dek: A working demo is not a shipped product. Five defects show up in almost every generated app, in the same order — here is the fixed sequence I run before anyone else touches it.
tool: claude-code
topic: Security
date: 2026-07-24
updated: 2026-07-26
pairedTemplate: document-workspace-policies
errata:
  body: Two commands here changed with the June CLI release — it also affects chapter 4 of the book. See
  changelog: 2026-06-18-claude-code-cli
---

## What the model got wrong

The app worked. That is the trap. A working app and a safe app share almost no surface area, and the model optimises for the first one because that is what you asked for and what it can see. It cannot see your billing dashboard three weeks from now.

Across roughly two hundred generated projects I keep finding the same five defects, in the same order of frequency: a privileged database key shipped to the browser, row-level security switched off "temporarily", an unauthenticated write endpoint, user input interpolated straight into a query, and a file upload with no type or size ceiling. None of these are exotic. All of them are invisible in the happy path the model built for you.

> The model is not careless. It is obedient. You asked for a feature, so you got a feature and nothing around it.

## The forty-minute pass

Do this before the first person who isn't you touches the thing. It is a fixed sequence, and it is short enough that you will actually run it.

1. Grep the client bundle for every secret you own. Not the source — the built bundle.
2. Open the database and confirm policies exist on every table, then try to read another user's row with their id.
3. Hit every write endpoint with no session at all. Anything that returns 200 is a bug.
4. Upload a 400 MB file named `x.php` and see what happens.
5. Re-read every place the model wrote raw SQL. There are usually two.

```bash title="shell · step 1"
npm run build
# any hit here is a shipped credential
grep -rEn "(service_role|sk_live|SUPABASE_SERVICE|OPENAI_API_KEY)" dist/
grep -rn "eyJ" dist/ | head -20
```

The second grep is the one that catches people. A JSON Web Token starts `eyJ`, and a service-role key is a JWT, so that two-character prefix finds credentials your allowlist of variable names missed entirely.

## A prompt that finds keys

The tool that wrote the bug can find it, but only if you stop asking it to be helpful. Give it a role, a scope, and an explicit instruction not to fix anything yet — the repair pass is separate, and mixing them is how you end up with a diff you can't review.

```text title="prompt · paste verbatim"
You are a security reviewer, not an author. Do not edit files.

Scope: every file reachable from the browser bundle.
For each finding output exactly:
  file:line | severity | what an attacker does | the smallest fix

Rank by what is exploitable today with no credentials.
If you find nothing, say so plainly. Do not invent findings.
```

<aside class="callout callout--gotcha" aria-label="Gotcha">
  <span class="callout__label">Gotcha</span>
  <p>Ask twice in separate sessions. The second run finds things the first missed roughly a third of the time, and the overlap tells you which findings are real.</p>
</aside>

## Locking it in CI

A pass you run by hand is a pass you run once. Put the grep in a workflow, fail the build on a hit, and the next generated feature cannot quietly reintroduce the same key. This is nine lines and it is the highest-value nine lines in the repository.

```yaml title="ci · .github/workflows/scan.yml"
- name: No credentials in the bundle
  run: |
    npm run build
    if grep -rEn "(service_role|sk_live|SUPABASE_SERVICE)" dist/; then
      echo "::error::credential reachable from the client bundle"
      exit 1
    fi
```

The same job is what produces the scan badge on every template on this site. There is no separate blessed pipeline — [the templates](/templates) run the workflow you can read.

## What I still don't trust

Anything involving money, anything involving other people's files, and any authorisation rule more subtle than "is this row yours". In those three places I write the code myself and use the model as a reviewer. That is not a philosophical position; it is where the failures I have had to explain to someone else came from.

Everything else — layout, state, forms, the boring ninety percent — go ahead. Generate it, then run the pass.
