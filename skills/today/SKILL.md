---
name: today
description: "Use when someone asks what needs them, what is waiting, or to catch up at the start of the day. In Migaki Suite: Shows what waits for you, what is running and what failed."
---

# Today

Migaki Suite gives you two tools. `search` finds things: it is what `memory.search` means below, and with `open` set to 3 the best three come opened in the same answer. `do` runs every other action named here, up to 20 in one call; `memory.open` opens several results at once, by their `sourceId`s as `ids`. When you don't know which action does a job, `orion.find_tools` finds it.

When a call changes something, give `do` a `goal`: one short line on what the work is for. Colleagues who may open the file see it, so leave out anything private. To move a file between this computer and Migaki Suite, ask `files.upload_link` or `files.download_link` for an address and move the bytes with your own tools. An address works for ten minutes. Never paste a file's contents into a call.

1. Read activity.list, with an empty input.
2. Give three short groups and leave out the empty ones: waits for your yes, failed, still running. One line each, with its link.
3. Say which to look at first, and why, in one sentence.
4. If nothing waits, say so in one line.

Never say yes for the person: only they can, on Home.
