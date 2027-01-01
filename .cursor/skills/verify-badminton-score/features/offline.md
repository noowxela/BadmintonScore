# Offline

After one visit with a network, the app opens and scores with none. Updates download in the background and never reload an open page.

## Sub-features

- `off-open` opens the home page and any subpath with no network.
- `off-score` scores, wins and saves a quick match with no network.

## How to get to it (user POV)

- Open the site once with a network, go offline, and open it again.

## Driving it with verify-web

Preconditions:

- A fresh launch; `doctor` is healthy.

- **Save the app.** Run `$V browser goto`, then `$V browser eval "navigator.serviceWorker.ready.then(r => r.active.state)"`: `activated` or `activating`.
- **Stop the server.** Run `kill -- "-$($V status | sed -n 's/.*"serverPid": \([0-9]*\).*/\1/p')"`. `curl http://127.0.0.1:4614/BadmintonScore/` must fail.
- **Open.** Run `$V browser goto`: the home page still opens. Run `$V browser screenshot offline-01-home`.
- **Score.** Set up, win and save a match as in [quick-match.md](./quick-match.md). `$V browser goto history` lists it. Run `$V browser screenshot offline-02-history`.

## Gotchas

- The minus sign in `kill` stops the whole process group. Without it `vite preview` keeps running and the test proves nothing.
- `doctor` fails once the server is stopped; that is expected here.
- After a rebuild, the first visit still shows the saved version and the second shows the new one.
- `npm run dev` has no service worker.
