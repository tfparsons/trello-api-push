---
name: trello-api-push
description: "[PUBLIC TEMPLATE - placeholder IDs, not a working config] Capture things to your Trello boards via an n8n API workflow, across a depth ladder - from \"just file this\" (L0) through single-card capture (L1), extracting cards from a pasted block (L2), up to distilling a whole conversation into actions (L3 - resolving superseded points, inferring implied actions and dependencies). Also manages existing cards off the capture axis (move, comment, due dates, checklists, summarise). Triggers - \"Trello this\", \"send X to my board\", \"capture this\", \"add a task\", \"turn these notes into cards\", \"distil this chat into actions\", \"what should I action from this\", pasted links, or naming a board. Also manage requests (\"move X to Done\", \"what's on my todo\", \"summarise my board\"). Picks the lightest level that fits and confirms more as depth increases. Don't trigger when the user wants to action something now, or is just discussing rather than capturing."
---

# Trello API Push

> ## 🟢 START HERE — this is the PUBLIC TEMPLATE version
>
> **This file ships with placeholder IDs (`<BOARD_...>`, `<LIST_...>`, `<LABEL_...>`) and generic example boards called "Personal" and "Work". It will not do anything until you fill in your own Trello IDs.** If you are reading real board names and 24-character IDs, you are looking at a *personal* copy, not this one.
>
> **Never-worked-with-this-before? Do these five things in order (about 30 minutes):**
>
> 1. **Get a Trello API key + token.** A free Trello account is enough. Go to the Trello developer portal (`trello.com/power-ups/admin`, or search "Trello API key"), generate a key, and authorise a token. Keep both handy — they go into n8n, never into this file.
> 2. **Stand up the n8n workflow.** Import or build the companion `trello-action` workflow (the one this skill POSTs to). Add a Trello credential to it using the key + token from step 1. Activate/publish it. Copy its webhook URL.
> 3. **Fill in the endpoint.** Replace `YOUR-INSTANCE.app.n8n.cloud` in the "How it works" section (and `<YOUR_WORKFLOW_ID>` if you call it via the n8n MCP tool) with your own.
> 4. **Pull your Trello IDs.** With the workflow live, run the `bootstrap` action (`{ "action": "bootstrap" }`) to list your boards + lists and their IDs, and `list_labels` per board (`{ "action": "list_labels", "idBoard": "<id>" }`) for label IDs. Paste them into the Configuration tables, replacing every `<...>` placeholder.
> 5. **Make it yours.** Rename the "Personal"/"Work" boards, the lists, and the label categories to match your actual Trello, and tweak the board/list/label inference rules so they reflect how *you* sort things. The example categories ("e.g. Health", "e.g. Admin") are meant to be deleted, not filled in around.
>
> Once every `<...>` placeholder is replaced and the boards/lists/labels match your real setup, delete this whole "START HERE" block — the skill is then live and this banner no longer applies. The detailed version of steps 1–5 is in **Setup** below.

Capture content to your Trello boards, and manage existing cards, via the `trello-action` n8n workflow that wraps the Trello REST API.

Capture runs on a **depth ladder (L0–L3)**: the same pipeline handles everything from "just file this one thing" to "read the whole conversation and distil the real actions out of it." The first job on any capture request is to pick the level. Managing existing cards (move, comment, summarise, etc.) sits **off** this axis — it's a different verb class, in its own section.

> **This is a template skill.** The structure, the ladder, and the orchestration patterns are ready to use; the board / list / label IDs are placeholders you populate once during setup. It pairs with the companion `trello-action` n8n workflow. Replace the placeholders, rename the example boards/lists/labels to your own, and tune the inference rules to how you actually work.

## When to use this skill

- The user wants to capture something to a board — a link, a task, a block of notes, or the actions buried in a conversation
- The user wants to move, comment on, update, read, or summarise existing cards

## When NOT to use this skill

- The user wants to action the thing now in chat rather than save it for later
- The user is just discussing or evaluating something rather than capturing it
- Generic Trello research with no capture or manage intent

## How it works

POST a JSON body to the workflow webhook. The workflow routes by the `action` field and returns the result.

**Endpoint:** `https://YOUR-INSTANCE.app.n8n.cloud/webhook/trello-action`

The reference implementation calls the workflow through the n8n MCP `execute_workflow` tool with `workflowId: "<YOUR_WORKFLOW_ID>"`, `executionMode: "production"`, and `inputs: { type: "webhook", webhookData: { method: "POST", body: { ...payload } } }`. Any transport that can POST JSON to the webhook works; adjust to your setup. The card's `shortUrl` is the most useful field to report back.

