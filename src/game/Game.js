import { Input } from './Input.js'
import { Player } from './Player.js'
import { BulletManager, BulletType } from './Bullet.js'
import { EnemyManager } from './Enemy.js'
import { Boss } from './Boss.js'
import { ParticleManager } from './Particle.js'
import { SkillSystem, SKILL_TREES } from './SkillSystem.js'
import { SynergySystem } from './SynergySystem.js'
import { Renderer } from './Renderer.js'
import { calcDamage } from './DefenseCalc.js'
import { rollElemental, applyElementalEffect, getElementColor } from './StatusEffects.js'

const SKILL_TREES_REF = SKILL_TREES

const STATE = {
  MENU: 0,
  PLAYING: 1,
  PAUSED: 2,
  SKILL_SELECT: 3,
  GAME_OVER: 4,
  BOSS_SETTLE: 5,
}

// Difficulty presets: multipliers for HP, speed, spawn rate, exp
const DIFFICULTY = {
  easy:   { hpMult: 0.6, speedMult: 0.7, spawnMult: 1.3, expMult: 1.3, label: '简易' },
  normal: { hpMult: 1.0, speedMult: 1.0, spawnMult: 1.0, expMult: 1.0, label: '正常' },
  hard:   { hpMult: 1.5, speedMult: 1.2, spawnMult: 0.8, expMult: 0.8, label: '困难' },
  hell:   { hpMult: 2.5, speedMult: 1.4, spawnMult: 0.6, expMult: 0.6, label: '地狱' },
}

export class Game {
  constructor(canvas, ctx) {
    this.canvas = canvas
    this.ctx = ctx
    this.state = STATE.MENU
    this.input = new Input(canvas)
    this.player = null
    this.bullets = new BulletManager()
    this.enemies = new EnemyManager()
    this.boss = new Boss()
    this.particles = new ParticleManager()
    this.skillSystem = new SkillSystem()
    this.synergySystem = new SynergySystem()
    this.renderer = new Renderer(ctx)

    this.lastTime = 0
    this.pauseKeyLock = false
    this.gameTime = 0

    // Difficulty mode
    this.difficultyMode = 'normal'
    this.difficulty = DIFFICULTY.normal

    // Time-based difficulty scaling (every 15 min)
    this.timeDifficultyMultiplier = 1
    this.lastTimeScaleCheck = 0

    // Skill refresh
    this.refreshCount = 0
    this.maxRefresh = 3
    this.refreshCost = 10

    // Boss settle
    this.pendingLevelUp = false

    // Callbacks
    this.onHUDUpdate = null
    this.onBossHUD = null
    this.onShowSkillPanel = null
    this.onShowSubChoice = null
    this.onShowSettlePanel = null
    this.onShowStatsPanel = null
    this.onPause = null
    this.onResume = null
    this.onGameOver = null

    this._boundLoop = this.loop.bind(this)
    this._rafId = null
  }

  setDifficulty(mode) {
    this.difficultyMode = mode
    this.difficulty = DIFFICULTY[mode] || DIFFICULTY.normal
  }

  start() {
    this.state = STATE.PLAYING
    this.gameTime = 0
    this.timeDifficultyMultiplier = 1
    this.lastTimeScaleCheck = 0
    this.refreshCount = 0
    this.pendingLevelUp = false
    this.player = new Player(this.canvas.width / 2, this.canvas.height - 80)
    this.bullets.releaseAll()
    this.enemies.reset()
    this.boss.reset()
    this.particles.releaseAll()
    this.skillSystem.reset()
    this.boss.spawnTimer = 0
    if (!this._rafId) {
      this.lastTime = performance.now()
      this._rafId = requestAnimationFrame(this._boundLoop)
    }
  }

  stop() {
    this.state = STATE.MENU
    this.bullets.releaseAll()
    this.enemies.reset()
    this.boss.reset()
    this.particles.releaseAll()
  }

  resume() {
    if (this.state === STATE.PAUSED || this.state === STATE.SKILL_SELECT || this.state === STATE.BOSS_SETTLE) {
      this.state = STATE.PLAYING
      this.lastTime = performance.now()
      this.onResume?.()
    }
  }

