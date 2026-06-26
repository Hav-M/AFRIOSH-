import { useState, useMemo } from 'react'
import { useCatalog } from '../context/CatalogContext.jsx'
import { Phone, Mail, ArrowRight } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { PPEPageHero } from '../components/ppe/PPEPageHero.jsx'
import { PPECard } from '../components/ppe/PPECard.jsx'
import { PPEEnquiryDrawer } from '../components/ppe/PPEEnquiryDrawer.jsx'
import { PPE_CATEGORIES } from '../constants/ppeCatalog.js'
import { Reveal } from '../components/ui/Reveal.jsx'

// ── Filter Pill ───────────────────────────────────────────────────────────────
function Pill({ label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-bold transition-all duration-200 ${
        active
          ? 'border-accent bg-accent text-white shadow-[0_4px_14px_rgba(250,115,4,0.35)]'
          : 'border-white/12 bg-white/5 text-white/55 hover:border-white/25 hover:text-white/80'
      }`}
    >
      {label}
      {count !== undefined && (
        <span
          className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${
            active ? 'bg-white/20 text-white' : 'bg-white/8 text-white/65'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ onReset }) {
  return (
    <div className="col-span-full flex flex-col items-center gap-4 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl border border-white/8" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <span className="text-[28px]">🦺</span>
      </div>
      <p className="font-display text-[15px] font-bold text-white">No products found</p>
      <p className="max-w-[280px] text-[13px] text-white/60">Try a different category or browse all equipment.</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-1 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-[12px] font-bold text-white/60 transition hover:text-white"
      >
        Clear Filter
      </button>
    </div>
  )
}

// ── Contact CTA strip ─────────────────────────────────────────────────────────
function ContactCta() {
  return (
    <section className="mx-auto max-w-[1420px] px-6 pb-12 sm:px-10 sm:pb-16">
      <div
        className="relative overflow-hidden rounded-3xl border border-white/8 p-7 sm:p-10"
        style={{ background: 'linear-gradient(135deg, rgba(250,115,4,0.08) 0%, rgba(6,14,103,0.7) 60%)' }}
      >
        <div className="absolute left-0 right-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-72 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden />

        <Reveal className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-accent/70">
              Ready to Order?
            </p>
            <h2 className="mt-2 font-display text-[20px] font-bold text-white sm:text-[24px]">
              Contact Us to Place Your Order
            </h2>
            <p className="mt-3 max-w-[500px] text-[13px] leading-relaxed text-white/45">
              All PPE orders are handled directly through our team. We provide pricing, lead times, bulk discounts, and full compliance documentation for every product.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:shrink-0">
            <a
              href="tel:+251935717171"
              className="inline-flex items-center gap-2.5 rounded-xl border border-accent/40 bg-accent/10 px-6 py-3 text-[13px] font-bold text-white transition hover:bg-accent hover:shadow-[0_4px_20px_rgba(250,115,4,0.35)]"
            >
              <Phone size={14} />
              +251 98 784 5020 
            </a>
            <a
              href="mailto:info@afriosh.com"
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-[13px] font-bold text-white/70 transition hover:border-white/30 hover:text-white"
            >
              <Mail size={14} />
              info@afriosh.com
              <ArrowRight size={12} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export function PPEPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [drawerItem, setDrawerItem]         = useState(null)

  const { ppe: products } = useCatalog()

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return products
    return products.filter((p) => p.category === activeCategory)
  }, [activeCategory, products])

  const countFor = (key) => products.filter((p) => p.category === key).length

  return (
    <div className="min-h-screen bg-navy">
      <div className="relative w-full">
        <PPEPageHero />
        <Navbar variant="overlay" />
      </div>

      {/* ── Filter bar ── */}
      <section className="mx-auto max-w-[1420px] px-6 pt-10 pb-6 sm:px-10">
        <Reveal className="flex flex-wrap gap-2.5">
          <Pill
            label="All Equipment"
            count={products.length}
            active={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
          />
          {PPE_CATEGORIES.map((cat) => (
            <Pill
              key={cat.key}
              label={cat.label}
              count={countFor(cat.key)}
              active={activeCategory === cat.key}
              onClick={() => setActiveCategory(cat.key)}
            />
          ))}
        </Reveal>
      </section>

      {/* ── Product grid ── */}
      <section className="mx-auto max-w-[1420px] px-6 pb-12 sm:px-10">
        {/* Result count */}
        <Reveal delay={80} className="mb-6 flex items-center gap-2">
          <span className="text-[12px] font-semibold text-white/60">
            {filtered.length} product{filtered.length !== 1 ? 's' : ''}
            {activeCategory !== 'all' && (
              <span className="ml-1 text-white/55">
                in {PPE_CATEGORIES.find((c) => c.key === activeCategory)?.label}
              </span>
            )}
          </span>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <Reveal className="col-span-full">
              <EmptyState onReset={() => setActiveCategory('all')} />
            </Reveal>
          ) : (
            filtered.map((item, index) => (
              <Reveal key={item.id} delay={Math.min(index * 60, 360)}>
              <PPECard
                item={item}
                onEnquire={(i) => setDrawerItem(i)}
              />
              </Reveal>
            ))
          )}
        </div>
      </section>

      <ContactCta />
      <Footer />

      {/* Enquiry drawer */}
      {drawerItem && (
        <PPEEnquiryDrawer
          item={drawerItem}
          onClose={() => setDrawerItem(null)}
        />
      )}
    </div>
  )
}
