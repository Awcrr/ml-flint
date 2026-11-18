//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// An agent drags a part as a person does (Player.dragToward, the tokens drag_up, drag_down, drag_left and drag_right):
// a press on the part and the hand moved one way across the view, a stop, or five with Shift, counted as a click. Its
// way is the way the spot pressed follows the hand, so the same drag works a part the same way wherever it is pressed
// and wherever its handle stands, where a click's way, the push at the spot clicked, flips as a crank's handle goes
// round. Check it on Flag winch's crank, pressed on its hub's top, bottom and sides, and dragged on and on as its handle
// goes round; on Sliding block, dragged across the view and along it; with Shift; and what a drag no way near the way
// a part goes, and one on nothing, are told.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { add, rotate } from '../src/core/math.ts';
import { roomById } from '../src/rooms/index.ts';
import { buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';
import { agentAct, isCommand, parseToken } from '../src/play/agent.ts';
import { inputRefusal, refusalSaid } from '../src/play/hud.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A player in the room, without a page (as tests/drag.test.ts makes one), and a way to bring the view up to date. */
function playerIn({ sim }: { sim: Sim }): { player: Player; sync: () => void } {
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
  const sync = () => {
    view.update(sim, 0);
    view.scene.updateMatrixWorld(true);
    player.update(0);
  };
  sync();
  return { player, sync };
}

/** Play a token as the harness does (agentAct), the room run on to rest after it. */
const play = ({ token, sim, player }: { token: string; sim: Sim; player: Player }) => {
  const done = agentAct(parseToken(token)!, sim, player);
  sim.settle(4);
  return done;
};

describe('an agent dragging a crank (Flag winch)', () => {
  const crankRoom = () => {
    const sim = new Sim(build(roomById('diagnostic-shift')!, 0));
    const { player, sync } = playerIn({ sim });
    const crank = sim.handle('crank');
    const hub = sim.position(crank.body);
    // A mark on the drum's face, off its axis: seen from in front (+z), clockwise is its angle falling.
    const markAngle = () => {
      const mark = add(sim.position(crank.body), rotate(sim.rotation(crank.body), [0.04, 0, 0]));
      return Math.atan2(mark[1] - hub[1], mark[0] - hub[0]);
    };
    const turnedBy = ({ before }: { before: number }) => Math.atan2(Math.sin(markAngle() - before), Math.cos(markAngle() - before));
    return { sim, player, sync, hub, markAngle, turnedBy };
  };

  it('turns it clockwise as seen dragged right, and anticlockwise dragged left, wherever on it it is pressed', () => {
    const { sim, player, sync, hub, markAngle, turnedBy } = crankRoom();
    let checked = 0;
    for (const [token, clockwise] of [['drag_right', true], ['drag_left', false]] as const) {
      for (const [across, up] of [[0, 0.04], [0, -0.04], [0.04, 0], [-0.04, 0]]) {
        player.lookAt([hub[0] + across, hub[1] + up, hub[2] + 0.065]);
        sync();
        const before = markAngle();
        const done = play({ token, sim, player });
        if (done.reached?.reason === 'end of travel') continue;
        expect(done.ok, `${token}, pressed ${across || up} off the hub`).toBe(true);
        expect(Math.sign(turnedBy({ before })), `${token}, pressed ${across || up} off the hub`).toBe(clockwise ? -1 : 1);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(6);
  });

  it('keeps turning it the same way dragged again and again from one spot, as its handle goes round', () => {
    const { sim, player, sync, hub, markAngle, turnedBy } = crankRoom();
    player.lookAt([hub[0], hub[1] + 0.04, hub[2] + 0.065]);
    sync();
    let turned = 0;
    for (let stroke = 0; stroke < 6; stroke++) {
      const before = markAngle();
      const done = play({ token: 'drag_right', sim, player });
      sync();
      if (done.reached?.reason === 'end of travel') break;
      expect(Math.sign(turnedBy({ before })), `drag ${stroke + 1}`).toBe(-1);
      turned++;
    }
    expect(turned).toBe(6);
  });
});

describe('an agent dragging a block (Sliding block)', () => {
  const blockRoom = () => {
    const sim = new Sim(build(roomById('diagnostic-slide')!, 0));
    const { player, sync } = playerIn({ sim });
    const block = sim.handle('block');
    const stopOf = () => sim.stop(block.joint, true);
    const lookAtBlock = ({ share }: { share: number }) => {
      const box = sim.bounds(block.body);
      player.lookAt([box.min[0] + share * (box.max[0] - box.min[0]), (box.min[1] + box.max[1]) / 2, box.max[2]]);
      sync();
    };
    return { sim, player, sync, block, stopOf, lookAtBlock };
  };

  it('slides it right dragged right and left dragged left, pressed at either end or its middle', () => {
    const { sim, player, block, stopOf, lookAtBlock } = blockRoom();
    while (stopOf() < 3) { sim.click(block.id, 1, 1); sim.settle(4); }
    for (const share of [0.15, 0.5, 0.85]) {
      for (const [token, way] of [['drag_right', 1], ['drag_left', -1]] as const) {
        lookAtBlock({ share });
        const from = stopOf();
        expect(play({ token, sim, player }).ok).toBe(true);
        expect((stopOf() - from) * way, `${token}, pressed ${share} along it`).toBe(1);
      }
    }
  });

  it('slides it five stops with Shift, as one action', () => {
    const { sim, player, stopOf, lookAtBlock } = blockRoom();
    lookAtBlock({ share: 0.5 });
    const from = stopOf(), actions = sim.actions;
    expect(play({ token: 'sdrag_right', sim, player }).ok).toBe(true);
    expect(stopOf() - from).toBe(5);
    expect(sim.actions - actions).toBe(1);
  });

  it('moves nothing dragged up, square to its rail, and says to drag it the way it should go', () => {
    const { sim, player, stopOf, lookAtBlock } = blockRoom();
    lookAtBlock({ share: 0.5 });
    const from = stopOf();
    const done = play({ token: 'drag_up', sim, player });
    expect(done.ok).toBe(false);
    expect(done.reason).toBe('not that way');
    expect(stopOf()).toBe(from);
    expect(refusalSaid(inputRefusal({ kind: 'drag', result: done.reached ?? undefined })!)).toBe('Drag it the way it should go');
  });

  it('finds nothing to drag off any part, and is told so as a click on nothing is', () => {
    const { sim, player, sync } = blockRoom();
    player.lookAt([player.x, 3, player.z - 0.5]);
    sync();
    const done = play({ token: 'drag_right', sim, player });
    expect(done.reached).toBeNull();
    expect(refusalSaid(inputRefusal({ kind: 'drag', result: undefined })!)).toBe('Nothing to click there');
  });
});

describe('the drag tokens', () => {
  it('take Shift and count as commands, as clicks do', () => {
    expect(parseToken('drag_right')).toEqual({ base: 'drag_right', shifted: false });
    expect(parseToken('sdrag_up')).toEqual({ base: 'drag_up', shifted: true });
    expect(parseToken('drag_right 3')).toBeNull();
    for (const token of ['drag_up', 'drag_down', 'drag_left', 'sdrag_right']) expect(isCommand(parseToken(token)!), token).toBe(true);
  });
});
