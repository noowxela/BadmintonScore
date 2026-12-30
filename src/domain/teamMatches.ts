import { normalizeMatchSides, type SideFields } from './matchShape'

export type TeamMatch = {
  id?: string | number
  title?: string
  date?: string
  teamA?: { name?: string }
  teamB?: { name?: string }
  matches?: (SideFields & { category?: string })[]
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

// League, Laksa and knockout ties are kept in their tournament. A draft is only listed once it is saved.
export const isListedInUpcoming = (teamMatch: TeamMatch | null | undefined): boolean => (
  Boolean(teamMatch?.id && !teamMatch.league && isStarted(teamMatch))
)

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
  (teamMatch.matches || []).map(match => {
    const { player1, player2, player3, player4 } = normalizeMatchSides(match)
    return [match.category, player1, player2, player3, player4]
  })
])

// Earlier versions stored the open match without the id of its Upcoming entry.
// It gets that id only when exactly one started entry has the same fixtures.
export const linkOpenTeamMatch = <T extends TeamMatch>(open: T | null, upcoming: T[]): T | null => {
  if (!open || open.id || open.league || !isStarted(open)) return open
  const same = upcoming.filter(entry => isListedInUpcoming(entry) && fixtureKey(entry) === fixtureKey(open))
  return same.length === 1 ? { ...open, id: same[0].id } : open
}
