import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { parseResponse } from "../src/protocol";

const fixtures = join(__dirname, "../../../protocol/fixtures");

for (const name of readdirSync(fixtures).filter((file) => file !== "ask-input.json")) {
  test(`parses ${name}`, () => {
    assert.ok(parseResponse(readFileSync(join(fixtures, name), "utf8")));
  });
}

test("rejects another protocol version", () => {
  assert.throws(() => parseResponse('{"protocol": 2}'));
});
