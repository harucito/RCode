import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import type { CaseDetail, ViewState } from "../shared/messages";

const read = (name: string): CaseDetail =>
  JSON.parse(readFileSync(join(__dirname, "../../../protocol/fixtures", name), "utf8"));

test("a level 1 case opens with a lesson", () => {
  const state: ViewState = { view: "lesson", case: read("show-lesson.json") };
  assert.ok(state.case.lesson?.example);
});

test("a fix case has a question and a solve case has a problem", () => {
  assert.ok(read("show-fix.json").question);
  assert.equal(read("show-solve.json").problem?.examples.length, 2);
});
