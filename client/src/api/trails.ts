import { api } from './client'
import type { Comment, Page, TrailDetail, TrailInput, TrailSummary } from '../types'

export interface TrailFilters {
  q?: string
  mountainRange?: string
  difficulty?: string
  trailType?: string
  sort?: 'newest' | 'rating'
  page?: number
  pageSize?: number
}

export interface TrailMeta {
  mountainRanges: string[]
  trailTypes: string[]
  difficulties: string[]
}

export const trailsApi = {
  list: (filters: TrailFilters) =>
    api.get<Page<TrailSummary>>('/trails', { params: filters }).then((r) => r.data),
  meta: () => api.get<TrailMeta>('/trails/meta').then((r) => r.data),
  get: (id: number) => api.get<TrailDetail>(`/trails/${id}`).then((r) => r.data),
  create: (data: TrailInput) => api.post<TrailDetail>('/trails', data).then((r) => r.data),
  update: (id: number, data: TrailInput) =>
    api.put<TrailDetail>(`/trails/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/trails/${id}`),
  rate: (id: number, value: number) =>
    api.put<TrailDetail>(`/trails/${id}/rating`, { value }).then((r) => r.data),
  addFavorite: (id: number) => api.post(`/trails/${id}/favorite`),
  removeFavorite: (id: number) => api.delete(`/trails/${id}/favorite`),
  comments: (id: number) => api.get<Comment[]>(`/trails/${id}/comments`).then((r) => r.data),
  addComment: (id: number, data: { title: string; text: string; imageUrl: string | null }) =>
    api.post<Comment>(`/trails/${id}/comments`, data).then((r) => r.data),
  deleteComment: (commentId: number) => api.delete(`/trails/comments/${commentId}`),
}
