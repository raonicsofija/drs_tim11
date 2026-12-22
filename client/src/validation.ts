export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface UserDataFields {
  firstName: string
  lastName: string
  email: string
  birthDate: string
  country: string
  street: string
  streetNumber: string
}

/** Ista pravila kao na serveru (marshmallow UserDataSchema). */
export function validateUserData(f: UserDataFields): string | null {
  const required = [f.firstName, f.lastName, f.email, f.birthDate, f.country, f.street, f.streetNumber]
  if (required.some((v) => !v.trim())) return 'Sva polja su obavezna.'
  if (!EMAIL_RE.test(f.email)) return 'Unesite ispravan imejl.'
  const birth = new Date(f.birthDate)
  if (Number.isNaN(birth.getTime()) || birth >= new Date() || birth.getFullYear() < 1900)
    return 'Unesite ispravan datum rođenja (u prošlosti).'
  return null
}
