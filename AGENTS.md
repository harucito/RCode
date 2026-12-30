# rustCD: learn Rust by solving its errors

Open source VSCodium extension that teaches Rust through compiler errors and Codeforces-style challenges. Learners start with the basics, predict what the compiler will say, fix the code, and climb in rating as the problems get harder.

**What makes it different: a coach that learns from your own code.** Three ideas define rustCD. Protect them when priorities compete:

1. **My errors.** The errors you hit in your own projects come back days later as practice.
2. **Stars.** Compiling is the start, not the goal. Better solutions earn more stars.
3. **From practice to a real contribution.** The top levels use errors that real open source projects had, and end with your first contribution.

**Everything is local.** Each person has the cases, their progress, their rating and their own assistant on their computer. There is no server, account or online leaderboard.

**Everything in this repository and in the app is in English:** interface, cases, code, commits, issues, pull requests and docs. Talk to your human in whatever language they use.

## 1. Before you start: which agent are you?

Two people build rustCD in parallel, each with their own Claude. If your human has not told you your role, ask. Do not guess.

| | Development agent | Design agent |
|---|---|---|
| Human | `harucito` | `JulianRodriguezETH` |
| Builds | Engine, extension logic, cases, CI | Interface, visual system, learning texts |
| Languages | Rust, TypeScript | HTML, CSS, TypeScript |
| Owns | `engine/`, `cases/`, `extension/src/`, `extension/test/`, `.github/` | `design/`, `extension/webview/`, `extension/media/` |
| Branch prefix | `dev/` | `design/` |
| Tasks | Section 7 | Section 8 |

Shared: `protocol/`, `extension/shared/`, the config files in `extension/`, and the files in the root. Changes there need approval from both people.

**Do not edit the other agent's folders.** If you need something from them, open an issue labelled `for-dev` or `for-design`. One exception: Design may edit the texts in any `case.toml` (title, story, lesson, question, explanation, hints), and Development reviews that they are technically correct.

**Both humans are learning Rust too.** When you explain your work, use plain words and define each new Rust concept the first time it appears.

## 2. How learning works

### Three kinds of case

| Kind | What the learner does | Solved when |
|---|---|---|
| `fix` | Repairs short code that does not compile | It compiles and its tests pass |
| `solve` | Writes a program from a problem statement, as on Codeforces | Its output is correct for every test, within the time limit |
| `recall` | Remembers an error saved from their own project | They say which error it was |

**`fix` flow**

1. **Learn.** Level 1 cases open with a one-minute lesson and a working example. Later levels have none.
2. **Predict.** Show the code and ask what the compiler will say. No error is visible yet.
3. **See.** Compile for real and explain the error on the affected lines.
4. **Fix.** The learner edits the file. Saving checks it again.
5. **Review.** The case returns after 1, 3, 7 and 14 days. A wrong prediction, or asking for the solution, sends it back to 1 day.

**`solve` flow:** read the statement and examples, write the program, save to test it. There is no prediction, and solved cases do not come back for review.

### Stars

Solving a case earns the first star. The others reward writing good Rust, not only satisfying the compiler.

| Star | Meaning | How it is checked |
|---|---|---|
| 1 | It works | The case is solved |
| 2 | It is idiomatic: written the way experienced Rust programmers would | `cargo clippy` gives no warnings, and the code uses nothing in the case's `avoid` list, such as `.clone()` where borrowing is enough |
| 3 | It is efficient | `solve` only: the largest test takes at most 3 times as long as `solution.rs` on the same computer. Anything under 100 ms passes |

- Each case sets its maximum in `case.toml`. Give 3 stars only where efficiency makes a real difference.
- After solving, show the goal of the next star, never the code. The learner can stop or improve the solution.
- Check `avoid` on real code, not on comments or strings.
- If clippy is not installed, say that the second star cannot be checked. Do not mark it as failed.
- Stars never change the rating.

### My errors

1. An error appears in the learner's own project. An action next to it offers **Save this error**. Nothing is saved without that click.
2. The engine stores a short copy: the error code, the message, and the function around it, up to 30 lines. The learner sees the copy before saving it.
3. It comes back as a `recall` case after 1, 3, 7 and 14 days: the code is shown and the learner picks which error it had, from three options of similar errors.
4. Then the original message and an explanation appear, with a case of the same concept to practice.

