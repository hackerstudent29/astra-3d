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
  for (const [room, [x, y, z]] of Object.entries(plan.views)) {
    walker.jump(x, y, z);
    const p = move(0, 0, 60);
    assert.ok(Math.abs(p.y - y - 0.84) < 0.05, room + " " + JSON.stringify(p));
  }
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
  walker.jump(0.33, 0, 14);
  const glazing = move(0, -0.04, 130);
  assert.ok(glazing.z > 12, JSON.stringify(glazing));
  walker.jump(-2.38, 0, 1);
  const foyer = move(0, 0.04, 130);
  assert.ok(foyer.z > 5.5, JSON.stringify(foyer));
  walker.jump(-6, 3.24, 12.6);
  const guard = move(0, 0.04, 50);
  assert.ok(guard.z < 13.31 && guard.y > 4, JSON.stringify(guard));
});
