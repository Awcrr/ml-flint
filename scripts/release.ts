//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Make a page for a person to play: `node scripts/release.ts <room> ...`, `--rooms <file>`, or `--all`. It builds the
// game into one index.html that runs opened straight from disk, offering just those rooms in the order named, and
// recording their play for them to download and send back (see src/play/record.ts). The page is zipped with a note on
// how to play, and kept beside the zip: the results name the commit and the release, and their actions play again on
// this build. A release's page names each room by its number, never by its title, and shows no family, since either
// can give the crux away.
//
//   node scripts/release.ts balance gantry-crane ...    releases/flint-<day>-<commit>.zip
//   --rooms <file>     the rooms in a rooms file (below), labelled by the file's name: sets/team.txt makes
//                      releases/flint-<day>-<commit>-team.zip
//   --all              every room, in the room list's order, labelled all
//   --label <word>     label the release so instead (lower case, digits and hyphens), to tell apart cuts made from one
//                      commit; it is in the release's name in the page, and so in the results sent back. A person's
//                      play carries over between releases under one label (see seriesOf in src/play/results.ts): a
//                      revised page cut under it later finds the rooms they solved solved, their notes and ratings,
//                      and each room's timer where it was.
//   --allow-dirty      build with uncommitted changes to the game (the results will say so)
//   --debug            for a person looking for bugs: each room's pause card shows the brief it was built from (see
//                      src/play/briefs.ts). It gives the answers away, so it is never for results, and the zip's name
//                      ends in -debug.
//
// A rooms file has a room a line, in the order the page is to offer them: its id, for all its variants, or its id and
// a variant's number as the room list names it (`frieze 2`), for that variant alone. A line starting # is a comment,
// for us; a line starting > is a line of a note for the person, put at the top of the zip's How to play.txt.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, relative, resolve } from 'node:path';
import { listOrder, variantCount, type RoomFile } from '../src/core/builder.ts';
import type { Brief } from '../src/play/briefs.ts';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const fail = (why: string): never => { console.error(why); process.exit(2); };
const USAGE = 'usage: node scripts/release.ts <room> ... | --rooms <file> | --all [--label <word>] [--allow-dirty] [--debug]';
const flag = (f: string) => args.includes(f);
const VALUED = ['--rooms', '--label'];
/** The value given after an option that takes one, or null if the option is not given. */
const valueOf = ({ option }: { option: string }): string | null => {
  const at = args.indexOf(option);
  if (at < 0) return null;
  const value = args[at + 1];
  return value === undefined || value.startsWith('--') ? fail(`${option} needs a value\n${USAGE}`) : value;
};
const every = readdirSync(join(root, 'src/rooms')).filter((f) => f.endsWith('.ts') && f !== 'index.ts').map((f) => f.slice(0, -3));
const load = async ({ roomId }: { roomId: string }) => (await import(join(root, 'src/rooms', `${roomId}.ts`))).default as RoomFile;
// Every room in the room list's order, which needs each room's family and title.
const listed = async () => (await Promise.all(every.map((roomId) => load({ roomId })))).sort(listOrder).map((r) => r.id);

/** A rooms file's rooms, each with the variant named for it (from 0) or null for all of them, and its note's lines. */
function readRoomsFile({ path }: { path: string }): { entries: { roomId: string; variant: number | null; line: number }[]; noteLines: string[] } {
  if (!existsSync(path)) fail(`no such rooms file: ${path}`);
  const entries: { roomId: string; variant: number | null; line: number }[] = [];
  const noteLines: string[] = [];
  readFileSync(path, 'utf8').split('\n').forEach((text, index) => {
    const line = index + 1;
    if (text.startsWith('>')) { noteLines.push(text.replace(/^> ?/, '').trimEnd()); return; }
    const words = text.replace(/#.*/, '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    if (words.length > 2 || (words[1] !== undefined && !/^[1-9]\d*$/.test(words[1]))) {
      fail(`${path}:${line}: a room's line is its id, or its id and a variant's number: "${text.trim()}"`);
    }
    entries.push({ roomId: words[0], variant: words[1] === undefined ? null : Number(words[1]) - 1, line });
  });
  return { entries, noteLines };
}

