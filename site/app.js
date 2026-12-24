import { bookingMessage, createTools, SYSTEM } from './salon.js';

const FREE_MODEL = 'nvidia/nemotron-3.5-lightning:free';
const send = window.fetch.bind(window);
window.fetch = (input, init) => {
  if (String(input) !== 'https://openrouter.ai/api/v1/chat/completions') {
    return send(input, init);
  }
  return send(input, { ...init, body: JSON.stringify({ ...JSON.parse(init.body), model: FREE_MODEL }) });
};

const chat = document.querySelector('aiconnect-chat');
const panel = document.querySelector('#draft');
const text = document.querySelector('#draft-text');

chat.setAttribute('system', SYSTEM);
chat.tools = createTools((draft) => {
  text.textContent = bookingMessage(draft);
  panel.hidden = false;
});

document.querySelector('#copy').addEventListener('click', () => navigator.clipboard.writeText(text.textContent));
