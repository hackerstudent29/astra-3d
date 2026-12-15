# Bayside Villa · Design v2 for review

[Phase 2 baseline](DESIGN.md) · [Walk the existing shell](https://astra-3d.quell-techno-4651.chatgpt.site/villa/)

Give the lounge the full height of the house. Two projecting side wings frame a central glass wall. From the pool, the viewer sees through the tall space to the family loft. From the upper landing, the view runs over the lounge to the bay.

![South elevation and section](design/v2-section.png)

## Ground floor

![Arrival and terrace](design/v2-ground.png)

Use the existing entry origin, with X east and Z south. Keep the 22 × 12 m main footprint, all three bedrooms, pool, pavilion, lawn, boardwalk and dock. Retain the floor levels of 0 and +3.24 m, roof at +6.48 m and soffit at +5.94 m.

- **Living corner.** Bring the glass between X −1 and +5 forward from Z 12 to 13.2. This creates a 1.2 m west return for a post-free sliding corner and leaves 2.8 m to the pool. Stack the lower south panels eastward and retract the west return northward. Use fixed upper glass above the 2.7 m track. Keep the fireplace on the guest partition away from the pocket.
- **Arrival.** Place a stone blade just west of the entry, cedar fins over the east privacy windows and a shallow 3.8 × 1.55 m reflecting pond east of the path. Keep the centre 2 m clear and set a raised coping around the pond. Keep the car on the west side.
- **Stair.** Retain the current 18 rises and 17 oak treads. Use a concealed spine, glass balustrades and a 3.6 × 3.0 m skylight centred at X 0.5, Z 2.7. Keep pendant fittings clear of the ascent.

## Upper floor

![Loft and bridge plan](design/v2-upper.png)

| Element | Proposed geometry | Effect |
|---|---|---|
| Lounge opening | X −1 to +5, Z 8.7 to 13.2 | A 6 × 4.5 m void, including the new 1.2 m ground-floor projection. Remove 19.8 m² of the original enclosed upper floor. |
| Family loft | X −3 to +5, Z 5.7 to 8.7 | A 24 m² seating zone with a west reading strip. Keep a 1.2 m clear route behind the sofa. Guard the north and west edges of the lounge opening in glass. |
| Foyer bridge | X −3 to +3, Z 4.3 to 5.7 | Replace the gallery edge with a 1.4 m translucent laminated-glass crossing. The north guard clears the stair at Z 4.2. The south side opens directly to the loft. |
| West wing | X −11 to −3, outer edge Z 14.5 | Enlarge the private balcony to 2.5 m deep. Recess the southwest bedroom corner by 1.4 m for an L-shaped balcony and two sliding walls. |
| East wing | X +5 to +11, outer edge Z 14.5 | Extend Bedroom 2 with a 15 m² reading alcove and deep cedar fins. Timber beneath the cantilever shades the guest glazing. |

The 2.5 m projection is measured from the original south façade. It adds 1.15 m beyond the current balcony edge. Reserve the slab zone for concealed supports. Cantilever sizing, corner support and walkable glass require structural design before construction.

## Four layout decisions

1. **Room identity.** Label the northwest pair Pantry and Prep kitchen. The northeast upper nook is a study adjacent to Bedroom 2. The review did not identify the unlabeled space by coordinates, so this interpretation is provisional.
2. **Guest privacy.** Keep the short passage east of X 8 accessible only from the guest bedroom. The powder room opens to the public gallery. Test that visitors cannot reach the ensuite from the hall.
3. **Gallery door.** Insert a 1 m clear pocket opening at X −3 between Z 5.25 and 6.25, with the pocket in the partition to the north. This separates the primary suite, wardrobe and bath from the shared bridge.
4. **Dog and robot.** Place a dog bed under the high end of the stair, outside the walking line, and a charging recess in the pantry. Reserve ground-floor routes between the kitchen, dining and living areas. Exclude stairs, pond, pool and open exterior thresholds from autonomous routes. Add separate navigation tests when the agents arrive.

## Before lighting

- Split the upper slab, soffit, south frames, guard rails and collision meshes at the new boundaries. Remove the continuous balcony across the lounge. Protect the west strip at Z 12 and close the full-height east side of the void.
- Move the family loft spawn from (1, 3.24, 9) to (1, 3.24, 6.6). The current spawn falls inside the proposed opening. Retain the existing pool camera for comparison.
- Update traversal tests for the bridge, balcony corner, pond, suite door, open sliders and closed glazing. The existing lounge crossing test targets Z 12 and must reach the new façade at Z 13.2.
- Compare the pool camera, entrance, stair landing and loft in the revised greybox. Check the opening against the dusk reference before committing to glazing shaders, indirect light bakes or furniture.
