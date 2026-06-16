import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Clock,
  User,
  MapPin,
  Calendar,
  DollarSign,
  Users,
  Paperclip,
  Send,
  Building,
  Tag,
  FileText,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PriorityBadge } from '@/components/shared/StatusBadge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useTrainingRequestStore } from '@/stores/trainingRequestStore'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { employees } from '@/data/employees'
import { formatDate, formatDateTime, formatRelative, formatCurrency, formatFileSize, getInitials, getTrainingTypeLabel } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import { RequestStatus } from '@/types'

const statusFlow: RequestStatus[] = [
  'draft', 'submitted', 'manager_approval', 'training_review', 'assigned', 'in_progress', 'completed'
]

const statusLabels: Record<RequestStatus, string> = {
  draft: 'Draft',
  submitted: 'Diajukan',
  manager_approval: 'Approval Manager',
  training_review: 'Review Training',
  assigned: 'Ditugaskan',
  in_progress: 'Sedang Berjalan',
  completed: 'Selesai',
  rejected: 'Ditolak',
}

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { requests, updateRequest } = useTrainingRequestStore()
  const { user } = useAuthStore()
  const { addToast } = useUIStore()

  const request = useMemo(() => requests.find((r) => r.id === id), [requests, id])

  const [comment, setComment] = useState('')
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [approveDialogOpen, setApproveDialogOpen] = useState(false)
  const [approveComment, setApproveComment] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <FileText className="h-12 w-12 text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">Request tidak ditemukan</h3>
        <p className="text-sm text-gray-500 mt-1">Request yang Anda cari mungkin sudah dihapus atau tidak tersedia</p>
        <Button className="mt-4" onClick={() => navigate('/requests')}>
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Kembali ke Daftar
        </Button>
      </div>
    )
  }

  const currentStepIdx = statusFlow.indexOf(request.status)
  const canApprove = ['submitted', 'manager_approval', 'training_review'].includes(request.status)

  const handleApprove = async () => {
    if (!user) return
    setIsProcessing(true)
    await new Promise((r) => setTimeout(r, 600))

    const nextStatus: Record<string, RequestStatus> = {
      submitted: 'manager_approval',
      manager_approval: 'training_review',
      training_review: 'assigned',
      assigned: 'in_progress',
      in_progress: 'completed',
    }

    updateRequest(request.id, {
      status: nextStatus[request.status] ?? request.status,
      approvals: request.approvals.map((a, idx) =>
        idx === 0 ? { ...a, status: 'approved', comment: approveComment, timestamp: new Date().toISOString() } : a
      ),
      activityLog: [
        ...request.activityLog,
        {
          id: `act-${Date.now()}`,
          action: 'approved',
          description: `Disetujui oleh ${user.name}`,
          userId: user.id,
          userName: user.name,
          timestamp: new Date().toISOString(),
        },
      ],
      comments: approveComment
        ? [...request.comments, {
            id: `cmt-${Date.now()}`,
            authorId: user.id,
            authorName: user.name,
            authorRole: user.role,
            content: approveComment,
            createdAt: new Date().toISOString(),
            isInternal: false,
          }]
        : request.comments,
    })

    addToast({ title: 'Request disetujui', type: 'success' })
    setApproveDialogOpen(false)
    setApproveComment('')
    setIsProcessing(false)
  }

  const handleReject = async () => {
    if (!user || !rejectReason.trim()) return
    setIsProcessing(true)
    await new Promise((r) => setTimeout(r, 600))

    updateRequest(request.id, {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectionReason: rejectReason,
      approvals: request.approvals.map((a, idx) =>
        idx === 0 ? { ...a, status: 'rejected', comment: rejectReason, timestamp: new Date().toISOString() } : a
      ),
      activityLog: [
        ...request.activityLog,
        {
          id: `act-${Date.now()}`,
          action: 'rejected',
          description: `Ditolak oleh ${user.name}: ${rejectReason}`,
          userId: user.id,
          userName: user.name,
          timestamp: new Date().toISOString(),
        },
      ],
    })

    addToast({ title: 'Request ditolak', type: 'error' })
    setRejectDialogOpen(false)
    setRejectReason('')
    setIsProcessing(false)
  }

  const handleAddComment = async () => {
    if (!comment.trim() || !user) return
    setIsProcessing(true)
    await new Promise((r) => setTimeout(r, 300))

    updateRequest(request.id, {
      comments: [
        ...request.comments,
        {
          id: `cmt-${Date.now()}`,
          authorId: user.id,
          authorName: user.name,
          authorRole: user.role,
          content: comment.trim(),
          createdAt: new Date().toISOString(),
          isInternal: false,
        },
      ],
    })
    addToast({ title: 'Komentar ditambahkan', type: 'success' })
    setComment('')
    setIsProcessing(false)
  }

  const participantEmployees = employees.filter((e) => request.participants.includes(e.id))

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate('/requests')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-gray-500">{request.requestNumber}</span>
              <StatusBadge status={request.status} />
              <PriorityBadge priority={request.priority} />
            </div>
            <h1 className="text-xl font-bold text-gray-900">{request.title}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Diajukan oleh {request.requesterName} · {formatDate(request.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {canApprove && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => setRejectDialogOpen(true)}
              >
                <XCircle className="h-4 w-4 mr-1.5" />
                Tolak
              </Button>
              <Button size="sm" onClick={() => setApproveDialogOpen(true)}>
                <CheckCircle2 className="h-4 w-4 mr-1.5" />
                Setujui
              </Button>
            </>
          )}
          {request.status === 'rejected' && (
            <Button variant="outline" size="sm" onClick={() => updateRequest(request.id, { status: 'draft' })}>
              <RotateCcw className="h-4 w-4 mr-1.5" />
              Revisi
            </Button>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      {request.status !== 'rejected' && (
        <Card>
          <CardContent className="py-4 px-6">
            <div className="flex items-center">
              {statusFlow.map((s, idx) => {
                const isDone = idx < currentStepIdx
                const isCurrent = idx === currentStepIdx
                return (
                  <div key={s} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors',
                          isDone
                            ? 'bg-emerald-500 text-white'
                            : isCurrent
                            ? 'bg-gray-900 text-white ring-4 ring-gray-900/10'
                            : 'bg-gray-100 text-gray-400'
                        )}
                      >
                        {isDone ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </div>
                      <span
                        className={cn(
                          'text-[10px] mt-1 text-center leading-tight max-w-[70px]',
                          isCurrent ? 'font-semibold text-gray-900' : isDone ? 'text-emerald-600' : 'text-gray-400'
                        )}
                      >
                        {statusLabels[s]}
                      </span>
                    </div>
                    {idx < statusFlow.length - 1 && (
                      <div className={cn('flex-1 h-0.5 mx-1 mt-[-14px]', idx < currentStepIdx ? 'bg-emerald-400' : 'bg-gray-200')} />
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="xl:col-span-2 space-y-4">
          <Tabs defaultValue="detail">
            <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 mb-4">
              {[
                { value: 'detail', label: 'Detail' },
                { value: 'comments', label: `Komentar (${request.comments.length})` },
                { value: 'activity', label: 'Log Aktivitas' },
                { value: 'approvals', label: 'Approval' },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-gray-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2 text-sm"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="detail">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Deskripsi</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{request.description}</p>
                  </div>
                  {request.objectives.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">Tujuan Training</h3>
                      <ul className="space-y-1.5">
                        {request.objectives.map((obj, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                            {obj}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {request.rejectionReason && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h3 className="text-sm font-semibold text-red-700 mb-1">Alasan Penolakan</h3>
                      <p className="text-sm text-red-600">{request.rejectionReason}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="comments">
              <Card>
                <CardContent className="p-6 space-y-4">
                  {request.comments.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Belum ada komentar</p>
                    </div>
                  ) : (
                    request.comments.map((cmt) => (
                      <div key={cmt.id} className="flex gap-3">
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarFallback className="text-xs bg-gray-200 text-gray-700">
                            {getInitials(cmt.authorName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-gray-900">{cmt.authorName}</span>
                            <span className="text-xs text-gray-400">{formatRelative(cmt.createdAt)}</span>
                          </div>
                          <p className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">{cmt.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                  <Separator />
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs bg-gray-900 text-white">
                        {getInitials(user?.name ?? 'U')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Tulis komentar..."
                        rows={3}
                      />
                      <Button size="sm" onClick={handleAddComment} disabled={!comment.trim() || isProcessing}>
                        <Send className="h-3.5 w-3.5 mr-1.5" />
                        Kirim
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity">
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {[...request.activityLog].reverse().map((log, idx) => (
                      <div key={log.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <Clock className="h-3.5 w-3.5 text-gray-500" />
                          </div>
                          {idx < request.activityLog.length - 1 && (
                            <div className="w-px h-full bg-gray-100 mt-2 mb-0 flex-1" />
                          )}
                        </div>
                        <div className="pb-4">
                          <p className="text-sm font-medium text-gray-900">{log.description}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-500">{log.userName}</span>
                            <span className="text-xs text-gray-300">·</span>
                            <span className="text-xs text-gray-400">{formatDateTime(log.timestamp)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="approvals">
              <Card>
                <CardContent className="p-6 space-y-4">
                  {request.approvals.sort((a, b) => a.order - b.order).map((appr) => (
                    <div key={appr.id} className="flex items-start gap-4 p-4 rounded-lg border">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                          appr.status === 'approved' ? 'bg-emerald-100' :
                          appr.status === 'rejected' ? 'bg-red-100' : 'bg-gray-100'
                        )}
                      >
                        {appr.status === 'approved' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : appr.status === 'rejected' ? (
                          <XCircle className="h-4 w-4 text-red-600" />
                        ) : (
                          <Clock className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{appr.approverName}</p>
                            <p className="text-xs text-gray-500">{appr.approverRole}</p>
                          </div>
                          <Badge
                            variant={appr.status === 'approved' ? 'success' : appr.status === 'rejected' ? 'destructive' : 'secondary'}
                          >
                            {appr.status === 'approved' ? 'Disetujui' : appr.status === 'rejected' ? 'Ditolak' : 'Menunggu'}
                          </Badge>
                        </div>
                        {appr.comment && (
                          <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded px-3 py-2">{appr.comment}</p>
                        )}
                        {appr.timestamp && (
                          <p className="text-xs text-gray-400 mt-1">{formatDateTime(appr.timestamp)}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-4">
          {/* Request Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Informasi Request</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { icon: Building, label: 'Departemen', value: request.department },
                { icon: Tag, label: 'Tipe Training', value: getTrainingTypeLabel(request.trainingType) },
                { icon: MapPin, label: 'Lokasi', value: request.location },
                { icon: Calendar, label: 'Tgl Rencana', value: formatDate(request.expectedDate) },
                { icon: DollarSign, label: 'Budget', value: formatCurrency(request.budget) },
                { icon: Users, label: 'Peserta', value: `${request.participantCount} orang` },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <item.icon className="h-3.5 w-3.5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">{item.label}</p>
                    <p className="text-sm font-medium text-gray-700">{item.value}</p>
                  </div>
                </div>
              ))}
              {request.vendor && (
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-3.5 w-3.5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Vendor</p>
                    <p className="text-sm font-medium text-gray-700">{request.vendor}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Participants */}
          {participantEmployees.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Peserta</CardTitle>
                  <Badge variant="secondary">{participantEmployees.length}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {participantEmployees.map((emp) => (
                    <div key={emp.id} className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-[10px] bg-gray-200 text-gray-700">
                          {getInitials(emp.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-xs font-medium text-gray-700">{emp.name}</p>
                        <p className="text-[10px] text-gray-400">{emp.position}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Attachments */}
          {request.attachments.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Lampiran</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {request.attachments.map((att) => (
                  <div key={att.id} className="flex items-center gap-2 p-2 rounded-lg border hover:bg-gray-50 cursor-pointer">
                    <Paperclip className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">{att.name}</p>
                      <p className="text-[10px] text-gray-400">{formatFileSize(att.size)}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Setujui Training Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Anda akan menyetujui request <strong>{request.title}</strong>.</p>
            <div>
              <Label>Komentar (opsional)</Label>
              <Textarea
                value={approveComment}
                onChange={(e) => setApproveComment(e.target.value)}
                placeholder="Tambahkan catatan persetujuan..."
                rows={3}
                className="mt-1.5"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>Batal</Button>
            <Button onClick={handleApprove} disabled={isProcessing}>
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              {isProcessing ? 'Memproses...' : 'Setujui'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tolak Training Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Anda akan menolak request <strong>{request.title}</strong>.</p>
            <div>
              <Label>Alasan Penolakan <span className="text-red-500">*</span></Label>
              <Textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Jelaskan alasan penolakan..."
                rows={3}
                className="mt-1.5"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>Batal</Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!rejectReason.trim() || isProcessing}
            >
              <XCircle className="h-4 w-4 mr-1.5" />
              {isProcessing ? 'Memproses...' : 'Tolak Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
