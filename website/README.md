# The website

The [project's website](https://apple-aiml-research.github.io/ml-flint/) is a front page and the game
beside it, so that anyone can play an environment in the browser with nothing to install.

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
offers each environment's first variant alone, and keeps nothing in a visitor's browser. The front page is the film of
the environments working (`website/pictures/film/`, with `film.json` saying which room each shot is, `film-portrait.mp4`
the same shots filmed 9 by 16 for a phone held upright, and `film-phone.mp4` the film smaller, for a phone held
sideways), with the paper's title, authors and buttons over its foot; then the abstract; then the paper's results, the
figure of solve rate by model release date (Figure 4, left, of the paper), which `website/chart.ts` draws when the site
is made, from the paper's numbers in `website/results.json`; then an environment to play in the page itself (on a phone,
which cannot play, a note saying so, with the way to send the page to a computer), with a card for every environment of
the evaluation to put there instead, each with its picture from `src/rooms/pictures/` on `main`, in an order a visitor
chooses (by how quick the human playtesters found an environment against how hard the models did, or by either alone,
from `website/orders.json`, or shuffled); then the models' runs of the environments to watch in the page, a model at a
time, each fetched only when it is watched and played again as it went, from `website/theater/`, which keeps the moves
each model asked for but never what it said, the environments hard for the human playtesters and easy for the models
first, and the models in the order of their solve rates at the $500 limit, in `results.json`, the highest first; and the
paper's BibTeX entry, to copy. The game finds the theater's runs beside it on the site; `npm run dev` in the `main`
checkout serves them from `_website/website/theater/` (see `THEATER` in `vite.config.ts` on `main`).

What the page says of the paper is `website/paper.json`'s: its title, `year`, `venue`, `citationKey`, authors with their
affiliations and any note, and `abstract`, in which `**words**` are set in bold and `==words==` highlighted; and its
`arxiv` identifier and `pdf` address, `null` until there are any. The band's Paper button goes to the paper's page on
arXiv once `arxiv` is set, else to `pdf`, and until there is either says "soon". `build.ts` makes the BibTeX entry from
the same fields, as the lab's bibliographies give a conference paper: an `@inproceedings` cited by `citationKey`, the
first author's family name and the year (`Deng2027`), with the fields author, title, booktitle (`venue`, `ICLR`) and
year, in that order, the authors as the paper names them, one to a line, and a comma after every field. The README and
`CITATION.cff` on `main` give the same citation, so change them with it. The page's count of the environments, 283, is
of the room files on `main` that are not the tutorial's, and `build.ts` stops if the theater's rooms are not those. It
stops too if the theater has a model that `results.json`, the models the paper evaluated, does not have, since the words
over the theater count them among those, and the theater's models are put in order by their solve rates there. The order
is the site's alone: `npm run dev` on `main` serves the theater's files as they were made, Claude Opus 5.5 first.

Two of the reasons a run's entry in the theater gives for how it ended were changed here to name the limit the run
reached: "Its model calls added up to 8 hours." for a run out of time, which said "Its time in the room ran out.", and
"Its cost reached $500." for one out of budget, which said "What it may spend on a room ran out.". Each is true of
every run that gives it, by the runs' own model seconds and the paper's record of their costs. The theater's files are
made outside this repository, and what makes them needs the same change, or the theater made next brings the old
words back.
