# Players roster

Players keeps one roster used for name suggestions. Names can have aliases, and duplicates can be merged so "Alex" and "alex" count as one person.

## Sub-features

- `players-add` adds a player.
- `players-alias` adds an alias.
- `players-merge` merges two players.
- `players-suggest` shows roster names as suggestions in match setup.

## How to get to it (user POV)

- On the home page choose `Players`.

## Driving it with verify-web

Preconditions:

- The instance is healthy.

- **Open.** Click the `Players` home card by text. URL ends with `/players`.
- **Add.** Type a name in the add field and submit. The roster lists it.
- **Stored.** `$V browser eval "localStorage.getItem('badminton_players')"` contains the player.
- **Proof.** Screenshots before and after.

## Gotchas

- Saving a match can add its players to the roster automatically.
- Inspect the page with `$V browser aria` to find the exact button labels before clicking.
