import { io, type Socket } from 'socket.io-client'
import { API_URL } from '../api/client'

let socket: Socket | null = null

export function connectSocket(token: string): Socket {
  socket?.disconnect()
  socket = io(API_URL, { auth: { token }, transports: ['websocket'] })
  return socket
}

export function disconnectSocket(): void {
  socket?.disconnect()
  socket = null
}

export function getSocket(): Socket | null {
  return socket
}
