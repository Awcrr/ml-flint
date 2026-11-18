//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Mirrors that show the room. The broad faces of a mirror part are glass, and the glass shows the room as it looks
// reflected there from wherever the camera is: just before the glass is drawn, the room is drawn for it from the
// camera's mirror image behind it, cut off at the glass, and the glass shows that picture. A splitter's glass shows it
// faintly over what is behind. This is only the look: in the simulation the beams reflect off every face of a mirror
// part, as ever.
//
// A picture is drawn only for glass that faces the camera and is on the screen, at about as many pixels as the glass
// covers there (at most 512 across), so a far mirror costs little. Inside a picture the other mirrors' glass is not
// drawn, only their plates: a mirror seen in a mirror is a pale panel, and nothing recurses.

import * as THREE from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import type { PartDef, RoomDesc, Shape } from '../core/types.ts';
import { wedgePoints } from '../core/sim.ts';

/**
 * The most pixels across a mirror's picture, and how many it gets for each pixel the glass covers on the screen: a
 * few more, so that smoothed down onto the glass its edges do not stair-step.
 */
const MOST = 512, PER_PIXEL = 1.5;
/**
 * Glass smaller than this on the screen (pixels, either way) gets no picture: it shows its plate's face. Glass that
 * had a picture last frame keeps it down to the second, so a small mirror at that size does not flick from one to the
 * other as the camera sways.
 */
const LEAST = 8, KEEP = 6;
/**
 * How far in from a face's edges the glass stops, leaving a rim of the plate round it, and how far in front of the
 * face it lies (metres).
 */
const RIM = 0.012, GAP = 0.0008;
/**
 * How far in front of the face a picture is cut off (metres). Cut exactly at the face, whatever lies on its plane (a
 * backing board's outline grown up to the glass, a frame flush with it) is cut or not by rounding from pixel to pixel,
 * and flickers in the glass as the camera moves; this far in front, it is cleanly cut away.
 */
const CUT = 0.0015;
/** Glass with an edge shorter than this (metres) is not worth drawing: the face stays a pale panel. */
const NARROWEST = 0.01;
/** How much of a splitter's reflection shows over what is behind it. */
const SPLIT = 0.35;
/** The silver the glass is tinted, and by how much: enough to tell a reflection from the room itself. */
const SILVER = new THREE.Color('#dcecf4'), TINT = 0.1;

export interface Mirrors {
  /** Whether any part shows reflections. Only then is the robot posed for mirrors while the camera is at its eye. */
  readonly any: boolean;
  /** Give a part's mesh its glass, if it is a mirror or splitter that shows reflections. */
  dress(mesh: THREE.Mesh, part: PartDef): void;
}

/**
 * The room's mirrors. `enter` and `leave` are called round every picture drawn for one, for what a mirror shows that
 * the camera does not: the walls cut away behind the camera, and the robot whose eye it is.
 */
