---
name: make
description: Make a document or a spreadsheet in Migaki Suite from what the organisation's files say, in the right folder. Use when someone asks for a summary, letter, report, list or workbook that should live with the team's files.
---

# Make a file in Migaki Suite

Every action below runs with the tool `do`, up to 20 in one call. Put everything you can already name into one call.

1. Gather the facts first: `search`, then `memory.open` for all the results that matter, in one call. Keep a list of the files you used.
2. Look for a file that already does this job: `files.list` with `named`. If there is one, offer to change it instead of making a second.
3. Choose the folder. Use one the person named, or the folder that holds the sources. Otherwise ask. Set `mine` to true for a private draft in their own space.
4. Write it whole, once, with `files.create`:
   - a document: put the whole text in `content`, as Markdown
   - a workbook: put the rows in `sheets`
5. Where a fact is missing, leave a [placeholder]. Never guess.
6. End a document with a short list of the files its facts came from.
7. Give the person the link, and say in one line what is in it.

To change a document, read it with `docs.read` for its block ids, then use `docs.edit`. Change only what was asked. For a spreadsheet or a presentation, ask `orion.find_tools` which action does it.

If an answer holds an `approvalId`, nothing has changed yet. Say that it waits for a yes on Home.

To put a file from this computer there, or take one from there, ask `files.upload_link` or `files.download_link` for an address and move the bytes with your own tools. An address works for ten minutes. Never paste a file's contents into a call.

To say something about a file without changing it, use `comments.add`, with the words it is about in `about`. Read `comments.list` before you change a file that others are discussing.
