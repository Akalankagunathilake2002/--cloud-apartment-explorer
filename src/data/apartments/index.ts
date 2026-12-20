import type { Apartment } from '../../types'
import { skylineStudio } from './skylineStudio'
import { harborView } from './harborView'
import { meridianPenthouse } from './meridianPenthouse'

export const APARTMENTS: Apartment[] = [skylineStudio, harborView, meridianPenthouse]

export function getApartmentBySlug(slug: string): Apartment | undefined {
  return APARTMENTS.find((a) => a.slug === slug)
}
