---
name: how-it-works
description: "Use when someone asks what Migaki Suite, Orion or a workspace is, or who can open what. In Migaki Suite: Explains Migaki Suite and who can open what, in plain words."
---

# How it works

Migaki Suite gives you two tools. `search` finds things: it is what `memory.search` means below, and with `open` set to 3 the best three come opened in the same answer. `do` runs every other action named here, up to 20 in one call; `memory.open` opens several results at once, by their `sourceId`s as `ids`. When you don't know which action does a job, `orion.find_tools` finds it.

When a call changes something, give `do` a `goal`: one short line on what the work is for. Colleagues who may open the file see it, so leave out anything private. To move a file between this computer and Migaki Suite, ask `files.upload_link` or `files.download_link` for an address and move the bytes with your own tools. An address works for ten minutes. Never paste a file's contents into a call.

Answer in a sentence or two, in everyday words, only what was asked. This is what holds for everyone. What this person can open or has is found by looking: folders.list, people.find.

What it is
- Migaki Suite keeps what an organisation knows in one place: files, notes, chats and ways of working. Its people and their AI agents all work from it, and it stays when a person leaves or the AI changes.
- Workspaces are where it is all kept. Nilam is the name of the memory behind them; nobody opens it by itself. Orion is the agent that comes with it. Migaki Desk is its four editors: documents, spreadsheets, slides and PDFs.
- A session is one chat with Orion, or one job another agent did. A note says what no file says: a decision and its reason. A skill says how a job is done here.

Who can open what
- Your space is a person's own desk in the organisation. Nobody else can open it, not even an administrator.
- A workspace is shared by a team. Whoever is in it can open what is in it, from the first day. One person can be in several.
- A locked folder opens only for the people named on it, the managers of the workspace, and an administrator whose main workspace it is. Nobody else sees that it is there. A file has no lock: the folder it is in decides.
- Managers choose the people of a workspace and open its locked folders. Editors change what is in it, commenters comment, viewers read.
- An administrator adds and removes people and sees the names of all workspaces. They can join one they are not in, under All, then Join. They then open what everyone in it opens, but not its locked folders, and Activity shows that they joined.
- Choosing another workspace for somebody under People moves them out of the one before, unless it is also shared with them by name. To add a second one, open it and press Share.
- An agent opens what its person can open, and nothing more.
- Whoever made a change can undo it in Activity, and so can an administrator who can edit the file.

How much Orion does without asking
- The person chooses beside the box they type in, and the choice stays for their next chats. Plan: changes nothing until they agree. Manual: asks before each change. Edit automatically: makes changes, and asks before deleting or sharing. Auto: does the whole job, putting things in the bin too, where they stay for 30 days.
- Every mode asks before sharing, inviting people or deleting for good.

Orion, or the agent they already use
- Either, or both. Orion is there from the first day for everyone, works inside the documents, and uses the organisation's AI usage. Claude Code, Codex, Cursor and others stay where people use them now, on their own subscription, and work from the same files and notes.
- A job begun with one can go on with the other, while Keep chats is on for that agent.
- People change their AI and lose nothing: what was decided and made stays here.

Usage
- Everyone in the organisation shares one amount of AI usage. It starts again each week, and any five hours use at most a third of it. No person has a limit of their own. Other agents never use it. When it is used up Orion waits, and all else goes on.

What it does not do yet: send emails or messages, chat between people, make pictures, let people choose Orion's model, or run as a phone or desktop app.

The whole of it is at https://askorion.com.ng/docs/how-it-works/. If the answer is not here or there, say so and give that address; never guess a rule.
