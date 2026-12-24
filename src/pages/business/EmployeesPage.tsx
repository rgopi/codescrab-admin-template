import { Avatar } from '@/components/data/Display';
import { inr, num } from '../dashboards/kit';
import { EntityManager, ToneBadge } from '../ecommerce/shared';
import { day, DEPARTMENTS, EMPLOYEE_TONE, EMPLOYEES, fmt, PHONE, type Employee } from './data';

export default function EmployeesPage() {
  return (
    <EntityManager<Employee>
      title="Employees"
      description="Everyone on the payroll, with role, department and status."
      noun="employee"
      icon="users"
      initial={EMPLOYEES}
      exportFileName="employees"
      blank={{ code: '', name: '', email: '', phone: PHONE, department: 'Engineering', title: '', location: 'Bengaluru', type: 'Full-time', status: 'Probation', joined: fmt(day(0)), ctc: 0, manager: 'Gopi Ram' }}
      validate={(r, others) =>
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) ? 'Enter a valid work email.' : others.some((o) => o.email === r.email) ? 'Another employee uses this email.' : others.some((o) => o.code === r.code) ? 'This employee ID is taken.' : r.ctc < 0 ? 'CTC cannot be negative.' : undefined
      }
      stats={(rows) => [
        { label: 'Headcount', value: num(rows.length), icon: 'users' },
        { label: 'On leave today', value: num(rows.filter((r) => r.status === 'On leave').length), icon: 'calendar', tone: 'warning' },
        { label: 'On probation', value: num(rows.filter((r) => r.status === 'Probation').length), icon: 'user-plus', tone: 'info' },
        { label: 'Contract and interns', value: num(rows.filter((r) => r.type !== 'Full-time').length), icon: 'briefcase', tone: 'success' },
      ]}
      columns={[
        { key: 'name', header: 'Employee', sortable: true, cell: (r) => <span className="flex items-center gap-3"><Avatar name={r.name} size="sm" /><span><span className="block whitespace-nowrap font-medium text-fg">{r.name}</span><span className="text-xs text-fg-muted">{r.email}</span></span></span> },
        { key: 'code', header: 'ID', sortable: true },
        { key: 'title', header: 'Role', sortable: true },
        { key: 'department', header: 'Department', filter: 'select', sortable: true },
        { key: 'location', header: 'Location', filter: 'select' },
        { key: 'type', header: 'Type', filter: 'select', defaultHidden: true },
        { key: 'manager', header: 'Manager', defaultHidden: true },
        { key: 'joined', header: 'Joined', defaultHidden: true },
        { key: 'phone', header: 'Phone', defaultHidden: true },
        { key: 'ctc', header: 'CTC', align: 'end', sortable: true, defaultHidden: true, cell: (r) => inr(r.ctc) },
        { key: 'status', header: 'Status', filter: 'select', cell: (r) => <ToneBadge value={r.status} tones={EMPLOYEE_TONE} /> },
      ]}
      fields={[
        { key: 'name', label: 'Full name', required: true },
        { key: 'code', label: 'Employee ID', required: true, placeholder: 'YC-1033' },
        { key: 'email', label: 'Work email', required: true, placeholder: 'name@yourdomain.com' },
        { key: 'phone', label: 'Phone' },
        { key: 'title', label: 'Job title', required: true },
        { key: 'department', label: 'Department', type: 'select', options: [...DEPARTMENTS] },
        { key: 'manager', label: 'Manager', type: 'select', options: EMPLOYEES.map((e) => e.name) },
        { key: 'location', label: 'Location', type: 'select', options: ['Bengaluru', 'Pune', 'Gurugram', 'Chennai', 'Remote'] },
        { key: 'type', label: 'Type', type: 'select', options: ['Full-time', 'Contract', 'Intern'] },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Probation', 'On leave', 'Notice period'] },
        { key: 'joined', label: 'Joining date' },
        { key: 'ctc', label: 'Yearly CTC (₹)', type: 'number' },
      ]}
    />
  );
}
