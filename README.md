# Dark Tunnel

An atmospheric, five-level HTML5 Canvas exploration game about navigating by lantern light and acoustic echoes. It runs locally in a modern browser and has no build step or runtime dependencies.

## Play

Open `index.html` in a browser, choose a level, and enter the tunnel.

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` or arrow keys | Move |
| `F` | Toggle the lantern |
| `Space` or click the game | Emit an acoustic pulse |
| `Q` | Switch between low (attract) and high (scatter) pings |
| `E` | Activate a nearby switch |
| `Esc` | Pause |

Lanterns reveal nearby hazards but drain the battery. Pulses map tunnel walls and reveal switches, but are limited in most levels. Low pings draw sound-sensitive creatures closer; high pings scatter the swarms in the aqueduct. Find emergency cells, avoid hazards, and use the sound that answers you as a warning.

## The levels

1. **The Collapsed Drift** — Learn to map the tunnel, then cross spikes and a concealed pit.
2. **The Sunken Switchyard** — Follow revealed conduits, ration pulses, and activate two relays while lurkers hunt by sound.
3. **The Resonant Catacombs** — Explore branching chambers, echoing pillars, stalkers, lantern cells, and unstable ceilings.
4. **The Flooded Aqueduct** — Cross damp passages and water channels, then complete a timed two-lever sequence.
5. **The Abyssal Core** — Activate three seals, manage the noise alert, and reach the bulkhead before the hunter catches up.

The title screen includes a level selector, and each completed level reports the run time, pulses used, and remaining battery.

## Project files

- `index.html` — Canvas, accessible game shell, and title-screen mount point.
- `style.css` — Responsive layout and interface styling.
- `games.js` — Game loop, level data, player, renderer, audio engine, pulse and particle systems, and state flow.

## Development phases

The Git history tracks the 30 requested milestones as `Phase NN` commits:

1. Canvas loop · 2. Lantern and darkness · 3. Tunnel geometry · 4. Sonar contours · 5. Hidden hazards · 6. HUD and exit
7. Web Audio · 8. Level configuration · 9. Switch conduits · 10. Sound-reactive lurkers · 11. Damp zones · 12. Chase tracker
13. Resonant chambers · 14. Echo reflections · 15. Stalker awareness · 16. Recharge cells · 17. Rockfalls · 18. Catacomb balance
19. Aqueduct walkways · 20. Water-conducted sonar · 21. Moisture flicker · 22. Timed switches · 23. Reactive swarms · 24. Aqueduct telemetry
25. Abyssal Core stages · 26. Noise alert · 27. Final exit window · 28. Title and level selection · 29. Particle pooling · 30. Responsive rendering

The phase commits are followed by documentation and browser-smoke-test commits.

## Development

No package installation is required. Serve the folder with any static HTTP server, or open `index.html` directly. For a quick syntax check with Node.js:

```sh
node --check games.js
```

Open `tests/smoke.html` in a browser to check title-screen initialization, all five level starts and spawn collisions, pulse activation, and returning to the menu.
