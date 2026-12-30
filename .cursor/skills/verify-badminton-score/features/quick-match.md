# Quick match scoring

Quick Match scores a single singles or doubles game, first to 21 with a 2-point margin, capped at 30. After a winner the result can be saved to History.

## Sub-features

- `qm-setup` opens New Match, picks Singles or Doubles and enters player names.
- `qm-start` starts the match and opens the scoreboard at 0–0.
- `qm-score` adds points with the left/right score buttons.
- `qm-undo` removes the last point, including the winning point before the match is saved.
- `qm-win` shows "Match Completed" and the winner when the rules are met.
- `qm-save` saves the match with `Save Match` and opens History.
- `qm-resume` resumes an unfinished match from the home page.
- `qm-reload` keeps the live score, and the points Undo can step back through, after a page reload.
- `qm-team-open` keeps a Quick Match apart from an open team match.

## How to get to it (user POV)

- On the home page choose `Quick Match`.
- If a match is unfinished, the home page shows `Resume Match`.
- Reloading `/match` during a game reopens the same scoreboard.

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

Reload keeps the score (`qm-reload`):

- **Score 5–1.** Start another Ali vs Ben match as above. Run `$V browser click 'button.btn-score'` five times and `$V browser click 'button.btn-score:last-child'` once. Run `$V browser text`: 5 and 1. Run `$V browser screenshot quick-match-05-before-reload`.
- **Reload.** Run `$V browser goto match`, then `$V browser text`: still 5 and 1. Run `$V browser screenshot quick-match-06-after-reload`.
- **Undo, reload.** Run `$V browser eval "[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Undo').click()"`: 5–0. Run `$V browser goto match`: still 5–0.
- **Resume.** Run `$V browser goto history`, then click the header `Back`: `$V browser eval "[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Back').click()"`. Click the `Resume Match` card: `$V browser eval "[...document.querySelectorAll('.nav-card')].find(e=>e.innerText.includes('Resume Match')).click()"`. The board shows 5–0.
- **Win, reload, save.** Click the left score button 16 more times, then run `$V browser goto match`: `Match Completed`, 21–0 and `Save Match`. Click `Undo`: 20–0, the score buttons are back and `Save Match` is gone. Run `$V browser goto match`: still 20–0. Click the left score button once: 21–0. Save as above. `badminton_match_history` has exactly one new match, 21–0, and `localStorage.getItem('badminton_current_match')` is `null`.

Quick Match with a team match open (`qm-team-open`):

- **Open a team match.** Choose `Competition` → `Friendly Match`, add two matches with players, `Start Recording Match Score`, play and save the first game. Note `localStorage.getItem('badminton_current_team_match')`.
- **Quick Match.** Click the header title to go home, start a Quick Match and score 3–1. The board says `Team 1` and `Team 2`. Run `$V browser goto match`: still 3–1. Click `Undo`: 3–0.
- **Team game in between.** Go home through History and `Back`, open the team match from `Upcoming Team Matches` (`In Progress (1/2)`): the first result and tie score are still there. Start the other game, score a point and choose `End Game`. Home still shows `Resume Match`, and it opens the board at 3–0.
- **Save.** Win and choose `Save Match`. History has one new match. Reopen the app with `$V browser goto`: the team dashboard opens.
- **Untouched.** Do the first, second and fourth steps without the team game: `badminton_current_team_match` is the same as noted.
- **End Game.** With the team match open, start another Quick Match, score a point, choose `End Game` and `Confirm`. The app goes home without `Resume Match`, `badminton_current_match` is `null`, and `$V browser goto` opens the team dashboard.
- **Knockout.** With the team match open, play a game from an `Elimination` bracket. It keeps its score on reload, shows the pair names and `Save & Back to Bracket`, and both that button and `End Game` return to the bracket. `badminton_current_team_match` does not change.

## Gotchas

- Score buttons disappear once there is a winner; `Undo` stays enabled until the match is saved, and brings them back.
- At 20–20 the game continues until a 2-point lead or 30.
- The score buttons are ordered left, right; switching sides swaps which team each button scores.
- `localStorage.badminton_current_match` holds the in-progress match; read `badminton_match_history` for saved results.
- Click score buttons one `$V` command at a time; several `.click()` calls in one `eval` can run before React re-renders.
- `$V browser goto` with an unfinished match goes straight to `/match`, so reach `Resume Match` through another page and `Back`.
