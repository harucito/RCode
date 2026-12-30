# Contributing

1. Open an issue before a large change.
2. Create a branch from `main`: `dev/...` or `design/...`.
3. Run the format, lint and tests for the part you changed. The commands are in section 9 of [AGENTS.md](AGENTS.md).
4. Open a small pull request about one thing. Another person reviews it.

Everything is written in English.

## Propose a case

Copy an existing case and change its files:

| Kind | Copy from | Files |
|---|---|---|
| `fix`, level 1 with a lesson | `cases/visit-counter/` | `case.toml`, `broken.rs`, `solution.rs`, `tests.rs` |
| `fix`, level 2 or higher | `cases/name-tag/` | `case.toml`, `broken.rs`, `solution.rs`, `tests.rs` |
| `solve` | `cases/matching-gears/` | `case.toml`, `starter.rs`, `solution.rs`, `io/` |

In `tests.rs`, the learner's crate is called `exercise`. The rules for cases are in section 7 of [AGENTS.md](AGENTS.md). Write original content.

## License

By contributing, you agree that your work is published under MIT or Apache-2.0, at the choice of whoever uses it.
