// A game inside a team match and a Quick Match or knockout game can both be unfinished.
// They are kept apart, so nothing has to guess which kind the scoreboard shows.
export type OpenGames<T> = {
  standalone: T | null
  team: T | null
}

// The team game comes first: it is only open while it is being played.
export const gameOnBoard = <T>(games: OpenGames<T>): T | null => games.team || games.standalone

// Replaces the game on the scoreboard, or closes it with null. Never reopens a closed game.
export const setGameOnBoard = <T>(games: OpenGames<T>, game: T | null): OpenGames<T> => {
  if (games.team) return { ...games, team: game }
  if (games.standalone) return { ...games, standalone: game }
  return games
}

export const leaveTeamGame = <T>(games: OpenGames<T>): OpenGames<T> => (
  games.team ? { ...games, team: null } : games
)
