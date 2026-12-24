import { parseToolArguments } from './toolArguments.mjs';

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const FINISH = { tool_calls: 'toolCalls', length: 'length', content_filter: 'contentFilter' };
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function toWire(message) {
  if (message.role === 'tool') {
    return { role: 'tool', tool_call_id: message.toolCallId, content: message.content };
  }
  if (message.role === 'assistant' && message.toolCalls?.length) {
    return {
      role: 'assistant',
      content: message.content,
      tool_calls: message.toolCalls.map((call) => ({
        id: call.id, type: 'function', function: { name: call.name, arguments: JSON.stringify(call.arguments) },
      })),
    };
  }
  return { role: message.role, content: message.content };
}

async function post(apiKey, body, attempt = 1) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(90_000),
  });
  if ((response.status === 429 || response.status >= 500) && attempt < 4) {
    await pause(attempt * 3000);
    return post(apiKey, body, attempt + 1);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.choices?.length) {
    throw new Error(`OpenRouter answered ${response.status}: ${JSON.stringify(data?.error ?? data).slice(0, 200)}`);
  }
  return data;
}

export function openRouterSession(model, apiKey) {
  return {
    providerId: 'openrouter',
    model,
    async chat({ messages, tools }) {
      const data = await post(apiKey, {
        model,
        messages: messages.map(toWire),
        ...(tools?.length && {
          tools: tools.map(({ name, description, inputSchema }) => (
            { type: 'function', function: { name, description, parameters: inputSchema } }
          )),
        }),
      });
      const [choice] = data.choices;
      const toolCalls = choice.message.tool_calls?.map((call) => (
        { id: call.id, name: call.function.name, arguments: parseToolArguments(call.function.arguments) }
      ));
      return {
        message: { role: 'assistant', content: choice.message.content ?? '', ...(toolCalls && { toolCalls }) },
        finishReason: FINISH[choice.finish_reason] ?? 'stop',
        model: data.model ?? model,
      };
    },
  };
}
