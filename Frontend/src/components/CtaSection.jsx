import { Link } from 'react-router-dom'
import { assets } from '../constants/figmaAssets.js'

export function CtaSection() {
  return (
    <section className="relative w-full overflow-hidden bg-[#060e67]">
      <div className="relative min-h-[320px] w-full">
        <img src={assets.ctaBg} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060e67] via-[#060e67]/72 to-[#060e67]/0" />

        <div className="relative z-10 mx-auto flex max-w-[1420px] flex-col gap-10 px-6 py-16 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-['Unbounded'] text-2xl font-bold leading-snug tracking-wide text-white sm:text-[30px]">
              BUILD A SAFER, STRONGER WORKPLACE TODAY
            </h2>
            <p className="mt-6 max-w-lg text-lg text-[#c7dbf4]">
              Partner with experienced professionals dedicated to protecting your workforce and
              elevating your safety standards.
            </p>
            <p className="mt-4 text-lg italic text-[#c7dbf4]">
              Led by experts with decades of real-world occupational safety experience
            </p>
          </div>

          <div className="flex flex-wrap gap-5">
            <a
              href="#"
              className="inline-flex h-[66px] min-w-[204px] items-center justify-center rounded-[11px] bg-[#fa7304] px-8 text-xl font-semibold text-white transition hover:bg-[#e86600]"
            >
              GET CERTIFIED
            </a>
            <Link
              to="/contact"
              className="inline-flex h-[66px] min-w-[236px] items-center justify-center rounded-[11px] border border-[#fa7304] px-8 text-xl font-semibold text-white transition hover:bg-white/10"
            >
              CONTACT US
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
