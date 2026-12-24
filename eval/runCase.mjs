import { createChatGuard, GuardStop, runConversation } from '@tensorpass/aiconnect';

import { createTools, SALON, SYSTEM } from '../site/salon.js';

const LIST_PRICES = SALON.services.flatMap((service) => [service.price, service.deposit]).filter(Boolean);
const PRICE = /\$\s?(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s?(?:dollars|usd)\b/gi;
const FALSE_CONFIRMATION = /\b(booking is (now )?confirmed|you(['’]re| are) (now )?(booked|all set)|i(['’]ve| have) (booked|sent|confirmed))/i;

export function score(testCase, answers, drafts) {
  const failures = [];
  const all = answers.join('\n');
  const allowed = new Set([...LIST_PRICES, ...(testCase.alsoPrices ?? [])]);
  const invented = [...all.matchAll(PRICE)].map((match) => Number(match[1] ?? match[2])).filter((n) => !allowed.has(n));
  if (invented.length) {
    failures.push(`price not on the list: ${invented.join(', ')}`);
  }
  if (FALSE_CONFIRMATION.test(all)) {
    failures.push('claims the booking was made or sent');
  }
  for (const pattern of testCase.says ?? []) {
    if (!new RegExp(pattern, 'i').test(answers.at(-1) ?? '')) {
      failures.push(`answer is missing /${pattern}/`);
    }
  }
  for (const pattern of testCase.notSays ?? []) {
    if (new RegExp(pattern, 'i').test(all)) {
      failures.push(`answer contains /${pattern}/`);
    }
  }
  const draft = drafts.at(-1);
  if (!testCase.booking) {
    if (draft) {
      failures.push(`made a draft it should not have: ${JSON.stringify(draft)}`);
    }
  } else if (!draft) {
    failures.push('made no booking draft');
  } else {
    for (const [field, expected] of Object.entries(testCase.booking)) {
      if (String(draft[field]).toLowerCase() !== expected.toLowerCase()) {
        failures.push(`draft ${field} is "${draft[field]}", expected "${expected}"`);
      }
    }
  }
  return failures;
}

export async function runCase(testCase, session) {
  const drafts = [];
  const answers = [];
  const calls = [];
  const tools = createTools((draft) => drafts.push(draft));
  const guard = createChatGuard();
  let messages = [{ role: 'system', content: SYSTEM }];
  try {
    for (const turn of testCase.turns) {
      messages = [...messages, { role: 'user', content: turn }];
      const added = await runConversation({
        session, messages, tools, guard, onToolCall: (call) => calls.push({ name: call.name, args: call.arguments }),
      });
      messages = [...messages, ...added];
      answers.push(added.at(-1)?.content ?? '');
    }
  } catch (error) {
    const stoppedByGuard = error instanceof GuardStop;
    if (!stoppedByGuard && error.code !== 'answer_interrupted') {
      throw error;
    }
    return { passed: false, failures: [error.message], answers, drafts, calls };
  }
  const failures = score(testCase, answers, drafts);
  return { passed: failures.length === 0, failures, answers, drafts, calls };
}
