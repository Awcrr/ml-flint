//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Watch what a person sent back: `node scripts/watch.ts results/<file>.json`, or an agent's run, which keeps the same
// file (`node scripts/watch.ts runs/<run>`, its results.json; see harness/play.ts). Serves the releases kept under
// releases/ and the results file, and opens the attempts in the page of the release they were played on, which plays
// each one again (see src/play/watch.ts). An attempt on another release links to that release's page. Attempts played
// on a page that was not a release (the dev server, say), or on a release no longer kept, play on the working tree,
// built for the purpose: the page checks every action against the recording, so it says whether they still play as they
// went. With `--html <page.html>` it makes one page instead, to send: the game, built from the working tree, carrying
// the results, which opens from disk on them. An agent's memento run (runs/<memento run>, harness/memento.ts) is
// watched as its plays together, each an attempt, a click from the next.

import { execFileSync, execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { isResults, type Results } from '../src/play/results.ts';

const { values: opt, positionals: [given] } = parseArgs({ allowPositionals: true, options: { html: { type: 'string' } } });
// A memento run's plays, each a run with its results file, in order.
const plays = given && existsSync(join(given, 'chain.json'))
  ? readdirSync(given).filter((name) => /^episode-\d+$/.test(name)).sort().map((name) => join(given, name, 'results.json')).filter((path) => existsSync(path))
  : [];
const file = plays.length ? join(given!, 'chain.json') : given && existsSync(join(given, 'results.json')) ? join(given, 'results.json') : given;
if (!file || !existsSync(file) || !statSync(file).isFile()) {
  console.error('usage: node scripts/watch.ts <results.json | runs/<run> | runs/<memento run>> [--html <page.html>]');
  process.exit(2);
}
/** The results, read afresh each time, so a run still playing brings its actions since: a memento run's plays in one. */
const load = (): unknown => {
  if (!plays.length) return JSON.parse(readFileSync(file, 'utf8'));
  const each = plays.filter((path) => existsSync(path)).map((path) => JSON.parse(readFileSync(path, 'utf8')) as Results);
  return { ...each[0], exported: new Date().toISOString(), attempts: each.flatMap((r) => r.attempts), feedback: [] };
};
const results = load();
if (!isResults(results)) { console.error(`${file}: not a results file`); process.exit(2); }

const root = resolve(import.meta.dirname, '..');
const build = (dir: string) => execFileSync('npx', ['vite', 'build', '--outDir', dir, '--emptyOutDir', '--logLevel', 'warn'], { cwd: root, stdio: 'inherit' });
// In the browser it was played in: Safari's and Chrome's Math can differ in the last bit, and a few rooms come apart.
const ua = results.browser ?? '';
const app = /Chrome\//.test(ua) ? 'Google Chrome' : /Version\/[\d.]+ .*Safari\//.test(ua) ? 'Safari' : null;

// One page to send, carrying the results in itself: the working tree's, built for it, which opens from disk on the
// attempt (or the list of them) and checks each against its recording, as the watch page does anywhere.
if (opt.html) {
  const dir = mkdtempSync(join(tmpdir(), 'flint-share-'));
  build(dir);
  // Nothing in the results may end the script element they sit in.
  const carried = `<script type="application/json" id="results">${JSON.stringify(results).replace(/</g, '\\u003c')}</script>`;
  writeFileSync(opt.html, readFileSync(join(dir, 'index.html'), 'utf8').replace('</body>', () => `${carried}\n</body>`));
  const n = results.attempts.length;
  console.log(`${opt.html}: ${n} ${n === 1 ? 'attempt' : 'attempts'}, ${(statSync(opt.html).size / 1e6).toFixed(1)} MB.`
    + ` It opens from disk; best in ${app ?? 'the browser it was played in'}.`);
  process.exit(0);
}
const releases = join(root, 'releases');
/** The page name the working tree is served under, beside the releases; no release is called this. */
const TREE = 'working-tree';
const kept = (name: string | null) => name !== null && existsSync(join(releases, name, 'index.html'));

const elsewhere = results.attempts.filter((a) => !kept(a.build.release));
for (const name of new Set(elsewhere.map((a) => a.build.release))) {
  const these = elsewhere.filter((a) => a.build.release === name);
  const commits = [...new Set(these.map((a) => `${a.build.commit.slice(0, 7)}${a.build.dirty ? ' with changes' : ''}`))].join(', ');
  console.log(`${these.length} attempts were played on ${name ? `${name}, which is not kept in releases/` : 'a page that was not a release'}`
    + ` (${commits}): they play on the working tree.`);
}
let tree: string | null = null;
if (elsewhere.length) {
  tree = mkdtempSync(join(tmpdir(), 'flint-watch-'));
  build(tree);
}

const types: Record<string, string> = { '.html': 'text/html', '.json': 'application/json', '.txt': 'text/plain' };
const server = createServer((req, res) => {
  const [path, query = ''] = decodeURIComponent(req.url ?? '/').split('?');
  if (path === '/results.json') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(load())); return; }
  const [, top, name, ...rest] = path.split('/');
  if (top !== 'releases' || !name) { res.writeHead(404); res.end('not found'); return; }
  // A release that is not kept (the page links to the release each attempt was played on) plays on the working tree.
  if (name !== TREE && !kept(name) && tree) {
    res.writeHead(302, { location: `/releases/${TREE}/${rest.join('/')}${query ? `?${query}` : ''}` });
    res.end();
    return;
  }
  const base = name === TREE && tree ? tree : join(releases, name);
  const target = resolve(base, rest.join('/'));
  if (!target.startsWith(base + sep) || !existsSync(target) || !statSync(target).isFile()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': types[extname(target)] ?? 'application/octet-stream' });
  res.end(readFileSync(target));
});
// Always on port 8080 (PORT says otherwise), so an address forwarded from another machine stays the same.
const requestedPort = Number(process.env.PORT ?? 8080);
server.on('error', (e: NodeJS.ErrnoException) => {
  console.error(e.code === 'EADDRINUSE' ? `port ${requestedPort} is in use: stop the watch already serving there, or give PORT=<port>` : e.message);
  process.exit(1);
});
server.listen(requestedPort, '127.0.0.1', () => {
  const { port } = server.address() as { port: number };
  // Open the page of the newest attempt's release, or the working tree; the list there links to the others.
  const newest = results.attempts[results.attempts.length - 1];
  const page = newest && kept(newest.build.release) ? newest.build.release! : TREE;
  // A file of one attempt (an agent's run, say) opens straight on it.
  const one = results.attempts.length === 1 ? `&attempt=${encodeURIComponent(newest.id)}` : '';
  const url = `http://127.0.0.1:${port}/releases/${encodeURIComponent(page)}/index.html?watch=/results.json${one}`;
  console.log(`watch ${file} in ${app ?? 'the default browser'}: ${url}`);
  if (process.platform === 'darwin' && !process.env.NO_OPEN) {
    execFile('open', app ? ['-a', app, url] : [url], (err) => { if (err && app) execFile('open', [url]); });
  } else if (process.platform === 'linux' && (process.env.DISPLAY || process.env.WAYLAND_DISPLAY) && !process.env.NO_OPEN) {
    // Only with a display to open it on (with none, xdg-open would start a text browser). Chrome by its own command
    // where it is installed; Safari has no Linux build, so the default browser for it.
    const chromeCommand = app === 'Google Chrome' ? 'google-chrome' : null;
    execFile(chromeCommand ?? 'xdg-open', [url], (launchError) => { if (launchError && chromeCommand) execFile('xdg-open', [url]); });
  }
});
