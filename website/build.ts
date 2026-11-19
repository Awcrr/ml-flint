//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Makes the project's website, for GitHub Pages: `node _website/website/build.ts [<folder>]` from a checkout of `main`
// with this branch, `website`, checked out in it at _website/, into _site/ by default (see README.md here). The front
// page is index.html here, its count of the rooms filled in from the room files and its strip for the paper from
// paper.json, and beside it, in play/, the game itself, built from `main` with FLINT_WEBSITE=1 (see src/play/website.ts
// there), which leaves out what is only for playtesters. The site is published from this branch's docs/: make it into
// _website/docs and commit it here.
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
import type { RoomFile } from '../src/core/builder.ts';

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

// The folder is emptied first only if it is empty already or holds a site made here before, never anything else.
const MARK = '.flint-website';
if (existsSync(outDirectory) && readdirSync(outDirectory).length && !existsSync(join(outDirectory, MARK))) {
  fail(`${outDirectory} holds something other than a site made by website/build.ts; give a new or empty folder`);
}
rmSync(outDirectory, { recursive: true, force: true });
mkdirSync(join(outDirectory, 'play'), { recursive: true });
writeFileSync(join(outDirectory, MARK), 'Made by website/build.ts, which empties this folder each time it makes the site.\n');
// GitHub Pages serves the folder as it is, rather than through Jekyll.
writeFileSync(join(outDirectory, '.nojekyll'), '');

// The rooms, as the room list has them, for the page's counts and its rooms to play.
const roomFiles = readdirSync(join(repositoryRoot, 'src', 'rooms')).filter((name) => name.endsWith('.ts') && name !== 'index.ts');
const rooms = await Promise.all(roomFiles.map(async (name) =>
  (await import(join(repositoryRoot, 'src', 'rooms', name))).default as RoomFile));
const esc = (text: string) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!);
const roomById = new Map(rooms.map((room) => [room.id, room]));
const roomOf = ({ id, by }: { id: string; by: string }) => roomById.get(id) ?? fail(`${by} names a room there is none of: ${id}`);

