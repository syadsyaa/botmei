<p align="center">
  <img src="docs/assets/botmei.png" width="100%" alt="BotMei — a modular WhatsApp bot built with Node.js and Baileys. Mei, an orange kitten in a mint scarf, leaps toward a chat bubble.">
</p>

<p align="center">
  <a href="https://botmei.pages.dev"><strong>Website</strong></a> ·
  <a href="#quick-start"><strong>Quick start</strong></a> ·
  <a href="#commands">Commands</a> ·
  <a href="docs/setup.md">Configuration</a> ·
  <a href="docs/development.md">Architecture</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="https://github.com/syadsyaa/botmei/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/syadsyaa/botmei?style=flat-square&amp;color=56dfb0&amp;labelColor=173340"></a>
  <a href="https://github.com/syadsyaa/botmei/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/syadsyaa/botmei?style=flat-square&amp;color=95ceff&amp;labelColor=173340"></a>
</p>

Turn a photo into a sticker, read a message aloud, or manage links in a group chat. BotMei runs on your own machine and supports English and Indonesian. Each command family has its own [handler](helpers/Events), so you can follow a message from chat to code.

## Quick start

Use a fresh working copy with Node.js, npm and Git. Install FFmpeg for media conversion. See [setup and deployment](docs/setup.md) for details.

```sh
git clone https://github.com/syadsyaa/botmei.git
cd botmei
npm ci
npm run setup
```

> [!IMPORTANT]
> Before linking WhatsApp, review [owner access and local storage](docs/setup.md#before-linking). Edit the generated local configuration; it is no longer tracked. Keep private values, session files and chat data out of commits. Existing installations must follow the [backup and migration instructions](docs/setup.md#before-linking) before upgrading.

From the repository root, run `node index.js`. In WhatsApp, open **Linked devices → Link a device** and scan the terminal QR code. Send **`#help list`** to the linked account from another account to check that messages reach the bot.

## Commands

| Try this | What to expect | Handler |
| --- | --- | --- |
| `#help list` | Browse available help topics | [Help](helpers/Events/about.js) |
| Image with caption `#sticker` | Get a sticker back in the chat | [Maker](helpers/Events/maker.js) |
| `#help antilink` | Read the guide to group link filtering | [Help](helpers/Events/about.js) |
| `#gpt Explain a lunar eclipse` | Ask the configured AI service a question | [AI](helpers/Events/ai.js) |
| `#gtts id\|Selamat pagi` | Request spoken audio | [Speech](helpers/Events/tts.js) |

Some commands check permissions, premium status or energy. AI and speech features may depend on external services. These examples illustrate the registered handlers. Live provider availability and current WhatsApp compatibility are unverified.

## Under the hood

[Baileys connection](index.js) → [message handling](helpers/) → [command handlers](helpers/Events/) → [service integrations](machine/)

See the [architecture diagram and development guide](docs/development.md) to trace a command or add a new one.

---

<p align="center">
  <a href="docs/assets/mei-logo.png"><img src="docs/assets/mei.png" width="88" alt="Mei, the BotMei mascot"></a><br>
  <a href="docs/assets/mei.png">Avatar</a> · <a href="docs/assets/mei-logo.png">Full-size logo</a>
</p>

Based on **ReimuBot** by **@Hzkun**. The original [package metadata](package.json) declares ISC. BotMei is an independent project unaffiliated with WhatsApp.
