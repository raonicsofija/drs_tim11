import { useEffect, useState } from 'react'
import { usersApi } from '../api/users'
import { TrailGrid } from '../components/TrailGrid'
import type { Page, TrailSummary } from '../types'

export function FavoritesPage() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Page<TrailSummary> | null>(null)

  useEffect(() => {
    usersApi.favorites(page).then(setData)
  }, [page])

  return (
    <section>
      <h1>Omiljene staze</h1>
      <TrailGrid data={data} onPage={setPage} empty="Još niste dodali nijednu stazu u omiljene." />
    </section>
  )
}
