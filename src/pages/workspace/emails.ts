import type { EmailTemplate, EmailValues } from '@/plugins/email/email';

/** Sample values. Your server puts the real ones in when it sends the email. */
export const VALUES: EmailValues = {
  name: 'Gopi', email: 'gopi@yourdomain.com', order: 'CS-48261', date: '24 Dec 2026', total: '₹2,748', link: 'https://yourdomain.com/account', code: '482 915', minutes: '10', tracking: 'https://yourdomain.com/track/CS-48261', carrier: 'Delhivery',
  invoice: 'INV/26-27/48261', due: '31 Dec 2026', service: 'Dental check-up', person: 'Dr. Nirav Shah', time: 'Friday, 25 Dec, 10:30 am', inviter: 'Meera Iyer', team: 'Your Business Name',
};
export const TEMPLATES: { id: string; name: string; icon: string; template: EmailTemplate }[] = [
  {
    id: 'welcome', name: 'Welcome', icon: 'star',
    template: { subject: 'Welcome, {{name}}', preview: 'Your account is ready.', blocks: [{ type: 'heading', text: 'Welcome, {{name}}' }, { type: 'text', text: 'Your account is ready. Sign in to finish your profile and look around.' }, { type: 'button', text: 'Open my account', url: '{{link}}' }, { type: 'note', text: 'Questions? Just answer this email.' }] },
  },
  {
    id: 'verify', name: 'Sign-in code', icon: 'shield-check',
    template: { subject: 'Your code is {{code}}', preview: 'It works for {{minutes}} minutes.', blocks: [{ type: 'heading', text: 'Your sign-in code' }, { type: 'text', text: 'Enter this code to sign in. It works for {{minutes}} minutes.' }, { type: 'code', text: '{{code}}' }, { type: 'note', text: 'Did you not ask for this? Then ignore this email. Never give the code to anyone, also not to us.' }] },
  },
  {
    id: 'reset', name: 'New password', icon: 'lock',
    template: { subject: 'Choose a new password', preview: 'The link works for {{minutes}} minutes.', blocks: [{ type: 'heading', text: 'Choose a new password' }, { type: 'text', text: 'Someone asked for a new password for {{email}}. The link works for {{minutes}} minutes.' }, { type: 'button', text: 'Choose a new password', url: '{{link}}' }, { type: 'note', text: 'Was it not you? Then ignore this email. Your password stays the same.' }] },
  },
  {
    id: 'order', name: 'Order confirmation', icon: 'shopping-bag',
    template: {
      subject: 'Your order {{order}}', preview: 'Thank you. We are packing it now.',
      blocks: [
        { type: 'heading', text: 'Thank you for your order' }, { type: 'text', text: 'Hello {{name}}, we have your order {{order}} from {{date}} and are packing it now.' },
        { type: 'items', items: [{ name: 'Wireless earbuds Pro X', note: 'Black, 1 piece', amount: '₹2,499' }, { name: 'Filter coffee powder, 500 g', note: '1 piece', amount: '₹399' }], totals: [['Coupon', '- ₹150'], ['Delivery', 'Free'], ['Total', '{{total}}']] },
        { type: 'button', text: 'See my order', url: '{{link}}' },
      ],
    },
  },
  {
    id: 'shipped', name: 'Order is on its way', icon: 'truck',
    template: { subject: 'Your order {{order}} is on its way', preview: '{{carrier}} has your parcel.', blocks: [{ type: 'heading', text: 'Your parcel is on its way' }, { type: 'text', text: 'Hello {{name}}, we gave your order to {{carrier}} today.' }, { type: 'rows', rows: [['Order', '{{order}}'], ['Carrier', '{{carrier}}'], ['Expected', '{{due}}']] }, { type: 'button', text: 'Track my parcel', url: '{{tracking}}' }] },
  },
  {
    id: 'invoice', name: 'Invoice', icon: 'receipt',
    template: { subject: 'Invoice {{invoice}}', preview: '{{total}}, please pay by {{due}}.', blocks: [{ type: 'heading', text: 'Your invoice' }, { type: 'text', text: 'Hello {{name}}, here is your invoice. Please pay it by {{due}}.' }, { type: 'rows', rows: [['Invoice', '{{invoice}}'], ['Date', '{{date}}'], ['Pay by', '{{due}}'], ['Amount', '{{total}}']] }, { type: 'button', text: 'Pay {{total}}', url: '{{link}}' }, { type: 'note', text: 'Have you paid already? Then you can ignore this email.' }] },
  },
  {
    id: 'reminder', name: 'Appointment reminder', icon: 'calendar-clock',
    template: { subject: 'Your appointment: {{time}}', preview: '{{service}} with {{person}}.', blocks: [{ type: 'heading', text: 'See you soon, {{name}}' }, { type: 'rows', rows: [['What', '{{service}}'], ['With', '{{person}}'], ['When', '{{time}}']] }, { type: 'text', text: 'Please come 10 minutes early. If you cannot come, change your appointment in time.' }, { type: 'button', text: 'Change my appointment', url: '{{link}}' }] },
  },
  {
    id: 'invite', name: 'Team invitation', icon: 'user-plus',
    template: { subject: '{{inviter}} invites you to {{team}}', preview: 'Join the team in one step.', blocks: [{ type: 'heading', text: 'Join {{team}}' }, { type: 'text', text: '{{inviter}} invites you to work together in {{team}}.' }, { type: 'button', text: 'Accept the invitation', url: '{{link}}' }, { type: 'line' }, { type: 'note', text: 'Do you not know {{inviter}}? Then ignore this email.' }] },
  },
];
