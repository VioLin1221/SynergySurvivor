export class Player {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.w = 36
    this.h = 40
    this.speed = 5
    this.hp = 100
    this.maxHp = 100
    this.exp = 0
    this.expMax = 100
    this.level = 1
    this.score = 0

    // Combat
    this.fireRate = 180 // ms between shots
    this.lastFire = 0
    this.extraBullets = 0
    this.bulletDamage = 12
    this.critRate = 0.08
    this.critDamage = 2
    this.armorPenetration = 0

    // Burst / combo
    this.burstCount = 1
    this.comboEnabled = false
    this.comboBonus = 0
    this.commoMult = 0

    // Elemental
    this.elementalChance = 0
    this.elementalPower = 1

    // Bullet modifiers
    this.bulletRadius = 3
    this.bulletSpeed = 1
    this.bulletRange = 1
    this.spreadAngle = 1
    this.pierceMode = false
    this.ringMode = false

    // Skills
    this.hasLaser = false
    this.laserLevel = 0
    this.laserTimer = 0
    this.laserDmgMult = 1
    this.laserFreq = 1
    this.laserWidth = 1
    this.laserRange = 1
    this.laserPermanent = false
    this.laserRefract = false
    this.laserRing = false
    this.laserZone = false
    this.laserPrism = false
    this.laserBlackhole = false

    this.spreadLevel = 0
    this.spreadKnockback = false
    this.spreadSlow = 0
    this.tornadoBullets = false
    this.waveBullets = false
    this.spread360 = false
    this.stormCore = false
    this.spaceTear = false

    this.hasMissile = false
    this.missileLevel = 0
    this.missileTimer = 0
    this.missileSpeed = 1
    this.missileTurn = 1
    this.missileCount = 2
    this.missileBlastRadius = 1
    this.missileBlastDmg = 1
    this.missileBurn = false
    this.missileCluster = false
    this.missileNuke = false
    this.missileDmgMult = 1
    this.orbitalStrike = false
    this.doomsdayMissile = false
    this.smartNetwork = false

    this.shield = 0
    this.shieldMax = 0
    this.shieldRecharge = 0
    this.shieldFortify = 0
    this.shieldRecovery = 0
    this.shieldShockwave = false
    this.shieldBarrier = 0
    this.shieldThorns = false
    this.shieldPhase = false
    this.shieldEMP = false
    this.shieldDomain = false
    this.shieldMirror = false
    this.shieldImmortal = false

    // Vampirism
    this.hasVampirism = false
    this.vampirismLevel = 0
    this.vampirismThreshold = 0
    this.vampirismHealMult = 1
    this.killCount = 0
    this.bloodPower = false
    this.crimsonHarvest = false
    this.bloodSacrifice = false
    this.bloodExplode = false
    this.undying = false
    this.bloodSea = false
    this.eternalFeast = false

    // Crit upgrades
    this.critArmorBreak = 0
    this.headshotChance = 0
    this.chainCrit = false
    this.critHeal = 0
    this.critStorm = false
    this.deathMark = false

    // Speed engine
    this.speedEngine = false
    this.moveStacks = 0
    this.velocityDmg = 0
    this.goldenMove = false
    this.goldenThreshold = 5000
    this.goldenDuration = 1000
    this.phantomTrail = false
    this.afterImage = false
    this.supersonic = false
    this.lightSpeed = false
    this.phantomArmy = false
    this.spaceWarp = false

    // Firerate upgrades
    this.frenzyMode = false
    this.timeWarp = false
    this.quantumCollapse = false
    this.infiniteFireRate = false
    this.timeDomain = false
    this.quantumCopy = false

    // Multishot upgrades
    this.hellBarrage = false
    this.autoTurret = false
    this.energyWave = false

    // Synergy flags
    this.critPierce = false
    this.laserExplode = false
    this.laserCritTear = false
    this.missileRelock = false
    this.bloodBarrier = false
    this.sonicBarrage = false
    this.huntInstinct = false
    this.spreadExplode = false
    this.spreadHoming = false
    this.bloodStorm = false
    this.missileCritDouble = false
    this.missileLaser = false
    this.explosionLeech = false
    this.bloodRage = false
    this.shieldExplode = false
    this.laserReflect = false
    this.doomsdayStorm = false
    this.gammaCollapse = false
    this.rapidLeech = false
    this.laserShieldRegen = false
    this.multiTrack = false
    this.critBurst = false
    this.speedCrit = false
    this.leechSpeed = false
    this.shieldSpeed = false

    // Internal state
    this._velocityDmgStacks = 0
    this._moveTime = 0
    this._stopTime = 0
    this._frenzyActive = false
    this._chainCritBuff = false
    this._chainCritUsed = false
    this._shockwaveTriggered = false
    this._synergyShieldBreak = false
    this._shieldThornsTriggered = 0
    this._phaseActive = false
    this._immortalUsed = false
    this._immortalBuff = false
    this._empTimer = 0
    this._domainTimer = 0

    // Mouse lock (G key toggle)
    this.mouseLock = false

    // Invincibility frames
    this.invincible = 0
  }

  reset(x, y) {
    this.x = x
    this.y = y
    this.speed = 5
    this.hp = 100
    this.maxHp = 100
    this.exp = 0
    this.expMax = 100
    this.level = 1
    this.score = 0
    this.fireRate = 180
    this.lastFire = 0
    this.extraBullets = 0
    this.bulletDamage = 12
    this.critRate = 0.08
    this.critDamage = 2
    this.armorPenetration = 0
    this.burstCount = 1
    this.comboEnabled = false
    this.comboBonus = 0
    this.commoMult = 0
    this.elementalChance = 0
    this.elementalPower = 1
    this.bulletRadius = 3
    this.bulletSpeed = 1
    this.bulletRange = 1
    this.spreadAngle = 1
    this.pierceMode = false
    this.ringMode = false
    this.hasLaser = false
    this.laserLevel = 0
    this.laserTimer = 0
    this.laserDmgMult = 1
    this.laserFreq = 1
    this.laserWidth = 1
    this.laserRange = 1
    this.laserPermanent = false
    this.laserRefract = false
    this.laserRing = false
    this.laserZone = false
    this.laserPrism = false
    this.laserBlackhole = false
    this.spreadLevel = 0
    this.spreadKnockback = false
    this.spreadSlow = 0
    this.tornadoBullets = false
    this.waveBullets = false
    this.spread360 = false
    this.stormCore = false
    this.spaceTear = false
    this.hasMissile = false
    this.missileLevel = 0
    this.missileTimer = 0
    this.missileSpeed = 1
    this.missileTurn = 1
    this.missileCount = 2
    this.missileBlastRadius = 1
    this.missileBlastDmg = 1
    this.missileBurn = false
    this.missileCluster = false
    this.missileNuke = false
    this.missileDmgMult = 1
    this.orbitalStrike = false
    this.doomsdayMissile = false
    this.smartNetwork = false
    this.shield = 0
    this.shieldMax = 0
    this.shieldRecharge = 0
    this.shieldFortify = 0
    this.shieldRecovery = 0
    this.shieldShockwave = false
    this.shieldBarrier = 0
    this.shieldThorns = false
    this.shieldPhase = false
    this.shieldEMP = false
    this.shieldDomain = false
    this.shieldMirror = false
    this.shieldImmortal = false
    this.hasVampirism = false
    this.vampirismLevel = 0
    this.vampirismThreshold = 0
    this.vampirismHealMult = 1
    this.killCount = 0
    this.bloodPower = false
    this.crimsonHarvest = false
    this.bloodSacrifice = false
    this.bloodExplode = false
    this.undying = false
    this.bloodSea = false
    this.eternalFeast = false
    this.critArmorBreak = 0
    this.headshotChance = 0
    this.chainCrit = false
    this.critHeal = 0
    this.critStorm = false
    this.deathMark = false
    this.speedEngine = false
    this.moveStacks = 0
    this.velocityDmg = 0
    this.goldenMove = false
    this.goldenThreshold = 5000
    this.goldenDuration = 1000
    this.phantomTrail = false
    this.afterImage = false
    this.supersonic = false
    this.lightSpeed = false
    this.phantomArmy = false
    this.spaceWarp = false
    this.frenzyMode = false
    this.timeWarp = false
    this.quantumCollapse = false
    this.infiniteFireRate = false
    this.timeDomain = false
    this.quantumCopy = false
    this.hellBarrage = false
    this.autoTurret = false
    this.energyWave = false
    this.critPierce = false
    this.laserExplode = false
    this.laserCritTear = false
    this.missileRelock = false
    this.bloodBarrier = false
    this.sonicBarrage = false
    this.huntInstinct = false
    this.spreadExplode = false
    this.spreadHoming = false
    this.bloodStorm = false
    this.missileCritDouble = false
    this.missileLaser = false
    this.explosionLeech = false
    this.bloodRage = false
    this.shieldExplode = false
    this.laserReflect = false
    this.doomsdayStorm = false
    this.gammaCollapse = false
    this.rapidLeech = false
    this.laserShieldRegen = false
    this.multiTrack = false
    this.critBurst = false
    this.speedCrit = false
    this.leechSpeed = false
    this.shieldSpeed = false
    this._velocityDmgStacks = 0
    this._moveTime = 0
    this._stopTime = 0
    this._frenzyActive = false
    this._chainCritBuff = false
    this._chainCritUsed = false
    this._shockwaveTriggered = false
    this._synergyShieldBreak = false
    this._shieldThornsTriggered = 0
    this._phaseActive = false
    this._immortalUsed = false
    this._immortalBuff = false
    this._empTimer = 0
    this._domainTimer = 0
    this.mouseLock = false
    this.invincible = 0
  }

  update(dt, input, canvasW, canvasH) {
    // G key toggle for mouse lock
    if (input.isDown('g') && !input._gKeyLock) {
      input._gKeyLock = true
      this.mouseLock = !this.mouseLock
    } else if (!input.isDown('g')) {
      input._gKeyLock = false
    }

    // Movement from keyboard
    const dir = input.getDirection()
    let mx = dir.dx * this.speed
    let my = dir.dy * this.speed

    // Mouse/touch movement or mouse lock
    if (this.mouseLock || input.mouse.active) {
      const dx = input.mouse.x - this.x
      const dy = input.mouse.y - this.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist > 5) {
        mx = (dx / dist) * this.speed * 1.5
        my = (dy / dist) * this.speed * 1.5
      }
    }

    this.x += mx
    this.y += my

    // Clamp to canvas
    const pad = 10
    this.x = Math.max(pad + this.w / 2, Math.min(canvasW - pad - this.w / 2, this.x))
    this.y = Math.max(pad + this.h / 2, Math.min(canvasH - pad - this.h / 2, this.y))

    // Invincibility timer
    if (this.invincible > 0) this.invincible -= dt

    // Shield recharge
    if (this.shieldMax > 0 && this.shield < this.shieldMax) {
      this.shieldRecharge += dt
      if (this.shieldRecharge >= 5000) {
        this.shield = this.shieldMax
        this.shieldRecharge = 0
      }
    }

    // Laser timer
    if (this.hasLaser) {
      this.laserTimer += dt
    }

    // Missile timer
    if (this.hasMissile) {
      this.missileTimer += dt
    }
  }

  addExp(amount) {
    this.exp += amount
    let leveledUp = false
    while (this.exp >= this.expMax) {
      this.exp -= this.expMax
      this.level++
      // Linear scaling: 100 + level*15 per level (reaches ~162 levels in 30min)
      this.expMax = 100 + this.level * 15
      leveledUp = true
    }
    return leveledUp
  }

  takeDamage(amount) {
    if (this.invincible > 0) return false

    // Shield fortify: each layer reduces damage by 3% (max 60%)
    if (this.shieldFortify) {
      const reduction = Math.min(0.6, this.shield * 0.03)
      amount = Math.floor(amount * (1 - reduction))
    }

    // Shield barrier: bullet damage reduction
    if (this.shieldBarrier) {
      const reduction = Math.min(0.4, this.shieldBarrier * 0.08)
      amount = Math.floor(amount * (1 - reduction))
    }

    if (this.shield > 0) {
      this.shield--
      this.invincible = 500

      // Shield thorns: reflect damage
      if (this.shieldThorns) {
        this._shieldThornsTriggered = amount * 2.5
      }

      // Shield shockwave on break
      if (this.shield === 0 && this.shieldShockwave) {
        this._shockwaveTriggered = true
      }

      // Synergy shield break event
      if (this.shield === 0) {
        this._synergyShieldBreak = true
      }

      // Shield phase on break
      if (this.shield === 0 && this.shieldPhase) {
        this.invincible = 2000
        this.speed *= 1.4
        this._phaseActive = true
        setTimeout(() => {
          this.speed /= 1.4
          this._phaseActive = false
        }, 2000)
      }

      return false
    }

    // Shield immortal: revive on death
    if (this.hp - amount <= 0 && this.shieldImmortal && !this._immortalUsed) {
      this._immortalUsed = true
      this.hp = Math.floor(this.maxHp * 0.7)
      this.invincible = 5000
      this._immortalBuff = true
      // Buffs: +50% attack speed, +30% crit, +40% move speed for 15s
      this.fireRate *= 0.5
      this.critRate += 0.3
      this.speed *= 1.4
      setTimeout(() => {
        this.fireRate *= 2
        this.critRate -= 0.3
        this.speed /= 1.4
        this._immortalBuff = false
      }, 15000)
      return false
    }

    this.hp -= amount
    this.invincible = 500
    return this.hp <= 0
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount)
  }

  canFire(now) {
    return now - this.lastFire >= this.fireRate
  }

  getHitbox() {
    // Smaller hitbox than visual
    return {
      x: this.x - this.w * 0.3,
      y: this.y - this.h * 0.3,
      r: this.w * 0.3
    }
  }
}
