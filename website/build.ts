//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Makes the project's website, for GitHub Pages: `node _website/website/build.ts [<folder>]` from a checkout of `main`
// with this branch, `website`, checked out in it at _website/, into _site/ by default (see README.md here). The front
// page is index.html here, its count of the environments filled in from the room files, the paper's title, authors,
// abstract, links and BibTeX entry from paper.json, and beside it, in play/, the game itself, built from `main` with
// FLINT_WEBSITE=1 (see src/play/website.ts there), which leaves out what is only for playtesters. The site is published
// from this branch's docs/: make it into _website/docs and commit it here.
//
// REPOSITORY_URL and WEBSITE_URL are the repository's address for the page's links to it and the website's own, for
// the picture a shared link shows, which must be a full address. Without them, they are the public repository's and its
// website's (PUBLIC_REPOSITORY, PUBLIC_WEBSITE).
//
// To look at it locally: `node _website/website/build.ts && npx vite preview --outDir _site`.

import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
// Only a type: the room files themselves are found by where the repository is (see findRepository).
import type { RoomFile } from '../../src/core/builder.ts';
// The figure of the paper's results, drawn here, as the site is made, from its numbers (results.json).
import { resultsFigure } from './chart.ts';
import type { Results } from './chart.ts';

const websiteDirectory = import.meta.dirname;
// The repository: the nearest folder up with the rooms in it, the checkout of `main` this branch is a worktree in.
const findRepository = ({ from }: { from: string }): string => {
  if (existsSync(join(from, 'package.json')) && existsSync(join(from, 'src', 'rooms'))) return from;
  if (dirname(from) === from) throw new Error(`no repository above ${websiteDirectory}`);
  return findRepository({ from: dirname(from) });
};
const repositoryRoot = findRepository({ from: websiteDirectory });
// Each room's picture for its card, where the game's room list finds it too (<id>.jpg). They go in
// the site's rooms/, where the game in play/ finds them as well (see roomPictures in vite.config.ts).
const roomPictures = join(repositoryRoot, 'src', 'rooms', 'pictures');
const outDirectory = resolve(repositoryRoot, process.argv[2] ?? '_site');
const fail = (why: string): never => { console.error(why); process.exit(2); };

// The folder is emptied only if it is empty already or holds a site made here before, never anything else; and only once
// every check below has passed and the game is built, so that a site that cannot be made leaves the last one as it was.
const MARK = '.flint-website';
if (existsSync(outDirectory) && readdirSync(outDirectory).length && !existsSync(join(outDirectory, MARK))) {
  fail(`${outDirectory} holds something other than a site made by website/build.ts; give a new or empty folder`);
}

// The rooms, as the room list has them, for the page's counts and its rooms to play.
const roomFiles = readdirSync(join(repositoryRoot, 'src', 'rooms')).filter((name) => name.endsWith('.ts') && name !== 'index.ts');
const rooms = await Promise.all(roomFiles.map(async (name) =>
  (await import(join(repositoryRoot, 'src', 'rooms', name))).default as RoomFile));
const esc = (text: string) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!);
const roomById = new Map(rooms.map((room) => [room.id, room]));
const roomOf = ({ id, by }: { id: string; by: string }) => roomById.get(id) ?? fail(`${by} names a room there is none of: ${id}`);

// The paper's results (results.json, from the data of its figure): each model it evaluated, with its release date and
// its solve rates at the two cost limits, which chart.ts draws as the paper's Figure 4 (left) draws them, and by which
// the theater's models are put in order (below). chart.ts stops the build, saying why, where they are not as the figure
// needs them or do not give the paper's own grey lines.
const results = JSON.parse(readFileSync(join(websiteDirectory, 'results.json'), 'utf8')) as Results;
const figure = (() => {
  try { return resultsFigure({ results }); } catch (error) { return fail((error as Error).message); }
})();

