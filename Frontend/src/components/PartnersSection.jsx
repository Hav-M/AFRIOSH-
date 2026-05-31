import { ArrowRight } from 'lucide-react'

export function PartnersSection() {
  return (
    <div className="w-full bg-[#060E67]">
      {/* Logos Bar - High contrast white bar with scrolling-like layout */}
      <div className="bg-white py-6 border-b border-gray-200">
        <div className="mx-auto max-w-[1420px] px-10">
          <div className="flex items-center justify-around gap-8">
            <div className="flex items-center gap-2 transform transition hover:scale-105">
              <span className="text-3xl font-black italic text-[#1a1a1a]">TopGear</span>
            </div>
            <div className="flex items-center gap-2 transform transition hover:scale-105">
              <span className="text-3xl font-bold tracking-widest text-[#003087]">NOKIA</span>
            </div>
            <div className="flex items-center gap-2 transform transition hover:scale-105">
              <span className="text-3xl font-extrabold text-[#E41B17]">Safaricom</span>
            </div>
            <div className="flex items-center gap-2 transform transition hover:scale-105 hidden md:flex">
              <span className="text-3xl font-black italic text-[#1a1a1a]">TopGear</span>
            </div>
            <div className="flex items-center gap-2 transform transition hover:scale-105 hidden md:flex">
              <span className="text-3xl font-bold tracking-widest text-[#003087]">NOKIA</span>
            </div>
            <div className="flex items-center gap-2 transform transition hover:scale-105 hidden lg:flex">
              <span className="text-3xl font-extrabold text-[#E41B17]">Safaricom</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section with the distinctive Blue Arc Glow */}
      <div className="relative py-28 px-10 overflow-hidden min-h-[700px] flex flex-col justify-center">
        {/* The "Blue Arc" Glow effect from the image */}
        <div 
          className="absolute right-[-10%] top-[20%] w-[1000px] h-[800px] opacity-40 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, #2563eb 0%, transparent 70%)',
            filter: 'blur(100px)',
            transform: 'rotate(-15deg) scaleX(1.5)',
            borderRadius: '50%'
          }}
        />
        
        <div className="relative z-10 mx-auto max-w-[1420px] w-full flex flex-col items-center">
          <h2 className="text-center">
            <span className="block text-[36px] sm:text-[48px] font-bold text-white mb-2" style={{ fontFamily: 'Unbounded, sans-serif' }}>
              Trusted by the best companies
            </span>
            <span className="block text-[28px] sm:text-[40px] text-white/50 font-light" style={{ fontFamily: 'Unbounded, sans-serif', fontWeight: '300' }}>
              of the world in the safety area and more
            </span>
          </h2>
          
          <p className="mt-8 max-w-2xl text-center text-xl text-white/80 font-light" style={{ fontFamily: "'Inter', sans-serif" }}>
            Learn why professionals trust our solutions to complete their safety journey.
          </p>
          
          <a
            href="#"
            className="mt-12 group inline-flex items-center gap-3 rounded-full bg-[#fa7304] px-10 py-4 text-sm font-black uppercase tracking-widest text-white transition-all hover:bg-[#e86600] border-2 border-transparent hover:border-white/20 shadow-lg shadow-[#fa7304]/20"
          >
            Read Testimonials
            <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
          </a>

          {/* Stats Grid - with the exact lines from Figma */}
          <div className="mt-32 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-16">
            <div className="flex flex-col items-center lg:items-start lg:pl-16 relative">
              <span className="text-[54px] font-bold text-[#fa7304] leading-none mb-4">50+</span>
              <span className="text-2xl text-white font-medium opacity-90">Projects completed</span>
            </div>
            
            <div className="flex flex-col items-center lg:items-start lg:pl-16 relative">
              {/* Vertical Divider for desktop */}
              <div className="hidden lg:block absolute left-0 top-0 bottom-0 w-px bg-white/20" />
              <span className="text-[54px] font-bold text-[#fa7304] leading-none mb-4">1K +</span>
              <span className="text-2xl text-white font-medium opacity-90">Happy Clients</span>
            </div>
            
            <div className="flex flex-col items-center lg:items-start lg:pl-16 relative">
              <div className="hidden lg:block absolute left-0 top-0 bottom-0 w-px bg-white/20" />
              <span className="text-[54px] font-bold text-[#fa7304] leading-none mb-4">1K +</span>
              <span className="text-2xl text-white font-medium opacity-90">Happy Clients</span>
            </div>
            
            <div className="flex flex-col items-center lg:items-start lg:pl-16 relative">
              <div className="hidden lg:block absolute left-0 top-0 bottom-0 w-px bg-white/20" />
              <span className="text-[54px] font-bold text-[#fa7304] leading-none mb-4">10+</span>
              <span className="text-2xl text-white font-medium opacity-90">Partnered companies</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}