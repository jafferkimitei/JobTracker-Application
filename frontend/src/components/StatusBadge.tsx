import { statusLabels } from '../lib/format'
import type { JobStatus } from '../types'

export function StatusBadge({ status }: { status: JobStatus }) {
  return <span className={`status-badge status-badge--${status.toLowerCase()}`}><i />{statusLabels[status]}</span>
}