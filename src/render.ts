import { millwork } from "./millwork";
import { waterControls, waterMaterial } from "./water";
import { finishesFor, furnish, project } from "./interiors";
import { lighting, bakedSurface } from "./lighting";
import { makeAtlas } from "./lightmap";
import { effects } from "./effects";
import { sliders } from "./sliders";
import * as T from "three";
import { MeshBVH } from "three-mesh-bvh";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { parts, finishes as palette } from "./shell";

export async function createScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(64, 1, 0.035, 650);
  const waveState = waterControls(canvas, camera);
  const [lampLevel, map, finishes] = await Promise.all([
    lighting(scene, renderer),
    new T.TextureLoader().loadAsync(
      import.meta.env.BASE_URL + "light/baked.png",
    ),
    finishesFor(renderer),
  ]);
  waveState.cabinLight = lampLevel;
  const updateFittings = millwork(scene, finishes, lampLevel);
  const updateRooms = furnish(scene, renderer, finishes, lampLevel);
  map.channel = 1;
  map.flipY = false;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const { meshes } = makeAtlas();
  const cube = new T.BoxGeometry();
  const collision: T.BufferGeometry[] = [];
  for (const [name, color] of Object.entries(palette)) {
    if (name === "invisible") continue;
    const glass = name === "glass";
    const water = name === "water" || name === "bay";
    const material = new T.MeshStandardMaterial({
      color,
      roughness: glass || water ? 0.09 : 0.78,
      metalness: water ? 0.35 : glass ? 0.33 : name === "frame" ? 0.67 : 0,
      transparent: glass,
      opacity: glass ? 0.19 : 1,
      depthWrite: !glass,
    });
    if (water) waterMaterial(material, waveState, name === "bay");
    const batch = parts.filter((p) => p.finish === name);
    if (meshes.has(batch[0])) {
      const groups = new Map<string, T.BoxGeometry[]>();
      for (const part of batch) {
        const isFloor =
          name === "stone" &&
          part.size[0] > 2 &&
          part.size[2] > 1 &&
          ((part.center[1] === -0.125 && part.center[2] === 6) ||
            part.center[1] === 2.99);
        const key =
          name === "paving"
            ? "pavers"
            : name === "grass"
              ? "grass"
              : name === "wood" && part.center[2] >= 14 && part.center[1] < 0
                ? "deck"
                : isFloor
                  ? "oak"
                  : name === "wood"
                    ? "wood"
                    : name === "stone"
                      ? "concrete"
                      : "plain";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(meshes.get(part)!);
      }
      for (const [key, shapes] of groups) {
        const geometry = mergeGeometries(shapes);
        const surface = material.clone();
        if (
          key === "deck" ||
          key === "grass" ||
          key === "wood" ||
          key === "oak" ||
          key === "concrete"
        ) {
          project(geometry, key === "oak" ? 0.4 : 0.55);
          Object.assign(surface, finishes[key]);
          surface.color.setHex(key === "grass" ? 0x99bc86 : 0xffffff);
        }
        if (key === "oak") surface.roughness = 0.54;
        if (key === "pavers") {
          project(geometry, 0.67);
          Object.assign(surface, finishes.concrete);
          surface.color.setHex(0xbab6b0);
        }
        bakedSurface(surface, map, lampLevel);
        if (key === "pavers") {
          const bake = surface.onBeforeCompile;
          surface.customProgramCacheKey = () => "court";
          surface.onBeforeCompile = (shader, renderer) => {
            bake(shader, renderer);
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
            vec2 bond=vMapUv*vec2(4.,8.);
            bond.x+=.5*mod(floor(bond.y),2.);
            vec2 seam=min(fract(bond),1.-fract(bond));
            vec2 mask=smoothstep(vec2(.004,.009),vec2(.009,.018)+fwidth(bond),seam);
            diffuseColor.rgb*=.52+.48*min(mask.x,mask.y);
            `,
            );
          };
        }
        if (key === "grass") {
          const bake = surface.onBeforeCompile;
          surface.customProgramCacheKey = () => "lawn";
          surface.onBeforeCompile = (shader, renderer) => {
            bake(shader, renderer);
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
            diffuseColor.rgb*=.9+.1*smoothstep(-.12,.12,sin(vMapUv.x*3.7));`,
            );
          };
        }
        const shell = new T.Mesh(geometry, surface);
        shell.castShadow = shell.receiveShadow = true;
        scene.add(shell);
      }
      for (const part of batch) {
        if (!part.solid) continue;
        const shape = meshes.get(part)!;
        shape.deleteAttribute("uv1");
        collision.push(shape);
      }
      continue;
    }
    const mesh = new T.InstancedMesh(cube, material, batch.length);
    mesh.castShadow = !glass && !water;
    mesh.receiveShadow = !glass;
    batch.forEach(({ center, size, rotation, solid }, index) => {
      const matrix = new T.Matrix4().compose(
        new T.Vector3(...center),
        new T.Quaternion().setFromEuler(new T.Euler(...rotation)),
        new T.Vector3(...size),
      );
      mesh.setMatrixAt(index, matrix);
      if (solid) collision.push(cube.clone().applyMatrix4(matrix));
    });
    scene.add(mesh);
  }
  const trim = new T.MeshStandardMaterial({ color: palette.frame });
  const pull = new T.MeshStandardMaterial({
    color: 0xc69a65,
    metalness: 0.85,
    roughness: 0.22,
  });
  const leaves = sliders.map(({ size, timber, travel }) => {
    const group = new T.Group();
    const pane = new T.Mesh(
      cube,
      new T.MeshStandardMaterial({
        ...(timber ? finishes.wood : {}),
        color: timber ? 0xb08672 : palette.glass,
        transparent: !timber,
        opacity: timber ? 1 : 0.19,
        depthWrite: timber,
        metalness: timber ? 0 : 0.33,
        roughness: timber ? 0.48 : 0.09,
      }),
    );
    pane.scale.copy(size);
    group.add(pane);
    if (timber || travel.length() > Math.max(size.x, size.z) * 2.5) {
      for (const side of [-1, 1]) {
        const handle = new T.Mesh(cube, pull);
        handle.scale.set(0.029, timber ? 0.24 : 0.72, 0.029);
        if (timber) handle.position.set(0.04 * side, -0.04, 0.39);
        else handle.position.set(-size.x / 2 + 0.083, -0.25, 0.03 * side);
        group.add(handle);
      }
    }
    if (!timber) {
      const axis = size.x > size.z ? "x" : "z";
      for (const side of [-1, 1]) {
        const edge = new T.Mesh(cube, trim);
        edge.scale.set(0.044, size.y, 0.044);
        edge.position[axis] = (side * (size[axis] - 0.044)) / 2;
        group.add(edge);
      }
    }
    scene.add(group);
    return group;
  });
  const bvh = new MeshBVH(mergeGeometries(collision));
  const pipeline = effects(renderer, scene, camera, lampLevel, waveState);
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    pipeline.resize();
  }
  resize();
  addEventListener("resize", resize);
  return {
    camera,
    bvh,
    draw(positions: T.Vector3[]) {
      leaves.forEach((leaf, i) => leaf.position.copy(positions[i]));
      waveState.seconds.value = performance.now() * 0.001;
      updateFittings(camera.position);
      updateRooms(camera);
      pipeline.draw();
    },
  };
}
