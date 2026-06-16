import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Bell, Shield, Palette, Save } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { PageHeader } from '@/components/shared/PageHeader'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitials } from '@/utils/formatters'

export function SettingsPage() {
  const { user } = useAuthStore()
  const { addToast } = useUIStore()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')

  const handleSave = () => {
    addToast({ title: 'Pengaturan disimpan', description: 'Perubahan berhasil disimpan', type: 'success' })
  }

  const notifSettings = [
    { label: 'Request Disetujui', desc: 'Notifikasi saat request training Anda disetujui', enabled: true },
    { label: 'Request Ditolak', desc: 'Notifikasi saat request training Anda ditolak', enabled: true },
    { label: 'Perlu Approval', desc: 'Notifikasi saat ada request yang memerlukan approval', enabled: true },
    { label: 'Training Akan Dimulai', desc: 'Pengingat 2 hari sebelum training dimulai', enabled: false },
    { label: 'Laporan Bulanan', desc: 'Ringkasan bulanan aktivitas training', enabled: false },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-3xl">
      <PageHeader title="Settings" description="Kelola preferensi dan pengaturan akun Anda" />

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile" className="gap-1.5"><User className="h-3.5 w-3.5" />Profil</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5"><Bell className="h-3.5 w-3.5" />Notifikasi</TabsTrigger>
          <TabsTrigger value="appearance" className="gap-1.5"><Palette className="h-3.5 w-3.5" />Tampilan</TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5"><Shield className="h-3.5 w-3.5" />Keamanan</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Informasi Profil</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg bg-gray-900 text-white">
                    {getInitials(user?.name ?? 'U')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <Button variant="outline" size="sm">Ganti Foto</Button>
                  <p className="text-xs text-gray-500 mt-1">JPG atau PNG, maksimal 2MB</p>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nama Lengkap</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-1.5" />
                </div>
                <div>
                  <Label>Departemen</Label>
                  <Input value={user?.department ?? ''} disabled className="mt-1.5 bg-gray-50" />
                </div>
                <div>
                  <Label>Jabatan</Label>
                  <Input value={user?.position ?? ''} disabled className="mt-1.5 bg-gray-50" />
                </div>
              </div>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-1.5" />
                Simpan Perubahan
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Preferensi Notifikasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {notifSettings.map((setting, idx) => (
                <div key={idx} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{setting.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{setting.desc}</p>
                  </div>
                  <button
                    onClick={() => addToast({ title: 'Preferensi diperbarui', type: 'success' })}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      setting.enabled ? 'bg-gray-900' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                      setting.enabled ? 'translate-x-4.5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="mt-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Tampilan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Bahasa</Label>
                <Select defaultValue="id">
                  <SelectTrigger className="mt-1.5 w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="id">Bahasa Indonesia</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Zona Waktu</Label>
                <Select defaultValue="wib">
                  <SelectTrigger className="mt-1.5 w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wib">WIB (UTC+7)</SelectItem>
                    <SelectItem value="wita">WITA (UTC+8)</SelectItem>
                    <SelectItem value="wit">WIT (UTC+9)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Format Tanggal</Label>
                <Select defaultValue="dmy">
                  <SelectTrigger className="mt-1.5 w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                    <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                    <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-1.5" />
                Simpan
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Keamanan Akun</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Password Saat Ini</Label>
                <Input type="password" placeholder="••••••••" className="mt-1.5" />
              </div>
              <div>
                <Label>Password Baru</Label>
                <Input type="password" placeholder="••••••••" className="mt-1.5" />
              </div>
              <div>
                <Label>Konfirmasi Password Baru</Label>
                <Input type="password" placeholder="••••••••" className="mt-1.5" />
              </div>
              <Button onClick={() => addToast({ title: 'Password berhasil diubah', type: 'success' })}>
                <Save className="h-4 w-4 mr-1.5" />
                Ubah Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
