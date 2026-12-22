import { api } from './client'
import type { Page, RoleRequest, TrailSummary, User } from '../types'

export interface ProfilePayload {
  firstName: string
  lastName: string
  email: string
  birthDate: string
  gender: User['gender']
  country: string
  street: string
  streetNumber: string
  profileImageUrl: string | null
  currentPassword?: string
  newPassword?: string
}

export const usersApi = {
  updateProfile: (payload: ProfilePayload) => api.put<User>('/users/me', payload).then((r) => r.data),
  myRoleRequest: () => api.get<RoleRequest | null>('/users/me/role-request').then((r) => r.data),
  requestAuthorRole: () => api.post<RoleRequest>('/users/me/role-request').then((r) => r.data),
  favorites: (page = 1) =>
    api.get<Page<TrailSummary>>('/users/me/favorites', { params: { page } }).then((r) => r.data),
  myTrails: (page = 1) =>
    api.get<Page<TrailSummary>>('/users/me/trails', { params: { page } }).then((r) => r.data),
}

export const uploadsApi = {
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<{ url: string }>('/uploads', form).then((r) => r.data.url)
  },
}
