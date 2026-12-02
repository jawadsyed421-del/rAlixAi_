# Portrait images

## Current setup
- `ali-source.jpg`: original photo of Ali Mehdi Hemani (untouched).
- `ali-mask.png`: cut-out mask of Ali made with person segmentation. Only the masked area becomes particles,
  so the background and the other people in the photo are ignored.
- `rahil-source.webp` / `rahil-mask.png`: same for Rahil Manji.
- `founders-source.jpg` / `founders-mask.png`: archived group photo and mask.

These are wired up in `js/main.js` under `PEOPLE` (`src`, `mask`, `crop` = `[x, y, w, h]` in the photo,
and `tone` = a brightness/contrast filter so faces read as clearly as bright jackets).
Each investor card uses its individual photo.

## Simpler alternative (no mask needed)
Drop a background-removed PNG here and it takes priority automatically:

| File | Used in |
|------|---------|
| `rahil.png` / `.webp` / `.jpg` | Founders section: Rahil Manji |
| `ali.png` / `.webp` / `.jpg` | Founders section: Ali Mehdi Hemani |

Use cut-outs or photos on a dark background: the particle engine turns brightness into dots,
so a bright background becomes a wall of particles.
