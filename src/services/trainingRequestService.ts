import { TrainingRequest, RequestStatus } from '@/types'
import { trainingRequests } from '@/data/training-requests'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

let localRequests: TrainingRequest[] = [...trainingRequests]

export const trainingRequestService = {
  async getRequests(): Promise<TrainingRequest[]> {
    await delay(500)
    return [...localRequests]
  },

  async getRequestById(id: string): Promise<TrainingRequest | null> {
    await delay(300)
    return localRequests.find((r) => r.id === id) ?? null
  },

  async createRequest(data: Omit<TrainingRequest, 'id' | 'requestNumber' | 'createdAt' | 'updatedAt' | 'activityLog' | 'comments' | 'approvals'>): Promise<TrainingRequest> {
    await delay(500)
    const newRequest: TrainingRequest = {
      ...data,
      id: `req-${String(localRequests.length + 1).padStart(3, '0')}`,
      requestNumber: `TSR-2024-${String(localRequests.length + 1).padStart(4, '0')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activityLog: [
        {
          id: `act-new-1`,
          action: 'request_created',
          description: 'Training request dibuat',
          userId: data.requesterId,
          userName: data.requesterName,
          timestamp: new Date().toISOString(),
        },
      ],
      comments: [],
      approvals: [
        {
          id: `appr-new-1`,
          approverId: 'emp-006',
          approverName: 'Hendra Wijaya',
          approverRole: 'Direct Manager',
          status: 'pending',
          order: 1,
        },
        {
          id: `appr-new-2`,
          approverId: 'emp-021',
          approverName: 'Hadi Kurniawan',
          approverRole: 'Training Admin',
          status: 'pending',
          order: 2,
        },
      ],
    }
    localRequests = [newRequest, ...localRequests]
    return newRequest
  },

  async updateRequest(id: string, updates: Partial<TrainingRequest>): Promise<TrainingRequest> {
    await delay(400)
    const idx = localRequests.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error('Request not found')
    const updated = { ...localRequests[idx], ...updates, updatedAt: new Date().toISOString() }
    localRequests[idx] = updated
    return updated
  },

  async submitRequest(id: string): Promise<TrainingRequest> {
    await delay(500)
    return trainingRequestService.updateRequest(id, {
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    })
  },

  async approveRequest(id: string, approverId: string, approverName: string, comment?: string): Promise<TrainingRequest> {
    await delay(500)
    const request = localRequests.find((r) => r.id === id)
    if (!request) throw new Error('Request not found')

    const nextStatus: Record<RequestStatus, RequestStatus> = {
      draft: 'submitted',
      submitted: 'manager_approval',
      manager_approval: 'training_review',
      training_review: 'assigned',
      assigned: 'in_progress',
      in_progress: 'completed',
      completed: 'completed',
      rejected: 'rejected',
    }

    const updatedApprovals = request.approvals.map((a) =>
      a.approverId === approverId
        ? { ...a, status: 'approved' as const, comment, timestamp: new Date().toISOString() }
        : a
    )

    return trainingRequestService.updateRequest(id, {
      status: nextStatus[request.status],
      approvals: updatedApprovals,
      activityLog: [
        ...request.activityLog,
        {
          id: `act-${Date.now()}`,
          action: 'approved',
          description: `Disetujui oleh ${approverName}`,
          userId: approverId,
          userName: approverName,
          timestamp: new Date().toISOString(),
        },
      ],
    })
  },

  async rejectRequest(id: string, approverId: string, approverName: string, reason: string): Promise<TrainingRequest> {
    await delay(500)
    const request = localRequests.find((r) => r.id === id)
    if (!request) throw new Error('Request not found')

    const updatedApprovals = request.approvals.map((a) =>
      a.approverId === approverId
        ? { ...a, status: 'rejected' as const, comment: reason, timestamp: new Date().toISOString() }
        : a
    )

    return trainingRequestService.updateRequest(id, {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason,
      approvals: updatedApprovals,
      activityLog: [
        ...request.activityLog,
        {
          id: `act-${Date.now()}`,
          action: 'rejected',
          description: `Ditolak oleh ${approverName}: ${reason}`,
          userId: approverId,
          userName: approverName,
          timestamp: new Date().toISOString(),
        },
      ],
    })
  },

  async addComment(id: string, authorId: string, authorName: string, authorRole: string, content: string, isInternal = false): Promise<TrainingRequest> {
    await delay(300)
    const request = localRequests.find((r) => r.id === id)
    if (!request) throw new Error('Request not found')

    return trainingRequestService.updateRequest(id, {
      comments: [
        ...request.comments,
        {
          id: `cmt-${Date.now()}`,
          authorId,
          authorName,
          authorRole,
          content,
          createdAt: new Date().toISOString(),
          isInternal,
        },
      ],
    })
  },

  async deleteRequest(id: string): Promise<void> {
    await delay(400)
    localRequests = localRequests.filter((r) => r.id !== id)
  },
}