export function buildMirrors(desc: RoomDesc, hooks: { enter(): void; leave(): void }): Mirrors {
  const glasses: THREE.Mesh[] = [];
  /** One picture serves every mirror in turn: each is drawn straight after its picture. Made when first needed. */
  let target: THREE.WebGLRenderTarget | null = null;
  const pass = new THREE.PerspectiveCamera();
  pass.matrixAutoUpdate = false;
  pass.matrixWorldAutoUpdate = false;
  /** Set while a picture is being drawn. */
  let drawing = false;
  const size = new THREE.Vector2(), normal = new THREE.Vector3(), face = new THREE.Vector3(), eye = new THREE.Vector3();

  /** Draw the picture for `glass` on `plate`, as `camera` would see it, and set the glass to show it. */
  const show = (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, glass: THREE.Mesh, plate: THREE.Mesh, corners: THREE.Vector3[]) => {
    const material = glass.material as THREE.ShaderMaterial;
    const u = material.uniforms;
    const had = u.shows.value > 0.5;
    u.shows.value = 0;
    material.uniformsNeedUpdate = true;
    // The plate lights up with it, when the part is pointed at or refused.
    const lit = (plate.material as THREE.MeshToonMaterial).emissive;
    if (lit) u.glow.value.copy(lit);
    if (drawing || !(camera as THREE.PerspectiveCamera).isPerspectiveCamera) return;
    normal.set(0, 0, 1).transformDirection(glass.matrixWorld);
    face.setFromMatrixPosition(glass.matrixWorld);
    // Seen from behind, the glass is not drawn.
    if (eye.setFromMatrixPosition(camera.matrixWorld).sub(face).dot(normal) <= 0) return;
    face.addScaledVector(normal, -GAP);
    const rect = onScreen(corners.map((c) => c.clone().applyMatrix4(glass.matrixWorld)), camera as THREE.PerspectiveCamera);
    if (!rect) return;
    renderer.getDrawingBufferSize(size);
    const across = ((rect.max.x - rect.min.x) / 2) * size.x, high = ((rect.max.y - rect.min.y) / 2) * size.y;
    const least = had ? KEEP : LEAST;
    if (across < least || high < least) return;
    const k = Math.min(PER_PIXEL, MOST / Math.max(across, high));
    const w = Math.max(1, Math.round(across * k)), h = Math.max(1, Math.round(high * k));

    const toPicture = reflectCamera(pass, camera as THREE.PerspectiveCamera, normal, face, rect, CUT);
    // Into the corner of the picture this glass uses, and only there: the filtering never reaches past its edge.
    u.textureMatrix.value.makeScale(w / MOST, h / MOST, 1).multiply(toPicture).multiply(glass.matrixWorld);
    u.lo.value.set(0.5 / MOST, 0.5 / MOST);
    u.hi.value.set((w - 0.5) / MOST, (h - 0.5) / MOST);

    target ??= picture();
    target.viewport.set(0, 0, w, h);
    target.scissor.set(0, 0, w, h);
    drawing = true;
    for (const g of glasses) g.visible = false;
    plate.visible = false;
    hooks.enter();
    const before = renderer.getRenderTarget(), update = scene.matrixWorldAutoUpdate;
    // Everything stands where the frame being drawn has just put it.
    scene.matrixWorldAutoUpdate = false;
    renderer.setRenderTarget(target);
    renderer.render(scene, pass);
    renderer.setRenderTarget(before);
    scene.matrixWorldAutoUpdate = update;
    hooks.leave();
    plate.visible = true;
    for (const g of glasses) g.visible = true;
    drawing = false;
    u.picture.value = target.texture;
    u.shows.value = 1;
  };

  return {
    get any() { return glasses.length > 0; },

    dress(mesh, p) {
      if (!(p.mirror || p.splitter) || p.reflect === false || !desc.reflections) return;
      for (const f of glassFaces(p.shape)) {
        const extent = new THREE.Box2().setFromPoints(f.corners.map((c) => new THREE.Vector2(c.x, c.y)));
        const material = new THREE.ShaderMaterial({
          uniforms: {
            picture: { value: null }, textureMatrix: { value: new THREE.Matrix4() },
            lo: { value: new THREE.Vector2() }, hi: { value: new THREE.Vector2() },
            shows: { value: 0 }, opacity: { value: p.splitter ? SPLIT : 1 },
            tint: { value: SILVER }, glow: { value: new THREE.Color(0, 0, 0) },
            extent: { value: extent.getSize(new THREE.Vector2()) },
          },
          vertexShader: VERTEX, fragmentShader: FRAGMENT,
          transparent: !!p.splitter, depthWrite: !p.splitter,
        });
        const glass = new THREE.Mesh(polygon(f.corners), material);
        glass.position.copy(f.centre).addScaledVector(f.normal, GAP);
        glass.quaternion.copy(f.turn);
        glass.raycast = () => {};
        glass.userData.glass = true;
        glass.onBeforeRender = (renderer, scene, camera) => show(renderer, scene, camera, glass, mesh, f.corners);
        mesh.add(glass);
        glasses.push(glass);
      }
    },
  };
}

/**
 * The shared picture: at most MOST pixels square, smoothed, and kept in sRGB so its darks do not band. Not
 * multisampled, which costs a software renderer (a headless browser's: the agent's and the screenshots') three times
 * the rest of the frame.
 */
function picture(): THREE.WebGLRenderTarget {
  const t = new THREE.WebGLRenderTarget(MOST, MOST, { colorSpace: THREE.SRGBColorSpace });
  t.scissorTest = true;
  t.resolveDepthBuffer = false;
  return t;
}

/**
 * The part of `camera`'s screen (from -1 to 1 each way) that a flat polygon at `corners` (world) covers, cut to the
 * screen; or null where none of it is on the screen.
 */
export function onScreen(corners: THREE.Vector3[], camera: THREE.PerspectiveCamera): THREE.Box2 | null {
  const view = corners.map((c) => c.clone().applyMatrix4(camera.matrixWorldInverse));
  // What lies behind the near plane does not project: cut the polygon there.
  const near = -camera.near;
  const kept: THREE.Vector3[] = [];
  view.forEach((a, i) => {
    const b = view[(i + 1) % view.length];
    if (a.z <= near) kept.push(a);
    if ((a.z <= near) !== (b.z <= near)) kept.push(a.clone().lerp(b, (near - a.z) / (b.z - a.z)));
  });
  if (!kept.length) return null;
  const rect = new THREE.Box2();
  for (const v of kept) {
    const p = v.applyMatrix4(camera.projectionMatrix);
    rect.expandByPoint(new THREE.Vector2(p.x, p.y));
  }
  rect.intersect(new THREE.Box2(new THREE.Vector2(-1, -1), new THREE.Vector2(1, 1)));
  return rect.isEmpty() || rect.max.x - rect.min.x < 1e-6 || rect.max.y - rect.min.y < 1e-6 ? null : rect;
}

