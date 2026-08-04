export const STATUSES = ['SAVED', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED'] as const
export type JobStatus = (typeof STATUSES)[number]
export type WorkMode = 'REMOTE' | 'HYBRID' | 'ON_SITE'
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP'

export interface Job {
  id: number
  company: string
  position: string
  status: JobStatus
  location: string | null
  workMode: WorkMode | null
  employmentType: EmploymentType | null
  salaryMin: number | null
  salaryMax: number | null
  currency: string
  applicationDate: string | null
  deadline: string | null
  jobUrl: string | null
  contactName: string | null
  contactEmail: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

export type JobPayload = Omit<Job, 'id' | 'createdAt' | 'updatedAt'>

export interface DashboardStats {
  totalApplications: number
  activeApplications: number
  interviews: number
  offers: number
  interviewRate: number
  byStatus: Record<JobStatus, number>
  recentApplications: Job[]
}

export interface JobFilters {
  query?: string
  status?: JobStatus | ''
  workMode?: WorkMode | ''
  sort?: string
}