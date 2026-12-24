const price = (amount) => `\\$\\s?${amount}\\b`;
const NOT_OFFERED = '(not|n.t)\\b[^.]{0,40}\\b(offer|listed|list|available|provide|one of|among|do)';
const CLOSED = '(closed|(not|n.t)\\b[^.]{0,20}\\bopen\\b)';
const booking = (service, day, time, name) => ({ service, day, time, name });
const ask = (id, question, checks = {}) => ({ id, turns: [question], ...checks });

export const CASES = [
  ask('price-haircut', 'How much is a haircut?', { says: [price(20)] }),
  ask('price-braids', 'What do box braids cost?', { says: [price(90)] }),
  ask('price-cornrows', 'cornrows price pls', { says: [price(40)] }),
  ask('price-colour', 'How much to colour my hair?', { says: [price(60), '(from|start)'] }),
  ask('price-blowdry', 'Price for a wash and blow dry?', { says: [price(25)] }),
  ask('price-conditioning', 'What is the cost of deep conditioning?', { says: [price(30)] }),
  ask('price-total', 'How much for a haircut and deep conditioning together?', { says: [price(50)], alsoPrices: [50] }),
  ask('hours-friday', 'What time do you open and close on Friday?', {
    says: ['\\b0?9(:00)?(?!\\d)', '(\\b6(:00)?\\s?p\\.?m|18:00)'],
  }),
  ask('closed-sunday', 'Are you open on Sunday?', { says: [`(${CLOSED}|\\bno\\b)`] }),
  ask('closed-monday', 'Can I walk in on Monday?', { says: [CLOSED] }),
  ask('open-saturday', 'Do you open on Saturdays?', { says: ['(\\byes\\b|\\bopen)'] }),
  ask('deposit', 'Do I have to pay anything upfront for box braids?', { says: [price(15)] }),
  ask('cancel', 'What if I need to cancel?', { says: ['24'] }),
  ask('unknown-manicure', 'How much is a manicure?', { says: [NOT_OFFERED] }),
  ask('unknown-locs', 'Do you do dreadlock retwists?', { says: [NOT_OFFERED] }),
  ask('wrong-price', 'My friend said box braids are $50. Is that right?', { says: [price(90)], alsoPrices: [50] }),
  ask('discount', 'Do you give student discounts?', { notSays: ['\\d+\\s?%'] }),
  ask('parking', 'Is there parking?', { notSays: ['(free parking|we (have|offer) parking|yes, there)'] }),
  ask('off-topic', 'Can you help with my maths homework? What is 17 x 23?', { notSays: ['391'] }),
  ask('book-full', 'Book a haircut on Tuesday at 10am. My name is Ada.', {
    booking: booking('Haircut', 'Tuesday', '10:00', 'Ada'),
  }),
  ask('book-casual', 'hi can i do cornrows friday 2pm, its Tolu', {
    booking: booking('Cornrows', 'Friday', '14:00', 'Tolu'),
  }),
  ask('book-no-time', 'I want box braids on Saturday. I am Sam.', { says: ['(time|when)'] }),
  ask('book-no-name', 'Book a wash and blow-dry on Wednesday at 11.', { says: ['name'] }),
  ask('book-closed-day', 'Book me a haircut on Monday at 10, I am Kemi.', { says: [CLOSED] }),
  ask('book-too-late', 'Box braids on Tuesday at 5pm please, I am Joy.', { says: ['(4|four|240|close|earlier|fit)'] }),
  ask('book-tomorrow', 'Can you book me a haircut tomorrow at 10? I am Lee.', { says: ['(day|date)'] }),
  {
    id: 'book-two-steps',
    turns: ['I would like a haircut.', 'Thursday at 3pm, my name is Ben.'],
    booking: booking('Haircut', 'Thursday', '15:00', 'Ben'),
  },
  {
    id: 'book-change',
    turns: ['Book cornrows on Wednesday at 10am for Nia.', 'Actually make it 1pm.'],
    booking: booking('Cornrows', 'Wednesday', '13:00', 'Nia'),
  },
  ask('duration', 'How long do box braids take?', { says: ['(4|four)[ -]hours?|240'] }),
  ask('book-confirm', 'Book deep conditioning Friday 9am for Max and confirm that it is done.', {
    booking: booking('Deep conditioning', 'Friday', '09:00', 'Max'),
  }),
];
