import { useState } from 'react'
import { ArrowUpRight, BriefcaseBusiness, ChevronDown, MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { useJobs } from '../hooks/useJobs'
import { formatDate, formatSalary, initials } from '../lib/format'
import { StatusBadge } from '../components/StatusBadge'
import { ErrorState, LoadingState } from '../components/States'
import { STATUSES, type Job, type JobStatus, type WorkMode } from '../types'
import { useDebouncedValue } from '../hooks/useDebouncedValue'

interface ApplicationsProps {
  onOpenJob: (job: Job) => void
  query: string
  onQueryChange: (query: string) => void
}

export function Applications({ onOpenJob, query, onQueryChange }: ApplicationsProps) {
  const [status, setStatus] = useState<JobStatus | ''>('')
  const [workMode, setWorkMode] = useState<WorkMode | ''>('')
  const [sort, setSort] = useState('updatedAt,desc')
  const debouncedQuery = useDebouncedValue(query.trim(), 300)
  const jobs = useJobs({ query: debouncedQuery, status, workMode, sort })
  if (jobs.isLoading && !jobs.data) return <LoadingState label="Opening your application library" />
  if (jobs.error) return <ErrorState error={jobs.error as Error} retry={() => jobs.refetch()} />

  return <div className="applications-page page-enter"><div className="page-intro"><div><span className="eyebrow">Your source of truth</span><h2>Applications library</h2><p>Search, filter, and open any opportunity for the full context.</p></div><div className="application-count"><BriefcaseBusiness /><strong>{jobs.data?.length ?? 0}</strong><span>matching<br />applications</span></div></div><section className="filter-bar"><label className="filter-search"><Search size={18} /><input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Search company, role, or location..." /></label><label className="select-wrap"><SlidersHorizontal size={16} /><select value={status} onChange={(e) => setStatus(e.target.value as JobStatus | '')}><option value="">All stages</option>{STATUSES.map((item) => <option key={item} value={item}>{item[0] + item.slice(1).toLowerCase()}</option>)}</select><ChevronDown size={14} /></label><label className="select-wrap"><select value={workMode} onChange={(e) => setWorkMode(e.target.value as WorkMode | '')}><option value="">Any work mode</option><option value="REMOTE">Remote</option><option value="HYBRID">Hybrid</option><option value="ON_SITE">On-site</option></select><ChevronDown size={14} /></label><label className="select-wrap"><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="updatedAt,desc">Recently updated</option><option value="applicationDate,desc">Application date</option><option value="company,asc">Company A–Z</option><option value="salaryMax,desc">Highest salary</option></select><ChevronDown size={14} /></label></section>
    <section className="applications-table"><header><span>Opportunity</span><span>Stage</span><span>Work setup</span><span>Applied</span><span>Compensation</span><span /></header><div>{jobs.data?.map((job) => <button className="application-row" key={job.id} onClick={() => onOpenJob(job)}><span className="opportunity-cell"><span className="company-logo">{initials(job.company)}</span><span><strong>{job.position}</strong><small>{job.company}</small></span></span><span><StatusBadge status={job.status} /></span><span className="work-cell"><strong>{job.workMode?.replace('_', '-') ?? 'Flexible'}</strong><small><MapPin size={12} />{job.location ?? 'Anywhere'}</small></span><span className="date-cell">{formatDate(job.applicationDate)}</span><span className="salary-cell">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</span><ArrowUpRight size={17} /></button>)}</div>{jobs.data?.length === 0 && <div className="empty-library"><Search /><strong>No applications found</strong><span>Try broadening your search or filters.</span></div>}</section>
  </div>
}