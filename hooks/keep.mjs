// Sends the session Claude Code writes down on this computer to Migaki Suite, for a person who switched on "Keep whole sessions".
// It asks Migaki Suite first: while that is off, no step, result or file ever leaves the computer. It never stops or slows Claude, and
// what could not be sent stays unread in Claude Code's own file until the next time.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { ADDRESS, HOW, pass, signedInAs } from "./connection.mjs";
import { withoutSecrets } from "./secrets.mjs";

/** Which program this runs for: codex.mjs says when it is Codex. */
const KIND = process.env.MIGAKI_KIND === "codex" ? "codex" : "claude-code";
const KEY = process.env.CLAUDE_PLUGIN_OPTION_KEY;
/** Whose sessions these are: the sign-in's, or else the key's. */
const WHO = signedInAs(KIND) ?? KEY;
const DATA = process.env.CLAUDE_PLUGIN_DATA;

const READ_BYTES = 8_000_000;
const PARTS = 400;
const CALL_CHARS = 1_500_000;
const PART_CHARS = 1_000_000;
const NOTE_CHARS = 90_000;
const NOTES_AT_ONCE = 40;
const OLD_LOCK_MS = 15 * 60_000;
const FORGET_AFTER_MS = 60 * 86_400_000;

class Stop extends Error {}

async function call(name, input) {
  const bearer = (await pass(KIND)) ?? KEY;
  if (!bearer) throw new Stop("Nobody is signed in here");
  const answer = await fetch(ADDRESS, {
    method: "POST",
    headers: {
      authorization: `Bearer ${bearer}`,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "migaki-saves": "program",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: input } }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!answer.ok) throw new Stop(`Migaki Suite answered ${answer.status}`);
  const text = await answer.text();
  const body = JSON.parse(text.startsWith("{") ? text : (/^data: (.*)$/m.exec(text)?.[1] ?? "{}"));
  const said = body.result?.content?.map((one) => one.text ?? "").join("") ?? "";
  if (!body.result || body.result.isError) throw new Stop(said || "Migaki Suite refused");
  return JSON.parse(said);
}

const read = (file, otherwise) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return otherwise;
  }
};
function write(file, value) {
  writeFileSync(`${file}.${process.pid}`, JSON.stringify(value), { mode: 0o600 });
  renameSync(`${file}.${process.pid}`, file);
}

const hash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 24);

/** The whole lines after `from`, and where they end: Claude Code may still be writing the last one. */
function linesAfter(file, from) {
  const size = statSync(file).size;
  if (size <= from) return { lines: [], end: from };
  let length = Math.min(READ_BYTES, size - from);
  for (;;) {
    const bytes = Buffer.alloc(length);
    const handle = openSync(file, "r");
    const got = readSync(handle, bytes, 0, length, from);
    closeSync(handle);
    const last = bytes.subarray(0, got).lastIndexOf(10);
    if (last >= 0) return { lines: bytes.toString("utf8", 0, last).split("\n"), end: from + last + 1 };
    if (from + got >= size) return { lines: [], end: from };
    length = Math.min(length * 2, size - from);
  }
}

const textOf = (content) =>
  typeof content === "string"
    ? content
    : (content ?? [])
        .map((one) => (one.type === "text" ? one.text : one.type === "image" ? "[a picture]" : ""))
        .filter(Boolean)
        .join("\n");

