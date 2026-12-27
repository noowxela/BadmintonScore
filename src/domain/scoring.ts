export const winnerFromScore = (s1: number, s2: number): 1 | 2 | null => {
  if ((s1 >= 21 || s2 >= 21) && Math.abs(s1 - s2) >= 2) {
    return s1 > s2 ? 1 : 2
  }
  if (s1 === 30 || s2 === 30) {
    return s1 > s2 ? 1 : 2
  }
  return null
}

export const isGameWon = (s1: number, s2: number): boolean => winnerFromScore(s1, s2) !== null
