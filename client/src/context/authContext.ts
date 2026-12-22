import { createContext, useContext } from 'react'
import type { Socket } from 'socket.io-client'
import type { User } from '../types'

export interface AuthState {
  user: User | null
  loading: boolean
  socket: Socket | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth mora biti unutar AuthProvider-a')
  return ctx
}
