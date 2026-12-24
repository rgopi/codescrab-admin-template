import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { Logo } from '@/components/navigation/Logo';
import { PageHeader } from '@/components/navigation/PageHeader';
import { downloadFile, toCsv } from '@/plugins/datatable/exporters';
import { useStore } from '@/utilities/store';
import { num, pct } from '../dashboards/kit';
import { InfoList, statGrid } from '../ecommerce/shared';
import { CLASSES, EXAMS, gradeOf, inClass, marks, PASS, resultOf, students, SUBJECTS } from './data';

export default function ResultsPage() {
  const all = useStore(students);
  const book = useStore(marks);
  const [className, setClass] = useState(CLASSES[0]!);
  const [exam, setExam] = useState(EXAMS[1]!);
  const [openId, setOpenId] = useState<string | null>(null);
  const rows = inClass(all, className).map((s) => ({ s, r: resultOf(book, exam, s.id) }));
  const complete = rows.filter((x) => x.r.complete);
  // Same total, same rank.
  const rank = (total: number) => 1 + complete.filter((x) => x.r.total > total).length;
  const best = [...complete].sort((a, b) => b.r.total - a.r.total)[0];
  const card = rows.find((x) => x.s.id === openId);
  const setMark = (id: string, subject: string, text: string) =>
    marks.set((m) => {
      const next = { ...m };
      const key = `${exam}:${id}:${subject}`;
      if (text === '') delete next[key];
      else next[key] = Math.min(100, Math.max(0, Math.round(Number(text) || 0)));
      return next;
    });
  return (
    <>
      <PageHeader
        title="Exam results"
        description="Type the marks out of 100. Totals, grades and ranks follow by themselves."
        actions={<Button variant="outline" icon="download" disabled={!rows.length} onClick={() => downloadFile(`results-${className.replace(' ', '')}-${exam.toLowerCase().replace(' ', '-')}.csv`, toCsv(rows, [{ header: 'Roll number', value: (x) => x.s.roll }, { header: 'Student', value: (x) => x.s.name }, ...SUBJECTS.map((s, i) => ({ header: s, value: (x: (typeof rows)[number]) => x.r.marks[i] ?? '' })), { header: 'Total', value: (x) => x.r.total }]), 'text/csv')}>Export CSV</Button>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <Select aria-label="Class" value={className} onChange={(e) => setClass(e.target.value)} className="w-36">{CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}</Select>
        <Select aria-label="Exam" value={exam} onChange={(e) => setExam(e.target.value)} className="w-44">{EXAMS.map((c) => <option key={c}>{c}</option>)}</Select>
      </div>
      <div className={statGrid}>
        <StatCard label="Class average" value={complete.length ? pct(complete.reduce((n, x) => n + x.r.percent, 0) / complete.length) : '—'} changeLabel={exam} icon="chart-bar" />
        <StatCard label="Passed" value={complete.length ? `${complete.filter((x) => x.r.passed).length} of ${complete.length}` : '—'} changeLabel={`${PASS} marks in every subject`} icon="check" tone="success" />
        <StatCard label="Best student" value={best?.s.name ?? '—'} changeLabel={best ? pct(best.r.percent) : 'No marks yet'} icon="trophy" tone="warning" />
        <StatCard label="Marks missing" value={num(rows.length - complete.length)} changeLabel="Students" icon="edit" tone="info" />
      </div>
      <div className="overflow-x-auto rounded-card border border-border bg-surface" tabIndex={0} role="region" aria-label={`Marks of class ${className}`}>
        <table className="w-full min-w-[56rem] text-sm">
          <thead><tr className="border-b border-border bg-surface-muted text-start"><th scope="col" className="p-3 text-start font-medium">Student</th>{SUBJECTS.map((s) => <th key={s} scope="col" className="p-3 text-start font-medium">{s}</th>)}<th scope="col" className="p-3 text-end font-medium">Total</th><th scope="col" className="p-3 font-medium">Grade</th><th scope="col" className="p-3 text-end font-medium">Rank</th><th scope="col" className="p-3"><span className="sr-only">Report card</span></th></tr></thead>
          <tbody>
            {rows.map(({ s, r }) => {
              const g = gradeOf(r.percent);
              return (
                <tr key={s.id} className="border-b border-border last:border-0">
                  <th scope="row" className="p-3 text-start font-medium text-fg">{s.name}<span className="block text-xs font-normal text-fg-muted">{s.roll}</span></th>
                  {SUBJECTS.map((sub, i) => <td key={sub} className="p-2"><Input type="number" size="sm" min={0} max={100} value={r.marks[i] ?? ''} aria-label={`${sub}, ${s.name}`} invalid={r.marks[i] !== undefined && r.marks[i]! < PASS} onChange={(e) => setMark(s.id, sub, e.target.value)} className="w-18" /></td>)}
                  <td className="p-3 text-end font-medium tabular-nums">{r.total}</td>
                  <td className="p-3 text-center">{r.complete ? <Badge tone={r.passed ? g[2] : 'danger'}>{r.passed ? g[1] : 'Fail'}</Badge> : <span className="text-fg-muted">—</span>}</td>
                  <td className="p-3 text-end tabular-nums">{r.complete ? rank(r.total) : '—'}</td>
                  <td className="p-3 text-end"><Button size="sm" variant="ghost" onClick={() => setOpenId(s.id)} aria-label={`Report card of ${s.name}`}>Report</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Modal open={!!card} onClose={() => setOpenId(null)} title="Report card" size="lg" footer={<Button icon="printer" onClick={() => window.print()}>Print</Button>}>
        {card && (
          <article className="print-area text-sm text-fg" aria-label={`Report card of ${card.s.name}`}>
            <header className="flex justify-between border-b border-border pb-4"><div><Logo /><p className="mt-2 font-semibold">Your School Name</p></div><div className="text-end"><p className="text-lg font-bold">Report card</p><p className="text-fg-muted">{exam}</p></div></header>
            <InfoList className="py-4 sm:grid-cols-2 sm:gap-x-10" items={[['Name', card.s.name], ['Roll number', card.s.roll], ['Class', card.s.className], ['Parent', card.s.parent]]} />
            <table className="w-full border-y border-border">
              <thead><tr className="border-b border-border"><th scope="col" className="py-2 text-start font-semibold">Subject</th><th scope="col" className="py-2 text-end font-semibold">Marks</th><th scope="col" className="py-2 text-end font-semibold">Grade</th></tr></thead>
              <tbody>{SUBJECTS.map((sub, i) => { const m = card.r.marks[i]; return <tr key={sub} className="border-b border-border last:border-0"><td className="py-2">{sub}</td><td className="py-2 text-end tabular-nums">{m ?? 'Away'}</td><td className="py-2 text-end">{m === undefined ? '—' : gradeOf(m)[1]}</td></tr>; })}</tbody>
            </table>
            <InfoList className="ms-auto mt-4 max-w-60" items={[['Total', `${card.r.total} of ${SUBJECTS.length * 100}`], ['Percent', pct(card.r.percent)], ['Rank', card.r.complete ? rank(card.r.total) : '—'], ['Result', card.r.complete ? (card.r.passed ? 'Passed' : 'Not passed') : 'Marks missing']]} />
            <div className="mt-12 flex justify-between text-xs text-fg-muted"><span className="border-t border-border-strong pt-1">Class teacher</span><span className="border-t border-border-strong pt-1">Head of school</span><span className="border-t border-border-strong pt-1">Parent</span></div>
          </article>
        )}
      </Modal>
    </>
  );
}
