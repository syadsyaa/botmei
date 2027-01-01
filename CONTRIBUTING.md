# Contributing to BotMei

BotMei welcomes fixes, tests, documentation and new command ideas. You do not need to be an experienced contributor to get started. Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Find something to work on

- Check [open issues](https://github.com/syadsyaa/botmei/issues) and [pull requests](https://github.com/syadsyaa/botmei/pulls) for existing work before starting.
- For a bug, provide a small example, environment, expected result and actual behavior. For a new feature or a substantial change, discuss the idea in an issue first.
- If someone is already working on an issue, offer to collaborate or help verify their change rather than opening a competing PR.
- Report security concerns privately as described in [SECURITY.md](SECURITY.md), not in public issues or pull requests.

## Prepare a pull request

1. Fork the repository, create a branch from `main`, and keep the change focused.
2. Read the [development guide](docs/development.md) and [setup guide](docs/setup.md). For a new command, explain the chat interaction and any permissions or external providers it needs.
3. Include a regression test for a behavior fix where practical, or explain why automated coverage is not possible. Update examples and documentation if the behavior changes.
4. Run `npm test` and inspect `git diff --cached` before committing. Use synthetic data only; never commit runtime configuration, user databases, session files, phone numbers, QR codes or provider credentials.
5. Open a PR against `main`. Link the related issue, describe the reason for the change and list checks that passed, failed or were not run. Use GitHub closing keywords only if the PR fully resolves the issue. Review responses and address relevant feedback.

We do not currently require a separate contributor license agreement (CLA), DCO sign-off, or identity form. Submit only material you have the right to contribute. Identify any third-party material and its terms, and preserve existing attribution. The package's inherited metadata declares ISC; the original source and license notices must be verified before any broader licensing claim is made.

## Offline checks

Run `npm test` from a Git checkout using Node.js 24 or 26. The suite uses the built-in Node.js test runner and does not need npm dependencies, FFmpeg, API keys or a WhatsApp session. It checks JavaScript syntax, JSON parsing and the relationship tier boundaries. GitHub Actions runs these checks on pull requests and pushes to `main`.

Contributors can also run `bun run test:bun` using Bun 1.4.4. This runs the same offline tests and uses Bun’s transpiler to check JavaScript without executing the bot. Bun support is experimental: passing these checks does not establish runtime compatibility or replace Node.js. See the [modernization baseline](docs/modernization-baseline.md).

These checks do not verify live WhatsApp connectivity, command delivery, media conversion or provider availability. Record any manual integration checks separately and use only accounts and environments you control.

## How changes are reviewed

Maintainers check the scope, evidence, test results, documentation and impact on existing behavior. Automated review suggestions are helpful, but a maintainer makes the final decision. A passing CI run alone is not approval. A PR may be revised, deferred or declined with an explanation when appropriate.

We value bug reports, test evidence, documentation and code equally. Where a contribution is incorporated, we aim to acknowledge the actual work and preserve commit authorship. Credit for reporting a bug does not imply authorship of the fix.
