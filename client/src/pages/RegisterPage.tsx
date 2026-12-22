import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi, type RegisterPayload } from '../api/auth'
import { errorMessage } from '../api/client'
import { GENDER_LABELS } from '../labels'
import type { Gender } from '../types'
import { validateUserData } from '../validation'
import { DateInput } from '../components/DateInput'

const EMPTY: RegisterPayload = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  birthDate: '',
  gender: 'male',
  country: '',
  street: '',
  streetNumber: '',
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<RegisterPayload>(EMPTY)
  const [error, setError] = useState<string | null>(null)

  const set = (key: keyof RegisterPayload) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const problem = validateUserData(form) ?? (form.password.length < 8 ? 'Lozinka mora imati bar 8 karaktera.' : null)
    if (problem) return setError(problem)
    try {
      await authApi.register(form)
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(errorMessage(err, 'Registracija nije uspela.'))
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <h1>Registracija</h1>
      <label>
        Ime
        <input value={form.firstName} maxLength={80} onChange={set('firstName')} />
      </label>
      <label>
        Prezime
        <input value={form.lastName} maxLength={80} onChange={set('lastName')} />
      </label>
      <label>
        Imejl
        <input type="email" value={form.email} onChange={set('email')} />
      </label>
      <label>
        Lozinka (najmanje 8 karaktera)
        <input type="password" value={form.password} onChange={set('password')} />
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
        <input value={form.country} maxLength={80} onChange={set('country')} />
      </label>
      <label>
        Ulica
        <input value={form.street} maxLength={120} onChange={set('street')} />
      </label>
      <label>
        Broj
        <input value={form.streetNumber} maxLength={20} onChange={set('streetNumber')} />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Registruj se</button>
      <p className="muted">
        Već imate nalog? <Link to="/login">Prijavite se</Link>
      </p>
    </form>
  )
}
