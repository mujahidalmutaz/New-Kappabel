import { useState, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search,
  Plus,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Eye,
  Trash2,
  MoreHorizontal,
  CheckSquare,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Checkbox } from '@/components/ui/checkbox'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PriorityBadge } from '@/components/shared/StatusBadge'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useTrainingRequestStore } from '@/stores/trainingRequestStore'
import { useUIStore } from '@/stores/uiStore'
import { formatDate, formatCurrency, getInitials, getTrainingTypeLabel } from '@/utils/formatters'
import { TrainingRequest, RequestStatus, Priority, Department, TrainingType } from '@/types'
import { ClipboardList } from 'lucide-react'

type SortField = 'requestNumber' | 'title' | 'requesterName' | 'expectedDate' | 'status' | 'priority' | 'budget'
type SortDir = 'asc' | 'desc'

export function RequestListPage() {
  const navigate = useNavigate()
  const { requests, filters, pagination, setFilters, setPagination, deleteRequest, getFilteredRequests } = useTrainingRequestStore()
  const { addToast } = useUIStore()

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [sortField, setSortField] = useState<SortField>('requestNumber')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [showFilters, setShowFilters] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filteredRequests = useMemo(() => getFilteredRequests(), [getFilteredRequests, filters, requests])

  const sortedRequests = useMemo(() => {
    return [...filteredRequests].sort((a, b) => {
      const aVal = a[sortField] ?? ''
      const bVal = b[sortField] ?? ''
      const cmp = String(aVal).localeCompare(String(bVal))
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [filteredRequests, sortField, sortDir])

  const paginatedRequests = useMemo(() => {
    const start = (pagination.page - 1) * pagination.pageSize
    return sortedRequests.slice(start, start + pagination.pageSize)
  }, [sortedRequests, pagination.page, pagination.pageSize])

  const totalPages = Math.ceil(filteredRequests.length / pagination.pageSize)

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const handleSelectAll = () => {
    if (selectedIds.length === paginatedRequests.length) setSelectedIds([])
    else setSelectedIds(paginatedRequests.map((r) => r.id))
  }

  const handleDelete = (id: string) => {
    deleteRequest(id)
    setDeleteId(null)
    addToast({ title: 'Request dihapus', type: 'success' })
  }

  const handleExport = () => {
    addToast({ title: 'Export berhasil', description: 'File CSV sedang diunduh', type: 'success' })
  }

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => v && v !== 'all' && v !== '' && k !== 'search').length

  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      className="flex items-center gap-1 hover:text-gray-900 transition-colors whitespace-nowrap"
      onClick={() => handleSort(field)}
    >
      {label}
      <ArrowUpDown className={`h-3 w-3 ${sortField === field ? 'text-gray-900' : 'text-gray-300'}`} />
    </button>
  )

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <PageHeader title="Training Support Request" description="Kelola semua permintaan training karyawan">
        <Button onClick={() => navigate('/requests/new')} size="sm">
          <Plus className="h-4 w-4 mr-1.5" />
          Buat Request
        </Button>
      </PageHeader>

      {/* Filters Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            {/* Search + Actions */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Cari request, judul, pemohon..."
                  className="pl-9 h-9"
                  value={filters.search}
                  onChange={(e) => setFilters({ search: e.target.value })}
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                className={showFilters ? 'border-gray-900 text-gray-900' : ''}
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4 mr-1.5" />
                Filter
                {activeFilterCount > 0 && (
                  <Badge variant="default" className="ml-1.5 h-4 w-4 p-0 flex items-center justify-center text-[10px]">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-1.5" />
                Export
              </Button>
              {selectedIds.length > 0 && (
                <div className="flex items-center gap-2 ml-2 pl-2 border-l">
                  <span className="text-sm text-gray-600">{selectedIds.length} dipilih</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => {
                      selectedIds.forEach(deleteRequest)
                      setSelectedIds([])
                      addToast({ title: `${selectedIds.length} request dihapus`, type: 'success' })
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Hapus
                  </Button>
                </div>
              )}
            </div>

            {/* Filter Row */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap items-center gap-2 pt-2 border-t"
              >
                <Select value={filters.status} onValueChange={(v) => setFilters({ status: v as RequestStatus | 'all' })}>
                  <SelectTrigger className="h-8 w-40 text-xs">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="submitted">Diajukan</SelectItem>
                    <SelectItem value="manager_approval">Approval Manager</SelectItem>
                    <SelectItem value="training_review">Review Training</SelectItem>
                    <SelectItem value="assigned">Ditugaskan</SelectItem>
                    <SelectItem value="in_progress">Sedang Berjalan</SelectItem>
                    <SelectItem value="completed">Selesai</SelectItem>
                    <SelectItem value="rejected">Ditolak</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.priority} onValueChange={(v) => setFilters({ priority: v as Priority | 'all' })}>
                  <SelectTrigger className="h-8 w-36 text-xs">
                    <SelectValue placeholder="Prioritas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Prioritas</SelectItem>
                    <SelectItem value="low">Rendah</SelectItem>
                    <SelectItem value="medium">Sedang</SelectItem>
                    <SelectItem value="high">Tinggi</SelectItem>
                    <SelectItem value="critical">Kritis</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.department} onValueChange={(v) => setFilters({ department: v as Department | 'all' })}>
                  <SelectTrigger className="h-8 w-40 text-xs">
                    <SelectValue placeholder="Departemen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Dept</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Operations">Operations</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.trainingType} onValueChange={(v) => setFilters({ trainingType: v as TrainingType | 'all' })}>
                  <SelectTrigger className="h-8 w-40 text-xs">
                    <SelectValue placeholder="Tipe Training" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe</SelectItem>
                    <SelectItem value="technical">Teknis</SelectItem>
                    <SelectItem value="soft_skills">Soft Skills</SelectItem>
                    <SelectItem value="leadership">Kepemimpinan</SelectItem>
                    <SelectItem value="compliance">Kepatuhan</SelectItem>
                    <SelectItem value="product">Produk</SelectItem>
                    <SelectItem value="safety">Keselamatan</SelectItem>
                  </SelectContent>
                </Select>

                {activeFilterCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs text-gray-500"
                    onClick={() => setFilters({ status: 'all', priority: 'all', department: 'all', trainingType: 'all', picId: 'all', dateFrom: '', dateTo: '' })}
                  >
                    <X className="h-3.5 w-3.5 mr-1" />
                    Reset filter
                  </Button>
                )}
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>
          Menampilkan {paginatedRequests.length} dari {filteredRequests.length} request
          {filters.search && ` untuk "${filters.search}"`}
        </span>
        <Select
          value={String(pagination.pageSize)}
          onValueChange={(v) => setPagination({ pageSize: Number(v), page: 1 })}
        >
          <SelectTrigger className="h-7 w-24 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10 / hal</SelectItem>
            <SelectItem value="25">25 / hal</SelectItem>
            <SelectItem value="50">50 / hal</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        {paginatedRequests.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="Tidak ada request ditemukan"
            description="Coba ubah filter pencarian atau buat training request baru"
            action={{ label: 'Buat Request Baru', onClick: () => navigate('/requests/new') }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="pl-4 pr-2 py-3 text-left">
                    <Checkbox
                      checked={selectedIds.length === paginatedRequests.length && paginatedRequests.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <SortButton field="requestNumber" label="No. Request" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <SortButton field="title" label="Judul Training" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <SortButton field="requesterName" label="Pemohon" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Departemen
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <SortButton field="priority" label="Prioritas" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <SortButton field="status" label="Status" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <SortButton field="expectedDate" label="Tgl Rencana" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <SortButton field="budget" label="Budget" />
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedRequests.map((req) => (
                  <tr
                    key={req.id}
                    className={`hover:bg-gray-50/70 transition-colors ${selectedIds.includes(req.id) ? 'bg-blue-50/30' : ''}`}
                  >
                    <td className="pl-4 pr-2 py-3">
                      <Checkbox
                        checked={selectedIds.includes(req.id)}
                        onCheckedChange={(checked) => {
                          if (checked) setSelectedIds([...selectedIds, req.id])
                          else setSelectedIds(selectedIds.filter((id) => id !== req.id))
                        }}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-gray-500">{req.requestNumber}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 max-w-[280px]">
                        <div>
                          <button
                            className="text-sm font-medium text-gray-900 hover:text-blue-600 transition-colors text-left line-clamp-1"
                            onClick={() => navigate(`/requests/${req.id}`)}
                          >
                            {req.title}
                          </button>
                          <p className="text-xs text-gray-400">{getTrainingTypeLabel(req.trainingType)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 flex-shrink-0">
                          <AvatarFallback className="text-[10px] bg-gray-200 text-gray-700">
                            {getInitials(req.requesterName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-700">{req.requesterName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600">{req.department}</span>
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600">{formatDate(req.expectedDate)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-gray-700">{formatCurrency(req.budget)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/requests/${req.id}`)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Lihat Detail
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => setDeleteId(req.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Hapus
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Halaman {pagination.page} dari {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => setPagination({ page: pagination.page - 1 })}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1
              return (
                <Button
                  key={page}
                  variant={pagination.page === page ? 'default' : 'outline'}
                  size="sm"
                  className="w-9"
                  onClick={() => setPagination({ page })}
                >
                  {page}
                </Button>
              )
            })}
            {totalPages > 5 && <span className="text-gray-400 text-sm px-1">...</span>}
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= totalPages}
              onClick={() => setPagination({ page: pagination.page + 1 })}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Hapus Training Request"
        description="Apakah Anda yakin ingin menghapus request ini? Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        variant="destructive"
      />
    </motion.div>
  )
}
