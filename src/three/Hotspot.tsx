import { Html } from '@react-three/drei'
import { Ruler, Sofa, SwatchBook, Sparkles } from 'lucide-react'
import type { Hotspot as HotspotType } from '../types'
import { useAppStore } from '../store/useAppStore'

const CATEGORY_ICON: Record<HotspotType['category'], typeof Ruler> = {
  dimension: Ruler,
  furniture: Sofa,
  material: SwatchBook,
  feature: Sparkles,
}

const CATEGORY_COLOR: Record<HotspotType['category'], string> = {
  dimension: '#38bdf8',
  furniture: '#fb923c',
  material: '#a78bfa',
  feature: '#34d399',
}

export function HotspotMarker({ roomId, hotspot }: { roomId: string; hotspot: HotspotType }) {
  const active = useAppStore((s) => s.activeHotspot)
  const setActiveHotspot = useAppStore((s) => s.setActiveHotspot)
  const isOpen = active?.roomId === roomId && active.hotspotId === hotspot.id
  const Icon = CATEGORY_ICON[hotspot.category]
  const color = CATEGORY_COLOR[hotspot.category]

  return (
    <Html position={hotspot.position} center occlude distanceFactor={8} zIndexRange={[10, 1]}>
      <div className="relative" style={{ pointerEvents: 'auto' }}>
        <button
          onClick={(e) => {
            e.stopPropagation()
            setActiveHotspot(isOpen ? null : { roomId, hotspotId: hotspot.id })
          }}
          className="group flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-sm shadow-lg transition-transform hover:scale-110"
          style={{
            background: isOpen ? color : 'rgba(15,17,21,0.75)',
            borderColor: color,
            boxShadow: `0 0 0 4px ${color}22`,
          }}
          aria-label={hotspot.title}
        >
          <Icon size={14} color={isOpen ? '#0f1115' : color} strokeWidth={2.4} />
        </button>

        {isOpen && (
          <div
            className="absolute left-1/2 top-9 w-56 -translate-x-1/2 rounded-xl border border-white/10 bg-[#13151a]/95 p-3 text-left shadow-2xl backdrop-blur-md animate-[fadeIn_0.15s_ease-out]"
          >
            <div className="mb-1 flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: color }} />
              <span className="text-[10px] font-medium uppercase tracking-wider text-white/50">{hotspot.category}</span>
            </div>
            <h4 className="text-sm font-semibold text-white">{hotspot.title}</h4>
            <p className="mt-1 text-xs leading-relaxed text-white/70">{hotspot.description}</p>
            {hotspot.meta && (
              <p className="mt-2 text-[11px] font-medium" style={{ color }}>
                {hotspot.meta}
              </p>
            )}
          </div>
        )}
      </div>
    </Html>
  )
}
