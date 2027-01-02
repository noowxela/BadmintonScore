import { beforeEach, describe, expect, it } from 'vitest'
import { clearCurrentMatch, getCurrentMatch, saveCurrentMatch } from '../../utils/storage'
import { addPoint, undoPoint } from '../liveGame'

const freezeMatch = (match) => {
  match.history?.forEach(Object.freeze)
  if (match.history) Object.freeze(match.history)
  return Object.freeze(match)
}

const newMatch = (fields = {}) => freezeMatch({
  type: 'singles',
  player1: 'Ali',
  player2: 'Ben',
  score1: 0,
  score2: 0,
  history: [],
  ...fields
})

const play = (match, teams) => teams.reduce((current, team) => addPoint(current, team), match)

beforeEach(() => {
  localStorage.clear()
})

describe('addPoint', () => {
  it('adds one point to the chosen side and records the previous score', () => {
    const first = addPoint(newMatch(), 1)
    expect(first).toMatchObject({ score1: 1, score2: 0, history: [{ score1: 0, score2: 0 }] })

    const second = addPoint(first, 2)
    expect(second).toMatchObject({ score1: 1, score2: 1 })
    expect(second.history).toEqual([{ score1: 0, score2: 0 }, { score1: 1, score2: 0 }])
  })

  it('starts a history when the match has none', () => {
    const match = freezeMatch({ score1: 3, score2: 2 })
    expect(addPoint(match, 2)).toEqual({ score1: 3, score2: 3, history: [{ score1: 3, score2: 2 }] })
  })

  it('returns the same match once there is a winner', () => {
    for (const [score1, score2] of [[21, 19], [19, 21], [22, 20], [30, 29]]) {
      const match = newMatch({ score1, score2 })
      expect(addPoint(match, 1)).toBe(match)
      expect(addPoint(match, 2)).toBe(match)
    }
  })

  it('keeps scoring past 21 without a 2-point margin', () => {
    expect(addPoint(newMatch({ score1: 21, score2: 20 }), 2)).toMatchObject({ score1: 21, score2: 21 })
    expect(addPoint(newMatch({ score1: 29, score2: 29 }), 1)).toMatchObject({ score1: 30, score2: 29 })
  })
})

describe('undoPoint', () => {
  it('steps back one point at a time to the start', () => {
    const played = play(newMatch(), [1, 1, 2])

    const once = undoPoint(played)
    expect(once).toMatchObject({ score1: 2, score2: 0 })
    expect(once.history).toEqual([{ score1: 0, score2: 0 }, { score1: 1, score2: 0 }])
    expect(undoPoint(undoPoint(once))).toEqual(newMatch())
  })

  it.each([
    [[20, 0], [21, 1]],
    [[20, 19], [22, 20]],
    [[29, 29], [29, 30]]
  ])('takes back a winning point at %j, then the game can be won at %j', (before, after) => {
    const matchPoint = newMatch({ score1: before[0], score2: before[1] })
    const undone = undoPoint(addPoint(matchPoint, 1))
    expect(undone).toEqual(matchPoint)

    const wonAgain = play(undone, [2, 1, 1])
    expect(wonAgain).toMatchObject({ score1: after[0], score2: after[1] })
  })

  it('returns the same match when there is nothing to undo', () => {
    const empty = newMatch()
    const missing = freezeMatch({ score1: 4, score2: 2 })
    expect(undoPoint(empty)).toBe(empty)
    expect(undoPoint(missing)).toBe(missing)
  })
})

describe('match data', () => {
  it('is not mutated and keeps its other fields', () => {
    const knockout = Object.freeze({ tournamentId: 't1', eventId: 'e1', matchId: 'm1', roundName: 'Final' })
    const fields = { type: 'doubles', player3: 'Cara', player4: 'Dan', status: 'pending', knockout }
    const start = newMatch({ ...fields, score1: 5, score2: 1, history: [{ score1: 4, score2: 1 }] })
    const before = structuredClone(start)

    const added = freezeMatch(addPoint(start, 1))
    const addedBefore = structuredClone(added)
    const undone = undoPoint(added)

    expect(start).toEqual(before)
    expect(added).toEqual(addedBefore)
    expect(added).toMatchObject({ player1: 'Ali', player2: 'Ben', ...fields })
    expect(undone).toEqual(before)
  })
})

describe('stored live match', () => {
  it('reads back the same score and can still undo, and saves the undo', () => {
    saveCurrentMatch(play(newMatch(), [1, 1, 2, 1, 1, 1]))

    const reloaded = getCurrentMatch()
    expect(reloaded).toMatchObject({ player1: 'Ali', player2: 'Ben', score1: 5, score2: 1 })
    expect(reloaded.history).toHaveLength(6)

    saveCurrentMatch(undoPoint(reloaded))
    const afterUndo = getCurrentMatch()
    expect(afterUndo).toMatchObject({ score1: 4, score2: 1 })
    expect(undoPoint(undoPoint(undoPoint(undoPoint(undoPoint(afterUndo)))))).toEqual(newMatch())

    clearCurrentMatch()
    expect(getCurrentMatch()).toBeNull()
  })
})
