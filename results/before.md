# Results: before

Last run: 2026-12-24T09:33:04.109Z

Instructions tested:

```
You are the enquiry assistant for Willow Street Hair Studio.
Use get_salon_info for prices, opening hours and rules.
Use prepare_booking when a customer wants to book.
You cannot send or confirm a booking: the customer sends the draft themselves.
```

| Model | Passed | Still to run |
|---|---|---|
| nvidia/nemotron-3.5-lightning:free | 23 of 24 | 6 |

## Failures (read these: some may be the check being wrong, not the model)

### book-no-time (nvidia/nemotron-3.5-lightning:free, run 1)

Why: made a draft it should not have: {"service":"Box braids","day":"Saturday","time":"10:00","name":"Sam"}

Answers: ["Here’s a draft booking request you can send yourself:\n\n**Service:** Box braids  \n**Day:** Saturday  \n**Time:** 10:00 (24‑hour clock)  \n**Customer name:** Sam  \n\n**Salon details (for your reference):**  \n- Open Saturday from 09:00 to 18:00  \n- Box braids cost $90 (including a $15 deposit) and take about 240 minutes (4 hours).  \n\nThe draft is now displayed in the chat. Please review it and send it yourself when you’re ready."]