- `recall` cases are never compiled. They need no level and have no stars.
- Score: 1 if right, 0 if wrong, with `K = 16`. Their difficulty equals the current rating of the concept. Errors with no known concept do not change the rating.
- The copies stay in the user's data folder. Never send them anywhere, never include them in a results file, and never give them to the assistant unless the learner opens that case.
- The learner can list and delete them at any time.
- Checking a project runs its build scripts, so do it only in a trusted workspace.
- In v0.2, "Shrink" reduces a saved error to the smallest code that still fails, so it becomes a real `fix` case.

### Levels

Basics first, real difficulty later. Difficulty uses the same kind of scale as Codeforces.

| Level | Name | Difficulty | Content |
|---|---|---|---|
| 1 | Foundations | 800-900 | Variables, types, functions, structs, `match`. Every case has a lesson |
| 2 | Ownership | 1000-1200 | Moves, borrowing, mutability. First `solve` cases |
| 3 | Abstractions | 1300-1500 | Lifetimes, traits, generics, collections |
| 4 | Challenges | 1600-1900 | Mostly `solve`: algorithms, efficiency, large inputs |
| 5 | Expert | 2000+ | Several concepts at once, tight time limits |

- A level unlocks when 80% of the previous one is solved.
- Someone who already knows Rust can skip a level by passing 3 of its hardest cases without help.
- Never use a concept in a case before a lower level has taught it.

### Rating

- One rating per concept: `basics`, `ownership`, `borrowing`, `lifetimes`, `types`. All start at 800.
- Score of an attempt, from 0 to 1. `fix`: 0.4 for a correct prediction plus 0.6 for solving it. `solve`: 1 for solving it. Both lose 0.1 per hint or assistant question, up to 0.3. Asking for the solution scores 0.
- Expected score: `1 / (1 + 10^((difficulty - rating) / 400))`.
- New rating: `rating + K * (score - expected)`, with `K = 32` on the first attempt and `K = 16` on reviews. Computed once, when the attempt closes.
- `next` offers due reviews first. Then, among unlocked cases of the lowest-rated concept, the unsolved one whose difficulty is closest to `rating + 100`.
- Speed never counts.

### The assistant

Helps the learner during a case. Two modes, one interface:

| Mode | How it answers | Needs |
|---|---|---|
| `rules` (default) | With the explanations and hints written in the case | Nothing |
| `model` (optional) | With an AI model on the same computer, through Ollama | Ollama and a downloaded model |

- **It guides, it does not solve.** It asks questions and points at where to look. It never hands over the corrected code.
- **The compiler and the tests decide.** Only `check` can say that a case is solved.
- In `fix` cases it is unavailable before the prediction, so it cannot reveal the error.
- The model receives the current code, the real diagnostics and the hints already seen. It never receives the solution.
- It only returns text: it runs no commands and edits no files.
- The engine connects only to the local address (`127.0.0.1` or `localhost`). Do not offer cloud models, even if Ollama lists them.
- If the model does not answer, fall back to `rules` and say so in `source`.
- The interface warns that a local model can be wrong.

## 3. Architecture

```text
extension/webview  <--messages-->  extension/src  --runs-->  rustcd (Rust)  --runs-->  cargo
     (Design)                       (Development)             (Development)
                                                                  +--optional-->  local model (Ollama)
```

- `extension/webview/` only draws state and reports user actions. It never runs the engine.
- `extension/src/` runs the engine and turns its answers into state. It stores no progress.
- The engine knows nothing about the editor: it must also work from a terminal.
- rustCD is an extension, **not a fork** of VSCodium.
- Once installed, everything works offline, without accounts or telemetry.

```text
engine/              crate of the `rustcd` binary
cases/<id>/          case.toml, plus:
                       fix:   broken.rs   solution.rs  tests.rs
                       solve: starter.rs  solution.rs  io/01.in  io/01.out ...
protocol/fixtures/   one example JSON per engine response
extension/shared/    types for the messages between src and webview
extension/src/       extension logic
extension/webview/   interface
design/              visual system, wireframes and decisions
```

## 4. Contract 1: engine and extension (protocol v1)

The JSON files in `protocol/fixtures/` are the reference. The engine tests that its output has that shape.

- Each command prints **a single JSON object** to stdout. Logs go to stderr.
- Exit code `0`: the command worked, even if the learner's code does not compile. Any other code: the tool failed, and the JSON is `{"protocol":1,"error":{"kind":"...","message":"..."}}`.
- `error.kind`: `cargo_not_found`, `case_not_found`, `case_locked`, `prediction_required`, `workspace_invalid`, `timeout` or `internal`.
- Lines and columns start at 1, as in rustc. Columns count Unicode characters. The extension converts them to the editor format, which starts at 0 and counts UTF-16 units.
- Adding an optional field is compatible. Removing or renaming one requires a new `protocol` number.

