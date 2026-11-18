//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Glass, drawn so it reads as glass and not as tinted film: clear where it is seen square on, paler and more solid
// where it is seen edge on (as real glass is, and as film is not), in a cool tint whatever the room's colours. Flat
// glass carries two painted streaks of light across the top corner of each face, as a mirror's glass does
// (mirrors.ts), and a pane's cut edges are sea green; anything round (a barrel, a jar, a ball) carries a streak of
// light from the upper left down its side instead. Phong underneath, lit as any other part is, so breaking.ts can
// tell glass apart by its material.

import * as THREE from 'three';
import type { Shape } from '../core/types.ts';
import { boundPoints } from '../core/bounds.ts';

/** The colour of glass, whatever the room's: a pale aqua. */
export const GLASS_TINT = '#dcefee';
/** The colour of a pane's cut edges, and of the lines along them: glass seen through its thickness is green. */
export const GLASS_EDGE = '#4f8f8a';
/**
 * Glass seen edge on: how solid it is, how far it pales toward white, and how sharply it turns so as it turns away
 * (higher: nearer edge on before it shows).
 */
const RIM_OPACITY = 0.75, RIM_PALE = 0.55, RIM_POWER = 3;
/** A streak of light on glass: how solid it is, and how white. */
const GLINT_OPACITY = 0.5, GLINT_WHITE = 0.85;
/**
 * A face's streaks fade out as it turns edge on, between these (the cosine of the angle it is seen at from square on),
 * so the sides of a glass case, seen edge on, show only their rims and do not cross its front's streaks with theirs.
 */
const FLAT_GLINT_FADE: [number, number] = [0.35, 0.6];
/**
 * A box is a pane, its four narrow faces cut edges, if it is thinner than this share of its next smallest side; a
 * thicker one (a glass block, a shaft built as one box) is glass all round. Panes are under a fifth; blocks, a third.
 */
const PANE_THIN = 0.25;
/** How solid a pane's cut edges are. */
const EDGE_OPACITY = 0.85;
/**
 * On round glass, where the streak of light lies: across the faces turned this far toward the upper left (the view's
 * normal, along the diagonal), and how wide it is either side. A thinner second streak lies inside it.
 */
const ROUND_GLINT = 0.62, ROUND_WIDTH = 0.07, ROUND_THIN = 0.4, ROUND_THIN_WIDTH = 0.025;

/** The box a shape fills, in its own frame. */
export function boundsOf({ shape }: { shape: Shape }): THREE.Box3 {
  return new THREE.Box3().setFromPoints(boundPoints(shape).map((point) => new THREE.Vector3(...point)));
}

/**
 * The material for a glass part of `shape`, `opacity` solid square on. A cylinder or ball is round glass; any other
 * shape is flat, streaked on its faces, but not on a face that faces `middle`, the middle of the glass it is part of
 * (in the part's own frame): seen through the front of a glass case, the inside of its back carries no streaks to cross
 * the front's.
 */
