import { Link } from 'react-router-dom'
import { ChevronDown, Search } from 'lucide-react'
import { SectionBanner } from './ui/SectionBanner.jsx'
import { ServiceCard } from './ui/ServiceCard.jsx'
import { trainingCatalog, consultingCatalog } from '../constants/serviceCatalog.js'

const filters = ['All', 'Latest', 'Pricing', 'Location', 'Rooms']

function SectionTitle({ children }) {
  return (
    <div className="mb-8 flex items-center gap-6">
      <h3 className="shrink-0 font-['Unbounded'] text-xl font-medium tracking-wide text-[#060e67] sm:text-[25px]">
        {children}
      </h3>
      <div className="h-px flex-1 bg-[#060e67]/12" />
    </div>
  )
}

export function WhatWeOfferSection({ onGetCertified }) {
  return (
    <section id="services" className="w-full scroll-mt-24 bg-[#e8f2ff]">
      <SectionBanner
        image="/what.jpg"
        eyebrow="OUR SERVICES"
        title="WHAT WE OFFER"
        description="Comprehensive occupational safety training and consulting solutions for every industry."
        number="02"
        objectPosition="center top"
        sectionBg="rgb(232,242,255)"
      />

      <div className="mx-auto max-w-[1420px] px-6 py-12 sm:px-10 sm:py-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

          {/* Search bar */}
          <div className="flex h-[51px] flex-1 items-center gap-3 rounded-[24px] border border-[#c8d8ee] bg-white px-4 shadow-sm lg:max-w-[701px]">
            <Search size={22} className="shrink-0 text-[#060e67]/40" />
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

          {/* Filter pills */}
          <div className="flex flex-wrap items-center gap-3 text-[15px] font-medium text-[#060e67]/65">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`rounded-full px-4 py-1.5 transition ${
                  filter === 'All'
                    ? 'bg-[#fa7304] text-white shadow-sm'
                    : 'hover:bg-[#060e67]/8 hover:text-[#060e67]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Training Services */}
        <div className="mt-16">
          <SectionTitle>TRAINING SERVICES</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trainingCatalog.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                type="training"
                title={service.title}
                titleLines={service.titleLines}
                image={service.image}
                showHazardIcon={service.showHazardIcon}
                overlayOpacity={service.overlayOpacity}
                onRegister={onGetCertified}
                detail={{
                  duration: service.duration,
                  format: service.format,
                  level: service.level,
                  keyPoints: service.keyPoints,
                }}
              />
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

        {/* Consulting Services */}
        <div id="consulting-services" className="mt-20 scroll-mt-24">
          <SectionTitle>CONSULTING SERVICES</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {consultingCatalog.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                type="consulting"
                title={service.title}
                titleLines={service.titleLines}
                image={service.image}
                showHazardIcon={service.showHazardIcon}
                overlayOpacity={service.overlayOpacity}
                onRegister={onGetCertified}
                detail={{
                  duration: service.duration,
                  format: service.format,
                  level: service.level,
                  keyPoints: service.keyPoints,
                }}
              />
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
