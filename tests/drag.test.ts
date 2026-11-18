//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A part is dragged: pressed on, moving the mouse the way the spot pressed goes pulls it on stop by stop, for as long
// as it is moved, and the other way back, the view holding still (see Player.grab). Check it on a block sliding
// across the view (Sliding block) from both ends of its rail, where the push rule sends it into the end it is at; on
// a sea cock's lever seen from above from all round it (Holed lighter), whose turn the push rule sets by where the
// player stands; on a winch seen face on (Cable reel), dragged on and on one way and back; on a pair of jaws dragged
// by either, one's handle working the other's joint (Drums on posts). Check too that a part slower than the hand comes
// on after it while it is held and finishes the stop it is on let go (Cable reel), that a part with
// more than two stops, clicked and let go, stays, and that the sim says where a spot goes at each stop. And for rooms'
// solutions, that each click can be made as a drag, as a hint shows it: from where the player starts, or standing near
// the part, pressed on the spot the hint lights and dragged as its hand goes, the part steps the solution's way; a switch
// at its end that way is clicked and let go, as a person flips it. A click no drag makes from anywhere tried fails (in a
// room with a body, tried only where the robot stands, one out of sight there, if no drag would move it). That
// runs on a sample, every eleventh room; `DRAG_ROOMS=all`, or a list of room ids, runs it on those instead, and
// `DRAG_ROOMS_SHARD=k/n` on every nth of them from the kth.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { describe as build, solutionOf, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { add, dot, length, rotate, sub, type Vec3 } from '../src/core/math.ts';
import type { HandleDef, SolutionStep } from '../src/core/types.ts';
import { ROOMS, roomById } from '../src/rooms/index.ts';
import { buildView, type View } from '../src/view/scene.ts';
import { EYE, Player } from '../src/play/player.ts';
import type { InputEvent } from '../src/play/player.ts';
import { runOn } from '../src/play/agent.ts';
import { walkThere } from '../src/core/replay.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A player in the room, without a page (as tests/push.test.ts makes one), playing: the room not paused. */
function playerIn(sim: Sim): { player: Player; view: View; sync: () => void; inputs: InputEvent[] } {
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
  player.paused = false;
  const inputs: InputEvent[] = [];
  player.onInput = (event) => inputs.push(event);
  const sync = () => {
    view.update(sim, 0);
    view.scene.updateMatrixWorld(true);
    player.update(0);
  };
  sync();
  return { player, view, sync, inputs };
}

/** Where a handle is now, in the room. */
const handleAt = (sim: Sim, handle: HandleDef): Vec3 => add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));

/** Whether a handle's part is a switch, which a click let go flips (see Player.letGo): two stops, no wrap or gate. */
const isSwitch = ({ sim, handle }: { sim: Sim; handle: HandleDef }): boolean => {
  const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint);
  return joint?.stops?.length === 2 && !joint.wrap && !joint.gate;
};

/** Move the mouse by `right` and `down` pixels in all, a few pixels at a time, the room running a little between. */
function dragAlong({ player, sim, right, down }: { player: Player; sim: Sim; right: number; down: number }): void {
  const moves = Math.ceil(Math.hypot(right, down) / 4);
  for (let k = 0; k < moves; k++) {
    player.look({ movedRight: right / moves, movedDown: down / moves });
    if (k % 5 === 0) sim.run(0.02);
  }
}

describe('the sim says where a spot goes at each stop', () => {
  it('slides a spot on a slide a stop along its rail, and turns one on a hinge a stop round its axis', () => {
    const slideSim = new Sim(build(roomById('diagnostic-slide')!, 0));
    const block = slideSim.handle('block');
    const at = slideSim.position(block.body);
    const on = slideSim.dragSpot({ handleId: block.id, at, way: 1 })!;
    expect(on[0] - at[0]).toBeCloseTo(0.3, 2);
    // At the start of its rail the block goes no further back.
    expect(slideSim.dragSpot({ handleId: block.id, at, way: -1 })).toBeNull();

    const reelSim = new Sim(build(roomById('cable-reel')!, 0));
    const winch = reelSim.handle('winch');
    const pivot = reelSim.position(winch.body), grip = handleAt(reelSim, winch);
    const turned = reelSim.dragSpot({ handleId: winch.id, at: grip, way: 1 })!;
    // A stop of the winch is 60 degrees: the spot keeps its distance from the axis and moves that far round it.
    expect(length(sub(turned, pivot))).toBeCloseTo(length(sub(grip, pivot)), 3);
    const radius = Math.hypot(grip[0] - pivot[0], grip[1] - pivot[1]);
    if (radius > 0.02) expect(Math.hypot(turned[0] - grip[0], turned[1] - grip[1])).toBeCloseTo(radius, 2);
  });
});

