import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Alert } from '@/components/feedback/Feedback';
import { Table } from '@/components/tables/Table';
import { AreaChart, BarChart, GaugeChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, Figure, kpiGrid, Panel, RankList, row, StatusBadge, WEEK_DAYS } from './kit';

const APPOINTMENTS = [
  { id: 'a1', patient: 'Suresh Pillai', age: 58, doctor: 'Dr. Anjali Rao', dept: 'Cardiology', time: '09:30', status: 'Completed' },
  { id: 'a2', patient: 'Rekha Sharma', age: 34, doctor: 'Dr. Imran Khan', dept: 'Gynaecology', time: '10:15', status: 'In progress' },
  { id: 'a3', patient: 'Baby of Pooja Verma', age: 0, doctor: 'Dr. Meenakshi Sundaram', dept: 'Paediatrics', time: '10:45', status: 'Scheduled' },
  { id: 'a4', patient: 'Harish Chandra', age: 71, doctor: 'Dr. Vivek Menon', dept: 'Orthopaedics', time: '11:30', status: 'Scheduled' },
  { id: 'a5', patient: 'Nasreen Begum', age: 46, doctor: 'Dr. Anjali Rao', dept: 'Cardiology', time: '12:00', status: 'Cancelled' },
];

export default function HealthcareDashboard() {
  return (
    <>
      <DashboardHeader title="Hospital" description="Patients, beds, appointments and departments. Sample data only, no real patient records." action={<Button icon="calendar-plus">Book appointment</Button>} />

      <Alert tone="danger" title="ICU is at 92% occupancy" className="mb-4">
        2 of 24 ICU beds are free. Step-down transfers for 3 stable patients are pending review.
      </Alert>

      <div className={kpiGrid}>
        <StatCard label="OPD patients today" value="642" change={8.1} changeLabel="vs last Tuesday" icon="stethoscope" />
        <StatCard label="Admissions" value="58" change={3.6} icon="bed" tone="info" />
        <StatCard label="Average wait" value="18 min" change={-12.4} changeLabel="shorter is better" icon="clock" tone="success" />
        <StatCard label="Emergency cases" value="37" change={21.0} icon="ambulance" tone="danger" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Patient flow" subtitle="This week" className="xl:col-span-2">
          <AreaChart title="Outpatients and inpatients this week" labels={WEEK_DAYS} series={[{ name: 'Outpatients', data: [612, 684, 642, 701, 655, 498, 214] }, { name: 'Inpatients', data: [52, 61, 58, 49, 63, 41, 28] }]} height={280} />
        </Panel>
        <Panel title="Bed occupancy">
          <GaugeChart title="Overall bed occupancy" value={84} format={(v) => `${Math.round(v)}%`} label="356 of 424 beds" bands={[{ to: 70, color: 'var(--color-success)' }, { to: 90, color: 'var(--color-warning)' }, { to: 100, color: 'var(--color-danger)' }]} height={190} />
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4">
            <Figure label="General" value="81%" />
            <Figure label="Private" value="76%" />
            <Figure label="ICU" value="92%" />
          </div>
        </Panel>
      </div>

      <div className={`${row}`}>
        <Panel title="Today's appointments" flush>
          <Table
            rows={APPOINTMENTS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'time', header: 'Time', cell: (r) => <span className="font-medium text-fg tabular-nums">{r.time}</span> },
              { key: 'patient', header: 'Patient', cell: (r) => <><p className="text-fg">{r.patient}</p><p className="text-xs text-fg-muted">{r.age ? `${r.age} years` : 'Newborn'}</p></> },
              { key: 'doctor', header: 'Doctor', hideBelow: 'sm', cell: (r) => <span className="flex items-center gap-2"><Avatar name={r.doctor.replace('Dr. ', '')} size="xs" />{r.doctor}</span> },
              { key: 'dept', header: 'Department', hideBelow: 'md' },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Patients by department">
          <BarChart title="Patients by department this month" horizontal labels={['General medicine', 'Paediatrics', 'Orthopaedics', 'Cardiology', 'Gynaecology', 'ENT']} series={[{ name: 'Patients', data: [3240, 1820, 1410, 1180, 1090, 640] }]} height={260} showLegend={false} />
        </Panel>
        <Panel title="Payer mix">
          <PieChart title="Bills by payer" innerRatio={0.6} data={[{ label: 'Self-pay', value: 38 }, { label: 'Private insurance', value: 29 }, { label: 'Ayushman Bharat PM-JAY', value: 21 }, { label: 'CGHS and ECHS', value: 9 }, { label: 'Corporate', value: 3 }]} format={(v) => `${v}%`} height={250} />
        </Panel>
        <Panel title="Doctors on duty">
          <RankList
            items={[
              { id: 'd1', avatar: 'Anjali Rao', label: 'Dr. Anjali Rao', sub: 'Cardiology · OPD 2', value: '14 left' },
              { id: 'd2', avatar: 'Imran Khan', label: 'Dr. Imran Khan', sub: 'Gynaecology · OPD 5', value: '9 left' },
              { id: 'd3', avatar: 'Meenakshi Sundaram', label: 'Dr. Meenakshi Sundaram', sub: 'Paediatrics · OPD 3', value: '21 left' },
              { id: 'd4', avatar: 'Vivek Menon', label: 'Dr. Vivek Menon', sub: 'Orthopaedics · OT 1 until 1 PM', value: 'In surgery' },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Pharmacy stock alerts">
          <RankList
            items={[
              { id: 'm1', icon: 'pill', tone: 'danger', label: 'Insulin glargine 100 IU', sub: 'Reorder level 40', value: '12 left' },
              { id: 'm2', icon: 'pill', tone: 'warning', label: 'Amoxicillin 500 mg', sub: 'Reorder level 500', value: '620 left' },
              { id: 'm3', icon: 'droplet', tone: 'danger', label: 'Blood bank: O negative', sub: 'Minimum 10 units', value: '6 units' },
            ]}
          />
        </Panel>
        <Panel title="Quality indicators" subtitle="This month">
          <div className="grid grid-cols-2 gap-4">
            <Figure label="Patient satisfaction" value="4.5 / 5" sub="1,204 responses" />
            <Figure label="Readmission in 30 days" value="3.2%" sub="target under 5%" />
            <Figure label="Hand hygiene audit" value="96%" sub="target 95%" />
            <Figure label="Average length of stay" value="3.8 days" />
          </div>
        </Panel>
      </div>
    </>
  );
}
