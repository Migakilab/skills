---
name: remember
description: Save a decision, rule or fact to the organisation's memory in Migaki Suite so people and other AI sessions find it later. Use when someone says remember this, note that, we decided, or from now on.
---

# Remember it in Migaki Suite

A note is one thing worth keeping by itself. The conversation it came from is kept as a session, which grows as the conversation goes on, so don't write a whole conversation into a note.

1. Call `search` first. If a note already says it, tell the person instead of saving it twice. If a note says the opposite, show it and ask which one holds.
2. Write one note for one decision: what was decided, why, who decided and the date. Use full names and dates, so that it makes sense to someone who wasn't there. Give it a short title.
3. Decide who may read it. Nobody else sees a note until it is shared. Set `for` to `me` unless the person says it is for their department or for everyone. Ask when the words leave it open.
4. If it came from files, give their ids in `sourceFileIds`. Then only people who may open those files can read the note.
5. Save it with the tool `do` and the action `memory.note`. Several notes go in one call. For something that changes, such as where a project stands, give `project` and a short `key`: the same key changes that note, so nobody finds two that disagree.
6. If the answer holds an `approvalId`, nothing is saved yet. Tell the person it waits for their yes on Home.

Never save passwords, keys or card numbers. Save what the person said, not your guess at what they meant.