  loop(now) {
    this._rafId = requestAnimationFrame(this._boundLoop)
    const dt = Math.min(now - this.lastTime, 50)
    this.lastTime = now

    const canvasW = this.canvas.width
    const canvasH = this.canvas.height

    // Draw background always
    this.renderer.drawBackground(canvasW, canvasH, dt)

    if (this.state === STATE.MENU) return

    if (this.state === STATE.PAUSED || this.state === STATE.SKILL_SELECT || this.state === STATE.BOSS_SETTLE) {
      this.drawGame(canvasW, canvasH)
      return
    }

    if (this.state === STATE.GAME_OVER) {
      this.drawGame(canvasW, canvasH)
      return
    }

    // Playing
    this.gameTime += dt
    this.update(dt, canvasW, canvasH)
    this.drawGame(canvasW, canvasH)
    this.updateHUD()

    // Performance: auto-degradation when too many enemies
    this._perfDegraded = this.enemies.pool.count > 300
  }

  update(dt, canvasW, canvasH) {
    const now = performance.now()

    // Pause check
    if (this.input.isPause()) {
      if (!this.pauseKeyLock) {
        this.pauseKeyLock = true
        this.state = STATE.PAUSED
        this.onPause?.()
      }
    } else {
      this.pauseKeyLock = false
    }

    // Time-based difficulty scaling: every 15 minutes, +5%
    if (this.gameTime - this.lastTimeScaleCheck >= 900000) {
      this.lastTimeScaleCheck = this.gameTime
      this.timeDifficultyMultiplier *= 1.05
    }

    // Player
    this.player.update(dt, this.input, canvasW, canvasH)

    // Speed engine mechanics
    this.updateSpeedEngine(dt)

    // Doomsday storm: auto-fire homing bullets when moving fast
    if (this.player.doomsdayStorm && this.player._velocityDmgStacks > 2) {
      this._doomsdayTimer = (this._doomsdayTimer || 0) + dt
      if (this._doomsdayTimer >= 500) {
        this._doomsdayTimer = 0
        const p = this.player
        const dmg = p.bulletDamage * 0.4
        for (let i = 0; i < 3; i++) {
          const angle = (Math.PI * 2 / 3) * i + Math.random() * 0.3
          const vx = Math.cos(angle) * 5
          const vy = Math.sin(angle) * 5
          this.bullets.fire(p.x, p.y, vx, vy, dmg, BulletType.MISSILE, { radius: 3, color: '#ff4488' })
        }
      }
    }

    // Shield effects
    this.updateShieldEffects(dt)

    // Frenzy mode: attack speed boost at low HP
    if (this.player.frenzyMode && !this.player._frenzyActive && this.player.hp / this.player.maxHp < 0.35) {
      this.player._frenzyActive = true
      this.player.fireRate /= 2
      this.player.critRate += 0.4
    } else if (this.player.frenzyMode && this.player._frenzyActive && this.player.hp / this.player.maxHp >= 0.35) {
      this.player._frenzyActive = false
      this.player.fireRate *= 2
      this.player.critRate -= 0.4
    }

    // Auto fire
    if (this.player.canFire(now)) {
      this.player.lastFire = now
      this.firePlayerBullets()

      // Quantum collapse: 5% chance to reduce all enemies maxHP by 30%
      if (this.player.quantumCollapse && Math.random() < 0.05) {
        this.enemies.pool.forEach((e) => {
          if (!e.active) return
          e.maxHp *= 0.7
          e.hp = Math.min(e.hp, e.maxHp)
        })
        if (this.boss.active) {
          this.boss.maxHp *= 0.92 // Boss: only 8%
          this.boss.hp = Math.min(this.boss.hp, this.boss.maxHp)
        }
        this.particles.emit(this.player.x, this.player.y, 20, { color: '#cc44ff', speed: 5, life: 600 })
      }

      // Quantum copy: extra virtual attack
      if (this.player.quantumCopy) {
        // Fire a second set of bullets with slightly offset position
        const p = this.player
        const baseSpeed = -7
        const { dmg, isCrit } = this.calcBulletDamage(p)
        this.bullets.fire(p.x + 10, p.y - p.h / 2, 0, baseSpeed, dmg * 0.5, BulletType.PLAYER, { isCrit, color: '#8844ff' })
      }
    }

    // Laser damage
    if (this.player.hasLaser) {
      const laserCycle = 800 / (this.player.laserFreq || 1)
      const laserOn = this.player.laserPermanent ||
        (this.player.laserTimer % laserCycle > laserCycle * 0.25 &&
         this.player.laserTimer % laserCycle < laserCycle * 0.75)
      if (laserOn) {
        this.laserDamage(canvasW)
      }
    }

    // Missiles
    if (this.player.hasMissile && now - (this.player._lastMissile || 0) >= Math.max(500, 3000 - this.player.missileLevel * 100)) {
      this.player._lastMissile = now
      const speed = 4
      this.bullets.fire(this.player.x - 15, this.player.y, 0, -speed, this.player.bulletDamage * 2, BulletType.MISSILE, { radius: 5 })
      this.bullets.fire(this.player.x + 15, this.player.y, 0, -speed, this.player.bulletDamage * 2, BulletType.MISSILE, { radius: 5 })
    }

    // Enemies (pass time difficulty multiplier and game time)
    const timeWarpMult = this.player.timeWarp ? 1.3 : 1
    this.enemies.update(dt, canvasW, canvasH, now, this.bullets, this.player.x, this.player.y, this.timeDifficultyMultiplier * timeWarpMult, this.gameTime, this.player.timeWarp, this.difficulty)

    // Boss
    if (this.boss.shouldSpawn(now, this.enemies.difficulty)) {
      this.boss.spawn(canvasW, this.enemies.difficulty * this.timeDifficultyMultiplier, this.difficulty)
    }
    this.boss.update(dt, canvasW, canvasH, this.bullets, this.player.x, this.player.y)

    // Bullets
    this.bullets.update(dt, canvasW, canvasH, this.enemies, this.boss)

    // Particles
    this.particles.update(dt)

    // Collision detection
    this.checkCollisions()
  }

