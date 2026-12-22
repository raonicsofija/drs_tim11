import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Socket } from 'socket.io-client'
import { authApi } from '../api/auth'
import { tokenStorage } from '../api/client'
import { connectSocket, disconnectSocket } from '../sockets/socket'
import type { RoleRequest, User } from '../types'
import { AuthContext } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [socket, setSocket] = useState<Socket | null>(null)
  // Ako postoji sacuvan token, prvo proveravamo da li je jos vazeci.
  const [loading, setLoading] = useState(() => tokenStorage.get() !== null)

  useEffect(() => {
    const token = tokenStorage.get()
    if (!token) return
    authApi
      .me()
      .then((u) => {
        setUser(u)
        setSocket(connectSocket(token))
      })
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false))
  }, [])

  // Kada admin odluci o zahtevu za ulogu autora, osvezi korisnika (nova uloga vazi odmah).
  useEffect(() => {
    if (!socket) return
    const onDecided = (req: RoleRequest) => {
      authApi.me().then(setUser)
      window.alert(
        req.status === 'approved'
          ? 'Vaš zahtev za ulogu autora je odobren!'
          : `Vaš zahtev za ulogu autora je odbijen. Razlog: ${req.rejectionReason}`,
      )
    }
    socket.on('role_request:decided', onDecided)
    return () => {
      socket.off('role_request:decided', onDecided)
    }
  }, [socket])

  const login = useCallback(async (email: string, password: string) => {
    const { accessToken, user: u } = await authApi.login(email, password)
    tokenStorage.set(accessToken)
    setUser(u)
    setSocket(connectSocket(accessToken))
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      tokenStorage.clear()
      disconnectSocket()
      setSocket(null)
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, loading, socket, login, logout, setUser }),
    [user, loading, socket, login, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
