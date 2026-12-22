import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { errorMessage } from '../api/client'
import { usersApi, type ProfilePayload } from '../api/users'
import { ImageUpload } from '../components/ImageUpload'
import { useAuth } from '../context/authContext'
import { GENDER_LABELS, ROLE_LABELS, formatDate } from '../labels'
import type { Gender, RoleRequest, User } from '../types'
import { validateUserData } from '../validation'
import { DateInput } from '../components/DateInput'

function toPayload(u: User): ProfilePayload {
  return {
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    birthDate: u.birthDate,
    gender: u.gender,
    country: u.country,
    street: u.street,
    streetNumber: u.streetNumber,
    profileImageUrl: u.profileImageUrl,
    currentPassword: '',
    newPassword: '',
  }
}

export function ProfilePage() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState<ProfilePayload>(() => toPayload(user!))
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  if (!user) return null

  const set = (key: keyof ProfilePayload) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    const problem = validateUserData(form)
    if (problem) return setError(problem)
    if (form.newPassword && form.newPassword.length < 8) return setError('Nova lozinka mora imati bar 8 karaktera.')
    if (form.newPassword && !form.currentPassword) return setError('Unesite trenutnu lozinku.')

    const payload = { ...form }
    if (!payload.newPassword) {
      delete payload.newPassword
      delete payload.currentPassword
    }
    try {
      const updated = await usersApi.updateProfile(payload)
      setUser(updated)
      setForm(toPayload(updated))
      setError(null)
      setSaved(true)
    } catch (err) {
      setError(errorMessage(err, 'Čuvanje nije uspelo.'))
    }
  }

  return (
    <section className="two-col">
      <form className="form" onSubmit={onSubmit} noValidate>
        <h1>Moj profil</h1>
        <p className="muted">
          Uloga: <strong>{ROLE_LABELS[user.role]}</strong> · član od {formatDate(user.createdAt)}
        </p>
        <ImageUpload value={form.profileImageUrl} onChange={(url) => setForm({ ...form, profileImageUrl: url })} label="Slika profila" />
        <label>
          Ime
          <input value={form.firstName} onChange={set('firstName')} />
        </label>
        <label>
          Prezime
          <input value={form.lastName} onChange={set('lastName')} />
        </label>
        <label>
          Imejl
          <input type="email" value={form.email} onChange={set('email')} />
        </label>
        <label>
          Datum rođenja (dd.mm.gggg)
          <DateInput value={form.birthDate} onChange={(birthDate) => setForm({ ...form, birthDate })} />
        </label>
        <label>
          Pol
          <select value={form.gender} onChange={set('gender')}>
            {Object.entries(GENDER_LABELS).map(([v, l]) => (
              <option key={v} value={v as Gender}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label>
          Država
          <input value={form.country} onChange={set('country')} />
        </label>
        <label>
          Ulica
          <input value={form.street} onChange={set('street')} />
        </label>
        <label>
          Broj
          <input value={form.streetNumber} onChange={set('streetNumber')} />
        </label>
        <fieldset>
          <legend>Promena lozinke (opciono)</legend>
          <label>
            Trenutna lozinka
            <input type="password" value={form.currentPassword} onChange={set('currentPassword')} />
          </label>
          <label>
            Nova lozinka
            <input type="password" value={form.newPassword} onChange={set('newPassword')} />
          </label>
        </fieldset>
        {error && <p className="error">{error}</p>}
        {saved && <p className="success">Profil je sačuvan.</p>}
        <button type="submit">Sačuvaj</button>
      </form>
      {user.role === 'hiker' && <AuthorRequestBox />}
    </section>
  )
}

function AuthorRequestBox() {
  const { socket } = useAuth()
  const [request, setRequest] = useState<RoleRequest | null | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    usersApi.myRoleRequest().then(setRequest)
  }, [])

  useEffect(() => {
    if (!socket) return
    socket.on('role_request:decided', setRequest)
    return () => {
      socket.off('role_request:decided', setRequest)
    }
  }, [socket])

  async function send() {
    try {
      setRequest(await usersApi.requestAuthorRole())
      setError(null)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  if (request === undefined) return null
  return (
    <aside className="card">
      <h2>Postani autor</h2>
      <p>Da biste objavljivali planinarske staze, administrator mora da vam dodeli ulogu autora.</p>
      {request?.status === 'pending' ? (
        <p className="muted">Zahtev je poslat {formatDate(request.createdAt)} i čeka odluku administratora.</p>
      ) : (
        <>
          {request?.status === 'rejected' && (
            <p className="error">
              Prethodni zahtev je odbijen. Razlog: {request.rejectionReason}
            </p>
          )}
          <button onClick={send}>Pošalji zahtev</button>
        </>
      )}
      {error && <p className="error">{error}</p>}
    </aside>
  )
}
