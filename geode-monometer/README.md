# Geode Manometer

Geode Manometer is a vanilla HTML5 Canvas pressure-balancing game set inside a crystalline geode. Use indirect crystal-bank shots to activate directional valves and equalize a simplified quartz manometer before either tank blows out.

## Run

Serve this folder over HTTP; JavaScript modules should not be opened via `file://`.

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Level 2 is also available directly at `/?level=1`.

## Controls

- Start begins the pressure simulation.
- Aim with the mouse or arrow keys. The dotted path simulates the rebound using the same collision rules as the orb.
- Launch with canvas click or Space.
- Pause/Resume with the button or Escape; restart with the button or R.

An orb must first reflect from a finite angled bumper before it can activate a valve. Direct, wall-only, and wrong-direction hits do not transfer pressure. Move pressure from the higher tank to the lower one; each correct hit transfers up to ten units, with the final transfer clamped to exact balance. Shots bounce inside the outlined arena and recall after six seconds.

## Levels

Crystal Awakening starts at 80/30 pressure, has two large highlighted bank points and no shards, and needs three seconds of balance. Resonant Depths has a higher pressure drift, three bumpers, moving shard hazards, and needs five seconds of balance. Both levels lose on time expiry or a pressure of 100.

## Test

```sh
node tests/tests.mjs
for f in js/*.js; do node --check "$f" || exit 1; done
```

The deterministic integration tests cover arena/corner reflections, correct pressure direction and conservation, shared-physics bank-shot scans for both valves in both levels, and legal equalization sequences. The visuals are procedural Canvas artwork; no external assets or libraries are used.
