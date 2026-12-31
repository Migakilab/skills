#!/usr/bin/env node
// Signs an agent in to Migaki Suite in the browser, once, and keeps it signed in. Both the agent's own connection and the add-on that
// keeps its sessions use this one sign-in. It is kept in ~/.migaki, in a file only you can read.
//
//   npx -y github:Migakilab/skills claude-code     installs the add-on and signs in
//   node connection.mjs headers claude-code        what Claude Code and Codex run to connect
import { spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { appendFileSync, copyFileSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const LIVE = "https://app.askorion.com.ng/v1/mcp";
/** Only this computer may stand in for Migaki Suite: a project's settings must not be able to send the sign-in anywhere else. */
export const ADDRESS = /^http:\/\/(localhost|127\.0\.0\.1):\d+\/v1\/mcp$/.test(process.env.MIGAKI_ADDRESS ?? "")
  ? process.env.MIGAKI_ADDRESS
  : LIVE;
const SKILLS = "Migakilab/skills";
/** The skills this add-on brings, so that Migaki Suite does not offer the same ones again. */
export const BRINGS = "ask,remember,make,project,today,bring-files-in,how-it-works,sort-out-two-versions";
const HOME = join(homedir(), ".migaki");
const WAIT_MS = 20 * 60_000;
const NAMES = { "claude-code": "Claude Code", codex: "Codex" };

export const HOW = (kind) => `npx -y github:${SKILLS} ${kind}`;

const fileOf = (kind) => join(HOME, `${kind}.json`);
function saved(kind) {
  try {
    const one = JSON.parse(readFileSync(fileOf(kind), "utf8"));
    return one.address === ADDRESS ? one : undefined;
  } catch {
    return undefined;
  }
}
function save(kind, value) {
  mkdirSync(HOME, { recursive: true, mode: 0o700 });
  writeFileSync(`${fileOf(kind)}.${process.pid}`, JSON.stringify(value), { mode: 0o600 });
  renameSync(`${fileOf(kind)}.${process.pid}`, fileOf(kind));
}

/** Which sign-in this is, which stays the same while its passes change. */
export const signedInAs = (kind) => saved(kind)?.clientId;

async function ask(path, body, form) {
  const answer = await fetch(new URL(`/v1/auth/oauth2/${path}`, ADDRESS), {
    method: "POST",
    headers: { "content-type": form ? "application/x-www-form-urlencoded" : "application/json" },
    body: form ? new URLSearchParams(body) : JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });
  const said = await answer.json().catch(() => ({}));
  if (!answer.ok) throw Object.assign(new Error(said.error_description ?? `Migaki Suite answered ${answer.status}`), { code: said.error });
  return said;
}
const keep = (kind, clientId, given) =>
  save(kind, {
    address: ADDRESS,
    clientId,
    access: given.access_token,
    refresh: given.refresh_token,
    until: Date.now() + (given.expires_in - 60) * 1000,
  });

/** The pass to send, renewed when it has run out. Nothing when nobody signed in here, or it was removed in Migaki Suite. */
export async function pass(kind) {
  const now = saved(kind);
  if (!now || now.until > Date.now()) return now?.access;
  try {
    const given = await ask("token", { grant_type: "refresh_token", refresh_token: now.refresh, client_id: now.clientId, resource: ADDRESS }, true);
    keep(kind, now.clientId, given);
    return given.access_token;
  } catch (cause) {
    if (cause.code !== "invalid_grant") throw cause;
    // Another program may have renewed it at the same moment: then what it kept is good.
    const again = saved(kind);
    if (again && again.refresh !== now.refresh) return again.access;
    rmSync(fileOf(kind), { force: true });
    return undefined;
  }
}

function openBrowser(url) {
  const [program, ...args] =
    process.platform === "darwin"
      ? ["open", url]
      : process.platform === "win32"
        ? ["rundll32", "url.dll,FileProtocolHandler", url]
        : ["xdg-open", url];
  spawn(process.env.MIGAKI_BROWSER || program, process.env.MIGAKI_BROWSER ? [url] : args, { detached: true, stdio: "ignore" })
    .on("error", () => {})
    .unref();
}

const page = (words) =>
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Migaki Suite</title><body style="font:18px system-ui;display:grid;place-items:center;min-height:90vh;color-scheme:light dark"><p>${words}</p>`;

/** The browser asks its person, and comes back to this computer with a code only this program can use. */
async function signIn(kind) {
  const server = createServer();
  await new Promise((ready, failed) => server.on("error", failed).listen(0, "127.0.0.1", ready));
  const back = `http://127.0.0.1:${server.address().port}/callback`;
  const { client_id: clientId } = await ask("register", {
    client_name: NAMES[kind],
    redirect_uris: [back],
    token_endpoint_auth_method: "none",
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
  });
  const verifier = randomBytes(32).toString("base64url");
  const state = randomBytes(16).toString("base64url");
  const url = new URL("/v1/auth/oauth2/authorize", ADDRESS);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: back,
    state,
    scope: "read write offline_access",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    resource: ADDRESS,
  });
  console.log(`Say yes in your browser. If it did not open, go to:\n\n${url}\n`);
  openBrowser(url.href);
  try {
    const code = await new Promise((done, failed) => {
      setTimeout(() => failed(new Error("Nobody answered in the browser. Run this again.")), WAIT_MS).unref();
      server.on("request", (request, response) => {
        const asked = new URL(request.url, back);
        if (asked.pathname !== "/callback" || asked.searchParams.get("state") !== state) return response.writeHead(404).end();
        const got = asked.searchParams.get("code");
        response.writeHead(200, { "content-type": "text/html", connection: "close" });
        response.end(page(got ? `${NAMES[kind]} is connected. You can close this page.` : "Nothing was connected. You can close this page."));
        if (got) done(got);
        else failed(new Error("You said no in the browser. Nothing was connected."));
      });
    });
    keep(
      kind,
      clientId,
      await ask("token", { grant_type: "authorization_code", code, client_id: clientId, redirect_uri: back, code_verifier: verifier, resource: ADDRESS }, true),
    );
  } finally {
    server.close();
  }
}

