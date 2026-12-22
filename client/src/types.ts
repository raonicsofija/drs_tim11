export type Role = 'hiker' | 'author' | 'admin'
export type Gender = 'male' | 'female' | 'other'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type TrailType = 'circular' | 'one_way' | 'summit' | 'ridge' | 'river' | 'other'

export interface PublicUser {
  id: number
  firstName: string
  lastName: string
  profileImageUrl: string | null
}

export interface User extends PublicUser {
  email: string
  birthDate: string
  gender: Gender
  country: string
  street: string
  streetNumber: string
  role: Role
  createdAt: string
}

export interface RoleRequest {
  id: number
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason: string | null
  createdAt: string
  decidedAt: string | null
  user: PublicUser & { email: string }
}

export interface TrailTags {
  isMarked: boolean
  hasWaterSource: boolean
  hasMountainHut: boolean
  kidFriendly: boolean
  petsAllowed: boolean
}

export interface TrailSummary extends TrailTags {
  id: number
  name: string
  mountainRange: string
  trailType: TrailType
  difficulty: Difficulty
  lengthKm: number
  elevationGainM: number
  highestPointM: number
  estimatedDurationMin: number
  imageUrl: string | null
  author: PublicUser
  averageRating: number
  ratingCount: number
  createdAt: string
}

export interface TrailDetail extends TrailSummary {
  peakLat: number
  peakLon: number
  recommendedSeason: string
  recommendedStartTime: string
  recommendedGroupSize: number
  equipment: string
  steps: string[]
  updatedAt: string
  favoriteCount: number
  userRating: number | null
  isFavorite: boolean
  isOwner: boolean
}

/** Podaci koje autor unosi u formi staze. */
export interface TrailInput extends TrailTags {
  name: string
  mountainRange: string
  trailType: TrailType
  lengthKm: number
  elevationGainM: number
  highestPointM: number
  peakLat: number
  peakLon: number
  recommendedSeason: string
  recommendedStartTime: string
  estimatedDurationMin: number
  difficulty: Difficulty
  recommendedGroupSize: number
  equipment: string
  steps: string[]
  imageUrl: string | null
}

export interface Comment {
  id: number
  trailId: number
  title: string
  text: string
  imageUrl: string | null
  createdAt: string
  user: PublicUser
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  pages: number
}
