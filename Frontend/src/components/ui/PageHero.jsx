function DotPattern({ className, patternId }) {
  return (
    <svg
      className={className}
      width="177"
      height="142"
      viewBox="0 0 177 142"
      fill="none"
      aria-hidden
    >
      <pattern id={patternId} x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="2.5" fill="white" fillOpacity="0.85" />
      </pattern>
      <rect width="177" height="142" fill={`url(#${patternId})`} />
    </svg>
  )
}

export function PageHero({ title, subtitle, imageSrc, imageClassName = 'object-[center_20%]' }) {
  const patternId = `hero-dots-${title.replace(/\s+/g, '-').toLowerCase().slice(0, 20)}`

  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative min-h-[488px] w-full">
        <img
          src={imageSrc}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${imageClassName}`}
        />
        <div className="absolute inset-0 bg-[#c7dbf4]/50" />

        <DotPattern
          patternId={`${patternId}-left`}
          className="pointer-events-none absolute left-4 top-36 hidden opacity-90 sm:block lg:left-12"
        />
        <DotPattern
          patternId={`${patternId}-right`}
          className="pointer-events-none absolute right-4 top-28 hidden opacity-90 sm:block lg:right-12"
        />

        <div className="relative z-10 mx-auto flex min-h-[488px] max-w-[920px] flex-col items-center justify-end px-6 pb-14 pt-[200px] text-center sm:pt-[210px]">
          <h1 className="font-['Unbounded'] text-[28px] font-bold leading-tight tracking-wide text-[#060e67] sm:text-[36px] lg:text-[40px]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-lg text-[#060e67] sm:text-[26px]">{subtitle}</p>
          )}
        </div>
      </div>
    </section>
  )
}
