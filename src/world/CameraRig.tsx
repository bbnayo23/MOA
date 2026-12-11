import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { fromGame, toGame } from '../bridge';
import { HUB } from '../data/themes';
import { ART } from './Avatar';
import { PITCH, ZOOM, clampCenter, clampZoom, fitZoom, gesture, groundAt, place, snap } from './camera';
import { walkRadius } from './path';
import type { Agent, Sim } from './sim';
import { T } from './space';

/** How much of the world (its height, in world units) the view shows at 100% (more on portrait screens). */
const BASE = 12.5;
/** The (orthographic) camera's distance: only for what's in front of it, not for size. */
const DIST = 100;
/** How far in from the map's edge the camera centre may go at 100%. */
const MARGIN = T * 1.5;
/** Screen right and screen down, along the ground (the camera looks from the +x +z side); down is foreshortened by the tilt. */
const RIGHT = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2);
const DOWN = new THREE.Vector3(Math.SQRT1_2, 0, Math.SQRT1_2);
const SIN_PITCH = Math.sin(PITCH);
const tmp = new THREE.Vector3();
const drifted = new THREE.Vector3();

interface Cam {
  zoom: number;
  zoomTo: number;
  /** As far out as this screen goes: the space still filling it edge to edge (at least out to 50%). */
  min: number;
  /** "기본 화면": 100%; the town 50%, its whole ring of shops in view (on an upright phone, as far out as it goes). */
  home: number;
  /** Where the camera follows me to (eased). */
  focus: THREE.Vector3 | null;
  /** How far the player has dragged the view away from me. */
  pan: THREE.Vector3;
  /** Keep this ground point under this screen point while zooming (cursor / fingers / centre). */
  anchor: { ndc: THREE.Vector2; world: THREE.Vector3 } | null;
  /** Gliding back to me at 100% ("기본 화면"). */
  homing: boolean;
  dragging: boolean;
  /** Let go mid-swipe: the view glides on at this speed (world units/s), slowing down. */
  fling: THREE.Vector3;
  /** Eased `raised`: how far (0 … 1) the view has slid to show me above a game card. */
  lift: number;
}

/**
 * Quarter-view camera that follows me, plus zoom (wheel at the cursor, pinch
 * between the fingers, the +/− buttons at the centre) and pan (drag the
 * ground). Zooming out goes until the space fills the screen edge to edge (not
 * a patch in the middle of it), the view drifting to its middle on the way;
 * zoomed in it never shows past the map, and once I walk off it comes back to me.
 */
