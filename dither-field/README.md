Slow blobs, drawn only with dots. This is the test bench for the ambient layer of blendorsefaj.com: the same dot language as the site's halftone and share cards, but moving.

## How it works

1. **A metaball field.** Each blob adds `r² / d²` to every point, where `d` is the distance to its center. Where blobs come close, their fields add up and they melt into each other, like wax in a lava lamp.
2. **Tone.** The field is turned into a tone from 0 to 1, with a soft edge around the line where the field equals 1.
3. **Ordered dither.** The screen is cut into a grid. Each cell compares its tone with one number from a 4×4 Bayer matrix. If the tone is higher, the cell gets a dot. Neighboring cells have very different thresholds, so a smooth tone turns into an even pattern of dots.

All three steps run in one WebGL2 fragment shader. JavaScript only moves six points.

## Built to be light

- No libraries. The shader is about 50 lines; the page loads a few KB.
- Capped at 30 frames per second. It stops when the tab is hidden or the demo is off screen.
- With Reduce Motion on, you see one still frame.

## Try

- Turn **Dot** down to 4 for a fine grain, up to 18 for a poster look.
- Turn on **Follow pointer**: the blobs lean toward it.
- **Strong dots** uses the text color instead of the site's quiet tone.
