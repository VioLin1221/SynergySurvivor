import { ObjectPool } from './ObjectPool.js'

export const BulletType = {
  PLAYER: 0,
  ENEMY: 1,
  MISSILE: 2,
  BOSS: 3
}

function createBullet() {
  return {
    x: 0, y: 0,
    vx: 0, vy: 0,
    damage: 10,
    type: BulletType.PLAYER,
    active: false,
    isCrit: false,
    radius: 3,
    color: '#00d4ff',
    age: 0,
    targetX: 0, targetY: 0, // for missiles
    pierce: false,
    pierceCount: 0,
  }
}

function resetBullet(b) {
  b.active = false
  b.age = 0
  b.isCrit = false
  b.pierce = false
  b.pierceCount = 0
}

export class BulletManager {
  constructor() {
    this.pool = new ObjectPool(createBullet, resetBullet, 200)
  }

  fire(x, y, vx, vy, damage, type, opts = {}) {
    const b = this.pool.get()
    b.x = x
    b.y = y
    b.vx = vx
    b.vy = vy
    b.damage = damage
    b.type = type
    b.active = true
    b.isCrit = opts.isCrit || false
    b.radius = opts.radius || (type === BulletType.MISSILE ? 5 : type === BulletType.BOSS ? 4 : 3)
    b.color = opts.color || this.getDefaultColor(type, b.isCrit)
    b.pierce = opts.pierce || false
    b.pierceCount = opts.pierceCount || 0
    b.targetX = opts.targetX || 0
    b.targetY = opts.targetY || 0
    return b
  }

  getDefaultColor(type, isCrit) {
    if (isCrit) return '#ffdd00'
    switch (type) {
      case BulletType.PLAYER: return '#00d4ff'
      case BulletType.ENEMY: return '#ff4d94'
      case BulletType.MISSILE: return '#ff8800'
      case BulletType.BOSS: return '#b84dff'
      default: return '#ffffff'
    }
  }

  update(dt, canvasW, canvasH, enemies, boss) {
    const toRelease = []
    this.pool.forEach((b) => {
      b.age += dt

      // Missile homing — always track, strong turn rate
      if (b.type === BulletType.MISSILE) {
        let target = null
        let minDist = Infinity
        if (boss && boss.active) {
          const d = Math.hypot(boss.x - b.x, boss.y - b.y)
          if (d < minDist) { minDist = d; target = boss }
        }
        if (enemies) {
          enemies.pool.forEach(e => {
            if (!e.active) return
            const d = Math.hypot(e.x - b.x, e.y - b.y)
            if (d < minDist) { minDist = d; target = e }
          })
        }
        if (target) {
          const dx = target.x - b.x
          const dy = target.y - b.y
          const dist = Math.hypot(dx, dy)
          const speed = Math.hypot(b.vx, b.vy)
          b.vx += (dx / dist) * 0.5
          b.vy += (dy / dist) * 0.5
          const curSpeed = Math.hypot(b.vx, b.vy)
          b.vx = (b.vx / curSpeed) * speed
          b.vy = (b.vy / curSpeed) * speed
        }
      }

      b.x += b.vx * (dt / 16)
      b.y += b.vy * (dt / 16)

      // Out of bounds — missiles live longer (8s), others 5s
      const maxAge = b.type === BulletType.MISSILE ? 8000 : 5000
      if (b.x < -50 || b.x > canvasW + 50 || b.y < -50 || b.y > canvasH + 50 || b.age > maxAge) {
        toRelease.push(b)
      }
    })
    toRelease.forEach(b => this.pool.release(b))
  }

  release(b) {
    this.pool.release(b)
  }

  releaseAll() {
    this.pool.releaseAll()
  }
}
