/**
 * Small form validation toolkit: rule builders plus a `useForm` hook that
 * tracks values, touched fields and errors. No dependencies.
 */
import { useCallback, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';

export type Rule<V = unknown> = (value: V, all: Record<string, unknown>) => string | undefined;

const isEmpty = (v: unknown) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0) || v === false;

export const rules = {
  required: (msg = 'This field is required.'): Rule => (v) => (isEmpty(v) ? msg : undefined),
  email: (msg = 'Enter a valid email address.'): Rule => (v) =>
    isEmpty(v) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v)) ? undefined : msg,
  minLength: (n: number, msg?: string): Rule => (v) =>
    isEmpty(v) || String(v).length >= n ? undefined : msg ?? `Use at least ${n} characters.`,
  maxLength: (n: number, msg?: string): Rule => (v) =>
    isEmpty(v) || String(v).length <= n ? undefined : msg ?? `Use at most ${n} characters.`,
  pattern: (re: RegExp, msg: string): Rule => (v) => (isEmpty(v) || re.test(String(v)) ? undefined : msg),
  min: (n: number, msg?: string): Rule => (v) => (isEmpty(v) || Number(v) >= n ? undefined : msg ?? `Must be at least ${n}.`),
  max: (n: number, msg?: string): Rule => (v) => (isEmpty(v) || Number(v) <= n ? undefined : msg ?? `Must be at most ${n}.`),
  url: (msg = 'Enter a valid URL starting with http:// or https://.'): Rule => (v) =>
    isEmpty(v) || /^https?:\/\/[^\s.]+\.\S+$/.test(String(v)) ? undefined : msg,
  /** Indian mobile number: 10 digits starting 6-9, optional +91. */
  phoneIN: (msg = 'Enter a valid 10-digit mobile number.'): Rule => (v) =>
    isEmpty(v) || /^(\+91[\s-]?)?[6-9]\d{9}$/.test(String(v).replace(/\s/g, '')) ? undefined : msg,
  matches: (field: string, msg = 'Values do not match.'): Rule => (v, all) => (v === all[field] ? undefined : msg),
  custom: <V,>(fn: (v: V, all: Record<string, unknown>) => boolean, msg: string): Rule<V> => (v, all) => (fn(v, all) ? undefined : msg),
};

export type Schema<T> = Partial<Record<keyof T, Rule<never>[] | Rule[]>>;

export function validate<T extends Record<string, unknown>>(values: T, schema: Schema<T>): Partial<Record<keyof T, string>> {
  const errors: Partial<Record<keyof T, string>> = {};
  for (const key of Object.keys(schema) as (keyof T)[]) {
    for (const rule of (schema[key] ?? []) as Rule[]) {
      const msg = rule(values[key], values);
      if (msg) {
        errors[key] = msg;
        break;
      }
    }
  }
  return errors;
}

/** Password strength 0–4 with a label and the checks that passed. */
export function passwordStrength(pw: string) {
  const checks = {
    length: pw.length >= 8,
    lower: /[a-z]/.test(pw),
    upper: /[A-Z]/.test(pw),
    number: /\d/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
  const passed = Object.values(checks).filter(Boolean).length;
  const score = pw.length === 0 ? 0 : Math.max(1, Math.min(4, passed - (pw.length < 8 ? 1 : 0)));
  const label = ['Empty', 'Weak', 'Fair', 'Good', 'Strong'][score];
  return { score, label, checks };
}

/** Form state with validation on blur, on change after a blur, and on submit. */
export function useForm<T extends Record<string, unknown>>(initial: T, schema: Schema<T> = {}) {
  const [values, setValues] = useState<T>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const errors = useMemo(() => validate(values, schema), [values, schema]);
  const visibleError = (k: keyof T) => (touched[k] || submitted ? errors[k] : undefined);

  const setValue = useCallback(<K extends keyof T>(key: K, value: T[K]) => setValues((v) => ({ ...v, [key]: value })), []);

  /** Props for a native input/select/textarea bound to `key`. */
  const bind = (key: keyof T) => ({
    name: String(key),
    value: values[key] as string,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setValue(key, (e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value) as T[keyof T]),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
    invalid: !!visibleError(key),
  });

  const handleSubmit = (onValid: (values: T) => void | Promise<void>) => async (e?: FormEvent) => {
    e?.preventDefault();
    setSubmitted(true);
    if (Object.keys(validate(values, schema)).length) {
      // Move focus to the first invalid field.
      const first = Object.keys(validate(values, schema))[0];
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await onValid(values);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = (next: T = initial) => {
    setValues(next);
    setTouched({});
    setSubmitted(false);
  };

  return {
    values,
    errors,
    error: visibleError,
    touched,
    setValue,
    setTouched,
    bind,
    handleSubmit,
    submitting,
    isValid: Object.keys(errors).length === 0,
    reset,
  };
}
