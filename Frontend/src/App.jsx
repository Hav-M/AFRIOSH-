import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { TrainingServicesPage } from './pages/TrainingServicesPage.jsx'
import { ConsultingServicesPage } from './pages/ConsultingServicesPage.jsx'
import { NetworkingPage } from './pages/NetworkingPage.jsx'
import { AboutPage } from './pages/AboutPage.jsx'
import { ContactPage } from './pages/ContactPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/training-services" element={<TrainingServicesPage />} />
          <Route path="/consulting-services" element={<ConsultingServicesPage />} />
          <Route path="/networking" element={<NetworkingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}

export default App
