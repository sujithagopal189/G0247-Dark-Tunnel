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

## Development

No package installation is required. Serve the folder with any static HTTP server, or open `index.html` directly. For a quick syntax check with Node.js:

```sh
node --check games.js
```
