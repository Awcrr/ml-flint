//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Play a room as an agent would, action by action, saving what it sees after each:
// `node scripts/agent-demo.mjs <room-id> "turn_left 30" forward left_click ...` (build first; frames go to shots/agent/).
// The harness for a model (harness/play.ts) does the same: open ?room=<id>&agent, then loop agent.act(token) and
// agent.observe() between the model and the room.

import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [id, ...tokens] = process.argv.slice(2);
mkdirSync('shots/agent', { recursive: true });
const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
page.on('pageerror', (e) => console.log('page error:', e.message));
await page.goto(`file://${resolve('dist/index.html')}?room=${id}&agent`);
await page.waitForFunction(() => window.agent !== undefined);
// The goal is hidden, as the harness hides it, but in a room that keeps it (keepsGoal).
console.log('goal:', (await page.evaluate(() => window.agent.goal)) ?? '(hidden)');
const save = (name, url) => writeFileSync(`shots/agent/${name}.${url.startsWith('data:image/jpeg') ? 'jpg' : 'png'}`, Buffer.from(url.split(',')[1], 'base64'));
save('0-start', await page.evaluate(() => window.agent.observe()));
for (const [i, token] of tokens.entries()) {
  const { frames, ...r } = await page.evaluate((t) => window.agent.act(t), token);
  console.log(`${i + 1} ${token}:`, JSON.stringify(r), frames.length ? `(${frames.length} frames while it moved)` : '');
  const name = `${i + 1}-${token.replace(/\s+/g, '-')}`;
  frames.forEach((url, k) => save(`${name}-moving-${k + 1}`, url));
  save(name, await page.evaluate(() => window.agent.observe()));
}
await browser.close();
