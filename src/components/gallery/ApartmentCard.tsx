import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { BedDouble, Bath, Ruler, Star, MapPin, ArrowUpRight } from 'lucide-react'
import type { Apartment } from '../../types'
import { FloorplanSVG } from '../FloorplanSVG'

function formatPrice(apartment: Apartment) {
  const amount = apartment.price.toLocaleString('en-US')
  return apartment.priceUnit === 'month' ? `$${amount}/mo` : `$${amount}`
}

export function ApartmentCard({ apartment, index }: { apartment: Apartment; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3) }}
    >
      <Link
        to={`/apartment/${apartment.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#13151a] shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-2xl"
      >
        <div
          className="relative flex h-48 items-center justify-center overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${apartment.heroGradient[0]}, ${apartment.heroGradient[1]})` }}
        >
          <FloorplanSVG
            apartment={apartment}
            className="h-[85%] w-[85%] opacity-90 transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10]/70 via-transparent to-transparent" />
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            {apartment.rating.toFixed(1)}
          </div>
          <div className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
            <ArrowUpRight size={16} />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div>
            <h3 className="text-lg font-semibold text-white">{apartment.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-white/50">
              <MapPin size={12} /> {apartment.location} · {apartment.building}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-white/70">
            <span className="flex items-center gap-1.5">
              <BedDouble size={15} className="text-white/40" />
              {apartment.bedrooms === 0 ? 'Studio' : `${apartment.bedrooms} bed`}
            </span>
            <span className="flex items-center gap-1.5">
              <Bath size={15} className="text-white/40" />
              {apartment.bathrooms} bath
            </span>
            <span className="flex items-center gap-1.5">
              <Ruler size={15} className="text-white/40" />
              {apartment.areaSqft.toLocaleString()} sqft
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between pt-2">
            <span className="text-xl font-semibold text-white">{formatPrice(apartment)}</span>
            <span
              className="rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              style={{ background: `${apartment.accentColor}22`, color: apartment.accentColor }}
            >
              View in 3D
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
