# The website

The [project's website](https://apple-aiml-research.github.io/ml-flint/) is a front page and the game
beside it, so that anyone can play a room in the browser with nothing to install.

Everything about it is on this branch, `website`, which shares no history with `main`. Its source is `website/`, and the
site as made is `docs/`, which Pages serves. The code is on `main` only. The site's game is built from it, with
`FLINT_WEBSITE=1` (see `src/play/website.ts` on `main`).

## Making it

The scripts in `website/` find the code by looking up from where they are for the folder with `package.json` and
`src/rooms/`. So check this branch out as a worktree inside a checkout of `main`, where `main`'s `.gitignore` leaves it
out. From the root of the `main` checkout, after `npm ci`:

```
git worktree add _website website
node _website/website/build.ts                 # into _site/: the front page, and the game in _site/play/
npx vite preview --outDir _site                # serves it at the address it prints
```

## Publishing it

Make the site from a clean commit of `main`, since the game records the commit it was built from. Give it the
repository's address and the website's own, for the page's links to the repository and the picture a shared link shows:

```
git worktree add _website website              # unless it is there already
REPOSITORY_URL=https://github.com/apple-aiml-research/ml-flint \
WEBSITE_URL=https://apple-aiml-research.github.io/ml-flint \
  node _website/website/build.ts _website/docs
git -C _website add -A
git -C _website commit -m "Website from main at $(git rev-parse --short HEAD)"
git -C _website push origin website
git worktree remove _website
```

Pages needs pointing at the branch once, by an admin of the repository: in its settings, Pages, deploy from a branch,
`website`, folder `/docs`. Or use the GitHub CLI, with `-X PUT` instead to change it once Pages is on:

```
gh api -X POST repos/apple-aiml-research/ml-flint/pages \
  -f "source[branch]=website" -f "source[path]=/docs"
```

## What it holds

The game there is built for visitors: it has no room list, asks for no name, notes or ratings, has nothing to download,
offers each room's first variant alone, and keeps nothing in a visitor's browser. The front page is the film of the
rooms working (`website/pictures/film/`, with `film.json` saying which room each shot is, `film-portrait.mp4` the same
shots filmed 9 by 16 for a phone held upright, and `film-phone.mp4` the film smaller, for a phone held sideways); then a
room to play in the page itself (on a phone, which cannot play, a note saying so, with the way to send the page to a
computer), with a card for every room of the eval to put there instead, each with its picture from
`src/rooms/pictures/` on `main`, in an order a visitor chooses (by how quick people found a room against how hard the
models did, or by either alone, from `website/orders.json`, or shuffled); then the models' runs of the eval's rooms to
watch in the page, a model at a time, each fetched only when it is watched and played again as it went, from
`website/theater/`, which keeps the moves each model asked for but never what it said; and the paper, its card from
`website/paper.json`: the title and authors, and the PDF's address and the BibTeX once there are any (`null` until
then). The game finds the theater's runs beside it on the site; `npm run dev` in the `main` checkout serves them from
`_website/website/theater/` (see `THEATER` in `vite.config.ts` on `main`).
