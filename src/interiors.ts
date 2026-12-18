import { garden } from "./garden";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { rooms, outdoorItems, type Item } from "./layout";

const base = import.meta.env.BASE_URL;
const colors: Record<string, number> = {
  oat: 0xe4d7bd,
  rust: 0xaf6544,
  ink: 0x34485b,
  walnut: 0xad8872,
  marble: 0xf6f3ee,
};
const surfaces = [
  "american_walnut_veneer",
  "marble_01",
  "rough_linen",
  "plank_flooring_02",
  "brushed_concrete",
  "grass_ground",
  "wood_floor_deck",
];

// Project box and unwrapped furniture faces using their two dominant axes.
function project(geometry: T.BufferGeometry, scale: number) {
  const { position, normal } = geometry.attributes;
  const uv = [];
  for (let i = 0; i < position.count; i++) {
    const x = Math.abs(normal.getX(i)),
      y = Math.abs(normal.getY(i)),
      z = Math.abs(normal.getZ(i));
    uv.push(
      (x > y && x > z ? position.getZ(i) : position.getX(i)) * scale,
      (y > x && y > z ? position.getZ(i) : position.getY(i)) * scale,
    );
  }
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
}

export async function finishesFor(renderer: T.WebGLRenderer) {
  const textures = new KTX2Loader()
    .setTranscoderPath(base + "basis/")
    .setWorkerLimit(2)
    .detectSupport(renderer);
  const maps = await Promise.all(
    surfaces.map(async (name) => {
      const [map, normalMap, arm] = await Promise.all(
        ["Diffuse", "nor_gl", "arm"].map(async (type) => {
          const tex = await textures.loadAsync(
            base + "finishes/" + name + "-" + type + ".ktx2",
          );
          tex.wrapS = tex.wrapT = T.RepeatWrapping;
          tex.colorSpace =
            type === "Diffuse" ? T.SRGBColorSpace : T.NoColorSpace;
          tex.anisotropy = 4;
          return tex;
        }),
      );
      return {
        map,
        normalMap,
        roughnessMap: arm,
        aoMap: arm,
        metalnessMap: arm,
        normalScale: new T.Vector2(0.45, 0.45),
      };
    }),
  );
  const [wood, marble, linen, oak, concrete, grass, deck] = maps;
  return { wood, marble, linen, oak, concrete, grass, deck, textures };
}
export type Finishes = Awaited<ReturnType<typeof finishesFor>>;

