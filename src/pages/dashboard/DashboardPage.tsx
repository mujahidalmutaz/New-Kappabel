import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ClipboardList,
  Clock,
  PlayCircle,
  CheckCircle2,
  Plus,
  ArrowRight,
  TrendingUp,
  Users,
  Calendar,
  AlertCircle,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { useTrainingRequestStore } from '@/stores/trainingRequestStore'
import { trainingEvents } from '@/data/training-events'
import { formatDate, formatCurrency, getInitials } from '@/utils/formatters'
import { TrainingRequest } from '@/types'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

const DEPT_COLORS = ['#1e293b', '#475569', '#94a3b8', '#cbd5e1', '#e2e8f0']

export function DashboardPage() {
  const { requests } = useTrainingRequestStore()
  const navigate = useNavigate()

  const stats = useMemo(() => {
    const total = requests.length
    const pending = requests.filter((r) =>
      ['submitted', 'manager_approval', 'training_review'].includes(r.status)
    ).length
    const ongoing = requests.filter((r) => r.status === 'in_progress').length
    const completed = requests.filter((r) => r.status === 'completed').length

    const byDept = ['HR', 'Finance', 'Marketing', 'Engineering', 'Operations'].map((dept) => ({
      name: dept,
      count: requests.filter((r) => r.department === dept).length,
    }))

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
    const byMonth = months.map((month, idx) => ({
      month,
      submitted: requests.filter((r) => {
        if (!r.submittedAt) return false
        return new Date(r.submittedAt).getMonth() === idx
      }).length,
      completed: requests.filter((r) => {
        if (!r.completedAt) return false
        return new Date(r.completedAt).getMonth() === idx
      }).length,
    }))

    const totalBudget = requests
      .filter((r) => !['draft', 'rejected'].includes(r.status))
      .reduce((sum, r) => sum + r.budget, 0)

    return { total, pending, ongoing, completed, byDept, byMonth, totalBudget }
  }, [requests])

  const recentRequests = useMemo(
    () => [...requests].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5),
    [requests]
  )

  const upcomingEvents = useMemo(() => trainingEvents.slice(0, 4), [])

  const statCards = [
    {
      title: 'Total Request',
      value: stats.total,
      icon: ClipboardList,
      description: 'Semua training request',
      color: 'text-gray-700',
      bg: 'bg-gray-100',
      change: '+12%',
    },
    {
      title: 'Menunggu Approval',
      value: stats.pending,
      icon: Clock,
      description: 'Perlu tindakan',
      color: 'text-amber-700',
      bg: 'bg-amber-100',
      change: '+3',
    },
    {
      title: 'Sedang Berjalan',
      value: stats.ongoing,
      icon: PlayCircle,
      description: 'Training aktif',
      color: 'text-blue-700',
      bg: 'bg-blue-100',
      change: '+2',
    },
    {
      title: 'Selesai',
      value: stats.completed,
      icon: CheckCircle2,
      description: 'Berhasil diselesaikan',
      color: 'text-emerald-700',
      bg: 'bg-emerald-100',
      change: '+8%',
    },
  ]

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Selamat datang kembali! Berikut ringkasan aktivitas training.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/calendar')}>
            <Calendar className="h-4 w-4 mr-1.5" />
            Kalender
          </Button>
          <Button size="sm" onClick={() => navigate('/requests/new')}>
            <Plus className="h-4 w-4 mr-1.5" />
            Buat Request
          </Button>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <motion.div key={card.title} variants={itemVariants}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-500 font-medium">{card.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
                    <p className="text-xs text-gray-400 mt-1">{card.description}</p>
                  </div>
                  <div className={`${card.bg} p-3 rounded-lg`}>
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-xs font-medium text-emerald-600">{card.change}</span>
                  <span className="text-xs text-gray-400">dari bulan lalu</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Monthly Trend */}
        <motion.div variants={itemVariants} className="xl:col-span-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Tren Request Bulanan</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={stats.byMonth} margin={{ top: 5, right: 10, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="gradSubmitted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e293b" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#1e293b" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Area type="monotone" dataKey="submitted" stroke="#1e293b" fill="url(#gradSubmitted)" strokeWidth={2} name="Diajukan" />
                  <Area type="monotone" dataKey="completed" stroke="#10b981" fill="url(#gradCompleted)" strokeWidth={2} name="Selesai" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Dept Distribution */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Per Departemen</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={stats.byDept}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    dataKey="count"
                    paddingAngle={2}
                  >
                    {stats.byDept.map((_, idx) => (
                      <Cell key={idx} fill={DEPT_COLORS[idx % DEPT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(value, name) => [`${value} request`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {stats.byDept.map((dept, idx) => (
                  <div key={dept.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: DEPT_COLORS[idx % DEPT_COLORS.length] }}
                      />
                      <span className="text-xs text-gray-600">{dept.name}</span>
                    </div>
                    <span className="text-xs font-medium text-gray-900">{dept.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Budget & Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Budget Card */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Budget Training</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Total Terpakai</span>
                  <span className="font-semibold">{formatCurrency(stats.totalBudget)}</span>
                </div>
                <Progress value={68} className="h-2" />
                <p className="text-xs text-gray-400 mt-1">68% dari anggaran tahunan</p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { label: 'Engineering', pct: 35 },
                  { label: 'Marketing', pct: 22 },
                  { label: 'Operations', pct: 18 },
                  { label: 'Finance', pct: 15 },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">{item.label}</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">{item.pct}%</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Aksi Cepat</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: 'Buat Training Request', icon: Plus, to: '/requests/new', desc: 'Ajukan kebutuhan training baru' },
                { label: 'Review Approval', icon: AlertCircle, to: '/requests?status=manager_approval', desc: `${stats.pending} request menunggu` },
                { label: 'Lihat Kalender', icon: Calendar, to: '/calendar', desc: 'Jadwal training mendatang' },
                { label: 'Laporan Bulanan', icon: TrendingUp, to: '/reports', desc: 'Analisis & statistik' },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.to)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left group"
                >
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 group-hover:bg-gray-200 transition-colors">
                    <action.icon className="h-4 w-4 text-gray-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{action.label}</p>
                    <p className="text-xs text-gray-500">{action.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                </button>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Upcoming */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Jadwal Mendatang</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => navigate('/calendar')}>
                Lihat semua <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.map((evt) => (
                <div key={evt.id} className="flex gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-100 flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-gray-700 leading-none">{formatDate(evt.startDate, 'dd')}</span>
                    <span className="text-[10px] text-gray-500 leading-none mt-0.5">{formatDate(evt.startDate, 'MMM')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{evt.title}</p>
                    <p className="text-xs text-gray-500">{evt.location}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Users className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-400">{evt.enrolledParticipants}/{evt.maxParticipants}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Aktivitas Terbaru</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => navigate('/requests')}>
              Lihat semua <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-gray-50">
              {recentRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center gap-4 py-3 hover:bg-gray-50 -mx-6 px-6 cursor-pointer transition-colors"
                  onClick={() => navigate(`/requests/${req.id}`)}
                >
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarFallback className="text-xs bg-gray-200 text-gray-700">
                      {getInitials(req.requesterName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{req.title}</p>
                    <p className="text-xs text-gray-500">{req.requesterName} · {req.department}</p>
                  </div>
                  <StatusBadge status={req.status} />
                  <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(req.expectedDate)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
