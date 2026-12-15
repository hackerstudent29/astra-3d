# Villa asset register · Phase 0

No media or dependencies have been imported. The reference photograph guides composition only. The following candidates were checked against the [Poly Haven catalog](https://api.polyhaven.com/assets). The downloadable assets are [CC0 1.0](https://polyhaven.com/license). Review scale, visual match, UVs and transfer cost before adoption.

| Planned use | Source | License |
|---|---|---|
| Dusk environment | [Qwantani Dusk 1 Pure Sky](https://polyhaven.com/a/qwantani_dusk_1_puresky) | CC0 |
| Evening transition | [Belfast Sunset Pure Sky](https://polyhaven.com/a/belfast_sunset_puresky) | CC0 |
| Millwork | [Oak Veneer 01](https://polyhaven.com/a/oak_veneer_01) | CC0 |
| Deck | [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck) | CC0 |
| Terrace | [Brushed Concrete](https://polyhaven.com/a/brushed_concrete) | CC0 |
| Island and vanities | [Marble 01](https://polyhaven.com/a/marble_01) | CC0 |
| Fabric | [Rough Linen](https://polyhaven.com/a/rough_linen) | CC0 |
| Upholstery | [Brown Leather](https://polyhaven.com/a/brown_leather) | CC0 |
| Lounge | [Sofa 03](https://polyhaven.com/a/sofa_03), [Coffee Table Round 01](https://polyhaven.com/a/coffee_table_round_01) | CC0 |
| Dining | [Dining Table](https://polyhaven.com/a/dining_table), [Dining Chair 02](https://polyhaven.com/a/dining_chair_02) | CC0 |
| Ceiling fixture | [Modern Ceiling Lamp 01](https://polyhaven.com/a/modern_ceiling_lamp_01) | CC0 |
| Lawn and winter planting | [Grass Bermuda 01](https://polyhaven.com/a/grass_bermuda_01), [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) | CC0 |

## Open sourcing tasks

- Phase 3 · Select matching midday and night HDRIs. Check horizon continuity and remove duplicate sun contribution.
- Phase 4 · Source walnut, board-formed concrete, brass, blue mosaic, textile folds, beds, wardrobe, bathroom fixtures, appliances, fireplace, AC, lighting, art and lived-in details.
- Phase 5 · Source palms, birch, shrubs, loungers, outdoor kitchen, boat and unbranded luxury car with separable doors.
- Phase 7 · Verify CC0 licenses independently for the dog mesh, rig and four animation clips, and the helper robot with movable parts.
- Phase 8 · Source CC0 waves, wind, birds, room tone, water and motor recordings.

Use [ambientCG](https://ambientcg.com/) and [Sketchfab CC0](https://sketchfab.com/tags/cc0) for further discovery. Search results alone do not establish licensing. Exact downloads for these open items remain unverified. No placeholder files are included.

For each import record asset ID, original URL, exact download URL, author, license evidence, retrieval date, checksum, modifications, runtime path, compressed bytes and zone. For Poly Haven resolve file variants through https://api.polyhaven.com/files/{asset_id}. Preserve source records through mesh optimization and texture conversion. Mark placeholders with a replacement TODO and exact source before committing them. Record original shell geometry and generated lightmaps separately from third-party content.

## Phase 2 inventory

The shell, placeholder surface colors and procedural sky are original project work. The fallback uses the two original drawings in design/. No external models, photographs or texture packs ship in this build.

| Runtime library | Source | License |
|---|---|---|
| Three.js | [three](https://github.com/mrdoob/three.js) | MIT |
| Static geometry queries | [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | MIT |
| Character controller | [Rapier JS](https://github.com/dimforge/rapier.js) | Apache-2.0 |

## Phase 3 lighting

Greg Zaal photographed all three Qwantani Pure Sky panoramas. Jarod Guest processed them. [Poly Haven CC0 license](https://polyhaven.com/license). Downloaded 2026-12-15. The repository stores original 1K RGBE files. The renderer limits hot spots and applies a per-preset color balance in memory.

| Runtime file | Source | Bytes | SHA-256 |
|---|---|---:|---|
| public/light/noon.hdr | [qwantani_noon_puresky](https://polyhaven.com/a/qwantani_noon_puresky) · [HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/qwantani_noon_puresky_1k.hdr) | 1089069 | 7b51637c363377f25bcd1df8ab679127353de7f7ee0622b046f392e822e2ec76 |
| public/light/dusk.hdr | [qwantani_dusk_1_puresky](https://polyhaven.com/a/qwantani_dusk_1_puresky) · [HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/qwantani_dusk_1_puresky_1k.hdr) | 952192 | 0eadb9f1293864bb48680ae8012dff8f22b55228ac30eafd7d63a32a374a61eb |
| public/light/night.hdr | [qwantani_night_puresky](https://polyhaven.com/a/qwantani_night_puresky) · [HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/qwantani_night_puresky_1k.hdr) | 1389258 | 480d67a67c8d7f8b69fe2334461b2004d7b420a61db1f68fa9043d91ee702b98 |

The project generates public/light/baked.png from the villa shell and light positions using tools/bake.ts. The offline encoder is [pngjs](https://github.com/pngjs/pngjs) (MIT).
