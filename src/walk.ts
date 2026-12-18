import grounds from "./grounds.json";
import { footprint, furnishings } from "./layout";
import R from "@dimforge/rapier3d-compat";
import { sliders, doorTargets } from "./sliders";
import { Quaternion, Euler } from "three";
import { parts } from "./shell";

export async function buildWalker() {
  await R.init();
  const world = new R.World({ x: 0, y: -9.81, z: 0 });
  for (const {
    size: [w, h, d],
    center,
    rotation,
    solid,
  } of parts) {
    if (!solid) continue;
    const q = new Quaternion().setFromEuler(new Euler(...rotation));
    world.createCollider(
      R.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
        .setTranslation(...center)
        .setRotation(q),
    );
  }
  for (const item of furnishings) {
    const bounds = footprint(item);
    if (!bounds) continue;
    const { x, y, z, w, h, d, angle } = bounds;
    world.createCollider(
      R.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
        .setTranslation(x, y, z)
        .setRotation(new Quaternion().setFromEuler(new Euler(0, angle, 0))),
    );
  }
  for (const [x, y, z, height] of grounds.palms) {
    world.createCollider(
      R.ColliderDesc.cylinder(height * 0.36, 0.2).setTranslation(
        x,
        y + height * 0.36,
        z,
      ),
    );
  }
  const doors = sliders.map(({ origin, size }) => {
    const leaf = world.createRigidBody(
      R.RigidBodyDesc.kinematicPositionBased().setTranslation(
        origin.x,
        origin.y,
        origin.z,
      ),
    );
    world.createCollider(
      R.ColliderDesc.cuboid(size.x / 2, size.y / 2, size.z / 2),
      leaf,
    );
    return leaf;
  });
  const progress = [0, 0, 0];
  const positions = sliders.map((s) => s.origin.clone());
  function slide(p: { x: number; y: number; z: number }, instant = false) {
    const targets = doorTargets(p.x, p.y, p.z);
    for (let i = 0; i < progress.length; i++) {
      const change = (targets[i] ? 1 : 0) - progress[i];
      progress[i] += instant
        ? change
        : Math.max(-0.025, Math.min(0.025, change));
    }
    sliders.forEach(({ origin, travel, group }, i) => {
      const t = progress[group];
      const destination = positions[i]
        .copy(origin)
        .addScaledVector(travel, t * t * (3 - 2 * t));
      doors[i].setNextKinematicTranslation(destination);
    });
  }
  const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());
  const capsule = world.createCollider(
    R.ColliderDesc.capsule(0.56, 0.26),
    body,
  );
  const motor = world.createCharacterController(0.012);
  motor.setMaxSlopeClimbAngle(0.75);
  motor.setMinSlopeSlideAngle(0.8);
  motor.enableAutostep(0.17, 0.18, false);
  motor.enableSnapToGround(0.24);
  function jump(x: number, y: number, z: number) {
    slide({ x, y: y + 0.84, z }, true);
    body.setNextKinematicTranslation({ x, y: y + 0.84, z });
    world.step();
  }
  function step(x: number, z: number) {
    slide(body.translation());
    motor.computeColliderMovement(capsule, { x, y: -0.015, z });
    const delta = motor.computedMovement(),
      p = body.translation();
    body.setNextKinematicTranslation({
      x: p.x + delta.x,
      y: p.y + delta.y,
      z: p.z + delta.z,
    });
    world.step();
    return body.translation();
  }
  return { jump, step, positions };
}
