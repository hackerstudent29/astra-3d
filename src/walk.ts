import R from "@dimforge/rapier3d-compat";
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
    body.setNextKinematicTranslation({ x, y: y + 0.84, z });
    world.step();
  }
  function step(x: number, z: number) {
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
  return { jump, step };
}
