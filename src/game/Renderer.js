import { BulletType } from './Bullet.js'

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx
    this.starField = []
    this.initStarField()
  }

  initStarField() {
    for (let i = 0; i < 100; i++) {
      this.starField.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.5 + 0.2,
        brightness: Math.random() * 0.5 + 0.3,
      })
    }
  }

  drawBackground(canvasW, canvasH, dt) {
    const ctx = this.ctx
    // Dark gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, canvasH)
    grad.addColorStop(0, '#050510')
    grad.addColorStop(0.5, '#0a0a20')
    grad.addColorStop(1, '#050515')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvasW, canvasH)

    // Stars
    for (const star of this.starField) {
      star.y += star.speed * 0.001 * (dt / 16)
      if (star.y > 1) star.y = 0
      const alpha = star.brightness + Math.sin(Date.now() * 0.003 + star.x * 100) * 0.2
      ctx.fillStyle = `rgba(200, 220, 255, ${Math.max(0, alpha)})`
      ctx.fillRect(star.x * canvasW, star.y * canvasH, star.size, star.size)
    }

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.03)'
    ctx.lineWidth = 1
    const gridSize = 60
    const offsetY = (Date.now() * 0.02) % gridSize
    for (let y = -gridSize + offsetY; y < canvasH; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvasW, y)
      ctx.stroke()
    }
    for (let x = 0; x < canvasW; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvasH)
      ctx.stroke()
    }
  }

  drawPlayer(player, invFlash) {
    const ctx = this.ctx
    const { x, y, w, h, shield, invincible } = player

    // Invincibility flash
    if (invincible > 0 && Math.floor(invincible / 80) % 2 === 0) return

    ctx.save()
    ctx.translate(x, y)

    // Engine glow
    const glowSize = 8 + Math.sin(Date.now() * 0.01) * 3
    const engineGrad = ctx.createRadialGradient(0, h / 2 + 5, 0, 0, h / 2 + 5, glowSize + 10)
    engineGrad.addColorStop(0, 'rgba(0, 212, 255, 0.8)')
    engineGrad.addColorStop(0.5, 'rgba(0, 150, 255, 0.3)')
    engineGrad.addColorStop(1, 'rgba(0, 100, 255, 0)')
    ctx.fillStyle = engineGrad
    ctx.beginPath()
    ctx.arc(0, h / 2 + 5, glowSize + 10, 0, Math.PI * 2)
    ctx.fill()

    // Ship body
    ctx.fillStyle = '#00d4ff'
    ctx.shadowColor = '#00d4ff'
    ctx.shadowBlur = 15
    ctx.beginPath()
    ctx.moveTo(0, -h / 2)
    ctx.lineTo(-w / 2, h / 2 - 5)
    ctx.lineTo(-w / 4, h / 3)
    ctx.lineTo(0, h / 2)
    ctx.lineTo(w / 4, h / 3)
    ctx.lineTo(w / 2, h / 2 - 5)
    ctx.closePath()
    ctx.fill()

    // Wing details
    ctx.fillStyle = '#0088aa'
    ctx.beginPath()
    ctx.moveTo(-w / 4, 0)
    ctx.lineTo(-w / 2, h / 2 - 5)
    ctx.lineTo(-w / 4, h / 4)
    ctx.closePath()
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(w / 4, 0)
    ctx.lineTo(w / 2, h / 2 - 5)
    ctx.lineTo(w / 4, h / 4)
    ctx.closePath()
    ctx.fill()

    // Cockpit
    ctx.fillStyle = '#66eeff'
    ctx.shadowBlur = 8
    ctx.beginPath()
    ctx.arc(0, -h / 6, 5, 0, Math.PI * 2)
    ctx.fill()

    ctx.shadowBlur = 0

    // Shield
    if (shield > 0) {
      ctx.strokeStyle = `rgba(0, 255, 136, ${0.3 + Math.sin(Date.now() * 0.005) * 0.2})`
      ctx.lineWidth = 2
      ctx.shadowColor = '#00ff88'
      ctx.shadowBlur = 15
      ctx.beginPath()
      ctx.arc(0, 0, w / 2 + 10, 0, Math.PI * 2)
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    ctx.restore()
  }

  drawBullet(b) {
    const ctx = this.ctx
    ctx.save()

    if (b.type === BulletType.MISSILE) {
      // Missile
      ctx.fillStyle = b.color
      ctx.shadowColor = b.color
      ctx.shadowBlur = 10
      ctx.beginPath()
      const angle = Math.atan2(b.vy, b.vx)
      ctx.translate(b.x, b.y)
      ctx.rotate(angle)
      ctx.fillRect(-8, -2, 16, 4)
      // Trail
      ctx.fillStyle = 'rgba(255, 136, 0, 0.5)'
      ctx.fillRect(-12, -1.5, 6, 3)
    } else if (b.type === BulletType.BOSS) {
      // Boss bullet - larger glow
      const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius + 6)
      grad.addColorStop(0, b.color)
      grad.addColorStop(0.6, b.color + '88')
      grad.addColorStop(1, 'transparent')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.radius + 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.radius * 0.5, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // Regular bullet with glow
      ctx.fillStyle = b.color
      ctx.shadowColor = b.color
      ctx.shadowBlur = b.isCrit ? 15 : 8
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2)
      ctx.fill()
      // Core
      ctx.fillStyle = b.isCrit ? '#fff' : 'rgba(255,255,255,0.7)'
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.radius * 0.4, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }

  drawEnemy(e) {
    const ctx = this.ctx
    ctx.save()
    ctx.translate(e.x, e.y)

    // Glow
    ctx.shadowColor = e.color
    ctx.shadowBlur = 10

    // Body
    ctx.fillStyle = e.color
    ctx.beginPath()
    // Diamond shape
    ctx.moveTo(0, -e.h / 2)
    ctx.lineTo(e.w / 2, 0)
    ctx.lineTo(0, e.h / 2)
    ctx.lineTo(-e.w / 2, 0)
    ctx.closePath()
    ctx.fill()

    // Inner detail
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.beginPath()
    ctx.moveTo(0, -e.h / 3)
    ctx.lineTo(e.w / 3, 0)
    ctx.lineTo(0, e.h / 3)
    ctx.lineTo(-e.w / 3, 0)
    ctx.closePath()
    ctx.fill()

    // Eye
    ctx.fillStyle = '#fff'
    ctx.shadowBlur = 5
    ctx.beginPath()
    ctx.arc(0, 0, 3, 0, Math.PI * 2)
    ctx.fill()

    ctx.shadowBlur = 0

    // HP bar (only when damaged)
    if (e.hp < e.maxHp) {
      const barW = e.w
      const barH = 3
      ctx.fillStyle = 'rgba(0,0,0,0.5)'
      ctx.fillRect(-barW / 2, -e.h / 2 - 8, barW, barH)
      ctx.fillStyle = e.color
      ctx.fillRect(-barW / 2, -e.h / 2 - 8, barW * (e.hp / e.maxHp), barH)
    }

    ctx.restore()
  }

  drawBoss(boss) {
    if (!boss.active) return
    const ctx = this.ctx
    ctx.save()
    ctx.translate(boss.x, boss.y)

    const pulse = Math.sin(Date.now() * 0.005) * 0.15 + 1

    // Aura
    ctx.shadowColor = '#b84dff'
    ctx.shadowBlur = 30 * pulse

    // Main body
    ctx.fillStyle = '#b84dff'
    ctx.beginPath()
    ctx.moveTo(0, -boss.h / 2)
    ctx.lineTo(-boss.w / 2, -boss.h / 4)
    ctx.lineTo(-boss.w / 2 - 10, boss.h / 4)
    ctx.lineTo(-boss.w / 3, boss.h / 2)
    ctx.lineTo(boss.w / 3, boss.h / 2)
    ctx.lineTo(boss.w / 2 + 10, boss.h / 4)
    ctx.lineTo(boss.w / 2, -boss.h / 4)
    ctx.closePath()
    ctx.fill()

    // Inner body
    ctx.fillStyle = '#8833cc'
    ctx.beginPath()
    ctx.moveTo(0, -boss.h / 3)
    ctx.lineTo(-boss.w / 3, -boss.h / 6)
    ctx.lineTo(-boss.w / 3, boss.h / 3)
    ctx.lineTo(boss.w / 3, boss.h / 3)
    ctx.lineTo(boss.w / 3, -boss.h / 6)
    ctx.closePath()
    ctx.fill()

    // Eyes
    ctx.fillStyle = '#ff4d94'
    ctx.shadowColor = '#ff4d94'
    ctx.shadowBlur = 10
    ctx.beginPath()
    ctx.arc(-15, -5, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(15, -5, 6, 0, Math.PI * 2)
    ctx.fill()

    // Core
    ctx.fillStyle = '#fff'
    ctx.shadowColor = '#fff'
    ctx.shadowBlur = 15
    ctx.beginPath()
    ctx.arc(0, 10, 8 * pulse, 0, Math.PI * 2)
    ctx.fill()

    ctx.shadowBlur = 0
    ctx.restore()
  }

  drawParticles(particleManager) {
    const ctx = this.ctx
    particleManager.pool.forEach((p) => {
      const alpha = Math.max(0, p.life / p.maxLife)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.fillStyle = p.color
      ctx.shadowColor = p.color
      ctx.shadowBlur = 5
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
  }

  drawLaser(player) {
    if (!player.hasLaser) return
    const laserCycle = 800 / (player.laserFreq || 1)
    const laserOn = player.laserPermanent ||
      (player.laserTimer % laserCycle > laserCycle * 0.25 &&
       player.laserTimer % laserCycle < laserCycle * 0.75)
    if (!laserOn) return
    const ctx = this.ctx
    const width = (3 + player.laserLevel * 2) * (player.laserWidth || 1)
    const alpha = 0.6 + Math.sin(Date.now() * 0.02) * 0.2

    ctx.save()
    ctx.globalAlpha = alpha

    // Outer glow
    const grad = ctx.createLinearGradient(player.x - 30, 0, player.x + 30, 0)
    grad.addColorStop(0, 'transparent')
    grad.addColorStop(0.3, 'rgba(0, 212, 255, 0.1)')
    grad.addColorStop(0.5, 'rgba(0, 212, 255, 0.3)')
    grad.addColorStop(0.7, 'rgba(0, 212, 255, 0.1)')
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    ctx.fillRect(player.x - 30, 0, 60, player.y - player.h / 2)

    // Core beam
    ctx.fillStyle = '#00d4ff'
    ctx.shadowColor = '#00d4ff'
    ctx.shadowBlur = 20
    ctx.fillRect(player.x - width / 2, 0, width, player.y - player.h / 2)

    // White core
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(player.x - 1, 0, 2, player.y - player.h / 2)

    ctx.restore()
  }

  drawScanlines(canvasW, canvasH) {
    // Subtle vignette
    const ctx = this.ctx
    const grad = ctx.createRadialGradient(canvasW / 2, canvasH / 2, canvasH * 0.3, canvasW / 2, canvasH / 2, canvasH * 0.8)
    grad.addColorStop(0, 'transparent')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.4)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvasW, canvasH)
  }
}
