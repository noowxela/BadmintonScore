import { describe, expect, it } from 'vitest'
import { gameOnBoard, leaveTeamGame, setGameOnBoard } from '../openGames'

const quick = Object.freeze({ player1: 'Ali', player2: 'Ben', score1: 5, score2: 1 })
const teamGame = Object.freeze({ player1: 'Cai', player2: 'Dan', score1: 2, score2: 0 })
const open = (standalone, team) => Object.freeze({ standalone, team })

describe('gameOnBoard', () => {
  it('shows the team game while one is open, otherwise the standalone game', () => {
    expect(gameOnBoard(open(quick, teamGame))).toBe(teamGame)
    expect(gameOnBoard(open(quick, null))).toBe(quick)
    expect(gameOnBoard(open(null, null))).toBeNull()
  })
})

describe('setGameOnBoard', () => {
  it('scores a team game without touching the unfinished standalone game', () => {
    const scored = { ...teamGame, score1: 3 }
    expect(setGameOnBoard(open(quick, teamGame), scored)).toEqual({ standalone: quick, team: scored })
  })

  it('scores a standalone game as a standalone game', () => {
    const scored = { ...quick, score1: 6 }
    expect(setGameOnBoard(open(quick, null), scored)).toEqual({ standalone: scored, team: null })
  })

  it('closes only the game on the board', () => {
    expect(setGameOnBoard(open(quick, teamGame), null)).toEqual({ standalone: quick, team: null })
    expect(setGameOnBoard(open(quick, null), null)).toEqual({ standalone: null, team: null })
  })

  it('does not bring back a game that was saved or ended', () => {
    const closed = open(null, null)
    expect(setGameOnBoard(closed, quick)).toBe(closed)
  })
})

describe('leaveTeamGame', () => {
  it('drops the team game and keeps the standalone game', () => {
    expect(leaveTeamGame(open(quick, teamGame))).toEqual({ standalone: quick, team: null })
  })

  it('changes nothing without a team game', () => {
    const games = open(quick, null)
    expect(leaveTeamGame(games)).toBe(games)
  })
})
