// ============================================================
// Tag-driven Synergy System — Refactored
// - allowedSynergies per skill (no free cross-linking)
// - Limits: max 3 offensive, 2 defensive, 1 ultimate
// - Caching: only recalculate when build changes
// - Event-driven triggers with cooldowns
// ============================================================

const SYNERGY_RULES = [
  // ── Normal (offensive) ──
  {
    id: 'diffusion',
    name: '扩散增殖',
    desc: '子弹数量+30%',
    requires: ['projectile', 'spread'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.extraBullets = Math.floor(p.extraBullets * 1.3) },
    tags: ['projectile', 'spread'],
  },
  {
    id: 'crit_pierce',
    name: '暴击穿透',
    desc: '暴击子弹贯穿敌人',
    requires: ['projectile', 'critical'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.critPierce = true },
    tags: ['projectile', 'critical'],
    onCrit: (p, enemy, game) => {
      // Handled in bullet collision (pierce flag)
    },
  },
  {
    id: 'supernova',
    name: '超新星',
    desc: '激光命中触发小爆炸',
    requires: ['explosion', 'beam'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.laserExplode = true },
    tags: ['explosion', 'beam'],
    onBulletHit: (p, enemy, game) => {
      // Handled in laser damage
    },
  },
  {
    id: 'smart_bomb',
    name: '智能轰炸',
    desc: '导弹命中后二次锁定最近敌人',
    requires: ['tracking', 'explosion'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.missileRelock = true },
    tags: ['tracking', 'explosion'],
  },
  {
    id: 'sonic_barrage',
    name: '音速弹幕',
    desc: '移速越快子弹数量越多(每点速度+0.5%子弹)',
    requires: ['movement', 'projectile'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.sonicBarrage = true },
    tags: ['movement', 'projectile'],
  },
  {
    id: 'hunt_instinct',
    name: '猎杀本能',
    desc: '移动时暴击率提升(每移动1秒+2%暴击, 最高+20%)',
    requires: ['movement', 'critical'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.huntInstinct = true },
    tags: ['movement', 'critical'],
  },
  {
    id: 'blast_storm',
    name: '爆裂风暴',
    desc: '散射子弹命中时有20%概率爆炸',
    requires: ['spread', 'explosion'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.spreadExplode = true },
    tags: ['spread', 'explosion'],
    onBulletHit: (p, enemy, game) => {
      if (Math.random() < 0.2) {
        game.particles.explosion(enemy.x, enemy.y, 'small')
        game.enemies.pool.forEach((e) => {
          if (!e.active || e === enemy) return
          const dist = Math.hypot(e.x - enemy.x, e.y - enemy.y)
          if (dist < 80) {
            e.hp -= p.bulletDamage * 0.5
            if (e.hp <= 0) game.killEnemy(e)
          }
        })
      }
    },
  },
  {
    id: 'homing_barrage',
    name: '追猎弹幕',
    desc: '扇形子弹获得轻微追踪能力',
    requires: ['spread', 'tracking'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.spreadHoming = true },
    tags: ['spread', 'tracking'],
  },
  {
    id: 'blood_storm',
    name: '鲜血风暴',
    desc: '散射命中提升吸血效率(散射命中时额外+0.5%吸血率)',
    requires: ['spread', 'leech'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.bloodStorm = true },
    tags: ['spread', 'leech'],
    onBulletHit: (p, enemy, game) => {
      // Temporary vampirism boost on spread hit
      p._bloodStormTimer = 3000
    },
  },
  {
    id: 'precision_hunt',
    name: '精准猎杀',
    desc: '导弹暴击率翻倍',
    requires: ['tracking', 'critical'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.missileCritDouble = true },
    tags: ['tracking', 'critical'],
  },
  {
    id: 'blood_bomb',
    name: '血肉轰炸',
    desc: '爆炸击杀回复5HP',
    requires: ['explosion', 'leech'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.explosionLeech = true },
    tags: ['explosion', 'leech'],
    onKill: (p, enemy, game) => {
      p.heal(5)
      game.particles.emit(p.x, p.y, 5, { color: '#4dff88', speed: 2, life: 400 })
    },
  },
  {
    id: 'rapid_leech',
    name: '狂暴吸取',
    desc: '攻速越快吸血效率越高(每10%攻速+1%吸血)',
    requires: ['rapid', 'leech'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.rapidLeech = true },
    tags: ['rapid', 'leech'],
  },
  {
    id: 'multi_track',
    name: '多重锁定',
    desc: '多重射击子弹获得轻微追踪',
    requires: ['multi_hit', 'tracking'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.multiTrack = true },
    tags: ['multi_hit', 'tracking'],
  },
  {
    id: 'ballistic_burst',
    name: '弹幕爆发',
    desc: '暴击时额外发射2颗子弹',
    requires: ['ballistic', 'critical'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.critBurst = true },
    tags: ['ballistic', 'critical'],
    onCrit: (p, enemy, game) => {
      const baseSpeed = -7
      for (let i = 0; i < 2; i++) {
        const angle = (Math.random() - 0.5) * 0.5
        const vx = Math.sin(angle) * baseSpeed
        const vy = baseSpeed * Math.cos(angle)
        game.bullets.fire(p.x, p.y, vx, vy, p.bulletDamage * 0.6, 0, { isCrit: false })
      }
    },
  },
  {
    id: 'speed_crit',
    name: '极速暴击',
    desc: '移动速度每超过基础1点, 暴击伤害+5%',
    requires: ['speed', 'critical'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.speedCrit = true },
    tags: ['speed', 'critical'],
  },
  {
    id: 'blood_rage',
    name: '鲜血狂怒',
    desc: '连续暴击提升吸血率(每次+0.3%, 最高5层)',
    requires: ['critical', 'leech'],
    category: 'offensive',
    priority: 'normal',
    apply: (p) => { p.bloodRage = true },
    tags: ['critical', 'leech'],
    onCrit: (p) => {
      p._bloodRageStacks = Math.min(5, (p._bloodRageStacks || 0) + 1)
    },
  },

  // ── Core (offensive, higher priority) ──
  {
    id: 'quantum_annihilation',
    name: '量子湮灭',
    desc: '激光暴击造成持续撕裂(每秒额外5%攻击力)',
    requires: ['beam', 'continuous', 'critical'],
    category: 'offensive',
    priority: 'core',
    apply: (p) => { p.laserCritTear = true },
    tags: ['beam', 'continuous', 'critical'],
  },
  {
    id: 'laser_guide',
    name: '激光制导',
    desc: '导弹命中后触发小型激光(30%攻击力)',
    requires: ['tracking', 'beam'],
    category: 'offensive',
    priority: 'core',
    apply: (p) => { p.missileLaser = true },
    tags: ['tracking', 'beam'],
  },

  // ── Defensive ──
  {
    id: 'blood_barrier',
    name: '血能屏障',
    desc: '溢出回血转为护盾(每溢出30HP获得1层)',
    requires: ['leech', 'shield'],
    category: 'defensive',
    priority: 'normal',
    apply: (p) => { p.bloodBarrier = true },
    tags: ['leech', 'shield'],
  },
  {
    id: 'reactive_armor',
    name: '反应装甲',
    desc: '护盾破裂触发爆炸(200%攻击力)',
    requires: ['shield', 'explosion'],
    category: 'defensive',
    priority: 'normal',
    apply: (p) => { p.shieldExplode = true },
    tags: ['shield', 'explosion'],
    onShieldBreak: (p, game) => {
      const dmg = p.bulletDamage * 2
      game.particles.explosion(p.x, p.y, 'medium')
      game.enemies.pool.forEach((e) => {
        if (!e.active) return
        const dist = Math.hypot(e.x - p.x, e.y - p.y)
        if (dist < 120) {
          e.hp -= dmg
          if (e.hp <= 0) game.killEnemy(e)
        }
      })
    },
  },
  {
    id: 'refract_shield',
    name: '折射屏障',
    desc: '激光碰到护盾边缘时反射',
    requires: ['shield', 'beam'],
    category: 'defensive',
    priority: 'normal',
    apply: (p) => { p.laserReflect = true },
    tags: ['shield', 'beam'],
  },
  {
    id: 'energy_regen',
    name: '能量循环',
    desc: '激光持续命中回复护盾(每秒0.5层)',
    requires: ['beam', 'shield'],
    category: 'defensive',
    priority: 'normal',
    apply: (p) => { p.laserShieldRegen = true },
    tags: ['beam', 'shield'],
  },
  {
    id: 'leech_speed',
    name: '嗜血冲锋',
    desc: '回血后移速+20%持续3秒',
    requires: ['leech', 'movement'],
    category: 'defensive',
    priority: 'normal',
    apply: (p) => { p.leechSpeed = true },
    tags: ['leech', 'movement'],
  },
  {
    id: 'shield_speed',
    name: '护盾冲锋',
    desc: '护盾满层时移速+15%',
    requires: ['shield', 'movement'],
    category: 'defensive',
    priority: 'normal',
    apply: (p) => { p.shieldSpeed = true },
    tags: ['shield', 'movement'],
  },

  // ── Ultimate ──
  {
    id: 'doomsday_storm',
    name: '末日风暴',
    desc: '高速移动时自动生成追踪爆炸弹幕',
    requires: ['movement', 'spread', 'tracking', 'explosion'],
    category: 'ultimate',
    priority: 'ultimate',
    apply: (p) => { p.doomsdayStorm = true },
    tags: ['movement', 'spread', 'tracking', 'explosion'],
  },
  {
    id: 'gamma_collapse',
    name: '伽马坍缩',
    desc: '激光暴击形成连锁核爆(范围80px)',
    requires: ['beam', 'critical', 'explosion'],
    category: 'ultimate',
    priority: 'ultimate',
    apply: (p) => { p.gammaCollapse = true },
    tags: ['beam', 'critical', 'explosion'],
  },
]

