# Scene image fixtures

These local, synthetic fixtures contain three vertical red/green/blue panels and a white top strip. They have no external rights dependency. The static PNG, JPEG and WebP files are complete 96 × 48 images, encoded with sharp 0.34.5. `oriented.jpg` stores the same pixels with EXIF orientation 6 (displayed dimensions 48 × 96). `animated.webp` contains two 96 × 48 frames with inverted colors in the second frame. `truncated.*` retains only the first 60% of each static file and must never qualify as a fully decoded image.

The panel colors and asymmetric white strip support later checks for scene identity, centered contain/cover framing and orientation. Production intake must preserve accepted original bytes. Fixture decoding proves fixture validity only; application decoder and production-startup acceptance require their own public-boundary tests.

`animated.png` is a complete two-frame 1 × 1 APNG (red then green), assembled with standard PNG CRC32 chunks and zlib pixel data. Its acTL/fcTL/fdAT controls verify animation rejection independently of libvips exposing only the default PNG frame.
