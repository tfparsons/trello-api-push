/**
 * trello-action — companion n8n workflow for the trello-api-push Claude skill.
 *
 * One webhook receives a JSON body like { "action": "create_card", ...params },
 * a Switch routes on the `action` field, and each branch calls one Trello REST
 * endpoint (via the native Trello node where possible, or an HTTP Request node
 * for the operations the native node doesn't expose). A single Respond node
 * returns { status: "success", data: ... }.
 *
 * ----------------------------------------------------------------------------
 * BEFORE THIS WILL RUN — three things you must do yourself (they can't ship):
 *
 * 1. CREATE A TRELLO CREDENTIAL in your own n8n.
 *    - Get a free Trello API key + token from https://trello.com/power-ups/admin
 *      (or search "Trello API key").
 *    - In n8n: Credentials > New > "Trello API", paste the key + token, save.
 *    - Replace TRELLO_CREDENTIAL_ID below with that credential's ID (and, if
 *      yours is named differently, TRELLO_CREDENTIAL_NAME too). Every node
 *      reuses this one credential.
 *
 * 2. CONFIRM THE WEBHOOK PATH.
 *    - The trigger below uses the path "trello-action". Keep it or rename it;
 *      whatever you choose is the URL your Claude skill POSTs to. After import,
 *      copy the production webhook URL from the trigger node into the skill's
 *      "How it works" section.
 *
 * 3. PUBLISH / ACTIVATE THE WORKFLOW AFTER IMPORTING.
 *    - Importing (or updating) leaves the change as a DRAFT. Production calls
 *      hit the last *published* version. If you skip this, new/edited actions
 *      route to nothing and appear to fail silently. Publish, then test.
 *
 * Note: your Trello API key/token live ONLY in the n8n credential, never in
 * this file — there is nothing secret to scrub here beyond the credential ID.
 * ----------------------------------------------------------------------------
 */

import { workflow, node, trigger, switchCase, expr, sticky } from '@n8n/workflow-sdk';

// --- Replace these two with your own Trello credential (see step 1) ---
const TRELLO_CREDENTIAL_ID = 'TRELLO_CREDENTIAL_ID';
const TRELLO_CREDENTIAL_NAME = 'Trello account';

const TRELLO_CREDS = { trelloApi: { id: TRELLO_CREDENTIAL_ID, name: TRELLO_CREDENTIAL_NAME } };

const webhookTrigger = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.1,
  config: {
    name: 'Trello Action Webhook',
    parameters: {
      httpMethod: 'POST',
      path: 'trello-action',
      responseMode: 'responseNode',
      options: {}
    },
    position: [0, 0]
  },
  output: [{
    body: {
      action: 'create_card',
      idList: 'sample_list_id',
      name: 'Sample card',
      description: 'Sample description'
    }
  }]
});

const routeAction = switchCase({
  version: 3.4,
  config: {
    name: 'Route Action',
    parameters: {
      rules: {
        values: [
          { outputKey: 'create_card', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'create_card' }], combinator: 'and' } },
          { outputKey: 'move_card', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'move_card' }], combinator: 'and' } },
          { outputKey: 'update_card', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'update_card' }], combinator: 'and' } },
          { outputKey: 'list_cards', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'list_cards' }], combinator: 'and' } },
          { outputKey: 'summarize_board', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'summarize_board' }], combinator: 'and' } },
          { outputKey: 'add_comment', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'add_comment' }], combinator: 'and' } },
          { outputKey: 'bootstrap', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'bootstrap' }], combinator: 'and' } },
          { outputKey: 'list_labels', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'list_labels' }], combinator: 'and' } },
          { outputKey: 'create_checklist', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'create_checklist' }], combinator: 'and' } },
          { outputKey: 'add_check_item', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'add_check_item' }], combinator: 'and' } },
          { outputKey: 'get_checklist', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'get_checklist' }], combinator: 'and' } },
          { outputKey: 'delete_check_item', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr('{{ $json.body.action }}'), operator: { type: 'string', operation: 'equals' }, rightValue: 'delete_check_item' }], combinator: 'and' } }
        ]
      },
      options: {}
    },
    position: [240, 0]
  }
});

const createCard = node({
  type: 'n8n-nodes-base.trello',
  version: 1,
  config: {
    name: 'Create Card',
    parameters: {
      resource: 'card',
      operation: 'create',
      listId: expr('{{ $json.body.idList }}'),
      name: expr('{{ $json.body.name }}'),
      description: expr('{{ $json.body.description || "" }}'),
      additionalFields: {
        due: expr('{{ $json.body.due || "" }}'),
        idLabels: expr('{{ $json.body.idLabels || "" }}'),
        pos: expr('{{ $json.body.pos || "bottom" }}')
      }
    },
    credentials: TRELLO_CREDS,
    position: [520, -450]
  },
  output: [{ id: 'newcard_id', name: 'Sample card', shortUrl: 'https://trello.com/c/abc123', idList: 'list_id' }]
});

