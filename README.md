# Fairway Mini Golf

Plain HTML + CSS + JavaScript (ES modules). Run with any static server (`python3 -m http.server`) and open `index.html`.

## Architecture
- `main.js`            composition root (dependency injection, no globals)
- `config.js`          every tunable constant
- `levels.js`          levels as data
- `core/`              EventBus (Observer), StateMachine (State), Loop, math helpers
- `game/`              Game (orchestrator), Level, Ball, Session, ScoreStore (Repository), movers (Strategy + Factory)
- `systems/`           Physics, AimController (pointer input), GamepadController (Xbox pad), SoundEngine, MusicPlayer, Effects
- `render/`            Renderer (read-only frame), MenuScene (title screen), Background (offscreen cache), Ambient (flowers, butterflies)
- `ui/`                Overlay, Hud, views (pure HTML templates)

Rules followed: single responsibility per file, no magic numbers, systems communicate via events,
rendering never mutates game state, levels are data, private fields for encapsulation.

## Audio
Put `bgm.mp3` in `assets/audio/`. For sound effects, add files to `assets/audio/sfx/` (names in `js/config.js`) and set `AUDIO.useSfxFiles = true`.
