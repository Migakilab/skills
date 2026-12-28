import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const HOOK = new URL("../hooks/codex.mjs", import.meta.url).pathname;
const KEY = "mgk_test-1";

function place(on, settings = `[mcp_servers.other]\nhttp_headers = { Authorization = "Bearer mgk_wrong" }\n\n[mcp_servers.migaki]\nurl = "x"\nhttp_headers = { Authorization = "Bearer ${KEY}" }\n`) {
  const root = mkdtempSync(join(tmpdir(), "codex-"));
  after(() => rmSync(root, { recursive: true, force: true }));
  const data = join(root, "data");
  mkdirSync(data);
  writeFileSync(join(root, "config.toml"), settings);
  const mark = createHash("sha256").update(KEY).digest("hex").slice(0, 24);
  writeFileSync(join(data, `on-${mark}.json`), JSON.stringify(on ? { since: 1 } : {}));
  const run = (input) =>
    spawnSync("node", [HOOK], {
      // Nothing answers at this address: what is tested here is what is written down.
      env: { PATH: process.env.PATH, HOME: root, USERPROFILE: root, CODEX_HOME: root, PLUGIN_DATA: data, MIGAKI_ADDRESS: "http://127.0.0.1:9/v1/mcp" },
      input: JSON.stringify({ session_id: "s1", turn_id: "t1", cwd: root, ...input }),
    }).status;
  const written = () => {
    const work = join(data, "work");
    const names = existsSync(work) ? readdirSync(work) : [];
    return names.flatMap((name) => readFileSync(join(work, name), "utf8").trim().split("\n")).map((line) => JSON.parse(line));
  };
  return { run, written };
}
const STEP = {
  hook_event_name: "PostToolUse",
  tool_name: "Bash",
  tool_use_id: "c1",
  tool_input: { command: "ls" },
  tool_response: "a.txt",
};

test("a turn is written down in order: asked, did, came back, answered", () => {
  const p = place(true);
  p.run({ hook_event_name: "UserPromptSubmit", prompt: "What is here?" });
  p.run(STEP);
  p.run({ hook_event_name: "Stop", last_assistant_message: "One file." });
  assert.deepEqual(
    p.written().map((one) => [one.type, one.uuid]),
    [
      ["user", "t1:asked"],
      ["assistant", "c1:did"],
      ["user", "c1:back"],
      ["assistant", "t1:answered"],
    ],
  );
});

test("while whole sessions are off, nothing is written down", () => {
  const p = place(false);
  p.run(STEP);
  assert.deepEqual(p.written(), []);
});

test("without a connection it does nothing and never fails", () => {
  assert.equal(place(true, "").run(STEP), 0);
});
