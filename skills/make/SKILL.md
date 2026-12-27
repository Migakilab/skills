---
name: make
description: Make a document or a spreadsheet in Migaki Suite from what the organisation's files say, in the right folder. Use when someone asks for a summary, letter, report, list or workbook that should live with the team's files.
---

# Make a file in Migaki Suite

1. Gather the facts first with `memory__search` and `memory__open`. Keep a list of the files you used.
2. Look for a file that already does this job with `files.list` and `named`. If there is one, offer to change it instead of making a second.
3. Choose the folder. Use one the person named, or the folder that holds the sources. Otherwise ask. Set `mine` to true for a private draft.
4. Make it with `files.create`:
   - a document: put the whole text in `content`, as Markdown
   - a workbook: put the rows in `sheets`
5. In a document, end with a short list of the files the facts came from.
6. Give the person the link, and say in one line what is in it.

To change a document, read it with `docs.read` for its block ids, then use `docs.edit`. Change only what was asked.

Run each of these actions with `orion__run_tool`: its name, and its input. `orion__find_tools` says what an action takes, and finds others, such as changing a spreadsheet or a presentation.

If an answer holds an `approvalId`, nothing has changed yet. Say that it waits for a yes on Home.