describe('dragging parts', () => {
  it('slides a block across the view the way the hand goes, from either end of its rail (Sliding block)', () => {
    const sim = new Sim(build(roomById('diagnostic-slide')!, 0));
    const { player, sync } = playerIn(sim);
    const block = sim.handle('block');
    const stopOf = () => sim.stop(block.joint, true);
    for (const way of [1, -1] as const) {
      // From each stop but the last that way, a press on the block and a drag that way takes it a stop or more that way.
      for (let start = way > 0 ? 0 : 6; way > 0 ? start < 6 : start > 0; start += way) {
        for (const share of [0.15, 0.5, 0.85]) {
          while (stopOf() !== start) { sim.click(block.id, stopOf() < start ? 1 : -1, 1); sim.settle(4); }
          sync();
          const box = sim.bounds(block.body);
          const from = stopOf();
          player.lookAt([box.min[0] + share * (box.max[0] - box.min[0]), (box.min[1] + box.max[1]) / 2, box.max[2]]);
          sync();
          const yaw = player.yaw;
          player.mouseDown({ back: false, coarse: false });
          dragAlong({ player, sim, right: way * 70, down: 0 });
          player.mouseUp();
          // The view holds still while the block is dragged.
          expect(player.yaw, 'the view held still').toBe(yaw);
          expect((stopOf() - from) * way, `from stop ${from}, pressed ${share} along it, dragged ${way > 0 ? 'right' : 'left'}`).toBeGreaterThanOrEqual(1);
          sim.settle(4);
          sync();
        }
      }
    }
  });

  it('turns a sea cock seen from above the way its lever is dragged, from wherever it is seen (Holed lighter)', () => {
    const sim = new Sim(build(roomById('holed-lighter')!, 0));
    sim.run(0.5);
    const { player, sync } = playerIn(sim);
    const cock = sim.handle('starboard stern');
    const pivot = sim.position(cock.body);
    let checked = 0;
    for (let k = 0; k < 8; k++) {
      for (const way of [1, -1] as const) {
        sim.reset();
        sim.run(0.5);
        player.x = pivot[0] + 1.1 * Math.cos((k * Math.PI) / 4);
        player.z = pivot[2] + 1.1 * Math.sin((k * Math.PI) / 4);
        player.lookAt(handleAt(sim, cock));
        sync();
        // Pressed where a hint would say, and dragged as its hand shows, a little past a stop's pull: the cock turns that way.
        const spot = player.dragFrom({ handleId: cock.id, way });
        if (!spot) continue;
        player.lookAt(spot.at);
        sync();
        const stroke = player.dragStroke({ handleId: cock.id, at: spot.at, way })!;
        const from = sim.stop(cock.joint, true);
        player.mouseDown({ back: false, coarse: false });
        dragAlong({ player, sim, right: 1.2 * stroke.pull[0], down: 1.2 * stroke.pull[1] });
        player.mouseUp();
        expect(sim.stop(cock.joint, true) - from, `seen from ${k * 45} degrees, dragged ${way > 0 ? 'on' : 'back'}`).toBe(way * cock.sign);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(12);
  });

  it('turns a winch seen face on, on and on, dragged steadily the way the spot pressed goes, and back the other way (Cable reel)', () => {
    const sim = new Sim(build(roomById('cable-reel')!, 0));
    const { player, sync } = playerIn(sim);
    const winch = sim.handle('winch');
    const turned = () => sim.stop(winch.joint, true);
    // Paying out first, then hauling the slack back in: hauled in from the start, it stalls against the reel. Seen
    // from in front of it (+z), paying out is clockwise, a turn back about its axis (+z): its stops fall.
    for (const clockwise of [true, false]) {
      player.lookAt(handleAt(sim, winch));
      sync();
      const way = ((clockwise ? -1 : 1) * winch.sign) as 1 | -1;
      const { pull } = player.dragStroke({ handleId: winch.id, at: player.aim()!.point, way })!;
      const length = Math.hypot(...pull), from = turned();
      player.mouseDown({ back: false, coarse: false });
      // A straight drag, 400 pixels, a few at a time: not round and round.
      for (let step = 0; step < 100; step++) {
        player.look({ movedRight: (4 * pull[0]) / length, movedDown: (4 * pull[1]) / length });
        sim.run(0.03);
      }
      player.mouseUp();
      sim.settle(6);
      const moved = turned() - from;
      expect(Math.abs(moved), `${clockwise ? 'clockwise' : 'anticlockwise'}: stops turned`).toBeGreaterThanOrEqual(3);
      expect(Math.sign(moved), clockwise ? 'clockwise' : 'anticlockwise').toBe(clockwise ? -1 : 1);
    }
  });

  it("closes a pair of jaws dragged by either, the right one's handle working the left one's joint (Drums on posts)", () => {
    const sim = new Sim(build(roomById('drum-rotation')!, 0));
    sim.run(0.5);
    const { player, sync } = playerIn(sim);
    // The right jaw rides a slide of its own that steps with the left jaw's: the sim moves a spot on it along that
    // slide, the way a click moves the jaw. A click's push leaves it out, so a click on it goes by its button.
    const rightJaw = sim.handle('right jaw');
    const grip = handleAt(sim, rightJaw);
    const stepped = sim.dragSpot({ handleId: rightJaw.id, at: grip, way: 1 });
    expect(stepped, 'a drag moves the right jaw').not.toBeNull();
    const said = sub(stepped!, grip);
    expect(sim.clickMotion({ handleId: rightJaw.id, at: grip })).toBeNull();
    sim.click(rightJaw.id, 1, 1);
    sim.settle(4);
    const moved = sub(handleAt(sim, rightJaw), grip);
    expect(dot(said, moved) / (length(said) * length(moved)), 'the right jaw goes the way the sim said').toBeGreaterThan(0.95);
    // Pressed on the spot a hint lights, from where the player stands or round the jaw, and dragged the way its hand
    // goes, either jaw steps the pair a stop, as one click.
    for (const name of ['left jaw', 'right jaw']) {
      const handle = sim.handle(name);
      const at = handleAt(sim, handle);
      let spot: { at: Vec3; normal: Vec3 } | null = null;
      for (const [x, z] of standsFor({ sim, at, from: [player.x, player.z] })) {
        [player.x, player.z] = [x, z];
        player.lookAt(at);
        sync();
        spot = player.dragFrom({ handleId: handle.id, way: 1 });
        if (spot) break;
      }
      expect(spot, `${name}: a spot to drag it from`).not.toBeNull();
      player.lookAt(spot!.at);
      sync();
      const { pull } = player.dragStroke({ handleId: handle.id, at: spot!.at, way: 1 })!;
      const before = sim.stop(handle.joint, true), actions = sim.actions;
      player.mouseDown({ back: false, coarse: false });
      player.look({ movedRight: 1.2 * pull[0], movedDown: 1.2 * pull[1] });
      player.mouseUp();
      expect(sim.stop(handle.joint, true) - before, `${name} dragged`).toBe(handle.sign);
      expect(sim.actions - actions, `${name}, one click`).toBe(1);
      sim.settle(4);
    }
  });
});

describe('a part seen turn', () => {
  it('turns clockwise as seen dragged right, and anticlockwise dragged left, wherever on it it is pressed (Flag winch)', () => {
    const sim = new Sim(build(roomById('diagnostic-shift')!, 0));
    const { player, sync } = playerIn(sim);
    const crank = sim.handle('crank');
    const hub = sim.position(crank.body);
    // A mark on the drum's face, off its axis: seen from in front (+z), right and up, clockwise is its angle falling.
    const markAngle = () => {
      const mark = add(sim.position(crank.body), rotate(sim.rotation(crank.body), [0.04, 0, 0]));
      return Math.atan2(mark[1] - hub[1], mark[0] - hub[0]);
    };
    let checked = 0;
    for (const right of [1, -1]) {
      // Pressed above the hub, below it, and to either side: the crank's top, bottom and sides go different ways.
      for (const [across, up] of [[0, 0.04], [0, -0.04], [0.04, 0], [-0.04, 0]]) {
        player.lookAt([hub[0] + across, hub[1] + up, hub[2] + 0.065]);
        sync();
        const before = markAngle(), yaw = player.yaw;
        player.mouseDown({ back: false, coarse: false });
        if (!player.grabbing) continue;
        dragAlong({ player, sim, right: right * 120, down: 0 });
        player.mouseUp();
        expect(player.yaw, 'the view held still').toBe(yaw);
        sim.settle(4);
        // The angle turned, either way round, less than half a turn.
        const turned = Math.atan2(Math.sin(markAngle() - before), Math.cos(markAngle() - before));
        expect(Math.sign(turned), `pressed ${across || up} off the hub, dragged ${right > 0 ? 'right' : 'left'}`).toBe(-right);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(6);
  });
});

describe('a part slower than the hand', () => {
  it('comes on after the hand while it is held, lit till it is there, and let go finishes the stop it is on (Cable reel)', () => {
    const sim = new Sim(build(roomById('cable-reel')!, 0));
    const { player, sync } = playerIn(sim);
    const winch = sim.handle('winch');
    // Paying out, which does not stall against the reel (see above).
    const way = -winch.sign as 1 | -1, lit = way > 0 ? 'forth' : 'back';
    const stopOf = () => sim.stop(winch.joint, true);
    const hold = ({ seconds }: { seconds: number }) => { for (let t = 0; t < seconds; t += 0.02) { sim.run(0.02); player.update(0.02); } };
    const sweep = ({ stops, toward }: { stops: number; toward: 1 | -1 }) => {
      player.lookAt(handleAt(sim, winch));
      sync();
      const spot = player.dragFrom({ handleId: winch.id, way: toward })!;
      player.lookAt(spot.at);
      sync();
      const { pull } = player.dragStroke({ handleId: winch.id, at: spot.at, way: toward })!;
      player.mouseDown({ back: false, coarse: false });
      // At once, far quicker than the winch turns.
      player.look({ movedRight: stops * pull[0], movedDown: stops * pull[1] });
    };
    const from = stopOf();
    sweep({ stops: 4, toward: way });
    hold({ seconds: 1 });
    expect(Math.abs(stopOf() - from), 'a second on, still on its way').toBeLessThan(4);
    expect(player.dragGuide!.lit, 'lit while it catches up').toBe(lit);
    hold({ seconds: 6 });
    expect(stopOf() - from, 'held still, it came on to where the hand went').toBe(4 * way * winch.sign);
    expect(player.dragGuide!.lit, 'there, unlit').toBeNull();
    player.mouseUp();
    sim.settle(4);
    // Swept four back in and let go a second on: it goes to the stop it was on its way to, short of where the hand went.
    const second = stopOf();
    sweep({ stops: 4, toward: -way as 1 | -1 });
    hold({ seconds: 1 });
    const heading = stopOf();
    player.mouseUp();
    sim.settle(6);
    expect(stopOf(), 'let go, it finishes the stop it is on').toBe(heading);
    expect(Math.abs(stopOf() - second), 'and goes no further').toBeLessThan(4);
  });
});

describe('a part held', () => {
  it('stays lit while it is held, wherever the crosshair goes, and not once it is let go', () => {
    const sim = new Sim(build(roomById('diagnostic-slide')!, 0));
    const { player, view, sync } = playerIn(sim);
    const block = sim.handle('block');
    /** Whether any of the block's meshes glows. */
    const lit = () => {
      let glows = false;
      view.scene.traverse((o) => {
        const mesh = o as unknown as { isMesh?: boolean; userData: { body?: string }; material?: { emissive?: { r: number; g: number; b: number } } };
        const glow = mesh.isMesh && mesh.userData.body === block.body ? mesh.material?.emissive : undefined;
        if (glow && glow.r + glow.g + glow.b > 0) glows = true;
      });
      return glows;
    };
    player.lookAt(sim.position(block.body));
    sync();
    view.update(sim, 1 / 60);
    expect(lit(), 'under the crosshair').toBe(true);
    player.mouseDown({ back: false, coarse: false });
    // The crosshair off it, up at the ceiling: held, it stays lit.
    player.lookAt([0, 2.8, -1]);
    sync();
    view.update(sim, 1 / 60);
    expect(lit(), 'held, the crosshair off it').toBe(true);
    player.mouseUp();
    sync();
    view.update(sim, 1 / 60);
    expect(lit(), 'let go, the crosshair off it').toBe(false);
  });
});

/** How far a guide's half bows off the line between its ends, as a share of that line's length: 0 when straight. */
function bow(points: [number, number][]): number {
  const [startX, startY] = points[0], [endX, endY] = points[points.length - 1], chord = Math.hypot(endX - startX, endY - startY);
  const [middleX, middleY] = points[Math.floor(points.length / 2)];
  return Math.abs((endX - startX) * (middleY - startY) - (endY - startY) * (middleX - startX)) / (chord * chord);
}

describe("a part held's guide", () => {
  it('curves over the crosshair for a crank seen face on, the half lit that the hand pulls toward (Flag winch)', () => {
    const sim = new Sim(build(roomById('diagnostic-shift')!, 0));
    const { player, sync } = playerIn(sim);
    const crank = sim.handle('crank');
    expect(player.dragGuide).toBeNull();
    player.lookAt(sim.position(crank.body));
    sync();
    player.mouseDown({ back: false, coarse: false });
    const guide = player.dragGuide!;
    expect(guide.lit).toBeNull();
    // Its top follows the hand: the arrow's halves bow over the crosshair, out to either side.
    for (const half of [guide.forth, guide.back]) {
      expect(bow(half), 'curved').toBeGreaterThan(0.1);
      expect(half.every(([, down]) => down < 0), 'over the crosshair').toBe(true);
    }
    const litEnd = () => { const lit = player.dragGuide!; return lit[lit.lit!][lit[lit.lit!].length - 1][0]; };
    dragAlong({ player, sim, right: 40, down: 0 });
    expect(litEnd(), 'dragged right, the half out to the right lit').toBeGreaterThan(0);
    dragAlong({ player, sim, right: -40, down: 0 });
    expect(litEnd(), 'dragged left, the half out to the left lit').toBeLessThan(0);
    player.mouseUp();
    expect(player.dragGuide).toBeNull();
  });

  it('points straight the way a block slides, its half toward the end of the rail dimmed (Sliding block)', () => {
    const sim = new Sim(build(roomById('diagnostic-slide')!, 0));
    const { player, sync } = playerIn(sim);
    const block = sim.handle('block');
    player.lookAt(sim.position(block.body));
    sync();
    player.mouseDown({ back: false, coarse: false });
    // At the start of its rail, the block slides right across the view, and goes no further back.
    const guide = player.dragGuide!;
    expect(bow(guide.forth)).toBeLessThan(0.01);
    expect(guide.forth[guide.forth.length - 1][0], 'pointing right').toBeGreaterThan(0.8);
    expect(guide.ended).toEqual({ forth: false, back: true });
    dragAlong({ player, sim, right: 70, down: 0 });
    expect(player.dragGuide!.lit).toBe('forth');
    expect(player.dragGuide!.ended.back, 'off the end').toBe(false);
    player.mouseUp();
  });

  it('curves round a mirror turning on its post seen side on, which swings its near side the way it is dragged (Lamp and crate)', () => {
    const sim = new Sim(build(roomById('diagnostic-marks')!, 0));
    const { player, sync } = playerIn(sim);
    const mirror = sim.handle('mirror');
    const post = sim.position(mirror.body);
    // How far the mirror has turned about the upright, right-handed.
    const turnOf = () => { const x = rotate(sim.rotation(mirror.body), [1, 0, 0]); return Math.atan2(-x[2], x[0]); };
    for (const [x, z] of [[0, 1.3], [-0.9, 0.6], [0.9, 0.6]]) {
      sim.reset();
      [player.x, player.z] = [x, z];
      player.lookAt(post);
      sync();
      player.mouseDown({ back: false, coarse: false });
      const guide = player.dragGuide!;
      expect(bow(guide.forth), `seen from ${x}, ${z}: curved`).toBeGreaterThan(0.05);
      // A turn right-handed about the upright takes the mirror's side nearest the eye this way across the screen.
      player.camera.updateMatrixWorld();
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(player.camera.quaternion);
      const toEye = new THREE.Vector3(player.x - post[0], 0, player.z - post[2]).normalize();
      const nearGoesRight = Math.sign(new THREE.Vector3(0, 1, 0).cross(toEye).dot(right));
      const before = turnOf();
      dragAlong({ player, sim, right: 60, down: 0 });
      player.mouseUp();
      sim.settle(4);
      expect(Math.sign(turnOf() - before), `seen from ${x}, ${z}: dragged right, its near side goes right`).toBe(nearGoesRight);
    }
  });
});

describe('a click on a part, let go without dragging', () => {
  it('moves no part with more than two stops, and says to drag it', () => {
    const sim = new Sim(build(roomById('diagnostic-slide')!, 0));
    const { player, sync, inputs } = playerIn(sim);
    const block = sim.handle('block');
    player.lookAt(sim.position(block.body));
    sync();
    const actions = sim.actions;
    player.mouseDown({ back: false, coarse: false });
    player.mouseUp();
    expect(sim.stop(block.joint, true)).toBe(0);
    expect(sim.actions).toBe(actions);
    expect(inputs.at(-1)?.kind).toBe('grab');
  });
});

/** Rooms whose solutions are checked: a sample, or as DRAG_ROOMS says, and its shard. */
function roomsChecked(): RoomFile[] {
  const asked = process.env.DRAG_ROOMS;
  const rooms = !asked ? ROOMS.filter((_, index) => index % 11 === 0)
    : asked === 'all' ? ROOMS : asked.split(',').map((id) => roomById(id.trim())!).filter(Boolean);
  const shard = process.env.DRAG_ROOMS_SHARD?.match(/^(\d+)\/(\d+)$/);
  return shard ? rooms.filter((_, index) => index % Number(shard[2]) === Number(shard[1])) : rooms;
}

/** Where a player is tried standing to drag a part at `at`: where they stand, then round the part, inside the room and clear of its parts. */
function standsFor({ sim, at, from }: { sim: Sim; at: Vec3; from: [number, number] }): [number, number][] {
  const [width, , depth] = sim.desc.size;
  const footprints = sim.partBoxes().filter((b) => b.max[1] > 0.15 && b.min[1] < EYE);
  const clear = ([x, z]: [number, number]) => Math.abs(x) < width / 2 - 0.35 && Math.abs(z) < depth / 2 - 0.35
    && !footprints.some((b) => x > b.min[0] - 0.3 && x < b.max[0] + 0.3 && z > b.min[2] - 0.3 && z < b.max[2] + 0.3);
  const round = [0.9, 1.4, 2].flatMap((radius) => Array.from({ length: 12 }, (_, k): [number, number] =>
    [at[0] + radius * Math.cos((k * Math.PI) / 6), at[2] + radius * Math.sin((k * Math.PI) / 6)]));
  return [from, ...round.filter(clear)];
}

describe("each click of a room's solution, dragged as a hint shows it", () => {
  for (const room of roomsChecked()) {
    it(`${room.id}: a drag from the lit spot works each part the way the solution clicks it`, () => {
      const sim = new Sim(build(room, 0));
      // Run a moment, as a page runs a room before any click: gears and couplings are found as it steps.
      sim.run(0.5);
      const { player, sync } = playerIn(sim);
      const steps: SolutionStep[] = solutionOf(room, 0);
      for (const [index, s] of steps.entries()) {
        if ('click' in s) {
          const handle = sim.handle(s.click);
          const way = s.times > 0 ? 1 : -1;
          const at = handleAt(sim, handle);
          // A player stands where the robot stands, in a room with one, as the page follows it (see Player.follow), the
          // solution's walks having moved it; elsewhere where they stood last, or round the part.
          const robotFeet = sim.body?.feet();
          const stands = robotFeet ? [[robotFeet[0], robotFeet[2]] as [number, number]] : standsFor({ sim, at, from: [player.x, player.z] });
          let worked = false;
          for (const [x, z] of stands) {
            [player.x, player.z] = [x, z];
            player.lookAt(at);
            sync();
            // A part worked as a button is clicked, not dragged: a click its way, a right click back.
            if (handle.button) {
              const before = sim.stop(handle.joint, true), actions = sim.actions;
              player.mouseDown({ back: way < 0, coarse: false });
              player.mouseUp();
              if (sim.actions === actions) continue;
              expect(Math.sign(sim.stop(handle.joint, true) - before), `step ${index + 1}: ${s.click} clicked ${way > 0 ? 'on' : 'back'}`).toBe(way * handle.sign);
              expect(sim.actions - actions, `step ${index + 1}: ${s.click}, one click`).toBe(1);
              worked = true;
              break;
            }
            const spot = player.dragFrom({ handleId: handle.id, way });
            if (!spot) {
              // A switch at its end this way is dragged no further, but pressed and let go it flips (see Player.letGo):
              // pressed where it would be dragged back.
              const pressAt = isSwitch({ sim, handle }) ? player.dragFrom({ handleId: handle.id, way: -way as 1 | -1 }) : null;
              if (!pressAt) continue;
              player.lookAt(pressAt.at);
              sync();
              const before = sim.stop(handle.joint, true), actions = sim.actions;
              player.mouseDown({ back: false, coarse: false });
              player.mouseUp();
              expect(sim.stop(handle.joint, true), `step ${index + 1}: ${s.click} clicked and let go`).not.toBe(before);
              expect(sim.actions - actions, `step ${index + 1}: ${s.click}, one click`).toBe(1);
              worked = true;
              break;
            }
            player.lookAt(spot.at);
            sync();
            const stroke = player.dragStroke({ handleId: handle.id, at: spot.at, way })!;
            const before = sim.stop(handle.joint, true), actions = sim.actions;
            player.mouseDown({ back: false, coarse: false });
            player.look({ movedRight: 1.2 * stroke.pull[0], movedDown: 1.2 * stroke.pull[1] });
            player.mouseUp();
            // Where the drag sent it, or for a step held behind a shift gate, where it goes once the other part is home.
            // Not where it comes to rest: a part may stall short of a stop under its load, a click's as much as a drag's.
            // That way, as one click: one stop, or behind a shift gate, on through the start from the other side of it.
            let sent = sim.stop(handle.joint, true) - before;
            if (sent === 0) {
              sim.settle(4);
              sent = sim.stop(handle.joint, true) - before;
            }
            expect(Math.sign(sent), `step ${index + 1}: ${s.click} dragged ${way > 0 ? 'on' : 'back'}`).toBe(way * handle.sign);
            expect(sim.actions - actions, `step ${index + 1}: ${s.click}, one click`).toBe(1);
            worked = true;
            break;
          }
          // In a room with a body only where the robot stands is tried, and a person can step nearer: a part with no spot
          // in sight from there need only move with a drag (see Sim.dragSpot), as Treadwheel's low keps, below the eye
          // where the solution leaves the robot, do. Elsewhere it is dragged from one of the stands tried.
          if (!worked && sim.desc.body) {
            const moves = sim.dragSpot({ handleId: handle.id, at, way }) ?? sim.dragSpot({ handleId: handle.id, at, way: -way as 1 | -1 });
            expect(moves, `step ${index + 1}: ${s.click} moves with a drag`).not.toBeNull();
          } else expect(worked, `step ${index + 1}: ${s.click} dragged ${way > 0 ? 'on' : 'back'} from where a player stands`).toBe(true);
          // The rest of the clicks, and all of them where it was not dragged, as the solution makes them.
          if (worked) sim.settle(4);
          for (let k = worked ? 1 : 0; k < Math.abs(s.times); k++) {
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
    });
  }
});
