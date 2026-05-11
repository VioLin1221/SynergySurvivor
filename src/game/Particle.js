import { ObjectPool } from './ObjectPool.js'

function createParticle() {
  return {
    x: 0, y: 0,
    vx: 0, vy: 0,
    life: 0, maxLife: 0,
    color: '#ff4d94',
    size: 3,
    active: false,
  }
}

function resetParticle(p) {
  p.active = false
}

export class ParticleManager {
  constructor() {
    this.pool = new ObjectPool(createParticle, resetParticle, 300)
  }

  emit(x, y, count, opts = {}) {
    const color = opts.color || '#ff4d94'
    const speed = opts.speed || 3
    const life = opts.life || 600
    const size = opts.size || 3

    for (let i = 0; i < count; i++) {
      const p = this.pool.get()
      const angle = Math.random() * Math.PI * 2
      const spd = Math.random() * speed + speed * 0.3
      p.x = x + (Math.random() - 0.5) * 10
      p.y = y + (Math.random() - 0.5) * 10
      p.vx = Math.cos(angle) * spd
      p.vy = Math.sin(angle) * spd
      p.life = life + Math.random() * 200
      p.maxLife = p.life
      p.color = opts.colors ? opts.colors[Math.floor(Math.random() * opts.colors.length)] : color
      p.size = size + Math.random() * 2
      p.active = true
    }
  }

  explosion(x, y, size = 'medium') {
    const configs = {
      small: { count: 8, speed: 2, life: 400, size: 2, colors: ['#ff4d94', '#ff6644', '#ffaa00'] },
      medium: { count: 15, speed: 3.5, life: 600, size: 3, colors: ['#ff4d94', '#ff6644', '#ffaa00', '#ffdd00'] },
      large: { count: 30, speed: 5, life: 800, size: 4, colors: ['#ff4d94', '#ff6644', '#ffaa00', '#ffdd00', '#00d4ff'] },
      boss: { count: 60, speed: 6, life: 1200, size: 5, colors: ['#b84dff', '#ff4d94', '#00d4ff', '#ffdd00', '#00ff88'] },
    }
    const cfg = configs[size] || configs.medium
    this.emit(x, y, cfg.count, cfg)
  }

  update(dt) {
    const toRelease = []
    this.pool.forEach((p) => {
      p.life -= dt
      if (p.life <= 0) {
        toRelease.push(p)
        return
      }
      p.x += p.vx * (dt / 16)
      p.y += p.vy * (dt / 16)
      p.vx *= 0.97
      p.vy *= 0.97
    })
    toRelease.forEach(p => this.pool.release(p))
  }

  releaseAll() {
    this.pool.releaseAll()
  }
}
