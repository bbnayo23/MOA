// Runnable check for the camera's zoom maths: `pnpm check`
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { clampCenter, clampZoom, fitZoom, groundAt, place, snap } from '../src/world/camera.ts';

// the world's camera: orthographic, its zoom = screen pixels per world unit
const ortho = (aspect: number, view: number) => {
  const c = new THREE.OrthographicCamera((-view / 2) * aspect, (view / 2) * aspect, view / 2, -view / 2, 1, 400);
  c.updateProjectionMatrix();
  return c;
};
const cam = ortho(16 / 10, 9.2);
const look = new THREE.Vector3(9, 0.6, 9);

// zooming "at the cursor": move the look point by how far the ground under the
// cursor slid, and that ground point stays under the cursor
const cursor = new THREE.Vector2(0.55, -0.35);
place(cam, look, 100);
const before = groundAt(cam, cursor)!.clone();
cam.zoom = 1.6; // zoom in to 160%
cam.updateProjectionMatrix();
place(cam, look, 100);
const slid = groundAt(cam, cursor)!.clone();
look.x += before.x - slid.x;
look.z += before.z - slid.z;
place(cam, look, 100);
const after = groundAt(cam, cursor)!;
assert.ok(after.distanceTo(before) < 1e-6, 'the point under the cursor stays put');

// zoom limits
assert.equal(clampZoom(5), 2);
assert.equal(clampZoom(0.01), 0.05);
assert.equal(clampZoom(0.3, 0.42), 0.42); // this screen's own limit

// all the way out, the map still fills the screen edge to edge (wide screen and phone alike): the middle of
// every screen edge is over the map — and a little further out, one way or the other, it isn't any more
const mid = new THREE.Vector3(19.2, 0, 19.2);
const corners = [0, 38.4].flatMap((x) => [0, 38.4].map((z) => new THREE.Vector3(x, 0, z)));
const edges = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => new THREE.Vector2(x * 0.999, y * 0.999));
const onMap = (view: THREE.Camera) =>
  edges.map((e) => groundAt(view, e)!).map((g) => g.x > -1e-6 && g.z > -1e-6 && g.x < 38.4 + 1e-6 && g.z < 38.4 + 1e-6);
for (const [aspect, base] of [[16 / 10, 9.2], [390 / 844, 9.2 * 1.43], [21 / 9, 9.2]]) {
  const z = fitZoom(corners, mid, aspect, base);
  assert.ok(z < 1, `aspect ${aspect.toFixed(2)}: you can still zoom out (${z.toFixed(2)})`);
  const out = ortho(aspect, base / z);
  place(out, mid, 100);
  assert.ok(onMap(out).every(Boolean), `aspect ${aspect.toFixed(2)}: the map reaches every edge`);
  const further = ortho(aspect, (base / z) * 1.05);
  place(further, mid, 100);
  assert.ok(!onMap(further).every(Boolean), `aspect ${aspect.toFixed(2)}: no further out than that`);
}

// the pixel grid: snapping moves the camera less than a pixel, and a still point then lands on whole pixels
const px = 1 / 30;
const grid = ortho(16 / 10, 9.2);
place(grid, new THREE.Vector3(10.0123, 0, 7.777), 100);
const was = grid.position.clone();
snap(grid, px);
assert.ok(grid.position.distanceTo(was) < px, 'snap: under a pixel');
const p0 = new THREE.Vector3(3, 0, 4).project(grid);
place(grid, new THREE.Vector3(10.4, 0, 7.9), 100);
snap(grid, px);
const p1 = new THREE.Vector3(3, 0, 4).project(grid);
const pixels = (d: number, span: number) => ((d / 2) * span) / px; // NDC → world → pixels
const dx = pixels(p1.x - p0.x, 9.2 * 1.6), dy = pixels(p1.y - p0.y, 9.2);
assert.ok(Math.abs(dx - Math.round(dx)) < 1e-6 && Math.abs(dy - Math.round(dy)) < 1e-6, `moved by whole pixels: ${dx}, ${dy}`);

// bounds: 3.6 in from the edge at 100%, tighter in, wider out, centred when the map fits
const S = 19.2, M = 3.6;
assert.deepEqual(clampCenter(new THREE.Vector3(-5, 0, 30), 0, S, 1, M).toArray(), [3.6, 0, 15.6]);
assert.deepEqual(clampCenter(new THREE.Vector3(0, 0, 0), 0, S, 2, M).toArray(), [1.8, 0, 1.8]);
assert.deepEqual(clampCenter(new THREE.Vector3(0, 0, 19), 0, S, 0.3, M).toArray(), [9.6, 0, 9.6]);
// outdoors the ground reaches past the map: the view can follow you out there
assert.deepEqual(clampCenter(new THREE.Vector3(-20, 0, 9.6), -12, 31.2, 1, M).toArray(), [-8.4, 0, 9.6]);

console.log('camera rules ok');
