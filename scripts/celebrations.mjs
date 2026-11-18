//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A film of every celebration, to watch them one after another and pick between them:
// `node scripts/celebrations.mjs [--room=<id>] [--out=<dir>] [--every]`.
// Each dance (unaided, ending with the wave), each hooray (with hints, ending with the wave), and each ending (after the
// turn alone, as once the solution was watched, where the ending comes soonest), each a clip of its own with its name
// in the corner, into <dir> (default shots/celebrations), and all of them cut together into celebrations.mp4 there.
// With --every, every dance and every hooray with every ending instead, as tests/celebration.test.ts tries them.
// The room (default diagnostic-reach, long enough for the victory lap) is solved by its solution, and the robot
// celebrates where the player starts. The page's own loop never runs: its clock is paused, and each frame the room is
// stepped on and drawn by hand, so the clips come out the same however slowly this machine draws.

import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, platform } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const options = process.argv.slice(2);
const optionValue = ({ name, fallback }) => options.find((option) => option.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const roomId = optionValue({ name: 'room', fallback: 'diagnostic-reach' });
const outputDirectory = resolve(optionValue({ name: 'out', fallback: 'shots/celebrations' }));
const every = options.includes('--every');

const WIDTH = 1280, HEIGHT = 800, FRAMES_PER_SECOND = 30;
/** The room's own step (seconds), as many to a frame as make up a frame's time. */
const STEP = 1 / 60;
/** How long each clip runs on after the robot stands still (seconds). */
const TAIL = 0.75;

const DANCES = ['bow', 'pirouette', 'lap', 'dab'];
const HOORAYS = ['arms', 'pump', 'clap', 'shimmy'];
const ENDINGS = ['wave', 'point', 'proud', 'overhead', 'flex'];
const UNAIDED = { hints: 0, watched: false }, HINTED = { hints: 1, watched: false }, WATCHED = { hints: 0, watched: true };
/** When the robot stands still (figure.ts's stillAt): unaided, with hints, and once the solution was watched. */
const STILL_AT = { unaided: 6.25, hinted: 4, watched: 3.25 };

const clips = every
  ? [
    ...DANCES.flatMap((dance) => ENDINGS.map((ending) => ({ label: `dance: ${dance} · ending: ${ending}`, help: UNAIDED, dance, ending, seconds: STILL_AT.unaided }))),
    ...HOORAYS.flatMap((hooray) => ENDINGS.map((ending) => ({ label: `hooray: ${hooray} · ending: ${ending}`, help: HINTED, hooray, ending, seconds: STILL_AT.hinted }))),
  ]
  : [
    ...DANCES.map((dance) => ({ label: `dance: ${dance}`, help: UNAIDED, dance, ending: 'wave', seconds: STILL_AT.unaided })),
    ...HOORAYS.map((hooray) => ({ label: `hooray (with hints): ${hooray}`, help: HINTED, hooray, ending: 'wave', seconds: STILL_AT.hinted })),
    ...ENDINGS.map((ending) => ({ label: `ending: ${ending}`, help: WATCHED, ending, seconds: STILL_AT.watched })),
  ];

const workDirectory = mkdtempSync(join(tmpdir(), 'flint-celebrations-'));
execFileSync('npx', ['vite', 'build', '--outDir', join(workDirectory, 'game'), '--emptyOutDir', '--logLevel', 'warn'], { stdio: 'inherit' });
const gameAddress = `file://${join(workDirectory, 'game', 'index.html')}?room=${roomId}&v=0&shot=1`;
rmSync(outputDirectory, { recursive: true, force: true });
mkdirSync(outputDirectory, { recursive: true });

// Drawn by the graphics card on a Mac, in software elsewhere, as pictures.mjs on the website branch does.
const drawing = platform() === 'darwin' ? ['--use-gl=angle', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args: ['--allow-file-access-from-files', ...drawing] });
const clipFiles = [];
for (const [clipIndex, clip] of clips.entries()) {
  const clipName = `${String(clipIndex + 1).padStart(2, '0')}-${[clip.dance, clip.hooray, clip.ending].filter(Boolean).join('-')}${clip.help.watched ? '-watched' : ''}`;
  const clipFile = join(outputDirectory, `${clipName}.mp4`);
  const played = await filmClip({ clip, clipFile });
  const wanted = { dance: clip.help === UNAIDED ? clip.dance : null, hooray: clip.help === HINTED ? clip.hooray : null, ending: clip.ending };
  const swapped = Object.keys(wanted).filter((key) => played[key] !== wanted[key]);
  console.log(`${clipName}.mp4${swapped.length ? `  (no room for it here: played ${swapped.map((key) => `${key} ${played[key]}`).join(', ')})` : ''}`);
  clipFiles.push(clipFile);
}
await browser.close();

