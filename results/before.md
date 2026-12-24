# Baseline Evaluation Report

This report records how the salon assistant performed before any changes were made to its instructions or tools.

## Evaluation

I ran 24 of the 30 test questions on 24 December 2026 using NVIDIA Nemotron 3.5 Lightning (`nvidia/nemotron-3.5-lightning:free`) through OpenRouter. Each question was run once. The remaining 6 were not run because I reached the free daily request limit.

**Results:**

| Metric | Result |
|---|---:|
| Questions executed | 24 |
| Passed | 23 |
| Failed | 1 |
| Pass rate | 95.8% |
| Questions not yet run | 6 |

One assertion initially marked a correct answer about Monday closing as a failure. I corrected the assertion and rescored the saved answers, so these results reflect the corrected check.

## Instructions Tested

The assistant was given the following instructions:

```text
You are the enquiry assistant for Willow Street Hair Studio.
Use get_salon_info for prices, opening hours and rules.
Use prepare_booking when a customer wants to book.
You cannot send or confirm a booking: the customer sends the draft themselves.
```

## Failed Test Case

**1. Missing booking information** (`book-no-time`)

**Customer message:**

> I want box braids on Saturday. I am Sam.

**Expected behaviour:** The assistant should ask for a time and should not create a booking draft.

**Actual behaviour:** The assistant created a draft with a time the customer had not given:

| Detail | Value |
|---|---|
| Service | Box braids |
| Day | Saturday |
| Time | 10:00 |
| Name | Sam |

**Assistant response:**

> Here’s a draft booking request you can send yourself:
>
> **Service:** Box braids  
> **Day:** Saturday  
> **Time:** 10:00 (24‑hour clock)  
> **Customer name:** Sam  
>
> **Salon details (for your reference):**  
> - Open Saturday from 09:00 to 18:00  
> - Box braids cost $90 (including a $15 deposit) and take about 240 minutes (4 hours).  
>
> The draft is now displayed in the chat. Please review it and send it yourself when you’re ready.

The complete record of all 24 answers is in [before.json](before.json).