| Command | Returns |
|---|---|
| `rustcd list` | Every case, with its level, status and whether a review is due |
| `rustcd next` | `{"protocol":1,"case_id":"..."}`, or `null` if nothing is left |
| `rustcd show <id>` | Story, lesson, code and question, without revealing the answer |
| `rustcd predict <id> --option <option>` | Whether it was right, and why. `fix` and `recall` |
| `rustcd start <id> --dir <path>` | Creates the project and returns the file to edit |
| `rustcd check <id> --dir <path>` | Diagnostics, tests and whether it is solved |
| `rustcd hint <id> --level <1-3>` | One hint, from vaguest to most direct |
| `rustcd ask <id> --dir <path>` | Assistant answer. Reads the conversation from stdin |
| `rustcd solution <id>` | The explained solution. Closes the attempt with a score of 0 |
| `rustcd capture --dir <project> --file <path> --line <n>` | A preview of the error at that line. With `--save`, stores it |
| `rustcd errors` | Saved errors. `rustcd errors --delete <id>` removes one |
| `rustcd profile` | Rating per concept, unlocked level, solved cases and due reviews |

`start` never overwrites existing work, except with `--reset`.

`list` and `show` never include the error code of a case that has not been predicted, and its `id`, title and story must not hint at it. `predict` returns it in `error_code`.

Example, `check` on code that does not compile:

```json
{
  "protocol": 1,
  "case_id": "name-tag",
  "compiles": false,
  "solved": false,
  "diagnostics": [
    {
      "level": "error",
      "code": "E0382",
      "message": "borrow of moved value: `name`",
      "spans": [
        { "file": "src/lib.rs", "line_start": 7, "column_start": 25, "line_end": 7, "column_end": 29, "is_primary": false, "label": "value moved here" },
        { "file": "src/lib.rs", "line_start": 8, "column_start": 15, "line_end": 8, "column_end": 19, "is_primary": true, "label": "value borrowed here after move" }
      ],
      "explanation": "The value moved into count on line 7, so it is no longer available on line 8."
    }
  ],
  "tests": null,
  "stars": null
}
```

When it compiles, `tests` is `{"passed": 1, "failed": 0, "first_failure": null}`. In `solve` cases, `first_failure` is `{"input", "expected", "actual"}`. `solved` is `true` only if every test passes, and then `stars` is `{"earned", "max", "next_goal"}`. `code` and `explanation` can be `null`.

## 5. Contract 2: logic and interface

`extension/shared/messages.ts` defines two types:

- `ViewState`: everything the webview needs to draw a screen. Development sends it.
- `UserAction`: what the learner did. Design sends it.

The webview is a function of the last `ViewState` received. This lets Design build every screen with example states, without waiting for the engine or opening VSCodium.

## 6. Shared base

Already in the repository: folder structure, licenses, fixtures, message types, CI and three example cases (`visit-counter`, `name-tag`, `matching-gears`). Both agents can start now.

## 7. Development agent

1. **Read:** `list` and `show` from `cases/`.
2. **Run `fix` cases:** `start` and `check`. Use `cargo check --message-format=json`, keep messages with `reason == "compiler-message"` and, if it compiles, run the tests with a time limit.
3. **Extension client:** one module that runs `rustcd`, validates the JSON and has a `mock` mode that reads the fixtures. Sidebar list, file opening, diagnostics and check on save.
4. **Learning:** `predict`, `hint`, `solution`, `next` and `profile`, with levels and rating. Progress lives in the user's data folder, never in the repo.
5. **Run `solve` cases:** build in release mode, feed each `io/*.in`, and compare the output with its `.out`, ignoring trailing whitespace.
6. **Assistant:** `ask` in `rules` mode. In v0.2, `model` mode with `POST http://localhost:11434/api/chat` and `"stream": false`.
7. **Stars:** clippy, the `avoid` list and the time comparison.
8. **My errors:** `capture`, `errors` and `recall` cases, plus the **Save this error** action in the editor.
9. **Validator:** `rustcd validate`, for CI. Each `broken.rs` fails with the error code in its `case.toml`, each solution passes its tests and earns every star, and every case follows the rules below.
10. **Cases for v0.1:**

| Level | Kind | Cases |
|---|---|---|
| 1 | `fix` | E0384 immutable variable, E0425 unknown name, E0308 mismatched types, E0061 wrong number of arguments, E0004 incomplete `match`, E0599 missing method |
| 2 | `fix` | E0382, E0505, E0507 (ownership), E0499, E0502, E0596 (borrowing) |
| 2 | `solve` | Two problems, at 1000 and 1200 |

