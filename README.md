# rustCD

Learn Rust by solving its errors, inside VSCodium.

- **Start with the basics.** Short lessons, then code that does not compile. Predict what the compiler will say, see the error explained, and fix it.
- **Then take on real challenges.** Codeforces-style problems that get harder as your rating grows.
- **Practice your own errors.** Save an error from your project, and it comes back days later until you master it.
- **Go beyond "it compiles".** Earn stars for solutions that are idiomatic and efficient.
- **Get help without spoilers.** An assistant that guides you but never hands you the answer.

Everything runs on your computer: no accounts, no server, no telemetry.

## Status

Under construction: the features above are the goal, not what works today. For now the repository has the project base: three example cases, the contracts between the parts, and automated checks. **There is no version to install yet.** The plan is in section 12 of [AGENTS.md](AGENTS.md).

## Structure

| Folder | Content |
|---|---|
| `engine/` | Rust engine: checks code, tracks progress and guides the learner |
| `extension/` | VSCodium extension in TypeScript |
| `cases/` | The cases and challenges |
| `design/` | Visual system and design decisions |
| `protocol/` | Example messages between the engine and the extension |

## Development

You need [Rust](https://rustup.rs) and Node.js 22.

```sh
cd engine && cargo test
```

```sh
cd extension && npm ci && npm test
```

To contribute, read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Use rustCD under the [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE) license, whichever you prefer.
