import plan from "./plan.json";

export const finishes = {
  stone: 0xece8df,
  plaster: 0xfffdf5,
  wood: 0xb6845d,
  frame: 0x373b3f,
  glass: 0x9ec5cf,
  water: 0x319fac,
  bay: 0x629aaa,
  grass: 0x899975,
  paving: 0xcac6bf,
  pool: 0x22637e,
  invisible: 0,
};
type Finish = keyof typeof finishes;
type Triple = [number, number, number];
export interface Part {
  finish: Finish;
  center: Triple;
  size: Triple;
  rotation: Triple;
  solid: boolean;
}
export const parts: Part[] = [];
function box(
  finish: Finish,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  solid = true,
  rotation: Triple = [0, 0, 0],
) {
  parts.push({ finish, center: [x, y, z], size: [w, h, d], rotation, solid });
}
function slab(
  f: Finish,
  x: number,
  z: number,
  w: number,
  d: number,
  top = 0,
  h = 0.25,
) {
  box(f, x, top - h / 2, z, w, h, d);
}

// North wing, shared circulation and the two glazed residential levels.
slab("stone", 0, 6, 22, 12);
for (const floor of [0, 1]) {
  const y = floor * 3.24;
  function wall(
    x: number,
    z: number,
    u: number,
    v: number,
    f: Finish = "plaster",
    base = 0,
    h = 2.7,
  ) {
    box(
      f,
      (x + u) / 2,
      y + base + h / 2,
      (z + v) / 2,
      Math.abs(u - x) || 0.1,
      h,
      Math.abs(v - z) || 0.1,
    );
  }
  for (const [x, z, u, v] of plan.partitions[floor]) wall(x, z, u, v);
  for (const [z, left, right, ...doors] of plan.openings[floor]) {
    let start = left;
    for (const door of doors) {
      wall(start, z, door, z);
      wall(door, z, door + 1, z, "plaster", 2.1, 0.6);
      start = door + 1;
    }
    wall(start, z, right, z);
  }
  for (const side of [-1, 1]) {
    const x = side * 10.92;
    wall(x, 0, x, 6.5, "stone");
    const end = floor ? (side < 0 ? 9 : 14.5) : 12;
    wall(x, 6.5, x, end, "glass");
    for (let i = 0; i <= 4; i++)
      box("frame", x, y + 1.35, 6.5 + (i * (end - 6.5)) / 4, 0.13, 2.7, 0.065);
    const north = side * 7;
    box("stone", north, y + 0.8, 0, 8, 1.6, 0.24);
    box("stone", north, y + 2.55, 0, 8, 0.3, 0.24);
    for (let i = 0; i < 2; i++) {
      const windowX = north - 2 + i * 4;
      box("glass", windowX, y + 2, 0, 2, 0.8, 0.07);
      for (const offset of [-1.5, 1.5])
        box("stone", windowX + offset, y + 2, 0, 1, 0.8, 0.24);
    }
    box("glass", side * 2, y + 1.35, 0, 2, 2.7, 0.08);
    for (const u of [1, 3])
      box("frame", side * u, y + 1.35, 0, 0.08, 2.7, 0.15);
  }
  if (floor) box("glass", 0, y + 1.35, 0, 2, 2.7, 0.08);
  else box("frame", 0, 2.4, 0, 2, 0.6, 0.1);
}
// Slab edges use world coordinates so soffits and collision faces share the same cutouts.
function panel(x0: number, x1: number, z0: number, z1: number, top = 3.24) {
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2,
    w = x1 - x0,
    d = z1 - z0;
  slab("stone", x, z, w, d, top, 0.5);
  box("wood", x, top - 0.52, z, w - 0.01, 0.04, d - 0.01, false);
}
panel(-11.6, -3, -0.6, 14.5);
panel(3, 11.6, -0.6, 5.7);
panel(-3, 3, -0.6, 0);
panel(-3, 5, 5.7, 8.7);
panel(-3, -1, 8.7, 12);
panel(5, 11.6, 5.7, 14.5);
// Split the roof around the stair skylight.
panel(-11.6, 11.6, -0.6, 1.2, 6.48);
panel(-11.6, -1.3, 1.2, 4.2, 6.48);
panel(2.3, 11.6, 1.2, 4.2, 6.48);
panel(-11.6, 11.6, 4.2, 14.5, 6.48);
box("glass", 0.5, 6.42, 2.7, 3.6, 0.07, 3);
for (const x of [-1.3, -0.1, 1.1, 2.3])
  box("frame", x, 6.4, 2.7, 0.055, 0.16, 3);
