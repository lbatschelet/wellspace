# Wellspace

Read and follow [CONTRIBUTING.md](CONTRIBUTING.md) before changing code.

- Studies are running on the live sites. Never start a deploy or an `ops-*` workflow, and never run a migration against a live database, unless the maintainer asks for that specific run.
- Do not add entries to `eslint-suppressions.json` or `services/api/phpstan-baseline.neon`.
- Checks: `pnpm lint && pnpm test`, and in `services/api`: `composer analyse && composer test`.
