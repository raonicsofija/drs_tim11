import type { Difficulty, Gender, Role, TrailTags, TrailType } from './types'

export const ROLE_LABELS: Record<Role, string> = {
  hiker: 'Planinar',
  author: 'Autor',
  admin: 'Administrator',
}

export const GENDER_LABELS: Record<Gender, string> = {
  male: 'Muški',
  female: 'Ženski',
  other: 'Drugo',
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Laka',
  medium: 'Srednja',
  hard: 'Zahtevna',
}

export const TRAIL_TYPE_LABELS: Record<TrailType, string> = {
  circular: 'Kružna',
  one_way: 'Jednosmerna',
  summit: 'Uspon na vrh',
  ridge: 'Grebenska',
  river: 'Staza uz reku',
  other: 'Ostalo',
}

export const TAG_LABELS: Record<keyof TrailTags, string> = {
  isMarked: 'Markirana staza',
  hasWaterSource: 'Izvor vode',
  hasMountainHut: 'Planinarski dom',
  kidFriendly: 'Pogodno za decu',
  petsAllowed: 'Dozvoljeni ljubimci',
}

export const MOUNTAIN_RANGE_SUGGESTIONS = [
  'Stara planina',
  'Kopaonik',
  'Tara',
  'Zlatibor',
  'Rtanj',
  'Suva planina',
  'Fruška gora',
  'Golija',
]

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('sr-Latn-RS')
}
