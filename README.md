# Astra 3D · Bayside Villa

[Walk the Design v2 shell](https://astra-3d.quell-techno-4651.chatgpt.site/villa/) · [Plans](DESIGN-V2.md) · [Architecture](ARCHITECTURE.md) · [Sources](ASSETS.md)

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for Rapier traversal checks and `npm run build` for type checking and a static build in dist. Serve that directory over HTTP with `npm run preview`. Preserve the trailing slash for subdirectory deployments.

## Explore

- Drag to look and use WASD to walk. Touch devices use the lower-left joystick.
- Select a location to jump there. The reset button returns to the lawn.
- Choose Orbit and drag to circle the building. Scroll or pinch to change distance. Walk returns to the selected location.
- Without WebGL2, switch between the two floor plans.

## Design v2 review

1. From Poolside walk up the wide terrace steps at the east end. Approach the lounge corner. Both glazed runs slide apart and close when you move away.
2. From Entrance walk through the centre gap. Turn right toward the west end of the stairs, then ascend east. Cross the glass bridge to the suite pocket door, then walk onto the private balcony.
3. From Pavilion follow the boardwalk to the end of the dock. Check the shoreline boundary and return.
4. Compare the built volumes to the plans and inspect Orbit on a phone and laptop.

This is a scale and circulation study. The lounge, primary suite and gallery use proximity doors. Other openings are fixed. Rooms are unfurnished, and the water is static. The pool has a collision boundary. Final lighting, detailed materials, landscaping, appliances and automation belong to later phases. Automated movement tests exercise the physics directly. Browser rendering and device frame rates still need verification.
