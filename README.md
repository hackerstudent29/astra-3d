# Astra 3D · Bayside Villa

[Walk the Design v2 shell](https://astra-3d.quell-techno-4651.chatgpt.site/villa/) · [Plans](DESIGN-V2.md) · [Architecture](ARCHITECTURE.md) · [Sources](ASSETS.md)

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for Rapier traversal checks and `npm run build` for type checking and a static build in dist. Serve that directory over HTTP with `npm run preview`. Preserve the trailing slash for subdirectory deployments.

## Explore

- Drag to look and use WASD to walk. Touch devices use the lower-left joystick.
- Select a location to jump there. The reset button returns to the lawn.
- Choose Orbit and drag to circle the building. Scroll or pinch to change distance. Walk returns to the selected location.
- Without WebGL2, switch between the two floor plans.

## Phase 4 interior review

Select Living room, Dining, Kitchen, or another interior from the room menu. Each room has a dedicated eye-level starting point. Models load by proximity and share cached geometry and textures. On a cold connection give the furnishings and framed images time to arrive.

The 16 layouts in src/interiors.json define camera position and aim, then item rows in the order [asset, x, base height, z, width, height, depth, yaw degrees, optional finish]. Dimensions are in metres before yaw. Entries prefixed with @ denote architectural fittings. The same records generate static Rapier obstacles for floor-standing pieces.

- Check the aisle beside the sofa and approach the glass corner.
- Walk around the island, approach the guest ensuite through its private vestibule and cross the loft bridge.
- Compare the primary suite and Bedroom 2. Check that the bedside tables clear the openings and that the balcony is accessible.

Placement reviews use Blender renders of the source geometry. Those views use a neutral inspection light and exclude the browser shader stack. Some furnishings use simplified CC0 geometry. The vents and appliances are visual fixtures, and the hearth uses a pulsing emissive strip.

## Phase 3 lighting review

Start at Poolside. Use the lighting selector above the scene to compare Noon, Dusk and Night. Check the soffit lights, pool edge, dock and sky. Compare the Glass bridge and Family loft for daylight and warm interior bounce. Walk keeps the view in focus. Orbit adds a subtle lens blur on desktop.

The initial preset is Dusk. Additional HDR skies load on demand. Desktop uses an HDR compositor with GTAO, bloom, ACES output, SMAA and a reflected pool view. Touch-first devices and GPUs lacking float render targets use direct ACES output, baked occlusion and environment reflections. Profiles are fixed lighting studies. The seasonal clock belongs to Phase 8.

After editing static geometry or src/lights.json run `npm run bake` before testing and rebuilding. The atlas stores visibility, one-bounce warm light and contact occlusion. Glass and moving doors are excluded from the bake. Keep the generated PNG with the matching geometry.

## Design v2 review

1. From Poolside walk up the wide terrace steps at the east end. Approach the lounge corner. Both glazed runs slide apart and close when you move away.
2. From Entrance walk through the centre gap. Turn right toward the west end of the stairs, then ascend east. Cross the glass bridge to the suite pocket door, then walk onto the private balcony.
3. From Pavilion follow the boardwalk to the end of the dock. Check the shoreline boundary and return.
4. Compare the built volumes to the plans and inspect Orbit on a phone and laptop.

This is a scale and circulation study. The lounge, primary suite and gallery use proximity doors. Other openings are fixed. Water is static. The pool has a collision boundary. Landscaping, appliance controls and automation belong to later phases. Automated movement tests exercise the physics directly. Browser rendering and device frame rates still need verification.
