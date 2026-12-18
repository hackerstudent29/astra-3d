import { rooms } from "../src/layout";
import test from "node:test";
import assert from "node:assert/strict";
import { buildWalker } from "../src/walk";
import plan from "../src/plan.json";

test("room landings, stair ascent and descent, entrance, pool edge and dock", async () => {
  const walker = await buildWalker();
  function move(dx: number, dz: number, frames: number) {
    let point = walker.step(0, 0);
    for (let i = 0; i < frames; i++) point = walker.step(dx, dz);
    return point;
  }
  const spawns: Record<string, number[]> = { ...plan.views };
  for (const [
    room,
    {
      camera: [x, y, z],
    },
  ] of Object.entries(rooms))
    spawns[room] = [x, y > 3 ? 3.24 : 0, z];
  for (const [room, [x, y, z]] of Object.entries(spawns)) {
    walker.jump(x, y, z);
    const p = move(0, 0, 60);
    assert.ok(
      Math.hypot(p.x - x, p.z - z, p.y - y - 0.84) < 0.05,
      room + " " + JSON.stringify(p),
    );
  }
  walker.jump(-1, 0, -4.25);
  assert.ok(move(-0.04, 0, 100).x > -2.95, "coupe");
  walker.jump(7.9, 0, 15.28);
  assert.ok(move(-0.04, 0, 50).x > 6.9, "palm");
  walker.jump(-9.4, 0, 9);
  assert.ok(move(0.04, 0, 40).x < -8.8, "island");
  walker.jump(-2.4, 0, 3.6);
  const upper = move(0.04, 0, 300);
  assert.ok(upper.x > 3.4 && upper.y > 4, JSON.stringify(upper));
  const lower = move(-0.04, 0, 265);
  assert.ok(lower.x < -2 && lower.y < 0.9, JSON.stringify(lower));
  walker.jump(0, 0, -2);
  assert.ok(move(0, 0.04, 100).z > 1.8);
  walker.jump(0.33, 0, 14);
  assert.ok(move(0, 0.04, 100).z < 16);
  walker.jump(-14, 0, 15);
  const dock = move(0, 0.04, 340);
  assert.ok(dock.z > 28 && dock.y < 0.14, JSON.stringify(dock));
  walker.jump(10, -0.65, 20);
  const terrace = move(0, -0.04, 150);
  assert.ok(terrace.y > 0.8 && terrace.z < 15, JSON.stringify(terrace));
  walker.jump(1.66, 0, 14);
  const lounge = move(0, -0.04, 130);
  assert.ok(lounge.z < 10, JSON.stringify(lounge));
  walker.jump(4.3, 0, 14);
  const glazing = move(0, -0.04, 130);
  assert.ok(glazing.z > 13.2, JSON.stringify(glazing));
  walker.jump(-2, 0, 12.64);
  assert.ok(move(0.04, 0, 80).x > 0.9, "walk through lounge return");
  walker.jump(1, 3.24, 6.6);
  const edge = move(0, 0.04, 90);
  assert.ok(edge.z > 8.2 && edge.z < 8.7 && edge.y > 4, "loft edge");
  walker.jump(-2, 3.24, 10);
  assert.ok(move(0.04, 0, 70).x < -1, "west void guard");
  walker.jump(3.8, 3.24, 5);
  const bridge = move(-0.04, 0, 120);
  assert.ok(bridge.x < 0 && bridge.y > 4, "cross bridge");
  assert.ok(move(0, -0.04, 50).z > 4.3, "foyer guard");
  walker.jump(-1, 3.24, 5.75);
  assert.ok(move(-0.04, 0, 95).x < -4, "suite pocket door");
  walker.jump(-6, 3.24, 10);
  assert.ok(move(0, 0.04, 90).z > 13, "balcony passage");
  walker.jump(-8, 3.24, 11);
  assert.ok(move(-0.04, 0, 70).x < -10, "bedroom return");
  walker.jump(3, 0, -3);
  assert.ok(move(0, 0.04, 80).z < -1.85, "pond");
  walker.jump(8, 3.24, 11);
  assert.ok(move(0, 0.04, 80).z > 14, "east alcove");
  walker.jump(6.5, 0, 5.75);
  assert.ok(move(0.04, 0, 90).x < 8, "guest privacy");
  walker.jump(1.55, 0, 9.8);
  assert.ok(walker.positions[0].x < 0);
  move(0, 0.04, 100);
  assert.ok(walker.positions[0].x > 4, "automatic slider opens");
  move(0, -0.04, 140);
  assert.ok(walker.positions[0].x < 0, "automatic slider closes");
  walker.jump(-2.38, 0, 1);
  const foyer = move(0, 0.04, 130);
  assert.ok(foyer.z > 5.5, JSON.stringify(foyer));
  walker.jump(-6, 3.24, 12.6);
  const guard = move(0, 0.04, 50);
  assert.ok(
    guard.z > 14 && guard.z < 14.5 && guard.y > 4,
    JSON.stringify(guard),
  );
});

import { parts } from "../src/shell";

test("double-height lounge, roof glazing, bridge and projected wings", () => {
  function overhead(x: number, z: number, above: number) {
    return parts
      .filter(
        (p) =>
          p.solid &&
          p.rotation.every((a) => a === 0) &&
          Math.abs(p.center[0] - x) < p.size[0] / 2 &&
          Math.abs(p.center[2] - z) < p.size[2] / 2 &&
          p.center[1] - p.size[1] / 2 > above,
      )
      .sort((a, b) => a.center[1] - b.center[1])[0];
  }
  for (const z of [9, 11, 13]) {
    const roof = overhead(2, z, 0);
    assert.equal(roof.center[1] + roof.size[1] / 2, 6.48);
  }
  assert.equal(overhead(0.5, 2, 3.24).finish, "glass");
  assert.equal(overhead(0.5, 5, 0).finish, "glass");
  for (const x of [-7, 8]) {
    const wing = overhead(x, 14, 0);
    assert.equal(wing.center[2] + wing.size[2] / 2, 14.5);
  }
});
