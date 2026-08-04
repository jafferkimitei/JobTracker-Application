import { ArrowUpRight, BriefcaseBusiness, CalendarClock, CheckCircle2, MessageSquareText, Sparkles, Target } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useStats } from '../hooks/useJobs'
import { formatDate, formatSalary, initials, statusLabels } from '../lib/format'
import type { Job, JobStatus } from '../types'
import { StatusBadge } from '../components/StatusBadge'
import { ErrorState, LoadingState } from '../components/States'

const trend = [{ week: 'W1', applications: 2 }, { week: 'W2', applications: 5 }, { week: 'W3', applications: 4 }, { week: 'W4', applications: 8 }, { week: 'W5', applications: 6 }, { week: 'W6', applications: 11 }, { week: 'W7', applications: 9 }]
const colors: Record<JobStatus, string> = { SAVED: '#7c88a4', APPLIED: '#7c6df2', SCREENING: '#3bb7d4', INTERVIEW: '#f4a340', OFFER: '#36d399', REJECTED: '#f06c7d' }

export function Dashboard({ onOpenJob }: { onOpenJob: (job: Job) => void }) {
  const stats = useStats()
  if (stats.isLoading) return <LoadingState />
  if (stats.error || !stats.data) return <ErrorState error={stats.error as Error} retry={() => stats.refetch()} />
  const data = stats.data
  const metrics = [
    { label: 'Total applications', value: data.totalApplications, note: 'Across your search', icon: BriefcaseBusiness, tone: 'violet' },
    { label: 'Active pipeline', value: data.activeApplications, note: 'Still in motion', icon: Target, tone: 'cyan' },
    { label: 'Interview rate', value: `${data.interviewRate}%`, note: `${data.interviews} conversations`, icon: MessageSquareText, tone: 'amber' },
    { label: 'Offers', value: data.offers, note: 'The finish line', icon: CheckCircle2, tone: 'green' },
  ]

  return <div className="dashboard page-enter">
    <section className="welcome"><div><span className="eyebrow"><Sparkles size={14} /> Tuesday momentum</span><h2>Good morning, Jaffer.</h2><p>Your pipeline has <strong>{data.activeApplications} active opportunities</strong>. Keep your focus on the conversations closest to an offer.</p></div><div className="welcome__orb"><span>{data.interviewRate}%</span><small>Interview<br />conversion</small></div></section>
    <section className="metric-grid">{metrics.map(({ label, value, note, icon: Icon, tone }) => <article className="metric-card" key={label}><div className={`metric-card__icon metric-card__icon--${tone}`}><Icon /></div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div><ArrowUpRight className="metric-card__arrow" size={17} /></article>)}</section>
    <section className="dashboard-grid">
      <article className="panel chart-panel"><PanelHeader title="Application momentum" subtitle="A seven-week view of your outreach" badge="+18% this month" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8071f7" stopOpacity={0.5} /><stop offset="100%" stopColor="#8071f7" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#222838" vertical={false} strokeDasharray="4 6" /><XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#778099', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#778099', fontSize: 12 }} /><Tooltip contentStyle={{ background: '#111521', border: '1px solid #292f42', borderRadius: 12 }} /><Area type="monotone" dataKey="applications" stroke="#8b7cf7" strokeWidth={3} fill="url(#area)" /></AreaChart></ResponsiveContainer></div></article>
      <article className="panel stages-panel"><PanelHeader title="Pipeline health" subtitle="Where your opportunities sit" /><div className="stage-list">{(Object.entries(data.byStatus) as [JobStatus, number][]).map(([status, count]) => { const width = data.totalApplications ? Math.max(5, count / data.totalApplications * 100) : 0; return <div className="stage-row" key={status}><div><span><i style={{ background: colors[status] }} />{statusLabels[status]}</span><strong>{count}</strong></div><div className="stage-row__track"><span style={{ width: `${width}%`, background: colors[status] }} /></div></div> })}</div></article>
    </section>
    <section className="dashboard-grid dashboard-grid--bottom">
      <article className="panel recent-panel"><PanelHeader title="Recently touched" subtitle="Applications with fresh activity" badge="Live data" /><div className="recent-list">{data.recentApplications.map((job) => <button className="recent-row" key={job.id} onClick={() => onOpenJob(job)}><div className="company-logo">{initials(job.company)}</div><div className="recent-row__main"><strong>{job.position}</strong><span>{job.company} · {job.location ?? 'Location flexible'}</span></div><StatusBadge status={job.status} /><span className="recent-row__salary">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</span><ArrowUpRight size={17} /></button>)}</div></article>
      <article className="panel focus-panel"><PanelHeader title="Next best actions" subtitle="Stay ahead of your deadlines" /><div className="focus-list">{data.recentApplications.filter((job) => job.deadline).slice(0, 3).map((job, index) => <button key={job.id} onClick={() => onOpenJob(job)}><span className={`focus-number focus-number--${index + 1}`}>{index + 1}</span><div><strong>Follow up with {job.company}</strong><small><CalendarClock size={13} /> Due {formatDate(job.deadline)}</small></div><ArrowUpRight size={16} /></button>)}</div></article>
    </section>
  </div>
}

function PanelHeader({ title, subtitle, badge }: { title: string; subtitle: string; badge?: string }) { return <header className="panel__header"><div><h3>{title}</h3><p>{subtitle}</p></div>{badge && <span className="panel__badge">{badge}</span>}</header> }