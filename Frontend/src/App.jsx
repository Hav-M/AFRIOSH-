import { lazy, Suspense } from 'react'

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { ScrollToTop } from './components/ScrollToTop.jsx'
import { NavigationProgress } from './components/NavigationProgress.jsx'
import { AppLoader } from './components/ui/AppLoader.jsx'

import { AppLayout } from './layouts/AppLayout.jsx'

import { AuthProvider } from './context/AuthContext.jsx'

import { CatalogProvider } from './context/CatalogContext.jsx'

import { AdminRoute } from './components/auth/AdminRoute.jsx'

import { GuestRoute } from './components/auth/GuestRoute.jsx'

import { GuestHomeRoute } from './components/auth/GuestHomeRoute.jsx'

import { RequireAuth } from './components/auth/RequireAuth.jsx'

import { UserDashboardLayout } from './components/dashboard/UserDashboardLayout.jsx'

import { TrainerRoute } from './components/auth/TrainerRoute.jsx'

import { TrainerApprovedRoute } from './components/auth/TrainerApprovedRoute.jsx'

import { TRAINER_NAV, getTrainerPageTitle } from './pages/trainer/trainerNav.js'



const named = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })))



const HomePage = named(() => import('./pages/HomePage.jsx'), 'HomePage')

const TrainingServicesPage = named(() => import('./pages/TrainingServicesPage.jsx'), 'TrainingServicesPage')

const ConsultingServicesPage = named(() => import('./pages/ConsultingServicesPage.jsx'), 'ConsultingServicesPage')

const NetworkingPage = named(() => import('./pages/NetworkingPage.jsx'), 'NetworkingPage')

const AboutPage = named(() => import('./pages/AboutPage.jsx'), 'AboutPage')

const ContactPage = named(() => import('./pages/ContactPage.jsx'), 'ContactPage')

const VerifyCertificatePage = named(() => import('./pages/VerifyCertificatePage.jsx'), 'VerifyCertificatePage')

const PPEPage = named(() => import('./pages/PPEPage.jsx'), 'PPEPage')

const ServiceDetailPage = named(() => import('./pages/ServiceDetailPage.jsx'), 'ServiceDetailPage')

const LoginPage = named(() => import('./pages/LoginPage.jsx'), 'LoginPage')

const RegisterPage = named(() => import('./pages/RegisterPage.jsx'), 'RegisterPage')

const ForgotPasswordPage = named(() => import('./pages/ForgotPasswordPage.jsx'), 'ForgotPasswordPage')

const ResetPasswordPage = named(() => import('./pages/ResetPasswordPage.jsx'), 'ResetPasswordPage')



const AccountHomePage = named(() => import('./pages/account/AccountHomePage.jsx'), 'AccountHomePage')

const AccountProfilePage = named(() => import('./pages/account/AccountProfilePage.jsx'), 'AccountProfilePage')

const AccountSubmissionsPage = named(() => import('./pages/account/AccountSubmissionsPage.jsx'), 'AccountSubmissionsPage')



const DashboardLayout = named(() => import('./pages/admin/DashboardLayout.jsx'), 'DashboardLayout')

const DashboardOverviewPage = named(() => import('./pages/admin/DashboardOverviewPage.jsx'), 'DashboardOverviewPage')

const DashboardSettingsPage = named(() => import('./pages/admin/DashboardSettingsPage.jsx'), 'DashboardSettingsPage')

const DashboardCoursesPage = named(() => import('./pages/admin/training/DashboardCoursesPage.jsx'), 'DashboardCoursesPage')

const DashboardSessionsPage = named(() => import('./pages/admin/training/DashboardSessionsPage.jsx'), 'DashboardSessionsPage')

const DashboardEnrollmentsPage = named(() => import('./pages/admin/training/DashboardEnrollmentsPage.jsx'), 'DashboardEnrollmentsPage')

const DashboardFinancePage = named(() => import('./pages/admin/training/DashboardFinancePage.jsx'), 'DashboardFinancePage')

const DashboardPaymentMethodsPage = named(() => import('./pages/admin/training/DashboardPaymentMethodsPage.jsx'), 'DashboardPaymentMethodsPage')

const SubmissionsRoute = named(() => import('./pages/admin/submissions/SubmissionsRoute.jsx'), 'SubmissionsRoute')

const DashboardServicesPage = named(() => import('./pages/admin/catalog/DashboardServicesPage.jsx'), 'DashboardServicesPage')

const DashboardPpePage = named(() => import('./pages/admin/catalog/DashboardPpePage.jsx'), 'DashboardPpePage')

const DashboardUsersPage = named(() => import('./pages/admin/DashboardUsersPage.jsx'), 'DashboardUsersPage')

const DashboardTrainersPage = named(() => import('./pages/admin/certificates/DashboardTrainersPage.jsx'), 'DashboardTrainersPage')

const DashboardCertListsPage = named(() => import('./pages/admin/certificates/DashboardCertListsPage.jsx'), 'DashboardCertListsPage')

const DashboardCertReviewPage = named(() => import('./pages/admin/certificates/DashboardCertReviewPage.jsx'), 'DashboardCertReviewPage')

const DashboardCertIssuedPage = named(() => import('./pages/admin/certificates/DashboardCertIssuedPage.jsx'), 'DashboardCertIssuedPage')

const DashboardCertSettingsPage = named(() => import('./pages/admin/certificates/DashboardCertSettingsPage.jsx'), 'DashboardCertSettingsPage')

const TrainerHomePage = named(() => import('./pages/trainer/TrainerHomePage.jsx'), 'TrainerHomePage')

const TrainerNewTrainingPage = named(() => import('./pages/trainer/TrainerNewTrainingPage.jsx'), 'TrainerNewTrainingPage')

