import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../api/admin'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/authContext'
import { ROLE_LABELS, formatDate } from '../labels'
import type { Role, RoleRequest, User } from '../types'

export function AdminPage() {
  return (
    <section>
      <h1>Administracija</h1>
      <RoleRequests />
      <UsersTable />
    </section>
  )
}

function RoleRequests() {
  const { socket } = useAuth()
  const [requests, setRequests] = useState<RoleRequest[]>([])
  const [highlight, setHighlight] = useState<number | null>(null)

  useEffect(() => {
    adminApi.roleRequests().then(setRequests)
  }, [])

  // Zahtevi u realnom vremenu (WebSocket)
  useEffect(() => {
    if (!socket) return
    const onNew = (req: RoleRequest) => {
      setRequests((rs) => (rs.some((r) => r.id === req.id) ? rs : [...rs, req]))
      setHighlight(req.id)
    }
    const onUpdated = (req: RoleRequest) => setRequests((rs) => rs.filter((r) => r.id !== req.id))
    socket.on('role_request:new', onNew)
    socket.on('role_request:updated', onUpdated)
    return () => {
      socket.off('role_request:new', onNew)
      socket.off('role_request:updated', onUpdated)
    }
  }, [socket])

  async function decide(req: RoleRequest, approved: boolean) {
    let reason: string | undefined
    if (!approved) {
      reason = window.prompt(`Razlog odbijanja zahteva korisnika ${req.user.firstName} ${req.user.lastName}:`)?.trim()
      if (!reason) return
    }
    try {
      await adminApi.decide(req.id, approved, reason)
      setRequests((rs) => rs.filter((r) => r.id !== req.id))
    } catch (err) {
      window.alert(errorMessage(err))
    }
  }

  return (
    <div className="card">
      <h2>Zahtevi za ulogu autora ({requests.length})</h2>
      {requests.length === 0 ? (
        <p className="muted">Nema zahteva na čekanju.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Korisnik</th>
              <th>Imejl</th>
              <th>Poslat</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} className={r.id === highlight ? 'highlight' : undefined}>
                <td>
                  {r.user.firstName} {r.user.lastName}
                </td>
                <td>{r.user.email}</td>
                <td>{formatDate(r.createdAt)}</td>
                <td className="row">
                  <button onClick={() => decide(r, true)}>Odobri</button>
                  <button className="danger" onClick={() => decide(r, false)}>
                    Odbij
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function UsersTable() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [role, setRole] = useState<Role | ''>('')
  const [q, setQ] = useState('')

  const load = useCallback(() => adminApi.users({ role, q }).then(setUsers), [role, q])

  useEffect(() => {
    load()
  }, [load])

  async function remove(u: User) {
    if (!window.confirm(`Obrisati nalog korisnika ${u.firstName} ${u.lastName}? Brišu se i sve njegove staze.`)) return
    try {
      await adminApi.deleteUser(u.id)
      load()
    } catch (err) {
      window.alert(errorMessage(err))
    }
  }

  const counts = users.reduce<Record<string, number>>((acc, u) => ({ ...acc, [u.role]: (acc[u.role] ?? 0) + 1 }), {})

  return (
    <div className="card">
      <h2>Korisnici ({users.length})</h2>
      <p className="muted">
        Autora: {counts.author ?? 0} · Planinara: {counts.hiker ?? 0} · Administratora: {counts.admin ?? 0}
      </p>
      <div className="filters">
        <input placeholder="Pretraga (ime, prezime, imejl)" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={role} onChange={(e) => setRole(e.target.value as Role | '')}>
          <option value="">Sve uloge</option>
          {Object.entries(ROLE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <table>
        <thead>
          <tr>
            <th>Ime i prezime</th>
            <th>Imejl</th>
            <th>Uloga</th>
            <th>Država</th>
            <th>Registrovan</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>
                {u.firstName} {u.lastName}
              </td>
              <td>{u.email}</td>
              <td>{ROLE_LABELS[u.role]}</td>
              <td>{u.country}</td>
              <td>{formatDate(u.createdAt)}</td>
              <td>
                {u.role !== 'admin' && u.id !== me?.id && (
                  <button className="danger" onClick={() => remove(u)}>
                    Obriši
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
