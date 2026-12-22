import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { trailsApi } from '../api/trails'
import { ImageUpload } from '../components/ImageUpload'
import { DIFFICULTY_LABELS, MOUNTAIN_RANGE_SUGGESTIONS, TAG_LABELS, TRAIL_TYPE_LABELS } from '../labels'
import type { Difficulty, TrailDetail, TrailInput, TrailTags, TrailType } from '../types'

// Numericka polja se u formi cuvaju kao tekst, a pretvaraju se pri slanju.
const NUMBER_FIELDS = [
  'lengthKm',
  'elevationGainM',
  'highestPointM',
  'peakLat',
  'peakLon',
  'estimatedDurationMin',
  'recommendedGroupSize',
] as const
type NumberField = (typeof NUMBER_FIELDS)[number]

type FormState = Omit<TrailInput, NumberField> & Record<NumberField, string>

const EMPTY: FormState = {
  name: '',
  mountainRange: '',
  trailType: 'summit',
  lengthKm: '',
  elevationGainM: '',
  highestPointM: '',
  peakLat: '',
  peakLon: '',
  recommendedSeason: '',
  recommendedStartTime: '',
  estimatedDurationMin: '',
  difficulty: 'medium',
  recommendedGroupSize: '',
  equipment: '',
  steps: [''],
  imageUrl: null,
  isMarked: false,
  hasWaterSource: false,
  hasMountainHut: false,
  kidFriendly: false,
  petsAllowed: false,
}

function fromTrail(t: TrailDetail): FormState {
  const form = { ...EMPTY } as FormState
  for (const key of Object.keys(EMPTY) as (keyof FormState)[]) {
    const value = t[key as keyof TrailDetail]
    ;(form as unknown as Record<string, unknown>)[key] = NUMBER_FIELDS.includes(key as NumberField)
      ? String(value)
      : value
  }
  return form
}

type Ranges = Record<NumberField, [number, number, string]>
const RANGES: Ranges = {
  lengthKm: [0.1, 500, 'Dužina'],
  elevationGainM: [0, 10000, 'Ukupan uspon'],
  highestPointM: [0, 9000, 'Najviša tačka'],
  peakLat: [-90, 90, 'Geografska širina'],
  peakLon: [-180, 180, 'Geografska dužina'],
  estimatedDurationMin: [1, 10000, 'Trajanje'],
  recommendedGroupSize: [1, 100, 'Veličina grupe'],
}

function validate(f: FormState): string | null {
  if (f.name.trim().length < 3) return 'Naziv mora imati bar 3 karaktera.'
  if (f.mountainRange.trim().length < 2) return 'Unesite planinski masiv.'
  for (const key of NUMBER_FIELDS) {
    const [min, max, label] = RANGES[key]
    const n = Number(f[key])
    if (f[key].trim() === '' || Number.isNaN(n)) return `${label}: unesite broj.`
    if (n < min || n > max) return `${label} mora biti između ${min} i ${max}.`
  }
  if (!f.recommendedSeason.trim()) return 'Unesite preporučenu sezonu.'
  if (!f.recommendedStartTime.trim()) return 'Unesite preporučeno doba dana za polazak.'
  if (!f.equipment.trim()) return 'Unesite potrebnu opremu.'
  if (f.steps.some((s) => !s.trim())) return 'Opis svake deonice je obavezan (ili je uklonite).'
  return null
}

function toInput(f: FormState): TrailInput {
  const out = { ...f, steps: f.steps.map((s) => s.trim()) } as unknown as TrailInput
  for (const key of NUMBER_FIELDS) out[key] = Number(f[key])
  return out
}