const TrainerTrainingsPage = named(() => import('./pages/trainer/TrainerTrainingsPage.jsx'), 'TrainerTrainingsPage')

const TrainerTrainingDetailPage = named(() => import('./pages/trainer/TrainerTrainingDetailPage.jsx'), 'TrainerTrainingDetailPage')



const LearnerHomePage = named(() => import('./pages/learner/LearnerHomePage.jsx'), 'LearnerHomePage')

const LearnerEnrollPage = named(() => import('./pages/learner/LearnerEnrollPage.jsx'), 'LearnerEnrollPage')

const LearnerEnrollmentDetailPage = named(() => import('./pages/learner/LearnerEnrollmentDetailPage.jsx'), 'LearnerEnrollmentDetailPage')



function PageFallback() {
  return <AppLoader variant="fullscreen" label="Preparing your experience" />
}



function App() {

  return (

    <BrowserRouter>
      <ScrollToTop />
      <NavigationProgress />
      <AuthProvider>

        <Suspense fallback={<PageFallback />}>

          <Routes>

            <Route path="/login" element={<GuestRoute><LoginPage portal="learner" /></GuestRoute>} />

            <Route path="/trainer/login" element={<GuestRoute><LoginPage portal="trainer" /></GuestRoute>} />

            <Route path="/dashboard/login" element={<GuestRoute><LoginPage portal="admin" /></GuestRoute>} />

            <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

            <Route path="/register/trainer" element={<GuestRoute><RegisterPage variant="trainer" /></GuestRoute>} />

            <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />

            <Route path="/reset-password" element={<ResetPasswordPage />} />



            <Route element={

              <RequireAuth>

                <CatalogProvider>

                  <UserDashboardLayout />

                </CatalogProvider>

              </RequireAuth>

            }>

              <Route path="/my-learning">

                <Route index element={<LearnerHomePage />} />

                <Route path="enroll" element={<LearnerEnrollPage />} />

                <Route path="training/:id" element={<LearnerEnrollmentDetailPage />} />

              </Route>

              <Route path="/account">

                <Route index element={<AccountHomePage />} />

                <Route path="profile" element={<AccountProfilePage />} />

                <Route path="submissions" element={<AccountSubmissionsPage />} />

              </Route>

            </Route>



            <Route element={
              <TrainerRoute>
                <UserDashboardLayout nav={TRAINER_NAV} label="Trainer Area" getTitle={getTrainerPageTitle} />
              </TrainerRoute>
            }>

              <Route path="/trainer">

                <Route index element={<TrainerHomePage />} />

                <Route path="new" element={<TrainerApprovedRoute><TrainerNewTrainingPage /></TrainerApprovedRoute>} />

                <Route path="trainings" element={<TrainerApprovedRoute><TrainerTrainingsPage /></TrainerApprovedRoute>} />

                <Route path="trainings/:id" element={<TrainerApprovedRoute><TrainerTrainingDetailPage /></TrainerApprovedRoute>} />

                <Route path="profile" element={<AccountProfilePage />} />

              </Route>

            </Route>



            <Route path="/dashboard" element={<AdminRoute><DashboardLayout /></AdminRoute>}>

              <Route index element={<DashboardOverviewPage />} />

              <Route path="training/courses" element={<DashboardCoursesPage />} />

              <Route path="training/sessions" element={<DashboardSessionsPage />} />

              <Route path="training/enrollments" element={<DashboardEnrollmentsPage />} />

              <Route path="training/finance" element={<DashboardFinancePage />} />
              <Route path="training/payments" element={<DashboardFinancePage />} />

              <Route path="training/payment-methods" element={<DashboardPaymentMethodsPage />} />

              <Route path="submissions/:type" element={<SubmissionsRoute />} />

              <Route path="catalog/services" element={<DashboardServicesPage />} />

              <Route path="catalog/ppe" element={<DashboardPpePage />} />

              <Route path="users" element={<DashboardUsersPage />} />

              <Route path="certificates/trainers" element={<DashboardTrainersPage />} />

              <Route path="certificates/lists" element={<DashboardCertListsPage />} />

              <Route path="certificates/review" element={<DashboardCertReviewPage />} />

              <Route path="certificates/settings" element={<DashboardCertSettingsPage />} />

              <Route path="certificates/issued" element={<DashboardCertIssuedPage />} />

              <Route path="trainings" element={<Navigate to="/dashboard/training/enrollments" replace />} />

              <Route path="settings" element={<DashboardSettingsPage />} />

            </Route>



            <Route path="/*" element={

              <CatalogProvider>

                <AppLayout>

                  <Routes>

                    <Route path="/" element={<GuestHomeRoute><HomePage /></GuestHomeRoute>} />

                    <Route path="/training-services" element={<TrainingServicesPage />} />

                    <Route path="/consulting-services" element={<ConsultingServicesPage />} />

                    <Route path="/networking" element={<NetworkingPage />} />

                    <Route path="/about" element={<AboutPage />} />

                    <Route path="/contact" element={<ContactPage />} />

                    <Route path="/verify" element={<VerifyCertificatePage />} />

                    <Route path="/verify/:code" element={<VerifyCertificatePage />} />

                    <Route path="/ppe" element={<PPEPage />} />

                    <Route path="/training/:id" element={<ServiceDetailPage type="training" />} />

                    <Route path="/consulting/:id" element={<ServiceDetailPage type="consulting" />} />

                    <Route path="*" element={<Navigate to="/" replace />} />

                  </Routes>

                </AppLayout>

              </CatalogProvider>

            } />

          </Routes>

        </Suspense>

      </AuthProvider>

    </BrowserRouter>

  )

}



export default App

