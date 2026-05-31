import { HardHat, Handshake, GraduationCap, Zap, TrendingUp, Users, ClipboardCheck } from 'lucide-react'

export function AboutSection() {
  return (
    <section className="w-full bg-[#060E67]">
      {/* Top Header Section with Background Appearance */}
      <div className="relative h-[420px] w-full overflow-hidden">
        {/* Background Image / Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#060E67]/75 via-[#060E67]/80 to-[#060E67] z-10" />
        <img 
          src="/src/assets/tyu.png" 
          alt="About backdrop" 
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-25" 
        />
        
        {/* Decorative line accent (right side) */}
        <div className="absolute right-0 top-0 h-full w-1 bg-gradient-to-b from-white/30 via-white/10 to-transparent z-20" />
        
        <div className="relative z-20 flex h-full flex-col items-center justify-center text-center px-10">
          <h2 className="text-[56px] font-black tracking-[0.02em] text-white uppercase leading-tight" style={{ fontFamily: 'Unbounded, sans-serif', letterSpacing: '-0.01em' }}>
            KNOW MORE ABOUT US
          </h2>
          <p className="mt-8 text-[20px] text-white/70 font-light tracking-wide" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300 }}>
            Get to know about who we are and what we do
          </p>
        </div>
      </div>

      {/* Main Content Section */}
      <div className="relative mx-auto max-w-[1420px] px-10 py-28">
        {/* Decorative Dot Pattern (Left side) */}
        <div className="absolute left-0 top-20 opacity-15 hidden lg:block">
           <svg width="80" height="500" viewBox="0 0 80 500">
             <pattern id="dotPatternMain" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
               <circle cx="2" cy="2" r="1.2" fill="white" />
             </pattern>
             <rect width="80" height="500" fill="url(#dotPatternMain)" />
           </svg>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          {/* Left: Text Content */}
          <div className="relative z-10">
            <h3 className="text-[44px] font-black text-white mb-12 leading-tight" style={{ fontFamily: 'Unbounded, sans-serif', letterSpacing: '-0.01em' }}>
              Your Safety Partner
            </h3>
            <div className="space-y-7 text-[18px] text-white/80 leading-[1.8] font-light">
              <p>
                <span className="text-[#fa7304] font-extrabold">African Occupational Safety (Afriosh)</span> recently emerged from a shared vision among a group of experienced professionals who recognized the growing need for specialized occupational safety and health expertise in the ever-evolving global workforce. As industries continue to face new challenges and regulatory changes, there was a clear demand for a training and consulting institute that could provide both <strong className="text-white font-semibold">in-depth knowledge and practical solutions</strong> to ensure the health, safety, and well-being of workers in every sector.
              </p>
              <p>
                Our team is composed of <strong className="text-white font-semibold">experienced professionals with decades of hands-on expertise in the field of occupational health and safety</strong>. We are committed to delivering <strong className="text-white font-semibold">high-quality training programs, comprehensive consulting services, and tailored solutions</strong> that empower organizations to not only meet regulatory requirements but also exceed industry standards.
              </p>
            </div>
          </div>

          {/* Right: Image section with dots */}
          <div className="relative h-[550px] flex items-center justify-center">
            {/* Dot Pattern Decoration Top Right */}
            <div className="absolute -right-20 -top-12 z-0 opacity-30 hidden lg:block">
              <svg width="180" height="180" viewBox="0 0 180 180">
                <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="4" cy="4" r="2.5" fill="white" />
                </pattern>
                <rect width="180" height="180" fill="url(#dots)" />
              </svg>
            </div>
            
            {/* Dot Pattern Decoration Bottom Left */}
            <div className="absolute -left-20 -bottom-12 z-0 opacity-30 hidden lg:block">
              <svg width="180" height="180" viewBox="0 0 180 180">
                <pattern id="dots2" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="4" cy="4" r="2.5" fill="white" />
                </pattern>
                <rect width="180" height="180" fill="url(#dots2)" />
              </svg>
            </div>

            {/* Main Image Container */}
            <div className="relative z-10 w-full h-full overflow-hidden rounded-[32px]">
              {/* Image Border/Frame */}
              <div className="absolute inset-0 border-[14px] border-white/10 rounded-[32px] z-20" />
              
              {/* Shadow Effect */}
              <div className="absolute inset-0 rounded-[32px] shadow-2xl" style={{ boxShadow: '0px 20px 60px rgba(0, 0, 0, 0.5)' }} />
              
              {/* Image */}
              <img 
                src="https://picsum.photos/seed/afriosh-about/1000/800" 
                alt="Business handshake" 
                className="w-full h-full object-cover rounded-[32px]"
              />
              
              {/* Overlay Gradient for depth */}
              <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-transparent rounded-[32px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Mission, Vision, Core Values Section - Precise Figma Match */}
      <div className="relative mx-auto max-w-[1420px] px-10 py-12 mb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
          {/* Mission Card */}
          <div 
            className="flex flex-col p-12 transition-all duration-300"
            style={{
              width: '430px',
              height: '561px',
              borderRadius: '5px',
              border: '1px solid #081284',
              boxShadow: '0px 4px 40px 0px #00000061',
              background: 'radial-gradient(99.88% 96.08% at 29.3% 30.04%, #081284 0%, #060F6E 44.8%, #02041E 100%)',
              opacity: 1
            }}
          >
            <div className="mb-14">
              <div className="text-[54px] font-black text-white leading-none mb-4" style={{ fontFamily: 'Unbounded, sans-serif' }}>01.</div>
              <h4 className="text-2xl font-black text-white uppercase tracking-widest" style={{ fontFamily: 'Unbounded, sans-serif' }}>Mission</h4>
            </div>
            <p className="text-[17px] text-white/90 leading-relaxed font-light" style={{ fontFamily: "'Inter', sans-serif" }}>
              To provide expert training and consulting services that promote occupational health and safety standards. We are dedicated to empowering organizations to protect their workforce, reduce risks, and cultivate a culture of safety that results in sustainable operational success.
            </p>
          </div>

          {/* Vision Card */}
          <div 
            className="flex flex-col p-12 transition-all duration-300"
            style={{
              width: '430px',
              height: '561px',
              borderRadius: '5px',
              border: '1px solid #081284',
              boxShadow: '0px 4px 40px 0px #00000061',
              background: 'radial-gradient(99.88% 96.08% at 29.3% 30.04%, #081284 0%, #060F6E 44.8%, #02041E 100%)',
              opacity: 1
            }}
          >
            <div className="mb-14">
              <div className="text-[54px] font-black text-white leading-none mb-4" style={{ fontFamily: 'Unbounded, sans-serif' }}>02.</div>
              <h4 className="text-2xl font-black text-white uppercase tracking-widest" style={{ fontFamily: 'Unbounded, sans-serif' }}>Vision</h4>
            </div>
            <p className="text-[17px] text-white/90 leading-relaxed font-light" style={{ fontFamily: "'Inter', sans-serif" }}>
              To create a world where every workplace is safe, healthy, and conducive to the well-being of all employees.
            </p>
          </div>

          {/* Core Values Card */}
          <div 
            className="flex flex-col p-12 transition-all duration-300 overflow-y-auto"
            style={{
              width: '430px',
              height: '561px',
              borderRadius: '5px',
              border: '1px solid #081284',
              boxShadow: '0px 4px 40px 0px #00000061',
              background: 'radial-gradient(99.88% 96.08% at 29.3% 30.04%, #081284 0%, #060F6E 44.8%, #02041E 100%)',
              opacity: 1
            }}
          >
            <div className="mb-10 flex-shrink-0">
              <div className="text-[54px] font-black text-white leading-none mb-4" style={{ fontFamily: 'Unbounded, sans-serif' }}>03.</div>
              <h4 className="text-2xl font-black text-white uppercase tracking-widest" style={{ fontFamily: 'Unbounded, sans-serif' }}>Core Values</h4>
            </div>
            <ul className="space-y-4">
              <li className="flex items-center gap-4 text-[16px] text-white font-medium">
                <HardHat className="w-7 h-7 text-white flex-shrink-0" />
                Safety First
              </li>
              <li className="flex items-center gap-4 text-[16px] text-white font-medium">
                <Handshake className="w-7 h-7 text-white flex-shrink-0" />
                Integrity
              </li>
              <li className="flex items-center gap-4 text-[16px] text-white font-medium">
                <GraduationCap className="w-7 h-7 text-white flex-shrink-0" />
                Excellence
              </li>
              <li className="flex items-center gap-4 text-[16px] text-white font-medium">
                <Zap className="w-7 h-7 text-white flex-shrink-0" />
                Empowerment
              </li>
              <li className="flex items-center gap-4 text-[16px] text-white font-medium">
                <TrendingUp className="w-7 h-7 text-white flex-shrink-0" />
                Continuous Improvement
              </li>
              <li className="flex items-center gap-4 text-[16px] text-white font-medium">
                <Users className="w-7 h-7 text-white flex-shrink-0" />
                Collaboration
              </li>
              <li className="flex items-center gap-4 text-[16px] text-white font-medium">
                <ClipboardCheck className="w-7 h-7 text-white flex-shrink-0" />
                Commitment to Compliance
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}