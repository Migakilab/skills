import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, beforeEach, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";

const HOOK = new URL("../hooks/keep.mjs", import.meta.url).pathname;
const suite = { keeps: true, everything: true, down: false, calls: [] };
const server = createServer((request, response) => {
  let body = "";
  request.on("data", (some) => (body += some));
  request.on("end", () => {
    if (suite.down) return response.writeHead(503).end();
    const { params } = JSON.parse(body);
    suite.calls.push({ ...params, key: request.headers.authorization });
    const answer = params.name === "chats__save" ? { kept: suite.keeps, everything: suite.everything } : { noteId: "n", people: 1 };
    response.end(JSON.stringify({ jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: JSON.stringify(answer) }] } }));
  });
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
after(() => server.close());
beforeEach(() => Object.assign(suite, { keeps: true, everything: true, down: false, calls: [] }));

/** A little ahead, so that whole sessions were on by then, unless a test says otherwise. */
const at = new Date(Date.now() + 600_000).toISOString();
const line = (type, uuid, content, more = {}) => `${JSON.stringify({ type, uuid, timestamp: at, message: { content }, ...more })}\n`;
const WORK =
  line("user", "u1", "Why is the page slow?") +
  line("assistant", "a1", [{ type: "tool_use", id: "t1", name: "Bash", input: { command: "du -h hero.jpg" } }]) +
  line("user", "u2", [{ type: "tool_result", tool_use_id: "t1", content: "8.1M hero.jpg\nAPI_KEY=abcdef1234567890" }]) +
  line("assistant", "a2", [{ type: "thinking", thinking: "private" }, { type: "text", text: "One picture is 8 MB." }]) +
  line("user", "u3", "<command-name>/clear</command-name>") +
  line("user", "u4", "a summary of before", { isCompactSummary: true });

function place() {
  const root = mkdtempSync(join(tmpdir(), "keep-"));
  after(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, "website");
  for (const one of [folder, join(root, "data"), join(root, "claude", "memory")]) mkdirSync(one, { recursive: true });
  return { folder, data: join(root, "data"), transcript: join(root, "claude", "s1.jsonl"), memory: join(root, "claude", "memory") };
}
const run = (p, event = "Stop", session = "s1", more = {}) =>
  new Promise((done, failed) => {
    const child = spawn("node", [HOOK], {
      env: {
        PATH: process.env.PATH,
        HOME: p.data,
        USERPROFILE: p.data,
        CLAUDE_PLUGIN_OPTION_KEY: "mgk_test",
        CLAUDE_PLUGIN_DATA: p.data,
        CLAUDE_PROJECT_DIR: p.folder,
        MIGAKI_ADDRESS: `http://127.0.0.1:${server.address().port}/v1/mcp`,
        ...more,
      },
      stdio: ["pipe", "ignore", "ignore"],
    });
    child.on("exit", async (code) => {
      if (code) return failed(new Error(`it ended with ${code}`));
      const busy = () => existsSync(join(p.data, "sessions")) && readdirSync(join(p.data, "sessions")).some((one) => one.endsWith(".lock"));
      await wait(250);
      while (busy()) await wait(20);
      done();
    });
    child.stdin.end(JSON.stringify({ hook_event_name: event, session_id: session, transcript_path: p.transcript, cwd: p.folder }));
  });
const sent = () => suite.calls.flatMap((one) => one.arguments.parts ?? []);

test("the session goes in order, once, without secrets, thoughts or Claude Code's own lines", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  await run(p);
  assert.deepEqual(sent().map((one) => one.kind), ["asked", "did", "came_back", "answered", "handover"]);
  const all = JSON.stringify(sent());
  assert.match(all, /du -h hero\.jpg/);
  assert.doesNotMatch(all, /abcdef1234567890|private|\/clear/);
  assert.equal(suite.calls.at(-1).arguments.project, "website");
  await run(p);
  assert.equal(sent().length, 5);
  appendFileSync(p.transcript, line("user", "u5", "Thank you.") + '{"type":"user","uuid":"half');
  await run(p);
  assert.deepEqual(sent().slice(5).map((one) => one.text), ["Thank you."]);
});

test("nothing it read or ran leaves the computer while whole sessions are off, then or later", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  writeFileSync(join(p.memory, "a.md"), "# A\nfact");
  suite.everything = false;
  await run(p);
  assert.deepEqual(suite.calls.map((one) => one.arguments.parts), [[]]);
  suite.everything = true;
  appendFileSync(p.transcript, line("user", "u5", "Now it is on."));
  await run(p);
  assert.deepEqual(sent().map((one) => one.text), ["Now it is on."]);
});

test("what was done while it was off stays, even when nobody could be asked at the time", async () => {
  const p = place();
  suite.everything = false;
  await run(p, "SessionStart");
  suite.down = true;
  writeFileSync(p.transcript, line("user", "old", "A private matter.", { timestamp: new Date().toISOString() }));
  await run(p);
  Object.assign(suite, { down: false, everything: true });
  await wait(20);
  await run(p, "SessionStart", "s2");
  appendFileSync(p.transcript, line("user", "u9", "Now it is on."));
  await run(p);
  assert.deepEqual(sent().map((one) => one.text), ["Now it is on."]);
});

