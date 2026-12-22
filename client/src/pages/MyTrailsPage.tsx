import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { usersApi } from '../api/users'
import { TrailGrid } from '../components/TrailGrid'
import type { Page, TrailSummary } from '../types'

export function MyTrailsPage() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Page<TrailSummary> | null>(null)

  useEffect(() => {
    usersApi.myTrails(page).then(setData)
  }, [page])

  return (
    <section>
      <div className="row space-between">
        <h1>Moje staze</h1>
        <Link to="/trails/new" className="button">
          + Nova staza
        </Link>
      </div>
      <TrailGrid data={data} onPage={setPage} empty="Još niste objavili nijednu stazu." />
    </section>
  )
}
