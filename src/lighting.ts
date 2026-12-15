import * as T from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { downlights } from "./lightmap";

const profiles = {
  noon: {
    sun: 0xfff3df,
    direction: [15, 35, 17],
    power: 3.2,
    fill: 0.52,
    sky: 1.75,
    env: 0.85,
    fog: 0xb7d6ea,
    tint: [1, 1, 1],
    lamp: 0,
    exposure: 1,
  },
  dusk: {
    sun: 0xffae79,
    direction: [-36, 7, 9],
    power: 1.15,
    fill: 0.26,
    sky: 0.62,
    env: 0.34,
    fog: 0x9c9fc8,
    tint: [0.82, 0.85, 1.22],
    lamp: 0.85,
    exposure: 1.06,
  },
  night: {
    sun: 0x8db6ff,
    direction: [17, 28, 10],
    power: 0.21,
    fill: 0.08,
    sky: 0.065,
    env: 0.045,
    fog: 0x152542,
    tint: [0.26, 0.48, 1],
    lamp: 1,
    exposure: 1.12,
  },
};
type Period = keyof typeof profiles;

async function skyTexture(period: Period) {
  const texture = await new HDRLoader().loadAsync(
    import.meta.env.BASE_URL + "light/" + period + ".hdr",
  );
  const data = texture.image.data as Uint16Array;
  const { tint } = profiles[period];
  // Limit solar hot spots because the directional source supplies the direct beam.
  for (let i = 0; i < data.length; i += 4) {
    for (let k = 0; k < 3; k++) {
      const linear = T.DataUtils.fromHalfFloat(data[i + k]);
      data[i + k] = T.DataUtils.toHalfFloat(Math.min(linear, 32) * tint[k]);
    }
  }
  texture.mapping = T.EquirectangularReflectionMapping;
  return texture;
}

export function bakedSurface(
  material: T.MeshStandardMaterial,
  map: T.Texture,
  level: T.Uniform<number>,
) {
  material.lightMap = map;
  material.onBeforeCompile = (shader) => {
    // The atlas stores sky visibility, square-root encoded lamp irradiance and contact visibility.
    shader.uniforms.lampLevel = level;
    shader.fragmentShader =
      "uniform float lampLevel;\n" +
      shader.fragmentShader.replace(
        "#include <lights_fragment_maps>",
        T.ShaderChunk.lights_fragment_maps.replace(
          "lightMapTexel.rgb * lightMapIntensity",
          "vec3(1.0, 0.57, 0.27) * lampLevel * 9.0 * lightMapTexel.g * lightMapTexel.g",
        ) +
          `
    irradiance *= mix(0.42,1.0,lightMapTexel.b);
    iblIrradiance *= lightMapTexel.r;
    radiance *= mix(0.28,1.0,lightMapTexel.b);
    `,
      );
  };
}

export async function lighting(scene: T.Scene, renderer: T.WebGLRenderer) {
  const sun = new T.DirectionalLight();
  sun.target.position.set(0, 0, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -28,
    right: 28,
    bottom: -26,
    top: 26,
    near: 0.5,
    far: 85,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00012;
  const fill = new T.HemisphereLight(0xddeaff, 0xf5c6ab);
  scene.add(sun, sun.target, fill);
  const lamps = new T.MeshStandardMaterial({
    color: 0xfff9ed,
    emissive: 0xffc48a,
  });
  const spots = new T.InstancedMesh(
    new T.CylinderGeometry(0.084, 0.084, 0.018, 16),
    lamps,
    downlights.length,
  );
  downlights.forEach((p, i) =>
    spots.setMatrixAt(i, new T.Matrix4().makeTranslation(p)),
  );
  scene.add(spots);
  const blue = new T.MeshStandardMaterial({
    color: 0x2462aa,
    emissive: 0x197bff,
  });
  const strip = new T.Mesh(new T.BoxGeometry(17.8, 0.04, 0.04), blue);
  strip.position.set(-1, -0.33, 21.07);
  scene.add(strip);
  const lowLights = new T.InstancedMesh(
    new T.BoxGeometry(0.125, 0.07, 0.125),
    lamps,
    14,
  );
  for (let i = 0; i < 14; i++) {
    lowLights.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(
        i % 2 ? -14.74 : -13.26,
        -0.09,
        18 + 2 * Math.floor(i / 2),
      ),
    );
  }
  scene.add(lowLights);
  const level = new T.Uniform(0);
  const cache = new Map<Period, Promise<T.DataTexture>>();
  const picker = document.querySelector<HTMLSelectElement>("#time")!;
  const status = document.querySelector<HTMLElement>("#sky-status")!;
  let revision = 0;
  async function setTime(period: Period) {
    const request = ++revision;
    const profile = profiles[period];
    status.textContent = "Loading sky…";
    if (!cache.has(period)) cache.set(period, skyTexture(period));
    const sky = await cache.get(period)!.catch(() => {
      cache.delete(period);
      return null;
    });
    if (request !== revision) return;
    status.textContent = sky ? "" : "Sky unavailable · using ambient light";
    scene.background = sky ?? new T.Color(profile.fog);
    scene.environment = sky;
    scene.backgroundIntensity = profile.sky;
    scene.environmentIntensity = profile.env;
    scene.fog = new T.FogExp2(profile.fog, 0.009);
    sun.position.fromArray(profile.direction).add(sun.target.position);
    sun.color.setHex(profile.sun);
    sun.intensity = profile.power;
    fill.intensity = profile.fill + (sky ? 0 : 0.42);
    level.value = profile.lamp;
    lamps.emissiveIntensity = profile.lamp * 5;
    blue.emissiveIntensity = profile.lamp * 4;
    renderer.toneMappingExposure = profile.exposure;
    renderer.shadowMap.needsUpdate = true;
  }
  picker.onchange = () => void setTime(picker.value as Period);
  await setTime(picker.value as Period);
  return level;
}
