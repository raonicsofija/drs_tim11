import { api } from './client'
import type { Role, RoleRequest, User } from '../types'

export const adminApi = {
  users: (params: { role?: Role | ''; q?: string }) =>
    api.get<User[]>('/admin/users', { params }).then((r) => r.data),
  deleteUser: (id: number) => api.delete(`/admin/users/${id}`),
  roleRequests: (status: RoleRequest['status'] = 'pending') =>
    api.get<RoleRequest[]>('/admin/role-requests', { params: { status } }).then((r) => r.data),
  decide: (id: number, approved: boolean, reason?: string) =>
    api
      .post<RoleRequest>(`/admin/role-requests/${id}/decision`, { approved, reason })
      .then((r) => r.data),
}