  firePlayerBullets() {
    const p = this.player
    const baseSpeed = -7
    // Sonic barrage: extra bullets based on move speed
    let sonicExtra = 0
    if (p.sonicBarrage) {
      sonicExtra = Math.floor((p.speed - 5) * 0.05 * (1 + p.extraBullets))
    }
    const totalBullets = 1 + p.extraBullets + sonicExtra
    const spreadAngle = (p.spreadLevel || 0) * 0.15
    const burstCount = p.burstCount || 1
    const isRing = p.ringMode || false
    const isPierce = p.pierceMode || false

    for (let burst = 0; burst < burstCount; burst++) {
      const burstDelay = burst * 30 // slight delay between bursts

      if (isRing) {
        // Ring mode: fire in all directions
        const ringCount = Math.max(8, totalBullets * 2)
        for (let i = 0; i < ringCount; i++) {
          const angle = (Math.PI * 2 / ringCount) * i
          const vx = Math.cos(angle) * Math.abs(baseSpeed)
          const vy = Math.sin(angle) * Math.abs(baseSpeed)
          const { dmg, isCrit } = this.calcBulletDamage(p)
          this.bullets.fire(p.x, p.y, vx, vy, dmg, BulletType.PLAYER, {
            isCrit, pierce: isPierce, pierceCount: isPierce ? 999 : 0,
          })
        }
      } else {
        // Normal / burst mode
        // Center bullet
        const { dmg, isCrit } = this.calcBulletDamage(p)
        this.bullets.fire(p.x, p.y - p.h / 2, 0, baseSpeed, dmg, BulletType.PLAYER, {
          isCrit, pierce: isPierce, pierceCount: isPierce ? 999 : 0,
        })

        // Extra bullets
        for (let i = 0; i < totalBullets - 1; i++) {
          const side = i % 2 === 0 ? -1 : 1
          const row = Math.floor(i / 2) + 1
          const angle = side * (0.15 + row * 0.12 + spreadAngle)
          const vx = Math.sin(angle) * Math.abs(baseSpeed)
          const vy = baseSpeed * Math.cos(angle)
          const c = Math.random() < p.critRate
          const d = c ? p.bulletDamage * (p.critDamage || 2) : p.bulletDamage
          this.bullets.fire(p.x + side * 12 * row, p.y - p.h / 4, vx, vy, d, BulletType.PLAYER, {
            isCrit: c, pierce: isPierce, pierceCount: isPierce ? 999 : 0,
          })
        }
      }
    }
  }

