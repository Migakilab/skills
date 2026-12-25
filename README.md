# Migaki Suite skills for Claude Code

Connect Claude Code to your organisation's files and memory in Migaki Suite, and teach it four jobs.

| Skill | What it does |
|---|---|
| `/migaki:ask` | Answers from your files and notes, and names the source of every fact |
| `/migaki:remember` | Saves a decision with its reason |
| `/migaki:make` | Makes a document or a spreadsheet in the right folder |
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

## Update

Claude Code doesn't update plugins like this one by itself. Run `claude plugin update migaki@migaki`, or turn on auto-update for `migaki` in `/plugin`, **Marketplaces**.

## What it can see

Claude sees what the key's owner may open, and nothing else. Your key stays in Claude Code's own credential store. To stop, press **Disconnect** in **Settings**, **Connections**.

## Licence

[MIT](LICENSE)
