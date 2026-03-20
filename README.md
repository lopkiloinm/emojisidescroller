# Mercury Subspace

A compact top-down emoji shooter with WebGPU-powered particle chaos. Dodge endless enemy waves while scaling difficulty shrinks the entire playfield.

## Core Gameplay

- **Movement**: Mouse - ship follows cursor position
- **Fire**: Hold mouse button for continuous fire
- **Ships**: Z/X keys to cycle through 12 unique ship variants
- **Pause**: P key to pause
- **Fullscreen**: F key for fullscreen mode
- **Restart**: R key to restart game

## Enemy Roster (5 Tiers)

### Swarm Fodder (60% spawn)
- 👽 Basic: Straight-line rushers
- 🐍 Zigzag: Sine wave movement
- 🤝 Cluster: Spawns in packs

### Dodgers (20% spawn)
- ⚡ Fast: 1.8x speed bursts
- 🕷 Homing: Tracks player position
- 🌀 Evader: Random 90° turns

### Tanks (10% spawn)
- 🛡️ Armored: High HP, shield flashes
- 🔄 Regen: Heals over time
- 🪞 Reflector: Bounces bullets back

### Specialists (8% spawn)
- 🤖 Shooter: Fires downward spreads
- 🏓 Bouncer: Pinball physics
- ⛏️ Miner: Drops ground hazards

### Wave Makers (1.5% spawn)
- 💥 Splitter: Bursts into mini-swarms
- 🌊 Caller: Summons fodder waves
- ☣️ Corruptor: Poisons powerups

### Boss Tier (0.5% spawn)
- 👹 Juggernaut: Screen-wide bulldozer
- ☁️ Sky Fortress: Deploys drone swarms
- 🌀 Wormhole: Teleports randomly
- 🔥 Apocalypse: Spawns all enemy types

## Powerup Arsenal (4 Categories)

### Offense Boosts (40%)
- 🔥 Bullet Speed: Faster projectiles
- 🎯 Triple Shot: 3-way spread
- ⚡ Rapid Fire: Increased fire rate
- 🔪 Pierce: Bullets ignore enemies
- 📍 Homing: Auto-targeting shots
- 🌈 Spread: Wide cone blast
- 🎾 Multiball: Shot duplication
- 💣 Explosive: Area damage

### Defense Boosts (25%)
- 🛡️ Shield: Damage absorption
- ❤️ Regen: Life restoration
- 🧱 Barrier: Temporary forcefield
- 🌀 Dodge Roll: Speed boost + invuln
- ⏸️ Time Freeze: Enemy pause

### Utility Boosts (20%)
- 🛰️ Satellite: Orbiting turrets
- 🧲 Magnet: Powerup attraction
- 📏 Size Boost: Counteracts shrink
- 💰 Coin Magnet: Score multiplier
- 🌪️ Score Storm: Score multiplier

### Ultimate/Rare (15%)
- ☄️ MegaBomb: Screen clear
- 🚀 ShipWarp: Unlock new ship
- 🕳️ BlackHole: Enemy vortex
- ✨ GodMode: All buffs + invuln
- 🔄 EnemyReverse: Reverse direction

## Ship Variants (12 Total)

1. 🚀 Peashooter: Single reliable shot
2. 🎯 Triad: Triple fan spread
3. 🔫 Gatling: High fire rate spray
4. 🎯 Sniper: Ultra-fast piercing
5. ⚡ Arc Thrower: Chain lightning
6. 🚀 Missile Pod: Homing rockets
7. 🔦 Laser Cannon: Continuous beam
8. 💥 Shotgun: Close-range blast
9. ☢️ Plasma Orb: Bouncing projectiles
10. 🌀 Vortex Spinner: Spiral carousel
11. 💀 Doom Blaster: Screen nuke charge
12. 🌌 Omega Hybrid: Random patterns

## Difficulty Scaling

- **Time**: Increases spawn rate and enemy speed
- **Global Scale**: Playfield shrinks from 100% to 30%
- **Spawn Rate**: 0.015 → 0.08 per frame
- **Enemy Speed**: 1x → 8x base velocity

## Visual Features

- 50k+ particle effects with WebGPU optimization
- Screen shake on big explosions
- Parallax star background (3 layers)
- Rainbow powerup trails
- Enemy auras and status effects
- Combo meter with fireworks
- Boss health bars

## Progression

- **Lives**: 3 starting lives
- **Combo System**: Chain kills for score multipliers
- **High Score**: Persistent local storage
- **Ship Unlocking**: Progress through variants
- **Powerup Stacking**: Synergistic combinations

## Controls Summary

| Key | Action |
|-----|--------|
| Mouse | Move ship + Hold to fire |
| Z/X | Cycle ships |
| P | Pause game |
| F | Fullscreen |
| R | Restart |

## Tips

- Ship smoothly follows your mouse cursor
- Stack powerups for devastating combos
- Use dodge roll to escape tough situations
- Save screen-clear abilities for boss fights
- Higher combo = bigger score multipliers
- Different ships excel against different enemy types

Built with q5.js v4 and optimized for WebGPU performance.
