import { Link } from 'react-router-dom'
import { Search, ChevronDown } from 'lucide-react'
import { SectionHeader } from './ui/SectionHeader.jsx'
import { ServiceCard } from './ui/ServiceCard.jsx'
import { assets } from '../constants/figmaAssets.js'

const trainingServices = [
  { title: 'HAZARD IDENTIFICATION AND RISK MANAGEMENT', image: assets.training.hazard },
  { title: 'FIRE SAFETY', image: assets.training.fire },
  { title: 'WORK AT HEIGHTS', image: assets.training.heights },
  { title: 'CONFINED SPACE ENTRY', image: assets.training.confined },
  { title: 'EMERGENCY EVACUATION PROCEDURES', image: assets.training.evacuation },
  { title: 'INCIDENT INVESITGATION', image: assets.training.incident },
  { title: 'OH&S MANAGEMNT SYSTEM', image: assets.training.ohs },
  { title: 'CONFINED SPACE ENTRY', image: assets.training.confined2 },
]

const consultingServices = [
  { title: 'HAZOP/CHAZOP', image: assets.consulting.hazop },
  { title: 'HEALTH AND SAFETY MANAGEMNT', image: assets.consulting.health },
  { title: 'FIRE EQUIPMENT INSPECTION AND MAINTENANCE', image: assets.consulting.fireEquip },
  { title: 'FIRE RISK MANAGEMNT', image: assets.consulting.fireRisk },
]

const filters = ['All', 'Latest', 'Pricing', 'Location', 'Rooms']

function SectionTitle({ children }) {
  return (
    <div className="mb-8 flex items-center gap-6">
      <h3 className="shrink-0 font-['Unbounded'] text-xl font-medium tracking-wide text-white sm:text-[25px]">
        {children}
      </h3>
      <div className="h-px flex-1 bg-white/25" />
    </div>
  )
}

export function WhatWeOfferSection() {
  return (
    <section id="services" className="w-full scroll-mt-24 bg-[#060e67]">
      <div className="relative h-[203px] w-full overflow-hidden">
        <img src={assets.aboutBanner} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(0.19deg, rgb(6, 14, 103) 26.1%, rgba(6, 14, 103, 0.77) 65%, rgba(6, 14, 103, 0.05) 100%)',
          }}
        />
        <div className="relative z-10 flex h-full items-center justify-center px-6">
          <SectionHeader
            title="WHAT WE OFFER"
            subtitle="Get to know about who we are and what we do"
          />
        </div>
      </div>

      <div className="mx-auto max-w-[1420px] px-6 py-12 sm:px-10 sm:py-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex h-[51px] flex-1 items-center gap-3 rounded-[24px] bg-[#e8f2ff] px-4 lg:max-w-[701px]">
            <Search size={22} className="shrink-0 text-[#060e67]/50" />
            <input
              type="search"
              placeholder="location, price, type"
              className="min-w-0 flex-1 bg-transparent text-lg italic text-[#060e67] placeholder:text-[#a9b4c2]/90 outline-none"
            />
            <button
              type="button"
              className="shrink-0 rounded-full px-4 text-lg font-medium text-[#060e67] hover:text-[#fa7304]"
            >
              SEARCH
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-lg font-medium text-white">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`rounded-full px-4 py-1.5 transition ${
                  filter === 'All' ? 'bg-[#fa7304] text-white' : 'hover:text-[#fa7304]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <SectionTitle>TRAINING SERVICES</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {trainingServices.map((service, i) => (
              <ServiceCard key={`${service.title}-${i}`} {...service} />
            ))}
          </div>
          <Link
            to="/training-services"
            className="mt-8 inline-flex items-center gap-2 text-base font-medium text-[#fa7304] hover:underline"
          >
            SEE MORE
            <ChevronDown size={20} className="-rotate-90" />
          </Link>
        </div>

        <div id="consulting-services" className="mt-20 scroll-mt-24">
          <SectionTitle>CONSULTING SERVICES</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {consultingServices.map((service) => (
              <ServiceCard key={service.title} {...service} />
            ))}
          </div>
          <Link
            to="/consulting-services"
            className="mt-8 inline-flex items-center gap-2 text-base font-medium text-[#fa7304] hover:underline"
          >
            SEE MORE
            <ChevronDown size={20} className="-rotate-90" />
          </Link>
        </div>
      </div>
    </section>
  )
}
