import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Save,
  Send,
  Upload,
  X,
  Info,
  Plus,
  Minus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { PageHeader } from '@/components/shared/PageHeader'
import { useTrainingRequestStore } from '@/stores/trainingRequestStore'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { employees } from '@/data/employees'
import { Department, TrainingType, Priority } from '@/types'
import { cn } from '@/lib/utils'

const schema = z.object({
  title: z.string().min(5, 'Judul minimal 5 karakter').max(200, 'Judul maksimal 200 karakter'),
  department: z.string().min(1, 'Pilih departemen'),
  trainingType: z.string().min(1, 'Pilih tipe training'),
  priority: z.string().min(1, 'Pilih prioritas'),
  expectedDate: z.string().min(1, 'Pilih tanggal rencana'),
  endDate: z.string().optional(),
  location: z.string().min(1, 'Lokasi wajib diisi'),
  budget: z.string().min(1, 'Budget wajib diisi'),
  description: z.string().min(20, 'Deskripsi minimal 20 karakter'),
  vendor: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function CreateRequestPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { addRequest } = useTrainingRequestStore()
  const { addToast } = useUIStore()
  const [objectives, setObjectives] = useState<string[]>([''])
  const [participants, setParticipants] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDraft, setIsDraft] = useState(false)

  const { register, handleSubmit, control, formState: { errors }, watch } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      department: user?.department ?? '',
      priority: 'medium',
    },
  })

  const handleAddObjective = () => setObjectives([...objectives, ''])
  const handleRemoveObjective = (idx: number) => setObjectives(objectives.filter((_, i) => i !== idx))
  const handleObjectiveChange = (idx: number, value: string) => {
    const updated = [...objectives]
    updated[idx] = value
    setObjectives(updated)
  }

  const handleToggleParticipant = (id: string) => {
    setParticipants((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const onSubmit = async (data: FormValues, asDraft = false) => {
    setIsSubmitting(true)
    setIsDraft(asDraft)
    await new Promise((r) => setTimeout(r, 600))

    const newReq = {
      title: data.title,
      department: data.department as Department,
      requesterId: user?.id ?? 'emp-001',
      requesterName: user?.name ?? 'Unknown',
      trainingType: data.trainingType as TrainingType,
      priority: data.priority as Priority,
      status: (asDraft ? 'draft' : 'submitted') as any,
      expectedDate: data.expectedDate,
      endDate: data.endDate,
      location: data.location,
      budget: parseInt(data.budget.replace(/\D/g, ''), 10) || 0,
      description: data.description,
      objectives: objectives.filter(Boolean),
      participants,
      participantCount: participants.length,
      attachments: [],
      vendor: data.vendor,
      trainingProvider: data.vendor,
      submittedAt: asDraft ? undefined : new Date().toISOString(),
    }

    addRequest({
      ...newReq,
      id: `req-new-${Date.now()}`,
      requestNumber: `TSR-2024-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      approvals: [
        { id: 'a1', approverId: 'emp-006', approverName: 'Hendra Wijaya', approverRole: 'Direct Manager', status: 'pending', order: 1 },
        { id: 'a2', approverId: 'emp-021', approverName: 'Hadi Kurniawan', approverRole: 'Training Admin', status: 'pending', order: 2 },
      ],
      comments: [],
      activityLog: [
        {
          id: `act-${Date.now()}`,
          action: 'request_created',
          description: `Request ${asDraft ? 'disimpan sebagai draft' : 'diajukan'}`,
          userId: user?.id ?? 'emp-001',
          userName: user?.name ?? 'Unknown',
          timestamp: new Date().toISOString(),
        },
      ],
    })

    addToast({
      title: asDraft ? 'Draft tersimpan' : 'Request berhasil diajukan',
      description: asDraft ? 'Request disimpan sebagai draft' : 'Request akan segera diproses',
      type: 'success',
    })
    setIsSubmitting(false)
    navigate('/requests')
  }

  const locations = ['Jakarta Office', 'Surabaya Office', 'Online/Virtual', 'Bandung Training Center', 'Bali Resort', 'External Venue - Jakarta']
  const deptEmployees = employees.filter((e) => e.department === (watch('department') as Department))

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-4xl">
      <PageHeader title="Buat Training Request" description="Ajukan kebutuhan pelatihan untuk tim Anda">
        <Button variant="outline" size="sm" onClick={() => navigate('/requests')}>
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Kembali
        </Button>
      </PageHeader>

      <form onSubmit={handleSubmit((d) => onSubmit(d, false))} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Informasi Dasar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Judul Training <span className="text-red-500">*</span></Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="Contoh: Advanced React Development Workshop"
                className={cn('mt-1.5', errors.title && 'border-red-400')}
              />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Departemen <span className="text-red-500">*</span></Label>
                <Controller
                  name="department"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={cn('mt-1.5', errors.department && 'border-red-400')}>
                        <SelectValue placeholder="Pilih departemen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="HR">HR</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Marketing">Marketing</SelectItem>
                        <SelectItem value="Engineering">Engineering</SelectItem>
                        <SelectItem value="Operations">Operations</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department.message}</p>}
              </div>

              <div>
                <Label>Tipe Training <span className="text-red-500">*</span></Label>
                <Controller
                  name="trainingType"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={cn('mt-1.5', errors.trainingType && 'border-red-400')}>
                        <SelectValue placeholder="Pilih tipe" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technical">Teknis</SelectItem>
                        <SelectItem value="soft_skills">Soft Skills</SelectItem>
                        <SelectItem value="leadership">Kepemimpinan</SelectItem>
                        <SelectItem value="compliance">Kepatuhan</SelectItem>
                        <SelectItem value="product">Produk</SelectItem>
                        <SelectItem value="safety">Keselamatan</SelectItem>
                        <SelectItem value="other">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div>
                <Label>Prioritas <span className="text-red-500">*</span></Label>
                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder="Pilih prioritas" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Rendah</SelectItem>
                        <SelectItem value="medium">Sedang</SelectItem>
                        <SelectItem value="high">Tinggi</SelectItem>
                        <SelectItem value="critical">Kritis</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div>
                <Label>Vendor / Provider Training</Label>
                <Input {...register('vendor')} placeholder="Nama vendor atau penyelenggara" className="mt-1.5" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedule & Location */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Jadwal & Lokasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="expectedDate">Tanggal Mulai Rencana <span className="text-red-500">*</span></Label>
                <Input
                  id="expectedDate"
                  type="date"
                  {...register('expectedDate')}
                  className={cn('mt-1.5', errors.expectedDate && 'border-red-400')}
                  min={new Date().toISOString().split('T')[0]}
                />
                {errors.expectedDate && <p className="text-xs text-red-500 mt-1">{errors.expectedDate.message}</p>}
              </div>
              <div>
                <Label htmlFor="endDate">Tanggal Selesai</Label>
                <Input id="endDate" type="date" {...register('endDate')} className="mt-1.5" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Lokasi <span className="text-red-500">*</span></Label>
                <Controller
                  name="location"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={cn('mt-1.5', errors.location && 'border-red-400')}>
                        <SelectValue placeholder="Pilih lokasi" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((loc) => (
                          <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div>
                <Label htmlFor="budget">Budget (IDR) <span className="text-red-500">*</span></Label>
                <Input
                  id="budget"
                  {...register('budget')}
                  placeholder="Contoh: 15000000"
                  className={cn('mt-1.5', errors.budget && 'border-red-400')}
                />
                {errors.budget && <p className="text-xs text-red-500 mt-1">{errors.budget.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Description & Objectives */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Deskripsi & Tujuan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="description">Deskripsi Training <span className="text-red-500">*</span></Label>
              <Textarea
                id="description"
                {...register('description')}
                placeholder="Jelaskan latar belakang dan detail training yang dibutuhkan..."
                rows={4}
                className={cn('mt-1.5', errors.description && 'border-red-400')}
              />
              {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Tujuan Training</Label>
                <Button type="button" variant="ghost" size="sm" onClick={handleAddObjective} className="h-7 text-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Tambah
                </Button>
              </div>
              <div className="space-y-2">
                {objectives.map((obj, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input
                      value={obj}
                      onChange={(e) => handleObjectiveChange(idx, e.target.value)}
                      placeholder={`Tujuan ${idx + 1}`}
                      className="flex-1"
                    />
                    {objectives.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="h-10 w-10 flex-shrink-0" onClick={() => handleRemoveObjective(idx)}>
                        <Minus className="h-4 w-4 text-gray-400" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Participants */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Peserta Training</CardTitle>
              <Badge variant="secondary">{participants.length} dipilih</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500 mb-3">Pilih karyawan yang akan mengikuti training ini</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {employees.slice(0, 20).map((emp) => (
                <label
                  key={emp.id}
                  className={cn(
                    'flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors',
                    participants.includes(emp.id)
                      ? 'border-gray-900 bg-gray-50'
                      : 'border-gray-100 hover:border-gray-300'
                  )}
                >
                  <Checkbox
                    checked={participants.includes(emp.id)}
                    onCheckedChange={() => handleToggleParticipant(emp.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{emp.name}</p>
                    <p className="text-xs text-gray-500 truncate">{emp.position}</p>
                  </div>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attachment */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Lampiran</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer">
              <Upload className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-600">Drag & drop atau klik untuk upload</p>
              <p className="text-xs text-gray-400 mt-1">PDF, DOC, XLS hingga 10MB</p>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 pb-6">
          <Button type="button" variant="outline" onClick={() => navigate('/requests')}>
            Batal
          </Button>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleSubmit((d) => onSubmit(d, true))}
            >
              <Save className="h-4 w-4 mr-1.5" />
              {isDraft && isSubmitting ? 'Menyimpan...' : 'Simpan Draft'}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Send className="h-4 w-4 mr-1.5" />
              {!isDraft && isSubmitting ? 'Mengajukan...' : 'Ajukan Request'}
            </Button>
          </div>
        </div>
      </form>
    </motion.div>
  )
}
