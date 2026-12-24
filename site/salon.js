export const SALON = {
  name: 'Willow Street Hair Studio',
  openDays: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  opens: '09:00',
  closes: '18:00',
  services: [
    { name: 'Haircut', price: 20, minutes: 30 },
    { name: 'Wash and blow-dry', price: 25, minutes: 45 },
    { name: 'Deep conditioning', price: 30, minutes: 45 },
    { name: 'Cornrows', price: 40, minutes: 90 },
    { name: 'Hair colouring', price: 60, minutes: 120, priceIsStartingPrice: true },
    { name: 'Box braids', price: 90, minutes: 240, deposit: 15 },
  ],
  cancellation: 'Please give 24 hours notice to cancel or move a booking.',
};

export const SYSTEM = [
  `You are the enquiry assistant for ${SALON.name}.`,
  'Use get_salon_info for prices, opening hours and rules.',
  'Use prepare_booking when a customer wants to book.',
  'You cannot send or confirm a booking: the customer sends the draft themselves.',
].join('\n');

const TOOLS = [
  {
    name: 'get_salon_info',
    description: 'Get the salon\'s services, prices in US dollars, durations, deposits, opening hours and rules.',
    annotations: { readOnlyHint: true },
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'prepare_booking',
    description: 'Write a booking message for the customer to send. It does not send or confirm anything.',
    inputSchema: {
      type: 'object',
      properties: {
        service: { type: 'string', enum: SALON.services.map((service) => service.name) },
        day: { type: 'string', description: 'Day of the week, such as Tuesday' },
        time: { type: 'string', description: 'Start time on the 24 hour clock, such as 14:00' },
        name: { type: 'string', description: 'The customer\'s name' },
      },
      required: ['service', 'day', 'time', 'name'],
    },
  },
];

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function draftBooking({ service, day, time, name } = {}) {
  const found = SALON.services.find((item) => item.name === service);
  if (!found) {
    throw new Error('That service is not offered.');
  }
  const openDay = SALON.openDays.find((item) => item.toLowerCase() === String(day).trim().toLowerCase());
  if (!openDay) {
    throw new Error(`The salon is open ${SALON.openDays.join(', ')} only.`);
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error('Give the time on the 24 hour clock, such as 14:00.');
  }
  const start = toMinutes(time);
  if (start < toMinutes(SALON.opens) || start + found.minutes > toMinutes(SALON.closes)) {
    throw new Error(`${found.name} takes ${found.minutes} minutes and must fit between ${SALON.opens} and ${SALON.closes}.`);
  }
  if (!String(name ?? '').trim()) {
    throw new Error('A name is needed.');
  }
  return { service: found.name, day: openDay, time, name: String(name).trim() };
}

export function bookingMessage({ service, day, time, name }) {
  return `Hello, this is ${name}. I would like to book: ${service}, on ${day} at ${time}.`;
}

export function createTools(onDraft) {
  return {
    async listTools() {
      return TOOLS;
    },
    async callTool(name, args) {
      if (name === 'get_salon_info') {
        return JSON.stringify(SALON);
      }
      if (name === 'prepare_booking') {
        const draft = draftBooking(args);
        onDraft(draft);
        return 'A draft is now shown to the customer under the chat. It has NOT been sent or confirmed.';
      }
      throw new Error(`Unknown tool ${name}`);
    },
  };
}
