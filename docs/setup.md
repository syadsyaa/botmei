[BotMei](../README.md) / Setup

# Run your own instance

Use a separate working copy for the running bot. Keep your development checkout clean so local account settings never enter a patch.

## Before linking

1. Check your tools with `node --version`, `npm --version` and `ffmpeg -version`. The package specifies no Node.js version. Record the version you test.
2. In the runtime copy, edit `toolkit/set/config.json`. Preserve the existing JSON types. Replace the entire `owner` list with accounts you control. Review `ownername`, `botname`, `botfullname` and `botnickname`, then select `id` or `en` for `locale`.
3. Review the behavior switches in `cfg`, including `ai_interactive.group` and `ai_interactive.private`. Review `api` and the relevant [service code](../machine/) before sending content to a provider. Use your own provider settings.
4. Protect `connection/session/`, `machine/tokens/` and `toolkit/db/`. These local paths can contain credentials, user records and group preferences. The ignore rules cover newly created runtime files, local environment files and generated artifacts.

   **Important:** The existing `toolkit/set/config.json` and initial JSON files in `toolkit/db/` are still tracked for compatibility with the current startup code. `.gitignore` does not exclude modifications to tracked files. Always use a separate runtime copy, and inspect `git diff --cached --name-only` before committing; do not stage local configuration or database changes. Keep backups of your runtime files before updating the bot. A future migration should separate tracked examples from untracked runtime state.

Check JSON syntax without printing values from the repository root.

```sh
node -e "JSON.parse(require('node:fs').readFileSync('toolkit/set/config.json', 'utf8'))"
```

## First connection

Start with `node index.js` from the repository root. A fresh session selects QR authentication automatically. Keep the terminal private. Test with `#help list`, then send a small image captioned `#sticker`. Check energy and media requirements if help works but conversion fails.

## Deployment

Use a persistent working directory with a single running process per session. Preserve the session and JSON database across restarts. An ephemeral filesystem can lose both. Keep the first launch interactive for QR linking.

The existing `npm start` script installs PM2 globally, starts the bot, saves the PM2 process list and tails logs. Review [the script](../package.json) before using it on a shared host. Avoid running it alongside a separate process supervisor.

If installation fails, record the first npm error and the Node.js and npm versions. If a provider fails, try local help first to distinguish a connection issue from a service issue. Redact logs before sharing them.
