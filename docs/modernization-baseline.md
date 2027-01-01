# BotMei v2 — modernization baseline

Baseline: `main` at `080318902dd5d9f319d980e235783c1d3d3180bf`, 2027-01-01.
The planned target is Bun and TypeScript. Node.js 24 and 26 remain supported for offline tests during migration. This PR adds offline compatibility checks only; it does not change the bot runtime.

## Inventory

- 57 tracked JavaScript files, about 7,741 JS lines (including tests and locale).
- 17 direct dependencies and 415 lockfile entries. Nine locked direct versions were behind npm's latest tag in the audit snapshot.
- The legacy import loader is opaque; literal-reference analysis is not proof that a dependency is unused. Establish original source and attribution before replacing it or making license claims.
- The entry point, command dispatch, media providers and data handling still need functional fixture coverage. Issue #1 is separate and remains open.

The command groups below count explicit `cmd:` declaration lines in `helpers/Events/`. They are registration sites, not unique commands: aliases and dynamic registration affect the final count.

| Handler group | Declaration sites | Planned fixture coverage |
| --- | ---: | --- |
| about | 1 | Help and locale |
| ai | 17 | Mock provider responses and failures |
| downloader | 7 | Offline media/provider fixtures |
| group | 7 | Authorized test-group behavior, no live accounts in CI |
| maker | 4 | Synthetic media conversions |
| others | 5 | Menu and ordinary message behavior |
| owner | 13 | Controlled administrative test fixtures |
| relationship | 4 | Existing tier tests plus data changes |
| search | 3 | Local provider fixtures |
| tools | 17 | Small command-specific fixtures |
| tts | 3 | Mock response and generated audio fixture |
| Total | 81 | One dynamic declaration, not a runtime feature count |

## Initial synthetic comparison

Mac mini M4, arm64, Node 26.8.2 versus Bun 1.4.4. Each process imports only the pure relationship-tier module, invokes it 100,000 times with deterministic integer inputs and prints a checksum. Two warm-up runs and seven measured processes per runtime; elapsed wall time includes process launch, import, the loop and console output. Peak RSS is measured using macOS `/usr/bin/time -l`. Median results:

| Runtime | Elapsed | Peak RSS | Checksum |
| --- | ---: | ---: | ---: |
| Node 26.8.2 | 25.2 ms | 42.4 MiB | 827140 |
| Bun 1.4.4 | 9.5 ms | 16.5 MiB | 827140 |

This is a synthetic microbenchmark, not a BotMei throughput, network, VPS or production memory benchmark. It must not be generalized to Baileys, FFmpeg or AI provider latency.

## Acceptance for this foundation

- Run `npm test` with Node 24/26 and `bun run test:bun` with Bun 1.4.4 from a Git checkout.
- Both suites run relationship-tier tests, parse tracked JavaScript/JSON without starting the bot, and verify invalid JavaScript is rejected.
- No runtime dependencies or live credentials are needed. The GitHub CI job installs only the Bun executable; dependencies and application startup remain out of scope.
- No WhatsApp connection, provider requests, changes to data, or FFmpeg execution.

Next changes must be separate, reviewed PRs: map legacy import behavior, make imports explicit in reviewed pure modules, separate startup from global provisioning, incrementally add TypeScript type checking, then migrate Baileys and other dependencies. Do not claim Bun runtime support until integration, data/session recovery and Linux installation have been verified.
