import { RequestStatus, Priority, TrainingType, Department } from '@/types'
import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'

export function formatDate(date: string | Date, fmt = 'dd MMM yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return '-'
  return format(d, fmt, { locale: id })
}

export function formatDateTime(date: string | Date): string {
  return formatDate(date, 'dd MMM yyyy, HH:mm')
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return '-'
  return formatDistanceToNow(d, { addSuffix: true, locale: id })
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function getStatusLabel(status: RequestStatus): string {
  const labels: Record<RequestStatus, string> = {
    draft: 'Draft',
    submitted: 'Diajukan',
    manager_approval: 'Approval Manager',
    training_review: 'Review Training',
    assigned: 'Ditugaskan',
    in_progress: 'Sedang Berjalan',
    completed: 'Selesai',
    rejected: 'Ditolak',
  }
  return labels[status]
}

export function getPriorityLabel(priority: Priority): string {
  const labels: Record<Priority, string> = {
    low: 'Rendah',
    medium: 'Sedang',
    high: 'Tinggi',
    critical: 'Kritis',
  }
  return labels[priority]
}

export function getTrainingTypeLabel(type: TrainingType): string {
  const labels: Record<TrainingType, string> = {
    technical: 'Teknis',
    soft_skills: 'Soft Skills',
    leadership: 'Kepemimpinan',
    compliance: 'Kepatuhan',
    product: 'Produk',
    safety: 'Keselamatan',
    other: 'Lainnya',
  }
  return labels[type]
}

export function getDepartmentLabel(dept: Department): string {
  return dept
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

export function getStatusColor(status: RequestStatus): string {
  const colors: Record<RequestStatus, string> = {
    draft: 'bg-gray-100 text-gray-700',
    submitted: 'bg-blue-100 text-blue-700',
    manager_approval: 'bg-yellow-100 text-yellow-700',
    training_review: 'bg-purple-100 text-purple-700',
    assigned: 'bg-indigo-100 text-indigo-700',
    in_progress: 'bg-orange-100 text-orange-700',
    completed: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
  }
  return colors[status]
}

export function getPriorityColor(priority: Priority): string {
  const colors: Record<Priority, string> = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700',
  }
  return colors[priority]
}
