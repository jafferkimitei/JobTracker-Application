import type { DashboardStats, Job, JobFilters, JobPayload, JobStatus } from '../types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:9090/api'

interface ApiErrorBody {
  message?: string
  fieldErrors?: Record<string, string>
}

export class ApiError extends Error {
  fieldErrors?: Record<string, string>
  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(message)
    this.fieldErrors = fieldErrors
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    })
  } catch {
    throw new ApiError('Cannot reach the JobTracker API. Is Spring Boot running on port 9090?')
  }
  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as ApiErrorBody
    throw new ApiError(error.message ?? 'Something went wrong', error.fieldErrors)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const jobsApi = {
  list: (filters: JobFilters = {}) => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, String(value)))
    const query = params.toString()
    return request<Job[]>(`/jobs${query ? `?${query}` : ''}`)
  },
  stats: () => request<DashboardStats>('/jobs/stats'),
  create: (job: JobPayload) => request<Job>('/jobs', { method: 'POST', body: JSON.stringify(job) }),
  update: (id: number, job: JobPayload) => request<Job>(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(job) }),
  updateStatus: (id: number, status: JobStatus) => request<Job>(`/jobs/${id}/status`, {
    method: 'PATCH', body: JSON.stringify({ status }),
  }),
  remove: (id: number) => request<void>(`/jobs/${id}`, { method: 'DELETE' }),
}