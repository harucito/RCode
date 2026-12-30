/** Contract between the extension logic and the webview. See AGENTS.md, section 5. */

export type Concept = "basics" | "ownership" | "borrowing" | "lifetimes" | "types";

export interface CaseSummary {
  case_id: string;
  kind: "fix" | "solve";
  title: string;
  level: number;
  concept: Concept;
  difficulty: number;
  status: "locked" | "new" | "in_progress" | "solved";
  due: boolean;
}

export interface Profile {
  ratings: Record<Concept, number>;
  unlocked_level: number;
  solved: number;
  due_today: number;
}

export interface CaseDetail {
  case_id: string;
  kind: "fix" | "solve";
  title: string;
  level: number;
  concept: Concept;
  difficulty: number;
  story: string;
  code: string;
  lesson: { text: string; example: string } | null;
  question: { text: string; options: { id: string; text: string }[] } | null;
  problem: {
    input: string;
    output: string;
    time_limit_ms: number;
    examples: { input: string; output: string }[];
  } | null;
}

export interface Prediction {
  correct: boolean;
  answer: string;
  reason: string;
  error_code: string;
}

export interface Span {
  file: string;
  line_start: number;
  column_start: number;
  line_end: number;
  column_end: number;
  is_primary: boolean;
  label: string | null;
}

export interface Diagnostic {
  level: string;
  code: string | null;
  message: string;
  spans: Span[];
  explanation: string | null;
}

export interface CheckResult {
  compiles: boolean;
  solved: boolean;
  diagnostics: Diagnostic[];
  tests: {
    passed: number;
    failed: number;
    first_failure: { input: string; expected: string; actual: string } | null;
  } | null;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  source?: "rules" | "model";
}

/** Everything the webview needs to draw one screen. */
export type ViewState =
  | { view: "loading" }
  | { view: "setup"; missing: "cargo" | "rustcd" }
  | { view: "error"; message: string }
  | { view: "home"; cases: CaseSummary[]; profile: Profile; next: string | null }
  | { view: "lesson"; case: CaseDetail }
  | { view: "predict"; case: CaseDetail }
  | {
      view: "work";
      case: CaseDetail;
      /** `null` in `solve` cases. */
      prediction: Prediction | null;
      /** `null` until the first check. */
      check: CheckResult | null;
      hints: string[];
      chat: ChatMessage[];
      /** True while a check or an assistant answer is running. */
      busy: boolean;
    }
  | {
      view: "solved";
      case: CaseDetail;
      rating_before: number;
      rating_after: number;
      next: string | null;
    }
  | { view: "solution"; case: CaseDetail; code: string; explanation: string };

/** What the learner did in the webview. */
export type UserAction =
  | { action: "open_home" }
  | { action: "open_case"; case_id: string }
  | { action: "finish_lesson" }
  | { action: "predict"; option: string }
  | { action: "open_file" }
  | { action: "check" }
  | { action: "hint" }
  | { action: "ask"; message: string }
  | { action: "show_solution" }
  | { action: "retry_setup" };
