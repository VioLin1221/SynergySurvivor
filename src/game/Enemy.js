import { ObjectPool } from './ObjectPool.js'

const ENEMY_TYPES = [
  // Phase 1 (前3分钟) — low HP, generous exp
  { name: 'scout', w: 24, h: 24, hp: 20, speed: 1.6, score: 10, exp: 25, color: '#ff4d94', fireRate: 0, defense: 0 },
  { name: 'fast', w: 22, h: 22, hp: 15, speed: 3.6, score: 15, exp: 30, color: '#ff6644', fireRate: 0, defense: 0 },
  { name: 'heavy', w: 36, h: 36, hp: 80, speed: 1.0, score: 35, exp: 50, color: '#ffaa00', fireRate: 3000, defense: 20 },
  // Phase 2 (3~8分钟)
  { name: 'elite', w: 32, h: 32, hp: 200, speed: 1.2, score: 30, exp: 45, color: '#ff2266', fireRate: 2500, defense: 40 },
  { name: 'shield', w: 34, h: 34, hp: 150, speed: 0.8, score: 40, exp: 60, color: '#44aaff', fireRate: 3000, defense: 80 },
  { name: 'exploder', w: 28, h: 28, hp: 70, speed: 2.0, score: 25, exp: 35, color: '#ff8800', fireRate: 0, defense: 10 },
  // Phase 3 (8分钟后)
  { name: 'titan', w: 48, h: 48, hp: 2000, speed: 0.6, score: 100, exp: 120, color: '#cc44ff', fireRate: 3500, defense: 180 },
  { name: 'phase', w: 30, h: 30, hp: 800, speed: 1.4, score: 80, exp: 90, color: '#00ffcc', fireRate: 2200, defense: 60 },
  { name: 'mothership', w: 56, h: 56, hp: 3500, speed: 0.3, score: 200, exp: 200, color: '#ff4488', fireRate: 1800, defense: 120 },
]

function createEnemy() {
  return {
    x: 0, y: 0,
    w: 24, h: 24,
    hp: 20, maxHp: 20,
    speed: 2,
    score: 10,
    exp: 5,
    color: '#ff4d94',
    active: false,
    type: 0,
    fireRate: 0,
    lastFire: 0,
    defense: 0,
    pattern: 'straight', // straight, zigzag, sine
    patternTimer: 0,
    originX: 0,
    statusEffects: [],
    phaseTimer: 0, // for phase enemy invincibility
    phaseInvincible: false,
    explodeReady: false, // for exploder enemy
  }
}

function resetEnemy(e) {
  e.active = false
  e.statusEffects = []
  e.phaseInvincible = false
  e.explodeReady = false
}

export class EnemyManager {
  constructor() {
    this.pool = new ObjectPool(createEnemy, resetEnemy, 30)
    this.spawnTimer = 0
    this.spawnInterval = 1500
    this.waveNumber = 0
    this.difficulty = 1
  }

  reset() {
    this.pool.releaseAll()
    this.spawnTimer = 0
    this.spawnInterval = 1500
    this.waveNumber = 0
    this.difficulty = 1
  }

  spawn(canvasW, canvasH, gameTime, ds) {
    const typeIdx = this.getEnemyType(gameTime)
    const type = ENEMY_TYPES[typeIdx]
    const e = this.pool.get()
    e.w = type.w
    e.h = type.h
    e.hp = Math.floor(type.hp * this.difficulty)
    e.maxHp = e.hp
    e.speed = (type.speed + (this.difficulty - 1) * 0.1) * (ds ? ds.speedMult : 1)
    e.score = type.score
    e.exp = Math.floor(type.exp * (ds ? ds.expMult : 1))
    e.color = type.color
    e.type = typeIdx
    e.fireRate = type.fireRate
    e.defense = type.defense
    e.lastFire = 0
    e.active = true
    e.patternTimer = 0
    e.statusEffects = []
    e.phaseTimer = 0
    e.phaseInvincible = false
    e.explodeReady = false
    e.x = Math.random() * (canvasW - 60) + 30
    e.y = -e.h
    e.originX = e.x
    // Random movement pattern
    const patterns = ['straight', 'zigzag', 'sine']
    e.pattern = patterns[Math.floor(Math.random() * patterns.length)]
    return e
  }

