import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, beforeEach, test } from "node:test";

import { BRINGS } from "../hooks/connection.mjs";

const PROGRAM = new URL("../hooks/connection.mjs", import.meta.url).pathname;
const suite = { asked: [], gone: false, passes: 0 };
/** Migaki Suite, as far as signing in goes: it says yes at once. */
const server = createServer((request, response) => {
  const url = new URL(request.url, "http://here");
  if (url.pathname.endsWith("/authorize")) {
    suite.authorize = Object.fromEntries(url.searchParams);
    const back = new URL(url.searchParams.get("redirect_uri"));
    back.search = new URLSearchParams(suite.no ? { error: "access_denied", state: url.searchParams.get("state") } : { code: "c1", state: url.searchParams.get("state") });
    return response.writeHead(302, { location: back.href }).end();
  }
  let body = "";
  request.on("data", (some) => (body += some));
  request.on("end", () => {
    if (url.pathname.endsWith("/register")) return response.end(JSON.stringify({ client_id: "app-1" }));
    suite.asked.push(Object.fromEntries(new URLSearchParams(body)));
    if (suite.gone) return response.writeHead(400).end(JSON.stringify({ error: "invalid_grant", error_description: "removed" }));
    suite.passes += 1;
    response.end(JSON.stringify({ access_token: `pass-${suite.passes}`, refresh_token: `again-${suite.passes}`, expires_in: 3600 }));
  });
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
after(() => server.close());
beforeEach(() => Object.assign(suite, { asked: [], gone: false, no: false, passes: 0 }));

function place() {
  const home = mkdtempSync(join(tmpdir(), "connect-"));
  after(() => rmSync(home, { recursive: true, force: true }));
  // Stands in for the browser: it opens the address and follows it back.
  const browser = join(home, "browser");
  writeFileSync(browser, `#!/usr/bin/env node\nfetch(process.argv[2]).then((a) => a.text());\n`);
  chmodSync(browser, 0o755);
  const file = join(home, ".migaki", "claude-code.json");
  const run = (args, more = {}) =>
    new Promise((done) => {
      const child = spawn("node", [PROGRAM, ...args], {
        env: { PATH: process.env.PATH, HOME: home, USERPROFILE: home, MIGAKI_BROWSER: browser, MIGAKI_ONLY_SIGN_IN: "1", MIGAKI_ADDRESS: `http://127.0.0.1:${server.address().port}/v1/mcp`, ...more },
      });
      let out = "";
      child.stdout.on("data", (some) => (out += some));
      child.stderr.on("data", (some) => (out += some));
      child.on("exit", (code) => done({ code, out }));
    });
  const headers = async (more) => JSON.parse((await run(["headers", "claude-code"], more)).out);
  const change = (some) => writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), ...some }));
  return { file, run, headers, change };
}

test("signing in once gives the pass, in a file only its person reads, and never on the screen", async () => {
  const p = place();
  assert.deepEqual(await p.headers(), {});
  const said = await p.run(["claude-code"]);
  assert.equal(said.code, 0, said.out);
  assert.doesNotMatch(said.out, /pass-1|again-1/);
  assert.equal(suite.authorize.code_challenge_method, "S256");
  assert.equal(suite.asked[0].code, "c1");
  assert.deepEqual(await p.headers(), { Authorization: "Bearer pass-1", "migaki-skills": BRINGS });
  if (process.platform !== "win32") assert.equal(statSync(p.file).mode & 0o777, 0o600);
});

test("a pass that ran out is renewed, and one that was removed is forgotten", async () => {
  const p = place();
  await p.run(["claude-code"]);
  p.change({ until: 0 });
  assert.deepEqual(await p.headers(), { Authorization: "Bearer pass-2", "migaki-skills": BRINGS });
  assert.equal(suite.asked[1].refresh_token, "again-1");
  suite.gone = true;
  p.change({ until: 0 });
  assert.deepEqual(await p.headers(), {});
  assert.equal(existsSync(p.file), false);
});

test("a no in the browser connects nothing", async () => {
  const p = place();
  suite.no = true;
  const said = await p.run(["claude-code"]);
  assert.equal(said.code, 1);
  assert.match(said.out, /You said no/);
  assert.equal(existsSync(p.file), false);
});

test("a pass goes only to the address it was given for", async () => {
  const p = place();
  await p.run(["claude-code"]);
  assert.deepEqual(await p.headers({ MIGAKI_ADDRESS: "https://elsewhere.example/v1/mcp" }), {});
});

test("it says which skills it brings, the same in every place", () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const here = readdirSync(new URL("../skills", import.meta.url)).sort();
  assert.deepEqual(BRINGS.split(",").sort(), here);
  assert.equal(JSON.parse(read(".mcp.json")).mcpServers.suite.headers["migaki-skills"], BRINGS);
  for (const name of here) assert.match(read("README.md"), new RegExp(`skills/${name}/SKILL.md`));
});