export function glassMaterial({ shape, opacity, middle }: { shape: Shape; opacity: number; middle: THREE.Vector3 }): THREE.MeshPhongMaterial {
  const material = new THREE.MeshPhongMaterial({ color: GLASS_TINT, transparent: true, opacity, depthWrite: false, shininess: 80 });
  const round = shape.kind === 'cylinder' || shape.kind === 'ball';
  const bounds = boundsOf({ shape });
  material.onBeforeCompile = (shader) => {
    if (round) shader.defines = { ...shader.defines, GLASS_ROUND: '' };
    else Object.assign(shader.uniforms, {
      glassCentre: { value: bounds.getCenter(new THREE.Vector3()) }, glassSize: { value: bounds.getSize(new THREE.Vector3()) },
      glassCut: { value: cutAxes({ shape }) }, glassEdge: { value: new THREE.Color(GLASS_EDGE) }, glassMiddle: { value: middle },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VARYINGS}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlassAt = transformed;\nvGlassNormal = objectNormal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${VARYINGS}\n${FRAGMENT_PARS}`)
      .replace('#include <opaque_fragment>', `${FRAGMENT}\n#include <opaque_fragment>`);
  };
  // Flat and round glass compile to different programs.
  material.customProgramCacheKey = () => (round ? 'glass-round' : 'glass-flat');
  return material;
}

/** The axes whose faces are cut edges (1 along each): for a pane, both but the thin one; for anything else, none. */
function cutAxes({ shape }: { shape: Shape }): THREE.Vector3 {
  if (shape.kind !== 'box') return new THREE.Vector3();
  const sorted = [...shape.size].sort((a, b) => a - b);
  if (sorted[0] >= PANE_THIN * sorted[1]) return new THREE.Vector3();
  const thinIndex = shape.size.indexOf(sorted[0]);
  return new THREE.Vector3(1, 1, 1).setComponent(thinIndex, 0);
}

const VARYINGS = /* glsl */ `
  varying vec3 vGlassAt;
  varying vec3 vGlassNormal;
`;

const FRAGMENT_PARS = /* glsl */ `
  #ifndef GLASS_ROUND
    uniform vec3 glassCentre, glassSize, glassCut, glassEdge, glassMiddle;
  #endif
  float glassBand(float d, float at, float width) {
    float w = fwidth(d);
    return 1.0 - smoothstep(width - w, width + w, abs(d - at));
  }
`;

// Runs once the light on the glass is worked out (outgoingLight), before it is written out. On flat glass, a face's
// streaks run across it in the frame of the axis it faces most nearly along: from its upper corner on the side away
// from that axis, `up` the axis along it nearer upright.
const FRAGMENT = /* glsl */ `
  float facing = abs(dot(normal, normalize(vViewPosition)));
  float rim = pow(1.0 - facing, ${RIM_POWER.toFixed(1)});
  float glassAlpha = mix(diffuseColor.a, ${RIM_OPACITY.toFixed(2)}, rim);
  outgoingLight = mix(outgoingLight, vec3(1.0), rim * ${RIM_PALE.toFixed(2)});
  float glint = 0.0;
  #ifdef GLASS_ROUND
    float towardLight = dot(normal.xy, vec2(-0.70710678, 0.70710678));
    glint = max(
      glassBand(towardLight, ${ROUND_GLINT.toFixed(2)}, ${ROUND_WIDTH.toFixed(3)}),
      glassBand(towardLight, ${ROUND_THIN.toFixed(2)}, ${ROUND_THIN_WIDTH.toFixed(3)}));
  #else
    vec3 side = abs(vGlassNormal);
    vec3 face = side.x > side.y && side.x > side.z ? vec3(1.0, 0.0, 0.0) : side.y > side.z ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
    if (dot(face, glassCut) > 0.5) {
      outgoingLight = glassEdge * (0.7 + 0.3 * facing);
      glassAlpha = ${EDGE_OPACITY.toFixed(2)};
    } else {
      vec3 up = face.y > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
      vec3 across = vec3(1.0) - face - up;
      vec3 at = vGlassAt - glassCentre;
      float d = dot(at, up) / dot(glassSize, up) - dot(at, across) / dot(glassSize, across);
      float outward = step(0.0, dot(vGlassNormal, vGlassAt - glassMiddle));
      glint = max(glassBand(d, 0.55, 0.07), glassBand(d, 0.75, 0.025)) * outward
        * smoothstep(${FLAT_GLINT_FADE[0].toFixed(2)}, ${FLAT_GLINT_FADE[1].toFixed(2)}, facing);
    }
  #endif
  outgoingLight = mix(outgoingLight, vec3(1.0), glint * ${GLINT_WHITE.toFixed(2)});
  diffuseColor.a = max(glassAlpha, glint * ${GLINT_OPACITY.toFixed(2)});
`;
