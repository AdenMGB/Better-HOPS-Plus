export interface GlossaryEntry {
  term: string
  plain: string
  hint?: string
}

/** Steam Ranger / HOPS terms → volunteer-friendly copy */
export const steamRangerGlossary: Record<string, GlossaryEntry> = {
  turn: {
    term: 'Turn',
    plain: 'A roster slot — one job on one service day.',
    hint: 'Row/column on the roster grid.',
  },
  cover: {
    term: 'Cover',
    plain: 'Filling a gap when nobody is rostered yet.',
  },
  short_notice: {
    term: 'Short notice',
    plain: 'Needed soon — check if you can help.',
  },
  cockle_train: {
    term: 'Cockle Train',
    plain: 'Goolwa–Victor Harbor tourist run (heritage diesel).',
    hint: 'Shown with gold accent on the dashboard.',
  },
  guard: {
    term: 'Guard',
    plain: 'Train guard — safety, doors, passenger care.',
  },
  driver: {
    term: 'Driver',
    plain: 'Operates the locomotive on the line.',
  },
  steam_ranger: {
    term: 'Steam Ranger',
    plain: 'SteamRanger Heritage Railway volunteer operations.',
  },
  hops: {
    term: 'HOPS',
    plain: 'Heritage Operations Planning System — roster source.',
  },
  ops_calendar: {
    term: 'Ops calendar',
    plain: 'When services and operational events are planned to run.',
  },
}

export function explainTerm(key: string): GlossaryEntry | undefined {
  return steamRangerGlossary[key]
}

export function labelForRole(roleCode: string): string {
  const normalized = roleCode.toLowerCase().replace(/\s+/g, '_')
  if (normalized.includes('guard')) return steamRangerGlossary.guard.plain
  if (normalized.includes('driver') || normalized.includes('eng')) {
    return steamRangerGlossary.driver.plain
  }
  return roleCode
}