import { useTrainingRequestStore } from '@/stores/trainingRequestStore'
import { useMemo } from 'react'

export function useRequests() {
  const { getFilteredRequests, requests, pagination, filters } = useTrainingRequestStore()

  const filteredRequests = useMemo(() => getFilteredRequests(), [getFilteredRequests, filters, requests])

  const paginatedRequests = useMemo(() => {
    const start = (pagination.page - 1) * pagination.pageSize
    return filteredRequests.slice(start, start + pagination.pageSize)
  }, [filteredRequests, pagination.page, pagination.pageSize])

  return {
    requests: paginatedRequests,
    filteredRequests,
    total: filteredRequests.length,
    pagination,
  }
}
