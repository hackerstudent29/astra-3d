import { rooms } from "./layout";
import { Vector3, Ray, DoubleSide, MathUtils } from "three";
import { createScene } from "./render";
import plan from "./plan.json";
import ground from "../design/v2-ground.png";
import upper from "../design/v2-upper.png";

const canvas = document.querySelector("canvas")!;
const loading = document.querySelector("section")!;
const menu = document.querySelector<HTMLSelectElement>(
  "header select:not(#time)",
)!;
const orbit = document.querySelector<HTMLButtonElement>("#orbit")!;
const walk = document.querySelector<HTMLButtonElement>("#walk")!;
const pad = document.querySelector<HTMLDivElement>("#pad")!;
const help = document.querySelector("#help")!;
const destinations: Record<string, number[]> = { ...plan.views };
for (const [
  name,
  {
    camera: [x, y, z, tx, ty, tz],
  },
] of Object.entries(rooms)) {
  destinations[name] = [
    x,
    y > 3 ? 3.24 : 0,
    z,
    tx,
    tz,
    Math.atan2(ty - y, Math.hypot(tx - x, tz - z)),
  ];
}
const views = Object.entries(destinations);

function fallback() {
  loading.innerHTML =
    '<h1>Bayside Villa</h1><span>3D unavailable · Explore the floor plans</span><img alt="Floor plan"><button>Upper floor</button>';
  const image = loading.querySelector("img")!;
  const toggle = loading.querySelector("button")!;
  image.src = ground;
  let upstairs = false;
  toggle.onclick = () => {
    upstairs = !upstairs;
    image.src = upstairs ? upper : ground;
    toggle.textContent = upstairs ? "Ground floor" : "Upper floor";
  };
}
async function start() {
  if (!canvas.getContext("webgl2", { antialias: true })) return fallback();
  const { camera, bvh, draw } = await createScene(canvas);
  loading.querySelector("progress")!.value = 2;
  const { buildWalker } = await import("./walk");
  const walker = await buildWalker();
  views.forEach(([name]) => menu.add(new Option(name)));
  const keys = new Set<string>();
  const coarse = matchMedia("(pointer:coarse)").matches;
  let yaw = 0,
    pitch = 0,
    radius = 30,
    walking = true;
  let stickX = 0,
    stickY = 0;
  const focus = new Vector3(0, 2, 8);
  function mode(firstPerson: boolean) {
    walking = firstPerson;
    walk.ariaPressed = String(walking);
    orbit.ariaPressed = String(!walking);
    document.body.classList.toggle("walking", walking);
    help.textContent = walking
      ? coarse
        ? "Joystick to move · Drag to look"
        : "WASD to move · Drag to look"
      : coarse
        ? "Drag to orbit · Pinch to zoom"
        : "Drag to orbit · Scroll to zoom";
    keys.clear();
    resetStick();
    if (walking) {
      const [x, y, z, tx, tz, tilt] = views[menu.selectedIndex][1];
      walker.jump(x, y, z);
      yaw = Math.atan2(x - tx, z - tz);
      pitch = tilt ?? -0.055;
    } else {
      yaw = 0.62;
      pitch = 0.36;
      radius = innerWidth < innerHeight ? 43 : 29;
    }
  }
  walk.onclick = () => {
    if (!walking) mode(true);
  };
  orbit.onclick = () => {
    if (walking) mode(false);
  };
  document.querySelector<HTMLButtonElement>("#home")!.onclick = () => {
    menu.selectedIndex = 0;
    mode(true);
  };
  menu.onchange = () => mode(true);
  const fingers = new Map<number, [number, number]>();
  function span() {
    const [a, b] = Array.from(fingers.values());
    return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
  }
  canvas.onpointerdown = (e) => {
    menu.blur();
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  };
  canvas.onpointermove = (e) => {
    const last = fingers.get(e.pointerId);
    if (!last) return;
    const before = span();
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (before) {
      if (!walking)
        radius = MathUtils.clamp((radius * before) / span(), 12, 65);
      return;
    }
    yaw -= (e.clientX - last[0]) * 0.0045;
    pitch = MathUtils.clamp(
      pitch + (e.clientY - last[1]) * (walking ? -0.004 : 0.004),
      walking ? -1.48 : 0.04,
      1.45,
    );
  };
  canvas.onlostpointercapture = (e) => fingers.delete(e.pointerId);
  canvas.onwheel = (e) => {
    if (!walking)
      radius = MathUtils.clamp(radius * Math.exp(e.deltaY * 0.001), 12, 65);
  };
  const knob = pad.querySelector("i")!;
  function resetStick() {
    stickX = stickY = 0;
    knob.style.transform = "";
  }
  pad.onpointerdown = (e) => pad.setPointerCapture(e.pointerId);
  pad.onpointermove = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return;
    const rect = pad.getBoundingClientRect();
    const x = e.clientX - rect.left - 54,
      y = e.clientY - rect.top - 54;
    const scale = Math.max(34, Math.hypot(x, y));
    stickX = x / scale;
    stickY = y / scale;
    knob.style.transform =
      "translate(" + stickX * 34 + "px," + stickY * 34 + "px)";
  };
  pad.onlostpointercapture = resetStick;
  onkeydown = (e) => {
    if (!(e.target instanceof HTMLSelectElement)) keys.add(e.code);
  };
  onkeyup = (e) => keys.delete(e.code);
  onblur = () => {
    keys.clear();
    resetStick();
    fingers.clear();
  };
  const down = (code: string) => Number(keys.has(code));
  const direction = new Vector3();
  function tick() {
    const right = down("KeyD") - down("KeyA") + stickX;
    const back = down("KeyS") - down("KeyW") + stickY;
    const speed = 0.04 / Math.max(1, Math.hypot(right, back));
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    const point = walker.step(
      (right * c + back * s) * speed,
      (back * c - right * s) * speed,
    );
    if (point.y < -3) return mode(true);
    camera.position.set(point.x, point.y + 0.76, point.z);
  }
  let previous = performance.now(),
    remaining = 1 / 60;
  function frame(now: number) {
    remaining += Math.min(0.1, (now - previous) / 1000);
    previous = now;
    if (walking) {
      while (remaining >= 1 / 60) {
        tick();
        remaining -= 1 / 60;
      }
      camera.rotation.set(pitch, yaw, 0, "YXZ");
    } else {
      remaining = 1 / 60;
      direction.setFromSphericalCoords(1, Math.PI / 2 - pitch, yaw);
      const hits = bvh.raycast(new Ray(focus, direction), DoubleSide);
      const clearance = hits.reduce(
        (far, hit) => Math.max(far, hit.distance + 1),
        radius,
      );
      camera.position.copy(focus).addScaledVector(direction, clearance);
      camera.lookAt(focus);
    }
    draw(walker.positions);
    requestAnimationFrame(frame);
  }
  mode(true);
  frame(previous);
  loading.remove();
}
start().catch((error) => {
  console.error(error);
  fallback();
});
