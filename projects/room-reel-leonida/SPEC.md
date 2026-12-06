# Room build-up: the plan (fill this in, then build)

## The reel
- Reference: [link or file]. Breakdown notes: [where you saved them]
- Frames 1 to 150 (0 to 5 s): clay build-up. Camera drifts slightly. Objects grow in, desk first, then wall and shelf.
- Frames 151 to 318 (5.0 to 10.6 s): the reveal. Same camera position, a slightly longer lens (the punch-in on the
  drop), then a slow push-in. EEVEE for drafts, Cycles if your computer can take it.
- The cut must match: every object exists in both shots, in the same place.

## The room
- Mood: [e.g. rainy night high-rise, neon, candle]
- Look reference: [a concept image, if you made one]
- On the monitor: [a video file at footage/screen.mp4, 1920x1080, 6+ seconds]

## Who builds what (one file each, never edit someone else's)
| File | Builds |
|---|---|
| `scene/room.py` | desk, walls, ceiling, window, wall photos and notes, shelf and what's on it |
| `scene/tech.py` | monitor + screen (video texture), console, controller, mouse, phone, cables, LED strip |
| `scene/clutter.py` | everything else on the desk |
| `scene/look.py` | sky, every light, `camera_move()`, `render_setup()` with lens distortion, bloom, grain, vignette |

Prefix object names with the module (`room_`, `tech_`...). Use the numbers in `scene/layout.py`, never your own.

## Grow-in timing (`common.register(obj, seconds)`)
- 0.20 to 1.05 s: desk props, front to back, 2 or 3 every 0.1 s (controller first)
- 1.20 s monitor · 1.25 s LED strip · 1.60 s console
- 1.10 to 3.50 s: wall photos, one every 0.03 to 0.06 s
- 1.70 s shelf · 1.80 to 2.10 s shelf items
- Nothing starts after 3.55 s

## Real-world sizes
Desk top is z = 0, metres, Z up. Can 0.053 x 0.135 (slim) · controller 0.16 wide · keys 0.06 · 32 inch monitor 0.71 x 0.40.

## Credits (fill in as you add models)
- [model] by [creator], [licence], [link]