  calcBulletDamage(p) {
    // Chain crit: consume buff after firing
    if (p._chainCritBuff) {
      p._chainCritUsed = true
    }

    const isCrit = Math.random() < p.critRate
    let dmg = p.bulletDamage

    // Velocity damage bonus from speed engine
    if (p.velocityDmg && p._velocityDmgStacks) {
      dmg *= 1 + p.velocityDmg * p._velocityDmgStacks
    }

    // Frenzy mode: low HP = more damage
    if (p.frenzyMode && p.hp / p.maxHp < 0.35) {
      dmg *= 2
    }

    if (isCrit) {
      dmg *= (p.critDamage || 2)
      // Headshot: 15% chance for 3x
      if (p.headshotChance && Math.random() < p.headshotChance) {
        dmg *= 3
      }
    }

    // Light speed: all effects x1.5
    if (p.lightSpeed) {
      dmg *= 1.5
    }

    return { dmg, isCrit }
  }

  applyCritEffects(enemy, x, y) {
    const p = this.player
    // Crit heal
    if (p.critHeal) {
      p.heal(Math.floor(p.maxHp * p.critHeal))
      this.particles.emit(p.x, p.y, 5, { color: '#4dff88', speed: 2, life: 400 })
    }
    // Crit armor break: extra % HP damage
    if (p.critArmorBreak) {
      const isBoss = this.boss.active && enemy === this.boss
      const percentDmg = enemy.maxHp * p.critArmorBreak * (isBoss ? 0.15 : 1)
      enemy.hp -= percentDmg
    }
    // Chain crit: next attack +30% crit rate
    if (p.chainCrit) {
      p._chainCritBuff = true
      p.critRate += 0.3
    }
    // Crit storm: AoE explosion
    if (p.critStorm) {
      this.particles.explosion(x, y, 'small')
      this.enemies.pool.forEach((e) => {
        if (!e.active || e === enemy) return
        const dist = Math.hypot(e.x - x, e.y - y)
        if (dist < 80) {
          const aoeDmg = p.bulletDamage * 0.5
          e.hp -= aoeDmg
          if (e.hp <= 0) this.killEnemy(e)
        }
      })
    }
  }

  // Process speed engine mechanics
  updateSpeedEngine(dt) {
    const p = this.player
    if (!p.speedEngine) return

    const dir = this.input.getDirection()
    const isMoving = dir.dx !== 0 || dir.dy !== 0 || this.input.mouse.active

    if (isMoving) {
      p._moveTime = (p._moveTime || 0) + dt
      p._stopTime = 0

      // Velocity damage bonus
      if (p.velocityDmg) {
        const stacks = Math.floor(p._moveTime / 2000)
        p._velocityDmgStacks = stacks
      }

      // Golden move (invincibility after moving 5s)
      if (p.goldenMove) {
        const threshold = p.goldenThreshold || 5000
        if (p._moveTime >= threshold) {
          p.invincible = Math.max(p.invincible, p.goldenDuration || 1000)
          p._moveTime = 0
        }
      }
    } else {
      p._stopTime = (p._stopTime || 0) + dt
      if (p._stopTime > 500) {
        p._moveTime = 0
        p._velocityDmgStacks = 0
      }
    }

    // Chain crit: remove buff after firing
    if (p._chainCritBuff && p._chainCritUsed) {
      p.critRate -= 0.3
      p._chainCritBuff = false
      p._chainCritUsed = false
    }
  }

