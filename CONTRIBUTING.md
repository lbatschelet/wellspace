# Working on Wellspace

Studies run on this code, and their answers cannot be collected a second time.
So the order of priorities is: **do not lose or distort answers, then keep the code
easy to change, then add features.**

Where the code is heading is described in [docs/architecture.md](docs/architecture.md).
How it reaches the live sites is described in [DEPLOY.md](DEPLOY.md).

## How a change gets in

1. Work on a branch and open a pull request against `main`. Nothing is pushed to `main` directly.
2. One pull request does one thing. Moving code and changing what it does are two pull requests.
3. CI must be green: ESLint, PHPStan, all tests, and a build of every brand.
4. Merging does **not** deploy. A live site changes only when someone starts its deploy by hand.

Run the same checks locally:

```bash
pnpm lint && pnpm test
cd services/api && composer analyse && composer test
```

## Rules for all code

- **A bug fix starts with a test that fails because of the bug.**
- **Each file has one job.** You should be able to say what it does without "and".
- **Limits:** 400 lines per file, 100 lines per function, complexity 15. ESLint enforces these for JavaScript. Apply the same limits to PHP in review.
- **Errors are never swallowed.** An empty `catch` needs a comment saying why ignoring the error is safe.
- **No site names in shared code.** `apps/` and `services/` must not mention a specific study. What differs between studies is configuration.
- **Comments say why**, not what. Code, comments, commits and new documentation are in English. Text shown to users goes through translations.
- **A new dependency is explained** in the pull request: what it saves, and who maintains it.

## Rules for study data

- **All or nothing.** Everything belonging to one submission is written in one database transaction.
- **Store what the participant saw.** Record the questions as shown. Never work them out again later.
- **The server checks everything.** Validation in the browser is a convenience, not a safeguard.
- **Answers survive edits.** Changing or deleting a question must not change or delete answers already given.
- **Collect as little about people as possible.** A new field that could identify someone needs a stated reason in the pull request.
- **An applied migration is never edited.** Add a new one, and update `schema.sql` in the same pull request.
- **Changes to an export format** are listed in the pull request, because analysis scripts depend on them.

## Older code that breaks these rules

The rules are newer than most of the code. Existing violations are recorded in
`eslint-suppressions.json` and `services/api/phpstan-baseline.neon`, so CI fails only
on new ones.

These two files may only shrink. When you fix a recorded violation, remove it:

```bash
pnpm lint --prune-suppressions
cd services/api && composer analyse -- --generate-baseline phpstan-baseline.neon
```

Do not regenerate them to get a new violation past CI. If a rule is wrong for a real
case, change the rule in its own pull request and explain why.
