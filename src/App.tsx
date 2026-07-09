import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LandingPage } from '@/pages/public/LandingPage'
import { BookingPage } from '@/pages/public/BookingPage'
import { ManageAppointmentPage } from '@/pages/public/ManageAppointmentPage'
import { MyAppointmentsPage } from '@/pages/public/MyAppointmentsPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { RegisterBusinessPage } from '@/pages/auth/RegisterBusinessPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { AppointmentsPage } from '@/pages/admin/AppointmentsPage'
import { ServicesPage } from '@/pages/admin/ServicesPage'
import { StaffPage } from '@/pages/admin/StaffPage'
import { StaffDetailPage } from '@/pages/admin/StaffDetailPage'
import { ClientsPage } from '@/pages/admin/ClientsPage'

export default function App() {
  return (
    <Routes>
      {/* Inicio (marketing) */}
      <Route path="/" element={<LandingPage />} />

      {/* Autenticación */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterBusinessPage />} />
      <Route path="/crear-cuenta" element={<RegisterPage />} />
      <Route path="/cita/:token" element={<ManageAppointmentPage />} />

      {/* Público: reserva por UUID de empresa + citas del cliente */}
      <Route element={<PublicLayout />}>
        <Route path="/reservar/:identifier" element={<BookingPage />} />
        <Route
          path="/mis-citas"
          element={
            <ProtectedRoute>
              <MyAppointmentsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Panel de administración (scoped por empresa) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['Admin', 'Staff']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="citas" element={<AppointmentsPage />} />
        <Route path="servicios" element={<ServicesPage />} />
        <Route path="personal" element={<StaffPage />} />
        <Route path="personal/:id" element={<StaffDetailPage />} />
        <Route path="clientes" element={<ClientsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
