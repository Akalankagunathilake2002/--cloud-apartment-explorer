import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import type { Apartment } from '../../types'

const HOVER_INTENT_MS = 160

export function ApartmentCard({
  apartment,
  index,
  onPeek,
}: {
  apartment: Apartment
  index: number
  onPeek: (apartment: Apartment) => void
}) {
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearHoverTimer = () => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current)
      hoverTimer.current = null
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3) }}
    >
      <Link
        to={`/apartment/${apartment.slug}`}
        onMouseEnter={() => {
          // a short hover-intent delay so quickly moving the cursor across the grid
          // toward a different card doesn't clip this one and peek it by mistake
          hoverTimer.current = setTimeout(() => onPeek(apartment), HOVER_INTENT_MS)
        }}
        onMouseLeave={clearHoverTimer}
        onClick={clearHoverTimer}
        className="group relative block h-[360px] overflow-hidden rounded-2xl border border-white/10 bg-[#13151a] shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--accent)] hover:shadow-[0_16px_40px_-12px_var(--accent)]"
        style={{ '--accent': apartment.accentColor } as React.CSSProperties}
      >
        <img
          src={apartment.heroImage}
          alt={`${apartment.name} interior`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          {apartment.rating.toFixed(1)}
        </span>
      </Link>
    </motion.div>
  )
}
