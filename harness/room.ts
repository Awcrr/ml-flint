//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A built room open in a headless browser, played only through its agent interface (`?agent`): a token in,
// the view out. This side is trusted; the model never reaches the page, the build or the room files.

import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { FRAME } from './brief.ts';
import type { AgentResult } from '../src/play/agent.ts';
import type { Attempt } from '../src/play/record.ts';

declare global {
  interface Window {
    agent: { goal?: string; notes?: string; body?: string; act(token: string): AgentResult; observe(): string; attempt(): Attempt; reply(said: string, asked: string[]): void };
  }
}

export interface Room {
  /** The room's goal in a room that keeps its goal (keepsGoal); none otherwise. */
  goal?: string;
  notes?: string;
  /** In a room with a body, what a person is told of it before they start: the robot is solid, and weighs 60 kg. */
  body?: string;
  /** The view as the player sees it, crosshair drawn, as an image (a JPEG; some builds give PNGs). */
  observe(): Promise<Buffer>;
  /** Play a token: what the room said, and the frames taken while it moved (images), before it came to rest. */
  act(token: string): Promise<{ result: Omit<AgentResult, 'frames'>; moving: Buffer[] }>;
  /** The run so far as a person's attempt is recorded (see src/play/record.ts): for the record, never the player. */
  attempt(): Promise<Attempt>;
  /** Note in the record a reply, what the player thought and said and the actions it asked for, before the first. */
  reply(said: string, asked: string[]): Promise<void>;
  close(): Promise<void>;
}

const image = (url: string) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');

/** What kind of image a frame is, from its first bytes: a JPEG, or a PNG from a build that drew them. */
export const imageType = (b: Buffer): 'image/jpeg' | 'image/png' => (b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : 'image/png');

/** `withNotes` opens the room with its notes given (`&notes`), as a hint; `variant` is which version of a room with
 * variants (`&v=`), so the page does not pick one itself. The goal is hidden (`&nogoal`, for a build that shows it
 * otherwise), but in a room that keeps its goal (keepsGoal). */
export async function openRoom({ build, id, withNotes = false, variant = 0 }: {
  build: string; id: string; withNotes?: boolean; variant?: number;
}): Promise<Room> {
  const index = resolve(build, 'index.html');
  const browser = await chromium.launch({
    args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: FRAME });
  // A page error mid-run would leave the room in an unknown state, so it ends the run.
  let failure: string | undefined;
  page.on('pageerror', (e) => { failure ??= e.message; });
  page.on('crash', () => { failure ??= 'page crashed'; });
  const check = () => { if (failure) throw new Error(`room page: ${failure}`); };
  await page.goto(`file://${index}?room=${encodeURIComponent(id)}&v=${variant}&agent${withNotes ? '&notes' : ''}&nogoal`);
  await page.waitForFunction(() => window.agent !== undefined, undefined, { timeout: 60_000 });
  const { goal, notes, body } = await page.evaluate(() => ({ goal: window.agent.goal, notes: window.agent.notes, body: window.agent.body }));
  check();
  return {
    goal,
    notes,
    body,
    async observe() {
      const url = await page.evaluate(() => window.agent.observe());
      check();
      return image(url);
    },
    async act(token) {
      const { frames, ...result } = await page.evaluate((t) => window.agent.act(t), token);
      check();
      return { result, moving: frames.map(image) };
    },
    async attempt() {
      const attempt = await page.evaluate(() => window.agent.attempt());
      check();
      return attempt;
    },
    async reply(said, asked) {
      await page.evaluate(([s, a]) => window.agent.reply(s, a), [said, asked] as const);
      check();
    },
    close: () => browser.close(),
  };
}
