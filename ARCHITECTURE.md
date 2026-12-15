# Astra 3D · Bayside villa

Phase 0 · Architectural visualization implementation plan

## Audit and scope

The private GitHub repository hackerstudent29/astra-3d had no refs, tracked files, package manifest, lockfile, build scripts, tests, CI, license or framework at inspection. The separate Astra Sites checkout at 93664ac contains a working static Canvas 2D network and city in dist/index.html, scene.js and land.js. It has no Three.js scene or React components. Preserve that deployment. Reuse its full-screen interaction patterns and static dist hosting contract. Build the villa as an independent entry so generated output cannot overwrite the earlier showcase. Do not commit the Sites project ID or credentials.

The acceptance view is the supplied dusk photograph. Frame the pool edge diagonally toward the pavilion, with the dock and open bay on the left, two glazed levels and warm soffits on the right. Compare sky exposure, sightlines, reflections, furniture scale and material response from a saved camera before dressing individual rooms.

## Decisions

- Use Node 24 LTS, npm with a committed lockfile, Vite, strict TypeScript and vanilla Three.js. Target WebGL2. Probe support before fetching WASM or models. Serve a lightweight still gallery and accessible plan with room descriptions on unsupported devices.
- Use meters, Y up, +X east and -Z north. Establish the site origin at the entry threshold. Set finished ground floor to Y=0. Model clear heights of 2.7 m, doors of 2.1 m and counters of 0.9 m. Phase 1 fixes north, dimensions and elevations before any geometry.
- One typed plan drives shell meshes, simplified colliders, clearances and navigation. Use Rapier WASM at 60 Hz with interpolated transforms, capsule controller, slope limits, step assist and ground snapping. Use ramps over visible stair treads. Use three-mesh-bvh for static triangle queries, picking, occlusion and orbit camera clearance. Keep animated doors and movable items in Rapier with kinematic and dynamic bodies respectively.
- Use GLTFLoader with Meshopt geometry and KTX2/Basis textures, ETC1S for color and UASTC for normals. Keep skinning, pivots, morphs and clips intact. Use original procedural geometry only for architecture. Source movable objects, furniture, plants, vehicle and characters from verified CC0 models. See [asset register](ASSETS.md).
- Use DOM controls with keyboard focus, pointer lock on request, touch joystick and drag look. Orbit uses a separate rig. Validate the landing capsule and preload destination zones before room jumps. Release pointer lock for menus and restore controls on dismissal.

## Proposed structure

    index.html                     Loading progress and fallback
    src/main.ts                    Capability checks, bootstrap and teardown
    src/core/                      Fixed step, events, world state, asset cache
    src/data/                      JSON site, rooms, furnishings, lights, routes, seasons
    src/architecture/              Shell, openings, stairs, decks, pool basin
    src/render/                    PBR library, environment, effects, water, quality
    src/physics/                   Rapier world, controller, BVH and sensors
    src/systems/                   Interactions, climate, lights, agents and zone audio
    src/ui/                        Walk, orbit, room jumps, clock and smart panel
    public/assets/                 Runtime GLB, KTX2, HDR, lightmaps, audio and stills
    tools/                         Offline compression, baking and manifest checks
    tests/                         Config validation, traversal and camera comparisons
    dist/                          Generated static build only

Use stable room and asset IDs. Each room records bounds, floor height, portals, spawn, camera and neighboring zones. Each placement references an asset ID, transform, collision proxy and optional interaction. Each light records zone, circuit, color temperature, intensity and schedule. Validate references, units, door sweeps and spawn clearance at build time. Keep raw downloads and bake scenes outside the runtime bundle.

## Rendering and simulation

