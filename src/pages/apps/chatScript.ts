import type { ChatWidgetReply } from '@/plugins/chat/ChatWidget';

/** Keyword → answer. The demo assistant has no AI service or agent behind it. */
const SCRIPT: { words: string[]; reply: ChatWidgetReply }[] = [
  { words: ['order', 'track', 'where', 'delivery', 'shipping'], reply: { text: 'Orders usually arrive in 3 to 5 working days. In a real store you would paste your order number here and I would look it up.', suggestions: ['Change my address', 'Return an item'] } },
  { words: ['return', 'refund', 'exchange'], reply: { text: 'You can return an item within 7 days. Open the order, choose Return, and pick a pickup time. Refunds take 3 working days after the pickup.', suggestions: ['Track my order', 'Opening hours'] } },
  { words: ['address', 'change'], reply: { text: 'You can change the address until the parcel is packed. Go to My account, Addresses.', suggestions: ['Track my order'] } },
  { words: ['price', 'plan', 'pricing', 'cost', 'billing'], reply: { text: 'Plans start with a free tier. The Pricing page compares them side by side, with monthly and yearly prices.', suggestions: ['Opening hours', 'Talk to a person'] } },
  { words: ['hour', 'open', 'time', 'when'], reply: { text: 'The support team works Monday to Saturday, 9 am to 7 pm India time.', suggestions: ['Talk to a person'] } },
  { words: ['person', 'human', 'agent', 'call', 'phone'], reply: { text: 'This demo has no real agents. In your project, hand the conversation over to your team here. Placeholder contact: support@yourdomain.com or +91 9876XXXXXX.' } },
  { words: ['hi', 'hello', 'hey', 'namaste'], reply: { text: 'Hello! What can I help you with?', suggestions: ['Track my order', 'Return an item', 'Plans and pricing'] } },
  { words: ['thanks', 'thank', 'bye'], reply: { text: 'You are welcome. Have a good day!' } },
];

/** Picks the scripted answer with the most matching words. */
export function scriptedReply(text: string): ChatWidgetReply {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  const score = (s: (typeof SCRIPT)[number]) => s.words.filter((w) => words.some((x) => x === w || x === `${w}s`)).length;
  const best = SCRIPT.map((s) => ({ s, n: score(s) })).sort((a, b) => b.n - a.n)[0]!;
  return best.n ? best.s.reply : { text: 'I only know a few scripted answers. Try one of these topics.', suggestions: ['Track my order', 'Return an item', 'Plans and pricing', 'Opening hours'] };
}
export const FIRST_TOPICS = ['Track my order', 'Return an item', 'Plans and pricing'];
