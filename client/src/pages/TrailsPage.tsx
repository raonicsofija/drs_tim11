import { useEffect, useState, type FormEvent } from 'react'
import { trailsApi, type TrailFilters, type TrailMeta } from '../api/trails'
import { TrailGrid } from '../components/TrailGrid'
import { DIFFICULTY_LABELS, TRAIL_TYPE_LABELS } from '../labels'
import type { Difficulty, Page, TrailSummary, TrailType } from '../types'

export function TrailsPage() {
  const [filters, setFilters] = useState<TrailFilters>({ sort: 'newest', page: 1 })
  const [search, setSearch] = useState('')
  const [data, setData] = useState<Page<TrailSummary> | null>(null)
  const [meta, setMeta] = useState<TrailMeta | null>(null)

  useEffect(() => {
    trailsApi.meta().then(setMeta)
  }, [])

  useEffect(() => {
    trailsApi.list(filters).then(setData)
  }, [filters])

  const update = (patch: Partial<TrailFilters>) => setFilters((f) => ({ ...f, page: 1, ...patch }))

  function onSearch(e: FormEvent) {
    e.preventDefault()
    update({ q: search.trim() || undefined })
  }

  return (
    <section>
      <h1>Planinarske staze</h1>
      <form className="filters" onSubmit={onSearch}>
        <input placeholder="Pretraga po nazivu..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={filters.mountainRange ?? ''} onChange={(e) => update({ mountainRange: e.target.value || undefined })}>
          <option value="">Svi masivi</option>
          {meta?.mountainRanges.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select value={filters.difficulty ?? ''} onChange={(e) => update({ difficulty: e.target.value || undefined })}>
          <option value="">Sve težine</option>
          {Object.entries(DIFFICULTY_LABELS).map(([v, l]) => (
            <option key={v} value={v as Difficulty}>
              {l}
            </option>
          ))}
        </select>
        <select value={filters.trailType ?? ''} onChange={(e) => update({ trailType: e.target.value || undefined })}>
          <option value="">Svi tipovi</option>
          {Object.entries(TRAIL_TYPE_LABELS).map(([v, l]) => (
            <option key={v} value={v as TrailType}>
              {l}
            </option>
          ))}
        </select>
        <select
          value={filters.sort}
          onChange={(e) => update({ sort: e.target.value as TrailFilters['sort'] })}
        >
          <option value="newest">Najnovije</option>
          <option value="rating">Najbolje ocenjene</option>
        </select>
        <button type="submit">Traži</button>
      </form>
      {data && <p className="muted">Pronađeno staza: {data.total}</p>}
      <TrailGrid data={data} onPage={(page) => setFilters((f) => ({ ...f, page }))} empty="Nema staza za zadate filtere." />
    </section>
  )
}