  getEnemyType(gameTime) {
    const r = Math.random()
    const phase = gameTime < 180000 ? 1 : gameTime < 480000 ? 2 : 3

    if (phase === 1) {
      // Phase 1: scout(0), fast(1), heavy(2)
      if (r < 0.6) return 0
      if (r < 0.85) return 1
      return 2
    }
    if (phase === 2) {
      // Phase 2: scout(0), fast(1), heavy(2), elite(3), shield(4), exploder(5)
      if (r < 0.3) return 0
      if (r < 0.5) return 1
      if (r < 0.65) return 2
      if (r < 0.8) return 3
      if (r < 0.9) return 4
      return 5
    }
    // Phase 3: all types, higher tiers more common
    if (r < 0.15) return 0
    if (r < 0.25) return 1
    if (r < 0.35) return 2
    if (r < 0.5) return 3
    if (r < 0.6) return 4
    if (r < 0.7) return 5
    if (r < 0.82) return 6
    if (r < 0.92) return 7
    return 8
  }

  update(dt, canvasW, canvasH, now, bulletManager, playerX, playerY, timeMult = 1, gameTime = 0, timeWarp = false, diffSettings = null) {
    this.spawnTimer += dt
    const ds = diffSettings || { hpMult: 1, speedMult: 1, spawnMult: 1, expMult: 1 }
    // Increase difficulty over time (very slow ramp)
    this.difficulty = (1 + this.waveNumber * 0.02) * timeMult * ds.hpMult
    this.spawnInterval = Math.max(1200, (2800 - this.waveNumber * 12) * ds.spawnMult)

    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0
      const count = Math.min(3, 1 + Math.floor(this.waveNumber / 12))
      for (let i = 0; i < count; i++) {
        this.spawn(canvasW, canvasH, gameTime, ds)
      }
      this.waveNumber++
    }

    const toRelease = []
    this.pool.forEach((e) => {
      e.patternTimer += dt

      // Process status effects
      this.processStatusEffects(e, dt)

      // Phase enemy invincibility cycle (2s vulnerable, 1s invincible)
      if (e.type === 7) { // phase enemy
        e.phaseTimer += dt
        const cycle = e.phaseTimer % 3000
        e.phaseInvincible = cycle > 2000
      }

      // Skip movement if paralyzed
      const isParalyzed = e.statusEffects.some(s => s.type === 'paralyze')
      const isFrozen = e.statusEffects.some(s => s.type === 'freeze')
      const speedMult = isFrozen ? 0.4 : 1

      if (!isParalyzed) {
        // Movement (time warp reduces speed by 30%)
        const warpSpeed = timeWarp ? 0.7 : 1
        switch (e.pattern) {
          case 'straight':
            e.y += e.speed * speedMult * warpSpeed * (dt / 16)
            break
          case 'zigzag':
            e.y += e.speed * speedMult * warpSpeed * (dt / 16)
            e.x = e.originX + Math.sin(e.patternTimer / 300) * 60
            break
          case 'sine':
            e.y += e.speed * 0.8 * speedMult * warpSpeed * (dt / 16)
            e.x += Math.cos(e.patternTimer / 200) * 1.5
            break
        }
      }

      // Enemy firing (time warp reduces bullet speed by 30%)
      if (e.fireRate > 0 && now - e.lastFire >= e.fireRate) {
        e.lastFire = now
        const dx = playerX - e.x
        const dy = playerY - e.y
        const dist = Math.hypot(dx, dy)
        if (dist > 0) {
          const speed = 2.0 * (timeWarp ? 0.7 : 1)
          bulletManager.fire(
            e.x, e.y + e.h / 2,
            (dx / dist) * speed, (dy / dist) * speed,
            5, 1, // BulletType.ENEMY
            { color: '#ff4d94' }
          )
        }
      }

      // Off screen
      if (e.y > canvasH + 50) {
        toRelease.push(e)
      }
    })
    toRelease.forEach(e => this.pool.release(e))
  }

  processStatusEffects(e, dt) {
    for (let i = e.statusEffects.length - 1; i >= 0; i--) {
      const effect = e.statusEffects[i]
      effect.timer -= dt

      if (effect.type === 'burn') {
        effect.tickTimer = (effect.tickTimer || 0) + dt
        if (effect.tickTimer >= 1000) {
          effect.tickTimer -= 1000
          const burnDmg = e.maxHp * effect.percentPerSec
          e.hp -= burnDmg
        }
      }

      if (effect.type === 'corrode') {
        e._effectiveDefense = e.defense * 0.75
      }

      if (effect.timer <= 0) {
        e.statusEffects.splice(i, 1)
        if (effect.type === 'corrode') {
          e._effectiveDefense = undefined
        }
      }
    }
  }

  getEffectiveDefense(e) {
    return e._effectiveDefense !== undefined ? e._effectiveDefense : e.defense
  }

  release(e) {
    this.pool.release(e)
  }

  releaseAll() {
    this.pool.releaseAll()
  }
}