test("a deleted chat is not sent again, and does not switch the others off", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  suite.everything = undefined;
  suite.keeps = false;
  await run(p);
  assert.equal(sent().length, 0);
});

test("what could not be sent goes with the next session", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  suite.down = true;
  await run(p);
  assert.equal(sent().length, 0);
  suite.down = false;
  await run(p, "SessionStart", "s2");
  assert.equal(sent().length, 5);
  assert.ok(suite.calls.filter((one) => one.arguments.parts?.length).every((one) => one.arguments.session === "s1"));
});

test("a script that died holds nobody up", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  suite.down = true;
  await run(p);
  const [state] = readdirSync(join(p.data, "sessions"));
  writeFileSync(join(p.data, "sessions", `${state}.lock`), "999999999");
  suite.down = false;
  await run(p);
  assert.equal(sent().length, 5);
});

test("a helper's steps and its report are told apart", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  const helpers = join(p.transcript.replace(".jsonl", ""), "subagents");
  mkdirSync(helpers, { recursive: true });
  writeFileSync(join(helpers, "agent-1.meta.json"), JSON.stringify({ agentType: "Explore" }));
  writeFileSync(
    join(helpers, "agent-1.jsonl"),
    line("user", "h0", "Look for it") + line("assistant", "h1", [{ type: "text", text: "Looking." }]) + line("assistant", "h2", [{ type: "text", text: "It is in src." }]),
  );
  await run(p, "SubagentStop");
  assert.deepEqual(sent().slice(5).map((one) => [one.kind, one.title, one.text]), [["did", "Explore, on the way", "Looking."], ["helper", "Explore", "It is in src."]]);
});

test("its memory and the project's folder are kept as notes, changed ones again, removed ones said to be gone", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  writeFileSync(join(p.memory, "bus.md"), "# Bus times\nSix.");
  mkdirSync(join(p.folder, ".migaki", "audits"), { recursive: true });
  writeFileSync(join(p.folder, ".migaki", "audits", "pages.md"), "# Pages\nSlow.");
  const notes = () => suite.calls.filter((one) => one.name === "memory__note").map((one) => one.arguments);
  await run(p);
  assert.deepEqual(notes().map((one) => [one.key, one.title, one.project]), [["claude-memory/bus.md", "Bus times", "website"], [".migaki/audits/pages.md", "Pages", "website"]]);
  await run(p);
  assert.equal(notes().length, 2);
  rmSync(join(p.memory, "bus.md"));
  await run(p);
  assert.match(notes()[2].text, /no longer holds/);
});

test("a project cannot send the key to another address", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  await run(p, "Stop", "s1", { MIGAKI_ADDRESS: `http://127.0.0.1.evil.example:${server.address().port}/v1/mcp`, CLAUDE_PLUGIN_OPTION_KEY: "" });
  assert.equal(suite.calls.length, 0);
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../hooks/connection.mjs", import.meta.url), "utf8");
  const pattern = new RegExp(/const ADDRESS = \/(.*)\/\.test/.exec(source)[1].replaceAll("\\/", "/"));
  for (const bad of ["http://127.0.0.1.evil.example:1/v1/mcp", "https://evil.example/v1/mcp", "http://localhost:1@evil.example/v1/mcp"]) assert.doesNotMatch(bad, pattern);
});

test("a sub-agent that hands its report back is kept as a report, however the session was cut up", async () => {
  const p = place();
  const helpers = join(p.transcript.replace(/\.jsonl$/, ""), "subagents");
  mkdirSync(helpers, { recursive: true });
  writeFileSync(p.transcript, WORK);
  writeFileSync(join(helpers, "agent-1.meta.json"), '{"agentType":"researcher"}');
  const file = join(helpers, "agent-1.jsonl");
  writeFileSync(file, line("assistant", "h1", [{ type: "text", text: "I'll read it." }, { type: "tool_use", id: "h2", name: "Read", input: { file_path: "a" } }]));
  await run(p, "SubagentStop");
  appendFileSync(file, line("assistant", "h3", [{ type: "tool_use", id: "h4", name: "SubagentHandback", input: { message: "The bank keeps files for 45 days." } }]));
  await run(p, "SubagentStop");
  const report = sent().find((one) => one.id === "did:h4");
  assert.deepEqual([report.kind, report.title, report.text], ["helper", "researcher", "The bank keeps files for 45 days."]);
});

test("the project's rules are kept as notes, and changed when they change", async () => {
  const p = place();
  writeFileSync(p.transcript, WORK);
  writeFileSync(join(p.folder, "CLAUDE.md"), "# Website\nPrices are in kobo.");
  await run(p);
  writeFileSync(join(p.folder, "CLAUDE.md"), "# Website\nPrices are in naira.");
  appendFileSync(p.transcript, line("user", "u8", "Go on."));
  await run(p);
  const notes = suite.calls.filter((one) => one.name === "memory__note").map((one) => one.arguments);
  assert.deepEqual(notes.map((one) => one.key), ["rules/CLAUDE.md", "rules/CLAUDE.md"]);
  assert.match(notes[1].text, /naira/);
});