export function TrailFormPage() {
  const params = useParams()
  const editId = params.id ? Number(params.id) : null
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editId === null) return
    trailsApi.get(editId).then((t) => {
      if (!t.isOwner) navigate(`/trails/${editId}`, { replace: true })
      else setForm(fromTrail(t))
    })
  }, [editId, navigate])

  const set =
    (key: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }))

  const setStep = (i: number, value: string) =>
    setForm((f) => ({ ...f, steps: f.steps.map((s, j) => (j === i ? value : s)) }))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const problem = validate(form)
    if (problem) return setError(problem)
    setSaving(true)
    setError(null)
    try {
      const saved = editId === null ? await trailsApi.create(toInput(form)) : await trailsApi.update(editId, toInput(form))
      navigate(`/trails/${saved.id}`)
    } catch (err) {
      setError(errorMessage(err, 'Čuvanje nije uspelo.'))
    } finally {
      setSaving(false)
    }
  }

  const num = (key: NumberField, label: string, step = 'any') => (
    <label>
      {label}
      <input type="number" step={step} value={form[key]} onChange={set(key)} />
    </label>
  )

  return (
    <form className="form wide" onSubmit={onSubmit} noValidate>
      <h1>{editId === null ? 'Nova staza' : 'Izmena staze'}</h1>

      <label>
        Naziv staze
        <input value={form.name} maxLength={200} onChange={set('name')} placeholder="npr. Stara planina – uspon na Midžor sa Babinog zuba" />
      </label>
      <div className="form-grid">
        <label>
          Planinski masiv
          <input list="ranges" value={form.mountainRange} maxLength={100} onChange={set('mountainRange')} />
          <datalist id="ranges">
            {MOUNTAIN_RANGE_SUGGESTIONS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>
        <label>
          Tip staze
          <select value={form.trailType} onChange={set('trailType')}>
            {Object.entries(TRAIL_TYPE_LABELS).map(([v, l]) => (
              <option key={v} value={v as TrailType}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label>
          Težina
          <select value={form.difficulty} onChange={set('difficulty')}>
            {Object.entries(DIFFICULTY_LABELS).map(([v, l]) => (
              <option key={v} value={v as Difficulty}>
                {l}
              </option>
            ))}
          </select>
        </label>
        {num('lengthKm', 'Dužina (km)')}
        {num('elevationGainM', 'Ukupan uspon (m)', '1')}
        {num('highestPointM', 'Najviša tačka (m n.v.)', '1')}
        {num('peakLat', 'Geografska širina vrha')}
        {num('peakLon', 'Geografska dužina vrha')}
        {num('estimatedDurationMin', 'Procenjeno trajanje (min)', '1')}
        <label>
          Preporučena sezona
          <input value={form.recommendedSeason} maxLength={50} onChange={set('recommendedSeason')} placeholder="npr. Jun – septembar" />
        </label>
        <label>
          Doba dana za polazak
          <input value={form.recommendedStartTime} maxLength={50} onChange={set('recommendedStartTime')} placeholder="npr. Rano jutro" />
        </label>
        {num('recommendedGroupSize', 'Preporučena veličina grupe', '1')}
      </div>

      <label>
        Potrebna oprema
        <textarea rows={2} value={form.equipment} maxLength={2000} onChange={set('equipment')} />
      </label>

      <fieldset>
        <legend>Opis rute po deonicama</legend>
        {form.steps.map((s, i) => (
          <div key={i} className="row step-row">
            <span>{i + 1}.</span>
            <textarea rows={2} value={s} maxLength={2000} onChange={(e) => setStep(i, e.target.value)} />
            {form.steps.length > 1 && (
              <button type="button" className="secondary" onClick={() => setForm((f) => ({ ...f, steps: f.steps.filter((_, j) => j !== i) }))}>
                ✕
              </button>
            )}
          </div>
        ))}
        {form.steps.length < 50 && (
          <button type="button" className="secondary" onClick={() => setForm((f) => ({ ...f, steps: [...f.steps, ''] }))}>
            + Dodaj deonicu
          </button>
        )}
      </fieldset>

      <fieldset>
        <legend>Dodatne oznake</legend>
        {(Object.keys(TAG_LABELS) as (keyof TrailTags)[]).map((k) => (
          <label key={k} className="checkbox">
            <input type="checkbox" checked={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.checked }))} />
            {TAG_LABELS[k]}
          </label>
        ))}
      </fieldset>

      <ImageUpload value={form.imageUrl} onChange={(imageUrl) => setForm((f) => ({ ...f, imageUrl }))} label="Slika staze" />

      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={saving}>
        {editId === null ? 'Objavi stazu' : 'Sačuvaj izmene'}
      </button>
    </form>
  )
}
