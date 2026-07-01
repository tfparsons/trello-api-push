# Trello API Push

A Claude skill that bridges Claude to Trello, which has no official Claude connector, by routing capture requests through your own n8n workflow and the free Trello REST API. It captures things to your Trello boards on a four-level depth ladder: L0 files content as-is, L1 writes a single card with an inferred board, list and label, L2 extracts several cards from a pasted block, and L3 distils a whole conversation into a considered set of actions (resolving superseded decisions, inferring implied next steps, and flagging what is left unresolved). It also manages existing cards, so it can move them, comment, set due dates, build checklists and summarise a board.

## Why this exists

Claude's official connectors do not cover Trello. Rather than wait for one or pay a third party to broker the connection, this skill reaches Trello through a workflow you own, and the same pattern extends to any tool with an open API instead of a paid broker.

## What is in this repo

- `SKILL.md` is the skill itself, a public template with placeholder IDs throughout. The structure and behaviour are ready to use; you supply your own Trello board, list and label IDs during setup.
- `trello-action.ts` is the companion n8n workflow the skill POSTs to, written as n8n Workflow SDK TypeScript.
- `evals/evals.json` holds six test cases that validate the skill's behaviour.

This is the template version, so every board, list and label ID is a placeholder and the example boards are named "Personal" and "Work". The skill does nothing until you fill in your own IDs and connect your own Trello credential.

## Prerequisites

- A Trello account. The free tier is enough.
- An n8n instance, cloud or self-hosted, to host the companion workflow.

## Setup

Follow the source rather than a copy. The top of `SKILL.md` has a "START HERE" block with the five setup steps in order, about 30 minutes of work: get a Trello API key and token, stand up the n8n workflow, fill in the webhook endpoint, pull your Trello IDs with the `bootstrap` and `list_labels` actions, then rename the example boards, lists and labels to match how you actually work. The longer version of each step is in the skill's own Setup section.

## The companion workflow

The workflow the skill POSTs to is included as `trello-action.ts`, written in n8n Workflow SDK TypeScript. The structure is deliberately simple: one webhook receives a JSON body, a Switch routes on the `action` field, and each branch calls one Trello endpoint (`create_card`, `move_card`, `update_card`, `list_cards`, `summarize_board`, `add_comment`, `bootstrap`, `list_labels`, and the checklist actions), with a single respond node returning the result. The Action reference table in `SKILL.md` documents the parameters and return shape for each action.

Three things are yours to set and cannot ship in the file: create a Trello credential in your own n8n and drop its ID into the two constants at the top of the file, confirm the webhook path, and publish the workflow after importing. An import or edit stays a draft until you publish, and production calls hit the last published version. The file's header comment spells out all three.

Because it is SDK TypeScript rather than an importable workflow JSON, you build it into n8n with the n8n Workflow SDK. If you would rather click it together in the n8n UI, the Action reference table gives you everything you need to rebuild the same shape by hand.

## Testing

`evals/evals.json` holds six cases you can run against your own configured board once setup is done. They cover the ladder levels plus the edge cases that matter: an L2 extract from a pasted block, an L3 distillation that must keep only the final state after a decision is superseded, an L3 case that infers an implied first step and a dependency, an L3 case that flags an unresolved item instead of guessing, a guard that refuses to invent cards when a conversation holds no real actions, and an L1 single-card regression. A passing L2 or L3 run drafts the card set and waits for approval rather than creating cards silently. Archive any test cards afterwards.

## License

MIT. See `LICENSE`.
