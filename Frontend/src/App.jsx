import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx'
import { GuestRoute } from './components/auth/GuestRoute.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { TrainingServicesPage } from './pages/TrainingServicesPage.jsx'
import { ConsultingServicesPage } from './pages/ConsultingServicesPage.jsx'
import { NetworkingPage } from './pages/NetworkingPage.jsx'
import { AboutPage } from './pages/AboutPage.jsx'
import { ContactPage } from './pages/ContactPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { DashboardLayout } from './pages/admin/DashboardLayout.jsx'
import { DashboardOverviewPage } from './pages/admin/DashboardOverviewPage.jsx'
import { DashboardTrainingsPage } from './pages/admin/DashboardTrainingsPage.jsx'
import { DashboardSettingsPage } from './pages/admin/DashboardSettingsPage.jsx'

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
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverviewPage />} />
            <Route path="trainings" element={<DashboardTrainingsPage />} />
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
