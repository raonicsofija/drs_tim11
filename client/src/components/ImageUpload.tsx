import { useState, type ChangeEvent } from 'react'
import { errorMessage, imageSrc } from '../api/client'
import { uploadsApi } from '../api/users'

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPT = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']

interface Props {
  value: string | null
  onChange: (url: string | null) => void
  label?: string
}

export function ImageUpload({ value, onChange, label = 'Slika' }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!ACCEPT.includes(file.type)) return setError('Dozvoljene su samo slike (PNG, JPG, GIF, WEBP).')
    if (file.size > MAX_BYTES) return setError('Slika može imati najviše 5 MB.')

    setError(null)
    setUploading(true)
    try {
      onChange(await uploadsApi.uploadImage(file))
    } catch (err) {
      setError(errorMessage(err, 'Otpremanje nije uspelo.'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="image-upload">
      <span>{label}</span>
      {value && <img src={imageSrc(value)} alt="" className="preview" />}
      <div className="row">
        <input type="file" accept={ACCEPT.join(',')} onChange={onFile} disabled={uploading} />
        {value && (
          <button type="button" className="secondary" onClick={() => onChange(null)}>
            Ukloni
          </button>
        )}
      </div>
      {uploading && <small>Otpremanje...</small>}
      {error && <p className="error">{error}</p>}
    </div>
  )
}
