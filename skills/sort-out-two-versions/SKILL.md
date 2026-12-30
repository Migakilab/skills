---
name: sort-out-two-versions
description: "Use when two files or notes say different things, or nobody is sure which version to go by. In Migaki Suite: Finds which of two files or notes to go by."
---

# Sort out two versions

Migaki Suite gives you two tools. `search` finds things: it is what `memory.search` means below, and with `open` set to 3 the best three come opened in the same answer. `do` runs every other action named here, up to 20 in one call; `memory.open` opens several results at once, by their `sourceId`s as `ids`. When you don't know which action does a job, `orion.find_tools` finds it.

When a call changes something, give `do` a `goal`: one short line on what the work is for. Colleagues who may open the file see it, so leave out anything private. To move a file between this computer and Migaki Suite, ask `files.upload_link` or `files.download_link` for an address and move the bytes with your own tools. An address works for ten minutes. Never paste a file's contents into a call.

1. Find every file and note on the subject with memory.search. Open each one that matters.
2. Put them side by side: what each says, who wrote it, its date, and whether it is a decision, a draft, an estimate or a rumour.
3. A later notice that says it replaces an earlier one settles it. An early estimate does not count against a decision.
4. If it is settled, say which stands and why, and offer to mark the older one with files.mark_replaced.
5. If it is not, say that first. Name who could decide, and write the question for them.
6. Only when a person says which one stands, mark it with files.mark_agreed.
