# Migaki Suite skills for Claude Code, Codex and Cursor

Connect your agent to your organisation's files and memory in Migaki Suite, and teach it five jobs.

| Skill | What it does |
|---|---|
| `/migaki:ask` | Answers from your files, notes and earlier chats, and names the source of every fact |
| `/migaki:remember` | Saves a decision with its reason |
| `/migaki:make` | Makes a document or a spreadsheet in the right folder |
| `/migaki:project` | Keeps a project's map, audits, decisions and state in one folder that the next agent picks up |
| `/migaki:today` | Shows what waits for you, what is running and what failed |

You don't have to type the names. Your agent uses the right one when you ask in your own words.

## Connect

In Migaki Suite, open **Workspaces**, **Agents**, press **Connect an agent** and choose yours. It shows what to run, with your key already in it. These lines install the skills alone:

**Claude Code**

```
claude plugin install migaki --marketplace Migakilab/skills
```

**Codex**

```
codex plugin marketplace add Migakilab/skills
codex plugin add migaki@migaki
```

Start Codex again, type `/hooks` and trust Migaki. Until you do, your chats are not kept by themselves.

**Cursor**

```
npx -y skills add Migakilab/skills --agent cursor --global --yes
```

## Your chats

When you connect an agent, **Keep chats** is on. Then what you ask and what it answers is kept in Migaki Suite, so that you, Orion and your other agents can find it later. Nobody else can, administrators included, until you put one in a folder. What looks like a password or a key is left out.

One conversation is one session: go on with it and the same session grows.

Open the chat in Migaki Suite and write in it: Claude Code and Codex get your words with your next message, or as they finish what they are doing.

Cursor has no add-on that saves by itself: the agent is asked to save each answer, and whole sessions are not sent.

### The whole session

**Keep whole sessions** is off until you turn it on, in **Workspaces**, **Agents**. While it is on, the add-on also sends:

- the commands your agent ran and the changes it made, and what came back, which can hold words out of files on your computer;
- in Claude Code, what its sub-agents did and reported, and its own summaries of a long session;
- in Claude Code, its own memory of the project, and the project's `.migaki/` folder, as notes only you and your agents read.

The next agent can then carry on where this one stopped. This can hold other people's details, so turn it on only where you may keep them.

While it is off, none of that leaves your computer: the add-on asks Migaki Suite first, and what was done while it was off is never sent later. What looks like a password or a key is removed before anything is sent. This part needs [Node.js](https://nodejs.org) 20 or newer. Without it, your chats are still kept.

### To stop

Switch it off in **Workspaces**, **Agents**. You can delete a chat in **Workspaces**, **Sessions**. While it is off, the add-on still sends each message and answer, and Migaki Suite drops them without keeping anything. To send nothing at all, disable the add-on in `/plugin`, or in Codex run `codex plugin remove migaki@migaki`.

## Update

Claude Code doesn't update plugins like this one by itself. Run `claude plugin update migaki@migaki`, or turn on auto-update for `migaki` in `/plugin`, **Marketplaces**. In Codex, run `codex plugin marketplace upgrade` and add it again.

## What it can see

Your agent sees what the key's owner may open, and nothing else. Claude Code keeps your key in its own credential store. Codex and Cursor keep it in their settings files on your computer. To stop, delete the agent in **Workspaces**, **Agents**.

## Licence

[MIT](LICENSE)
