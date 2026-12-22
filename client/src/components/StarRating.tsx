interface Props {
  value: number
  onRate?: (value: number) => void
}

/** Prikaz ocene (1–5); ako je prosledjen onRate, zvezdice su klikabilne. */
export function StarRating({ value, onRate }: Props) {
  return (
    <span className="stars" aria-label={`Ocena ${value} od 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onRate ? (
          <button key={n} type="button" className="star-btn" onClick={() => onRate(n)} title={`${n}`}>
            {n <= value ? '★' : '☆'}
          </button>
        ) : (
          <span key={n}>{n <= Math.round(value) ? '★' : '☆'}</span>
        ),
      )}
    </span>
  )
}
