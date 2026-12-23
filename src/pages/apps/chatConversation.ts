/** Conversation shape, search and export of the full-page chat. */
import { currentUser } from '@/services/session';
import { toCsv } from '@/plugins/datatable/exporters';

export interface Msg {
  id: string;
  from: string;
  text: string;
  at: Date;
  file?: string;
  /** Object URL of an attached picture. */
  image?: string;
  /** A line in the middle of the conversation, such as a finished call. */
  system?: boolean;
}
export interface Conv {
  id: string;
  name: string;
  group?: string[];
  online: boolean;
  unread: number;
  /** No pop-up for new messages; they are still counted. */
  muted?: boolean;
  messages: Msg[];
}
export type ChatFormat = 'json' | 'txt' | 'csv';

export const ME = currentUser.name;

/** Ids of the messages whose text or file name contains the words, oldest first. */
export function findMessages(messages: Msg[], query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return messages.filter((m) => !m.system && `${m.text}\n${m.file ?? ''}`.toLowerCase().includes(q)).map((m) => m.id);
}

const when = (d: Date) => d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const body = (m: Msg) => [m.text, m.file && `[File: ${m.file}]`].filter(Boolean).join(' ');

/** The whole conversation as text in one format. Attached files are listed by name, not included. */
export function exportConversation(conv: Conv, format: ChatFormat, now = new Date()): { name: string; content: string; type: string } {
  const slug = conv.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'conversation';
  const name = `chat-${slug}.${format}`;
  if (format === 'csv')
    return {
      name,
      type: 'text/csv;charset=utf-8',
      content: toCsv(conv.messages, [
        { header: 'Date', value: (m) => m.at },
        { header: 'From', value: (m) => (m.system ? 'System' : m.from) },
        { header: 'Message', value: (m) => m.text },
        { header: 'File', value: (m) => m.file },
      ]),
    };
  if (format === 'json')
    return {
      name,
      type: 'application/json',
      content: JSON.stringify(
        {
          conversation: conv.name,
          type: conv.group ? 'group' : 'direct',
          participants: conv.group ?? [ME, conv.name],
          exported_by: { name: currentUser.name, email: currentUser.email },
          exported_at: now.toISOString(),
          messages: conv.messages.map((m) => ({ id: m.id, at: m.at.toISOString(), from: m.system ? null : m.from, type: m.system ? 'system' : m.file ? 'file' : 'text', text: m.text, file: m.file ?? null })),
        },
        null,
        2,
      ),
    };
  const lines = conv.messages.map((m) => (m.system ? `[${when(m.at)}] ${m.text}` : `[${when(m.at)}] ${m.from}: ${body(m)}`));
  return {
    name,
    type: 'text/plain;charset=utf-8',
    content: [`Conversation: ${conv.name}`, `Exported by ${currentUser.name} <${currentUser.email}> on ${when(now)}`, `Messages: ${conv.messages.length}`, '', ...lines, ''].join('\r\n'),
  };
}