for (const z of [1.2, 4.2]) box("frame", 0.5, 6.4, z, 3.6, 0.16, 0.055);

function guard(x: number, z: number, w: number, d: number) {
  box("glass", x, 3.79, z, w, 1.1, d);
  box("frame", x, 4.34, z, w, 0.04, d, false);
}
slab("glass", 0, 5, 6, 1.4, 3.24, 0.1);
for (const z of [4.34, 5.66]) box("frame", 0, 3.12, z, 6, 0.14, 0.07);
for (let x = -3; x <= 3; x++) box("frame", x, 3.15, 5, 0.035, 0.06, 1.4);
guard(0, 4.33, 6, 0.05);
guard(3, 4.26, 0.05, 0.14);
guard(2, 8.69, 6, 0.05);
guard(-1.02, 10.35, 0.05, 3.3);

guard(-7, 14.45, 8, 0.05);
guard(-10.96, 11.73, 0.05, 5.46);
box("wood", -3, 4.59, 13.25, 0.12, 2.7, 2.5);
box("wood", -10.3, 4.59, 9, 1.4, 2.7, 0.12);
box("plaster", -3, 5.64, 5.75, 0.1, 0.6, 1);
box("plaster", -1, 3.51, 10.35, 0.1, 0.54, 3.3);
box("plaster", 5, 3.51, 10.35, 0.1, 0.54, 3.3);
box("glass", -2, 4.59, 12, 2, 2.7, 0.06);
box("frame", -1, 4.59, 12, 0.08, 2.7, 0.08);

box("glass", 5, 1.35, 12.6, 0.06, 2.7, 1.2);
box("wood", 5, 4.32, 12.6, 0.12, 3.24, 1.2);

box("wood", 5, 4.59, 13.85, 0.12, 2.7, 1.3);

function panes(
  left: number,
  right: number,
  z: number,
  y: number,
  h: number,
  count: number,
  gap = -1,
) {
  const width = (right - left) / count;
  for (let i = 0; i < count; i++) {
    const x = left + width * i;
    if (i !== gap) box("glass", x + width / 2, y + h / 2, z, width, h, 0.045);
    box("frame", x, y + h / 2, z, 0.056, h, 0.1);
  }
  box("frame", right, y + h / 2, z, 0.056, h, 0.1);
}
panes(-11, -1, 12, 0, 2.7, 7, 3);
panes(5, 11, 12, 0, 2.7, 4, 2);
panes(-1, 5, 13.2, 2.7, 3.24, 4);
box("glass", -1, 4.32, 12.6, 0.06, 3.24, 1.2);
box("frame", 2, 2.71, 13.2, 6, 0.08, 0.15);
box("frame", -1, 2.71, 12.6, 0.15, 0.08, 1.2);
panes(5, 11, 14.44, 3.24, 2.7, 4);
for (const x of [5.44, 10.56]) box("wood", x, 4.59, 14.33, 0.88, 2.7, 0.16);
// Vertical cedar blades shade the private balcony and reading alcove.
for (const x of [-10.7, -3.94, 5.14, 10.12]) {
  for (let i = 0; i < 6; i++)
    box("wood", x + i * 0.14, 4.59, 14.55, 0.08, 2.7, 0.22);
}
for (let i = 0; i < 12; i++)
  box("wood", 6 + i * 0.24, 2.97, -0.29, 0.095, 5.94, 0.34);
box("stone", -4, 2.97, -0.33, 2, 5.94, 0.44);
for (let i = 0; i < 10; i++)
  box("paving", -4, 0.3 + i * 0.59, -0.56, 2, 0.57, 0.05, false);
box("pool", 3.4, 0.07, -1.075, 3.8, 0.14, 1.55);
box("water", 3.4, 0.141, -1.075, 3.66, 0.02, 1.41, false);
for (const z of [-1.85, -0.3]) box("stone", 3.4, 0.12, z, 3.9, 0.24, 0.1);
for (const x of [1.5, 5.3]) box("stone", x, 0.12, -1.075, 0.1, 0.24, 1.55);
const rise = 3.24,
  run = 4.76,
  slope = Math.atan2(rise, run);