export function furnish(
  scene: T.Scene,
  renderer: T.WebGLRenderer,
  finishes: Finishes,
  level: T.Uniform<number>,
) {
  const loader = new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .setKTX2Loader(finishes.textures);
  const models = new Map<string, Promise<T.Group>>();
  const prints = new Map<string, Promise<T.DataTexture>>();
  const lamps = new Set<T.MeshStandardMaterial>();
  const flame = new T.MeshStandardMaterial({
    color: 0x2b2320,
    emissive: 0xff651e,
  });
  const trim = new T.MeshStandardMaterial({ color: 0x292528 });
  const warm = new T.HemisphereLight(0xffdbac, 0xe4ad82, 0);
  scene.add(warm);
  const materials = new Map<string, T.MeshStandardMaterial>();
  function style(mesh: T.Mesh, finish: string) {
    const mat = mesh.material as T.MeshStandardMaterial;
    if (!mat.isMeshStandardMaterial) return;
    if (mat.name.includes("globe")) lamps.add(mat);
    if (mesh.geometry.hasAttribute("uv") && mat.map) return;
    const key = mat.name + finish;
    const existing = materials.get(key);
    if (!mesh.geometry.hasAttribute("uv")) {
      const size = new T.Vector3();
      mesh.geometry.computeBoundingBox();
      mesh.geometry.boundingBox!.getSize(size);
      project(mesh.geometry, 1.4 / Math.max(size.x, size.y, size.z, 0.0001));
    }
    if (existing) {
      mesh.material = existing;
      return;
    }
    const surface = mat.clone();
    if (mat.name.startsWith("wood")) {
      Object.assign(
        surface,
        finish === "marble" ? finishes.marble : finishes.wood,
      );
      surface.color.setHex(mat.name === "woodDark" ? 0x977563 : 0xffffff);
    } else if (mat.name.startsWith("carpet") && !mat.name.endsWith("White")) {
      Object.assign(surface, finishes.linen);
      surface.color.setHex(colors[finish] ?? 0xc5b39a);
    } else if (mat.name === "glass") {
      surface.metalness = 0.7;
      surface.roughness = 0.1;
      surface.color.setHex(0x95abba);
    } else if (mat.name.startsWith("metal")) {
      surface.metalness = 0.56;
      surface.roughness = 0.32;
    } else if (mat.name === "lamp") {
      surface.emissive.setHex(0xffc485);
      lamps.add(surface);
    }
    materials.set(key, surface);
    mesh.material = surface;
  }
  async function model(name: string) {
    if (!models.has(name))
      models.set(
        name,
        loader.loadAsync(base + "models/" + name + ".glb").then((g) => g.scene),
      );
    return (await models.get(name)!).clone();
  }
  const unit = new T.BoxGeometry();
  function detail(
    group: T.Group,
    name: string,
    w: number,
    h: number,
    d: number,
    room: string,
  ) {
    const side = d > w;
    const depth = Math.min(w, d);
    const width = Math.max(w, d);
    if (side) group.rotation.y = -Math.PI / 2;
    function block(
      width: number,
      height: number,
      thickness: number,
      mat: T.Material,
      y = 0,
      z = 0,
    ) {
      const obj = new T.Mesh(unit, mat);
      obj.scale.set(width, height, thickness);
      obj.position.set(0, y, z);
      group.add(obj);
    }
    if (name === "@frame") {
      block(width, h, depth, trim);
      const art = new T.MeshStandardMaterial({ color: 0xf9efe1 });
      block(width - 0.07, h - 0.07, depth + 0.006, art);
      const photo =
        room === "Foyer"
          ? "lake_pier"
          : room === "Bedroom 2" || room === "Study"
            ? "autumn_forest_01"
            : "fouriesburg_mountain_lookout";
      if (!prints.has(photo))
        prints.set(
          photo,
          new HDRLoader().loadAsync(base + "prints/" + photo + ".hdr"),
        );
      prints
        .get(photo)!
        .then((source) => {
          const map = source.clone();
          map.repeat.set(0.29, 0.46);
          map.offset.set(0.35, 0.27);
          map.needsUpdate = true;
          block(
            width - 0.17,
            h - 0.17,
            depth + 0.012,
            new T.MeshStandardMaterial({ map, color: 0xb5b5b5 }),
          );
        })
        .catch(console.error);
    } else if (name === "@hearth") {
      block(width, h, depth, trim);
      block(width - 0.14, 0.055, depth + 0.01, flame, -0.07);
    } else if (name === "@glass") {
      block(
        width,
        h,
        depth,
        new T.MeshStandardMaterial({
          transparent: true,
          opacity: 0.22,
          roughness: 0.12,
          depthWrite: false,
        }),
      );
    } else {
      block(
        width,
        h,
        depth,
        new T.MeshStandardMaterial(
          name === "@wood"
            ? finishes.wood
            : name === "@stone"
              ? finishes.marble
              : { color: 0x46484a, metalness: 0.6 },
        ),
      );
    }
  }
  let boat: T.Group | undefined;
  let waterline = 0;
  async function place(
    [name, x, y, z, w, h, d, angle = 0, finish = ""]: Item,
    room: string,
  ) {
    if (
      name === "@clearance" ||
      name === "@vent" ||
      name.startsWith("lampRound")
    )
      return;
    const group = new T.Group();
    group.position.set(x, y + h / 2, z);
    group.rotation.y = T.MathUtils.degToRad(angle);
    if (name.startsWith("@")) detail(group, name, w, h, d, room);
    else {
      const object = await model(name);
      const bounds = new T.Box3().setFromObject(object, true);
      const size = bounds.getSize(new T.Vector3());
      const center = bounds.getCenter(new T.Vector3());
      const scale = new T.Vector3(w, h, d).divide(size);
      object.position.sub(center);
      group.scale.copy(scale);
      if (name === "kitchen") {
        object.position.setScalar(0);
        group.position.setScalar(0);
        group.scale.setScalar(1);
      }
      object.traverse((child) => {
        if (child instanceof T.Mesh) {
          if (["car", "boat", "kitchen"].includes(name)) {
            const m = child.material as T.MeshStandardMaterial;
            if (m.name === "Argent")
              child.material = new T.MeshPhysicalMaterial({
                color: 0xd6dce4,
                roughness: 0.19,
                metalness: 0.78,
                clearcoat: 1,
                clearcoatRoughness: 0.065,
              });
            if (m.name === "Glow" || (m.name === "Ruby" && name === "car")) {
              m.emissive.setHex(
                m.name === "Ruby"
                  ? 0xff1510
                  : name === "car"
                    ? 0xe1f4ff
                    : 0xffbc76,
              );
              lamps.add(m);
            }
            if (m.name === "Nero" || m.name === "Teak") {
              // Recover the metre scale from the Meshopt node before UV projection.
              project(
                child.geometry,
                0.57 * child.getWorldScale(new T.Vector3()).x,
              );
              Object.assign(
                m,
                m.name === "Nero" ? finishes.marble : finishes.deck,
              );
              m.roughness = 0.43;
            }
          } else style(child, finish);
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      group.add(object);
    }
    if (name === "car") {
      const shadow = new T.Mesh(
        new T.PlaneGeometry(2.85, 5.68),
        new T.MeshBasicMaterial({
          color: 0x070605,
          transparent: true,
          depthWrite: false,
        }),
      );
      shadow.material.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec2 contact;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\ncontact=uv*2.-1.;",
          );
        shader.fragmentShader =
          "varying vec2 contact;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
        vec2 edge=abs(contact);
        diffuseColor.a=.71*(1.-smoothstep(.46,1.,length(pow(edge,vec2(3.)))));
        #include <opaque_fragment>`,
          );
      };
      shadow.position.set(x, 0.004, z);
      shadow.rotation.x = -Math.PI / 2;
      scene.add(shadow);
    }
    if (name === "boat") {
      boat = group;
      waterline = group.position.y;
    }
    scene.add(group);
  }
  const updateGarden = garden(scene, renderer, model, level);
  void Promise.all(outdoorItems.map((item) => place(item, "Exterior")))
    .then(() => {
      renderer.shadowMap.needsUpdate = true;
    })
    .catch(console.error);
  const pending = new Set(Object.keys(rooms));
  let busy = false;
  const cameraPosition = new T.Vector3();
  async function load() {
    busy = true;
    while (pending.size) {
      let distance = Infinity,
        nearest = "";
      for (const name of pending) {
        const [x, y, z] = rooms[name].camera;
        const range = Math.hypot(
          x - cameraPosition.x,
          (y - cameraPosition.y) * 2,
          z - cameraPosition.z,
        );
        if (range < distance) {
          distance = range;
          nearest = name;
        }
      }
      if (distance > 17) break;
      pending.delete(nearest);
      const results = await Promise.allSettled(
        rooms[nearest].items.map((item) => place(item, nearest)),
      );
      for (const result of results)
        if (result.status === "rejected") console.error(nearest, result.reason);
      renderer.shadowMap.needsUpdate = true;
    }
    busy = false;
  }
  const last = new T.Vector3(Infinity, 0, 0);
  return (camera: T.Camera) => {
    cameraPosition.copy(camera.position);
    updateGarden(cameraPosition);
    if (boat) {
      const time = performance.now() * 0.001;
      boat.position.y = waterline + 0.033 * Math.sin(time * 1.6);
      boat.rotation.z = 0.003 * Math.sin(time * 1.43);
      boat.rotation.x = 0.007 * Math.sin(time * 1.6 + 0.82);
    }
    if (!busy && pending.size && last.distanceTo(cameraPosition) > 0.5) {
      last.copy(cameraPosition);
      void load();
    }
    warm.intensity = level.value * 0.42;
    for (const lamp of lamps) lamp.emissiveIntensity = level.value * 2;
    flame.emissiveIntensity =
      level.value * (3 + 0.3 * Math.sin(performance.now() * 0.012));
  };
}
export { project };
