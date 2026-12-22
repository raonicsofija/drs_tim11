import { Link } from 'react-router-dom'
import { imageSrc } from '../api/client'
import { DIFFICULTY_LABELS, TRAIL_TYPE_LABELS, formatDuration } from '../labels'
import type { TrailSummary } from '../types'
import { StarRating } from './StarRating'

export function TrailCard({ trail }: { trail: TrailSummary }) {
  return (
    <Link to={`/trails/${trail.id}`} className="card trail-card">
      {trail.imageUrl ? (
        <img src={imageSrc(trail.imageUrl)} alt="" className="card-img" />
      ) : (
        <div className="card-img placeholder">⛰</div>
      )}
      <div className="card-body">
        <h3>{trail.name}</h3>
        <p className="muted">
          {trail.mountainRange} · {TRAIL_TYPE_LABELS[trail.trailType]}
        </p>
        <p>
          <span className={`badge ${trail.difficulty}`}>{DIFFICULTY_LABELS[trail.difficulty]}</span>{' '}
          {trail.lengthKm} km · ↑{trail.elevationGainM} m · {formatDuration(trail.estimatedDurationMin)}
        </p>
        <p>
          <StarRating value={trail.averageRating} />{' '}
          <small className="muted">
            {trail.ratingCount ? `${trail.averageRating.toFixed(1)} (${trail.ratingCount})` : 'bez ocena'}
          </small>
        </p>
        <small className="muted">
          Autor: {trail.author.firstName} {trail.author.lastName}
        </small>
      </div>
    </Link>
  )
}
