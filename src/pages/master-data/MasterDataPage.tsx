import { motion } from 'framer-motion'
import { Users, Building, BookOpen, MapPin } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { employees } from '@/data/employees'
import { getInitials } from '@/utils/formatters'
import { useState } from 'react'

const ROLE_LABELS: Record<string, string> = {
  employee: 'Karyawan',
  manager: 'Manager',
  hr_admin: 'HR Admin',
  training_admin: 'Training Admin',
}

const ROLE_COLORS: Record<string, string> = {
  employee: 'bg-gray-100 text-gray-700',
  manager: 'bg-blue-100 text-blue-700',
  hr_admin: 'bg-purple-100 text-purple-700',
  training_admin: 'bg-orange-100 text-orange-700',
}

export function MasterDataPage() {
  const [search, setSearch] = useState('')
  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase()) ||
    e.department.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <PageHeader title="Master Data" description="Data referensi karyawan dan organisasi" />

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Karyawan', value: employees.length, icon: Users },
          { label: 'Departemen', value: 5, icon: Building },
          { label: 'Training Aktif', value: 12, icon: BookOpen },
          { label: 'Lokasi', value: 4, icon: MapPin },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                <stat.icon className="h-4 w-4 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="employees">
        <TabsList>
          <TabsTrigger value="employees">Karyawan</TabsTrigger>
          <TabsTrigger value="departments">Departemen</TabsTrigger>
        </TabsList>

        <TabsContent value="employees" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Daftar Karyawan ({filtered.length})</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Cari karyawan..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 h-8 text-sm"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase py-2 px-3">Karyawan</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase py-2 px-3">Jabatan</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase py-2 px-3">Departemen</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase py-2 px-3">Role</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase py-2 px-3">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((emp) => (
                      <tr key={emp.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-[10px] bg-gray-200 text-gray-700">
                                {getInitials(emp.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium text-gray-900">{emp.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-sm text-gray-600">{emp.position}</td>
                        <td className="py-2.5 px-3 text-sm text-gray-600">{emp.department}</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${ROLE_COLORS[emp.role]}`}>
                            {ROLE_LABELS[emp.role]}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-gray-500">{emp.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="departments" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {['Engineering', 'HR', 'Finance', 'Marketing', 'Operations'].map((dept) => {
              const deptEmps = employees.filter(e => e.department === dept)
              const managers = deptEmps.filter(e => e.role === 'manager')
              return (
                <Card key={dept}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">{dept}</h3>
                      <Badge variant="secondary">{deptEmps.length} orang</Badge>
                    </div>
                    {managers.map((mgr) => (
                      <div key={mgr.id} className="flex items-center gap-2 mb-3">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-[10px] bg-gray-900 text-white">{getInitials(mgr.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-xs font-medium text-gray-900">{mgr.name}</p>
                          <p className="text-[10px] text-gray-500">Department Head</p>
                        </div>
                      </div>
                    ))}
                    <div className="flex -space-x-1.5">
                      {deptEmps.slice(0, 6).map((emp) => (
                        <Avatar key={emp.id} className="h-6 w-6 border-2 border-white">
                          <AvatarFallback className="text-[9px] bg-gray-200 text-gray-700">{getInitials(emp.name)}</AvatarFallback>
                        </Avatar>
                      ))}
                      {deptEmps.length > 6 && (
                        <div className="h-6 w-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[9px] text-gray-600 font-medium">
                          +{deptEmps.length - 6}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