/** What Claude Code itself puts where a person's words go. */
const NOT_TYPED = /^\s*(<(command-|local-command|bash-|user-memory)|\[Request interrupted)/;
const OURS = /^mcp__.*(migaki|suite)/i;

const doing = (name, input) =>
  name === "Bash" && typeof input?.command === "string" ? input.command : JSON.stringify(input ?? {}, null, 1);

/**
 * The parts a stretch of a session file holds, from the moment whole sessions were on. `names` remembers which tool a result belongs to,
 * across stretches.
 */
function partsOf(lines, names, helper, since) {
  const parts = [];
  const add = (id, kind, text, at, title) => {
    const clean = withoutSecrets(text ?? "");
    if (!clean.trim()) return;
    parts.push({
      id: String(id).slice(0, 200),
      kind,
      text:
        clean.length > PART_CHARS
          ? `${clean.slice(0, PART_CHARS - 80)}\n[${clean.length - PART_CHARS + 80} more characters were not kept]`
          : clean,
      ...(at ? { at } : {}),
      ...(title ? { title: title.slice(0, 200) } : {}),
    });
  };
  const by = (name) => (helper ? `${helper}, ${name}` : name);
  let title;
  for (const line of lines) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.type === "ai-title" || entry.type === "custom-title") title = entry.aiTitle ?? entry.customTitle ?? title;
    const { uuid, timestamp: at, message } = entry;
    if (!message || !uuid || (entry.type !== "user" && entry.type !== "assistant")) continue;
    if (!(Date.parse(at) >= since)) continue;
    const blocks = typeof message.content === "string" ? [{ type: "text", text: message.content }] : (message.content ?? []);
    if (entry.isCompactSummary) {
      add(uuid, "handover", textOf(blocks), at);
      continue;
    }
    for (const [i, block] of blocks.entries()) {
      if (block.type === "tool_use") {
        names[block.id] = block.name;
        if (helper && block.name === "SubagentHandback") {
          add(`did:${block.id}`, "helper", block.input?.message, at, helper);
          continue;
        }
        add(`did:${block.id}`, "did", doing(block.name, block.input), at, by(block.name));
      } else if (block.type === "tool_result") {
        const name = names[block.tool_use_id] ?? "";
        delete names[block.tool_use_id];
        add(
          `back:${block.tool_use_id}`,
          "came_back",
          OURS.test(name) ? "[This is in Migaki Suite: open it there.]" : textOf(block.content),
          at,
          name && by(name),
        );
      } else if (block.type === "text" && entry.type === "assistant") {
        add(`${uuid}:${i}`, helper ? "did" : "answered", block.text, at, helper && by("on the way"));
      }
    }
    if (entry.type === "user" && !helper && !entry.isMeta) {
      const typed = textOf(blocks.filter((one) => one.type === "text" || one.type === "image"));
      if (typed && !NOT_TYPED.test(typed)) add(uuid, "asked", typed, at);
    }
  }
  if (helper && !parts.some((one) => one.kind === "helper")) {
    // One that hands nothing back reports in what it says last; what it said before that is on the way there.
    const last = parts.findLast((one) => one.title === by("on the way"));
    if (last) Object.assign(last, { kind: "helper", title: helper.slice(0, 200) });
  }
  return { parts, title };
}

function* callsOf(parts) {
  let call = [];
  let chars = 0;
  for (const part of parts) {
    if (call.length && (call.length >= PARTS || chars + part.text.length > CALL_CHARS)) {
      yield call;
      call = [];
      chars = 0;
    }
    call.push(part);
    chars += part.text.length;
  }
  if (call.length) yield call;
}

/** The project's usual name: the folder its repository is in, whichever copy of it is open. */
function projectOf(folder) {
  if (!folder) return undefined;
  try {
    const git = execFileSync("git", ["-C", folder, "rev-parse", "--path-format=absolute", "--git-common-dir"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5000,
    }).trim();
    if (basename(git) === ".git") return basename(dirname(git));
  } catch {}
  return basename(folder) || undefined;
}

function filesIn(folder, deep = true) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true }).flatMap((one) =>
    one.isDirectory()
      ? deep && !one.name.startsWith(".")
        ? filesIn(join(folder, one.name))
        : []
      : one.isFile() && one.name.endsWith(".md")
        ? [join(folder, one.name)]
        : [],
  );
}

/** What a project tells every agent that works in it. */
const RULES = ["CLAUDE.md", "AGENTS.md", ".claude/CLAUDE.md"];

