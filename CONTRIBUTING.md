# Contributing to BotMei

Start with the [development guide](docs/development.md). For a new command, explain the chat interaction and any permissions or external providers it needs.

- Keep one change per pull request. Preserve credits and document new configuration.
- Include a short example, expected behavior and what you tested. Label any untested paths.
- Review `git diff --cached` before committing. Exclude runtime configuration, user databases, session files, phone numbers, QR codes and provider credentials.
- For documentation changes, preview the rendered Markdown and check relative links on GitHub.

## Offline checks

Run `npm test` from a Git checkout using Node.js 24 or 26. The suite uses the built-in Node.js test runner and does not need npm dependencies, FFmpeg, API keys or a WhatsApp session. It checks JavaScript syntax, JSON parsing and the relationship tier boundaries. GitHub Actions runs these checks on pull requests and pushes to `main`.

These checks do not verify live WhatsApp connectivity, command delivery, media conversion or provider availability. Record any manual integration checks separately and do not commit runtime data.