for (let i = 0; i < 17; i++)
  box(
    "wood",
    -1.62 + i * 0.28,
    (i + 1) * 0.18 - 0.045,
    3.6,
    0.281,
    0.09,
    1.2,
    false,
  );
const length = Math.hypot(run, rise);
box(
  "invisible",
  0.62,
  1.62 - 0.05 / Math.cos(slope),
  3.6,
  length,
  0.1,
  1.2,
  true,
  [0, 0, slope],
);
for (const z of [3, 4.2]) {
  for (let i = 0; i < 17; i++)
    box("glass", -1.62 + i * 0.28, (i + 1) * 0.18 + 0.5, z, 0.28, 1.1, 0.045);
  box("frame", 0.62, 2.77, z, length, 0.055, 0.06, false, [0, 0, slope]);
}
box("wood", 0.62, 1.42, 3.6, length, 0.09, 0.2, false, [0, 0, slope]);
for (let i = 0; i < 17; i++) {
  const h = (i + 0.1) * 0.18;
  box("invisible", -1.62 + i * 0.28, h / 2, 3.6, 0.28, h, 1.16);
}
// Ground and shoreline. Cut the lawn around the basin and boardwalk.
slab("grass", 0, -4, 36, 8, -0.02);
slab("paving", 0, -4, 12, 8);
for (const side of [-1, 1]) slab("grass", 14.5 * side, 6, 7, 12, -0.02);
slab("stone", 0.5, 14, 23, 4);
slab("wood", -14, 14, 6, 6);
slab("stone", -14, 14, 6.4, 6.4, 3, 0.27);
box("wood", -14, 2.7, 14, 6, 0.06, 6, false);
for (const x of [-16.65, -11.35])
  for (const z of [11.35, 16.65]) box("wood", x, 1.35, z, 0.19, 2.7, 0.19);
slab("grass", -10.5, 19, 1, 6, -0.02);
slab("grass", 15, 14, 6, 4, -0.025);
slab("grass", -17.5, 14, 1, 4, -0.025);
slab("grass", 0, 24, 36, 4, -0.65);
slab("grass", -14, 19, 8, 6, -0.65);
slab("grass", 13, 19, 10, 6, -0.65);
slab("grass", -1, 21.5, 18, 1, -0.65);
for (let i = 0; i < 5; i++)
  slab("stone", 10, 16.25 + i * 0.5, 4, 0.5, -0.13 * i);
slab("pool", -1, 18.5, 18, 5, -1.4);
for (const x of [-10, 8]) box("stone", x, -0.7, 18.5, 0.16, 1.4, 5.2);
box("pool", -1, -0.74, 21, 18, 1.38, 0.12);
box("pool", -1, -0.7, 16, 18, 1.4, 0.12);
box("water", -1, -0.07, 18.5, 17.84, 0.04, 4.9, false);
box("water", -1, -0.57, 21.3, 18, 0.1, 0.5, false);
box("invisible", -1, 0.1, 18.5, 18, 2, 5);
box("bay", 0, -1.2, 326, 400, 0.1, 600, false);
const pitch = Math.atan(0.75 / 9);
box("wood", -14, -0.475, 21.5, 1.6, 0.2, Math.hypot(9, 0.75), true, [
  pitch,
  0,
  0,
]);
slab("wood", -14, 28.5, 1.6, 5, -0.75);
for (let i = 0; i <= 6; i++)
  for (const x of [-14.74, -13.26])
    box("frame", x, -1, 18 + i * 2, 0.12, 1.75, 0.12);
for (const x of [-18, 18]) box("invisible", x, 0, 9, 0.1, 5, 34);
for (const [x, z, w] of [
  [0, -8, 36],
  [-16.4, 26, 3.2],
  [2.4, 26, 31.2],
  [-14, 31, 1.6],
])
  box("invisible", x, 0, z, w, 4, 0.1);
for (const x of [-14.8, -13.2]) box("invisible", x, 0, 28.5, 0.1, 4, 5);
