import { BulletType } from './Bullet.js'

export class Boss {
  constructor() {
    this.x = 0
    this.y = 0
    this.w = 80
    this.h = 70
    this.hp = 400
    this.maxHp = 400
    this.defense = 0
    this.active = false
    this.phase = 0
    this.timer = 0
    this.fireTimer = 0
    this.patternIdx = 0
    this.targetY = 80
    this.score = 500
    this.exp = 100
    this.spawnTimer = 0
    this.spawnInterval = 90000 // 90 seconds
    this.entering = false
    this.moveDir = 1
    this.moveTimer = 0
    this.statusEffects = []
  }

  reset() {
    this.active = false
    this.entering = false
    this.timer = 0
    this.statusEffects = []
  }

  shouldSpawn(now, difficulty) {
    return !this.active && this.spawnTimer >= this.spawnInterval
  }

  spawn(canvasW, difficulty, diffSettings) {
    const ds = diffSettings || { hpMult: 1 }
    this.x = canvasW / 2
    this.y = -this.h
    this.maxHp = Math.floor(300 * difficulty * ds.hpMult)
    this.hp = this.maxHp
    // Defense scales: 60 base, up to 300 at high difficulty
    this.defense = Math.floor(Math.min(300, 60 + (difficulty - 1) * 30))
    this.active = true
    this.entering = true
    this.phase = 0
    this.timer = 0
    this.fireTimer = 0
    this.patternIdx = 0
    this.targetY = 80
    this.score = Math.floor(500 * difficulty)
    this.exp = Math.floor(100 * difficulty)
    this.spawnTimer = 0
    this.moveDir = 1
    this.moveTimer = 0
    this.statusEffects = []
  }

  update(dt, canvasW, canvasH, bulletManager, playerX, playerY) {
    if (!this.active) {
      this.spawnTimer += dt
      return
    }

    this.timer += dt

    // Process status effects
    this.processStatusEffects(dt)

    // Entering animation
    if (this.entering) {
      this.y += 1.5 * (dt / 16)
      if (this.y >= this.targetY) {
        this.y = this.targetY
        this.entering = false
      }
      return
    }

    // Phase transitions
    const hpPercent = this.hp / this.maxHp
    if (hpPercent < 0.3) this.phase = 2
    else if (hpPercent < 0.6) this.phase = 1

    // Movement
    this.moveTimer += dt
    const isFrozen = this.statusEffects.some(s => s.type === 'freeze')
    const moveSpeed = (1.5 + this.phase * 0.5) * (isFrozen ? 0.4 : 1)
    this.x += this.moveDir * moveSpeed * (dt / 16)
    if (this.x < this.w / 2 + 20) { this.x = this.w / 2 + 20; this.moveDir = 1 }
    if (this.x > canvasW - this.w / 2 - 20) { this.x = canvasW - this.w / 2 - 20; this.moveDir = -1 }

    // Firing patterns
    this.fireTimer += dt
    const fireInterval = Math.max(300, 800 - this.phase * 200)

    if (this.fireTimer >= fireInterval) {
      this.fireTimer = 0
      this.firePattern(bulletManager, playerX, playerY)
    }
  }

  processStatusEffects(dt) {
    for (let i = this.statusEffects.length - 1; i >= 0; i--) {
      const effect = this.statusEffects[i]
      effect.timer -= dt

      if (effect.type === 'burn') {
        effect.tickTimer = (effect.tickTimer || 0) + dt
        if (effect.tickTimer >= 1000) {
          effect.tickTimer -= 1000
          const burnDmg = this.maxHp * effect.percentPerSec
          this.hp -= burnDmg
        }
      }

      if (effect.timer <= 0) {
        this.statusEffects.splice(i, 1)
      }
    }
  }

  getEffectiveDefense() {
    const corrode = this.statusEffects.find(s => s.type === 'corrode')
    return corrode ? this.defense * 0.75 : this.defense
  }

  firePattern(bm, px, py) {
    this.patternIdx++
    const patterns = [
      () => this.patternRadial(bm),
      () => this.patternAimed(bm, px, py),
      () => this.patternSpiral(bm),
    ]

    const idx = this.patternIdx % (2 + this.phase)
    patterns[Math.min(idx, patterns.length - 1)]()
  }

  patternRadial(bm) {
    const count = 5 + this.phase * 2
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + this.timer * 0.001
      const speed = 2.0
      bm.fire(
        this.x, this.y + this.h / 2,
        Math.cos(angle) * speed, Math.sin(angle) * speed,
        6, BulletType.BOSS,
        { color: '#b84dff', radius: 4 }
      )
    }
  }

  patternAimed(bm, px, py) {
    const dx = px - this.x
    const dy = py - this.y
    const dist = Math.hypot(dx, dy)
    if (dist === 0) return
    const spread = this.phase * 2
    for (let i = -spread; i <= spread; i++) {
      const angle = Math.atan2(dy, dx) + i * 0.15
      const speed = 3.0
      bm.fire(
        this.x, this.y + this.h / 2,
        Math.cos(angle) * speed, Math.sin(angle) * speed,
        6, BulletType.BOSS,
        { color: '#ff4d94', radius: 4 }
      )
    }
  }

  patternSpiral(bm) {
    const count = 6 + this.phase * 3
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + this.timer * 0.003
      const speed = 1.8
      bm.fire(
        this.x, this.y + this.h / 2,
        Math.cos(angle) * speed, Math.sin(angle) * speed,
        5, BulletType.BOSS,
        { color: '#00ff88', radius: 3 }
      )
    }
  }

  takeDamage(amount) {
    this.hp -= amount
    return this.hp <= 0
  }

  getHitbox() {
    return {
      x: this.x - this.w / 2,
      y: this.y - this.h / 2,
      r: this.w / 2.5
    }
  }
}
