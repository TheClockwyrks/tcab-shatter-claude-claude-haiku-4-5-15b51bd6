# Shatter

A neon top-down space-rock shooter with a central gravity well that runs entirely in the browser.

## Game Overview

Shatter is an inertial space-combat game featuring:

- **Gravity Well Mechanic**: The star at the center of the field pulls all bullets and rocks, curving their paths and creating a dynamic, ever-churning board.
- **Inertial Flight**: Your ship flies under momentum—turn and thrust to maneuver, coast to decelerate.
- **Progressive Waves**: Clear each wave of rocks to advance to a denser, faster wave. Each rock shatters into smaller pieces when shot, which must be destroyed in turn.
- **Enemy Saucer**: An adversary periodically enters the field to hunt you, firing aimed shots while weaving across the board.
- **Warhead Mode**: An optional advanced ruleset featuring armored rocks that require multiple hits and a guided torpedo secondary weapon.

## Installation

### Prerequisites
- Node.js (v18+) and npm

### Setup
```bash
npm ci
```

## Development

Start a local dev server:
```bash
npm run dev
```

The game will be available at `http://localhost:5173/`. The dev server supports hot module reloading.

## Production Build

Build the static site for deployment:
```bash
npm run build
```

Output is generated in `dist/`. Serve this folder on any static web server.

### Quick test of the production build:
```bash
npm run build
npx http-server dist
# Then open http://localhost:8080 in your browser
```

## Controls

### Menu/Pause
- **Up/Down** or **W/S**: Move selection
- **Enter** or **Space**: Confirm
- **Esc**: Go back

### In-Game
- **Left/Right** or **A/D**: Rotate ship
- **Up** or **W**: Thrust (no reverse)
- **Space**: Fire bullets
- **F**: Fire torpedo (Warhead mode only)
- **Esc** or **P**: Pause

## Gameplay Mechanics

### The Ship
- Starts each life at the safe point at the bottom of the field
- Rotates at 300°/second; thrusts at 480 px/s²
- Maximum speed is 680 px/s; gentle drag makes you coast to a stop
- Loses a life on collision with rocks, the saucer, or saucer bullets (unless invulnerable)
- Invulnerable for 2.5 seconds after respawn

### Rocks
Three sizes, each smaller, faster, and worth more points:

| Size   | Points | Hits to destroy* |
|--------|--------|------------------|
| Large  | 20     | 1 (3 in Warhead)  |
| Medium | 50     | 1 (2 in Warhead)  |
| Small  | 100    | 1 (1 in Warhead)  |

*In Warhead mode, rocks are armored and show visible damage as they take hits.

### The Star
- Fixed at the center, pulls all bullets and rocks toward it
- Ships and saucers are powered craft and are not pulled
- Solid core (radius 30) that the ship slides along, not destroyed by
- Rocks and bullets absorbed by the core are recycled from the field edges

### Scoring
- Earn an extra ship every 10,000 points
- Destroying the saucer is worth 200 points
- Rocks are not scored when recycled by the star, only when shot

### Waves
- Wave N spawns 3 + N rocks
- Each successive wave speeds up rocks by 4%, capped at 40% faster
- Clear all rocks to advance (star recycling keeps the field populated)

### Warhead Mode (Optional)
- **Armored Rocks**: Rocks now have health. Large rocks take 3 hits, Medium 2, Small 1. Visual damage is shown as health drops.
- **Torpedo**: A guided secondary weapon (press **F**). Single charge, 10-second recharge. The torpedo is self-propelled and ignores gravity. It homes onto the nearest rock or saucer within its forward 30° cone and destroys it instantly regardless of armor. Fragments scatter outward harder than bullet shatter.

## Architecture

- **TypeScript** for type safety and development experience
- **Canvas 2D** for rendering
- **Vite** for bundling and development server
- **Fixed timestep** physics simulation (120 Hz) decoupled from rendering

### Code Structure
```
src/
  main.ts       Entry point, canvas setup, resize handling
  game.ts       Main game loop, state machine, collision detection
  ship.ts       Player ship logic
  rock.ts       Rock entity and behavior
  bullet.ts     Bullets and saucer bullets
  saucer.ts     Enemy saucer AI
  torpedo.ts    Warhead mode torpedo
  renderer.ts   Canvas drawing routines
  physics.ts    Collision and physics helpers
  constants.ts  Game configuration
  types.ts      TypeScript interfaces and enums
  utils.ts      Utility functions (wrapping, angles, math)
```

## Game States

1. **Title Screen**: Menu to play or view controls
2. **How to Play**: Instructions screen
3. **In-Game**: The live game with HUD
4. **Paused**: Game frozen, menu to resume/restart/quit
5. **Game Over**: Final score, wave reached, play again or quit

## Visual Design

- Neon on charcoal: bright vector glyphs with soft glows over near-black deep space
- Monospace type (system fonts, no web fonts) for offline play
- All graphics drawn in code—no image assets or runtime fetches
- Aspect ratio: 16:9 (1280×720 logical), scales to fit the browser window with letterboxing

### Palette
```
Background:      #060910
Ship:            #6cf0ff
Thrust flame:    #ffd166
Bullets:         #f2f5f7
Rocks:           #9aa7bd
Star core:       #ffd27a
Star halo:       #ff7b3d
Saucer:          #ff5c8a
Torpedo:         #b8ff5c
Primary text:    #e6edf3
Secondary text:  #8a94a6
Faint text:      #4a5567
```

## Audio

Audio is synthesized (not included in this base build) but recommended. If added, use the Web Audio API with:
- Distinct sounds for firing, rock shatter, thrust, saucer presence, and ship destruction
- Mute toggle
- User-interaction gate (browsers block autoplay)

## Known Limitations & Out of Scope

- Single player only (no multiplayer, no second local player)
- Keyboard only (no gamepad or touch)
- No hyperspace/teleport escape
- No high-score table or session persistence
- Rock-to-rock collisions disabled (rocks pass through each other)

## Verification

The game has been verified to:
- Load and run in headless Chromium with no console errors
- Display all three canonical screens (title, gameplay, game over)
- Respond to keyboard input and control the ship
- Show the gravity well curving bullets and rocks
- Clear waves, spawn saucers, and handle collisions correctly
- Support Warhead mode with armored rocks and torpedoes

Proof of implementation is captured in `proof/`:
- `title.png`: Title screen and main menu
- `gameplay.png`: In-game view with ship, rocks, bullets, and HUD
- `game-over.png`: Game over screen with final score and wave
- `gravity.webm`: Video showing gravity well bending bullets and rocks
- `warhead.png` & `torpedo.webm`: Warhead mode features (if available)

## License

Original implementation. Inspired by classic asteroid arcade games but with an original name, look, and central gravity-well mechanic.
