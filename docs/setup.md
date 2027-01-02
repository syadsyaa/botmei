[BotMei](../README.md) / Setup

# Run your own instance

Use a separate working copy for the running bot. Keep your development checkout clean so local account settings never enter a patch.

## Before linking

1. Check your tools with `node --version`, `npm --version` and `ffmpeg -version`. The package specifies no Node.js version. Record the version you test.
2. Run `npm run setup` from the repository root. In the runtime copy, edit `toolkit/set/config.json`. Preserve the existing JSON types. Replace the entire `owner` list with accounts you control. Review `ownername`, `botname`, `botfullname` and `botnickname`, then select `id` or `en` for `locale`.
3. Review the behavior switches in `cfg`, including `ai_interactive.group` and `ai_interactive.private`. Review `api` and the relevant [service code](../machine/) before sending content to a provider. Use your own provider settings.
4. Protect `connection/session/`, `machine/tokens/` and `toolkit/db/`. These local paths can contain credentials, user records and group preferences. The ignore rules cover newly created runtime files, local environment files and generated artifacts.

   **Upgrading an existing installation:** stop the bot and back up the entire working directory securely before updating. Do not pull over a running or dirty installation. Clone the new version into a separate directory, then copy the old `toolkit/set/config.json`, `toolkit/db/`, `connection/session/` and `machine/tokens/` into the same respective paths in the new checkout before running setup. Preserve other local plugins or settings separately. Setup only creates missing files; it never replaces existing files. Verify the new instance before retiring the old copy. Do not run two processes with the same session.

   Tracked defaults are now under `toolkit/defaults/`; instance-specific files are ignored by Git. A fresh configuration has no owner or provider credentials and must be configured before linking.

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
