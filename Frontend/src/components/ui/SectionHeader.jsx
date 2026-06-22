export function SectionHeader({ title, subtitle, className = '' }) {
  return (
    <div className={`text-center ${className}`}>
      <h2 className="font-display text-[32px] font-bold tracking-wide text-[#ecf2ff] sm:text-[40px]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-lg text-sky sm:text-[26px]">{subtitle}</p>
      )}
    </div>
  )
}
