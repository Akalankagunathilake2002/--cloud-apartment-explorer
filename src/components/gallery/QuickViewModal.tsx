import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BedDouble, Bath, Ruler, Star, MapPin, X } from 'lucide-react'
import type { Apartment } from '../../types'

function formatPrice(apartment: Apartment) {
  const amount = apartment.price.toLocaleString('en-US')
  return apartment.priceUnit === 'month' ? `$${amount}/mo` : `$${amount}`
}

export function QuickViewModal({ apartment, onClose }: { apartment: Apartment | null; onClose: () => void }) {
  // keep the last apartment's content rendered while the box fades/scales out,
  // instead of it vanishing the instant `apartment` goes back to null
  const [shown, setShown] = useState(apartment)
  useEffect(() => {
    if (apartment) setShown(apartment)
  }, [apartment])

  const open = Boolean(apartment)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md transition-opacity duration-[250ms] ${
        open ? 'pointer-events-auto bg-black/70 opacity-100' : 'pointer-events-none bg-black/0 opacity-0'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {shown && (
        <div
          className="w-full max-w-xl origin-center overflow-hidden rounded-[22px] border border-white/10 bg-[#13151a] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] transition-transform duration-[250ms]"
          style={{ transform: open ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(10px)' }}
        >
          <div className="relative h-80">
            <img src={shown.heroImage} alt={shown.name} className="h-full w-full object-cover" />
            <span className="absolute left-3.5 top-3.5 flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-amber-400 backdrop-blur-sm">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              {shown.rating.toFixed(1)}
            </span>
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm hover:bg-black/75"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-6">
            <h3 className="mb-1.5 text-xl font-semibold text-white">{shown.name}</h3>
            <p className="mb-4 flex items-center gap-1 text-sm text-white/55">
              <MapPin size={13} /> {shown.location} · {shown.building}
            </p>
            <div className="mb-5 flex gap-5 border-b border-white/8 pb-5 text-sm text-white/75">
              <span className="flex items-center gap-1.5">
                <BedDouble size={15} className="text-white/40" />
                {shown.bedrooms === 0 ? 'Studio' : `${shown.bedrooms} bed`}
              </span>
              <span className="flex items-center gap-1.5">
                <Bath size={15} className="text-white/40" />
                {shown.bathrooms} bath
              </span>
              <span className="flex items-center gap-1.5">
                <Ruler size={15} className="text-white/40" />
                {shown.areaSqft.toLocaleString()} sqft
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xl font-semibold" style={{ color: shown.accentColor }}>
                {formatPrice(shown)}
              </span>
              <Link
                to={`/apartment/${shown.slug}`}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-[#0b0c10]"
                style={{ background: shown.accentColor }}
              >
                View in 3D
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
