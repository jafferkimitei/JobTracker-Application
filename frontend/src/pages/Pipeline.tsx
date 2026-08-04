import { useDroppable, DndContext, PointerSensor, useDraggable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, MapPin, Plus } from 'lucide-react'
import { useJobMutations, useJobs } from '../hooks/useJobs'
import { formatSalary, initials, statusLabels } from '../lib/format'
import { ErrorState, LoadingState } from '../components/States'
import { STATUSES, type Job, type JobStatus } from '../types'

export function Pipeline({ onOpenJob }: { onOpenJob: (job?: Job) => void }) {
  const jobs = useJobs()
  const { updateStatus } = useJobMutations()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  if (jobs.isLoading) return <LoadingState label="Building your pipeline" />
  if (jobs.error) return <ErrorState error={jobs.error as Error} retry={() => jobs.refetch()} />
  const onDragEnd = ({ active, over }: DragEndEvent) => { if (!over) return; const job = jobs.data?.find((item) => item.id === Number(active.id)); const status = over.id as JobStatus; if (job && STATUSES.includes(status) && job.status !== status) updateStatus.mutate({ id: job.id, status }) }

  return <div className="pipeline-page page-enter"><div className="page-intro"><div><span className="eyebrow">Drag to update</span><h2>Your opportunity pipeline</h2><p>Move cards as conversations progress. Every change is saved instantly.</p></div><div className="pipeline-legend"><span><i className="dot dot--active" />{jobs.data?.filter((job) => job.status !== 'REJECTED').length} active</span><span><i className="dot dot--muted" />{jobs.data?.length} total</span></div></div><DndContext sensors={sensors} onDragEnd={onDragEnd}><div className="kanban">{STATUSES.map((status) => <Column key={status} status={status} jobs={jobs.data?.filter((job) => job.status === status) ?? []} onOpenJob={onOpenJob} />)}</div></DndContext></div>
}

function Column({ status, jobs, onOpenJob }: { status: JobStatus; jobs: Job[]; onOpenJob: (job?: Job) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return <section ref={setNodeRef} className={`kanban-column kanban-column--${status.toLowerCase()} ${isOver ? 'kanban-column--over' : ''}`}><header><span><i />{statusLabels[status]}</span><b>{jobs.length}</b></header><div className="kanban-column__body">{jobs.map((job) => <PipelineCard key={job.id} job={job} onOpen={() => onOpenJob(job)} />)}{jobs.length === 0 && <div className="drop-empty">Drop an application here</div>}<button className="add-card" onClick={() => onOpenJob()}><Plus size={15} />Add opportunity</button></div></section>
}

function PipelineCard({ job, onOpen }: { job: Job; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: job.id })
  return <article ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? .5 : 1 }} className="pipeline-card"><button className="drag-handle" {...listeners} {...attributes} aria-label="Drag application"><GripVertical size={16} /></button><button className="pipeline-card__content" onClick={onOpen}><div className="pipeline-card__company"><div className="company-logo company-logo--small">{initials(job.company)}</div><span>{job.company}</span></div><h4>{job.position}</h4><p><MapPin size={14} />{job.location ?? 'Flexible location'}</p><footer><span>{job.workMode?.replace('_', ' ') ?? 'Flexible'}</span><strong>{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</strong></footer></button></article>
}