  // Process shield effects
  updateShieldEffects(dt) {
    const p = this.player
    if (p.shieldMax <= 0) return

    // Shield recovery speed
    if (p.shieldRecovery && p.shield < p.shieldMax) {
      const recoveryTime = Math.max(1000, 5000 - p.shieldRecovery * 600)
      p.shieldRecharge += dt
      if (p.shieldRecharge >= recoveryTime) {
        p.shield = p.shieldMax
        p.shieldRecharge = 0
      }
    }

    // Shield fortify damage reduction (passive, applied in takeDamage)
    // Shield barrier bullet damage reduction (passive)
    // Shield EMP: destroy nearby enemy bullets
    if (p.shieldEMP && p.shield > 0) {
      p._empTimer = (p._empTimer || 0) + dt
      if (p._empTimer >= 1000) {
        p._empTimer = 0
        this.bullets.pool.forEach((b) => {
          if (!b.active || b.type === BulletType.PLAYER || b.type === BulletType.MISSILE) return
          const dist = Math.hypot(b.x - p.x, b.y - p.y)
          if (dist < 180) {
            this.particles.emit(b.x, b.y, 3, { color: '#00ffcc', speed: 2, life: 300 })
            this.bullets.release(b)
            // Electric arc: damage nearest enemy
            let nearest = null, minD = Infinity
            this.enemies.pool.forEach((e) => {
              if (!e.active) return
              const d = Math.hypot(e.x - p.x, e.y - p.y)
              if (d < minD) { minD = d; nearest = e }
            })
            if (nearest && minD < 300) {
              const arcDmg = p.bulletDamage * 1.8
              nearest.hp -= arcDmg
              if (nearest.hp <= 0) this.killEnemy(nearest)
            }
          }
        })
      }
    }

    // Shield domain: 300px aura
    if (p.shieldDomain && p.shield > 0) {
      p._domainTimer = (p._domainTimer || 0) + dt
      if (p._domainTimer >= 1000) {
        p._domainTimer = 0
        p.heal(Math.floor(p.maxHp * 0.02))
      }
    }
  }

  laserDamage() {
    const p = this.player
    let laserDmg = (1 + p.laserLevel * 0.8) * (p.laserDmgMult || 1)
    const laserWidth = (5 + p.laserLevel * 3) * (p.laserWidth || 1)

    const hitEnemies = []

    // Hit enemies in line
    this.enemies.pool.forEach((e) => {
      if (!e.active || e.phaseInvincible) return
      if (Math.abs(e.x - p.x) < e.w / 2 + laserWidth) {
        const effectiveDef = this.enemies.getEffectiveDefense(e)
        const finalDmg = calcDamage(laserDmg, effectiveDef, p.armorPenetration)
        e.hp -= finalDmg
        hitEnemies.push(e)
        if (e.hp <= 0) {
          this.killEnemy(e)
        }
      }
    })

    // Hit boss
    if (this.boss.active && !this.boss.entering) {
      if (Math.abs(this.boss.x - p.x) < this.boss.w / 2 + laserWidth) {
        const effectiveDef = this.boss.getEffectiveDefense()
        const finalDmg = calcDamage(laserDmg, effectiveDef, p.armorPenetration)
        this.boss.takeDamage(finalDmg)
        hitEnemies.push(this.boss)
        if (this.boss.hp <= 0) {
          this.killBoss()
        }
      }
    }

    // Laser refraction: chain to nearby enemies
    if (p.laserRefract && hitEnemies.length > 0) {
      const refracted = new Set(hitEnemies.map(e => e))
      for (const source of hitEnemies) {
        let current = source
        let dmg = laserDmg
        for (let i = 0; i < 8; i++) {
          dmg *= 0.85 // 15% decay per chain
          let nearest = null, minD = Infinity
          this.enemies.pool.forEach((e) => {
            if (!e.active || refracted.has(e)) return
            const d = Math.hypot(e.x - current.x, e.y - current.y)
            if (d < minD && d < 300) { minD = d; nearest = e }
          })
          if (!nearest) break
          refracted.add(nearest)
          const effectiveDef = this.enemies.getEffectiveDefense(nearest)
          const finalDmg = calcDamage(dmg, effectiveDef, p.armorPenetration)
          nearest.hp -= finalDmg
          // Store refraction chain for rendering
          this._refractionChains = this._refractionChains || []
          this._refractionChains.push({ x1: current.x, y1: current.y, x2: nearest.x, y2: nearest.y, age: 0 })
          if (nearest.hp <= 0) this.killEnemy(nearest)
          current = nearest
        }
      }
    }
  }

