const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/** BFF/session only — never volunteer or roster mutations. */
const ALLOWED_MUTATIONS: Array<{ method: string; path: RegExp }> = [
  { method: 'POST', path: /^\/api\/auth$/i },
  { method: 'DELETE', path: /^\/api\/auth$/i },
  { method: 'POST', path: /^\/api\/auth\/ping$/i },
]

/** Paths that must never be called even with GET (HOPS mutation-shaped). */
const BLOCKED_PATH_PATTERNS = [
  /\/api\/roster\/(?:offer|accept|decline|volunteer)/i,
  /\/api\/bookables\/bookings/i,
  /\/Volunteer/i,
  /\/Offer/i,
  /\/Accept/i,
  /\/Decline/i,
  /\/Save/i,
  /\/Update/i,
  /\/Delete/i,
]

export class ReadOnlyViolationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ReadOnlyViolationError'
  }
}

export function assertHopsReadOnly(method: string, path: string): void {
  const upper = method.toUpperCase()
  const pathname = path.split('?')[0]
  if (MUTATION_METHODS.has(upper)) {
    const allowed = ALLOWED_MUTATIONS.some((a) => a.method === upper && a.path.test(pathname))
    if (!allowed) {
      throw new ReadOnlyViolationError(`HOPS integration blocks ${upper} ${pathname}`)
    }
  }
  for (const pattern of BLOCKED_PATH_PATTERNS) {
    if (pattern.test(pathname)) {
      throw new ReadOnlyViolationError(`HOPS path blocked by READ_ONLY guard: ${pathname}`)
    }
  }
}

export const HOPS_READ_ONLY = true as const