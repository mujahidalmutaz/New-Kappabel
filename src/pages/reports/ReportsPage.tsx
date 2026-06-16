import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp, TrendingDown, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/shared/PageHeader'
import { useTrainingRequestStore } from '@/stores/trainingRequestStore'
import { formatCurrency } from '@/utils/formatters'
import { useUIStore } from '@/stores/uiStore'

const COLORS = ['#1e293b', '#475569', '#64748b', '#94a3b8', '#cbd5e1']

export function ReportsPage() {
  const { requests } = useTrainingRequestStore()
  const { addToast } = useUIStore()

  const stats = useMemo(() => {
    const byStatus = [
      { name: 'Draft', value: requests.filter(r => r.status === 'draft').length, color: '#94a3b8' },
      { name: 'Diajukan', value: requests.filter(r => r.status === 'submitted').length, color: '#3b82f6' },
      { name: 'Sedang Berjalan', value: requests.filter(r => r.status === 'in_progress').length, color: '#f59e0b' },
      { name: 'Selesai', value: requests.filter(r => r.status === 'completed').length, color: '#10b981' },
      { name: 'Ditolak', value: requests.filter(r => r.status === 'rejected').length, color: '#ef4444' },
    ]

    const byDept = ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations'].map((dept) => ({
      name: dept,
      total: requests.filter(r => r.department === dept).length,
      completed: requests.filter(r => r.department === dept && r.status === 'completed').length,
      budget: requests.filter(r => r.department === dept).reduce((s, r) => s + r.budget, 0),
    }))

    const byType = ['technical', 'soft_skills', 'leadership', 'compliance', 'product', 'safety'].map(type => ({
      name: type === 'soft_skills' ? 'Soft Skills' : type === 'technical' ? 'Teknis' : type === 'leadership' ? 'Kepemimpinan' : type === 'compliance' ? 'Kepatuhan' : type === 'product' ? 'Produk' : 'Keselamatan',
      count: requests.filter(r => r.trainingType === type).length,
    }))

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
    const byMonth = months.map((month, idx) => ({
      month,
      diajukan: requests.filter(r => r.submittedAt && new Date(r.submittedAt).getMonth() === idx).length,
      selesai: requests.filter(r => r.completedAt && new Date(r.completedAt).getMonth() === idx).length,
      budget: requests.filter(r => r.submittedAt && new Date(r.submittedAt).getMonth() === idx).reduce((s, r) => s + r.budget / 1000000, 0),
    }))

    const totalBudget = requests.reduce((s, r) => s + r.budget, 0)
    const completionRate = Math.round((requests.filter(r => r.status === 'completed').length / Math.max(requests.length, 1)) * 100)
    const avgBudget = Math.round(totalBudget / Math.max(requests.length, 1))

    return { byStatus, byDept, byType, byMonth, totalBudget, completionRate, avgBudget }
  }, [requests])

  const kpiCards = [
    { label: 'Total Request', value: requests.length, change: '+12%', up: true },
    { label: 'Completion Rate', value: `${stats.completionRate}%`, change: '+5%', up: true },
    { label: 'Total Budget', value: formatCurrency(stats.totalBudget), change: '+8%', up: true },
    { label: 'Avg. Budget/Request', value: formatCurrency(stats.avgBudget), change: '-3%', up: false },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <PageHeader title="Reports & Analytics" description="Analisis dan statistik program training perusahaan">
        <Select defaultValue="2024">
          <SelectTrigger className="w-28 h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="2024">2024</SelectItem>
            <SelectItem value="2023">2023</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => addToast({ title: 'Laporan diunduh', type: 'success' })}>
          <Download className="h-4 w-4 mr-1.5" />
          Export PDF
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-5">
              <p className="text-xs text-gray-500 font-medium">{kpi.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{kpi.value}</p>
              <div className="flex items-center gap-1 mt-1.5">
                {kpi.up ? (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                )}
                <span className={`text-xs font-medium ${kpi.up ? 'text-emerald-600' : 'text-red-600'}`}>{kpi.change}</span>
                <span className="text-xs text-gray-400">YoY</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="department">Per Departemen</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Tren Bulanan</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={stats.byMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="diajukan" stroke="#1e293b" strokeWidth={2} dot={{ r: 3 }} name="Diajukan" />
                    <Line type="monotone" dataKey="selesai" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Selesai" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Distribusi Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={stats.byStatus} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                      {stats.byStatus.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {stats.byStatus.map((s) => (
                    <div key={s.name} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      <span className="text-xs text-gray-600">{s.name}: <strong>{s.value}</strong></span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="xl:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Request per Tipe Training</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={stats.byType} margin={{ left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#1e293b" radius={[4, 4, 0, 0]} name="Jumlah Request" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="department" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Perbandingan Antar Departemen</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.byDept} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="total" fill="#1e293b" radius={[4, 4, 0, 0]} name="Total Request" />
                  <Bar dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]} name="Selesai" />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {stats.byDept.map((dept) => (
                  <div key={dept.name} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-sm font-medium text-gray-700">{dept.name}</span>
                    <div className="flex items-center gap-6 text-sm">
                      <span className="text-gray-500">{dept.total} request</span>
                      <span className="text-emerald-600">{dept.completed} selesai</span>
                      <span className="text-gray-700 font-medium">{formatCurrency(dept.budget)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budget" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Budget Training per Bulan (Juta IDR)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.byMonth} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(v: number) => [`Rp ${v.toFixed(1)} Juta`, 'Budget']}
                  />
                  <Bar dataKey="budget" fill="#1e293b" radius={[4, 4, 0, 0]} name="Budget (Juta)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
