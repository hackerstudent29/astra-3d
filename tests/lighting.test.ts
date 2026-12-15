import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { atlasWidth, makeAtlas } from "../src/lightmap";

test("every baked chart has a distinct, populated UV region", () => {
  const { charts, height } = makeAtlas();
  const atlas = PNG.sync.read(readFileSync("public/light/baked.png"));
  assert.equal(atlas.width, atlasWidth);
  assert.equal(atlas.height, height);
  const occupied = new Uint8Array(atlas.width * height);
  let peak = 0;
  for (const chart of charts) {
    for (let y = chart.y; y < chart.y + chart.h; y++)
      for (let x = chart.x; x < chart.x + chart.w; x++) {
        const i = y * atlasWidth + x;
        assert.equal(occupied[i], 0);
        occupied[i] = 1;
        assert.equal(atlas.data[i * 4 + 3], 255);
        peak = Math.max(peak, atlas.data[i * 4 + 1]);
      }
  }
  assert.ok(peak > 128);
});

test("each time preset has a decodable 2:1 radiance panorama", () => {
  for (const period of ["noon", "dusk", "night"]) {
    const bytes = readFileSync("public/light/" + period + ".hdr");
    const texture = new HDRLoader().parse(Uint8Array.from(bytes).buffer);
    assert.equal(texture.width, 1024);
    assert.equal(texture.height, 512);
    assert.equal(texture.data.length, 1024 * 512 * 4);
  }
});