const FLIP = new THREE.Matrix4().makeScale(-1, 1, 1);

/**
 * Set `pass` to see what `camera` sees in a mirror lying on the plane through `face` with normal `normal` (world),
 * the side the normal points to being the room's. It stands at the camera's mirror image, turned the same way
 * mirrored (and flipped left to right, so it is a camera like any other), sees only what is in front of the plane, and
 * sees only `rect`, the part of the camera's screen the mirror covers (from -1 to 1 each way), all across its picture.
 * With `cut`, it sees only what is that far or further in front of the plane. Returns the matrix that takes a world
 * point to where it is in that picture, from 0 to 1 each way, before dividing by the last coordinate.
 */
export function reflectCamera(pass: THREE.PerspectiveCamera, camera: THREE.PerspectiveCamera, normal: THREE.Vector3, face: THREE.Vector3, rect: THREE.Box2, cut = 0): THREE.Matrix4 {
  const [a, b, c] = [normal.x, normal.y, normal.z], k = 2 * normal.dot(face);
  const reflect = new THREE.Matrix4().set(
    1 - 2 * a * a, -2 * a * b, -2 * a * c, k * a,
    -2 * a * b, 1 - 2 * b * b, -2 * b * c, k * b,
    -2 * a * c, -2 * b * c, 1 - 2 * c * c, k * c,
    0, 0, 0, 1,
  );
  pass.matrixWorld.multiplyMatrices(reflect, camera.matrixWorld).multiply(FLIP);
  pass.matrixWorldInverse.copy(pass.matrixWorld).invert();
  // A point on the mirror is where the camera sees it, flipped left to right: so is the mirror's part of the screen.
  const x0 = -rect.max.x, x1 = -rect.min.x, y0 = rect.min.y, y1 = rect.max.y;
  const crop = new THREE.Matrix4().set(
    2 / (x1 - x0), 0, 0, -(x1 + x0) / (x1 - x0),
    0, 2 / (y1 - y0), 0, -(y1 + y0) / (y1 - y0),
    0, 0, 1, 0,
    0, 0, 0, 1,
  );
  const projection = pass.projectionMatrix.multiplyMatrices(crop, camera.projectionMatrix);
  // Taken before the near plane moves, which changes only depth.
  const toPicture = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(projection).multiply(pass.matrixWorldInverse);
  // The near plane moved onto the mirror's (Lengyel's oblique near plane), so nothing behind the mirror is seen. The
  // corner of the view opposite the plane fixes the far plane, which tilts but stays beyond the room.
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, face.clone().addScaledVector(normal, cut)).applyMatrix4(pass.matrixWorldInverse);
  const clip = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
  const inverse = projection.clone().invert();
  const onScreenClip = clip.clone().applyMatrix4(inverse.clone().transpose());
  const q = new THREE.Vector4(Math.sign(onScreenClip.x), Math.sign(onScreenClip.y), 1, 1).applyMatrix4(inverse);
  // The third row becomes the plane scaled to put that corner on the far plane, less the fourth row (0, 0, -1, 0).
  const s = (-2 * q.z) / clip.dot(q);
  const e = projection.elements;
  e[2] = clip.x * s;
  e[6] = clip.y * s;
  e[10] = clip.z * s + 1;
  e[14] = clip.w * s;
  pass.projectionMatrixInverse.copy(projection).invert();
  return toPicture;
}

interface Face {
  /** The middle of the face, its outward normal, and the turn taking z to that normal (the part's frame). */
  centre: THREE.Vector3;
  normal: THREE.Vector3;
  turn: THREE.Quaternion;
  /** The glass's outline in order round the middle, in the frame the turn makes (z = 0). */
  corners: THREE.Vector3[];
}

/**
 * The faces of a part that are glass, in the part's frame: its broadest flat face, and the face opposite if that is at
 * least half as broad (a plate's back). So a box's two broadest faces, a three-cornered plate's two sides, a ramp's
 * slope. A ball, a cylinder or a gear has none, and stays a pale panel.
 */