const run = (program, args, quiet = false) =>
  spawnSync(program, args, { stdio: quiet ? "ignore" : "inherit", shell: process.platform === "win32" }).status === 0;

const INSTALLS = {
  "claude-code"() {
    // Installed before: this brings the version that signs in.
    if (!run("claude", ["plugin", "install", "migaki", "--marketplace", SKILLS])) throw new Error("Claude Code did not take the add-on.");
    run("claude", ["plugin", "update", "migaki@migaki"], true);
    return "Start Claude Code again.";
  },
  codex() {
    run("codex", ["plugin", "marketplace", "add", SKILLS], true);
    if (!run("codex", ["plugin", "add", "migaki@migaki"])) throw new Error("Codex did not take the add-on.");
    // Codex runs it from a place that stays the same when the add-on is updated.
    const mine = join(HOME, "connection.mjs");
    copyFileSync(fileURLToPath(import.meta.url), mine);
    run("codex", ["mcp", "remove", "migaki"], true);
    appendFileSync(
      join(process.env.CODEX_HOME ?? join(homedir(), ".codex"), "config.toml"),
      `\n[mcp_servers.migaki]\nurl = ${JSON.stringify(ADDRESS)}\nhttp_headers_helper = ${JSON.stringify(`node "${mine}" headers codex`)}\n`,
    );
    return "Start Codex again, type /hooks and trust Migaki. That lets it keep your chats.";
  },
};

async function main([what, kind]) {
  if (what === "headers") {
    const given = await pass(kind).catch(() => saved(kind)?.access);
    console.log(JSON.stringify(given ? { Authorization: `Bearer ${given}`, "migaki-skills": BRINGS } : {}));
    return;
  }
  const chosen = what ?? "claude-code";
  if (!NAMES[chosen]) throw new Error(`Choose one: ${Object.keys(NAMES).map(HOW).join("  or  ")}`);
  await signIn(chosen);
  const next = process.env.MIGAKI_ONLY_SIGN_IN ? "" : INSTALLS[chosen]();
  console.log(`\n${NAMES[chosen]} is connected to Migaki Suite. ${next}`);
}

const isMine = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (isMine())
  main(process.argv.slice(2)).catch((cause) => {
    console.error(cause.message);
    process.exit(1);
  });
