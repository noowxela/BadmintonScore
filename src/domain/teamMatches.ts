import type { SideFields } from './matchShape'

export type TeamMatch = {
  id?: string | number
  title?: string
  date?: string
  teamA?: { name?: string }
  teamB?: { name?: string }
  matches?: (SideFields & { category?: string })[]
  scoreA?: number
  scoreB?: number
  league?: unknown
}

// The team match that is open, and the list under "Upcoming Team Matches".
// Both hold the same match under the same id, so its progress is in both.
export type TeamMatches<T> = {
  open: T | null
  upcoming: T[]
}

export const isStarted = (teamMatch: TeamMatch | null | undefined): boolean => (
  Boolean(teamMatch?.matches?.some(match => match.status))
)

// Starting a match or saving its draft gives it an id. League, Laksa and knockout ties stay in their tournament.
export const isListedInUpcoming = (teamMatch: TeamMatch | null | undefined): boolean => (
  Boolean(teamMatch?.id && !teamMatch.league)
)

export const withScores = <T extends TeamMatch>(teamMatch: T): T => ({
  ...teamMatch,
  scoreA: Number(teamMatch.scoreA) || 0,
  scoreB: Number(teamMatch.scoreB) || 0
})

export const putInUpcoming = <T extends TeamMatch>(upcoming: T[], teamMatch: T): T[] => (
  upcoming.some(entry => entry.id === teamMatch.id)
    ? upcoming.map(entry => (entry.id === teamMatch.id ? teamMatch : entry))
    : [...upcoming, teamMatch]
)

// Opens, changes or closes (null) the open team match, and keeps its Upcoming entry up to date.
export const setOpenTeamMatch = <T extends TeamMatch>(state: TeamMatches<T>, open: T | null): TeamMatches<T> => ({
  open,
  upcoming: open && isListedInUpcoming(open) ? putInUpcoming(state.upcoming, open) : state.upcoming
})

// Closes the open team match for good. Without an id it is not known which entry is its own, so all stay.
export const finishOpenTeamMatch = <T extends TeamMatch>({ open, upcoming }: TeamMatches<T>): TeamMatches<T> => ({
  open: null,
  upcoming: open?.id ? upcoming.filter(entry => entry.id !== open.id) : upcoming
})

const fixtureKey = (teamMatch: TeamMatch): string => JSON.stringify([
  teamMatch.title,
  teamMatch.date,
  teamMatch.teamA?.name,
  teamMatch.teamB?.name,
  // p1..p4 come first: the setup page edits only those, also in a game that was played
  (teamMatch.matches || []).map(match => [
    match.category,
    match.p1 ?? match.player1 ?? '',
    match.p2 ?? match.player2 ?? '',
    match.p3 ?? match.player3 ?? '',
    match.p4 ?? match.player4 ?? ''
  ])
])

// Earlier versions stored the open match without the id of its Upcoming entry.
// It gets that id only when exactly one started entry has the same fixtures.
export const linkOpenTeamMatch = <T extends TeamMatch>(open: T | null, upcoming: T[]): T | null => {
  if (!open || open.id || open.league || !isStarted(open)) return open
  const same = upcoming.filter(entry => isListedInUpcoming(entry) && isStarted(entry) && fixtureKey(entry) === fixtureKey(open))
  return same.length === 1 ? { ...open, id: same[0].id } : open
}

const completedGames = (teamMatch: TeamMatch): number => (
  (teamMatch.matches || []).filter(match => match.status === 'completed').length
)

// Startup only: the stored open match and its entry may differ, because earlier versions did not keep
// them together and an imported backup changes only the entry. The older copy must not replace the newer.
// newId is used when the open match needs an entry of its own.
export const reconcileTeamMatches = <T extends TeamMatch>(
  stored: T | null, upcoming: T[], newId: string
): TeamMatches<T> => {
  const open = linkOpenTeamMatch(stored, upcoming)
  if (!open || open.league) return { open, upcoming }
  const asOwnEntry = () => setOpenTeamMatch({ open: null, upcoming }, { ...open, id: newId })
  if (!open.id) return isStarted(open) ? asOwnEntry() : { open, upcoming }

  const entry = upcoming.find(item => item.id === open.id)
  if (!entry) return setOpenTeamMatch({ open: null, upcoming }, open)

  const ahead = completedGames(entry) - completedGames(open)
  const edited = fixtureKey(entry) !== fixtureKey(open)
  if (!isStarted(open) || ahead > 0 || (edited && ahead === 0 && isStarted(entry))) {
    return { open: withScores(entry), upcoming }
  }
  // Each copy has something the other lacks, so both are kept
  if (edited && ahead < 0) return asOwnEntry()
  return setOpenTeamMatch({ open: null, upcoming }, open)
}
