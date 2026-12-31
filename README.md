<p align="center">
  <img src="assets/hero.webp" width="880" alt="Migaki Suite. Keep your own memory. Change your AI any day. Lose nothing.">
</p>

<h1 align="center">Migaki skills</h1>

<p align="center">
  <em>The models will keep changing. What you know should not have to start again.</em>
</p>

<p align="center">
  <a href="https://askorion.com.ng"><img src="https://img.shields.io/badge/Migaki%20Suite-16302a?style=flat-square" alt="Migaki Suite"></a>
  <a href="https://askorion.com.ng/docs/introduction/#connect"><img src="https://img.shields.io/badge/docs-16302a?style=flat-square" alt="Documentation"></a>
  <img src="https://img.shields.io/badge/Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Cursor-16302a?style=flat-square" alt="Works with Claude Code, Codex and Cursor">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-16302a?style=flat-square" alt="MIT licence"></a>
</p>

---

You tell your AI how the work is done, what was agreed and why the price changed. Then a better model comes out. You switch, and most of that stays behind.

It should be the other way round: your memory at the centre, and the AI around it. This connects your agent to that memory, in [Migaki Suite](https://askorion.com.ng), and teaches it eight jobs.

## Before / after

<p align="center">
  <img src="assets/before-after.webp" width="880" alt="How long do we give the printer to be paid? A new agent without Migaki Suite: I don't have that, could you paste the contract? The same agent with it: 30 days, Ada agreed it with them on 4 March, from the printer contract, page 2.">
</p>

## Install

One line. It installs the skills and opens your browser, where you sign in and choose what your agent may do. There is no key to copy. It needs [Node.js](https://nodejs.org) 20 or newer.

**Claude Code**

```
npx -y github:Migakilab/skills claude-code
```

Then start Claude Code again.

**Codex**

```
npx -y github:Migakilab/skills codex
```

Then start Codex again, type `/hooks` and trust Migaki. Until you do, your chats are not kept.

**Cursor**

```
npx -y skills add Migakilab/skills --agent cursor --global --yes
```

This installs the skills. To connect Cursor, press **Add to Cursor** [in the documentation](https://askorion.com.ng/docs/introduction/#connect).

**Any other agent**: add an HTTP MCP server with the address `https://app.askorion.com.ng/v1/mcp`.

<details>
<summary><strong>Add the skills now, and sign in later</strong></summary>

<br>

In Claude Code:

```
/plugin install migaki --marketplace Migakilab/skills
```

In Codex:

```
codex plugin marketplace add Migakilab/skills
codex plugin add migaki@migaki
```

</details>

No account yet? [Start here](https://app.askorion.com.ng/start).

## The eight skills

You don't have to type their names. Ask in your own words and your agent picks the right one.

| Skill | What it does | Say |
|---|---|---|
| [`/migaki:ask`](skills/ask/SKILL.md) | Answers from your files, notes and earlier chats, and names the source of every fact | "What do our refund rules say?" |
| [`/migaki:remember`](skills/remember/SKILL.md) | Saves a decision with its reason | "We use the March price list from now on" |
| [`/migaki:make`](skills/make/SKILL.md) | Makes a document or a spreadsheet in the right folder | "A one-page summary of the refund rules" |
| [`/migaki:project`](skills/project/SKILL.md) | Finds where a project stands when you start, and leaves its state for the next agent when you stop | "Pick up where we left off" |
| [`/migaki:today`](skills/today/SKILL.md) | Shows what waits for you, what is running and what failed | "What needs me?" |
| [`/migaki:bring-files-in`](skills/bring-files-in/SKILL.md) | Moves a folder, or what another tool remembers, in here in good order | "Bring my Contracts folder in" |
| [`/migaki:how-it-works`](skills/how-it-works/SKILL.md) | Says in plain words what a workspace, a folder and a lock are, who can open what, and why to have this beside the AI you use already | "I already use Claude, so why this?" |
| [`/migaki:sort-out-two-versions`](skills/sort-out-two-versions/SKILL.md) | Finds which of two files or notes to go by | "Which price list do we go by?" |

These are the same skills Orion works by in Migaki Suite. They are written there, and copied here when they change. If your organisation has switched them on there, Claude Code and Codex are not offered them twice. If you connected Codex before version 0.7, run its install line once more for that.

## How it works

<p align="center">
  <img src="assets/how.webp" width="880" alt="What one agent learns, the next one finds.">
</p>

Your agent gets two tools.

- **`search`** looks through files, notes, folders, people, skills and your own earlier chats at once. Each result says where it is kept, who can open it and what changed last.
- **`do`** does everything else, up to 20 things in one call. If one fails, the others still happen, and your agent is told which.

## What it may do

It never sees more than you do. You choose when you connect:

- **Read**: it finds and opens what you can open.
- **Read and write**: it also makes and changes files, and keeps notes. Sharing, publishing and deleting still wait for your yes.

The sign-in is kept in `~/.migaki`, in a file only you can read. To end it, remove the agent in **Workspaces**, **Agents**.

## Your chats

**Keep chats** is on when you connect. What you ask and what your agent answers is kept, so that you, Orion and your other agents can find it later. Nobody else can, administrators included, until you put a chat in a folder that others open. One conversation is one session, and grows as you go on with it.

You can also open the chat in Migaki Suite and write there. Claude Code and Codex get your words with your next message, or as they finish what they are doing.

Cursor has no add-on that saves by itself. It is asked to save each answer, and whole sessions are not sent.

<details>
<summary><strong>Whole sessions</strong>, off until you turn them on</summary>

<br>

Turn on **Keep whole sessions** in **Workspaces**, **Agents**, and the next agent can carry on where this one stopped. While it is on, the add-on also sends:

- the commands your agent ran, the changes it made and what came back, which can hold words out of files on your computer;
- in Claude Code, what its sub-agents did and reported, and its own summaries of a long session;
- the project's own rules, `CLAUDE.md` and `AGENTS.md`, and its `.migaki/` folder, and in Claude Code its own memory of the project, as notes only you and your agents read.

What was said is found by a search, and so are the plans and documents your agent wrote, the reasons in its commits, what sub-agents reported and how each command ended. The rest is kept beside the session, to be opened there.

This can hold other people's details, so turn it on only where you may keep them. While it is off, none of it leaves your computer, and what was done while it was off is never sent later. What looks like a password or a key is removed before it is sent.

</details>

What looks like a password or a key is left out. It can miss one, so don't paste them.

<details>
<summary><strong>How to stop</strong></summary>

<br>

Switch **Keep chats** off in **Workspaces**, **Agents**. Delete a chat in **Workspaces**, **Sessions**. While it is off, the add-on still sends each message and answer, and Migaki Suite drops them without keeping anything.

To send nothing at all, disable the add-on in `/plugin`, or in Codex run `codex plugin remove migaki@migaki`.

</details>

## Update

- **Claude Code**: `claude plugin update migaki@migaki`, or turn on auto-update for `migaki` in `/plugin`, **Marketplaces**.
- **Codex**: `codex plugin marketplace upgrade`, then `codex plugin add migaki@migaki`.

## Why we made this

What a school has learned about its pupils, or a shop about its suppliers, took years. It should not live inside a company they rent from, and nobody should stay with an AI because leaving means forgetting.

Every organisation should be able to change its AI and lose nothing, whether it uses ours or not. [Read the letter](https://askorion.com.ng/docs/about/).

<p align="center">
  <img src="assets/close.webp" width="880" alt="Use whichever AI you like.">
</p>

<p align="center">
  <a href="LICENSE">MIT licence</a> &middot; Migaki Ltd
</p>
