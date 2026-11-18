//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A part glowing white under the crosshair over any hint's light would look lit right after a hint moved on from it,
// the crosshair being on it. So the hint's light wins over the crosshair's on the part it lights, and the part a hint
// has just moved off does not glow under the crosshair until the crosshair leaves it.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { buildView, type View } from '../src/view/scene.ts';
import drumRotation from '../src/rooms/drum-rotation.ts';

beforeAll(async () => {
  await initPhysics();
});

/** How a body glows, after a frame: not at all, white (the crosshair's) or the hint's warm colour. */
function glowOf({ view, body }: { view: View; body: string }): 'none' | 'white' | 'hint' {
  let best = { r: 0, g: 0, b: 0 };
  view.scene.traverse((o) => {
    const mesh = o as unknown as { isMesh?: boolean; userData: { body?: string }; material?: { emissive?: { r: number; g: number; b: number } } };
    const e = mesh.isMesh && mesh.userData.body === body ? mesh.material?.emissive : undefined;
    if (e && e.r + e.g + e.b > best.r + best.g + best.b) best = { r: e.r, g: e.g, b: e.b };
  });
  if (best.r + best.g + best.b === 0) return 'none';
  return Math.abs(best.r - best.b) < 0.01 ? 'white' : 'hint';
}

describe('the crosshair\'s glow and a hint\'s light', () => {
  it('in Drums on posts lights the part the hint lights, and not the one it just moved off, until the crosshair leaves it', () => {
    const sim = new Sim(build(drumRotation, 0));
    const view = buildView(sim.desc);
    const frame = () => view.update(sim, 1 / 60);
    view.setHint({ handle: 'jib:handle' });
    view.setHover({ handle: 'jib:handle' });
    frame();
    // The hint's light, not the crosshair's, on the part it lights.
    expect(glowOf({ view, body: 'jib' })).toBe('hint');
    view.setHint({ handle: 'crosspiece:handle' });
    view.setHover({ handle: 'jib:handle' });
    frame();
    expect(glowOf({ view, body: 'jib' })).toBe('none');
    expect(glowOf({ view, body: 'crosspiece' })).toBe('hint');
    // Off the jib and back, it glows under the crosshair again.
    view.setHover(null);
    frame();
    view.setHover({ handle: 'jib:handle' });
    frame();
    expect(glowOf({ view, body: 'jib' })).toBe('white');
  });

  it('keeps a part held, being dragged, glowing after the hint moves off it', () => {
    const sim = new Sim(build(drumRotation, 0));
    const view = buildView(sim.desc);
    view.setHint({ handle: 'jib:handle' });
    view.setHover({ handle: 'jib:handle', held: true });
    view.setHint({ handle: 'crosspiece:handle' });
    view.update(sim, 1 / 60);
    expect(glowOf({ view, body: 'jib' })).toBe('white');
  });

  it('leaves the crosshair\'s glow alone on a part the hint did not light', () => {
    const sim = new Sim(build(drumRotation, 0));
    const view = buildView(sim.desc);
    view.setHint({ handle: 'trolley:handle' });
    view.setHover({ handle: 'jib:handle' });
    view.setHint({ handle: 'crosspiece:handle' });
    view.update(sim, 1 / 60);
    expect(glowOf({ view, body: 'jib' })).toBe('white');
  });
});
