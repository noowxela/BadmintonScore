# Quick match scoring

Quick Match scores a single singles or doubles game, first to 21 with a 2-point margin, capped at 30. After a winner the result can be saved to History.

## Sub-features

- `qm-setup` opens New Match, picks Singles or Doubles and enters player names.
- `qm-start` starts the match and opens the scoreboard at 0–0.
- `qm-score` adds points with the left/right score buttons.
- `qm-undo` removes the last point.
- `qm-win` shows "Match Completed" and the winner when the rules are met.
- `qm-save` saves the match with `Save Match` and opens History.
- `qm-resume` resumes an unfinished match from the home page.

## How to get to it (user POV)

- On the home page choose `Quick Match`.
- If a match is unfinished, the home page shows `Resume Match`.

## Driving it with verify-web

Preconditions:

- The instance is healthy; fresh profile.

- **Home.** Run `$V browser goto` and `$V browser screenshot quick-match-01-home`.
- **Open setup.** Run `$V browser eval "[...document.querySelectorAll('.nav-card')].find(e=>e.innerText.includes('Quick Match')).click()"`. URL ends with `/BadmintonScore/setup`, heading `New Match`.
- **Names.** Run `$V browser fill 'input[placeholder="Player 1 Name"]' 'Ali'` and `$V browser fill 'input[placeholder="Player 2 Name"]' 'Ben'`.
- **Start.** Run `$V browser eval "[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Start Match').click()"`. URL ends with `/match`; the scoreboard shows Ali and Ben at 0–0. Run `$V browser screenshot quick-match-02-start`.
- **Score.** Click the left score button 21 times: `$V browser eval "[...document.querySelectorAll('button.btn-score')][0].click()"`. The board shows `Match Completed`, 21–0. Run `$V browser screenshot quick-match-03-won`.
- **Save.** Run `$V browser eval "[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Save Match')).click()"`. The app goes to History.
- **Stored result.** Run `$V browser eval "localStorage.getItem('badminton_match_history')"`. It contains one match Ali vs Ben, 21–0. Open History from home and run `$V browser text`: `Quick Matches (1)` and `Ali 21-0 Ben`. Run `$V browser screenshot quick-match-04-history`.

## Gotchas

- Score buttons disappear once there is a winner; `Undo` is disabled after the win.
- At 20–20 the game continues until a 2-point lead or 30.
- The score buttons are ordered left, right; switching sides swaps which team each button scores.
- `localStorage.badminton_current_match` holds the in-progress match; read `badminton_match_history` for saved results.
