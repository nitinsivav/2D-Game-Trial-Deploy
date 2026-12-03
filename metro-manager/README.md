# Metro Manager

Metro Manager is a single-screen vanilla HTML5 Canvas game. Build a small metro network, move passengers before stations overflow, and keep the whole map connected.

## Run locally

ES modules require an HTTP server; do not open `index.html` directly with `file://`.

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Level 2 unlocks after winning Level 1, or is available directly at `http://localhost:8000/?level=1`.

## Controls

- Press **Start service** when ready.
- Click a station, then a second station, to build a track.
- Press `Escape` or click empty map space to cancel a selected station.
- Use **Pause** / `P` to pause and resume. Use **Restart** / `R` to reset the current level.
- In Rush Hour, use **Bridge** during the announced flood-maintenance window: close it from 0:30–0:38, then reopen it afterwards. Leaving it open during maintenance loses the level. Closing only stops new cross-river departures; a train already crossing completes safely.

## Levels and rules

**First Departure** has four stations, five construction tracks, a 120-second timer, and a 40-passenger target. **Rush Hour** has six stations, six construction tracks, a 150-second timer, an 80-passenger target, and a strict Central–Bridge-only river crossing.

Trains hold eight passengers, unload at each endpoint, then board waiting passengers. Win by reaching the target with all stations actively connected before time expires. Lose if time expires, any station remains at capacity for five seconds, or Rush Hour maintenance is ignored. The HUD displays actual score, timer, remaining tracks, connected stations, train count, and congestion state.

## Architecture

`js/game.js` coordinates lifecycle, simulation, UI state, and input. Focused modules handle rendering, stations, network validation, trains, passenger demand, level data, input mapping, and HUD updates. The project has no dependencies or frameworks.

## Testing

Run syntax checks:

```sh
for f in js/*.js tests/*.js; do node --check "$f" || exit 1; done
```

Then open `http://localhost:8000/tests/` to run browser assertions for level setup, demand accumulation, congestion reset, train capacity and arrivals, connection rules, resource limits, exact bridge validation, and closed-bridge connectivity.

## Limitations

The game uses Canvas-drawn train sprites rather than image files. Tests cover deterministic game mechanics; full long-duration playthroughs still benefit from manual browser playtesting.
