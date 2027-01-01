[BotMei](../README.md) / Development

# From message to reply

```mermaid
flowchart LR
  A[WhatsApp] <--> B[Baileys]
  B --> C[Message helpers]
  C --> D[Command handlers]
  D --> E[AI and media services]
  D <--> F[Local JSON data]
  D --> B
```

## Trace a sticker

1. [The entry point](../index.js) creates the socket and wires up connection events.
2. [Message utilities](../helpers/utils.js) recognize the command prefix. [The event module](../helpers/events.js) handles command dispatch.
3. [The maker handler](../helpers/Events/maker.js) registers `sticker`, `s`, `setiker` and `stiker`. It declares an energy cost of 5 and accepts images or short videos.
4. The handler selects an image or video conversion helper and sends the sticker as a quoted reply.

## Add a command

Choose the closest module in [helpers/Events](../helpers/Events/). Follow its existing registration pattern. Declare aliases, menu visibility, permission checks and media requirements together. Keep provider-specific work in [machine](../machine/). Add response text for both languages in [locale](../toolkit/set/locale/).

Check the changed module with `node --check path/to/file.js`. This checks syntax only. In a test chat, try valid input, missing input and a restricted account where applicable. Record the actual results in the pull request.
