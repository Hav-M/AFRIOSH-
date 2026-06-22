import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { AdminRoute } from './components/auth/AdminRoute.jsx'
import { GuestRoute } from './components/auth/GuestRoute.jsx'

// Route components are code-split: each page (and the whole admin dashboard)
// loads on demand, so a first-time public visitor never downloads the admin bundle.
const named = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })))

const HomePage = named(() => import('./pages/HomePage.jsx'), 'HomePage')
const TrainingServicesPage = named(() => import('./pages/TrainingServicesPage.jsx'), 'TrainingServicesPage')
const ConsultingServicesPage = named(() => import('./pages/ConsultingServicesPage.jsx'), 'ConsultingServicesPage')
const NetworkingPage = named(() => import('./pages/NetworkingPage.jsx'), 'NetworkingPage')
const AboutPage = named(() => import('./pages/AboutPage.jsx'), 'AboutPage')
const ContactPage = named(() => import('./pages/ContactPage.jsx'), 'ContactPage')
const PPEPage = named(() => import('./pages/PPEPage.jsx'), 'PPEPage')
const ServiceDetailPage = named(() => import('./pages/ServiceDetailPage.jsx'), 'ServiceDetailPage')
const LoginPage = named(() => import('./pages/LoginPage.jsx'), 'LoginPage')

const DashboardLayout = named(() => import('./pages/admin/DashboardLayout.jsx'), 'DashboardLayout')
const DashboardOverviewPage = named(() => import('./pages/admin/DashboardOverviewPage.jsx'), 'DashboardOverviewPage')
const DashboardSettingsPage = named(() => import('./pages/admin/DashboardSettingsPage.jsx'), 'DashboardSettingsPage')
const DashboardCoursesPage = named(() => import('./pages/admin/training/DashboardCoursesPage.jsx'), 'DashboardCoursesPage')
const DashboardSessionsPage = named(() => import('./pages/admin/training/DashboardSessionsPage.jsx'), 'DashboardSessionsPage')
const DashboardEnrollmentsPage = named(() => import('./pages/admin/training/DashboardEnrollmentsPage.jsx'), 'DashboardEnrollmentsPage')
const DashboardPaymentsPage = named(() => import('./pages/admin/training/DashboardPaymentsPage.jsx'), 'DashboardPaymentsPage')

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy">
      <div className="size-10 animate-spin rounded-full border-4 border-white/15 border-t-accent" />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageFallback />}>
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
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
