//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A left click pushes a part where it is clicked, and a right click pulls it there (see src/play/push.ts). These tests
// hold the rule to its cases; check it on parts that one fixed way for each button would leave unreadable (Shunting
// yard's blocks, Cable reel's winch, seen face on from where the room starts) and on the grips that work so anyway
// (Tilt maze); and check, for rooms' solutions, that each click can be made as a hint lights it: from where the player
// starts, or standing near the part, a spot on it in sight whose push works it the way the solution clicks it, with the
// button the hint would say, so that aimed at that spot a click does. The solution check runs on a sample, every
// eleventh room; `PUSH_ROOMS=all`, or a list of room ids, runs it on those instead, `PUSH_ROOMS_SHARD=k/n` on every nth
// of them from the kth, and `PUSH_OUT=<file>` adds each click no spot in sight decides to the file, a line of JSON each:
// those go by the handle's way.

import { beforeAll, describe, expect, it } from 'vitest';
import { appendFileSync } from 'node:fs';
import { describe as build, solutionOf, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { add, dot, rotate, type Vec3 } from '../src/core/math.ts';
import type { HandleDef, SolutionStep } from '../src/core/types.ts';
import { ROOMS, roomById } from '../src/rooms/index.ts';
import { buildView, type View } from '../src/view/scene.ts';
import { EYE, Player } from '../src/play/player.ts';
import { runOn } from '../src/play/agent.ts';
import { pushedWay } from '../src/play/push.ts';
import { walkThere } from '../src/core/replay.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A player in the room, without a page (as tests/player-puts.test.ts makes one), and its view. */
function playerIn(sim: Sim): { player: Player; view: View; sync: () => void } {
  const view = buildView(sim.desc);
  const listener = { addEventListener: () => {} };
  const globals = globalThis as Record<string, unknown>;
  globals.window = listener;
  globals.document = listener;
  let player: Player;
  try {
    player = new Player(listener as unknown as HTMLCanvasElement, sim.desc, view, () => sim);
  } finally {
    delete globals.window;
    delete globals.document;
  }
  // The drawing's world matrices brought up to where the bodies are, as drawing a frame does, so the crosshair finds them there.
  const sync = () => {
    view.update(sim, 0);
    view.scene.updateMatrixWorld(true);
    player.update(0);
  };
  sync();
  return { player, view, sync };
}

const jointOf = (sim: Sim, handle: HandleDef) => sim.desc.joints.find((j) => j.id === handle.joint)!;
/** Where a handle is now, in the room. */
const handleAt = (sim: Sim, handle: HandleDef): Vec3 => add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));

describe('the push rule', () => {
  const across = { velocity: [1, 0, 0] as Vec3, spin: null };
  it('pushes a spot that moves along the line of sight away, whichever way the part goes', () => {
    expect(pushedWay({ motion: { velocity: [0, 0, -1], spin: null }, sight: [0, 0, -1], normal: null, toMiddle: [0, 0, 0], halfLength: 0.1 })).toMatchObject({ way: 1, rule: 'sight' });
    expect(pushedWay({ motion: { velocity: [0, 0, 1], spin: null }, sight: [0, 0, -1], normal: null, toMiddle: [0, 0, 0], halfLength: 0.1 })).toMatchObject({ way: -1, rule: 'sight' });
  });

  it('pushes a part moving across the line of sight from the side clicked, toward its middle', () => {
    expect(pushedWay({ motion: across, sight: [0, -0.5, -1], normal: [0, 1, 0], toMiddle: [0.08, 0, 0], halfLength: 0.1 })).toMatchObject({ way: 1, rule: 'side' });
    expect(pushedWay({ motion: across, sight: [0, -0.5, -1], normal: [0, 1, 0], toMiddle: [-0.08, 0, 0], halfLength: 0.1 })).toMatchObject({ way: -1, rule: 'side' });
  });

  it('pushes into the face clicked where the side says nothing', () => {
    expect(pushedWay({ motion: across, sight: [0, 0, -1], normal: [-1, 0, 0], toMiddle: [0, 0, 0], halfLength: 0.1 })).toMatchObject({ way: 1, rule: 'face' });
    expect(pushedWay({ motion: across, sight: [0, 0, -1], normal: [1, 0, 0], toMiddle: [0, 0, 0], halfLength: 0.1 })).toMatchObject({ way: -1, rule: 'face' });
  });

  it('turns a part turning about the line of sight clockwise as seen', () => {
    // Turned right-handed about the line of sight, away from the eye, a part turns clockwise as the eye sees it.
    const facing = { sight: [0, 0, -1] as Vec3, normal: [0, 0, 1] as Vec3, toMiddle: [0, 0, 0] as Vec3, halfLength: 0.1 };
    expect(pushedWay({ ...facing, motion: { velocity: [0, 1, 0], spin: [0, 0, -1] } })).toMatchObject({ way: 1, rule: 'turn' });
    expect(pushedWay({ ...facing, motion: { velocity: [0, 1, 0], spin: [0, 0, 1] } })).toMatchObject({ way: -1, rule: 'turn' });
  });

  it('says nothing where no rule does, nor for a spot that does not move with its part', () => {
    expect(pushedWay({ motion: across, sight: [0, 0, -1], normal: [0, 0, 1], toMiddle: [0, 0, 0], halfLength: 0.1 })).toBeNull();
    expect(pushedWay({ motion: null, sight: [0, 0, -1], normal: [0, 0, 1], toMiddle: [0, 0, 0], halfLength: 0.1 })).toBeNull();
  });
});