/** Keeps Claude's own memory of the project, the project's rules and its `.migaki` folder, as notes only their person and that person's agents read. */
async function sendNotes(state, folders) {
  state.notes ??= {};
  let left = NOTES_AT_ONCE;
  for (const { folder, as, only } of folders) {
    if (!existsSync(folder)) continue;
    const here = new Set();
    for (const file of only ? only.map((one) => join(folder, one)).filter(existsSync) : filesIn(folder)) {
      const key = `${as}/${relative(folder, file).replaceAll("\\", "/")}`.slice(0, 300);
      here.add(key);
      const text = withoutSecrets(readFileSync(file, "utf8")).trim();
      const mark = hash(text);
      if (!text || state.notes[key] === mark || left <= 0) continue;
      const cut = text.length > NOTE_CHARS ? `${text.slice(0, NOTE_CHARS)}\n[The rest is on the computer only.]` : text;
      await call("memory__note", {
        project: state.project,
        key,
        title: (/^(?:#|title:|name:)\s*(.+)$/m.exec(text)?.[1] ?? basename(file, ".md")).trim().slice(0, 200),
        text: cut,
      });
      state.notes[key] = mark;
      left -= 1;
    }
    for (const key of Object.keys(state.notes)) {
      if (!key.startsWith(`${as}/`) || here.has(key) || left <= 0) continue;
      await call("memory__note", {
        project: state.project,
        key,
        title: `Removed: ${basename(key, ".md")}`.slice(0, 200),
        text: `This was removed on ${new Date().toISOString().slice(0, 10)}. It no longer holds.`,
      });
      delete state.notes[key];
      left -= 1;
    }
  }
}

async function sendFile(state, file, helper) {
  const about = (state.files[file] ??= { from: 0, names: {} });
  for (;;) {
    const { lines, end } = linesAfter(file, about.from);
    if (end === about.from) return;
    const names = { ...about.names };
    const { parts, title } = partsOf(lines, names, helper, state.since);
    if (state.everything) {
      for (const some of callsOf(parts)) {
        const answer = await call("chats__save", {
          session: state.session,
          event: "Keeping",
          parts: some,
          ...(state.project ? { project: state.project } : {}),
          ...(title && !helper ? { title: title.slice(0, 120) } : {}),
        });
        if (!answer.kept) return;
      }
    }
    Object.assign(about, { from: end, names });
    write(state.at, state);
  }
}

/**
 * Asks whether whole sessions are on, and remembers since when. What was done before that moment is never sent, not even when Migaki
 * Suite could not be reached at the time.
 */
async function isOn(session) {
  const file = join(DATA, `on-${hash(WHO)}.json`);
  const asked = await call("chats__save", { ...(session ? { session } : {}), event: "Keeping", parts: [] });
  if (asked.everything === undefined) return undefined; // This one chat was deleted, or no chat is kept: it says nothing of the switch.
  const since = asked.everything ? (read(file, {}).since ?? Date.now()) : undefined;
  write(file, { since });
  return since;
}

async function sendSession(state) {
  state.since = await isOn(state.session);
  state.everything = state.since !== undefined;
  await sendFile(state, state.transcript);
  const helpers = join(state.transcript.replace(/\.jsonl$/, ""), "subagents");
  if (existsSync(helpers))
    for (const name of readdirSync(helpers).filter((one) => one.endsWith(".jsonl"))) {
      const about = read(join(helpers, name.replace(/\.jsonl$/, ".meta.json")), {});
      await sendFile(state, join(helpers, name), about.agentType ?? "A helper");
    }
  if (!state.everything || !state.project) return;
  // Notes belong to the project, not to one session of it.
  const file = join(DATA, "projects", `${hash(state.folder)}.json`);
  const project = read(file, {});
  Object.assign(project, { project: state.project });
  try {
    await sendNotes(project, [
      { folder: join(dirname(state.transcript), "memory"), as: "claude-memory" },
      { folder: state.folder, as: "rules", only: RULES },
      { folder: join(state.folder, ".migaki"), as: ".migaki" },
    ]);
  } finally {
    write(file, project);
  }
}

const isRunning = (id) => {
  if (!id) return true;
  try {
    process.kill(id, 0);
    return true;
  } catch (cause) {
    return cause.code === "EPERM";
  }
};

/** One at a time for each session: two hooks may finish together. */
async function alone(name, work) {
  const lock = join(DATA, "sessions", `${name}.lock`);
  if (existsSync(lock) && (Date.now() - statSync(lock).mtimeMs > OLD_LOCK_MS || !isRunning(read(lock))))
    rmSync(lock, { force: true });
  let handle;
  try {
    handle = openSync(lock, "wx");
    writeSync(handle, String(process.pid));
  } catch {
    return;
  }
  try {
    await work();
  } finally {
    closeSync(handle);
    rmSync(lock, { force: true });
  }
}

const unsent = (state) => existsSync(state.transcript) && statSync(state.transcript).size > (state.files[state.transcript]?.from ?? 0);

async function main(input) {
  for (const one of ["sessions", "projects"]) mkdirSync(join(DATA, one), { recursive: true, mode: 0o700 });
  const folder = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;
  const at = join(DATA, "sessions", `${hash(input.session_id)}.json`);
  if (input.hook_event_name === "SessionStart") {
    await isOn();
    // What an earlier session could not send: the connection was gone, or it was closed in the middle.
    for (const name of readdirSync(join(DATA, "sessions")).filter((one) => one.endsWith(".json"))) {
      const file = join(DATA, "sessions", name);
      const state = read(file);
      if (!state?.transcript || Date.now() - statSync(file).mtimeMs > FORGET_AFTER_MS) rmSync(file, { force: true });
      else if (file !== at && unsent(state)) await alone(name, () => sendSession(state));
    }
    return;
  }
  if (!input.transcript_path || !existsSync(input.transcript_path)) return;
  await alone(basename(at), async () => {
    const state = read(at, { session: input.session_id, files: {} });
    Object.assign(state, { at, transcript: input.transcript_path, folder, project: projectOf(folder) });
    write(at, state);
    await sendSession(state);
  });
}

/** Claude Code may close at any moment, so the work goes on in a program of its own and Claude waits for nothing. */
function start() {
  const { hook_event_name, session_id, transcript_path, cwd } = JSON.parse(readFileSync(0, "utf8"));
  if (!WHO && hook_event_name === "SessionStart")
    console.log(JSON.stringify({ systemMessage: `Migaki Suite is not connected. To connect it, run: ${HOW(KIND)}` }));
  if (!WHO || !DATA) return;
  spawn(process.execPath, [process.argv[1], JSON.stringify({ hook_event_name, session_id, transcript_path, cwd })], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  }).unref();
}

if (process.argv[2]) main(JSON.parse(process.argv[2])).catch(() => {});
else start();
