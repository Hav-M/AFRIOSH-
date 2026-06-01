export function PageIntro({ title, children }) {
  return (
    <section className="mx-auto max-w-[1420px] px-4 py-12 sm:px-8 sm:py-16 lg:px-10">
      <div className="relative px-6 sm:px-10">
        <div
          className="pointer-events-none absolute bottom-0 left-0 top-0 w-2.5 bg-[#e2eaf4]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 top-0 w-2.5 bg-[#e2eaf4]"
          aria-hidden
        />

        <h2 className="font-['Unbounded'] text-[25px] font-bold tracking-wide text-white">{title}</h2>
        <div className="mt-8 max-w-none space-y-6 text-base leading-relaxed text-[#c7dbf4]">
          {children}
        </div>
      </div>
    </section>
  )
}