// The theater's runs, in theater/ here, each room's as its list of them has them, for the rooms to watch; they go in the
// site's theater/, where the game in play/ finds them (see THEATER in vite.config.ts).
interface TheaterRun { model: string; name: string; colour: string; ended: { said: string }; solved: boolean; start: number }
const theaterDirectory = join(websiteDirectory, 'theater');
const readTheater = <T>({ name }: { name: string }): T => {
  const file = join(theaterDirectory, name);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as T : fail(`no ${relative(repositoryRoot, file)}, which the theater needs`);
};
const theaterIndex = readTheater<{ featured: string[]; rooms: string[] }>({ name: 'index.json' });
const theaterRuns = new Map(theaterIndex.rooms.map((id) => [id, readTheater<{ runs: TheaterRun[] }>({ name: `${id}.json` }).runs]));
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
// its new shape (index.html).
interface FilmCues { seconds: number; shots: { room: string; start: number }[] }
const film = JSON.parse(readFileSync(join(websiteDirectory, 'pictures', 'film', 'film.json'), 'utf8')) as FilmCues;
const shots = film.shots.map(({ room: id, start }) => {
  const room = roomOf({ id, by: 'film.json' });
  return { start, title: room.title, group: room.group, href: `play/?room=${room.id}` };
});
const [firstShot] = shots;
const hero = `<figure class="film">
        <video width="1920" height="1200" muted loop playsinline autoplay preload="auto"
          aria-label="${esc(`A film of ${shots.length} rooms working their own solutions, the camera following the pieces as they move`)}">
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
// Which model each dot is, as the rooms' cards have them: a dot for each model that solved the room, none for the rest.
const playedBy = [...new Map(theaterIndex.rooms.flatMap((id) => theaterRuns.get(id)!).map((run) => [run.model, run])).values()];
const dotsOf = ({ id }: { id: string }) => `<span class="dots">${theaterRuns.get(id)!.filter((run) => run.solved).map((run) =>
  `<i style="--model: ${run.colour}" title="${esc(`${run.name}: ${run.ended.said}`)}"></i>`).join('')}</span>`;
// The orders the rooms can come in (orders.json, from the playtesters' results and the runs): by how quick
// people found a room against how hard the models did, or by either alone, each either way round; and shuffled. Any
// room an order does not name comes after the rest.
const ordersFile = join(websiteDirectory, 'orders.json');
const roomOrders = existsSync(ordersFile) ? (JSON.parse(readFileSync(ordersFile, 'utf8')) as { orders: Record<'gap' | 'people' | 'models', string[]> }).orders
  : fail(`no ${relative(repositoryRoot, ordersFile)}, the orders the rooms can come in`);
const completed = ({ ids }: { ids: string[] }) => [...ids.filter((id) => theaterRuns.has(id)), ...theaterIndex.rooms.filter((id) => !ids.includes(id))];
const ORDERS = [
  { key: 'gap', ids: completed({ ids: roomOrders.gap }), labels: ['Easy for people, hard for models', 'Hard for people, easy for models'] },
  { key: 'people', ids: completed({ ids: roomOrders.people }), labels: ['Easiest for people', 'Hardest for people'] },
  { key: 'models', ids: completed({ ids: roomOrders.models }), labels: ['Easiest for models', 'Hardest for models'] },
];
type OrderChoice = 'gap' | 'people' | 'models' | 'shuffled';
/**
 * The strip under a room held: over it, the order its rooms come in, chosen from a menu (each order either way round,
 * the reverse as `<key>-reversed`, or shuffled), and the way to find a room by its name; then a card a room, its
 * picture, title and dots, scrolling sideways with an arrow either side, the first held to begin with, each card saying
 * where it comes in each order (`data-at-<key>`); under it, which model each dot is. The page puts the cards in the
 * order chosen, `order` to begin with (see index.html); without its script, they come in `order`, or for shuffled, as
 * the theater lists them.
 */
const stripOf = ({ hrefOf, srcOf, order }: { hrefOf: (id: string) => string; srcOf: (id: string) => string; order: OrderChoice }) => {
  const ids = ORDERS.find((each) => each.key === order)?.ids ?? theaterIndex.rooms;
  const choices = [...ORDERS.flatMap(({ key, labels }) => [{ value: key, label: labels[0] }, { value: `${key}-reversed`, label: labels[1] }]), { value: 'shuffled', label: 'Shuffled' }];
  return `<div class="toolbar">
          <label class="order" hidden><span>Order</span><select data-order>${choices.map(({ value, label }) =>
            `<option value="${value}"${value === order ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>
          <input type="search" placeholder="Find a room of ${ids.length}" aria-label="Find a room by its name" data-find hidden />
        </div>
        <div class="strip">
          <button type="button" class="arrow" data-scroll="-1" aria-label="Earlier rooms" hidden>&lsaquo;</button>
          <ul class="picker">
            ${ids.map((id, index) => `<li${ORDERS.map(({ key, ids: inOrder }) => ` data-at-${key}="${inOrder.indexOf(id)}"`).join('')}><a href="${esc(hrefOf(id))}" data-room="${id}" data-src="${esc(srcOf(id))}"${index === 0 ? ' class="chosen"' : ''}>`
              + `${pictureOf({ id })}<b>${esc(roomOf({ id, by: 'theater/index.json' }).title)}</b>${dotsOf({ id })}</a></li>`).join('\n            ')}
          </ul>
          <button type="button" class="arrow" data-scroll="1" aria-label="Later rooms" hidden>&rsaquo;</button>
        </div>
        <p class="legend"><b>Solved by:</b>${playedBy.map((run) => `<span><i style="--model: ${run.colour}"></i>${esc(run.name)}</span>`).join('')}</p>`;
};

// The rooms to play: every room of the eval, quick for people and hard for the models first. Under the strip, a room at
// random of them and the room held full screen (with the page's script; without, in the game's own page). The holder
// names the game's script and stylesheet, for the page to fetch ahead.
const [firstPlayed] = ORDERS[0].ids;
const playOf = () => `<div class="held computer" data-held="play" data-ahead="${gameAssets.join(' ')}">
        ${stageOf({ id: firstPlayed, src: `play/?room=${firstPlayed}&embed`, verb: 'Play' })}
        ${stripOf({ hrefOf: (id) => `play/?room=${id}`, srcOf: (id) => `play/?room=${id}&embed`, order: 'gap' })}
        <div class="more">
          <a href="#play" data-random="${ORDERS[0].ids.join(' ')}" hidden>Random room</a>
          <a href="play/?room=${firstPlayed}" data-whole>Play full screen</a>
        </div>
      </div>`;

// The rooms to watch: every room the theater has, shuffled each time the page is opened; without the page's script,
// the first as the theater lists them (the first featured room) held.
const [firstWatched] = theaterIndex.rooms;
const watch = `<div class="held" data-held="watch">
        ${stageOf({ id: firstWatched, src: `${theaterHref({ room: firstWatched })}&embed`, verb: 'Watch' })}
        ${stripOf({ hrefOf: (id) => theaterHref({ room: id }), srcOf: (id) => `${theaterHref({ room: id })}&embed`, order: 'shuffled' })}
      </div>`;

/** Where the project is shared, made public, and its website: the addresses the page gives unless told others. */
const PUBLIC_REPOSITORY = 'https://github.com/apple-aiml-research/ml-flint';
const PUBLIC_WEBSITE = 'https://apple-aiml-research.github.io/ml-flint';
const repositoryUrl = (process.env.REPOSITORY_URL || PUBLIC_REPOSITORY).replace(/\/$/, '');
const websiteUrl = (process.env.WEBSITE_URL || PUBLIC_WEBSITE).replace(/\/$/, '');

// The paper (paper.json): its title, its authors with their affiliations and any note (one internship, say), and its
// PDF and BibTeX, each null until there is one. It is a card at the end of the page, as a reference is: until there is a
// PDF the card says the paper is coming, and until there is BibTeX it offers none. An author with `newLine` starts a
// new line of authors.
interface Author { name: string; affiliations: string[]; note?: string; newLine?: boolean }
interface Paper { title: string; pdf: string | null; bibtex: string | null; authors: Author[] }
const paper = JSON.parse(readFileSync(join(websiteDirectory, 'paper.json'), 'utf8')) as Paper;
const wellFormed = typeof paper.title === 'string' && Array.isArray(paper.authors)
  && paper.authors.every((author) => typeof author.name === 'string' && Array.isArray(author.affiliations));
if (!wellFormed) fail('paper.json needs a title, and authors each with a name and a list of affiliations');
// Each affiliation numbered in the order it first comes, and each note marked in turn.
const affiliations = [...new Set(paper.authors.flatMap((author) => author.affiliations))];
const notes = [...new Set(paper.authors.flatMap((author) => (author.note ? [author.note] : [])))];
const NOTE_MARKS = ['*', '†', '‡', '§'];
if (notes.length > NOTE_MARKS.length) fail(`paper.json has ${notes.length} notes; the card marks at most ${NOTE_MARKS.length}`);
const affiliationNumbers = ({ author }: { author: Author }) =>
  affiliations.length > 1 ? author.affiliations.map((affiliation) => affiliations.indexOf(affiliation) + 1).join(',') : '';
const noteMark = ({ author }: { author: Author }) => (author.note ? NOTE_MARKS[notes.indexOf(author.note)] : '');
const paperLink = paper.pdf
  ? `<a class="button" href="${esc(paper.pdf)}">Paper</a>`
  : '<span class="button soon">Paper coming soon</span>';
// The authors spaced apart with no commas, in the lines paper.json starts (style.css), each line wrapping as the width
// needs, and their affiliations under them, as the band over the film and the card both have them.
const authorship = `<p class="authors">${paper.authors.map((author, index) =>
            `${author.newLine && index > 0 ? '<br />' : ''}<span>${esc(author.name)}<sup>${affiliationNumbers({ author })}${noteMark({ author })}</sup></span>`).join(' ')}</p>
          <p class="affiliations">${[
            ...affiliations.map((affiliation, index) => `<span>${affiliations.length > 1 ? `<sup>${index + 1}</sup>` : ''}${esc(affiliation)}</span>`),
            ...notes.map((note, index) => `<span><sup>${NOTE_MARKS[index]}</sup>${esc(note)}</span>`),
          ].join(' · ')}</p>`;
const paperCard = `<section id="paper">
        <h2>Paper</h2>
        <div class="citation">
          <p class="title">${esc(paper.title)}</p>
          ${authorship}
          <div class="links">
            ${paperLink}
            ${paper.bibtex ? '<a class="button" href="#bibtex">BibTeX</a>' : ''}
          </div>
          ${paper.bibtex ? `<pre id="bibtex"><code>${esc(paper.bibtex)}</code></pre>` : ''}
        </div>
      </section>`;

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
cpSync(buildDirectory, join(outDirectory, 'play'), { recursive: true });
writeFileSync(join(outDirectory, 'play', 'index.html'),
  game.replace('<title>Flint</title>', () => '<title>Flint</title>\n    <link rel="icon" href="../favicon.svg" />'));
rmSync(buildDirectory, { recursive: true });

const template = readFileSync(join(websiteDirectory, 'index.html'), 'utf8');
const filled: Record<string, string> = {
  rooms: String(rooms.length),
  repository: repositoryUrl || '#',
  paper: paperCard,
  // The paper's title, in the page's title and over the authors on the band over the film.
  paperTitle: esc(paper.title),
  authorship,
  // The way to the paper under the hero: its PDF, or its card at the end of the page until there is one.
  paperLink: esc(paper.pdf ?? '#paper'),
  hero,
  play: playOf(),
  watch,
  // The picture a shared link shows needs a full address, so with none it is left out.
  preview: websiteUrl
    ? `<meta property="og:image" content="${websiteUrl}/pictures/preview.jpg" />\n    <meta name="twitter:image" content="${websiteUrl}/pictures/preview.jpg" />`
    : '',
};
// {{name}} is filled from above.
const page = template
  .replace(/\{\{(\w+)\}\}/g, (marker, name: string) => filled[name] ?? fail(`index.html has ${marker}, which build.ts does not fill`));
writeFileSync(join(outDirectory, 'index.html'), page);
for (const name of ['style.css', 'favicon.svg', 'wordmark.svg']) copyFileSync(join(websiteDirectory, name), join(outDirectory, name));
cpSync(join(websiteDirectory, 'pictures'), join(outDirectory, 'pictures'), { recursive: true });
cpSync(roomPictures, join(outDirectory, 'rooms'), { recursive: true });
cpSync(theaterDirectory, join(outDirectory, 'theater'), { recursive: true });

console.log(`${relative(process.cwd(), outDirectory) || '.'}: the website, ${rooms.length} rooms, for ${websiteUrl}, linking to ${repositoryUrl}`);
