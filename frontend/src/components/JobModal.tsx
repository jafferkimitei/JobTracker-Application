import { useState, type FormEvent, type ReactNode } from 'react'
import { Briefcase, Building2, CalendarDays, DollarSign, Link2, LoaderCircle, Mail, MapPin, Trash2, X } from 'lucide-react'
import { useJobMutations } from '../hooks/useJobs'
import { ApiError } from '../lib/api'
import { statusLabels } from '../lib/format'
import { STATUSES, type EmploymentType, type Job, type JobPayload, type JobStatus, type WorkMode } from '../types'

const emptyJob: JobPayload = { company: '', position: '', status: 'SAVED', location: '', workMode: 'REMOTE', employmentType: 'FULL_TIME', salaryMin: null, salaryMax: null, currency: 'USD', applicationDate: null, deadline: null, jobUrl: '', contactName: '', contactEmail: '', notes: '' }

export function JobModal({ job, onClose }: { job: Job | null; onClose: () => void }) {
  const [form, setForm] = useState<JobPayload>(job ? toPayload(job) : emptyJob)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const { createJob, updateJob, deleteJob } = useJobMutations()
  const pending = createJob.isPending || updateJob.isPending || deleteJob.isPending
  const update = <K extends keyof JobPayload>(key: K, value: JobPayload[K]) => setForm((current) => ({ ...current, [key]: value }))
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(null); setFieldErrors({}); try { if (job) await updateJob.mutateAsync({ id: job.id, payload: form }); else await createJob.mutateAsync(form); onClose() } catch (reason) { const apiError = reason as ApiError; setError(apiError.message); setFieldErrors(apiError.fieldErrors ?? {}) } }
  const remove = async () => { if (!job || !window.confirm(`Delete the ${job.position} application at ${job.company}?`)) return; try { await deleteJob.mutateAsync(job.id); onClose() } catch (reason) { setError((reason as Error).message) } }

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="job-modal-title"><header className="modal__header"><div><span className="eyebrow">{job ? 'Refine opportunity' : 'Capture opportunity'}</span><h2 id="job-modal-title">{job ? 'Edit application' : 'Add a new application'}</h2><p>Keep the details that help you make your next move.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X /></button></header><form onSubmit={submit} className="job-form">{error && <div className="form-error">{error}</div>}<div className="form-grid">
    <Field label="Company" icon={<Building2 />} error={fieldErrors.company}><input autoFocus required value={form.company} onChange={(e) => update('company', e.target.value)} placeholder="e.g. Linear" /></Field>
    <Field label="Position" icon={<Briefcase />} error={fieldErrors.position}><input required value={form.position} onChange={(e) => update('position', e.target.value)} placeholder="e.g. Product Engineer" /></Field>
    <Field label="Pipeline stage"><select value={form.status} onChange={(e) => update('status', e.target.value as JobStatus)}>{STATUSES.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></Field>
    <Field label="Location" icon={<MapPin />}><input value={form.location ?? ''} onChange={(e) => update('location', e.target.value)} placeholder="Remote or city" /></Field>
    <Field label="Work mode"><select value={form.workMode ?? 'REMOTE'} onChange={(e) => update('workMode', e.target.value as WorkMode)}><option value="REMOTE">Remote</option><option value="HYBRID">Hybrid</option><option value="ON_SITE">On-site</option></select></Field>
    <Field label="Employment type"><select value={form.employmentType ?? 'FULL_TIME'} onChange={(e) => update('employmentType', e.target.value as EmploymentType)}><option value="FULL_TIME">Full time</option><option value="PART_TIME">Part time</option><option value="CONTRACT">Contract</option><option value="INTERNSHIP">Internship</option></select></Field>
    <Field label="Salary minimum" icon={<DollarSign />}><input type="number" min="0" value={form.salaryMin ?? ''} onChange={(e) => update('salaryMin', e.target.value ? Number(e.target.value) : null)} placeholder="120000" /></Field>
    <Field label="Salary maximum" icon={<DollarSign />}><input type="number" min="0" value={form.salaryMax ?? ''} onChange={(e) => update('salaryMax', e.target.value ? Number(e.target.value) : null)} placeholder="160000" /></Field>
    <Field label="Applied on" icon={<CalendarDays />}><input type="date" value={form.applicationDate ?? ''} onChange={(e) => update('applicationDate', e.target.value || null)} /></Field>
    <Field label="Follow-up deadline" icon={<CalendarDays />}><input type="date" value={form.deadline ?? ''} onChange={(e) => update('deadline', e.target.value || null)} /></Field>
    <Field label="Job link" icon={<Link2 />}><input type="url" value={form.jobUrl ?? ''} onChange={(e) => update('jobUrl', e.target.value)} placeholder="https://..." /></Field>
    <Field label="Contact email" icon={<Mail />} error={fieldErrors.contactEmail}><input type="email" value={form.contactEmail ?? ''} onChange={(e) => update('contactEmail', e.target.value)} placeholder="recruiter@company.com" /></Field>
    <label className="field field--full"><span>Notes</span><textarea rows={4} value={form.notes ?? ''} onChange={(e) => update('notes', e.target.value)} placeholder="Interview notes, people to contact, preparation ideas..." /></label>
  </div><footer className="modal__footer">{job ? <button type="button" className="button button--danger" onClick={remove} disabled={pending}><Trash2 size={17} />Delete</button> : <span />}<div><button type="button" className="button button--ghost" onClick={onClose}>Cancel</button><button className="button button--primary" disabled={pending}>{pending && <LoaderCircle className="spin" size={17} />}{job ? 'Save changes' : 'Add application'}</button></div></footer></form></section></div>
}

function Field({ label, icon, error, children }: { label: string; icon?: ReactNode; error?: string; children: ReactNode }) { return <label className={`field ${error ? 'field--error' : ''}`}><span>{label}</span><div className="field__control">{icon}{children}</div>{error && <small>{error}</small>}</label> }
function toPayload(job: Job): JobPayload { const { id: _id, createdAt: _created, updatedAt: _updated, ...payload } = job; return payload }