  checkCollisions() {
    const p = this.player
    const pHit = p.getHitbox()

    // Player bullets vs enemies
    const bulletsToRelease = []
    this.bullets.pool.forEach((b) => {
      if (!b.active || (b.type !== BulletType.PLAYER && b.type !== BulletType.MISSILE)) return

      // vs enemies
      this.enemies.pool.forEach((e) => {
        if (!e.active) return
        // Skip damage if phase enemy is invincible
        if (e.phaseInvincible) return
        if (this.circleHit(b.x, b.y, b.radius, e.x, e.y, Math.min(e.w, e.h) / 2)) {
          const effectiveDef = this.enemies.getEffectiveDefense(e)
          let finalDmg = calcDamage(b.damage, effectiveDef, this.player.armorPenetration)

          // Combo system: consecutive hits on same target
          if (this.player.comboEnabled) {
            if (this._lastComboTarget === e) {
              this._comboCount = (this._comboCount || 0) + 1
            } else {
              this._lastComboTarget = e
              this._comboCount = 1
            }
            const comboBonus = this.player.comboBonus || 0
            const comboMult = this.player.commoMult || 0
            finalDmg *= 1 + comboBonus + this._comboCount * comboMult
          }

          e.hp -= finalDmg
          this.particles.emit(b.x, b.y, 3, { color: '#00d4ff', speed: 2, life: 300 })

          // Crit effects
          if (b.isCrit) {
            this.applyCritEffects(e, b.x, b.y)
            this.synergySystem.triggerEvent('onCrit', p, e, this)
          }

          // Synergy onBulletHit
          this.synergySystem.triggerEvent('onBulletHit', p, e, this)

          // Elemental bullet
          const element = rollElemental(p)
          if (element) {
            applyElementalEffect(element, e, p, false, this.particles, this.enemies, this)
            this.particles.emit(b.x, b.y, 5, { color: getElementColor(element), speed: 3, life: 400 })
          }

          if (e.hp <= 0) {
            this.killEnemy(e)
          }
          if (!b.pierce) {
            bulletsToRelease.push(b)
          } else {
            b.pierceCount--
            if (b.pierceCount <= 0) bulletsToRelease.push(b)
          }
        }
      })

      // vs boss
      if (b.active && this.boss.active && !this.boss.entering) {
        const bossHit = this.boss.getHitbox()
        if (this.circleHit(b.x, b.y, b.radius, bossHit.x, bossHit.y, bossHit.r)) {
          const effectiveDef = this.boss.getEffectiveDefense()
          const finalDmg = calcDamage(b.damage, effectiveDef, this.player.armorPenetration)
          this.boss.takeDamage(finalDmg)
          this.particles.emit(b.x, b.y, 3, { color: '#b84dff', speed: 2, life: 300 })

          // Elemental bullet on boss
          const element = rollElemental(p)
          if (element) {
            applyElementalEffect(element, this.boss, p, true, this.particles, this.enemies, this)
            this.particles.emit(b.x, b.y, 5, { color: getElementColor(element), speed: 3, life: 400 })
          }

          if (this.boss.hp <= 0) {
            this.killBoss()
          }
          if (!b.pierce) {
            bulletsToRelease.push(b)
          }
        }
      }
    })
    bulletsToRelease.forEach(b => this.bullets.release(b))

    // Enemy bullets vs player
    const enemyBulletsToRelease = []
    this.bullets.pool.forEach((b) => {
      if (!b.active || b.type === BulletType.PLAYER || b.type === BulletType.MISSILE) return
      if (this.circleHit(b.x, b.y, b.radius, pHit.x, pHit.y, pHit.r)) {
        const dead = p.takeDamage(8)
        this.particles.emit(b.x, b.y, 5, { color: '#ff4d94', speed: 3, life: 400 })
        enemyBulletsToRelease.push(b)

        // Shield thorns reflect
        if (p._shieldThornsTriggered) {
          const reflectDmg = p._shieldThornsTriggered
          p._shieldThornsTriggered = 0
          // Find nearest enemy and reflect
          let nearest = null, minD = Infinity
          this.enemies.pool.forEach((e) => {
            if (!e.active) return
            const d = Math.hypot(e.x - p.x, e.y - p.y)
            if (d < minD) { minD = d; nearest = e }
          })
          if (nearest) {
            nearest.hp -= reflectDmg // Thorns ignores defense
            this.particles.emit(nearest.x, nearest.y, 8, { color: '#cc44ff', speed: 3, life: 400 })
            if (nearest.hp <= 0) this.killEnemy(nearest)
          }
        }

        if (dead) this.gameOver()
      }
    })
    enemyBulletsToRelease.forEach(b => this.bullets.release(b))

    // Enemy body vs player
    this.enemies.pool.forEach((e) => {
      if (!e.active) return
      if (this.circleHit(e.x, e.y, Math.min(e.w, e.h) / 2, pHit.x, pHit.y, pHit.r + 5)) {
        const dead = p.takeDamage(12)
        this.particles.explosion(e.x, e.y, 'small')
        this.enemies.release(e)
        if (dead) this.gameOver()
      }
    })

    // Shield shockwave: AoE damage + knockback on shield break
    if (p._shockwaveTriggered) {
      p._shockwaveTriggered = false
      const shockDmg = p.bulletDamage * 1.5
      this.particles.explosion(p.x, p.y, 'medium')
      this.enemies.pool.forEach((e) => {
        if (!e.active) return
        const dist = Math.hypot(e.x - p.x, e.y - p.y)
        if (dist < 120) {
          e.hp -= shockDmg
          // Knockback
          const angle = Math.atan2(e.y - p.y, e.x - p.x)
          e.x += Math.cos(angle) * 50
          e.y += Math.sin(angle) * 50
          if (e.hp <= 0) this.killEnemy(e)
        }
      })
    }

    // Synergy shield break event
    if (p._synergyShieldBreak) {
      p._synergyShieldBreak = false
      this.synergySystem.triggerEvent('onShieldBreak', p, null, this)
    }
  }

