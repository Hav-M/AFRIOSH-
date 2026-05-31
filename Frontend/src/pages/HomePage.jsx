import { Hero } from '../components/Hero.jsx'
import { Navbar } from '../components/Navbar.jsx'
import { PartnersSection } from '../components/PartnersSection.jsx'
import { AboutSection } from '../components/AboutSection.jsx'

export function HomePage() {
  return (
    <div>
      <Navbar />
      <Hero />
      <PartnersSection />
      <AboutSection />
    </div>
  )
}