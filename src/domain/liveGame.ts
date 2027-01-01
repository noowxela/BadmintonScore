import { winnerFromScore } from './scoring'

export type ScorePoint = {
  score1: number
  score2: number
}

export type LiveMatch = ScorePoint & {
  history?: ScorePoint[]
}

export const addPoint = <T extends LiveMatch>(match: T, team: 1 | 2): T => {
  const { score1, score2 } = match
  if (winnerFromScore(score1, score2)) return match
  return {
    ...match,
    score1: team === 1 ? score1 + 1 : score1,
    score2: team === 2 ? score2 + 1 : score2,
    history: [...(match.history || []), { score1, score2 }]
  }
}

export const undoPoint = <T extends LiveMatch>(match: T): T => {
  const history = match.history || []
  const last = history[history.length - 1]
  if (!last) return match
  return {
    ...match,
    score1: last.score1,
    score2: last.score2,
    history: history.slice(0, -1)
  }
}
