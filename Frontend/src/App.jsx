import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { AdminRoute } from './components/auth/AdminRoute.jsx'
import { GuestRoute } from './components/auth/GuestRoute.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { TrainingServicesPage } from './pages/TrainingServicesPage.jsx'
import { ConsultingServicesPage } from './pages/ConsultingServicesPage.jsx'
import { NetworkingPage } from './pages/NetworkingPage.jsx'
import { AboutPage } from './pages/AboutPage.jsx'
import { ContactPage } from './pages/ContactPage.jsx'
import { PPEPage } from './pages/PPEPage.jsx'
import { ServiceDetailPage } from './pages/ServiceDetailPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { DashboardLayout } from './pages/admin/DashboardLayout.jsx'
import { DashboardOverviewPage } from './pages/admin/DashboardOverviewPage.jsx'
import { DashboardSettingsPage } from './pages/admin/DashboardSettingsPage.jsx'
import { DashboardCoursesPage } from './pages/admin/training/DashboardCoursesPage.jsx'
import { DashboardSessionsPage } from './pages/admin/training/DashboardSessionsPage.jsx'
import { DashboardEnrollmentsPage } from './pages/admin/training/DashboardEnrollmentsPage.jsx'
import { DashboardPaymentsPage } from './pages/admin/training/DashboardPaymentsPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <AdminRoute>
                <DashboardLayout />
              </AdminRoute>
            }
          >
            <Route index element={<DashboardOverviewPage />} />
            <Route path="training/courses" element={<DashboardCoursesPage />} />
            <Route path="training/sessions" element={<DashboardSessionsPage />} />
            <Route path="training/enrollments" element={<DashboardEnrollmentsPage />} />
            <Route path="training/payments" element={<DashboardPaymentsPage />} />
            <Route path="trainings" element={<Navigate to="/dashboard/training/enrollments" replace />} />
            <Route path="settings" element={<DashboardSettingsPage />} />
          </Route>

          <Route
            path="/*"
            element={
              <AppLayout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/training-services" element={<TrainingServicesPage />} />
                  <Route path="/consulting-services" element={<ConsultingServicesPage />} />
                  <Route path="/networking" element={<NetworkingPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/ppe" element={<PPEPage />} />
                  <Route path="/training/:id" element={<ServiceDetailPage type="training" />} />
                  <Route path="/consulting/:id" element={<ServiceDetailPage type="consulting" />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AppLayout>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
