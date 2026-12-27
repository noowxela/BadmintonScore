import { describe, expect, it } from 'vitest'
import { isGameWon, winnerFromScore } from '../scoring'

describe('game winner', () => {
  it('needs 21 with a 2-point margin, then caps at 30', () => {
    expect(isGameWon(21, 19)).toBe(true)
    expect(isGameWon(21, 20)).toBe(false)
    expect(isGameWon(20, 20)).toBe(false)
    expect(isGameWon(22, 21)).toBe(false)
    expect(isGameWon(22, 20)).toBe(true)
    expect(isGameWon(29, 29)).toBe(false)
    expect(isGameWon(30, 29)).toBe(true)
    expect(isGameWon(30, 28)).toBe(true)
    expect(winnerFromScore(19, 21)).toBe(2)
    expect(winnerFromScore(0, 0)).toBeNull()
  })
})
