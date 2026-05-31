export function Hero() {
  return (
    <section className="w-full">
      <div className="relative min-h-[660px] overflow-hidden bg-[#060e67]">
        <img
          src="/src/assets/tyu.png"
          alt="Workspace safety and training hero background"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[#060e67]/72" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060e67]/20 via-transparent to-[#060e67]/40" />

        <div className="relative z-10 mx-auto flex min-h-[660px] max-w-[1420px] flex-col items-center justify-center px-10 py-16 text-center text-white">
          <div className="mb-5 flex items-center gap-3 text-sm text-white/90">
            <span className="h-px w-8 bg-[#fa7304]" />
            <span>Trusted by industries, institutions, and safety professionals across Africa</span>
          </div>

          <h1 className="max-w-5xl text-[40px] font-black leading-[1.1] tracking-[-0.01em] sm:text-[52px] lg:text-[64px]">
            <span className="block text-white mb-2">Where Quality Meets</span>
            <span className="block text-[#fa7304] mb-2">Workspace safety in</span>
            <span className="block text-[#fa7304]">Africa</span>
          </h1>

          <p className="mt-8 max-w-4xl text-center text-white/80" style={{ fontFamily: "'Inter', sans-serif", fontWeight: '100', fontSize: '22px', lineHeight: '1.6', letterSpacing: '0.04em', textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            We advance occupational safety and health standards by supporting organizations,
            workers, and institutions to prevent injuries, protect wellbeing, and build safer
            workplaces.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <a
              href="#"
              className="inline-flex min-w-[132px] items-center justify-center rounded-lg bg-[#fa7304] px-7 py-4 text-sm font-extrabold uppercase text-white transition hover:bg-[#e86600]"
            >
              Get certified
            </a>
            <a
              href="#"
              className="inline-flex min-w-[170px] items-center justify-center rounded-lg border border-[#fa7304] bg-transparent px-7 py-4 text-sm font-extrabold uppercase text-white transition hover:bg-white/8"
            >
              Explore services
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}