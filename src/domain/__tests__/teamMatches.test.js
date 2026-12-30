import { describe, expect, it } from 'vitest'
import { applyGameToTie } from '../teamTie'
import {
  finishOpenTeamMatch, isListedInUpcoming, linkOpenTeamMatch, putInUpcoming, setOpenTeamMatch
} from '../teamMatches'

const game = (id, p1, p2, status = 'pending') => ({
  id, category: 'MS', type: 'singles', p1, p2, p3: '', p4: '', status, score1: 0, score2: 0, history: []
})
const teamMatch = (extra = {}) => ({
  title: 'Friday',
  date: '2026-12-29',
  teamA: { name: 'Reds', players: ['Ali', 'Cai'] },
  teamB: { name: 'Blues', players: ['Ben', 'Dan'] },
  matches: [game(1, 'Ali', 'Ben'), game(2, 'Cai', 'Dan')],
  scoreA: 0,
  scoreB: 0,
  currentMatchIndex: 0,
  ...extra
})
const play = (match, index) => applyGameToTie({ ...match, currentMatchIndex: index }, {
  ...match.matches[index], score1: 21, score2: 10
})

describe('setOpenTeamMatch', () => {
  it('lists a started match once and keeps its entry up to date', () => {
    const started = setOpenTeamMatch({ open: null, upcoming: [] }, teamMatch({ id: 'x' }))
    expect(started.upcoming).toHaveLength(1)

    const played = setOpenTeamMatch(started, play(started.open, 0))
    expect(played.upcoming).toEqual([played.open])
    expect(played.upcoming[0]).toMatchObject({ id: 'x', scoreA: 1, scoreB: 0 })
    expect(played.upcoming[0].matches.map(match => match.status)).toEqual(['completed', 'pending'])
  })

  it('keeps the results of each match when switching between two', () => {
    const x = play(teamMatch({ id: 'x' }), 0)
    const y = play(teamMatch({ id: 'y', title: 'Saturday' }), 1)
    const both = setOpenTeamMatch(setOpenTeamMatch({ open: null, upcoming: [] }, x), y)
    expect(both).toEqual({ open: y, upcoming: [x, y] })
    expect(setOpenTeamMatch(both, both.upcoming[0])).toEqual({ open: x, upcoming: [x, y] })
  })

  it('leaves Upcoming alone for a tie, an unstarted draft, a match without an id and closing', () => {
    const upcoming = [teamMatch({ id: 'x' })]
    const state = { open: null, upcoming }
    const draft = teamMatch({ id: 'x', title: 'Edited', matches: [{ ...game(1, 'Ali', 'Ben'), status: undefined }] })
    const others = [teamMatch({ id: 'tie', league: { tieId: 'tie' } }), draft, teamMatch(), null]
    others.forEach(open => expect(setOpenTeamMatch(state, open).upcoming).toBe(upcoming))
    expect(isListedInUpcoming(null)).toBe(false)
  })
})

describe('putInUpcoming', () => {
  it('replaces the entry with the same id in place, or adds one', () => {
    const [x, y] = [teamMatch({ id: 'x' }), teamMatch({ id: 'y' })]
    const edited = { ...x, title: 'Edited' }
    expect(putInUpcoming([x, y], edited)).toEqual([edited, y])
    expect(putInUpcoming([x], y)).toEqual([x, y])
  })
})

describe('finishOpenTeamMatch', () => {
  it('removes only the entry of the finished match', () => {
    const [x, y] = [teamMatch({ id: 'x' }), teamMatch({ id: 'y' })]
    expect(finishOpenTeamMatch({ open: x, upcoming: [x, y] })).toEqual({ open: null, upcoming: [y] })
  })

  it('removes nothing for a match without an id', () => {
    const upcoming = [teamMatch({ id: 'x' }), teamMatch()]
    expect(finishOpenTeamMatch({ open: teamMatch(), upcoming }).upcoming).toBe(upcoming)
  })
})

describe('linkOpenTeamMatch', () => {
  const entry = teamMatch({ id: 'x' })
  const open = play(teamMatch(), 0)

  it('gives an open match from an earlier version the id of its only entry', () => {
    const other = teamMatch({ id: 'y', title: 'Saturday' })
    expect(linkOpenTeamMatch(open, [other, entry])).toEqual({ ...open, id: 'x' })
  })

  it('does not guess between two entries', () => {
    expect(linkOpenTeamMatch(open, [entry, teamMatch({ id: 'y' })])).toBe(open)
  })

  it('needs the same title, date, team names, categories and players', () => {
    const changed = [
      { title: 'Sunday' },
      { date: '2026-12-30' },
      { teamA: { name: 'Greens' } },
      { teamB: { name: 'Greens' } },
      { matches: [entry.matches[0]] },
      { matches: [entry.matches[0], { ...entry.matches[1], category: 'WS' }] },
      { matches: [entry.matches[0], { ...entry.matches[1], p2: 'Eve' }] }
    ]
    changed.forEach(change => expect(linkOpenTeamMatch(open, [{ ...entry, ...change }])).toBe(open))
  })

  it('ignores drafts that were never started and ties', () => {
    const draft = { ...entry, matches: entry.matches.map(match => ({ ...match, status: undefined })) }
    expect(linkOpenTeamMatch(open, [draft, { ...entry, league: {} }])).toBe(open)
  })

  it('leaves a linked match, a tie and nothing open as they are', () => {
    const tie = { ...open, league: { matchId: 'm' } }
    const linked = { ...open, id: 'z' }
    expect(linkOpenTeamMatch(linked, [entry])).toBe(linked)
    expect(linkOpenTeamMatch(tie, [entry])).toBe(tie)
    expect(linkOpenTeamMatch(null, [entry])).toBeNull()
  })
})
