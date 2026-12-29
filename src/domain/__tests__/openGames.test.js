import { describe, expect, it } from 'vitest'
import { setGame, slotOnBoard } from '../openGames'

const quick = Object.freeze({ player1: 'Ali', player2: 'Ben', score1: 5, score2: 1 })
const teamGame = Object.freeze({ player1: 'Cai', player2: 'Dan', score1: 2, score2: 0 })
const open = (standalone, team) => Object.freeze({ standalone, team })

describe('slotOnBoard', () => {
  it('shows the team game while one is open, otherwise the standalone game', () => {
    expect(slotOnBoard(open(quick, teamGame))).toBe('team')
    expect(slotOnBoard(open(quick, null))).toBe('standalone')
    expect(slotOnBoard(open(null, null))).toBe('standalone')
  })
})

describe('setGame', () => {
  it('scores one game without touching the other', () => {
    const scoredTeam = { ...teamGame, score1: 3 }
    expect(setGame(open(quick, teamGame), 'team', scoredTeam)).toEqual({ standalone: quick, team: scoredTeam })

    const scoredQuick = { ...quick, score1: 6 }
    expect(setGame(open(quick, null), 'standalone', scoredQuick)).toEqual({ standalone: scoredQuick, team: null })
  })

  it('closes only the named game', () => {
    expect(setGame(open(quick, teamGame), 'team', null)).toEqual({ standalone: quick, team: null })
    expect(setGame(open(quick, null), 'standalone', null)).toEqual({ standalone: null, team: null })
  })

  it('ignores a late team score after the team game was left', () => {
    const left = setGame(open(quick, teamGame), 'team', null)
    const late = setGame(left, 'team', { ...teamGame, score1: 1 })
    expect(late).toEqual({ standalone: quick, team: null })
    expect(late.standalone).toBe(quick)
  })

  it('ignores a late team close after the team game was left', () => {
    const left = setGame(open(quick, teamGame), 'team', null)
    const late = setGame(left, 'team', null)
    expect(late).toEqual({ standalone: quick, team: null })
    expect(late.standalone).toBe(quick)
  })

  it('does not bring back a standalone game that was saved or ended', () => {
    const closed = open(null, null)
    expect(setGame(closed, 'standalone', quick)).toBe(closed)
  })
})
