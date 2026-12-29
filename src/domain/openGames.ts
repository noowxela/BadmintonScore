// A game inside a team match and a Quick Match or knockout game can both be unfinished.
// They are kept apart, so nothing has to guess which kind the scoreboard shows.
export type OpenGames<T> = {
  standalone: T | null
  team: T | null
}

export type GameSlot = keyof OpenGames<unknown>

// The team game comes first: it is only open while it is being played.
export const slotOnBoard = <T>(games: OpenGames<T>): GameSlot => (games.team ? 'team' : 'standalone')

// Replaces the game in one slot, or closes it with null. A closed slot stays closed and the
// other slot is never touched, so a late tap on a board that was just left does nothing.
export const setGame = <T>(games: OpenGames<T>, slot: GameSlot, game: T | null): OpenGames<T> => (
  games[slot] ? { ...games, [slot]: game } : games
)
