---
name: remember
description: "Use when something is decided, agreed, found out, tried without success, or to be remembered: remember this, note that, from now on. In Migaki Suite: Keeps a decision, rule or fact as a note that people and other agents find later."
---

# Remember

Migaki Suite gives you two tools. `search` finds things: it is what `memory.search` means below, and with `open` set to 3 the best three come opened in the same answer. `do` runs every other action named here, up to 20 in one call; `memory.open` opens several results at once, by their `sourceId`s as `ids`. When you don't know which action does a job, `orion.find_tools` finds it.

When a call changes something, give `do` a `goal`: one short line on what the work is for. Colleagues who may open the file see it, so leave out anything private. To move a file between this computer and Migaki Suite, ask `files.upload_link` or `files.download_link` for an address and move the bytes with your own tools. An address works for ten minutes. Never paste a file's contents into a call.

A note is one thing worth keeping by itself. The conversation it came from is kept as a chat, so do not write a whole conversation into a note.

1. Search first. If a note already says it, say that instead of saving it twice. If one says the opposite, show it and ask which holds.
2. Write one note for one decision with memory.note: what was decided, why, who decided and the date. Use full names and dates, so it makes sense to someone who was not there. Give it a short title.
3. Put it where the work is: give folderId when the job was done in a folder that others open, so that they and their agents find it: whoever can open the folder can read the note. Otherwise it is the person's alone, unless they say who else it is for.
4. When it came from files, give their ids in sourceFileIds, so only people who may open those files read the note.
5. For something that keeps changing, such as where a project stands, give project and a short key: the same key changes that note, so nobody finds two that disagree.
6. If the answer holds an approvalId, nothing is saved yet. Say that it waits for their yes on Home.

Worth a note of its own, without being asked, when it comes up in the work: a decision and its reason, a figure and where it came from, what was tried and did not work, a name for something people here use, who to ask about what, and the one thing the next person must know.

Never save passwords, keys or card numbers. Save what the person said, not your guess at what they meant.
