import { useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { getApartmentBySlug } from '../data/apartments'
import { ApartmentCanvas } from '../three/ApartmentCanvas'
import { ExplorerHeader } from '../components/explorer/ExplorerHeader'
import { RoomNavigator } from '../components/explorer/RoomNavigator'
import { DetailsPanel, DetailsPanelToggle } from '../components/explorer/DetailsPanel'
import { LoadingOverlay } from '../components/explorer/LoadingOverlay'
import { useAppStore } from '../store/useAppStore'

export function ExplorerPage() {
  const { slug } = useParams<{ slug: string }>()
  const apartment = slug ? getApartmentBySlug(slug) : undefined
  const resetForApartment = useAppStore((s) => s.resetForApartment)

  useEffect(() => {
    if (!apartment) return
    const firstRoom = apartment.rooms.find((r) => r.type === 'living') ?? apartment.rooms[0]
    resetForApartment(firstRoom.id, firstRoom.cameraPreset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apartment?.id])

  if (!apartment) return <Navigate to="/" replace />

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b0c10]">
      <ApartmentCanvas apartment={apartment} />
      <LoadingOverlay />
      <ExplorerHeader apartment={apartment} />
      <RoomNavigator apartment={apartment} />
      <DetailsPanelToggle />
      <DetailsPanel apartment={apartment} />
    </div>
  )
}