// The theater's runs, in theater/ here, for the rooms to watch: each room's in the order of its models' solve rates at
// the $500 cost limit (results.json), the highest first, which is the order the theater shows them in, left to right,
// and the cards their dots. They go so ordered in the site's theater/, where the game in play/ finds them (see THEATER
// in vite.config.ts). A model the paper did not evaluate stops the build, since the words over the theater count the
// theater's models among those it did.
interface TheaterRun { model: string; name: string; colour: string; ended: { said: string }; solved: boolean; start: number }
const theaterDirectory = join(websiteDirectory, 'theater');
const readTheater = <T>({ name }: { name: string }): T => {
  const file = join(theaterDirectory, name);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as T : fail(`no ${relative(repositoryRoot, file)}, which the theater needs`);
};
const solveRateOf = ({ run }: { run: TheaterRun }) => results.models.find((model) => model.name === run.name)?.solveRate500
  ?? fail(`the theater has runs of ${run.name}, which results.json, the models the paper evaluated, does not have`);
const theaterIndex = readTheater<{ featured: string[]; rooms: string[] }>({ name: 'index.json' });
const theaterRooms = new Map(theaterIndex.rooms.map((id) => {
  const room = readTheater<{ runs: TheaterRun[] }>({ name: `${id}.json` });
  const rated = room.runs.map((run) => ({ run, rate: solveRateOf({ run }) }));
  return [id, { ...room, runs: rated.sort((first, second) => second.rate - first.rate).map(({ run }) => run) }];
}));
const theaterRuns = new Map([...theaterRooms].map(([id, room]) => [id, room.runs]));
// The environments of the evaluation, the paper's 283: every room but the tutorial's, which the evaluation leaves out.
// The page counts these, and the theater must have run every one of them and nothing else.
const environments = rooms.filter((room) => room.group !== 'Tutorial');
const unwatched = environments.filter((room) => !theaterRuns.has(room.id)).map((room) => room.id);
if (unwatched.length || environments.length !== theaterIndex.rooms.length) {
  fail(`the theater has ${theaterIndex.rooms.length} rooms for the ${environments.length} environments of the evaluation${unwatched.length ? `, and none of ${unwatched.join(', ')}` : ''}`);
}
/** The theater's page for a room, on its first model's run. */
const theaterHref = ({ room }: { room: string }) => `play/?theater=${room}`;
// Each room's picture. Every room has one.
const pictureOf = ({ id }: { id: string }) => {
  if (!existsSync(join(roomPictures, `${id}.jpg`))) fail(`no picture for ${id} in src/rooms/pictures/`);
  return `<img src="rooms/${id}.jpg" alt="" width="768" height="480" loading="lazy" />`;
};

// The hero: the film (pictures/film/, and film.json, each shot's room and when it starts), filling the window, and over
// it, as it plays, which room each shot is and its family, which opens that room in the game's own page. On a phone held
// upright, the shots filmed again 9 by 16 for it (film-portrait.mp4), filling its first screen (style.css); on a screen
// as narrow as a phone's held sideways, where the film keeps its own shape, the same film smaller (film-phone.mp4);
// elsewhere the film in H.264, offered first, and in AV1, smaller, for a browser without H.264: Safari takes AV1 in WebM
// too, but freezes on its last frames the second time round. Its poster, until it plays, is the first frame of the film
// of the window's shape, which a `poster` cannot choose, so it is the video's background (style.css). It plays muted,
// round and round, of itself where the page's script does not run; with it, a phone turned round is given the film of
// its new shape (index.html). Its pill is its one control: the film itself is no stop for the Tab key, as Firefox
// would make it, and offers no picture in picture.
interface FilmCues { seconds: number; shots: { room: string; start: number }[] }
const film = JSON.parse(readFileSync(join(websiteDirectory, 'pictures', 'film', 'film.json'), 'utf8')) as FilmCues;
const shots = film.shots.map(({ room: id, start }) => {
  const room = roomOf({ id, by: 'film.json' });
  return { start, title: room.title, group: room.group, href: `play/?room=${room.id}` };
});
const [firstShot] = shots;
const hero = `<figure class="film">
        <video width="1920" height="1200" tabindex="-1" muted loop playsinline autoplay disablepictureinpicture preload="auto"
          aria-label="${esc(`A film of ${shots.length} environments playing their recorded solutions, the camera following the parts as they move`)}">
          <source src="pictures/film/film-portrait.mp4" type="video/mp4" media="(max-width: 880px) and (orientation: portrait)" />
          <source src="pictures/film/film-phone.mp4" type="video/mp4" media="(max-width: 880px)" />
          <source src="pictures/film/film.mp4" type="video/mp4" />
          <source src="pictures/film/film.webm" type='video/webm; codecs="av01.0.05M.08"' />
        </video>
        <a class="caption" href="${esc(firstShot.href)}" hidden><span class="who"><b>${esc(firstShot.group)}</b><span>${esc(firstShot.title)}</span></span></a>
        <button type="button" class="pause" data-pause hidden>Pause</button>
        <script type="application/json">${JSON.stringify({ shots }).replace(/</g, '\\u003c')}</script>
      </figure>`;

