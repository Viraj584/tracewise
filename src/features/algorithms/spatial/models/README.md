# Optional Tripo tile

Put a single local asset named `tracewise-tile.glb` in this directory and rebuild.
The player always starts with a procedural, beveled wafer. It switches to the
imported geometry after the loader checks the file.

Create a thin square silicon tile with a flat blank face, small corner bevels and
a recessed contact seam around the sides. Keep the face clear for values. Export
one untextured static triangular mesh centered on its origin, with the face along
+Z or +Y, axis-aligned. Apply transforms before export. Use a self-contained,
uncompressed binary glTF 2.0 file under 512 KiB, at most 250 triangles and one
material. Avoid animations, embedded images, external files and lettering.
Tracewise supplies the material, lighting, depth and labels at runtime.