describe('pushing parts in rooms', () => {
  it('slides a block across the view the way a push from the end clicked sends it (Shunting yard)', () => {
    const sim = new Sim(build(roomById('shunting-yard')!, 0));
    const { player, sync } = playerIn(sim);
    const lateral = sim.desc.handles.filter((h) => jointOf(sim, h).kind === 'slide' && Math.abs(jointOf(sim, h).axis[0]) > 0.9);
    let checked = 0;
    for (const handle of lateral) {
      // The block's own top, below its handle.
      const box = sim.bounds(handle.body);
      for (const [share, sense] of [[0.12, 1], [0.88, -1]] as const) {
        const spot: Vec3 = [box.min[0] + share * (box.max[0] - box.min[0]), box.max[1] - 0.002, (box.min[2] + box.max[2]) / 2];
        player.lookAt(spot);
        sync();
        const aim = player.aim();
        if (!aim || (aim.body !== handle.body && aim.handle !== handle.id)) continue;
        const pushed = player.pushAt({ handleId: handle.id, aim });
        if (pushed?.rule !== 'side') continue;
        const motion = sim.clickMotion({ handleId: handle.id, at: aim.point })!;
        expect(Math.sign(pushed.way * motion.velocity[0]), `${handle.name} clicked ${sense > 0 ? 'left' : 'right'} of its middle`).toBe(sense);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(4);
  });

  it('turns a winch seen face on clockwise, and seen from its side pushes the top of its drum away (Cable reel)', () => {
    const sim = new Sim(build(roomById('cable-reel')!, 0));
    const { player, sync } = playerIn(sim);
    const winch = sim.handle('winch');
    const drum = sim.position(winch.body);
    // From where the room starts, the winch's handle, on the drum's face toward the player.
    player.lookAt(handleAt(sim, winch));
    sync();
    const facing = player.aim()!;
    expect(facing.body === winch.body || facing.handle === winch.id).toBe(true);
    const turned = player.pushAt({ handleId: winch.id, aim: facing })!;
    expect(turned.rule).toBe('turn');
    const spin = sim.clickMotion({ handleId: winch.id, at: facing.point })!.spin!;
    expect(turned.way * dot(spin, facing.dir)).toBeGreaterThan(0);
    // From its side, a little in front of it, the top of the drum.
    const top = [1, -1].map((off) => {
      player.x = drum[0] + off;
      player.z = drum[2] + 0.8;
      player.lookAt([drum[0], sim.bounds(winch.body).max[1] - 0.01, drum[2]]);
      sync();
      return player.aim();
    }).find((aim) => aim?.body === winch.body)!;
    expect(top).toBeDefined();
    const pushed = player.pushAt({ handleId: winch.id, aim: top })!;
    expect(pushed.rule).toBe('sight');
    expect(pushed.way * dot(sim.clickMotion({ handleId: winch.id, at: top.point })!.velocity, top.dir)).toBeGreaterThan(0);
  });

  it('tips the edge of a table a grip is on down with a click on the grip, as the grips always did (Tilt maze)', () => {
    const sim = new Sim(build(roomById('tilt-maze')!, 0));
    const { player, sync } = playerIn(sim);
    for (const handle of sim.desc.handles) {
      player.lookAt(handleAt(sim, handle));
      sync();
      const aim = player.aim();
      if (!aim || (aim.handle !== handle.id && aim.body !== handle.body)) continue;
      const pushed = player.pushAt({ handleId: handle.id, aim })!;
      expect(pushed, handle.name).not.toBeNull();
      expect(pushed.way * sim.clickMotion({ handleId: handle.id, at: aim.point })!.velocity[1], handle.name).toBeLessThan(0);
    }
  });
});

/** Rooms whose solutions are checked: a sample, or as PUSH_ROOMS says, and its shard. */
function roomsChecked(): RoomFile[] {
  const asked = process.env.PUSH_ROOMS;
  const rooms = !asked ? ROOMS.filter((_, index) => index % 11 === 0)
    : asked === 'all' ? ROOMS : asked.split(',').map((id) => roomById(id.trim())!).filter(Boolean);
  const shard = process.env.PUSH_ROOMS_SHARD?.match(/^(\d+)\/(\d+)$/);
  return shard ? rooms.filter((_, index) => index % Number(shard[2]) === Number(shard[1])) : rooms;
}

/** Where a player is tried standing to click a part at `at`: where they stand, then round the part, inside the room and clear of its parts. */
function standsFor({ sim, at, from }: { sim: Sim; at: Vec3; from: [number, number] }): [number, number][] {
  const [width, , depth] = sim.desc.size;
  const footprints = sim.partBoxes().filter((b) => b.max[1] > 0.15 && b.min[1] < EYE);
  const clear = ([x, z]: [number, number]) => Math.abs(x) < width / 2 - 0.35 && Math.abs(z) < depth / 2 - 0.35
    && !footprints.some((b) => x > b.min[0] - 0.3 && x < b.max[0] + 0.3 && z > b.min[2] - 0.3 && z < b.max[2] + 0.3);
  const round = [0.9, 1.4, 2].flatMap((radius) => Array.from({ length: 12 }, (_, k): [number, number] =>
    [at[0] + radius * Math.cos((k * Math.PI) / 6), at[2] + radius * Math.sin((k * Math.PI) / 6)]));
  return [from, ...round.filter(clear)];
}

describe("each click of a room's solution, as a hint lights it", () => {
  for (const room of roomsChecked()) {
    it(`${room.id}: a spot in sight works each part the way the solution clicks it`, () => {
      const sim = new Sim(build(room, 0));
      // Run a moment, as a page runs a room before any click: gears and couplings are found as it steps.
      sim.run(0.5);
      const { player, sync } = playerIn(sim);
      const unsaid: string[] = [];
      const steps: SolutionStep[] = solutionOf(room, 0);
      for (const [index, s] of steps.entries()) {
        if ('click' in s) {
          const handle = sim.handle(s.click);
          const way = s.times > 0 ? 1 : -1;
          const at = handleAt(sim, handle);
          // A player stands where the robot stands, in a room with one; elsewhere where they stood last, or round the part.
          const stands = sim.desc.body ? [[player.x, player.z] as [number, number]] : standsFor({ sim, at, from: [player.x, player.z] });
          let found = false;
          for (const [x, z] of stands) {
            if (!sim.desc.body) [player.x, player.z] = [x, z];
            player.lookAt(at);
            sync();
            const spot = player.pushSpot({ handleId: handle.id, way });
            if (!spot) continue;
            // Aimed at the spot, the click it says works the part the solution's way.
            player.lookAt(spot.at);
            sync();
            const aim = player.aim();
            expect(aim && (aim.handle === handle.id || aim.body === handle.body), `step ${index + 1}: the spot is on ${s.click}`).toBe(true);
            const pushed = player.pushAt({ handleId: handle.id, aim: aim! });
            expect(pushed ? pushed.way * spot.button : spot.button, `step ${index + 1}: ${s.click}`).toBe(way);
            found = true;
            break;
          }
          if (!found) unsaid.push(`step ${index + 1}: ${s.click} ${way > 0 ? 'on' : 'back'}`);
          for (let k = 0; k < Math.abs(s.times); k++) {
            sim.click(handle.id, way, 1);
            sim.settle(4);
          }
        } else if ('take' in s) {
          sim.take(s.take);
          runOn(sim, () => '');
        } else if ('put' in s) {
          let target: Vec3 | null;
          if ('on' in s) {
            const centre = sim.position(s.on);
            target = sim.surfaceBelow(centre[0] + (s.offset?.[0] ?? 0), centre[2] + (s.offset?.[1] ?? 0), sim.bounds(s.on).max[1] + 0.05);
          } else target = s.at;
          if (target) sim.place(target);
          sim.settle(6);
        } else if ('nudge' in s) {
          sim.nudge(s.nudge, s.by);
          sim.settle(4);
        } else if ('walk' in s) {
          walkThere({ sim, at: s.walk });
          sim.settle(4);
        } else if ('wait' in s) sim.run(s.wait);
      }
      if (process.env.PUSH_OUT) for (const line of unsaid) appendFileSync(process.env.PUSH_OUT, `${JSON.stringify({ room: room.id, unsaid: line })}\n`);
    });
  }
});
