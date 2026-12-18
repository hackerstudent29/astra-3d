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

## Phase 4 · Interiors

The villa streams Meshopt-compressed GLBs from public/models. Poly Haven models use the 1K glTF sources, simplified and encoded with gltfpack, with embedded KTX2 maps limited to 512 px. Standalone finishes use 512 px KTX2 conversions of the 1K diffuse, OpenGL normal and packed occlusion/roughness/metalness maps. Framed photography uses crops of three 1K HDR panoramas at runtime. See [Poly Haven licensing](https://polyhaven.com/license).

The staged Kenney Furniture Pack 1.0 Exclusive supplied OBJ meshes for cabinetry, sanitary fixtures, beds, electronics and accessories. The included License.txt identifies Kenney and CC0. These meshes use replacement materials, with a bench and scaled cushions standing in for towel storage. The vent covers, hearth insert, hood, frames, shelving and wall panels are architectural fittings. The Basis Universal decoder is copied from the Three.js r180 distribution. Its license is bundled under public/basis.

| File | Source | License | Bytes | SHA-256 |
|---|---|---|---:|---|
| public/models/bar_chair_round_01.glb | [Bar Chair Round 01](https://polyhaven.com/a/bar_chair_round_01) · Dairon Sanchez | CC0 | 210456 | `7449c9fedecf3182e130c500eeb1f1352f098cd74410b56d3d40c324dcaa1f03` |
| public/models/bathroomCabinet.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3320 | `585bb986679097320f316b2da392113cbaf3a88109c7da439de777e994d7435e` |
| public/models/bathroomMirror.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3388 | `942e7c619fac6a0f48e66ba31d139629f481bdd649bbc54bb1176cea513755ec` |
| public/models/bathroomSink.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 4136 | `d2bf437b0b08747e51499db7255e5fba9e02819a377a9391f49e39c120a9eb5a` |
| public/models/bathtub.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 4808 | `01c99c1f548d10d00f93985155e1c6d0961cfd22bcdf5f27dd201ecc862c5d97` |
| public/models/bedDouble.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 5900 | `3b001b5df501627e9f4257a62da30abfe5e38634369c6f570704afe602a3e1eb` |
| public/models/benchCushion.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3716 | `7a112e450c8edf8f72d126fffcbdb1351f2271fc5093082f4268c0d9f6620b2a` |
| public/models/bookcaseOpen.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3836 | `b7243d38d4b8502070eb55c36d1418927c2ed18de3662c5cb491e9521ffecd34` |
| public/models/books.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3864 | `f86c58c886aa117c31951b99b9ce9ba3b16efed674352a261e3a7745920e4eb6` |
| public/models/brass_pot_01.glb | [Brass Pot 01](https://polyhaven.com/a/brass_pot_01) · Rico Cilliers | CC0 | 137596 | `4509ab271318b05fd188bba8979b6f1add1699cf94a10620a08c4ea2834aea00` |
| public/models/cabinetTelevision.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 2984 | `6e4c0d52c5c3722106149c36a981b7b4a8688bfefb92ec398b2fdb66113f6807` |
| public/models/ceramic_vase_01.glb | [Ceramic Vase 01](https://polyhaven.com/a/ceramic_vase_01) · James Ray Cock | CC0 | 81476 | `2d13c6094bac75efaa5dc8c874ec3924c6de6fb34bcbbe31f60b4cb7ed6b09d7` |
| public/models/coffee_table_round_01.glb | [Coffee Table Round 01](https://polyhaven.com/a/coffee_table_round_01) · Ulan Cabanilla | CC0 | 133184 | `a84a455d2862e1925a7edbd09d2fe6b6f082c6bbc01b6dff103a9e1808ae6c49` |
| public/models/desk.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3936 | `8544f26af82b9500e8795adf0edd50d4125122870166908a6966600318408a6e` |
| public/models/desk_lamp_arm_01.glb | [Desk Lamp Arm 01](https://polyhaven.com/a/desk_lamp_arm_01) · Yann Kervran, Kuutti Siitonen | CC0 | 262548 | `23e736c1c7ad310992fe6d5f0bb4cc133e8194cd56414dfc36cb0abbf80178f7` |
| public/models/dining_chair_02.glb | [Dining Chair 02](https://polyhaven.com/a/dining_chair_02) · James Ray Cock | CC0 | 208500 | `d6f4816eefb55b8f75aad05319fca47c9c480b5ab7e3192cad6c6ea2c2af275c` |
| public/models/dining_table.glb | [Dining Table](https://polyhaven.com/a/dining_table) · Aron Łyczek | CC0 | 178124 | `3b22fd1cb115468ba3e8d7c3e2a485cb241c34d39ddf053cc3a0e4b6d5d3da9b` |
| public/models/kitchenCabinet.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3792 | `8c0fc975cafab078c70042cac6e2b9f0870678a47ca707bc1038681d2dd53f89` |
| public/models/kitchenCabinetUpper.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3412 | `b638eff9ef1d9f28395ef4d5ff4b10e1afa473b04f4022e7f24b9fc12f08e383` |
| public/models/kitchenCoffeeMachine.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 4384 | `d5817f2500816eef1851468b64212258db383f8e4414646da74cb44b02163777` |
| public/models/kitchenFridgeBuiltIn.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 5848 | `d8f3aabb741a45eaa82c53a991d891c4c4d192f2dcba3597571661db00336642` |
| public/models/kitchenSink.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 6360 | `d3a2e52c6ad7a5f017981c4e393fa1b5a15180cc6c4597ef14294e4b13bbf15f` |
| public/models/kitchenStoveElectric.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 6616 | `5f2a2f9d3c2fcdce9145ed146a7a64a93b6444465d4c6f6582672303b63d37b9` |
| public/models/lampRoundFloor.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 2948 | `c878d1ce0efd50321d87e336f776557b0e38ecc46bc99c408d0aaf31304ece3a` |
| public/models/lampRoundTable.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3016 | `84aecfd17c4ddf11d011003c8b813259b37b553d230195068cf70cfd5457804d` |
| public/models/laptop.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3332 | `465e0717d65165d630ae279752eff7e1754bdcdaddb5c3275ac22d31002d0967` |
| public/models/loungeSofaOttoman.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 3032 | `c004a0ba10c4d08898f1b38d566bc236f1dbb09713637eb5aa327e063b731a49` |
| public/models/modern_arm_chair_01.glb | [Modern Arm Chair 01](https://polyhaven.com/a/modern_arm_chair_01) · Vibrant Nordic | CC0 | 266504 | `ec21d6c5064db5bb35ee278c7872ee31e1386ebef3f3e034f35b00b10536b214` |
| public/models/modern_ceiling_lamp_01.glb | [Modern Ceiling Lamp 01](https://polyhaven.com/a/modern_ceiling_lamp_01) · James Ray Cock | CC0 | 121292 | `d9aad73c39fd3f9706a7d66fa7c8dfca1fd89c2c15a91e2e28702f81ebbbabef` |
| public/models/modern_wooden_cabinet.glb | [Modern Wooden Cabinet](https://polyhaven.com/a/modern_wooden_cabinet) · Patrik Pangerl | CC0 | 268268 | `1276677e0790e83cad43e2b84c216e707c34809dcce5abab1f6f4541b4f16dbc` |
| public/models/pillowLong.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 2388 | `c567eeeedf3dba14332d42f839babcf0e51872b79288971d47d58c57e1b1aba8` |
| public/models/potted_plant_01.glb | [Potted Plant 01](https://polyhaven.com/a/potted_plant_01) · Rico Cilliers | CC0 | 883120 | `d758d6f9afc40cc7972e44cea3ecc57c6ebeb061d6066edd6ce577fdb8dca9c7` |
| public/models/potted_plant_04.glb | [Potted Plant 04](https://polyhaven.com/a/potted_plant_04) · James Ray Cock | CC0 | 195648 | `1322c03173d5f7f10bdbb637dc887b7bccb1b361fca6cf0e4561cc7e2d1d7b10` |
| public/models/rugRectangle.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 2448 | `3d5e113e039dd0028864b4769b8813a70e083987e96938c78ba7abc0ef8cfdad` |
| public/models/shower.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 9620 | `9f7029b0b54851bd67803633ac731a5d475b51bb5580f25ee5e469d2e6ec18c6` |
| public/models/side_table_01.glb | [Side Table 01](https://polyhaven.com/a/side_table_01) · James Ray Cock | CC0 | 139992 | `27a457a4c6bf9c97f3998bc9a9cebf8040ffdc511cc6c90083c9c5d47778271c` |
| public/models/sofa_03.glb | [Sofa 03](https://polyhaven.com/a/sofa_03) · Fran Calvente | CC0 | 235016 | `234a2867e57b442ec7d6dbca78415128e4619d37c5d3ca51849e891f2b891bd1` |
| public/models/televisionModern.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 2920 | `6e8c8c1c8b7a7d3a14ff869ef2cf9aa4aa2ff9e3e791c4d6c78b82258a0616c2` |
| public/models/throw_pillows_01.glb | [Throw Pillows 01](https://polyhaven.com/a/throw_pillows_01) · Serhii Khromov | CC0 | 202440 | `2c239cdab2f929fc6f14e1d1e0c1a947d6d227de7433e707d6b709018da950f4` |
| public/models/toilet.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 5420 | `bb2d42c70474f6b1a349e6b652e7a331c65f333bb8c23b58ca0c0b256de6fd72` |
| public/models/wine_bottles_01.glb | [Wine Bottles 01](https://polyhaven.com/a/wine_bottles_01) · Rico Cilliers, Jurita Burger | CC0 | 386356 | `1005b72a37409f6d85a3aaf241abbe227612992edf7e0b0b548f005e358986f8` |
| public/models/wooden_bowl_01.glb | [Wooden Bowl 01](https://polyhaven.com/a/wooden_bowl_01) · Oliver Harries | CC0 | 160684 | `7d0598950033086e270ef70307fd1f819279762cda7ae43505552c3bf8ce9e31` |
| public/finishes/american_walnut_veneer-Diffuse.ktx2 | [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) · Jenelle van Heerden | CC0 | 47071 | `f65d55231e46c2b22100db6d7a172559c9e7cec366e80694feacb9533a5c25e9` |
| public/finishes/american_walnut_veneer-arm.ktx2 | [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) · Jenelle van Heerden | CC0 | 39666 | `ad36f99104a1f644b5e43d5e5531401dffd7da537ff98a0e8e8a7c2f320aeb55` |
| public/finishes/american_walnut_veneer-nor_gl.ktx2 | [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) · Jenelle van Heerden | CC0 | 11776 | `7ba28d4b18b1c36583b9c6130ba0434ba8cef644af1691149e24cf4e742e0d65` |
| public/finishes/brushed_concrete-Diffuse.ktx2 | [Brushed Concrete ](https://polyhaven.com/a/brushed_concrete) · Dario Barresi, Dimitrios Savva | CC0 | 53294 | `9c6c8068ef6da452f133890ebc3cb9db31e84854c0fbfdd51f11d797e735db25` |
| public/finishes/brushed_concrete-arm.ktx2 | [Brushed Concrete ](https://polyhaven.com/a/brushed_concrete) · Dario Barresi, Dimitrios Savva | CC0 | 45867 | `90fca4f0a04c9066f9e46cf4ebf4d4e239a4eee8180e5ea37b8c353a0dcdd974` |
| public/finishes/brushed_concrete-nor_gl.ktx2 | [Brushed Concrete ](https://polyhaven.com/a/brushed_concrete) · Dario Barresi, Dimitrios Savva | CC0 | 42767 | `88afc8abb373108e27e7017b17394c3a50980e2ea9ba1ee6e564d534d94409a5` |
| public/finishes/marble_01-Diffuse.ktx2 | [Marble 01](https://polyhaven.com/a/marble_01) · Rob Tuytel | CC0 | 47527 | `7f9d585abad18e20b6ca4daefe0500f750a3f1bb99d8da2f91fa8ccf8a751764` |
| public/finishes/marble_01-arm.ktx2 | [Marble 01](https://polyhaven.com/a/marble_01) · Rob Tuytel | CC0 | 25388 | `5648b6ad9deb1463b01b1ce7b6b1d3ca6af653fda19046c9e9c3074946bbd00e` |
| public/finishes/marble_01-nor_gl.ktx2 | [Marble 01](https://polyhaven.com/a/marble_01) · Rob Tuytel | CC0 | 8471 | `476e32681e0c0595f4fb6e7dd256393b54a36ad3922c28065e1041ce4104ba17` |
| public/finishes/plank_flooring_02-Diffuse.ktx2 | [Plank Flooring 02](https://polyhaven.com/a/plank_flooring_02) · Dario Barresi, Dimitrios Savva | CC0 | 54880 | `70fc6425100ea7dc15f62516ae90f3cba308733ed74f5eb7e49e1d0dfaae3468` |
| public/finishes/plank_flooring_02-arm.ktx2 | [Plank Flooring 02](https://polyhaven.com/a/plank_flooring_02) · Dario Barresi, Dimitrios Savva | CC0 | 28827 | `ea2ac92fc52e10e4fa5143ea3e4333ad7be415ae0af3577fb01a9d18344dce01` |
| public/finishes/plank_flooring_02-nor_gl.ktx2 | [Plank Flooring 02](https://polyhaven.com/a/plank_flooring_02) · Dario Barresi, Dimitrios Savva | CC0 | 18627 | `a26e9bfdbaea00202f8975e4ed2b21e486611afb7ce00b5b9186bc2a65a8a4de` |
| public/finishes/rough_linen-Diffuse.ktx2 | [Rough Linen](https://polyhaven.com/a/rough_linen) · colormass, Rico Cilliers | CC0 | 46159 | `233da0b7c4b9f7c5e1bbd4376c514a4db889579ca9c105af8f10b62658a66364` |
| public/finishes/rough_linen-arm.ktx2 | [Rough Linen](https://polyhaven.com/a/rough_linen) · colormass, Rico Cilliers | CC0 | 49980 | `aabb16de016639ea0394e04017f897605780d984b6424f6f5024723e42c4ee86` |
| public/finishes/rough_linen-nor_gl.ktx2 | [Rough Linen](https://polyhaven.com/a/rough_linen) · colormass, Rico Cilliers | CC0 | 42945 | `c1fc2eb4520f9a53e159cbfd2a13f879a0969e92b74f4028101001b738edef9d` |
| public/prints/autumn_forest_01.hdr | [Autumn Forest 01](https://polyhaven.com/a/autumn_forest_01) · Andreas Mischok | CC0 | 1934995 | `6107000dbd279026812edbfb9fa493a78d1fcecd92ab4e1ba30864261ac92731` |
| public/prints/fouriesburg_mountain_lookout.hdr | [Fouriesburg Mountain Lookout](https://polyhaven.com/a/fouriesburg_mountain_lookout) · Dimitrios Savva, Jarod Guest | CC0 | 1393198 | `894b6d74d71a321f29434f7cd1516c6a6d58842762cf2d0093c7d1517f6115d5` |
| public/prints/lake_pier.hdr | [Lake Pier](https://polyhaven.com/a/lake_pier) · Alexander Scholten | CC0 | 1630562 | `339a6bba10c8754f170c1482ceb8e6a1d038b4aadd00ae0808cf6bf8ff5b6fda` |
| public/basis/LICENSE.txt | [Basis Universal](https://github.com/mrdoob/three.js/tree/r180/examples/jsm/libs/basis) | Apache-2.0 | 11358 | `cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30` |
| public/basis/basis_transcoder.js | [Basis Universal](https://github.com/mrdoob/three.js/tree/r180/examples/jsm/libs/basis) | Apache-2.0 | 57529 | `8478b5b6d6b74e7d3082b89f6417321d8d1dc0307f2b30d4484bb11b441696a1` |
| public/basis/basis_transcoder.wasm | [Basis Universal](https://github.com/mrdoob/three.js/tree/r180/examples/jsm/libs/basis) | Apache-2.0 | 527333 | `6cf17dc889352c42e9acf8897107978d127005fe3386c36a0e3845e27967630a` |

## Phase 5 · Grounds and custom fittings

Blender 4.3 generated the original coupe, yacht and kitchen from tools/atelier.py. Meshopt compression preserves named finishes for runtime shading. The yacht is an exterior model. The car is an original coupe without branding. The kitchen includes fixtures and cookware. The curtains, lighting, fans and vents in src/millwork.ts use project geometry with the Phase 4 finishes.

Plant meshes and ground maps use [Poly Haven CC0](https://polyhaven.com/license). The palm uses the OBJ and TGA maps from the [Nobiax archive](https://opengameart.org/sites/default/files/palm_tree_v2.7z). Kenney loungeChairRelax comes from the same CC0 Furniture Pack as Phase 4. All imported plant textures use KTX2.

| File | Source | License | Bytes | SHA-256 |
|---|---|---|---:|---|
| public/finishes/grass_ground-Diffuse.ktx2 | [Grass Ground](https://polyhaven.com/a/grass_ground) · Charlotte Baglioni | CC0 | 54211 | `4b89c865c295906b22e469cfbc3a5bb6702107431564ac24a4b2d28366cf0a94` |
| public/finishes/grass_ground-arm.ktx2 | [Grass Ground](https://polyhaven.com/a/grass_ground) · Charlotte Baglioni | CC0 | 48539 | `50132402c008de4de0582cd0dfc7f3c557918a11f8eafaf90805f351c010527e` |
| public/finishes/grass_ground-nor_gl.ktx2 | [Grass Ground](https://polyhaven.com/a/grass_ground) · Charlotte Baglioni | CC0 | 55507 | `fde2e2313dc46d12d47e136623464c8f350543c052780b7ad27ad03f3f58b888` |
| public/finishes/wood_floor_deck-Diffuse.ktx2 | [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck) · Dimitrios Savva | CC0 | 59324 | `6d48b790bfa1b3c7aa32b087631ac7284c168a2fe2449530ed5bc441f1611c5a` |
| public/finishes/wood_floor_deck-arm.ktx2 | [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck) · Dimitrios Savva | CC0 | 42286 | `e99dfb7907f49f2a7eb9882ce5f2fc3353c262af7879f8b7b55ccb08498c89a7` |
| public/finishes/wood_floor_deck-nor_gl.ktx2 | [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck) · Dimitrios Savva | CC0 | 30921 | `ed520c7f36f09ceed8d153aa3214580df7b85abbac379f960a3a853627cb0382` |
| public/models/boat.glb | [Original Blender source](tools/atelier.py) | Project original | 242632 | `c190e732edcbedd089c6bee205088553d0a84c5da8a60b3d990b2d3b97a188dd` |
| public/models/car.glb | [Original Blender source](tools/atelier.py) | Project original | 378564 | `9bc96d3307c70e35de964d5a197e330bf0718c4ddef8a9985ad3ff15747c653b` |
| public/models/fern_02.glb | [Fern 02](https://polyhaven.com/a/fern_02) · Rob Tuytel, Rico Cilliers | CC0 | 113308 | `3e13530596a06bc59f500afd2e060c2991f2e6b9db40cfeec1e9afac89b8fa1b` |
| public/models/grass_bermuda_01.glb | [Grass Bermuda 01](https://polyhaven.com/a/grass_bermuda_01) · Rico Cilliers | CC0 | 130204 | `06836c8c494665532c468429df8172c90981ed508c1636a216190ab8195a1399` |
| public/models/kitchen.glb | [Original Blender source](tools/atelier.py) | Project original | 306224 | `cbc23b5113f9c625a6fdad540cc090ef70fc1d0b688bf9dd66ad1f0f5f3bf50b` |
| public/models/loungeChairRelax.glb | [Kenney](https://kenney.nl/) · Furniture Pack 1.0 | CC0 | 4532 | `6a3b3f59784b0fe18f9baf922313d5d3d43a66c82789a2fdfcd541386579190d` |
| public/models/palm.glb | [Nobiax · Palm Tree v2](https://opengameart.org/content/palm-tree-v2) | CC0 | 378036 | `6050fad085550b12ac3279fbb01731dc57443054c93baf9f606e0aa5b5e9ec87` |
| public/models/wild_rooibos_bush.glb | [Wild Rooibos Bush](https://polyhaven.com/a/wild_rooibos_bush) · James Ray Cock, Jenelle van Heerden | CC0 | 272688 | `e91abf85545583f30dba936bddf0d91fd3b8ebfec353ec70e9a88814a32ff7d1` |