const moveCard = node({
  type: 'n8n-nodes-base.trello',
  version: 1,
  config: {
    name: 'Move Card',
    parameters: {
      resource: 'card',
      operation: 'update',
      id: { __rl: true, mode: 'id', value: expr('{{ $json.body.idCard }}') },
      updateFields: {
        idList: expr('{{ $json.body.idList }}')
      }
    },
    credentials: TRELLO_CREDS,
    position: [520, -300]
  },
  output: [{ id: 'card_id', idList: 'new_list_id', name: 'Card', shortUrl: 'https://trello.com/c/abc123' }]
});

const updateCard = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.4,
  config: {
    name: 'Update Card',
    parameters: {
      method: 'PUT',
      url: expr('https://api.trello.com/1/cards/{{ $json.body.idCard }}'),
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'trelloApi',
      sendQuery: true,
      specifyQuery: 'json',
      jsonQuery: expr('{{ JSON.stringify(Object.fromEntries(Object.entries($json.body.update || {}).filter(function(e) { return e[1] !== undefined && e[1] !== null && e[1] !== ""; }))) }}'),
      options: {}
    },
    credentials: TRELLO_CREDS,
    position: [520, -150]
  },
  output: [{ id: 'card_id', name: 'Updated card', desc: 'New desc', due: '2026-06-15T17:00:00.000Z', shortUrl: 'https://trello.com/c/abc123' }]
});

const listCards = node({
  type: 'n8n-nodes-base.trello',
  version: 1,
  config: {
    name: 'List Cards',
    parameters: {
      resource: 'list',
      operation: 'getCards',
      id: expr('{{ $json.body.idList }}'),
      returnAll: true,
      additionalFields: {
        fields: expr('{{ $json.body.fields || "id,name,desc,due,idList,idLabels,shortUrl,dateLastActivity" }}')
      }
    },
    credentials: TRELLO_CREDS,
    position: [520, 0]
  },
  output: [{ id: 'card_id', name: 'Sample card', shortUrl: 'https://trello.com/c/abc123', due: null, idList: 'list_id' }]
});

const summarizeBoard = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.4,
  config: {
    name: 'Summarize Board',
    parameters: {
      method: 'GET',
      url: expr('https://api.trello.com/1/boards/{{ $json.body.idBoard }}/lists'),
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'trelloApi',
      sendQuery: true,
      specifyQuery: 'keypair',
      queryParameters: {
        parameters: [
          { name: 'cards', value: 'open' },
          { name: 'card_fields', value: 'id,name,due,dateLastActivity,idLabels,shortUrl' },
          { name: 'fields', value: 'id,name' }
        ]
      },
      options: {}
    },
    credentials: TRELLO_CREDS,
    position: [520, 150]
  },
  output: [{ id: 'list_id', name: 'To Do', cards: [{ id: 'card_id', name: 'Sample', due: null, shortUrl: 'https://trello.com/c/abc' }] }]
});

const addComment = node({
  type: 'n8n-nodes-base.trello',
  version: 1,
  config: {
    name: 'Add Comment',
    parameters: {
      resource: 'cardComment',
      operation: 'create',
      cardId: { __rl: true, mode: 'id', value: expr('{{ $json.body.idCard }}') },
      text: expr('{{ $json.body.text }}')
    },
    credentials: TRELLO_CREDS,
    position: [520, 300]
  },
  output: [{ id: 'comment_id', data: { text: 'Sample comment', card: { id: 'card_id', shortLink: 'abc' } } }]
});

const bootstrap = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.4,
  config: {
    name: 'Bootstrap',
    parameters: {
      method: 'GET',
      url: 'https://api.trello.com/1/members/me/boards',
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'trelloApi',
      sendQuery: true,
      specifyQuery: 'keypair',
      queryParameters: {
        parameters: [
          { name: 'fields', value: 'id,name' },
          { name: 'lists', value: 'open' },
          { name: 'list_fields', value: 'id,name' }
        ]
      },
      options: {}
    },
    credentials: TRELLO_CREDS,
    position: [520, 450]
  },
  output: [{ id: 'board_id', name: 'My Board', lists: [{ id: 'list_id', name: 'To Do' }] }]
});

const listLabels = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.4,
  config: {
    name: 'List Labels',
    parameters: {
      method: 'GET',
      url: expr('https://api.trello.com/1/boards/{{ $json.body.idBoard }}/labels'),
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'trelloApi',
      sendQuery: true,
      specifyQuery: 'keypair',
      queryParameters: {
        parameters: [
          { name: 'fields', value: 'id,name,color' },
          { name: 'limit', value: '100' }
        ]
      },
      options: {}
    },
    credentials: TRELLO_CREDS,
    position: [520, 600]
  },
  output: [{ id: 'label_id', name: 'Sample Label', color: 'blue' }]
});

