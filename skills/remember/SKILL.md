---
name: remember
description: Use when something is decided, agreed, found out, tried without success, or to be remembered: remember this, note that, from now on. Saves it to the memory in Migaki Suite, so people and other agents find it.
---

# Remember it in Migaki Suite

A note is one thing worth keeping by itself. The conversation it came from is kept as a session, which grows as the conversation goes on, so don't write a whole conversation into a note.

1. Call `search` first. If a note already says it, tell the person instead of saving it twice. If a note says the opposite, show it and ask which one holds.
2. Write one note for one decision: what was decided, why, who decided and the date. Use full names and dates, so that it makes sense to someone who wasn't there. Give it a short title.
3. Decide who may read it. When the work was done in a folder that others open, give its `folderId`: everyone who works there finds the note with their own agent. Otherwise nobody else sees it until it is shared. Set `for` to `me` unless the person says it is for their department or for everyone. Ask when the words leave it open.
4. If it came from files, give their ids in `sourceFileIds`. Then only people who may open those files can read the note.
5. Save it with the tool `do` and the action `memory.note`. Several notes go in one call. For something that changes, such as where a project stands, give `project` and a short `key`: the same key changes that note, so nobody finds two that disagree.
6. If the answer holds an `approvalId`, nothing is saved yet. Tell the person it waits for their yes on Home.

Worth a note without being asked, when it comes up in the work: a decision and its reason, a figure and where it came from, what was tried and did not work, who to ask about what, and the one thing the next person must know.

When a call to `do` changes something, give it a `goal`: one short line on what the work is for. Colleagues who may open the file see it, so leave out anything private.

Never save passwords, keys or card numbers. Save what the person said, not your guess at what they meant.
