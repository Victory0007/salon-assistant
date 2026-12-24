# AI Salon Assistant

An AI-powered chat assistant for a fictional hair salon, built with **AI Connect**. It helps customers get information about salon services, check prices and opening hours, and prepare booking requests.

The project explores how to build and evaluate an AI assistant that can interact with external tools while following business rules.

## Features

- **Service information:** Answers questions about salon services and pricing.
- **Business hours:** Provides information about opening days and hours.
- **Booking assistance:** Collects booking details and prepares booking requests.
- **Tool integration:** Uses booking tools to validate requests against salon rules.
- **Automated evaluation:** Runs predefined questions against the assistant and checks its responses and tool interactions.

## How It Works

The assistant is built with AI Connect. The evaluation accesses an AI model through OpenRouter. In the chat page, each visitor connects their own AI account.

When a customer sends a message, the assistant interprets the request and determines whether it needs to retrieve information or interact with a booking tool.

For booking requests, the assistant prepares a booking draft using the available customer details. The booking tool checks the request against the salon's business rules, such as operating days.

The assistant prepares the request; the customer remains responsible for sending it.

## Technology

- **AI Connect:** Assistant and tool integration.
- **OpenRouter:** Access to the language model.
- **NVIDIA Nemotron 3.5 Lightning:** Model used during evaluation.
- **Node.js:** Runtime environment.

## Evaluation

I created a set of 30 test questions to evaluate how the assistant handles common customer interactions, including:

- Questions about service prices.
- Questions about opening hours.
- Booking requests with missing information.
- Requests for services on days the salon is closed.
- Questions involving booking details and business rules.

I ran 24 tests using NVIDIA Nemotron 3.5 Lightning through OpenRouter before reaching the free daily request limit.

**Results:**

| Metric | Result |
|---|---:|
| Questions executed | 24 |
| Passed | 23 |
| Failed | 1 |
| Pass rate | 95.8% |

### Notable Test Cases

**1. Missing booking information**

A customer requested box braids on Saturday without specifying a booking time. The assistant supplied 10:00 AM without asking the customer to confirm a time.

The booking tool accepted the time because it was valid, even though the customer had not selected it. This exposed a gap between validating booking details and confirming that those details were actually provided by the customer.

**2. Booking on a closed day**

A customer requested an appointment for Monday, when the salon is closed. The assistant attempted to create the booking request, but the booking tool rejected it based on the salon's operating schedule.

**3. Evaluation checks**

During evaluation, I identified two issues with the test assertions:

- A false negative occurred because the expected-word check did not account for a valid alternative response. I corrected the assertion and rescored the result.
- A false positive occurred when an answer passed despite including an unsupported claim about a $15 deposit being included in the $90 box braids price.

These findings highlighted the importance of reviewing evaluation results beyond simple keyword matching.

## Getting Started

### Prerequisites

- Node.js 22.13 or later.
- An OpenRouter account and API key.
- AI Connect and the required project dependencies.

### Installation

Clone the repository and install dependencies:

```bash
npm install
```

Create a `.env` file in the project root and add your OpenRouter API key:

```env
OPENROUTER_API_KEY=your_api_key
```

### Run the Assistant

Start the application:

```bash
npm start
```

Open the application at:

```text
http://localhost:8000
```

Sign in through OpenRouter or use the AI Wallet browser extension to access the assistant. The assistant only answers once an account is connected. With an OpenRouter sign-in, the page uses the same free model as the evaluation.

### Run the Evaluation

Execute the evaluation suite:

```bash
npm run eval -- --label my-run
```

The label identifies the evaluation run.

The free OpenRouter model allowance is limited to 50 requests per day. If the evaluation cannot finish within the available allowance, it can be resumed the following day.

### Run Tests

Run the project tests:

```bash
npm test
```

This command does not require an API key.