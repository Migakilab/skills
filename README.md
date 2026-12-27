# Migaki Suite skills for Claude Code

Connect Claude Code to your organisation's files and memory in Migaki Suite, and teach it five jobs.

| Skill | What it does |
|---|---|
| `/migaki:ask` | Answers from your files, notes and earlier chats, and names the source of every fact |
| `/migaki:remember` | Saves a decision with its reason |
| `/migaki:make` | Makes a document or a spreadsheet in the right folder |
| `/migaki:project` | Keeps a project's map, audits, decisions and state in one folder that the next agent picks up |
| `/migaki:today` | Shows what waits for you, what is running and what failed |

You don't have to type the names. Claude uses the right one when you ask in your own words.

## Install

1. In your terminal:

   ```
   claude plugin install migaki --marketplace Migakilab/skills
   ```

2. In Migaki Suite, open **Settings**, **Connections**. Name the agent, press **Connect** and copy the key.
3. Start Claude Code, type this and paste the key:

   ```
   /plugin configure migaki@migaki
   ```

## Your chats

When you connect an agent, **Keep your chats with it** is on. Then what you ask Claude and what it answers is kept in Migaki Suite, so that you, Orion and your other agents can find it later. Nobody else can, administrators included, until you put one in a folder. What looks like a password or a key is left out.

Open the chat in Migaki Suite and write in it: Claude gets your words with your next message, or as it finishes what it is doing.

### The whole session

**Keep the whole session too** is off until you turn it on, in **Workspaces**, **Agents**. While it is on, the add-on also sends:

- the commands Claude ran and the changes it made, and what came back, which can hold words out of files on your computer;
- what its sub-agents did and reported, and its own summaries of a long session;
- Claude's own memory of the project, and the project's `.migaki/` folder, as notes only you and your agents read.

The next agent can then carry on where this one stopped. This can hold other people's details, so turn it on only where you may keep them.

While it is off, none of that leaves your computer: the add-on asks Migaki Suite first, and what was done while it was off is never sent later. What looks like a password or a key is removed before anything is sent. This part needs [Node.js](https://nodejs.org) 20 or newer. Without it, your chats are still kept.

### To stop

Switch it off in **Settings**, **Connections**. You can also delete the chats there. While it is off, the add-on still sends each message and answer, and Migaki Suite drops them without keeping anything. To send nothing at all, disable the add-on in `/plugin`.

## Update

Claude Code doesn't update plugins like this one by itself. Run `claude plugin update migaki@migaki`, or turn on auto-update for `migaki` in `/plugin`, **Marketplaces**.

## What it can see

Claude sees what the key's owner may open, and nothing else. Your key stays in Claude Code's own credential store. To stop, press **Disconnect** in **Settings**, **Connections**.

## Licence

[MIT](LICENSE)
