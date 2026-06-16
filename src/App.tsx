import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layouts/AppLayout'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { RequestListPage } from '@/pages/training-support-request/RequestListPage'
import { CreateRequestPage } from '@/pages/training-support-request/CreateRequestPage'
import { RequestDetailPage } from '@/pages/training-support-request/RequestDetailPage'
import { CalendarPage } from '@/pages/calendar/CalendarPage'
import { ReportsPage } from '@/pages/reports/ReportsPage'
import { MasterDataPage } from '@/pages/master-data/MasterDataPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="requests" element={<RequestListPage />} />
          <Route path="requests/new" element={<CreateRequestPage />} />
          <Route path="requests/:id" element={<RequestDetailPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="master-data" element={<MasterDataPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