// A room held in the page (index.html's script): its picture, with the way to start it, until it is started, and then
// the game itself, `src`, in a frame; under it a strip of rooms, a card each, which puts that room there instead,
// started or not. Without the page's script, a card opens its room in the game's own page, `href`.
const stageOf = ({ id, src, verb }: { id: string; src: string; verb: string }) => `<div class="stage" data-stage data-src="${esc(src)}">
          ${pictureOf({ id })}
          <button type="button" class="button go" data-start>${verb} <span data-title>${esc(roomOf({ id, by: 'index.html' }).title)}</span></button>
        </div>`;
// Which model each dot is, as the rooms' cards have them: a dot for each model that solved the room, none for the rest;
// the models in the theater's order (above).
const playedBy = [...new Map(theaterIndex.rooms.flatMap((id) => theaterRuns.get(id)!).map((run) => [run.model, run])).values()]
  .sort((first, second) => solveRateOf({ run: second }) - solveRateOf({ run: first }));
const dotsOf = ({ id }: { id: string }) => `<span class="dots">${theaterRuns.get(id)!.filter((run) => run.solved).map((run) =>
  `<i style="--model: ${esc(run.colour)}" title="${esc(`${run.name}: ${run.ended.said}`)}"></i>`).join('')}</span>`;
// The orders the rooms can come in (orders.json, from the playtesters' results and the runs): by how quick the human
// playtesters found a room against how hard the models did, or by either alone, each either way round; and shuffled. Any
// room an order does not name comes after the rest.
const ordersFile = join(websiteDirectory, 'orders.json');
const roomOrders = existsSync(ordersFile) ? (JSON.parse(readFileSync(ordersFile, 'utf8')) as { orders: Record<'gap' | 'people' | 'models', string[]> }).orders
  : fail(`no ${relative(repositoryRoot, ordersFile)}, the orders the rooms can come in`);
const completed = ({ ids }: { ids: string[] }) => [...ids.filter((id) => theaterRuns.has(id)), ...theaterIndex.rooms.filter((id) => !ids.includes(id))];
type OrderKey = 'gap' | 'people' | 'models';
const ORDERS: { key: OrderKey; ids: string[]; labels: [string, string] }[] = [
  { key: 'gap', ids: completed({ ids: roomOrders.gap }), labels: ['Easy for humans, hard for models', 'Hard for humans, easy for models'] },
  { key: 'people', ids: completed({ ids: roomOrders.people }), labels: ['Easiest for humans', 'Hardest for humans'] },
  { key: 'models', ids: completed({ ids: roomOrders.models }), labels: ['Easiest for models', 'Hardest for models'] },
];
type OrderChoice = OrderKey | `${OrderKey}-reversed` | 'shuffled';
// The rooms in an order, or in its reverse; shuffled, as the theater lists them.
const idsOf = ({ order }: { order: OrderChoice }) => {
  const [key, reversed] = order.split('-');
  const ids = ORDERS.find((each) => each.key === key)?.ids ?? theaterIndex.rooms;
  return reversed ? [...ids].reverse() : ids;
};
/**
 * The strip under a room held: over it, the order its rooms come in, chosen from a menu (each order either way round,
 * the reverse as `<key>-reversed`, or shuffled), and the way to find a room by its name; then a card a room, its
 * picture, title and dots, scrolling sideways with an arrow either side, the first held to begin with, each card saying
 * where it comes in each order (`data-at-<key>`); under it, which model each dot is, a dot being a solve of the room's
 * first variant, the one the site offers. The page puts the cards in the order chosen, `order` to begin with (see
 * index.html); without its script, they come in `order`, or for shuffled, as the theater lists them.
 */