const createChecklist = node({
  type: 'n8n-nodes-base.trello',
  version: 1,
  config: {
    name: 'Create Checklist',
    parameters: {
      resource: 'checklist',
      operation: 'create',
      cardId: { __rl: true, mode: 'id', value: expr('{{ $json.body.idCard }}') },
      name: expr('{{ $json.body.name }}'),
      additionalFields: {
        pos: expr('{{ $json.body.pos || "bottom" }}')
      }
    },
    credentials: TRELLO_CREDS,
    position: [520, 750]
  },
  output: [{ id: 'checklist_id', idCard: 'card_id', name: 'Checklist', pos: 1024 }]
});

const addCheckItem = node({
  type: 'n8n-nodes-base.trello',
  version: 1,
  config: {
    name: 'Add Check Item',
    parameters: {
      resource: 'checklist',
      operation: 'createCheckItem',
      checklistId: expr('{{ $json.body.idChecklist }}'),
      name: expr('{{ $json.body.name }}'),
      additionalFields: {
        checked: expr('{{ $json.body.checked || false }}'),
        pos: expr('{{ $json.body.pos || "bottom" }}')
      }
    },
    credentials: TRELLO_CREDS,
    position: [520, 900]
  },
  output: [{ id: 'item_id', idChecklist: 'checklist_id', name: 'Item', state: 'incomplete', pos: 1024 }]
});

const getChecklist = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.4,
  config: {
    name: 'Get Checklist',
    parameters: {
      method: 'GET',
      url: expr('https://api.trello.com/1/checklists/{{ $json.body.idChecklist }}'),
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'trelloApi',
      sendQuery: true,
      specifyQuery: 'keypair',
      queryParameters: {
        parameters: [
          { name: 'fields', value: 'name,idCard' },
          { name: 'checkItems', value: 'all' },
          { name: 'checkItem_fields', value: 'name,pos,state' }
        ]
      },
      options: {}
    },
    credentials: TRELLO_CREDS,
    position: [520, 1050]
  },
  output: [{ id: 'checklist_id', name: 'Checklist', idCard: 'card_id', checkItems: [{ id: 'item_id', name: 'Item', pos: 1024, state: 'incomplete' }] }]
});

const deleteCheckItem = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.4,
  config: {
    name: 'Delete Check Item',
    parameters: {
      method: 'DELETE',
      url: expr('https://api.trello.com/1/checklists/{{ $json.body.idChecklist }}/checkItems/{{ $json.body.idCheckItem }}'),
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'trelloApi',
      options: {}
    },
    credentials: TRELLO_CREDS,
    position: [520, 1200]
  },
  output: [{ limits: {} }]
});

const respondSuccess = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond Success',
    parameters: {
      respondWith: 'json',
      responseBody: expr('{{ JSON.stringify({ status: "success", data: $json }) }}'),
      options: { responseCode: 200 }
    },
    position: [880, 0]
  }
});

const overview = sticky(
  '## trello-action\n\nOmnibus Trello action handler. POST `{ "action": "...", ...params }`.\n\n**Actions:**\n- `create_card` — `{ idList, name, description?, due?, idLabels?, pos? }`\n- `move_card` — `{ idCard, idList }`\n- `update_card` — `{ idCard, update: { name?, desc?, due?, closed?, idLabels? } }` (set closed: true to archive)\n- `list_cards` — `{ idList, fields? }`\n- `summarize_board` — `{ idBoard }`\n- `add_comment` — `{ idCard, text }`\n- `bootstrap` — `{}` (returns boards with their lists)\n- `list_labels` — `{ idBoard }` (returns labels for a board)\n- `create_checklist` — `{ idCard, name, pos? }` (returns checklist with id)\n- `add_check_item` — `{ idChecklist, name, pos?, checked? }`\n- `get_checklist` — `{ idChecklist }` (returns checklist with all check items + their ids)\n- `delete_check_item` — `{ idChecklist, idCheckItem }`',
  [webhookTrigger, routeAction],
  { color: 4 }
);

export default workflow('trello-action', 'trello-action')
  .add(webhookTrigger)
  .to(routeAction
    .onCase(0, createCard.to(respondSuccess))
    .onCase(1, moveCard.to(respondSuccess))
    .onCase(2, updateCard.to(respondSuccess))
    .onCase(3, listCards.to(respondSuccess))
    .onCase(4, summarizeBoard.to(respondSuccess))
    .onCase(5, addComment.to(respondSuccess))
    .onCase(6, bootstrap.to(respondSuccess))
    .onCase(7, listLabels.to(respondSuccess))
    .onCase(8, createChecklist.to(respondSuccess))
    .onCase(9, addCheckItem.to(respondSuccess))
    .onCase(10, getChecklist.to(respondSuccess))
    .onCase(11, deleteCheckItem.to(respondSuccess))
  )
  .add(overview);
