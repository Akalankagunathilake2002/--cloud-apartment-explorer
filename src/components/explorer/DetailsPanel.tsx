import { AnimatePresence, motion } from 'framer-motion'
import {
  X,
  Info,
  Grid3x3,
  LayoutGrid,
  SwatchBook,
  BedDouble,
  Bath,
  Ruler,
  Building2,
  CalendarDays,
} from 'lucide-react'
import { useState } from 'react'
import type { Apartment } from '../../types'
import { useAppStore, type PanelTab } from '../../store/useAppStore'
import { FloorplanSVG } from '../FloorplanSVG'
import { AMENITY_ICON } from './icons'
import { TourRequestModal } from './TourRequestModal'

const TABS: { id: PanelTab; label: string; icon: typeof Info }[] = [
  { id: 'overview', label: 'Overview', icon: Info },
  { id: 'amenities', label: 'Amenities', icon: Grid3x3 },
  { id: 'floorplan', label: 'Floor Plan', icon: LayoutGrid },
  { id: 'materials', label: 'Specs', icon: SwatchBook },
]

function formatPrice(apartment: Apartment) {
  const amount = apartment.price.toLocaleString('en-US')
  return apartment.priceUnit === 'month' ? `$${amount} / month` : `$${amount}`
}

function OverviewTab({ apartment }: { apartment: Apartment }) {
  const [tourOpen, setTourOpen] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-2xl font-semibold text-white">{formatPrice(apartment)}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/60">{apartment.description}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={BedDouble} label="Bedrooms" value={apartment.bedrooms === 0 ? 'Studio' : apartment.bedrooms} />
        <Stat icon={Bath} label="Bathrooms" value={apartment.bathrooms} />
        <Stat icon={Ruler} label="Area" value={`${apartment.areaSqft.toLocaleString()} sqft`} />
        <Stat icon={Building2} label="Floor" value={`#${apartment.floorLevel}`} />
        <Stat icon={CalendarDays} label="Built" value={apartment.yearBuilt} />
      </div>

      <button
        onClick={() => setTourOpen(true)}
        className="w-full rounded-xl py-3 text-sm font-semibold text-[#0b0c10] transition-opacity hover:opacity-90"
        style={{ background: apartment.accentColor }}
      >
        Schedule a Tour
      </button>

      <TourRequestModal apartment={apartment} open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  )
}

function Stat({ icon: Icon, label, value }: { icon: typeof BedDouble; label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <Icon size={15} className="mb-1.5 text-white/40" />
      <p className="text-sm font-semibold text-white">{value}</p>
      <p className="text-[11px] text-white/45">{label}</p>
    </div>
  )
}

function AmenitiesTab({ apartment }: { apartment: Apartment }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {apartment.amenities.map((a) => {
        const Icon = AMENITY_ICON[a.icon]
        return (
          <div key={a.id} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3">
            {Icon && <Icon size={16} className="shrink-0 text-teal-300" />}
            <span className="text-xs font-medium text-white/80">{a.label}</span>
          </div>
        )
      })}
    </div>
  )
}

function FloorplanTab({ apartment }: { apartment: Apartment }) {
  const activeRoomId = useAppStore((s) => s.activeRoomId)
  const goToRoom = useAppStore((s) => s.goToRoom)

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#f4f2ee] p-2">
        <FloorplanSVG
          apartment={apartment}
          size="lg"
          activeRoomId={activeRoomId}
          onSelectRoom={(roomId) => {
            const room = apartment.rooms.find((r) => r.id === roomId)
            if (room) goToRoom(room.id, room.cameraPreset)
          }}
          className="aspect-[4/3] w-full"
        />
      </div>
      <p className="text-center text-[11px] text-white/40">Tap any room to fly the camera there</p>
      <ul className="flex flex-col gap-1.5">
        {apartment.rooms
          .filter((r) => r.type !== 'hallway')
          .map((r) => (
            <li key={r.id} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs">
              <span className="font-medium text-white/80">{r.name}</span>
              <span className="text-white/45">
                {r.dimensionLabel} · {r.areaSqft} sqft
              </span>
            </li>
          ))}
      </ul>
    </div>
  )
}

function MaterialsTab({ apartment }: { apartment: Apartment }) {
  const items = apartment.rooms.flatMap((room) =>
    room.hotspots
      .filter((h) => h.category === 'material' || h.category === 'feature')
      .map((h) => ({ ...h, roomName: room.name })),
  )

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item) => (
        <div key={item.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-wider text-teal-300">{item.roomName}</span>
            <span className="text-[10px] uppercase tracking-wider text-white/35">{item.category}</span>
          </div>
          <p className="mt-1 text-sm font-semibold text-white">{item.title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-white/55">{item.description}</p>
        </div>
      ))}
    </div>
  )
}

export function DetailsPanel({ apartment }: { apartment: Apartment }) {
  const panelTab = useAppStore((s) => s.panelTab)
  const setPanelTab = useAppStore((s) => s.setPanelTab)
  const mobilePanelOpen = useAppStore((s) => s.mobilePanelOpen)
  const setMobilePanelOpen = useAppStore((s) => s.setMobilePanelOpen)

  return (
    <>
      <AnimatePresence>
        {mobilePanelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
            onClick={() => setMobilePanelOpen(false)}
          />
        )}
      </AnimatePresence>

      <div
        className={`fixed inset-x-0 bottom-0 z-40 max-h-[78vh] rounded-t-3xl border-t border-white/10 bg-[#13151a]/95 backdrop-blur-xl transition-transform duration-300 ease-out md:inset-auto md:right-4 md:top-20 md:bottom-24 md:z-30 md:w-[380px] md:translate-y-0 md:rounded-2xl md:border ${
          mobilePanelOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-3 md:hidden">
          <div className="h-1 w-10 rounded-full bg-white/20" />
          <button onClick={() => setMobilePanelOpen(false)} className="text-white/50" aria-label="Close details">
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-white/10 p-2">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = panelTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setPanelTab(tab.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/80'
                }`}
              >
                <Icon size={13} />
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="max-h-[calc(78vh-110px)] overflow-y-auto p-4 md:max-h-[calc(100%-56px)]">
          {panelTab === 'overview' && <OverviewTab apartment={apartment} />}
          {panelTab === 'amenities' && <AmenitiesTab apartment={apartment} />}
          {panelTab === 'floorplan' && <FloorplanTab apartment={apartment} />}
          {panelTab === 'materials' && <MaterialsTab apartment={apartment} />}
        </div>
      </div>
    </>
  )
}

export function DetailsPanelToggle() {
  const setMobilePanelOpen = useAppStore((s) => s.setMobilePanelOpen)
  return (
    <button
      onClick={() => setMobilePanelOpen(true)}
      className="fixed bottom-20 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-teal-400 text-[#0b0c10] shadow-lg md:hidden"
      aria-label="Open details"
    >
      <Info size={19} />
    </button>
  )
}
