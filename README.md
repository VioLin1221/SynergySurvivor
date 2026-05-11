# Neon Sky Fighter | 霓虹战机

A modern, neon-styled browser shoot-'em-up built with Vite, HTML5 Canvas, and TailwindCSS.

![screenshot](./screenshot.png)

## Features

- **8 Upgradeable Skills** - Multi-shot, Laser Beam, Homing Missiles, Shield, Critical Hits, and more
- **Boss Battles** - Unique bosses every 60 seconds with radial, aimed, and spiral bullet patterns
- **Skill Selection System** - Level up and choose 1 of 3 upgrades in a pause menu
- **Particle Effects** - Explosions, glowing bullets, engine trails
- **Neon Aesthetic** - Dark theme with vibrant glow effects and scanline overlay
- **Smooth Performance** - Object pooling for bullets and particles
- **Responsive** - Works on desktop (keyboard/mouse) and mobile (touch)
- **Persistent High Score** - Best score saved in localStorage

## Tech Stack

| Layer | Tech |
|-------|------|
| Build | Vite 6 |
| Rendering | HTML5 Canvas |
| Styling | TailwindCSS 3 |
| Language | Vanilla JavaScript (ES Modules) |

No frameworks, no dependencies at runtime.

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Controls

| Action | Key |
|--------|-----|
| Move | Arrow Keys / WASD / Mouse Drag |
| Shoot | Auto-fire (always on) |
| Pause | ESC / P |

## Gameplay

1. Your plane auto-fires continuously
2. Destroy enemies to earn score and experience
3. On level-up, choose 1 of 3 random upgrades
4. Survive waves of increasingly difficult enemies
5. Defeat bosses every 60 seconds for massive rewards
6. Try to beat your high score!

## Upgrade Skills

| Skill | Icon | Effect |
|-------|------|--------|
| Multi Shot | 🔫 | +1 bullet per volley |
| Rapid Fire | ⚡ | 20% faster fire rate |
| Laser Beam | 🔆 | Piercing laser attack |
| Spread Shot | 🌊 | Wider bullet spread |
| Missile | 🚀 | Homing missiles |
| Shield | 🛡️ | Protective barrier |
| Critical | 💥 | +15% crit chance |
| Afterburner | 🔥 | Faster movement |

## Project Structure

```
plane-war/
├── index.html              # Entry HTML
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.js             # App entry, UI bindings
│   ├── style.css           # Tailwind + custom styles
│   └── game/
│       ├── Game.js         # Main loop, state machine
│       ├── Player.js       # Player entity
│       ├── Enemy.js        # Enemy spawner & types
│       ├── Boss.js         # Boss entity & patterns
│       ├── Bullet.js       # Bullet pool (object pooling)
│       ├── Particle.js     # Particle pool (explosions)
│       ├── SkillSystem.js  # Upgrade definitions
│       ├── Renderer.js     # Canvas drawing (neon style)
│       ├── Input.js        # Keyboard & touch input
│       └── ObjectPool.js   # Generic object pool
├── LICENSE
└── README.md
```

## Deploy

### Vercel

```bash
npx vercel
```

### Netlify

Drag and drop the `dist/` folder after running `npm run build`.

### GitHub Pages

```bash
npm run build
# Push dist/ to gh-pages branch
```

## License

MIT