  circleHit(x1, y1, r1, x2, y2, r2) {
    const dx = x1 - x2
    const dy = y1 - y2
    return dx * dx + dy * dy < (r1 + r2) * (r1 + r2)
  }

  killEnemy(e) {
    this.player.score += e.score
    this.particles.explosion(e.x, e.y, e.type >= 2 ? 'medium' : 'small')
    const leveledUp = this.player.addExp(e.exp)
    this.enemies.release(e)
    this.checkVampirism()
    // Synergy onKill
    this.synergySystem.triggerEvent('onKill', this.player, e, this)
    if (leveledUp) this.triggerSkillSelect()
  }

  killBoss() {
    this.player.score += this.boss.score
    this.particles.explosion(this.boss.x, this.boss.y, 'boss')
    const leveledUp = this.player.addExp(this.boss.exp)
    this.boss.active = false
    this.boss.spawnTimer = 0
    // Clear enemy bullets on boss kill
    this.bullets.pool.forEach(b => {
      if (b.active && (b.type === BulletType.BOSS || b.type === BulletType.ENEMY)) {
        this.particles.emit(b.x, b.y, 3, { color: '#b84dff', speed: 1, life: 300 })
        this.bullets.release(b)
      }
    })
    this.checkVampirism()

    // Boss settlement choice
    this.pendingLevelUp = leveledUp
    this.state = STATE.BOSS_SETTLE
    this.onShowSettlePanel?.(this.player.score, (settle) => {
      if (settle) {
        this.gameOver()
      } else {
        // Continue playing
        this.resume()
        if (this.pendingLevelUp) {
          this.triggerSkillSelect()
        }
      }
    })
  }

  checkVampirism() {
    const p = this.player
    if (!p.hasVampirism) return
    p.killCount++
    if (p.killCount >= p.vampirismThreshold) {
      p.killCount = 0
      p.heal(15)
      this.particles.emit(p.x, p.y, 8, { color: '#4dff88', speed: 3, life: 500 })
    }
  }

  triggerSkillSelect() {
    const skills = this.skillSystem.getRandomSkills(3)
    if (skills.length === 0) return
    this.state = STATE.SKILL_SELECT
    this.refreshCount = 0
    this.onShowSkillPanel?.(skills, this.refreshCount, this.maxRefresh, this.refreshCost, this.player.hp, (action) => {
      if (action.type === 'select') {
        const skillId = skills[action.idx].id
        this.skillSystem.applySkill(skillId, this.player)
        const choiceType = this.skillSystem.getChoiceType(skillId)
        if (choiceType) {
          this.triggerSubChoice(skillId, choiceType)
        } else {
          this.updateSynergies()
          this.resume()
        }
      } else if (action.type === 'refresh') {
        if (this.refreshCount < this.maxRefresh && this.player.hp > this.refreshCost) {
          this.player.hp -= this.refreshCost
          this.refreshCount++
          this.triggerSkillSelect()
        }
      }
    })
  }

