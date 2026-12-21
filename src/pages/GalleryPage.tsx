import { useMemo, useState } from 'react'
import { Box, Sparkles } from 'lucide-react'
import { APARTMENTS } from '../data/apartments'
import { ApartmentCard } from '../components/gallery/ApartmentCard'
import { HeroCarousel } from '../components/gallery/HeroCarousel'
import { QuickViewModal } from '../components/gallery/QuickViewModal'
import type { Apartment } from '../types'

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
  const [peeked, setPeeked] = useState<Apartment | null>(null)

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

      <HeroCarousel />

      <main id="listings" className="mx-auto max-w-7xl px-6 py-10">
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
            <ApartmentCard key={apartment.id} apartment={apartment} index={i} onPeek={setPeeked} />
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="py-20 text-center text-white/40">No homes match that filter yet.</p>
        )}
      </main>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-white/30">
        Aether Living — built with React, Three.js &amp; React Three Fiber.
      </footer>

      <QuickViewModal apartment={peeked} onClose={() => setPeeked(null)} />
    </div>
  )
}
