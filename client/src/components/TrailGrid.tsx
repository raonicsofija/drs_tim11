import type { Page, TrailSummary } from '../types'
import { TrailCard } from './TrailCard'

interface Props {
  data: Page<TrailSummary> | null
  onPage: (page: number) => void
  empty?: string
}

export function TrailGrid({ data, onPage, empty = 'Nema staza.' }: Props) {
  if (!data) return <p>Učitavanje...</p>
  if (data.items.length === 0) return <p className="muted">{empty}</p>
  return (
    <>
      <div className="grid">
        {data.items.map((t) => (
          <TrailCard key={t.id} trail={t} />
        ))}
      </div>
      {data.pages > 1 && (
        <div className="pagination">
          <button disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
            ‹ Prethodna
          </button>
          <span>
            Strana {data.page} od {data.pages}
          </span>
          <button disabled={data.page >= data.pages} onClick={() => onPage(data.page + 1)}>
            Sledeća ›
          </button>
        </div>
      )}
    </>
  )
}
