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
