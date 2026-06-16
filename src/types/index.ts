export type RequestStatus =
  | 'draft'
  | 'submitted'
  | 'manager_approval'
  | 'training_review'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'rejected'

export type Priority = 'low' | 'medium' | 'high' | 'critical'

export type TrainingType =
  | 'technical'
  | 'soft_skills'
  | 'leadership'
  | 'compliance'
  | 'product'
  | 'safety'
  | 'other'

export type Department =
  | 'HR'
  | 'Finance'
  | 'Marketing'
  | 'Engineering'
  | 'Operations'

export type Role = 'employee' | 'manager' | 'hr_admin' | 'training_admin'

export interface Employee {
  id: string
  name: string
  email: string
  department: Department
  position: string
  avatar?: string
  role: Role
  managerId?: string
  joinDate: string
  phone: string
}

export interface TrainingRequest {
  id: string
  requestNumber: string
  title: string
  department: Department
  requesterId: string
  requesterName: string
  trainingType: TrainingType
  priority: Priority
  status: RequestStatus
  expectedDate: string
  endDate?: string
  location: string
  budget: number
  description: string
  objectives: string[]
  participants: string[]
  participantCount: number
  attachments: Attachment[]
  approvals: Approval[]
  comments: Comment[]
  activityLog: ActivityLog[]
  picId?: string
  picName?: string
  createdAt: string
  updatedAt: string
  submittedAt?: string
  completedAt?: string
  rejectedAt?: string
  rejectionReason?: string
  vendor?: string
  trainingProvider?: string
}

export interface Attachment {
  id: string
  name: string
  size: number
  type: string
  url: string
  uploadedAt: string
  uploadedBy: string
}

export interface Approval {
  id: string
  approverId: string
  approverName: string
  approverRole: string
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested'
  comment?: string
  timestamp?: string
  order: number
}

export interface Comment {
  id: string
  authorId: string
  authorName: string
  authorRole: string
  content: string
  createdAt: string
  isInternal: boolean
}

export interface ActivityLog {
  id: string
  action: string
  description: string
  userId: string
  userName: string
  timestamp: string
  metadata?: Record<string, unknown>
}

export interface TrainingEvent {
  id: string
  title: string
  trainingRequestId?: string
  department: Department
  type: TrainingType
  startDate: string
  endDate: string
  location: string
  instructor: string
  maxParticipants: number
  enrolledParticipants: number
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
  description: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: string
  link?: string
  requestId?: string
}

export interface DashboardStats {
  totalRequests: number
  pendingApproval: number
  ongoingTraining: number
  completedTraining: number
  monthlyBudgetUsed: number
  monthlyBudgetTotal: number
  requestsByStatus: { status: RequestStatus; count: number }[]
  requestsByDepartment: { department: Department; count: number }[]
  requestsByMonth: { month: string; count: number; completed: number }[]
}

export interface FilterOptions {
  search: string
  status: RequestStatus | 'all'
  priority: Priority | 'all'
  department: Department | 'all'
  trainingType: TrainingType | 'all'
  picId: string | 'all'
  dateFrom: string
  dateTo: string
}

export interface PaginationOptions {
  page: number
  pageSize: number
  total: number
}

export interface User {
  id: string
  name: string
  email: string
  role: Role
  department: Department
  position: string
  avatar?: string
}
