// Codex says what happens as it happens, so this writes the session down on this computer in the form keep.mjs reads, and keep.mjs sends
// it. Nothing is written, here or in Migaki Suite, until its person switched on "Keep whole sessions".
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { signedInAs } from "./connection.mjs";

const DATA = process.env.PLUGIN_DATA ?? process.env.CLAUDE_PLUGIN_DATA;
const FORGET_AFTER_MS = 60 * 86_400_000;
const hash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 24);

/** One connected with a key has it where Codex keeps the connection itself: in its own settings. */
function keyOf() {
  const settings = readFileSync(join(process.env.CODEX_HOME ?? join(homedir(), ".codex"), "config.toml"), "utf8");
  const ours = /^\[mcp_servers\.migaki\]\s*$([\s\S]*?)(?=^\[|(?![\s\S]))/m.exec(settings)?.[1] ?? "";
  return /Bearer (mgk_[\w-]+)/.exec(ours)?.[1];
}

const isOn = (who) => {
  try {
    return JSON.parse(readFileSync(join(DATA, `on-${hash(who)}.json`), "utf8")).since !== undefined;
  } catch {
    return false;
  }
};

function linesOf(input) {
  const { turn_id: turn, tool_use_id: tool } = input;
  if (input.hook_event_name === "UserPromptSubmit") return [["user", `${turn}:asked`, input.prompt]];
  if (input.hook_event_name === "Stop")
    return input.last_assistant_message
      ? [["assistant", `${turn}:answered`, [{ type: "text", text: input.last_assistant_message }]]]
      : [];
  if (input.hook_event_name !== "PostToolUse") return [];
  const back = input.tool_response;
  return [
    ["assistant", `${tool}:did`, [{ type: "tool_use", id: tool, name: input.tool_name, input: input.tool_input }]],
    [
      "user",
      `${tool}:back`,
      [{ type: "tool_result", tool_use_id: tool, content: typeof back === "string" ? back : JSON.stringify(back ?? "") }],
    ],
  ];
}

function main() {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const signedIn = signedInAs("codex");
  const key = signedIn ? undefined : keyOf();
  const who = signedIn ?? key;
  if (!who || !DATA) return;
  const work = join(DATA, "work");
  mkdirSync(work, { recursive: true, mode: 0o700 });
  const file = join(work, `${hash(input.session_id)}.jsonl`);
  if (isOn(who))
    for (const [type, uuid, content] of linesOf(input))
      appendFileSync(file, `${JSON.stringify({ type, uuid, timestamp: new Date().toISOString(), message: { content } })}\n`, {
        mode: 0o600,
      });
  const { hook_event_name: event, session_id, cwd } = input;
  if (event !== "Stop" && event !== "SessionStart") return;
  for (const name of event === "SessionStart" ? readdirSync(work) : [])
    if (Date.now() - statSync(join(work, name)).mtimeMs > FORGET_AFTER_MS) rmSync(join(work, name), { force: true });
  const nothingYet = !existsSync(file);
  spawn(
    process.execPath,
    [
      fileURLToPath(new URL("./keep.mjs", import.meta.url)),
      // With nothing written yet, it only asks whether whole sessions are on now.
      JSON.stringify({ hook_event_name: nothingYet ? "SessionStart" : event, session_id, transcript_path: file, cwd }),
    ],
    {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
      env: { ...process.env, MIGAKI_KIND: "codex", CLAUDE_PLUGIN_DATA: DATA, ...(key ? { CLAUDE_PLUGIN_OPTION_KEY: key } : {}) },
    },
  ).unref();
}

// Keeping a session must never stop or slow the work itself.
try {
  main();
} catch {}