  triggerSubChoice(skillId, type) {
    const choices = this.skillSystem.getChoices(skillId, type)
    if (choices.length === 0) {
      this.updateSynergies()
      this.resume()
      return
    }
    this.onShowSubChoice?.(skillId, type, choices, (choiceIdx) => {
      if (type === 'enhancement') {
        this.skillSystem.applyEnhancement(skillId, choices[choiceIdx].id, this.player)
      } else if (type === 'evolution') {
        this.skillSystem.applyEvolution(skillId, choices[choiceIdx].id, this.player)
      } else if (type === 'ultimate') {
        this.skillSystem.applyUltimate(skillId, choices[choiceIdx].id, this.player)
      }
      this.updateSynergies()
      this.resume()
    })
  }

  updateSynergies() {
    const tags = this.skillSystem.getPlayerTags()
    const allowed = this.skillSystem.getAllowedSynergies()
    const synergies = this.synergySystem.update(tags, allowed)
    // Apply synergy effects to player (idempotent — effects set flags)
    for (const syn of synergies) {
      syn.apply(this.player)
    }
  }

  gameOver() {
    this.state = STATE.GAME_OVER
    this.particles.explosion(this.player.x, this.player.y, 'large')
    this.onGameOver?.(this.player.score)
  }

  drawGame(canvasW, canvasH) {
    // Draw laser
    if (this.player && this.player.hasLaser) {
      this.renderer.drawLaser(this.player)
    }

    // Draw bullets
    this.bullets.pool.forEach((b) => {
      if (b.active) this.renderer.drawBullet(b)
    })

    // Draw enemies
    this.enemies.pool.forEach((e) => {
      if (e.active) this.renderer.drawEnemy(e)
    })

    // Draw boss
    this.renderer.drawBoss(this.boss)

    // Draw player
    if (this.player && this.state !== STATE.GAME_OVER) {
      this.renderer.drawPlayer(this.player)
    }

    // Draw particles
    this.renderer.drawParticles(this.particles)

    // Vignette
    this.renderer.drawScanlines(canvasW, canvasH)
  }

  updateHUD() {
    if (!this.player) return
    const p = this.player
    this.onHUDUpdate?.({
      score: p.score,
      level: p.level,
      exp: p.exp,
      expMax: p.expMax,
      hp: p.hp,
      maxHp: p.maxHp,
      skillsText: this.skillSystem.getActiveSkillText(this.player),
      timeMult: this.timeDifficultyMultiplier,
      armorPen: p.armorPenetration,
      synergiesText: this.synergySystem.getActiveText(),
      mouseLock: p.mouseLock,
      // Stats panel data
      stats: {
        fireInterval: Math.round(p.fireRate),
        bulletDmg: Math.round(p.bulletDamage),
        critRate: Math.round(p.critRate * 100),
        critDmg: Math.round((p.critDamage || 2) * 100),
        armorPen: p.armorPenetration,
        shield: p.shield,
        shieldMax: p.shieldMax,
        moveSpeed: p.speed.toFixed(1),
        extraBullets: p.extraBullets,
        burstCount: p.burstCount || 1,
        laserLevel: p.laserLevel,
        missileLevel: p.missileLevel,
        vampirismLevel: p.vampirismLevel,
        elementalChance: Math.round((p.elementalChance || 0) * 100),
      },
      synergies: this.synergySystem.getDetailedList(),
      skillDetails: this.getSkillDetails(),
    })
    this.onBossHUD?.(
      this.boss.active && !this.boss.entering,
      Math.max(0, this.boss.hp / this.boss.maxHp),
      this.boss.defense
    )
  }

  getSkillDetails() {
    const details = []
    for (const [id, level] of Object.entries(this.skillSystem.activeSkills)) {
      const tree = SKILL_TREES[id]
      if (!tree) continue
      const enh = this.skillSystem.enhancements[id]
      const evo = this.skillSystem.evolutions[id]
      const ult = this.skillSystem.ultimates[id]
      let desc = tree.base.desc
      if (id === 'vampirism') {
        const next = Math.max(2, 12 - Math.floor(level * 10 / 28))
        desc = `每击杀${next}个敌人回复15HP`
      }
      details.push({
        name: tree.name, icon: tree.icon, level,
        desc,
        enhName: enh ? tree.enhancements.find(e => e.id === enh.id)?.name : null,
        enhCount: enh?.count || 0,
        evoName: evo ? tree.evolutions.find(e => e.id === evo)?.name : null,
        ultName: ult ? tree.ultimates.find(u => u.id === ult)?.name : null,
      })
    }
    return details
  }
}
