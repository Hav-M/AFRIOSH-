export function SectionBanner({
  eyebrow,
  title,
  description,
  number,
  image,
  objectPosition = 'center center',
  sectionBg = 'rgba(6,14,103,1)',
}) {
  return (
    <div className="relative h-[400px] w-full overflow-hidden">
      {/* Background image */}
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition }}
      />

      {/* Left-heavy gradient — text reads on left, image visible on right */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(6,14,103,0.99) 28%, rgba(6,14,103,0.88) 46%, rgba(6,14,103,0.52) 65%, rgba(6,14,103,0.08) 100%)',
        }}
      />

      {/* Dot-grid texture on right half */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[55%]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.055) 1.5px, transparent 1.5px)',
          backgroundSize: '22px 22px',
          maskImage: 'linear-gradient(to left, black 0%, transparent 80%)',
          WebkitMaskImage: 'linear-gradient(to left, black 0%, transparent 80%)',
        }}
      />

      {/* Bottom blend into section body */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-20"
        style={{ background: `linear-gradient(to bottom, transparent, ${sectionBg})` }}
      />

      {/* Content */}
      <div className="relative z-10 flex h-full items-center">
        <div className="mx-auto flex w-full max-w-[1420px] items-center gap-8 px-6 lg:px-10">

          {/* Large faded number watermark */}
          {number && (
            <span
              className="hidden select-none font-['Unbounded'] text-[108px] font-black leading-none xl:block"
              style={{ color: 'rgba(255,255,255,0.032)' }}
            >
              {number}
            </span>
          )}

          {/* Orange left-border text block */}
          <div className="border-l-[3px] border-[#fa7304] pl-8">
            {eyebrow && (
              <div className="mb-4 flex items-center gap-3">
                <div className="size-[5px] rounded-full bg-[#fa7304]" />
                <span className="text-[10px] font-black uppercase tracking-[0.38em] text-[#fa7304]/75">
                  {eyebrow}
                </span>
              </div>
            )}
            <h2 className="font-['Unbounded'] text-[32px] font-bold leading-tight text-white sm:text-[42px]">
              {title}
            </h2>
            {description && (
              <p className="mt-3 max-w-[520px] text-[14px] leading-relaxed text-[#c7dbf4]/65">
                {description}
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