// Synergy limits
const SYNERGY_LIMITS = {
  offensive: 3,
  defensive: 2,
  ultimate: 1,
}

// Event cooldown (ms) — prevent spam
const EVENT_COOLDOWN = 300

// ============================================================

export { SYNERGY_RULES }

export class SynergySystem {
  constructor() {
    this.activeSynergies = []
    this._cache = null
    this._cachedBuildKey = ''
    this._eventCooldowns = {}
    this._bloodRageStacks = 0
  }

  reset() {
    this.activeSynergies = []
    this._cache = null
    this._cachedBuildKey = ''
    this._eventCooldowns = {}
    this._bloodRageStacks = 0
  }

  // Generate a build fingerprint for cache invalidation
  _buildKey(playerTags, allowedSynergies) {
    const tagStr = [...playerTags].sort().join(',')
    const synStr = [...allowedSynergies].sort().join(',')
    return `${tagStr}|${synStr}`
  }

  // Check all rules against player tags and return active synergies
  update(playerTags, allowedSynergies) {
    const buildKey = this._buildKey(playerTags, allowedSynergies)
    if (this._cachedBuildKey === buildKey && this._cache) {
      this.activeSynergies = this._cache
      return this.activeSynergies
    }

    // Find all eligible synergies
    const eligible = []
    for (const rule of SYNERGY_RULES) {
      // Must be in allowedSynergies
      if (!allowedSynergies.has(rule.id)) continue
      // Must have all required tags
      const match = rule.requires.every(tag => playerTags.has(tag))
      if (match) eligible.push(rule)
    }

    // Apply limits by category, preferring higher priority
    const selected = []
    const counts = { offensive: 0, defensive: 0, ultimate: 0 }

    // Sort: ultimate > core > normal
    const priorityOrder = { ultimate: 3, core: 2, normal: 1 }
    eligible.sort((a, b) => (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0))

    for (const syn of eligible) {
      const cat = syn.category
      const limit = SYNERGY_LIMITS[cat] || 3
      if (counts[cat] < limit) {
        selected.push(syn)
        counts[cat]++
      }
    }

    this.activeSynergies = selected
    this._cache = selected
    this._cachedBuildKey = buildKey
    return this.activeSynergies
  }

  // Event-driven synergy triggers with cooldown
  triggerEvent(eventType, player, enemy, game) {
    const now = performance.now()
    for (const syn of this.activeSynergies) {
      const handler = syn[eventType]
      if (!handler) continue

      // Cooldown check
      const key = `${syn.id}_${eventType}`
      if (this._eventCooldowns[key] && now - this._eventCooldowns[key] < EVENT_COOLDOWN) continue
      this._eventCooldowns[key] = now

      handler(player, enemy, game)
    }
  }

  // Get text for HUD display
  getActiveText() {
    if (this.activeSynergies.length === 0) return ''
    return this.activeSynergies.map(s => s.name).join(' | ')
  }

  // Get detailed list for stats panel
  getDetailedList() {
    return this.activeSynergies.map(s => ({
      id: s.id,
      name: s.name,
      desc: s.desc,
      tags: s.requires,
    }))
  }
}
