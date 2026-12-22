import { api } from './client'
import type { User } from '../types'

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
  birthDate: string
  gender: 'male' | 'female' | 'other'
  country: string
  street: string
  streetNumber: string
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; user: User }>('/auth/login', { email, password }).then((r) => r.data),
  register: (payload: RegisterPayload) => api.post<User>('/auth/register', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
}
