import { assets } from '../constants/figmaAssets.js'

export function Hero({ onGetCertified }) {
  return (
    <section className="relative w-full overflow-hidden bg-[#060e67]">
      <div className="relative min-h-[617px] w-full">
        <img
          src={assets.heroBg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[#060e67]/62" />

        <div className="relative z-10 mx-auto flex min-h-[617px] max-w-[866px] flex-col items-center justify-center gap-9 px-6 py-20 text-center">
          <div className="flex items-center gap-4 text-lg text-[#f5f5f5]">
            <span className="h-px w-10 bg-[#fa7304]" aria-hidden />
            <span>Trusted by industries, institutions, and safety professionals across Africa</span>
          </div>

          <h1 className="font-['Unbounded'] text-[40px] font-extrabold leading-tight tracking-tight sm:text-[52px] lg:text-[64px]">
            <span className="block text-[#f5f5f5]">Where Quality Meets</span>
            <span className="mt-2 block text-[#fa7304]">Workspace safety in</span>
            <span className="block text-[#fa7304]">Africa</span>
          </h1>

          <p className="max-w-3xl text-xl leading-relaxed text-[#c7dbf4] sm:text-[26px]">
            We advance occupational safety and health standards by supporting organizations,
            workers, and institutions to prevent injuries, protect wellbeing, and build safer
            workplaces
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 pt-2">
            <button
              type="button"
              onClick={onGetCertified}
              className="inline-flex h-[53px] min-w-[204px] items-center justify-center rounded-[11px] bg-[#fa7304] px-8 text-base font-semibold uppercase text-white transition hover:bg-[#e86600]"
            >
              Get certified
            </button>
            <a
              href="#services"
              className="inline-flex h-[53px] min-w-[236px] items-center justify-center rounded-[11px] border border-[#fa7304] px-8 text-base font-semibold uppercase text-white transition hover:bg-white/10"
            >
              Explore services
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
