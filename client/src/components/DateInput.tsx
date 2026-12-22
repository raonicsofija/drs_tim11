import { useState, type ChangeEvent } from 'react'

/** Pretvara 'yyyy-mm-dd' u 'dd.mm.yyyy'. */
function isoToDisplay(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  return m ? `${m[3]}.${m[2]}.${m[1]}` : ''
}

/** Formatira unete cifre kao dd.mm.yyyy dok korisnik kuca. */
function formatDigits(digits: string): string {
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean)
  return parts.join('.')
}

/** Vraca 'yyyy-mm-dd' ako je datum potpun i postoji u kalendaru, inace null. */
function digitsToIso(digits: string): string | null {
  if (digits.length !== 8) return null
  const d = Number(digits.slice(0, 2))
  const m = Number(digits.slice(2, 4))
  const y = Number(digits.slice(4, 8))
  const date = new Date(Date.UTC(y, m - 1, d))
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null
  return `${digits.slice(4, 8)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`
}

interface Props {
  /** Datum u ISO formatu (yyyy-mm-dd) koji se salje Engine-u. */
  value: string
  /** Dobija ISO datum, '' ako je polje prazno ili 'invalid' ako unos nije ispravan datum. */
  onChange: (iso: string) => void
}

/** Unos datuma u formatu dd.mm.yyyy, nezavisno od jezika browsera. */
export function DateInput({ value, onChange }: Props) {
  const [text, setText] = useState(() => isoToDisplay(value))

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 8)
    setText(formatDigits(digits))
    onChange(digits.length === 0 ? '' : (digitsToIso(digits) ?? 'invalid'))
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      placeholder="dd.mm.gggg"
      maxLength={10}
      value={text}
      onChange={handleChange}
    />
  )
}
