import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TrainingRequest, FilterOptions, PaginationOptions } from '@/types'
import { trainingRequests as initialData } from '@/data/training-requests'

interface TrainingRequestState {
  requests: TrainingRequest[]
  filters: FilterOptions
  pagination: PaginationOptions
  selectedRequestId: string | null
  isLoading: boolean

  setRequests: (requests: TrainingRequest[]) => void
  addRequest: (request: TrainingRequest) => void
  updateRequest: (id: string, updates: Partial<TrainingRequest>) => void
  deleteRequest: (id: string) => void
  setFilters: (filters: Partial<FilterOptions>) => void
  resetFilters: () => void
  setPagination: (pagination: Partial<PaginationOptions>) => void
  setSelectedRequestId: (id: string | null) => void
  setLoading: (isLoading: boolean) => void
  getFilteredRequests: () => TrainingRequest[]
}

const defaultFilters: FilterOptions = {
  search: '',
  status: 'all',
  priority: 'all',
  department: 'all',
  trainingType: 'all',
  picId: 'all',
  dateFrom: '',
  dateTo: '',
}

export const useTrainingRequestStore = create<TrainingRequestState>()(
  persist(
    (set, get) => ({
      requests: initialData,
      filters: defaultFilters,
      pagination: { page: 1, pageSize: 10, total: initialData.length },
      selectedRequestId: null,
      isLoading: false,

      setRequests: (requests) => set({ requests }),

      addRequest: (request) =>
        set((state) => ({
          requests: [request, ...state.requests],
          pagination: { ...state.pagination, total: state.requests.length + 1 },
        })),

      updateRequest: (id, updates) =>
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
          ),
        })),

      deleteRequest: (id) =>
        set((state) => ({
          requests: state.requests.filter((r) => r.id !== id),
          pagination: { ...state.pagination, total: state.requests.length - 1 },
        })),

      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters },
          pagination: { ...state.pagination, page: 1 },
        })),

      resetFilters: () => set({ filters: defaultFilters }),

      setPagination: (pagination) =>
        set((state) => ({ pagination: { ...state.pagination, ...pagination } })),

      setSelectedRequestId: (id) => set({ selectedRequestId: id }),

      setLoading: (isLoading) => set({ isLoading }),

      getFilteredRequests: () => {
        const { requests, filters } = get()
        return requests.filter((r) => {
          if (filters.search) {
            const search = filters.search.toLowerCase()
            if (
              !r.title.toLowerCase().includes(search) &&
              !r.requesterName.toLowerCase().includes(search) &&
              !r.requestNumber.toLowerCase().includes(search)
            ) return false
          }
          if (filters.status !== 'all' && r.status !== filters.status) return false
          if (filters.priority !== 'all' && r.priority !== filters.priority) return false
          if (filters.department !== 'all' && r.department !== filters.department) return false
          if (filters.trainingType !== 'all' && r.trainingType !== filters.trainingType) return false
          if (filters.picId !== 'all' && r.picId !== filters.picId) return false
          if (filters.dateFrom && r.expectedDate < filters.dateFrom) return false
          if (filters.dateTo && r.expectedDate > filters.dateTo) return false
          return true
        })
      },
    }),
    {
      name: 'kappabel-training-requests',
    }
  )
)
