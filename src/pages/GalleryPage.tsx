import { useMemo, useState } from 'react'
import { Box, Sparkles } from 'lucide-react'
import { APARTMENTS } from '../data/apartments'
import { ApartmentCard } from '../components/gallery/ApartmentCard'

type Filter = 'all' | 'studio' | '1' | '2' | '3'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All homes' },
  { id: 'studio', label: 'Studio' },
  { id: '1', label: '1 Bed' },
  { id: '2', label: '2 Bed' },
  { id: '3', label: '3+ Bed' },
]

export function GalleryPage() {
  const [filter, setFilter] = useState<Filter>('all')

  const filtered = useMemo(() => {
    return APARTMENTS.filter((a) => {
      if (filter === 'all') return true
      if (filter === 'studio') return a.bedrooms === 0
      if (filter === '3') return a.bedrooms >= 3
      return a.bedrooms === Number(filter)
    })
  }, [filter])

  return (
    <div className="min-h-screen bg-[#0b0c10]">
      <header className="border-b border-white/5">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400/15">
              <Box size={18} className="text-teal-300" />
            </div>
            <span className="text-base font-semibold tracking-tight text-white">Aether Living</span>
          </div>
          <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 sm:flex">
            <Sparkles size={13} className="text-teal-300" />
            Interactive 3D walkthroughs
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/5">
        <div
          className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #2dd4bf, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent 70%)' }}
        />
        <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Step inside every home before you book a viewing.
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/60">
            Rotate, zoom and walk through fully interactive 3D apartments. Explore every room, check real dimensions,
            and discover the finishes up close — all from your browser.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                filter === f.id
                  ? 'bg-teal-400 text-[#0b0c10]'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((apartment, i) => (
            <ApartmentCard key={apartment.id} apartment={apartment} index={i} />
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="py-20 text-center text-white/40">No homes match that filter yet.</p>
        )}
      </main>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-white/30">
        Aether Living — built with React, Three.js &amp; React Three Fiber.
      </footer>
    </div>
  )
}
