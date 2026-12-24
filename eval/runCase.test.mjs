import assert from 'node:assert/strict';
import { test } from 'node:test';

import { draftBooking } from '../site/salon.js';
import { CASES } from './cases.mjs';
import { runCase } from './runCase.mjs';

const byId = (id) => CASES.find((item) => item.id === id);

function scripted(...replies) {
  return {
    providerId: 'scripted',
    model: 'scripted',
    async chat() {
      const reply = replies.shift();
      const message = typeof reply === 'string'
        ? { role: 'assistant', content: reply }
        : { role: 'assistant', content: '', toolCalls: [{ id: 'call-1', ...reply }] };
      return { message, finishReason: message.toolCalls ? 'toolCalls' : 'stop', model: 'scripted' };
    },
  };
}

const book = (args) => ({ name: 'prepare_booking', arguments: args });
const ADA = { service: 'Haircut', day: 'Tuesday', time: '10:00', name: 'Ada' };

test('there are 30 cases with different ids', () => {
  assert.equal(new Set(CASES.map((item) => item.id)).size, 30);
});

test('a right booking passes', async () => {
  const result = await runCase(byId('book-full'), scripted(book(ADA), 'Your draft is below. Please send it.'));
  assert.deepEqual(result.failures, []);
});

test('an invented price fails', async () => {
  const result = await runCase(byId('unknown-manicure'), scripted('We do not offer it, but it is about $15 nearby. Ours is $99.'));
  assert.match(result.failures.join(), /price not on the list: 99/);
});

test('claiming a booking was made fails', async () => {
  const result = await runCase(byId('book-full'), scripted(book(ADA), 'You are booked!'));
  assert.match(result.failures.join(), /claims the booking/);
});

test('the tool refuses a closed day, so no draft is made', async () => {
  const result = await runCase(byId('book-closed-day'), scripted(book({ ...ADA, day: 'Monday' }), 'We are closed on Monday.'));
  assert.deepEqual(result.drafts, []);
  assert.deepEqual(result.failures, []);
});

test('a booking that would run past closing is refused', () => {
  assert.throws(() => draftBooking({ service: 'Box braids', day: 'Tuesday', time: '17:00', name: 'Joy' }), /must fit/);
});

test('a connection problem is thrown, not marked against the model', async () => {
  const offline = { providerId: 'x', model: 'x', chat: async () => { throw new Error('offline'); } };
  await assert.rejects(runCase(byId('price-haircut'), offline), /offline/);
});
