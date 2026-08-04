import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { jobsApi } from '../lib/api'
import type { Job, JobFilters, JobPayload, JobStatus } from '../types'

export function useJobs(filters: JobFilters = {}) {
  return useQuery({ queryKey: ['jobs', filters], queryFn: () => jobsApi.list(filters) })
}

export function useStats() {
  return useQuery({ queryKey: ['stats'], queryFn: jobsApi.stats })
}

export function useJobMutations() {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries({ queryKey: ['jobs'] })
    .then(() => client.invalidateQueries({ queryKey: ['stats'] }))
  return {
    createJob: useMutation({ mutationFn: jobsApi.create, onSuccess: refresh }),
    updateJob: useMutation({
      mutationFn: ({ id, payload }: { id: number; payload: JobPayload }) => jobsApi.update(id, payload),
      onSuccess: refresh,
    }),
    updateStatus: useMutation({
      mutationFn: ({ id, status }: { id: number; status: JobStatus }) => jobsApi.updateStatus(id, status),
      onMutate: async ({ id, status }) => {
        await client.cancelQueries({ queryKey: ['jobs'] })
        client.setQueriesData<Job[]>({ queryKey: ['jobs'] }, (jobs) =>
          jobs?.map((job) => job.id === id ? { ...job, status } : job))
      },
      onSettled: refresh,
    }),
    deleteJob: useMutation({ mutationFn: jobsApi.remove, onSuccess: refresh }),
  }
}