const listFile = join(workDirectory, 'clips.txt');
writeFileSync(listFile, clipFiles.map((clipFile) => `file '${clipFile}'`).join('\n'));
await runFfmpeg({ args: ['-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', '-movflags', '+faststart', join(outputDirectory, 'celebrations.mp4')] });
rmSync(workDirectory, { recursive: true });
console.log(`all of them, one after another: ${join(outputDirectory, 'celebrations.mp4')}`);

/**
 * One celebration, `clip`, filmed into `clipFile`: the room loaded on a paused clock and solved, a beat of it solved,
 * then the celebration, a frame at a time, until the robot has stood still a while. What it played, back.
 */
async function filmClip({ clip, clipFile }) {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  page.on('pageerror', (error) => { throw error; });
  await page.clock.install({ time: 0 });
  await page.goto(gameAddress);
  await page.waitForFunction(() => window.game !== undefined);
  await page.clock.pauseAt(60_000);
  const played = await page.evaluate(({ clip }) => {
    const { sim, player } = window.game;
    const view = player.view;
    for (let step = 0; step < 90; step++) sim.step();
    window.game.replay();
    // Nothing the crosshair is on is lit.
    const setHover = view.setHover.bind(view);
    view.setHover = () => setHover(null);
    return window.game.celebrate({ help: clip.help, dance: clip.dance, hooray: clip.hooray, ending: clip.ending });
  }, { clip });
  const encoder = startEncoder({ clipFile });
  const frameCount = Math.round((clip.seconds + TAIL) * FRAMES_PER_SECOND);
  for (let frameIndex = 0; frameIndex < frameCount; frameIndex++) {
    const picture = await page.evaluate(({ label, frameSeconds, step }) => {
      const { sim } = window.game;
      for (let stepIndex = 0; stepIndex < Math.round(frameSeconds / step); stepIndex++) sim.step();
      window.game.render(frameSeconds);
      // The frame, its name in the top left corner on a pale card.
      const drawn = document.querySelector('canvas');
      const labelled = document.createElement('canvas');
      labelled.width = drawn.width;
      labelled.height = drawn.height;
      const context = labelled.getContext('2d');
      context.drawImage(drawn, 0, 0);
      const fontSize = Math.round(labelled.height * 0.04);
      context.font = `600 ${fontSize}px -apple-system, "Helvetica Neue", Arial, sans-serif`;
      const padding = fontSize * 0.5, textWidth = context.measureText(label).width;
      context.fillStyle = 'rgba(255, 255, 255, 0.85)';
      context.beginPath();
      context.roundRect(fontSize * 0.6, fontSize * 0.6, textWidth + 2 * padding, fontSize + 2 * padding, padding);
      context.fill();
      context.fillStyle = '#2c2622';
      context.textBaseline = 'top';
      context.fillText(label, fontSize * 0.6 + padding, fontSize * 0.6 + padding * 1.1);
      return labelled.toDataURL('image/png').slice('data:image/png;base64,'.length);
    }, { label: clip.label, frameSeconds: 1 / FRAMES_PER_SECOND, step: STEP });
    await encoder.write({ picture: Buffer.from(picture, 'base64') });
  }
  await encoder.done();
  await page.close();
  return played;
}

/** An ffmpeg taking PNG frames as they are drawn into an H.264 `clipFile`. `write` waits while it catches up. */
function startEncoder({ clipFile }) {
  const encoder = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FRAMES_PER_SECOND), '-i', '-',
    '-vf', `scale=${WIDTH}:${HEIGHT}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-tune', 'animation', '-an', clipFile],
  { stdio: ['pipe', 'inherit', 'inherit'] });
  const finished = new Promise((resolve, reject) => {
    encoder.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg stopped (${code}) making ${clipFile}`))));
  });
  return {
    write: ({ picture }) => new Promise((resolve) => { if (encoder.stdin.write(picture)) resolve(); else encoder.stdin.once('drain', resolve); }),
    done: () => { encoder.stdin.end(); return finished; },
  };
}

/** ffmpeg, quietly, waited for. */
function runFfmpeg({ args }) {
  return new Promise((resolve, reject) => {
    const run = spawn('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
    run.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg stopped (${code}): ${args.join(' ')}`))));
  });
}