export function glassFaces(shape: Shape): Face[] {
  let points: [number, number, number][];
  let inset = RIM;
  switch (shape.kind) {
    case 'box': {
      const [x, y, z] = shape.size.map((v) => v / 2);
      points = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((l) => [i * x, j * y, l * z] as [number, number, number])));
      // Its edges are rounded (as shapes.ts rounds them, unless it is too thin): the glass keeps to the flat.
      inset += Math.min(0.03, Math.min(...shape.size) * 0.25);
      break;
    }
    case 'wedge': points = wedgePoints(shape.size); break;
    case 'hull': points = shape.points; break;
    default: return [];
  }
  const geo = new ConvexGeometry(points.map((p) => new THREE.Vector3(...p)));
  const pos = geo.getAttribute('position');
  // The hull's triangles, gathered into flat faces.
  const flats: { normal: THREE.Vector3; offset: number; area: number; corners: THREE.Vector3[] }[] = [];
  for (let i = 0; i + 2 < pos.count; i += 3) {
    const [p, q, r] = [i, i + 1, i + 2].map((j) => new THREE.Vector3().fromBufferAttribute(pos, j));
    const n = q.clone().sub(p).cross(r.clone().sub(p));
    const area = n.length() / 2;
    if (area < 1e-10) continue;
    n.normalize();
    const offset = n.dot(p);
    let f = flats.find((g) => g.normal.dot(n) > 1 - 1e-6 && Math.abs(g.offset - offset) < 1e-6);
    if (!f) flats.push((f = { normal: n, offset, area: 0, corners: [] }));
    f.area += area;
    for (const v of [p, q, r]) if (!f.corners.some((c) => c.distanceTo(v) < 1e-7)) f.corners.push(v);
  }
  geo.dispose();
  if (!flats.length) return [];
  flats.sort((f, g) => g.area - f.area);
  const broad = flats[0];
  const back = flats.find((f) => f.normal.dot(broad.normal) < -1 + 1e-6 && f.area >= broad.area / 2);
  return [broad, ...(back ? [back] : [])].flatMap((f) => {
    const centre = f.corners.reduce((m, c) => m.add(c), new THREE.Vector3()).divideScalar(f.corners.length);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), f.normal);
    const unturn = turn.clone().invert();
    const flat = f.corners.map((c) => c.clone().sub(centre).applyQuaternion(unturn));
    flat.sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));
    const corners = shrink(flat, inset);
    return corners ? [{ centre, normal: f.normal, turn, corners }] : [];
  });
}

/** A convex outline (anticlockwise, z = 0) with every edge moved in by `d`, or null if too little is left of it. */
function shrink(outline: THREE.Vector3[], d: number): THREE.Vector3[] | null {
  const n = outline.length;
  const edges = outline.map((a, i) => {
    const along = outline[(i + 1) % n].clone().sub(a).normalize();
    return { from: a.clone().add(new THREE.Vector3(-along.y, along.x, 0).multiplyScalar(d)), along };
  });
  const out = edges.map((e, i) => {
    const prev = edges[(i + n - 1) % n];
    const cross = prev.along.x * e.along.y - prev.along.y * e.along.x;
    const gap = e.from.clone().sub(prev.from);
    const t = (gap.x * e.along.y - gap.y * e.along.x) / cross;
    return prev.from.clone().addScaledVector(prev.along, t);
  });
  // Moved in too far, an edge shrinks to nothing and turns round.
  const kept = out.every((a, i) => out[(i + 1) % n].clone().sub(a).dot(edges[i].along) > NARROWEST);
  return kept ? out : null;
}

/** A flat convex outline as triangles, facing z. */
function polygon(corners: THREE.Vector3[]): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry().setFromPoints(corners);
  geo.setIndex(corners.slice(2).flatMap((_, i) => [0, i + 1, i + 2]));
  geo.computeVertexNormals();
  return geo;
}

const VERTEX = /* glsl */ `
  uniform mat4 textureMatrix;
  varying vec4 vPicture;
  varying vec2 vAt;
  void main() {
    vPicture = textureMatrix * vec4(position, 1.0);
    vAt = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// The picture, tinted silver, with two faint streaks of light across the top corner as drawn glass has. Without a
// picture (the glass is too small on the screen, or seen from behind) the plate's face shows through.
const FRAGMENT = /* glsl */ `
  uniform sampler2D picture;
  uniform vec2 lo, hi, extent;
  uniform float shows, opacity;
  uniform vec3 tint, glow;
  varying vec4 vPicture;
  varying vec2 vAt;
  float band(float d, float at, float width) {
    float w = fwidth(d);
    return 1.0 - smoothstep(width - w, width + w, abs(d - at));
  }
  void main() {
    if (shows < 0.5) discard;
    vec3 c = texture2D(picture, clamp(vPicture.xy / vPicture.w, lo, hi)).rgb;
    c = mix(c, tint, ${TINT.toFixed(2)});
    float d = vAt.y / extent.y - vAt.x / extent.x;
    c = mix(c, vec3(1.0), 0.16 * max(band(d, 0.55, 0.07), band(d, 0.75, 0.025)));
    gl_FragColor = vec4(c + glow, opacity);
    #include <colorspace_fragment>
  }
`;
