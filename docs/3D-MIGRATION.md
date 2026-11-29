# Native 3D colony map

The React game shell mounts the Three.js scene directly. The scene renders saved colony state and calls the simulation's existing commands for touchdown, construction, routing, and selection. WebGL context loss pauses map interaction and offers a retry. Simulation controls, save, and load remain available in the shell.

## Map controls

- Move with **WASD** or left drag. Rotate with **Q/E** or middle drag. Use the mouse wheel to zoom.
- Double-click a building to focus it. Press **Home** or select **Return to colony** to recenter.
- Select a building from the construction menu. The terrain-snapped preview uses the saved simulation footprint and indicates grade, collision, and cost validity. Use **Rotate building** to turn the model and its footprint by 90 degrees. Click to place or press **Esc** to cancel.
- Select an infrastructure tool, drag a route, and confirm it. The network display highlights pipes, cables, or roads, and the geology overlay shows discovered deposits.

## Rendering and persistence

The scene maps simulation X/Y to Three.js X/Z. Terrain height is deterministic from the existing seed and landing zone. The camera loads up to 49 terrain chunks by default at staggered detail levels. Adjust render distance and shadows independently in the map controls. Low graphics uses up to 25 chunks with shadows and decorative rock instances disabled. Survey and extraction drones, colonists, and buggies use 3D geometry and the simulation's saved routes.

Browser saves embed an immutable catalogue version. The model configuration is optional in that version, so existing colonies retain their original catalogue and use procedural geometry when they have no published model. Legacy sprite references and their stored files are retained for historical catalogue data. Resource and building icons remain available in the interface.

## Catalogue models

From **Admin → Industry Buildings**, edit a building, upload a Blender-exported GLB or a self-contained glTF 2.0, and adjust its scale, rotation in degrees, offsets, ground alignment, and embedded animation. An optional distance model reduces detail when the camera moves away. Upload a separate self-contained glTF animation file with matching node names to add or replace clips by name. Use the preview to position selection bounds and water, oxygen, or electrical connectors in world units measured from the center of the building foundation. Save the draft, validate, then publish. New colonies using that catalogue receive its model settings. Keep all model buffers and textures inside the upload. Named clips such as `idle`, `operating`, `under-construction`, `powered-off`, `insufficient-resources`, and `damaged` play when the corresponding state is active. The simulation grid determines footprint occupancy and connectivity.

The API stores models using the catalogue's existing database or Railway volume storage. Published model URLs use the existing immutable asset route; no SQL migration or environment variable is required for model metadata. Before a Railway release, back up the database and asset volume together and verify an upload in staging. See [Railway deployment and recovery](RAILWAY.md).
