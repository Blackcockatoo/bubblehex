# Forbidden Expansion M8: sprite restyle (heroes, enemies, the Widow)

Restyles the procedurally drawn sprites to match Tom's painted reference sheet (glossy shading, glowing outlines, richer
detail). The M7 animations, hitboxes, simulation, controls and save data are unchanged.

## Approach: procedural restyle (not image crops)
The reference is a single low-resolution painted sheet with baked dark/glow backgrounds and one fixed frame per state, so cropped
sprites would be blurry at game scale, carry background fringes, and could not blink, squash, flash, enrage or struggle. The game
draws every character with canvas paths, so the restyle keeps that and replaces flat fills with gradients, rim lights and halos
that follow every M7 transform.

New helper `app/game/sprite-style.ts` caches gradients once per canvas context (coordinates live in each sprite's local space),
so the restyle adds no per-frame allocations. Measured draw cost for 12 enemies + hero + Widow rose from ~0.12 to ~0.28 ms/frame.

## What changed
- **Heroes:** gradient tails, torso, chest panel, hair/crest and head with highlights; glowing outline halos on tail, torso and head; catch-lights in the eyes; lit arm edges. Works with every skin (tones are derived from the skin colours).
- **Love:** glossy radial-shaded heart with dark rim and glow, maroon mouth with long gradient fangs, glinting eyes.
- **Bat:** purple membrane wings with bones and a lit edge, glossy pink body, inner-ear highlight, pink halo, white fangs.
- **Eye:** neon gradient lid ring with halo, dark sclera with veins, shaded blue (or red when charging/furious) iris with pupil and catch-light.
- **Witch:** purple gradient hat, brim and robe with a gold star, blue rim light, pink hands.
- **Doll:** dark stitched-leather brown head and body, tan strap with stitches, glowing pink X eyes (red when furious) and stitched mouth.
- **Skull:** lit bone with a shaded jaw, deep sockets with glowing red eyes, glowing pink bone spikes with a bright core, crack and tooth lines.
- **Widow:** dark armoured shell behind a glossy crimson heart with a lit rim, double-stroke glowing white legs, a gold crown with jewels.

## Reduced motion and bounds
All M7 reduced-motion rules still apply (no new motion was added). Gradients are cached per context; no new entities.

## Tests
`tests/animation-engine.test.mjs` gained a check that gradients are built once and reused across frames; all existing M7 tests
(deterministic frames, balanced save/restore, finite values, calm mode, simulation independence) pass against the restyled art.
