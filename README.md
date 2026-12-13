# Mini Golf

Open [dist/minigolf.html](dist/minigolf.html) to play offline. For development, run a static server such as `python3 -m http.server` from the project root and open `index.html`. Run `python3 build.py` after changing the source to refresh the standalone file.

## Playing

Drag backwards anywhere on the course and release to putt. Use **R** to restart the hole or the home icon to return to the menu. The speaker toggles sound effects and the notes toggle background music. The game saves those settings independently alongside your best full round when browser storage is available.

The course keeps its 800 × 500 world. It fits within 960 × 600 CSS pixels in landscape. On portrait phones and tablets, the course turns so you play from the bottom toward the top. Turning the device keeps the current round in progress.

The grass around the course fills the window independently. The menu uses the animated canvas scene with a separate transparent title and group illustration. The local `references/` folder is ignored by Git and isn't used by the game or the build.

## Architecture
- `main.js`            composition root (dependency injection, no globals)
- `config.js`          every tunable constant
- `levels.js`          levels as data
- `core/`              EventBus (Observer), StateMachine (State), Loop, math helpers
- `game/`              Game (orchestrator), Level, Ball, Session, ScoreStore (Repository), movers (Strategy + Factory)
- `systems/`           Physics, AimController (pointer input), GamepadController (Xbox pad), SoundEngine, MusicPlayer, Effects
- `render/`            Renderer (read-only frame), MenuScene, Surroundings (outside the board), Background (offscreen cache), Ambient (flowers, butterflies)
- `ui/`                Overlay, Hud, Toast, icons and views

Rules followed: single responsibility per file, no magic numbers, systems communicate via events,
rendering never mutates game state, levels are data, private fields for encapsulation.

## Audio
The music and sound effects are in `assets/audio/sfx/`. Configure the track, effects and volumes in `js/config.js`. Sand and landing sounds use the built-in synthesizer.
