//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ropes drawn never thinner than ROPE_PIXELS on screen. A straight run of rope or cable is a cylinder along its own y;
// where it would be drawn thinner, far off or a thin cord, each point of it is drawn wider about its middle line, so a
// rope across the room, or a 6 mm cord, shows as plainly as a near one. Nearer, it is drawn as thick as it is.

import * as THREE from 'three';

/** The least a straight rope is drawn across, in the page's pixels. */
const ROPE_PIXELS = 2;

/**
 * Make `material`, for straight runs of rope (cylinders along their own y, scaled across in x and z), draw them never
 * thinner than ROPE_PIXELS: each corner is pushed out from the run's middle line by as much as it falls short.
 */
export function atLeastPixelsWide<M extends THREE.Material>({ material }: { material: M }): M {
  const screenHeight = { value: 800 };
  const size = new THREE.Vector2();
  material.onBeforeRender = (renderer) => { screenHeight.value = renderer.getSize(size).y; };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.ropeScreenHeight = screenHeight;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float ropeScreenHeight;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${WIDEN}`);
  };
  material.customProgramCacheKey = () => 'rope-at-least-pixels-wide';
  return material;
}

// How wide a pixel is (metres) at the depth of the run's middle line there, the same at every depth in an orthographic
// view; and the corner pushed out to half ROPE_PIXELS of them from that line, if it is nearer.
const WIDEN = /* glsl */ `
  {
    vec3 ropeMiddle = vec3(0.0, transformed.y, 0.0);
    vec3 ropeAcross = transformed - ropeMiddle;
    float ropeRadius = length(mat3(modelMatrix) * ropeAcross);
    float ropeDepth = projectionMatrix[3][3] > 0.5 ? 1.0 : -(modelViewMatrix * vec4(ropeMiddle, 1.0)).z;
    float ropePixel = 2.0 * ropeDepth / (projectionMatrix[1][1] * ropeScreenHeight);
    float ropeWanted = ${(ROPE_PIXELS / 2).toFixed(2)} * ropePixel;
    if (ropeRadius > 0.0 && ropeRadius < ropeWanted) transformed = ropeMiddle + ropeAcross * (ropeWanted / ropeRadius);
  }
`;
