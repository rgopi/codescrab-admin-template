import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Alert } from '@/components/feedback/Feedback';
import { Field } from './Field';
import { Input, Textarea } from './Input';
import { rules, useForm } from './validation';

export interface Enquiry { name: string; email: string; phone: string; message: string }
export interface EnquiryFormProps {
  /** Text already written in the message field. */
  message?: string;
  submitLabel?: string;
  /** Send it to your server. Throw an error to show that it failed; the text stays in the form. */
  onSend: (enquiry: Enquiry) => Promise<void> | void;
  /** Shown after sending. */
  success?: string;
}

/** Name, email, mobile number and message with checks, a busy state and a result. */
export function EnquiryForm({ message = '', submitLabel = 'Send enquiry', onSend, success = 'Thank you. Your enquiry was saved in this browser. This demo does not send it to anyone.' }: EnquiryFormProps) {
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'failed'>('idle');
  const form = useForm({ name: '', email: '', phone: '', message }, { name: [rules.required('Enter your name.')], email: [rules.required('Enter your email address.'), rules.email()], phone: [rules.required('Enter your mobile number.'), rules.phoneIN()], message: [rules.required('Write a short message.')] });
  if (state === 'sent') return <div className="grid gap-3"><Alert tone="success">{success}</Alert><Button variant="outline" onClick={() => { form.reset(); setState('idle'); }}>Write another</Button></div>;
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={form.handleSubmit(async (v) => {
        setState('busy');
        try {
          await onSend({ name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), message: v.message.trim() });
          setState('sent');
        } catch {
          setState('failed');
        }
      })}
    >
      {state === 'failed' && <Alert tone="danger">Your enquiry could not be sent. Please try again.</Alert>}
      <Field label="Name" required error={form.error('name')}><Input {...form.bind('name')} autoComplete="name" /></Field>
      <Field label="Email" required error={form.error('email')}><Input {...form.bind('email')} type="email" autoComplete="email" placeholder="user@example.com" /></Field>
      <Field label="Mobile number" required error={form.error('phone')}><Input {...form.bind('phone')} type="tel" autoComplete="tel" placeholder="+91 9876XXXXXX" /></Field>
      <Field label="Message" required error={form.error('message')}><Textarea {...form.bind('message')} rows={3} maxLength={600} /></Field>
      <Button type="submit" loading={state === 'busy'} loadingStyle="line">{submitLabel}</Button>
    </form>
  );
}
