---
name: make
description: "Use when someone asks for a document, letter, report, summary, list, spreadsheet or slides. In Migaki Suite: Writes a document, spreadsheet or presentation from what the files here say, in the right folder."
---

# Make

Migaki Suite gives you two tools. `search` finds things: it is what `memory.search` means below, and with `open` set to 3 the best three come opened in the same answer. `do` runs every other action named here, up to 20 in one call; `memory.open` opens several results at once, by their `sourceId`s as `ids`. When you don't know which action does a job, `orion.find_tools` finds it.

When a call changes something, give `do` a `goal`: one short line on what the work is for. Colleagues who may open the file see it, so leave out anything private. To move a file between this computer and Migaki Suite, ask `files.upload_link` or `files.download_link` for an address and move the bytes with your own tools. An address works for ten minutes. Never paste a file's contents into a call.

1. Gather the facts first: one search for each part of what is wanted, then open the files and notes that matter. Stop when a search brings nothing new. Keep a list of the files you used.
2. Look for a file that already does this job: files.list with named. If there is one, offer to change it instead of making a second.
3. Choose the folder: the one the person named, or the one that holds the sources. Everyone in a workspace can open what is put in it, except in a locked folder. Set mine to true for a draft that only this person should see, in their own space.
4. Write it whole, once, with files.create: a document's words in content as Markdown, a workbook's rows in sheets, a presentation's slides in slides. Read your words over before you make it rather than after.
5. Put [placeholders] where a fact is missing; never a guess. Where a figure or date is not settled, say so in the file itself, beside both versions.
6. End a document with a short list of the files its facts came from.
7. Give the person the link, one line on what is in it, and who can open it.

To change a document, read it with docs.read for its block ids, then use docs.edit. Change only what was asked. Read comments.list before you change a file that others are discussing, and use comments.add to say something about a file without changing it.

If an answer holds an approvalId, nothing has changed yet. Say that it waits for a yes on Home.