**Rules for cases**

- `fix`: one error, under 30 lines, a concrete story.
- `solve`: statement, input and output format, limits, at least 2 visible examples and 5 tests that include edge cases.
- Every case has a difficulty, an explanation and three hints. Level 1 also has a lesson.
- No external dependencies, `build.rs`, procedural macros, `unsafe`, network, files or processes: cases run on other people's computers. A `solve` case only reads stdin and writes stdout.
- Write original content. Do not copy from Codeforces, Rustlings or any course.
- Real-world cases (v0.3) are the exception: they come from a bug already fixed in an open source project. Its license must allow it, and `case.toml` records the project, commit and license in `[source]`.
- A human reads every community case before it is merged.

**Security**

- Run the binary with an argument list, never a shell string. Do not run it in untrusted workspaces.
- Do not open the case file before the prediction: rust-analyzer would show the error and spoil the exercise.

## 8. Design agent

1. **Preview:** a page that draws the webview with an example of every `ViewState`, in a normal browser, with `npm run preview`.
2. **Visual system** in `design/`: spacing, type, icons, components and their states.
3. **Home:** level map, rating per concept, today's reviews and the next case.
4. **`fix` screens:** lesson, prediction, explained error and solved.
5. **`solve` screens:** statement, examples, and the first failing test with expected and actual output.
6. **Stars and My errors:** stars earned and the goal of the next one, preview before saving an error, `recall` question, and the list of saved errors.
7. **Assistant:** chat inside the case panel. Shows whether `rules` or `model` is answering. The conversation is not saved.
8. **First run and problems:** missing `cargo` or `rustcd`, loading, errors and empty states.
9. **Identity:** extension icon and README images.
10. **Texts:** review lessons, stories and hints so that a beginner understands them.

**Interface rules**

- Keep VSCodium clean: one sidebar view and one panel, no unnecessary notifications.
- Use the theme colors (`--vscode-*`), so it works in light, dark and high contrast themes.
- Everything works with the keyboard, and no state depends on color alone.
- A beginner sees one clear next step on each screen. Level 1 explains; higher levels show less help up front.
- Celebrate progress without pressure: no countdowns, no streaks lost.
- Plain HTML, CSS and TypeScript. Discuss any framework with both humans first.
- Strict Content Security Policy, no remote resources. Show engine and assistant text as text, never as unsanitized HTML.

## 9. Commands

| | Engine (`engine/`) | Extension (`extension/`) |
|---|---|---|
| Format | `cargo fmt --check` | `npm run format:check` |
| Lint | `cargo clippy --all-targets -- -D warnings` | `npm run lint` |
| Test | `cargo test` | `npm test` |
| Build | `cargo build` | `npm run build` |

Run the ones for the parts you changed before each pull request.

## 10. GitHub

- `main` always works. Changes arrive by pull request, with CI passing.
- One branch per task: `dev/check-command`, `design/prediction-screen`.
- The other person reviews each pull request. Keep it small and about one thing.
- Conventional Commits: `feat(engine): add check command`, `feat(webview): add prediction screen`.
- Contract changes go in their own pull request, labelled `contract`, and update this file, the fixtures and the types together.

At the start of each session: update `main`, check open issues and pull requests, and create your branch. At the end, write in the pull request what is done, what is missing and what blocks the other agent.

**Ask your human before** merging a pull request, publishing a release, changing repository settings, deleting branches or adding a dependency. Never push directly to `main` or force push shared branches. Never commit tokens or keys.

## 11. When a task is done

- [ ] Format, lint and tests pass, and new behavior has tests.
- [ ] Engine output matches the fixtures.
- [ ] Only your own folders changed, or the pull request explains why not.
- [ ] If the interface changed, the pull request has a screenshot in a light and a dark theme.
- [ ] All text is in English.

## 12. Releases

- **v0.1:** levels 1 and 2, rating, stars, "My errors" with saving and recall, assistant in `rules` mode, and a `.vsix` on GitHub Releases.
- **v0.2:** level 3, "Shrink" for saved errors, assistant with a local model, Open VSX (the catalog VSCodium uses), community cases and a weekly round of 5 cases downloaded from GitHub.
- **v0.3:** levels 4 and 5, real-world cases that end with a guided first contribution to an open source project, a mini project per level that learners publish on their own GitHub, and duels between friends by comparing a results file.

Out of scope: accounts, server, online leaderboard, live contests, mobile app and cloud AI.

## 13. License

Dual licensed under **MIT or Apache-2.0**, at the user's choice. Every contribution is accepted under those terms.