/** `onDpr`: the canvas's pixel ratio this zoom wants (the canvas takes it as its `dpr` prop, so a re-render keeps it). */
export function CameraRig({ sim, me, raised = false, onDpr }: { sim: Sim; me: Agent; raised?: boolean; onDpr: (dpr: number) => void }) {
  const { camera, gl } = useThree();
  const dpr = useRef(0);
  const c = useRef<Cam>({ zoom: 1, zoomTo: 1, min: 0.5, home: 1, focus: null, pan: new THREE.Vector3(), anchor: null, homing: false, dragging: false, fling: new THREE.Vector3(), lift: 0 }).current;
  const reported = useRef('');
  const fitted = useRef('');
  // a new space: start on me at its 기본 화면, not wherever the view was dragged / zoomed to in the last one
  useEffect(() => {
    c.pan.set(0, 0, 0);
    c.focus = null;
    c.anchor = null;
    fitted.current = '';
  }, [sim, c]);
  // the ground the camera may show: the map, or outdoors the round land around it; all the way out, the map
  // (`floor`: its corners) fills the screen
  const ground = useMemo(() => {
    const S = sim.size * T, mid = new THREE.Vector3(S / 2, 0, S / 2);
    const R = sim.wild ? walkRadius(sim.size, sim.wild) * T : S / 2;
    const floor = [0, S].flatMap((x) => [0, S].map((z) => new THREE.Vector3(x, 0, z)));
    return { lo: mid.x - R, hi: mid.x + R, mid, floor };
  }, [sim]);

  // where the camera looks, given the current pan (pan is trimmed so it can't build up past the edge);
  // `view`: the world height on screen
  const look = (aspect: number, view: number) => {
    const centre = clampCenter(c.focus!.clone().add(c.pan), ground.lo, ground.hi, c.zoom, MARGIN);
    c.pan.subVectors(centre, c.focus!);
    // a little past me so I stand slightly below the middle; on phones a bit higher, clear of the chat dock;
    // with a game card over the bottom of the screen, up in the top part
    const ahead = (aspect < 1 ? 0.45 : -0.5) + (c.lift * (aspect < 1 ? 5.5 : 4.6)) / c.zoom;
    centre.add(new THREE.Vector3(ahead, 0.6, ahead));
    // zooming out drifts the view to the middle: all the way out, the space fills the screen…
    const out = THREE.MathUtils.clamp((1 / c.zoom - 1) / (1 / c.min - 1), 0, 1);
    const drift = drifted.subVectors(ground.mid, centre).setY(0).multiplyScalar(out);
    // …but not so far that it takes me off the screen, or under the bars over it: then it drifts only so far.
    // (Only the drift gives way: a view dragged, or zoomed in at the cursor, somewhere else stays put.)
    // ponytail: the bars' share of the screen is a fixed guess (top bar; dock, taller on an upright phone); measure the DOM if they change a lot
    const w = view * aspect, top = 0.1 * view + 2, bottom = (aspect < 1 ? 0.4 : 0.15) * view, side = 0.05 * w + 0.5;
    const v = tmp.subVectors(c.focus!, centre).sub(drift);
    const x = v.dot(RIGHT), y = v.dot(DOWN) * SIN_PITCH; // where I'd stand, from the middle of the screen
    const back = (over: number, along: number) => (over * along < 0 ? Math.sign(over) * Math.min(Math.abs(over), Math.abs(along)) : 0);
    const bx = back(x - THREE.MathUtils.clamp(x, -w / 2 + side, w / 2 - side), drift.dot(RIGHT));
    const by = back((y - THREE.MathUtils.clamp(y, -view / 2 + top, view / 2 - bottom)) / SIN_PITCH, drift.dot(DOWN));
    return centre.add(drift).addScaledVector(RIGHT, bx).addScaledVector(DOWN, by);
  };

  useFrame(({ size }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    const at = me.groove?.home ?? me.pos; // dancing about: the view stays put, you move in it
    const goal = new THREE.Vector3(at.tx * T, 0, at.ty * T);
    c.focus ??= goal.clone();
    c.focus.lerp(goal, 1 - Math.exp(-dt * 4));
    // walking off (or "기본 화면") brings the view back to me
    const moving = me.route.length > 0 || me.anim === 'walk';
    if (!c.dragging && c.fling.lengthSq() > 0.01) {
      c.pan.addScaledVector(c.fling, dt);
      c.fling.multiplyScalar(Math.exp(-dt * 5));
    }
    if (c.homing || (moving && !c.dragging)) {
      c.fling.set(0, 0, 0);
      c.pan.lerp(new THREE.Vector3(), 1 - Math.exp(-dt * (c.homing ? 6 : 2.5)));
      if (c.homing && c.pan.lengthSq() < 1e-4 && Math.abs(c.zoom - c.home) < 1e-3) c.homing = false;
    }
    c.zoom += (c.zoomTo - c.zoom) * (1 - Math.exp(-dt * 10));
    c.lift += (+raised - c.lift) * (1 - Math.exp(-dt * 3));
    if (Math.abs(c.zoomTo - c.zoom) < 1e-3) c.zoom = c.zoomTo;

    const aspect = size.width / size.height;
    const base = BASE * (aspect < 1 ? 1 + (1 - aspect) * 0.8 : 1);
    const screen = `${size.width}x${size.height}:${ground.hi - ground.lo}`;
    if (screen !== fitted.current) {
      const fresh = !fitted.current;
      fitted.current = screen;
      c.min = Math.min(0.5, Math.max(ZOOM.min, fitZoom(ground.floor, ground.mid, aspect, base)));
      c.home = sim.theme.themeId === HUB ? 0.5 : 1;
      c.zoomTo = clampZoom(fresh ? c.home : c.zoomTo, c.min);
      if (fresh) c.zoom = c.zoomTo; // (under the curtain)
    }
    // the view's height in the world; the picture is always ART pixels per world unit, so zooming
    // changes how big a pixel is on screen, never how many a character has
    const view = base / c.zoom;
    const cam = camera as THREE.OrthographicCamera;
    const far = DIST + (ground.hi - ground.lo) * 2;
    if (cam.zoom !== size.height / view || cam.far !== far) {
      cam.zoom = size.height / view;
      cam.near = 1;
      cam.far = far;
      cam.updateProjectionMatrix();
    }
    const want = Math.min(window.devicePixelRatio, (ART * view) / size.height);
    if (Math.abs(want - dpr.current) > dpr.current * 0.01) onDpr((dpr.current = want));
    place(camera, look(aspect, view), DIST);
    if (c.anchor) {
      const now = groundAt(camera, c.anchor.ndc);
      if (now) {
        c.pan.x += c.anchor.world.x - now.x;
        c.pan.z += c.anchor.world.z - now.z;
        place(camera, look(aspect, view), DIST);
      }
      if (c.zoom === c.zoomTo) c.anchor = null;
    }
    snap(camera, 1 / ART);

    const level = { pct: Math.round(c.zoomTo * 100), min: Math.round(c.min * 100) };
    const key = `${level.pct}/${level.min}`;
    if (key !== reported.current) fromGame.emit('zoomLevel', ((reported.current = key), level));
  });

  useEffect(() => {
    const el = gl.domElement;
    const ndc = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    };
    const zoomAt = (factor: number, at: THREE.Vector2) => {
      const world = groundAt(camera, at);
      c.zoomTo = clampZoom(c.zoomTo * factor, c.min);
      c.homing = false;
      c.anchor = world && { ndc: at, world };
    };

    // pointers: one drags the ground along, two pinch (and drag) — and either way it isn't a tap
    const pts = new Map<number, { x: number; y: number }>();
    let start = { x: 0, y: 0 };
    let movedAt = 0;
    const down = (e: PointerEvent) => {
      const gliding = c.fling.lengthSq() > 0.01;
      c.fling.set(0, 0, 0); // a touch catches a gliding view (and is only that, not a tap to walk)
      movedAt = performance.now();
      if (!pts.size) {
        gesture.dragged = gliding;
        start = { x: e.clientX, y: e.clientY };
      } else gesture.dragged = true;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      const cur = { x: e.clientX, y: e.clientY };
      if (pts.size === 1) {
        const far = Math.hypot(cur.x - start.x, cur.y - start.y) > (e.pointerType === 'touch' ? 10 : 6);
        if (!gesture.dragged && !far) return; // still a tap
        gesture.dragged = c.dragging = true;
        c.homing = false;
        c.anchor = null;
        el.style.cursor = 'grabbing';
        const a = groundAt(camera, ndc(prev.x, prev.y)), b = groundAt(camera, ndc(cur.x, cur.y));
        if (a && b) {
          const d = a.sub(b).setY(0);
          c.pan.add(d);
          // how fast the ground is being pulled along (smoothed), for when the finger lets go
          const now = performance.now();
          c.fling.lerp(d.divideScalar(Math.max(now - movedAt, 8) / 1000), 0.5);
          movedAt = now;
        }
      } else if (pts.size === 2) {
        const other = [...pts].find(([id]) => id !== e.pointerId)![1];
        const before = Math.hypot(prev.x - other.x, prev.y - other.y);
        const after = Math.hypot(cur.x - other.x, cur.y - other.y);
        // the ground under the old midpoint follows the fingers to the new one
        const world = groundAt(camera, ndc((prev.x + other.x) / 2, (prev.y + other.y) / 2));
        c.zoom = c.zoomTo = clampZoom(c.zoomTo * (after / Math.max(before, 1)), c.min);
        c.anchor = world && { ndc: ndc((cur.x + other.x) / 2, (cur.y + other.y) / 2), world };
        c.dragging = true;
        c.homing = false;
        c.fling.set(0, 0, 0); // a pinch doesn't fling
      }
      pts.set(e.pointerId, cur);
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (!pts.size) {
        c.dragging = false;
        el.style.cursor = '';
        if (performance.now() - movedAt > 80) c.fling.set(0, 0, 0); // held still before letting go: stay put
      }
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault(); // the page itself never zooms or scrolls here
      zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), ndc(e.clientX, e.clientY));
    };
    // iOS Safari's own pinch-zoom
    const noPageZoom = (e: Event) => e.preventDefault();

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    document.addEventListener('gesturestart', noPageZoom);
    const off = toGame.on('zoom', (cmd) => {
      if (cmd === 'reset') {
        c.zoomTo = c.home;
        c.anchor = null;
        c.homing = true;
      } else zoomAt(cmd === 'in' ? ZOOM.step : 1 / ZOOM.step, new THREE.Vector2(0, 0));
    });
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      document.removeEventListener('gesturestart', noPageZoom);
      off();
    };
  }, [gl, camera, c]);

  return null;
}
