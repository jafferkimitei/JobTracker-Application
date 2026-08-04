import type { JobStatus } from '../types'

export const statusLabels: Record<JobStatus, string> = {
  SAVED: 'Saved', APPLIED: 'Applied', SCREENING: 'Screening',
  INTERVIEW: 'Interview', OFFER: 'Offer', REJECTED: 'Rejected',
}

export function formatSalary(min: number | null, max: number | null, currency = 'USD') {
  if (!min && !max) return 'Salary not listed'
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency', currency, maximumFractionDigits: 0, notation: 'compact',
  })
  if (min && max) return `${formatter.format(min)} – ${formatter.format(max)}`
  return formatter.format(min ?? max ?? 0)
}

export function formatDate(date: string | null) {
  if (!date) return 'Not set'
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(`${date}T00:00:00`))
}

export function initials(company: string) {
  return company.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase()
}