const stripOf = ({ hrefOf, srcOf, order }: { hrefOf: (id: string) => string; srcOf: (id: string) => string; order: OrderChoice }) => {
  const ids = idsOf({ order });
  const choices = [...ORDERS.flatMap(({ key, labels }) => [{ value: key, label: labels[0] }, { value: `${key}-reversed`, label: labels[1] }]), { value: 'shuffled', label: 'Shuffled' }];
  return `<div class="toolbar">
          <label class="order" hidden><span>Order</span><select data-order>${choices.map(({ value, label }) =>
            `<option value="${value}"${value === order ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>
          <input type="search" placeholder="Search ${ids.length} environments" aria-label="Find an environment by its name" data-find hidden />
        </div>
        <div class="strip">
          <button type="button" class="arrow" data-scroll="-1" aria-label="Earlier environments" hidden>&lsaquo;</button>
          <ul class="picker">
            ${ids.map((id, index) => `<li${ORDERS.map(({ key, ids: inOrder }) => ` data-at-${key}="${inOrder.indexOf(id)}"`).join('')}><a href="${esc(hrefOf(id))}" data-room="${id}" data-src="${esc(srcOf(id))}"${index === 0 ? ' class="chosen"' : ''}>`
              + `${pictureOf({ id })}<b>${esc(roomOf({ id, by: 'theater/index.json' }).title)}</b>${dotsOf({ id })}</a></li>`).join('\n            ')}
          </ul>
          <button type="button" class="arrow" data-scroll="1" aria-label="Later environments" hidden>&rsaquo;</button>
        </div>
        <p class="legend"><b>Solved:</b>${playedBy.map((run) => `<span><i style="--model: ${esc(run.colour)}"></i>${esc(run.name)}</span>`).join('')}</p>`;
};

// The rooms to play: every room of the eval, quick for the human playtesters and hard for the models first. Under the
// strip, the way to play the room held full screen (with the page's script; without, in the game's own page). The
// holder names the game's script and stylesheet, for the page to fetch ahead.
const [firstPlayed] = ORDERS[0].ids;
const playOf = () => `<div class="held computer" data-held="play" data-ahead="${gameAssets.join(' ')}">
        ${stageOf({ id: firstPlayed, src: `play/?room=${firstPlayed}&embed`, verb: 'Play' })}
        ${stripOf({ hrefOf: (id) => `play/?room=${id}`, srcOf: (id) => `play/?room=${id}&embed`, order: 'gap' })}
        <div class="more">
          <a href="play/?room=${firstPlayed}" data-whole>Play full screen</a>
        </div>
      </div>`;

// The rooms to watch: every room the theater has, those the human playtesters found hard and the models easy first, as
// the menu over them begins, and the first of them held.
const WATCH_ORDER: OrderChoice = 'gap-reversed';
const [firstWatched] = idsOf({ order: WATCH_ORDER });
const watch = `<div class="held" data-held="watch">
        ${stageOf({ id: firstWatched, src: `${theaterHref({ room: firstWatched })}&embed`, verb: 'Watch' })}
        ${stripOf({ hrefOf: (id) => theaterHref({ room: id }), srcOf: (id) => `${theaterHref({ room: id })}&embed`, order: WATCH_ORDER })}
      </div>`;

// The theater's models, in its order, for the words over their runs (index.html): how many, in a word that begins a
// sentence, of how many models the paper evaluated, and their names in a list, as the paper lists things ("A, B, and
// C").
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const inWords = ({ count }: { count: number }) => NUMBER_WORDS[count] ?? String(count);
const listOf = ({ items }: { items: string[] }) => (items.length > 2 ? `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}` : items.join(' and '));
const theaterModels = playedBy.map((run) => run.name);

/** Where the project is shared, made public, and its website: the addresses the page gives unless told others. */
const PUBLIC_REPOSITORY = 'https://github.com/apple-aiml-research/ml-flint';
const PUBLIC_WEBSITE = 'https://apple-aiml-research.github.io/ml-flint';
const repositoryUrl = (process.env.REPOSITORY_URL || PUBLIC_REPOSITORY).replace(/\/$/, '');
const websiteUrl = (process.env.WEBSITE_URL || PUBLIC_WEBSITE).replace(/\/$/, '');

// The paper (paper.json): its title, its year, the conference it appears at, the key its BibTeX entry is cited by, its
// authors with their affiliations and any note (one internship, say), and its abstract; and its arXiv identifier and
// PDF, each null until there is one. An author with `newLine` starts a new line of authors.
interface Author { name: string; affiliations: string[]; note?: string; newLine?: boolean }
interface Paper { title: string; year: number; venue: string; citationKey: string; arxiv: string | null; pdf: string | null; authors: Author[]; abstract: string }
const paper = JSON.parse(readFileSync(join(websiteDirectory, 'paper.json'), 'utf8')) as Paper;
// Each field as the page needs it, the PDF at an address on the web, securely, or on the site itself; else the build
// stops, saying so.
const wellFormed = typeof paper.title === 'string' && Number.isInteger(paper.year) && typeof paper.abstract === 'string'
  && typeof paper.venue === 'string' && paper.venue.trim() !== ''
  && typeof paper.citationKey === 'string' && /^[A-Za-z][A-Za-z0-9:_-]*$/.test(paper.citationKey)
  && (paper.arxiv === null || /^\d{4}\.\d{4,5}$/.test(paper.arxiv))
  && (paper.pdf === null || (typeof paper.pdf === 'string' && (/^https:\/\//.test(paper.pdf) || !/^[a-z][a-z0-9+.-]*:/i.test(paper.pdf))))
  && Array.isArray(paper.authors) && paper.authors.length > 0
  && paper.authors.every((author) => typeof author.name === 'string' && Array.isArray(author.affiliations)
    && author.affiliations.every((affiliation) => typeof affiliation === 'string') && (author.note === undefined || typeof author.note === 'string'));
if (!wellFormed) {
  fail('paper.json needs a title, a year, a venue (the conference, as the BibTeX entry names it), a citation key (letters, digits, and : _ -), an abstract, an arXiv identifier (as 2612.01234) or null, a PDF (at an https or relative address) or null, and authors each with a name, a list of affiliations and any note, in words');
}
// Each affiliation numbered in the order it first comes, and each note marked in turn. An author's marks are the
// numbers of its affiliations, where there is more than one in all, and its note's mark, joined by commas ("1,2,*").
const affiliations = [...new Set(paper.authors.flatMap((author) => author.affiliations))];
const notes = [...new Set(paper.authors.flatMap((author) => (author.note ? [author.note] : [])))];
const NOTE_MARKS = ['*', '†', '‡', '§'];
if (notes.length > NOTE_MARKS.length) fail(`paper.json has ${notes.length} notes; the page marks at most ${NOTE_MARKS.length}`);
const marksOf = ({ author }: { author: Author }) => [
  ...(affiliations.length > 1 ? author.affiliations.map((affiliation) => String(affiliations.indexOf(affiliation) + 1)) : []),
  ...(author.note ? [NOTE_MARKS[notes.indexOf(author.note)]] : []),
].join(',');
const supOf = ({ marks }: { marks: string }) => (marks ? `<sup>${esc(marks)}</sup>` : '');
// The authors as the paper has them, a comma after each but the last, in the lines paper.json starts (style.css), each
// line wrapping between authors as the width needs, and a name never parted from its marks or its comma; and under
// them, their affiliations and the notes, numbered and marked, the same way. The band over the film has them.
const credited = [
  ...affiliations.map((affiliation, index) => ({ marks: affiliations.length > 1 ? String(index + 1) : '', text: affiliation, note: false })),
  ...notes.map((note, index) => ({ marks: NOTE_MARKS[index], text: note, note: true })),
];
const authorship = `<p class="authors">${paper.authors.map((author, index) =>
            `${author.newLine && index > 0 ? '<br />' : ''}<span>${esc(author.name)}${supOf({ marks: marksOf({ author }) })}${index < paper.authors.length - 1 ? ',' : ''}</span>`).join(' ')}</p>
          <p class="affiliations">${credited.map(({ marks, text, note }, index) =>
            `<span${note ? ' class="remark"' : ''}>${supOf({ marks })}${esc(text)}${index < credited.length - 1 ? ',' : ''}</span>`).join(' ')}</p>`;

// The band's buttons, a word each, as on the lab's other pages, each with a small icon drawn here, in its word's ink: the
// paper (a page), the code (angle brackets), the environments to play (a wedge; the accent's, and only on a computer,
// which can play), the agents' runs to watch (an eye), and the citation (braces). The paper's is its page on arXiv once
// it is there, else its PDF once there is one, and until then no link, but the word and "soon".
const ICONS = {
  paper: '<path d="M4 1.75h5.25L12.5 5v9.25H4z" /><path d="M9.25 1.75V5h3.25M6.25 8.25h3.5M6.25 11h3.5" />',
  code: '<path d="M5.5 4.25 1.75 8l3.75 3.75M10.5 4.25 14.25 8l-3.75 3.75" />',
  play: '<path d="M4.75 2.75v10.5L13.25 8z" />',
  watch: '<path d="M1.25 8S3.75 3.25 8 3.25 14.75 8 14.75 8 12.25 12.75 8 12.75 1.25 8 1.25 8z" /><circle cx="8" cy="8" r="2.25" />',
  bibtex: '<path d="M6 2C4.5 2 4 2.7 4 4v1.6C4 6.6 3.4 7.5 2.25 8 3.4 8.5 4 9.4 4 10.4V12c0 1.3.5 2 2 2M10 2c1.5 0 2 .7 2 2v1.6c0 1 .6 1.9 1.75 2.4-1.15.5-1.75 1.4-1.75 2.4V12c0 1.3-.5 2-2 2" />',
};
const iconOf = ({ name }: { name: keyof typeof ICONS }) => '<svg class="icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"'
  + ` stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
const paperHref = paper.arxiv ? `https://arxiv.org/abs/${paper.arxiv}` : paper.pdf;
const actions = [
  paperHref ? `<a class="button" href="${esc(paperHref)}">${iconOf({ name: 'paper' })}Paper</a>`
    : `<a class="button soon" role="link" aria-disabled="true">${iconOf({ name: 'paper' })}Paper <small>soon</small></a>`,
  `<a class="button" href="${esc(repositoryUrl)}">${iconOf({ name: 'code' })}Code</a>`,
  `<a class="button go computer" href="#play">${iconOf({ name: 'play' })}Play</a>`,
  `<a class="button" href="#watch">${iconOf({ name: 'watch' })}Watch</a>`,
  `<a class="button" href="#citation">${iconOf({ name: 'bibtex' })}BibTeX</a>`,
].join('\n            ');

// The paper's BibTeX entry, made here from paper.json, as the lab's bibliographies give a conference paper, in DBLP's
// form cut to four fields: cited by its `citationKey` (the first author's family name and the year, as the lab keys a
// paper with more than two authors); the fields author, title, booktitle (the conference, by the abbreviation the field
// knows) and year, in that order, their names padded to line them up, and a comma after each, the last too. The authors
// are written as the paper names them, given name first ("Vladlen Koltun"), joined by "and", one to a line, each line
// after the first under the first name. A letter outside ASCII is written as DBLP writes it ({\"{a}}); one this has no
// LaTeX for, or a character that means something to TeX, stops the build rather than going into the entry as it is.
const LATEX: Record<string, string> = { 'ä': '{\\"{a}}', 'ö': '{\\"{o}}', 'ü': '{\\"{u}}', 'é': "{\\'{e}}" };
const latexOf = ({ text }: { text: string }) => text.normalize('NFC').replace(/[^\x20-\x7e]|[{}\\%#&$~^_]/gu, (letter) =>
  LATEX[letter] ?? fail(`paper.json has ${JSON.stringify(letter)} (U+${letter.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}) in "${text}", which the BibTeX entry has no LaTeX for (LATEX in build.ts)`));
const fieldOf = ({ name }: { name: string }) => `  ${name.padEnd(9)} = {`;
const authorIndent = ' '.repeat(fieldOf({ name: 'author' }).length);
// A field's words one space apart, with none around them, however paper.json spaces them.
const spaced = ({ text }: { text: string }) => text.trim().split(/\s+/).join(' ');
// The authors, each with the "and" after it but the last, a line of the entry each.
const bibtexAuthors = paper.authors.map((author, index) =>
  `${latexOf({ text: spaced({ text: author.name }) })}${index < paper.authors.length - 1 ? ' and' : ''}`);
const bibtexFields = [
  ['author', bibtexAuthors.join(`\n${authorIndent}`)],
  ['title', latexOf({ text: spaced({ text: paper.title }) })],
  ['booktitle', latexOf({ text: spaced({ text: paper.venue }) })],
  ['year', String(paper.year)],
];
const bibtex = `@inproceedings{${paper.citationKey},\n${bibtexFields.map(([name, value]) => `${fieldOf({ name })}${value}},\n`).join('')}}`;
// The entry as the page shows it, its text the entry's, which Copy takes: each of its lines in a span of its own, so that
// a line too long for the box goes on under its field's value (style.css); the authors' lines after the first marked as
// going on with their field, with the indent that puts them under the first in a span of its own, which a phone narrows;
// and each author's name kept whole on its line.
const shownLines = [
  { html: esc(`@inproceedings{${paper.citationKey},`), continued: false },
  ...bibtexFields.flatMap(([name, value]) => (name !== 'author'
    ? [{ html: esc(`${fieldOf({ name })}${value}},`), continued: false }]
    : bibtexAuthors.map((author, at) => ({
      html: `${at ? `<span class="indent">${authorIndent}</span>` : esc(fieldOf({ name }))}<span class="name">${esc(author)}</span>${at === bibtexAuthors.length - 1 ? '},' : ''}`,
      continued: at > 0,
    })))),
  { html: '}', continued: false },
];
const shownBibtex = shownLines.map(({ html, continued }, index) =>
  `<span class="line${continued ? ' continued' : ''}">${html}${index < shownLines.length - 1 ? '\n' : ''}</span>`).join('');
const unmarked = shownBibtex.replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
if (unmarked !== bibtex) fail('the BibTeX entry as the page shows it does not read as the entry itself (shownLines in build.ts)');

// The abstract for the page: paper.json's, with **words** in bold and ==words== highlighted, and each number kept on the
// line of the word before it, a mark between them or not. A mark without its pair stops the build.
const abstract = esc(paper.abstract).replace(/ (?=(?:\*\*|==)?\d)/g, '&nbsp;')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<span class="highlight">$1</span>');
if (/\*\*|==/.test(abstract)) fail('paper.json\'s abstract has a ** or an == without its pair');

// The game, built for the website, in play/: its page, with the website's icon, and beside it in play/assets/ its script
// and stylesheet, which the front page fetches ahead (see index.html).
const buildDirectory = mkdtempSync(join(tmpdir(), 'flint-website-'));
execFileSync('npx', ['vite', 'build', '--outDir', buildDirectory, '--emptyOutDir', '--logLevel', 'warn'], {
  cwd: repositoryRoot, stdio: 'inherit', env: { ...process.env, FLINT_WEBSITE: '1' },
});
const game = readFileSync(join(buildDirectory, 'index.html'), 'utf8');
if (!game.includes('<title>Flint</title>')) fail('the built game has no <title>Flint</title> to put the icon after');
const gameAssets = [...game.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((match) => `play/${match[1]}`);
if (!gameAssets.some((asset) => asset.endsWith('.js'))) fail('the built game has no script beside it in assets/');
// The front page, made before the folder is emptied (see MARK above).
const template = readFileSync(join(websiteDirectory, 'index.html'), 'utf8');
const filled: Record<string, string> = {
  // How many environments the evaluation has, wherever the page says.
  environments: String(environments.length),
  // The paper's title, in the page's title and over the authors on the band over the film; its authors under it, and
  // the band's buttons beside them.
  paperTitle: esc(paper.title),
  authorship,
  actions,
  // The abstract, as paper.json writes it, **words** in bold and ==words== highlighted (style.css), and each number
  // kept on the line of the word before it, so that no line starts with a model's version.
  abstract,
  // The figure of the paper's results, its Figure 4 (left), drawn from its numbers (chart.ts, results.json).
  results: figure,
  hero,
  play: playOf(),
  watch,
  // The theater's models, in the words over their runs: how many, in a word beginning their sentence, of how many the
  // paper evaluated, and their names, each version number kept on the line of its name.
  theaterCount: inWords({ count: theaterModels.length }).replace(/^./, (letter) => letter.toUpperCase()),
  evaluatedCount: inWords({ count: results.models.length }),
  theaterModels: esc(listOf({ items: theaterModels })).replace(/ (?=\d)/g, '&nbsp;'),
  // The paper's BibTeX entry, in the citation at the end of the page, a span a line (shownLines).
  bibtex: shownBibtex,
  // The page's own address, which a shared link names it by, and the picture it shows, each a full address, so with
  // none they are left out.
  preview: websiteUrl
    ? [`<meta property="og:url" content="${esc(websiteUrl)}/" />`, `<meta property="og:image" content="${esc(websiteUrl)}/pictures/preview.jpg" />`,
      `<meta name="twitter:image" content="${esc(websiteUrl)}/pictures/preview.jpg" />`].join('\n    ')
    : '',
};
// {{name}} is filled from above; one it does not fill stops the build, the game's build folder removed first.
const unfilled = [...new Set([...template.matchAll(/\{\{(\w+)\}\}/g)].map(([, name]) => name).filter((name) => !Object.hasOwn(filled, name)))];
if (unfilled.length) {
  rmSync(buildDirectory, { recursive: true });
  fail(`index.html has ${unfilled.map((name) => `{{${name}}}`).join(', ')}, which build.ts does not fill`);
}
const page = template.replace(/\{\{(\w+)\}\}/g, (marker, name: string) => filled[name]);
// Everything checked and the game built, the folder emptied for the site (see MARK above).
rmSync(outDirectory, { recursive: true, force: true });
mkdirSync(join(outDirectory, 'play'), { recursive: true });
writeFileSync(join(outDirectory, MARK), 'Made by website/build.ts, which empties this folder each time it makes the site.\n');
// GitHub Pages serves the folder as it is, rather than through Jekyll.
writeFileSync(join(outDirectory, '.nojekyll'), '');
cpSync(buildDirectory, join(outDirectory, 'play'), { recursive: true });
writeFileSync(join(outDirectory, 'play', 'index.html'),
  game.replace('<title>Flint</title>', () => '<title>Flint</title>\n    <link rel="icon" href="../favicon.svg" />'));
rmSync(buildDirectory, { recursive: true });

writeFileSync(join(outDirectory, 'index.html'), page);
for (const name of ['style.css', 'favicon.svg', 'wordmark.svg']) copyFileSync(join(websiteDirectory, name), join(outDirectory, name));
cpSync(join(websiteDirectory, 'pictures'), join(outDirectory, 'pictures'), { recursive: true });
cpSync(roomPictures, join(outDirectory, 'rooms'), { recursive: true });
cpSync(theaterDirectory, join(outDirectory, 'theater'), { recursive: true });
// Each room's list of runs, in its models' order (see theaterRooms).
for (const [id, room] of theaterRooms) writeFileSync(join(outDirectory, 'theater', `${id}.json`), JSON.stringify(room));

console.log(`${relative(process.cwd(), outDirectory) || '.'}: the website, ${environments.length} environments, for ${websiteUrl}, linking to ${repositoryUrl}`);
