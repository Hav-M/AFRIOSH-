import { AlertTriangle } from 'lucide-react'

export function ServiceCard({
  title,
  titleLines,
  image,
  showHazardIcon = false,
  overlayOpacity = 0.46,
  className = '',
}) {
  const lines = titleLines ?? (title ? [title] : [])

  return (
    <article
      className={`relative h-[378px] overflow-hidden rounded-[14px] ${className}`}
    >
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div
        className="absolute inset-0 rounded-[14px]"
        style={{ backgroundColor: `rgba(8, 18, 132, ${overlayOpacity})` }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-between p-6 text-center">
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-2">
          {showHazardIcon && (
            <AlertTriangle
              className="size-10 shrink-0 fill-yellow-400 text-yellow-500"
              strokeWidth={1.5}
              aria-hidden
            />
          )}
          <h3 className="font-['Unbounded'] text-base font-medium uppercase leading-snug tracking-wide text-white sm:text-lg">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h3>
        </div>
        <a
          href="#"
          className="inline-flex h-[41px] min-w-[143px] items-center justify-center rounded-[9px] border border-[#fa7304] px-6 text-sm font-semibold text-white transition hover:bg-[#fa7304]"
        >
          REGISTER
        </a>
      </div>
    </article>
  )
}
