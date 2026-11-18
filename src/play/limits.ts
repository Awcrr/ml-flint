//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What a player sees and reaches from where it stands, the same for a person and for an agent: how far the camera sees
// up and down, how far it tilts, and how far off the crosshair a click still finds a part. The game uses them
// (player.ts, agent.ts) and the agent harness tells a player them (harness/brief.ts), so a change here is a change in
// both. How far a click reaches is REACH, in core/body.ts.

/** The camera's field of view from top to bottom, in degrees; across, it is as wide as the window's shape makes it. */
export const FIELD_OF_VIEW = 62;

/** How far the view tilts up or down from level, in radians (about 69 degrees). */
export const PITCH_LIMIT = 1.2;

/**
 * When the crosshair is on nothing a click or a push can act on, it still finds a part within ASSIST of the crosshair
 * (radians, about 3.4 degrees) and ASSIST_REACH of the eye (metres), if the part is in plain view: this forgives aiming
 * a little off a small part without reaching past what the crosshair is on.
 */
export const ASSIST = 0.06, ASSIST_REACH = 4.5;