1. Keep a linear HDR pipeline with sRGB color maps and linear data maps. Use physical materials with normal, roughness, metalness and AO maps. Use PMREM-filtered Poly Haven skies for image lighting and a separate directional sun with bounded PCF soft shadows. Bake indirect interior light onto unique UV2 charts per zone, blend day and dusk contributions, and keep switchable fixtures separate to avoid ghost light.
2. Render opaque surfaces, then refractive water and glazing with depth checks. Use one clipped reflected view for the visible pool, throttled by tier. Use environment reflection for the bay. Combine animated normals, depth absorption, edge foam, caustics and touch ripples. Use GTAO, selective bloom, optional subtle DOF in showcase views, color grading, ACES output and SMAA. Keep walk mode in focus.
3. Drive sky, sun, fog, reflections, interior circuits, path lights and vehicle lights from one 24-hour clock. Apply manual overrides per circuit. Use seasonal profiles for foliage, precipitation, snow masks, condensation, pool steam, fireplace defaults and ambient sound. Start audio after a user gesture and crossfade by room and weather.
4. Share door state between sensors, renderer, sound, colliders and navigation. Prevent closing on occupants. Use morph targets for curtains, hinged appliance pivots, animated water levels and streams, and impulses on selected props. Bind AC, lighting, fireplace, pool, curtains, doors and robot to the same state as their physical controls.
5. Bake a walkable navmesh from floor and obstacle proxies. Use portal availability and local avoidance for the dog and robot. Synchronize dog idle, walk, sniff and rest clips to motion. Give the robot cleaning, delivery, return and charging states with LED feedback.

## Performance acceptance budgets

Cold cache through the first controllable frame, decimal MB transferred, including all startup requests.

| Allocation | MB |
|---|---:|
| HTML, CSS, JS, physics WASM and decoders | 2.5 |
| First sky and lighting | 2.0 |
| Exterior geometry and visible proxies | 3.0 |
| Initial compressed textures and lightmaps | 5.0 |
| UI, fallback poster and metadata | 0.5 |
| Planned total | 13.0 |

Keep the measured total below 15 MB. Stream adjacent rooms after input becomes available. Show byte progress using the asset manifest. Deduplicate textures, cancel obsolete requests and dispose GPU resources on eviction. Instance foliage and repeated furnishings by spatial cell. Frustum-cull cells and use distance LOD with hysteresis.

| Tier | DPR cap | Visible triangles / draws | Lighting |
|---|---:|---|---|
| Low | 1.0 | 250k / 120 | Baked AO, 1K shadow, environment reflections |
| Medium | 1.25 | 600k / 220 | Half-res GTAO, 2K shadow, reduced pool reflection |
| High | 1.75 | 1.2M / 350 | GTAO, 2K shadow, planar pool, bloom and SMAA |

Measure rolling frame time after warmup. Reduce resolution, reflection frequency and effects before lowering LOD. Upgrade only after sustained headroom. Target 16.7 ms on a mid-range laptop and 33.3 ms on mobile. Record hardware, browser, median and p95 on the same 60-second route. These are targets, not measured results.

## Delivery gates

| Phase | Deliverable and verification |
|---|---|
| 0 | Audit, stack, source register and budgets. Inspect both Markdown files and repository history. |
| 1 | Written spec, dimensioned plans for both levels, site plan, elevations, room palettes, furniture and lighting schedules. Check circulation, stair headroom, void and bay sightlines. **Wait for design confirmation.** |
| 2 | Scaffold and build the walkable greybox. Traverse every threshold, stair, terrace and pool boundary. |
| 3 | Lighting and postprocessing. Compare fixed cameras at noon, dusk and night. |
| 4 | Furnish one room at a time. Record and review each room screenshot before proceeding. |
| 5 | Landscape, dock, boat, car and water. Compare the reference camera and check reflections in motion. |
| 6 | Sensors, doors, appliances, curtains, physics and controls. Test repeated activation and obstruction. |
| 7 | Dog and robot. Test blocked routes, avoidance and docking. |
| 8 | Clock, seasons, weather and audio. Test midnight wrap, seasonal transitions and overrides. |
| 9 | Profile laptop and phone, test fallback and cold startup, complete source audit, README, QA and deployment. |

Each phase reports changes, reproduction steps and open defects. Planned commands after scaffolding are npm ci, npm run dev, npm run build and npm run preview. Phase 0 contains only documentation. Outstanding risks include CC0 rig availability, glass sorting, baked lighting across seasons and mobile GPU memory.
