import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { errorMessage, imageSrc } from '../api/client'
import { trailsApi } from '../api/trails'
import { ImageUpload } from '../components/ImageUpload'
import { StarRating } from '../components/StarRating'
import { useAuth } from '../context/authContext'
import { DIFFICULTY_LABELS, TAG_LABELS, TRAIL_TYPE_LABELS, formatDate, formatDuration } from '../labels'
import type { Comment, TrailDetail, TrailTags } from '../types'

export function TrailDetailPage() {
  const id = Number(useParams().id)
  const { user } = useAuth()
  const navigate = useNavigate()
  const [trail, setTrail] = useState<TrailDetail | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [error, setError] = useState<string | null>(null)

  const loadComments = useCallback(() => trailsApi.comments(id).then(setComments), [id])

  useEffect(() => {
    trailsApi
      .get(id)
      .then(setTrail)
      .catch((err) => setError(errorMessage(err, 'Staza nije pronađena.')))
    loadComments()
  }, [id, loadComments])

  if (error) return <p className="error">{error}</p>
  if (!trail) return <p>Učitavanje...</p>

  async function onDelete() {
    if (!window.confirm('Da li sigurno želite da obrišete ovu stazu?')) return
    await trailsApi.remove(id)
    navigate('/my-trails')
  }

  async function onRate(value: number) {
    try {
      setTrail(await trailsApi.rate(id, value))
    } catch (err) {
      window.alert(errorMessage(err))
    }
  }

  async function toggleFavorite() {
    if (!trail) return
    if (trail.isFavorite) await trailsApi.removeFavorite(id)
    else await trailsApi.addFavorite(id)
    setTrail(await trailsApi.get(id))
  }

  const tags = (Object.keys(TAG_LABELS) as (keyof TrailTags)[]).filter((k) => trail[k])

  return (
    <article className="trail-detail">
      {trail.imageUrl && <img src={imageSrc(trail.imageUrl)} alt="" className="hero" />}
      <div className="row space-between">
        <h1>{trail.name}</h1>
        {trail.isOwner && (
          <div className="row">
            <Link to={`/trails/${id}/edit`} className="button">
              Izmeni
            </Link>
            <button className="danger" onClick={onDelete}>
              Obriši
            </button>
          </div>
        )}
      </div>
      <p className="muted">
        {trail.mountainRange} · {TRAIL_TYPE_LABELS[trail.trailType]} · autor {trail.author.firstName}{' '}
        {trail.author.lastName} · objavljeno {formatDate(trail.createdAt)}
      </p>

      <div className="row">
        <StarRating value={trail.averageRating} />
        <span>
          {trail.ratingCount ? `${trail.averageRating.toFixed(1)} / 5 (${trail.ratingCount} ocena)` : 'Još nema ocena'}
        </span>
        <span className="muted">♥ {trail.favoriteCount}</span>
      </div>

      {user && (
        <div className="row actions">
          <button className="secondary" onClick={toggleFavorite}>
            {trail.isFavorite ? '♥ Ukloni iz omiljenih' : '♡ Dodaj u omiljene'}
          </button>
          {!trail.isOwner && (
            <span className="row">
              Vaša ocena: <StarRating value={trail.userRating ?? 0} onRate={onRate} />
            </span>
          )}
        </div>
      )}

      <dl className="facts">
        <dt>Težina</dt>
        <dd>
          <span className={`badge ${trail.difficulty}`}>{DIFFICULTY_LABELS[trail.difficulty]}</span>
        </dd>
        <dt>Dužina</dt>
        <dd>{trail.lengthKm} km</dd>
        <dt>Ukupan uspon</dt>
        <dd>{trail.elevationGainM} m</dd>
        <dt>Najviša tačka</dt>
        <dd>
          {trail.highestPointM} m ({trail.peakLat.toFixed(4)}, {trail.peakLon.toFixed(4)})
        </dd>
        <dt>Procenjeno trajanje</dt>
        <dd>{formatDuration(trail.estimatedDurationMin)}</dd>
        <dt>Preporučena sezona</dt>
        <dd>{trail.recommendedSeason}</dd>
        <dt>Polazak</dt>
        <dd>{trail.recommendedStartTime}</dd>
        <dt>Veličina grupe</dt>
        <dd>do {trail.recommendedGroupSize} osoba</dd>
        <dt>Oprema</dt>
        <dd>{trail.equipment}</dd>
      </dl>

      {tags.length > 0 && (
        <p className="tags">
          {tags.map((k) => (
            <span key={k} className="tag">
              {TAG_LABELS[k]}
            </span>
          ))}
        </p>
      )}

      <h2>Opis rute</h2>
      <ol className="steps">
        {trail.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>

      <h2>Komentari ({comments.length})</h2>
      {user ? <CommentForm trailId={id} onAdded={loadComments} /> : <p className="muted">Prijavite se da biste ostavili komentar.</p>}
      <ul className="comments">
        {comments.map((c) => (
          <li key={c.id} className="card comment">
            <div className="row space-between">
              <strong>{c.title}</strong>
              <small className="muted">
                {c.user.firstName} {c.user.lastName} · {formatDate(c.createdAt)}
              </small>
            </div>
            <p>{c.text}</p>
            {c.imageUrl && <img src={imageSrc(c.imageUrl)} alt="" className="preview" />}
            {user?.id === c.user.id && (
              <button
                className="link"
                onClick={async () => {
                  await trailsApi.deleteComment(c.id)
                  loadComments()
                }}
              >
                Obriši
              </button>
            )}
          </li>
        ))}
      </ul>
    </article>
  )
}

function CommentForm({ trailId, onAdded }: { trailId: number; onAdded: () => void }) {
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !text.trim()) return setError('Naslov i tekst su obavezni.')
    try {
      await trailsApi.addComment(trailId, { title, text, imageUrl })
      setTitle('')
      setText('')
      setImageUrl(null)
      setError(null)
      onAdded()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <form className="form wide" onSubmit={onSubmit} noValidate>
      <input placeholder="Naslov" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
      <textarea placeholder="Tekst komentara" rows={3} value={text} maxLength={5000} onChange={(e) => setText(e.target.value)} />
      <ImageUpload value={imageUrl} onChange={setImageUrl} label="Slika sa staze (opciono)" />
      {error && <p className="error">{error}</p>}
      <button type="submit">Pošalji komentar</button>
    </form>
  )
}
