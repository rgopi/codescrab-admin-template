import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { cn } from '@/utilities/cn';
import { softStatic } from '@/utilities/tones';
import { useStore } from '@/utilities/store';
import { CLASSES, PERIODS, SUBJECT_TONE, teacherClash, TEACHERS, timetable, WEEK, type Lesson } from './data';

const EVERY_TEACHER = Object.values(TEACHERS).flat().sort();

export default function TimetablePage() {
  const table = useStore(timetable);
  const toast = useToast();
  const [by, setBy] = useState<'class' | 'teacher'>('class');
  const [className, setClass] = useState(CLASSES[0]!);
  const [teacher, setTeacher] = useState(EVERY_TEACHER[0]!);
  const [edit, setEdit] = useState<{ d: number; p: number; lesson: Lesson } | null>(null);
  const cellOf = (d: number, p: number): (Lesson & { className: string }) | undefined => {
    const c = by === 'class' ? className : CLASSES.find((x) => table[`${x}:${d}:${p}`]?.teacher === teacher);
    const l = c && table[`${c}:${d}:${p}`];
    return l ? { ...l, className: c } : undefined;
  };
  const clash = edit && teacherClash(table, className, edit.d, edit.p, edit.lesson.teacher);
  const put = (lesson?: Lesson) => {
    if (!edit) return;
    timetable.set((t) => ({ ...t, [`${className}:${edit.d}:${edit.p}`]: lesson }));
    toast.success(lesson ? 'Lesson saved' : 'Period is free now');
    setEdit(null);
  };
  return (
    <>
      <PageHeader title="Timetable" description="Click a period to change it. A teacher can't be in two classes at once." actions={<Button variant="outline" icon="printer" onClick={() => window.print()}>Print</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl label="Show by" value={by} onChange={setBy} options={[{ value: 'class', label: 'Class' }, { value: 'teacher', label: 'Teacher' }]} />
        {by === 'class' ? (
          <Select aria-label="Class" value={className} onChange={(e) => setClass(e.target.value)} className="w-36">{CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}</Select>
        ) : (
          <Select aria-label="Teacher" value={teacher} onChange={(e) => setTeacher(e.target.value)} className="w-56">{EVERY_TEACHER.map((c) => <option key={c}>{c}</option>)}</Select>
        )}
      </div>
      <div className="print-area overflow-x-auto rounded-card border border-border bg-surface">
        <table className="w-full min-w-[46rem] table-fixed text-sm">
          <caption className="p-3 text-start font-semibold text-fg">{by === 'class' ? `Class ${className}` : teacher}</caption>
          <thead><tr className="border-y border-border bg-surface-muted"><th scope="col" className="w-28 p-3 text-start font-medium">Time</th>{WEEK.map((d) => <th key={d} scope="col" className="p-3 text-start font-medium">{d}</th>)}</tr></thead>
          <tbody>
            {PERIODS.map((time, p) => (
              <tr key={time} className="border-b border-border last:border-0">
                <th scope="row" className="p-3 text-start text-xs font-normal text-fg-muted">{time}</th>
                {WEEK.map((d, di) => {
                  const l = cellOf(di, p);
                  const body = l ? <><span className="block truncate font-medium">{l.subject}</span><span className="block truncate text-xs">{by === 'class' ? l.teacher : `Class ${l.className}`}</span></> : <span className="text-xs text-fg-muted">Free</span>;
                  const cls = cn('block min-h-13 w-full rounded-control px-2.5 py-2 text-start', l ? softStatic[SUBJECT_TONE[l.subject] ?? 'secondary'] : 'border border-dashed border-border');
                  return <td key={d} className="p-1.5">{by === 'class' ? <button type="button" aria-label={`${d}, ${time}: ${l ? `${l.subject}, ${l.teacher}` : 'free'}`} className={cn(cls, 'hover:ring-2 hover:ring-ring')} onClick={() => setEdit({ d: di, p, lesson: l ? { subject: l.subject, teacher: l.teacher } : { subject: 'English', teacher: TEACHERS.English![0]! } })}>{body}</button> : <div className={cls}>{body}</div>}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit ? `${WEEK[edit.d]}, ${PERIODS[edit.p]}` : ''} footer={<><Button variant="ghost" tone="secondary" className="me-auto" onClick={() => put()}>Make it free</Button><Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button disabled={!!clash} onClick={() => edit && put(edit.lesson)}>Save</Button></>}>
        {edit && (
          <div className="grid gap-4">
            <Field label="Subject"><Select value={edit.lesson.subject} onChange={(e) => setEdit({ ...edit, lesson: { subject: e.target.value, teacher: (TEACHERS[e.target.value]!.find((t) => !teacherClash(table, className, edit.d, edit.p, t)) ?? TEACHERS[e.target.value]![0])! } })}>{Object.keys(TEACHERS).map((s) => <option key={s}>{s}</option>)}</Select></Field>
            <Field label="Teacher" error={clash ? `${edit.lesson.teacher} teaches class ${clash} at this time.` : undefined}><Select value={edit.lesson.teacher} onChange={(e) => setEdit({ ...edit, lesson: { ...edit.lesson, teacher: e.target.value } })}>{TEACHERS[edit.lesson.subject]!.map((t) => <option key={t}>{t}</option>)}</Select></Field>
          </div>
        )}
      </Modal>
    </>
  );
}