## Setup (populate the config once)

The config tables below use placeholders. Fill them in once:

1. **Stand up the workflow.** Import or build the companion `trello-action` n8n workflow and add a Trello API credential to it (a free Trello account is enough; generate a key + token from the Trello developer portal).
2. **Get board + list IDs.** Run the `bootstrap` action (`{ "action": "bootstrap" }`). It returns every board you can see with its lists and their IDs. Paste the ones you care about into the Boards and Lists tables.
3. **Get label IDs.** Run `list_labels` once per board (`{ "action": "list_labels", "idBoard": "<board id>" }`). Paste into the Labels tables.
4. **Map label meaning.** If you label by colour without text, the names come back blank — decide what each colour means and record it. A "Key" list on the board with one card per colour makes a handy legend.
5. **Tune the inference rules.** Edit the board/list/label inference and the example categories to match your own setup.

## Configuration

> **READ THIS FIRST — everything below is a placeholder example, not a working config.**
> The two boards ("Personal" and "Work"), every list, and every label here are an *illustrative scaffold* to show the shape. None of the IDs are real. During setup you will (a) replace every `<...>` ID with one from your own Trello, and (b) rename the boards, lists, and labels — and the inference rules that reference them — to match how you organise. Treat the categories as "delete and replace", not "fill in around".

### Boards

| Board | ID |
|---|---|
| Personal | `<BOARD_PERSONAL_ID>` |
| Work | `<BOARD_WORK_ID>` |

### Personal board lists

