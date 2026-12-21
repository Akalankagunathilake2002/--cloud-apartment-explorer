import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Sun, Moon, Star, Volume2, VolumeX } from 'lucide-react'
import type { Apartment } from '../../types'
import { useAppStore } from '../../store/useAppStore'
import { roomAmbience } from '../../audio/ambience'

function formatPrice(apartment: Apartment) {
  const amount = apartment.price.toLocaleString('en-US')
  return apartment.priceUnit === 'month' ? `$${amount}/mo` : `$${amount}`
}

export function ExplorerHeader({ apartment }: { apartment: Apartment }) {
  const lighting = useAppStore((s) => s.lighting)
  const toggleLighting = useAppStore((s) => s.toggleLighting)
  const [soundOn, setSoundOn] = useState(false)

  useEffect(() => {
    roomAmbience.setMode(lighting)
  }, [lighting])

  useEffect(() => {
    return () => {
      roomAmbience.destroy()
    }
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 p-4">
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-[#13151a]/80 py-2 pl-2 pr-4 backdrop-blur-md">
        <Link
          to="/"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Back to gallery"
        >
          <ArrowLeft size={17} />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{apartment.name}</p>
          <p className="truncate text-[11px] text-white/50">{apartment.building}</p>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        <div className="hidden items-center gap-1 rounded-full bg-[#13151a]/80 px-2.5 py-1 text-[11px] font-medium text-white/70 backdrop-blur-md sm:flex">
          <Star size={11} className="fill-amber-400 text-amber-400" />
          {apartment.rating.toFixed(1)}
        </div>
        <button
          onClick={() => setSoundOn(roomAmbience.toggle())}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#13151a]/80 text-white/70 backdrop-blur-md transition-colors hover:text-white"
          aria-label="Toggle ambient sound"
          title={soundOn ? 'Mute ambient sound' : 'Play ambient sound'}
        >
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <button
          onClick={toggleLighting}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#13151a]/80 text-white/70 backdrop-blur-md transition-colors hover:text-white"
          aria-label="Toggle lighting"
          title={lighting === 'day' ? 'Switch to evening lighting' : 'Switch to day lighting'}
        >
          {lighting === 'day' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <div className="hidden rounded-xl border border-white/10 bg-[#13151a]/80 px-3.5 py-2 text-sm font-semibold text-white backdrop-blur-md sm:block">
          {formatPrice(apartment)}
        </div>
      </div>
    </header>
  )
}
