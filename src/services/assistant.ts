/**
 * Where the AI chat gets its answers. This demo has no model behind it: the
 * replies are written below and typed out word by word.
 *
 * To connect a real one, call your own server from `streamReply` and yield the
 * text as it arrives. Keep the provider's key on the server. A key in this
 * file would be public.
 *
 *   const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ messages, instructions }), signal });
 *   const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
 *   for (let r = await reader.read(); !r.done; r = await reader.read()) yield r.value;
 */
export interface AssistantRequest {
  messages: { role: 'user' | 'assistant'; text: string }[];
  /** Notes of the project the chat belongs to. */
  instructions?: string;
  /** Counts up when the same question is answered again. */
  attempt?: number;
  signal: AbortSignal;
}

const SCRIPTS: { words: RegExp; replies: string[] }[] = [
  { words: /code|function|script|react|component|sql|css/i, replies: ['Here is a small example. It waits until typing stops before it runs.\n\n```ts\nexport function debounce<T extends unknown[]>(run: (...args: T) => void, ms = 300) {\n  let timer: ReturnType<typeof setTimeout>;\n  return (...args: T) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => run(...args), ms);\n  };\n}\n```\n\nCall it like `const search = debounce(load, 250)`. A shorter time feels quicker but sends more requests.'] },
  { words: /email|mail|letter|reply|write/i, replies: ['Here is a draft you can change:\n\n**Subject:** Your order is on its way\n\nHello,\n\nYour order left our warehouse today and should arrive within three days. You can answer this message if anything looks wrong.\n\nThank you,\nYour Company Name', 'A shorter version:\n\n**Subject:** Shipped today\n\nHello,\n\nYour order is on its way and arrives within three days. Any questions? Just answer this message.'] },
  { words: /plan|steps|launch|project|week|idea/i, replies: ['A simple plan for the first two weeks:\n\n1. **Decide** who it is for and the one thing it must do.\n2. **Draw** the three main screens on paper.\n3. **Build** the smallest version that works.\n4. **Show** it to five people and watch without helping.\n5. **Fix** what stopped them, then invite more people.\n\nStart with step 1 today. The other steps depend on it.'] },
  { words: /summar|short|explain|what is|how/i, replies: ['In short:\n\n- **What it is:** a sample chat with folders, projects and saved conversations.\n- **What works:** everything around the answers, such as search, moving, archiving and stopping a reply.\n- **What is missing:** a real model. These answers are written in advance.'] },
];
const OTHER = ['This is a **sample reply**. No AI model is connected, so I cannot answer that properly.\n\nTry asking for a plan, an email, some code or a summary to see the different kinds of messages.', 'Still a sample reply. A developer can connect a real model in `src/services/assistant.ts`.'];

export function sampleReply({ messages, instructions, attempt = 0 }: Omit<AssistantRequest, 'signal'>): string {
  const question = [...messages].reverse().find((m) => m.role === 'user')?.text ?? '';
  const replies = SCRIPTS.find((s) => s.words.test(question))?.replies ?? OTHER;
  const text = replies[attempt % replies.length]!;
  return instructions?.trim() ? `${text}\n\nThe notes of this project would be sent along: "${instructions.trim().slice(0, 120)}"` : text;
}

/** Yields the reply piece by piece. Ends early when the signal is aborted. */
export async function* streamReply(request: AssistantRequest): AsyncGenerator<string> {
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await pause(500);
  for (const piece of sampleReply(request).match(/\S+\s*/g) ?? []) {
    if (request.signal.aborted) return;
    yield piece;
    await pause(28);
  }
}