const roomsFile = valueOf({ option: '--rooms' });
const named = args.filter((arg, index) => !arg.startsWith('--') && !VALUED.includes(args[index - 1]));
if (Number(flag('--all')) + Number(roomsFile !== null) + Number(named.length > 0) !== 1) fail(USAGE);
const fromFile = roomsFile === null ? null : readRoomsFile({ path: resolve(roomsFile) });
const rooms = flag('--all') ? await listed() : fromFile ? fromFile.entries.map(({ roomId }) => roomId) : [...new Set(named)];
if (!rooms.length) fail(`${roomsFile ?? 'the release'} names no rooms\n${USAGE}`);
const unknown = rooms.filter((r) => !every.includes(r));
if (unknown.length) fail(`no such room: ${unknown.join(', ')}`);
const twice = rooms.filter((r, index) => rooms.indexOf(r) !== index);
if (twice.length) fail(`${roomsFile}: named twice: ${[...new Set(twice)].join(', ')}`);
// The one variant offered of each room the rooms file names one for, by its id, where the room has more than one.
const variants: Record<string, number> = {};
for (const { roomId, variant, line } of fromFile?.entries ?? []) {
  if (variant === null) continue;
  const count = variantCount(await load({ roomId }));
  if (variant >= count) fail(`${roomsFile}:${line}: ${roomId} has ${count === 1 ? 'no variants' : `variants 1 to ${count}`}, not ${variant + 1}`);
  if (count > 1) variants[roomId] = variant;
}
const noteForPlayer = fromFile?.noteLines.join('\n').trim() ?? '';
const label = valueOf({ option: '--label' }) ?? (flag('--all') ? 'all' : roomsFile ? basename(roomsFile, extname(roomsFile)) : null);
if (label !== null && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(label)) {
  fail(`a release's label is lower case letters, digits and hyphens, not "${label}"${roomsFile ? ': rename the file, or pass --label' : ''}`);
}

const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim();
const commit = git('rev-parse', 'HEAD');
// The same inputs vite.config.ts looks at to say whether the build is dirty.
const changes = git('status', '--porcelain', '--', 'src', 'index.html', 'vite.config.ts', 'package.json', 'package-lock.json');
if (changes && !flag('--allow-dirty')) {
  fail(`the game has uncommitted changes, so the commit would not say what was played:\n${changes}\n`
    + 'Commit them, or pass --allow-dirty.');
}

const releases = join(root, 'releases');
const day = new Date().toLocaleDateString('en-CA');
const debug = flag('--debug');
const base = `flint-${day}-${commit.slice(0, 7)}${label ? `-${label}` : ''}${debug ? '-debug' : ''}`;
let name = base;
for (let k = 2; existsSync(join(releases, name)); k++) name = `${base}-${k}`;
const dir = join(releases, name);

/** For --debug, the brief each room was built from, by the room's id; the diagnostic and seed rooms had none. */
function briefs(): Record<string, Brief> {
  const out: Record<string, Brief> = {};
  for (const f of readdirSync(join(root, 'docs')).filter((f) => /^briefs(-\d+)?\.json$/.test(f))) {
    for (const b of JSON.parse(readFileSync(join(root, 'docs', f), 'utf8'))) {
      const id = b.room ?? b.id;
      if (rooms.includes(id)) out[id] = { title: b.title, brief: b.brief, crux: b.crux, trap: b.trap };
    }
  }
  return out;
}

// A debug page's briefs go to the build in a file, too long for the environment.
const notes = debug ? join(mkdtempSync(join(tmpdir(), 'flint-')), 'briefs.json') : null;
if (notes) writeFileSync(notes, JSON.stringify(briefs()));
execFileSync('npx', ['vite', 'build', '--outDir', dir, '--emptyOutDir', '--logLevel', 'warn'], {
  cwd: root, stdio: 'inherit',
  env: {
    ...process.env, RELEASE_NAME: name, RELEASE_LABEL: label ?? '', RELEASE_ROOMS: rooms.join(','), RELEASE_BRIEFS: notes ?? '',
    RELEASE_VARIANTS: Object.keys(variants).length ? JSON.stringify(variants) : '',
  },
});
if (notes) rmSync(join(notes, '..'), { recursive: true });
writeFileSync(join(dir, 'How to play.txt'), `Flint, ${day}
${noteForPlayer ? `\n${noteForPlayer}\n` : ''}
1. Open index.html in Safari: right-click it, Open With, Safari.
2. Play the rooms in the order the list gives them. In a room, Esc pauses: there you can rate how hard it is and
   write us notes on it. Your play is saved in the browser as you go, so leaving a room or closing the tab loses nothing.
   U takes back your last action, and holding R starts the room again.
3. When you are done, put your name in at the top of the list, press Download results, and email us the file it saves
   (it goes to your Downloads folder). Once it is sent, you can press Clear.
${debug ? `
This page is for finding bugs. Esc in a room also shows the brief it was built from: what the room was meant to be,
the idea that solves it, and the trap. The builders changed some details on purpose, but if the room does not work
the way its brief says, write it in the notes there.
` : ''}`);
execFileSync('zip', ['-qrX', `${name}.zip`, name], { cwd: releases });

const oneVariant = Object.keys(variants).length;
console.log(`${relative(root, join(releases, `${name}.zip`))}: ${rooms.length} rooms${oneVariant ? ` (${oneVariant} at one variant)` : ''}, commit ${commit.slice(0, 7)}${changes ? ' (with uncommitted changes)' : ''}`);
console.log(`kept: ${relative(root, dir)}/index.html, to play results back on`);
