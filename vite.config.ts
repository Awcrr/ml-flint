//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** What goes into the page: a change to any of these, not yet committed, means the commit does not say what played. */
const INPUTS = ['src', 'index.html', 'vite.config.ts', 'package.json', 'package-lock.json'];
const git = (...args: string[]) => {
  try { return execFileSync('git', args, { encoding: 'utf8' }).trim(); } catch { return null; }
};

/**
 * Puts the script and stylesheet inside index.html. Opened straight from disk, as a page sent to a player is, a
 * browser refuses to load them from beside it. The style goes where its link was, in the head, and the script at the
 * end of the body: a module script runs once the whole page is read wherever it sits, and in the head its megabytes
 * would come before anything the browser could draw, so the loading screen in index.html would never show while they
 * arrive.
 */
function singleFile(): Plugin {
  return {
    name: 'single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html'];
      if (html?.type !== 'asset') return;
      let page = String(html.source);
      for (const [name, out] of Object.entries(bundle)) {
        const tag = out.type === 'chunk'
          ? new RegExp(`<script type="module" crossorigin src="\\./${name}"></script>`)
          : name.endsWith('.css') ? new RegExp(`<link rel="stylesheet" crossorigin href="\\./${name}">`) : null;
        if (!tag) continue;
        if (!tag.test(page)) throw new Error(`single-file: index.html does not load ${name}`);
        // Nothing in the code may end the tag it sits in.
        const text = (out.type === 'chunk' ? out.code : String(out.source)).replaceAll('</script', '<\\/script').replaceAll('</style', '<\\/style');
        if (out.type === 'chunk') {
          page = page.replace(tag, '');
          const bodyEnd = page.lastIndexOf('</body>');
          page = `${page.slice(0, bodyEnd)}<script type="module">${text}</script>\n${page.slice(bodyEnd)}`;
        } else {
          page = page.replace(tag, () => `<style>${text}</style>`);
        }
        delete bundle[name];
      }
      html.source = page;
    },
  };
}

/** Where the room list's pictures are: one for each room, src/rooms/pictures/<id>.jpg (pictures.mjs on the website branch shoots them). */
const PICTURES = 'src/rooms/pictures';
/**
 * How the room list finds each room's picture (see src/play/pictures.ts). A page made by scripts/release.ts is sent to a
 * person as one file, so its rooms' pictures go inside it, as data URLs, whatever that adds to its size. The website's
 * game finds them beside it, in the site's own rooms/, so that a visitor fetches only those they scroll to. The dev
 * server serves them where they are, and any other build, opened from the working tree, finds them there from dist/.
 */
function roomPictures({ command }: { command: 'build' | 'serve' }): { inline: Record<string, string> } | { at: string } {
  if (command === 'serve') return { at: `/${PICTURES}/` };
  if (process.env.FLINT_WEBSITE === '1') return { at: '../rooms/' };
  if (!process.env.RELEASE_NAME) return { at: `../${PICTURES}/` };
  const offered = process.env.RELEASE_ROOMS ? process.env.RELEASE_ROOMS.split(',') : [];
  const shot = offered.filter((roomId) => existsSync(`${PICTURES}/${roomId}.jpg`));
  return { inline: Object.fromEntries(shot.map((roomId) =>
    [roomId, `data:image/jpeg;base64,${readFileSync(`${PICTURES}/${roomId}.jpg`).toString('base64')}`])) };
}

/**
 * Where the theater's runs are kept: website/theater/ on the website branch, checked out at _website/ in this checkout
 * (see website/README.md there).
 */
const THEATER = '_website/website/theater';
/**
 * Where the website's theater finds its runs, theater/<room>.json (see src/play/theater.ts). The website's game finds
 * them beside it, in the site's own theater/ (see website/build.ts on the website branch); the dev server serves them
 * where they are kept, and any other build, opened from the working tree, finds them there from dist/.
 */
function theaterRuns({ command }: { command: 'build' | 'serve' }): string {
  if (command === 'serve') return `/${THEATER}/`;
  return process.env.FLINT_WEBSITE === '1' ? '../theater/' : `../${THEATER}/`;
}

export default defineConfig(({ command }) => ({
  base: './',
  // Which code a person played, for the results they send back: the commit, whether the page's inputs had changes on
  // top, and, in a page made by scripts/release.ts, its name, its label (which its play carries over under: see
  // seriesOf in src/play/results.ts), the rooms it offers (else every room) and the one variant it offers of each room
  // that it names one for (else all of them).
  define: {
    __BUILD__: JSON.stringify({
      commit: git('rev-parse', 'HEAD') ?? 'unknown',
      dirty: (git('status', '--porcelain', '--', ...INPUTS) ?? '') !== '',
      release: process.env.RELEASE_NAME || null,
      label: process.env.RELEASE_LABEL || null,
      rooms: process.env.RELEASE_ROOMS ? process.env.RELEASE_ROOMS.split(',') : null,
      variants: process.env.RELEASE_VARIANTS ? JSON.parse(process.env.RELEASE_VARIANTS) : null,
    }),
    // In a debug page made by scripts/release.ts, the brief each room was built from (see src/play/briefs.ts).
    __BRIEFS__: process.env.RELEASE_BRIEFS ? readFileSync(process.env.RELEASE_BRIEFS, 'utf8') : 'null',
    // In the project's website's page, made by build.ts on the website branch, whatever is only for playtesters is left
    // out (see src/play/website.ts).
    __WEBSITE__: JSON.stringify(process.env.FLINT_WEBSITE === '1'),
    __PICTURES__: JSON.stringify(roomPictures({ command })),
    __THEATER__: JSON.stringify(theaterRuns({ command })),
  },
  // The dev server looks for what to bundle ahead from the game's page alone, not from every page under the tree: runs/
  // holds a suite's pages (all-rooms.html, harness/share.ts), each carrying a build, gigabytes of them, which ran it out
  // of memory.
  optimizeDeps: { entries: ['index.html'] },
  // The game is one script of some 8 MB, most of it the physics engine: in pieces it would come no sooner.
  build: { modulePreload: { polyfill: false }, cssCodeSplit: false, chunkSizeWarningLimit: 10_000 },
  // The website's game is served, its script a file of its own beside its page (in assets/), which a browser fetches once
  // and keeps whatever room the page's address names: it keeps a page by its whole address, so a page carrying the
  // script would be fetched whole again for each room.
  plugins: process.env.FLINT_WEBSITE === '1' ? [] : [singleFile()],
  // A suite's setup (beforeAll) gets as long as a test: tests/solution.test.ts plays a room's solution there, 3 s alone, and
  // under a full parallel run it can overrun vitest's default 10 s, which fails its tests unrun.
  // Two projects: the game's tests (npm test), and the rooms' quizzes (npm run test:quiz), whose checks
  // play every question's witness in every version, about 80 minutes of one core's time, so they are not in every run
  // of the game's. npm run test:all runs both in one pool of workers, a file to each, as a single project's are.
  test: {
    testTimeout: 120_000,
    hookTimeout: 120_000,
    projects: [
      { extends: true, test: { name: 'game', include: ['tests/**/*.test.ts'], exclude: ['tests/quiz/**', 'tests/quizzes.test.ts'] } },
      { extends: true, test: { name: 'quiz', include: ['tests/quiz/**/*.test.ts', 'tests/quizzes.test.ts'] } },
    ],
  },
}));
