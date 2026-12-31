---
name: project
description: "Use when starting, resuming or stopping work on a project: pick up where we left off, what is next, hand over, write down where we are. In Migaki Suite: Finds where a project stands at the start, and leaves its state for the next agent at the end."
---

# Project

Migaki Suite gives you two tools. `search` finds things: it is what `memory.search` means below, and with `open` set to 3 the best three come opened in the same answer. `do` runs every other action named here, up to 20 in one call; `memory.open` opens several results at once, by their `sourceId`s as `ids`. When you don't know which action does a job, `orion.find_tools` finds it.

When a call changes something, give `do` a `goal`: one short line on what the work is for. Colleagues who may open the file see it, so leave out anything private. To move a file between this computer and Migaki Suite, ask `files.upload_link` or `files.download_link` for an address and move the bytes with your own tools. An address works for ten minutes. Never paste a file's contents into a call.

The next agent starts with nothing but what is kept here.

When you start or resume:
1. Search for the project's name and what you are about to do. Look for a note with the key state, hand-overs, and the last chats about it.
2. Say in two or three lines where the work stands and what is next. Check it against the work itself before you build on it: a file may have changed since.
3. When it was handed over, take it first with memory.handover, so that two do not do it.

While you work, search again before you settle a format, a limit, a name or a rule. Save these as they happen with memory.note, one for each thing, with the project's name as project: a decision, why, and who took it; a figure and where it came from; what was tried and did not work, and why; who to ask about what.

Before you stop, save one note with the project's name as project and the key state: done, not done, blocked, and the one next step. The same key changes the same note, so there is one state and not ten. When somebody else goes on with it, use a folder they can open, in a workspace they are in: folderId, and the step in handover.next.

Use names, dates, places and numbers, so that somebody who was not there can check them. Never write a password, a key or somebody's private details.

For an agent on a computer: read .migaki/state.md if the project has it, and go by the newer of that and the note. When somebody asks for a map, an audit or a plan to be kept with the project, put it in .migaki/, one subject to a file, and out of git: state.md, map.md, decisions.md, findings/, audits/, plans/. While Keep whole sessions is on, the Migaki add-on keeps those files, the conversation and each step by itself, so do not write them a second time; a decision still deserves its own note.