| List | ID | Use for |
|---|---|---|
| Parked | `<LIST_PERSONAL_PARKED_ID>` | "Save for later, not committed" |
| To Do | `<LIST_PERSONAL_TODO_ID>` | Default for most new tasks |
| To Do - Urgent | `<LIST_PERSONAL_URGENT_ID>` | Same-day/next-day urgency |
| In Progress | `<LIST_PERSONAL_INPROGRESS_ID>` | Active work (don't push new cards here) |
| Done | `<LIST_PERSONAL_DONE_ID>` | Completed (move only) |
| Key | `<LIST_PERSONAL_KEY_ID>` | Label legend (never write here) |

### Work board lists

| List | ID | Use for |
|---|---|---|
| Parked | `<LIST_WORK_PARKED_ID>` | "Maybe later, not actively pursuing" |
| Backlog | `<LIST_WORK_BACKLOG_ID>` | Default for new captured items |
| To Do | `<LIST_WORK_TODO_ID>` | Items to act on soon |
| In Progress | `<LIST_WORK_INPROGRESS_ID>` | Active / in flight |
| Done | `<LIST_WORK_DONE_ID>` | Closed out (move only) |
| Key | `<LIST_WORK_KEY_ID>` | Label legend (never write here) |
| Ideas | `<LIST_WORK_IDEAS_ID>` | Ideas to revisit |
| Resources | `<LIST_WORK_RESOURCES_ID>` | Reference links / articles |

### Personal board labels

Personal cards rarely need labels. Only attach one if the content clearly maps. These are placeholder categories - delete them and use your own.

| Color | ID | Meaning (example - replace) |
|---|---|---|
| (colour 1) | `<LABEL_PERSONAL_1_ID>` | e.g. Health |
| (colour 2) | `<LABEL_PERSONAL_2_ID>` | e.g. Home |
| (colour 3) | `<LABEL_PERSONAL_3_ID>` | e.g. Finance |
| (colour 4) | `<LABEL_PERSONAL_4_ID>` | e.g. Social |
| (colour 5) | `<LABEL_PERSONAL_5_ID>` | e.g. Errands |

### Work board labels

Most cards on this board should carry a label. Categories can overlap. These are placeholder categories - delete them and use your own.

| Color | ID | Meaning (example - replace) |
|---|---|---|
| (colour 1) | `<LABEL_WORK_1_ID>` | e.g. Admin |
| (colour 2) | `<LABEL_WORK_2_ID>` | e.g. Meetings |
| (colour 3) | `<LABEL_WORK_3_ID>` | e.g. Research |
| (colour 4) | `<LABEL_WORK_4_ID>` | e.g. Writing |
| (colour 5) | `<LABEL_WORK_5_ID>` | e.g. Projects |
| (colour 6) | `<LABEL_WORK_6_ID>` | e.g. Follow-ups |

## The capture ladder (L0–L3)

Capture is one pipeline with a depth dial. Step one of any capture request is to classify the level, then run that level.

| Level | Name | Scope | What Claude does | Confirm |
|---|---|---|---|---|
| **L0** | Send | Content is given | File it as-is. One card, no interpretation. | None |
| **L1** | Capture | One thing, stated | Infer board/list/label, write a clean card. | Quick confirm |
| **L2** | Extract | A pasted block | Break the block into several cards. | Draft-back, gate |
| **L3** | Distil | The whole conversation | Read it all, resolve superseded points, infer implied actions and dependencies, flag the unresolved. | Draft-back, gate |

### Classifying the level

Read three signals off the request. They usually agree; when they don't, see "Defaulting".

**Scope word** (the strongest signal — what is Claude pointed at?):
- "this", "this link", "that" → the immediate thing → **L0/L1**
- "these notes", "this list", "the block above" → a bounded block → **L2**
- "this chat", "our conversation", "everything above", "what should I action from this", "pull the actions out" → the whole thread → **L3**

**Verb intensity:** send / add / file < capture / note / track < turn into / break out / extract < distil / summarise into actions.

**Cardinality:** "a card" / one stated thing → L0/L1; "cards" / "actions" / "tasks" out of an unstructured source → L2/L3.

### Keyword overrides (skip classification)

These pin the level — no inference, just obey:
- Message starts `trello:` → **L0**. File the rest verbatim as one card.
- The user names a full destination ("send to Work > Backlog") → **L0** to that destination.
- Message starts `capture:` → **L1**.
- "distil", "distill", "what do I need to action from this", "pull the actions out of this chat" → **L3**.

### Defaulting (bias low)

Error costs aren't symmetric: over-processing a "send this" into a full distillation is slow and spawns junk cards; under-processing just captures a bit less. So:
- When signals conflict or it's ambiguous, **pick the lowest level that still fits.**
- Only go **L3 on an explicit whole-conversation scope signal**. Distillation is the expensive path, not the default reach.
- If genuinely torn between two adjacent levels, ask one short question rather than guess upward.

### Shared inference (used by L1–L3)

Every card produced at L1 and above is routed the same way:

- **Board.** Personal life, home, family, health, finance, hobbies, admin → Personal. Work, professional, networking, development, building, content → Work. Ambiguous → ask (one short question).
- **List.** Default To Do on the chosen board. Same-day/next-day urgency → an urgent list if you have one. "Save for later, not committed" → Parked.
- **Label.** Match content to the board's label meanings. Clear match → attach. Unclear → no label.
- **Card name.** Short, descriptive (max ~60 chars). Imperative for actions ("Email the supplier about Q3"), noun for references ("PM course to check out").
- **Description.** 1-3 sentences plus any URLs from the conversation. Don't pad.

### Confirmation scales with level

- **L0** — no confirm. Push and report.
- **L1** — show the one planned card, get a yes, then push.
- **L2 / L3** — draft the full set back and gate. Never create before approval.

---

### L0 — Send

Content is fully specified; just file it.

- One card. Name and description come straight from what the user gave; don't reinterpret.
- Destination: whatever the user named, or the obvious default (a bare recognised link → its default home).
- **Recognised links** are a common L0 case: define your own host patterns (sites you always file the same way) → route to a fixed default list + label, no confirm. Multiple links → one card each.
- Report back with each card's `shortUrl`.

### L1 — Capture

One stated thing, but Claude does the filing judgement.

1. Apply shared inference (board / list / label / name / description).
2. Show the user the planned card and ask "OK to push?" in natural language. No multiple choice.
3. Push on confirmation; report the `shortUrl`.

### L2 — Extract

A bounded block the user has provided — pasted notes, a bulleted list, a chunk of transcript — becomes several cards. The scope is the block, not the wider conversation.

1. Split the block into discrete actions. One action per card; supporting detail folds into that card's description.
2. Route each card via shared inference.
3. Draft the full set back (same format as L3), gate, create on approval.

L2 is lighter than L3: the actions are already itemised, so there's little superseded-state or dependency reasoning — don't over-think it. If the block is actually a back-and-forth discussion (not a clean list), treat it as L3.

### L3 — Distil

Read the whole conversation and produce the real action set.

**1. Read the whole conversation, not just the last message.** Actions are scattered and often implied — a decision reached, a commitment made, a "we should really sort X" all count.

**2. Resolve to the final state, and judge what's live.** Long chats revise themselves. Per candidate action:
- **Live and settled** → capture it.
- **Clearly dead** (raised then abandoned, superseded, or a tangent that never resolved) → bin it.
- **Raised but unresolved** (no decision reached, or parked pending someone/something) → don't guess; flag for follow-up and let the user decide.
- **Borderline** (genuinely can't tell) → surface it as a question rather than silently keeping or dropping it.

**3. Infer the implied, not just the stated.**
- **Fill the blanks.** A decision with no named first step → propose the obvious next action (deciding to run an event implies "book a venue").
- **Flag dependencies and sequence.** If one action blocks another, say so, and Park the blocked one or note the dependency in its description.
- **Surface gaps.** If an action obviously needs an owner, date, or decision the chat never settled, call it out.
- Don't over-reach: inference is for the clearly-implied, not inventing scope. When in doubt, propose as a question, not a card.

**4. Separate actions from context.** One card per discrete action; reasoning, detail, and links fold into descriptions. Bias toward fewer, well-formed cards over a long thin list.

**If nothing actionable surfaces, say so and stop.** A reflective or exploratory conversation may contain no concrete actions. Don't invent cards to look useful — report that there's nothing to capture, and at most offer a single Idea/note card. This guard applies to L2 too: an inert block produces no cards, not a speculative set.

**5. Route each card** via shared inference. Different cards from one chat may land on different boards/lists.

**6. Draft the full set back before creating anything.** Present as a list — name, board/list/label, one-line description each. Annotate only the noteworthy ones (inferred, parked, or carrying a dependency); leave clean explicit actions unmarked. Put anything unresolved or borderline in a short "needs a decision" block underneath. Ask any clarifying questions here, in one batch. Nothing is pushed yet.

**7. Create on confirmation.** On approval (with edits), push the batch via `create_card`; report each `shortUrl`. Fire larger batches in parallel.

Optional: if cheap and obviously useful, check the target list with `list_cards` first to avoid duplicates — but don't let this slow the flow.

---

## Manage mode (off the capture axis)

Operating on cards that already exist. Not part of the capture ladder. Reads need no confirm; destructive operations (move to Done, archive) confirm first.

### Move a card

"Move X to Y":
1. If the `idCard` is unknown, `list_cards` the likely source list, or ask for the card URL (the full `idCard` is the long id, not the shortLink).
2. Resolve the destination list ID.
3. `move_card` with `{ idCard, idList }`. Confirm the new state.

### Archive a card

"Archive/close/delete X" (Trello has no hard delete via API; archive is the equivalent), or cleaning up source cards after an aggregator:
1. Resolve the card.
2. `update_card` with `{ idCard, update: { closed: true } }`. Recoverable from Trello's archive.
3. Batch archives fire in parallel. Confirm the batch first unless already greenlit.

### Add a comment

1. Resolve the card.
2. `add_comment` with `{ idCard, text }`. No confirm for short factual comments; confirm for longer.

### Update a due date or other fields

1. Resolve the card.
2. `update_card` with `{ idCard, update: { due: "2026-06-13T17:00:00.000Z", ... } }`. Only the fields being changed are sent; empty/null fields are filtered out so the rest stays intact.
- Due dates: convert natural language to ISO 8601 UTC; default 17:00 UTC if no time given.

### List cards / read state

1. Resolve the list ID.
2. `list_cards` with `{ idList, fields }` (fields defaults to `"id,name,desc,due,idList,idLabels,shortUrl,dateLastActivity"`).
3. Report as clean prose, grouped by label if helpful — not raw JSON.

### Summarise a board

1. `summarize_board` with `{ idBoard }` — each list with its open cards.
2. A long-lived Done list can accumulate years of cards; filter it out or note you're skipping it.
3. Report counts per list, then flag due-soon and in-progress items.

### Checklists & aggregator cards

- **Create with checklist:** `create_card` → capture `id` → `create_checklist` with `{ idCard, name }` → capture `id` → `add_check_item` per item with `{ idChecklist, name, pos }`. (Works on an existing card too — supply its `idCard` and skip the create.)
- **Ordering:** for ordered lists pass explicit ascending `pos` (`"1000"`, `"2000"`, …) so parallel calls still land in order.
- **Edit:** `get_checklist` `{ idChecklist }` for item IDs, then `delete_check_item` `{ idChecklist, idCheckItem }` per item (parallel for batches).
- **Aggregator pattern:** `list_cards` and filter the group (e.g. strict single-label: `idLabels.length === 1` and the label matches — multi-label cards belong elsewhere, don't sweep them in). Minimal description; the checklist supersedes the sources, so no back-links unless asked. Create card → checklist → items (ascending `pos`). Report the `shortUrl`, then ask whether to archive the source cards (batch `update_card` `{ closed: true }`, skipping any keep-standalone).

## Workflow maintenance

Backed by the `trello-action` n8n workflow. To add an action:

1. Edit and validate the workflow code (validate before pushing).
2. Push the change. **In n8n this writes to the draft only.**
3. **Publish (activate) the workflow.** Without this, production calls hit the previous active version: the Switch routes to the old outputs and new actions silently fail (Switch returns success but the new node never runs). Most common failure mode after a change.
4. Re-test end-to-end.

When extending, also update: the Action reference, the relevant section/example, and the frontmatter description if scope broadens (mind the 1024-char limit). n8n SDK quirks: arrow functions in workflow code may be rejected (use `function` declarations or inlined object literals); the HTTP Request "credentials must be configured manually" note can be a false alarm — check before assuming a problem.

## Action reference

All actions POST `{ "action": "<name>", ...params }` to the webhook.

| Action | Params | Returns |
|---|---|---|
| `create_card` | `idList`, `name`, `description?`, `due?`, `idLabels?` (comma-separated), `pos?` | Card incl. `id`, `shortUrl` |
| `move_card` | `idCard`, `idList` | Updated card |
| `update_card` | `idCard`, `update: { name?, desc?, due?, closed?, idLabels? }` | Updated card |
| `list_cards` | `idList`, `fields?` | Array of cards |
| `summarize_board` | `idBoard` | Lists, each with nested `cards` |
| `add_comment` | `idCard`, `text` | Comment object |
| `bootstrap` | (none) | Boards with nested lists. Setup helper. |
| `list_labels` | `idBoard` | Labels with id/name/color. Setup helper. |
| `create_checklist` | `idCard`, `name`, `pos?` | Checklist incl. `id` |
| `add_check_item` | `idChecklist`, `name`, `pos?`, `checked?` | Check item incl. `id` |
| `get_checklist` | `idChecklist` | Checklist with all `checkItems` + ids |
| `delete_check_item` | `idChecklist`, `idCheckItem` | (empty body, 200 OK) |

## Examples

**Example 1 — L0, recognised links (no confirm)**

User: `https://example.com/role-one https://example.com/role-two — trello these`

→ L0 (recognised links + "trello these"). One card each to the default fast-path list + label, no confirm. Report each `shortUrl`.

**Example 2 — L0, explicit keyword**

User: "trello: chase the accountant about the VAT thing"

→ L0 (`trello:` prefix). File verbatim as one card. Destination unstated and admin-ish → Personal > To Do. (Keyword pins L0; only ask if the board is genuinely unclear.)

**Example 3 — L1, single capture with inference**

User: "Capture: follow up with a contact about the partnership this week"

→ L1 (`capture:`). Infer Work > To Do + a relevant label. Confirm:

> I'll push to Work > To Do with the Follow-ups label:
> **Follow up with contact re partnership** — *Chase this week re the partnership discussion.*
> OK to send?

**Example 4 — L2, extract from a pasted block**

User: "Turn these into cards on my Work board: - ping Sam re the deck - book travel for the offsite - renew the design-tool seat"

→ L2 (scope = "these", a clean list). Three cards, routed individually, drafted back as a set, gate before creating.

**Example 5 — L3, distil the conversation**

User: "We've gone back and forth a lot — pull the actual actions out of this chat onto my Work board."

→ L3 (distil keyword + whole-chat scope). Read the thread, resolve superseded points, infer + flag:

> From this chat I'd create 3 cards on Work (To Do unless noted):
> - **Draft the partnership one-pager** — Writing label. The v2 scope, not the original wider version.
> - **Ship the integration to the shared repo** — Projects label, Parked. *(Depends on the access review clearing first.)*
> - **Request repo access from IT** — Admin label, due Friday. *(Inferred — the ship needs it; you didn't name it as a step.)*
>
> Needs a decision before I capture:
> - The migration came up but you parked it pending a colleague's call — capture as Parked, or leave it?
>
> Nothing pushed yet.

**Example 6 — Manage, move a card**

User: "Move the partnership card to In Progress, I kicked it off this morning"

→ Manage. Find it, `move_card`, confirm:

> Moved "Draft the partnership one-pager" from To Do to In Progress. Want a comment logging that you started it?

**Example 7 — Manage, board summary**

User: "What's the state of my Work board?"

→ Manage. `summarize_board`, report in prose:

> Board snapshot: Backlog 46, To Do 12, In Progress 13, Resources 28. Due this week: …
