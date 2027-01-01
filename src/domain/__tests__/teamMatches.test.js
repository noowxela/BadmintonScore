import { describe, expect, it } from 'vitest'
import { applyGameToTie } from '../teamTie'
import {
  finishOpenTeamMatch, isListedInUpcoming, linkOpenTeamMatch, putInUpcoming, reconcileTeamMatches, setOpenTeamMatch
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

  it('lists a match that was started with no games', () => {
    const empty = teamMatch({ id: 'x', matches: [] })
    expect(setOpenTeamMatch({ open: null, upcoming: [] }, empty).upcoming).toEqual([empty])
  })

  it('leaves Upcoming alone for a tie, a match without an id and closing', () => {
    const upcoming = [teamMatch({ id: 'x' })]
    const state = { open: null, upcoming }
    const others = [teamMatch({ id: 'tie', league: { tieId: 'tie' } }), teamMatch(), null]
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

describe('reconcileTeamMatches', () => {
  const entry = teamMatch({ id: 'x', lastModified: '2026-12-30T10:00:00.000Z' })
  const other = teamMatch({ id: 'y', title: 'Saturday' })
  const open = play(teamMatch({ id: 'x' }), 0)
  const unstarted = (match) => ({ ...match, matches: match.matches.map(item => ({ ...item, status: undefined })) })
  const reconcile = (stored, upcoming) => reconcileTeamMatches(stored, upcoming, 'new')
  // What the session stores after a load must load the same way again
  const expectStable = (result) => expect(
    reconcileTeamMatches(result.open, result.upcoming, 'newer')
  ).toEqual(result)

  it('keeps the results of the open match against a 0-0 entry with a newer lastModified', () => {
    const result = reconcile(open, [entry, other])
    expect(result).toEqual({ open, upcoming: [open, other] })
    expectStable(result)
  })

  it('uses an entry that was edited later with as many results', () => {
    const edits = [
      { title: 'Edited' },
      { matches: [...open.matches, { ...game(3, 'Eve', 'Fay'), status: undefined }] },
      // The setup page changes p1 only; player1 stays from the played game
      { matches: [{ ...open.matches[0], p1: 'Eve' }, open.matches[1]] }
    ]
    edits.forEach(edit => {
      const edited = { ...open, ...edit }
      const result = reconcile(open, [edited, other])
      expect(result).toEqual({ open: edited, upcoming: [edited, other] })
      expectStable(result)
    })
  })

  it('uses an entry whose games were all replaced before any was played', () => {
    const started = teamMatch({ id: 'x' })
    const replaced = unstarted({ ...started, matches: [game(1, 'Eve', 'Fay')] })
    const result = reconcile(started, [replaced, other])
    expect(result).toEqual({ open: replaced, upcoming: [replaced, other] })
    expectStable(result)
  })

  it('uses an imported entry with more results, with the same or other fixtures', () => {
    const further = play(open, 1)
    const entries = [further, { ...further, title: 'Edited' }]
    entries.forEach(imported => {
      const result = reconcile(open, [imported])
      expect(result).toEqual({ open: imported, upcoming: [imported] })
      expectStable(result)
    })
  })

  it('uses the edited draft when the open copy was never started', () => {
    const draft = unstarted(teamMatch({ id: 'x', title: 'Edited' }))
    const result = reconcile(unstarted(teamMatch({ id: 'x' })), [draft])
    expect(result).toEqual({ open: draft, upcoming: [draft] })
    expectStable(result)
  })

  it('keeps both when the fixtures differ and the open copy has more results', () => {
    const edited = { ...entry, title: 'Edited' }
    const own = { ...open, id: 'new' }
    const result = reconcile(open, [edited, other])
    expect(result).toEqual({ open: own, upcoming: [edited, other, own] })
    expectStable(result)
  })

  it('links an open match without an id, or gives it one entry of its own', () => {
    const { id: _id, ...withoutId } = open
    expect(reconcile(withoutId, [entry])).toEqual({ open, upcoming: [open] })

    const own = { ...withoutId, id: 'new' }
    const twin = { ...entry, id: 'z' }
    const upcomings = [[], [other], [entry, twin]]
    upcomings.forEach(upcoming => {
      const result = reconcile(withoutId, upcoming)
      expect(result).toEqual({ open: own, upcoming: [...upcoming, own] })
      expectStable(result)
    })
  })

  it('keeps one entry for a match that was started with no games', () => {
    const empty = teamMatch({ id: 'x', matches: [] })
    expect(reconcile(empty, [empty])).toEqual({ open: empty, upcoming: [empty] })
  })

  it('lists an open match whose entry is missing, but no tie and no blank match', () => {
    expect(reconcile(open, [other]).upcoming).toEqual([other, open])
    const blank = teamMatch({ matches: [] })
    const tie = { ...open, league: { matchId: 'm' } }
    const others = [blank, tie, null]
    others.forEach(stored => expect(reconcile(stored, [entry])).toEqual({ open: stored, upcoming: [entry] }))
  })
})
