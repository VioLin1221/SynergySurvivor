// ============================================================
// Skill Trees with Tags — Enhancement (every 5 lv), Evolution (lv15), Ultimate (lv30)
// ============================================================

const SKILL_TREES = {
  // ────────────── 🔫 多重射击 ──────────────
  multishot: {
    name: '多重射击', icon: '🔫', maxLevel: 30,
    tags: ['projectile', 'multi_hit', 'ballistic'],
    allowedSynergies: ['diffusion', 'crit_pierce', 'sonic_barrage', 'multi_track', 'ballistic_burst'],
    base: {
      desc: '每次射击额外+1颗子弹',
      apply: (p) => { p.extraBullets += 1 },
    },
    enhancements: [
      { id: 'dense', name: '密集火力', desc: '连发次数+1, 单发伤害+20%',
        apply: (p) => { p.burstCount = (p.burstCount || 1) + 1; p.bulletDamage *= 1.2 } },
      { id: 'elemental', name: '属性子弹', desc: '1%概率变为属性弹, 效果强度+10%',
        apply: (p) => { p.elementalChance = (p.elementalChance || 0) + 0.01; p.elementalPower = (p.elementalPower || 1) + 0.1 } },
      { id: 'suppress', name: '压制射击', desc: '射速+35%, 子弹体积-10%',
        apply: (p) => { p.fireRate *= 0.65; p.bulletRadius = (p.bulletRadius || 3) * 0.9 } },
    ],
    evolutions: [
      { id: 'gatling', name: '加特林模式', desc: '攻速x3, 伤害-30%, 扩散-50%',
        apply: (p) => { p.fireRate /= 3; p.bulletDamage *= 0.7 } },
      { id: 'pierce', name: '穿甲模式', desc: '子弹无限穿透',
        apply: (p) => { p.pierceMode = true } },
      { id: 'ring', name: '环形弹幕', desc: '每次射击向360度发射',
        apply: (p) => { p.ringMode = true } },
    ],
    ultimates: [
      { id: 'hellbarrage', name: '地狱弹幕', desc: '自动形成螺旋弹幕',
        apply: (p) => { p.hellBarrage = true } },
      { id: 'turret', name: '自动炮台', desc: '每5秒生成炮台, 持续2秒, 自动追踪',
        apply: (p) => { p.autoTurret = true } },
      { id: 'annihilate', name: '湮灭模式', desc: '子弹变为能量波, 命中贯穿路径',
        apply: (p) => { p.energyWave = true } },
    ],
  },

  // ────────────── ⚡ 急速射击 ──────────────
  firerate: {
    name: '急速射击', icon: '⚡', maxLevel: 30,
    tags: ['projectile', 'rapid', 'ballistic'],
    allowedSynergies: ['diffusion', 'sonic_barrage', 'rapid_leech', 'ballistic_burst'],
    base: {
      desc: '每级攻速+15%',
      apply: (p) => { p.fireRate *= 0.85 },
    },
    enhancements: [
      { id: 'overclock', name: '超频装置', desc: '攻速额外+25%',
        apply: (p) => { p.fireRate *= 0.75 } },
      { id: 'stabilize', name: '火力稳定', desc: '散射-20%, 暴击率+5%',
        apply: (p) => { p.spreadAngle = (p.spreadAngle || 1) * 0.8; p.critRate += 0.05 } },
      { id: 'combo', name: '连射系统', desc: '连续命中同一目标伤害递增',
        apply: (p) => { p.comboEnabled = true; p.comboBonus = (p.comboBonus || 0) + 0.02; p.commoMult = (p.commoMult || 0) + 0.01 } },
    ],
    evolutions: [
      { id: 'timewarp', name: '时间扭曲', desc: '敌人数量/移速/弹速-30%',
        apply: (p) => { p.timeWarp = true } },
      { id: 'frenzy', name: '狂热模式', desc: 'HP<35%时攻速翻倍, 暴击+40%',
        apply: (p) => { p.frenzyMode = true } },
      { id: 'quantum', name: '量子坍缩', desc: '5%概率全屏敌人maxHP-30%',
        apply: (p) => { p.quantumCollapse = true } },
    ],
    ultimates: [
      { id: 'infinite', name: '无限火力', desc: '移除攻速上限',
        apply: (p) => { p.infiniteFireRate = true } },
      { id: 'timedomain', name: '时间领域', desc: '周围敌人持续减速70%',
        apply: (p) => { p.timeDomain = true } },
      { id: 'quantumcopy', name: '量子残影', desc: '每次攻击额外复制一次虚影攻击',
        apply: (p) => { p.quantumCopy = true } },
    ],
  },

  // ────────────── 🌊 扇形射击 (完整版) ──────────────
  spread: {
    name: '扇形射击', icon: '🌊', maxLevel: 30,
    tags: ['spread', 'aoe', 'projectile'],
    allowedSynergies: ['diffusion', 'sonic_barrage', 'blast_storm', 'homing_barrage', 'blood_storm', 'doomsday_storm'],
    base: {
      desc: '每级+1子弹, 散射角0.18rad',
      apply: (p) => { p.spreadLevel += 1 },
    },
    enhancements: [
      { id: 'wide', name: '广域覆盖', desc: '散射角+25%, 飞行距离+15%, 命中范围+10%',
        apply: (p) => { p.spreadAngle = (p.spreadAngle || 1) * 1.25; p.bulletRange = (p.bulletRange || 1) * 1.15; p.bulletRadius = (p.bulletRadius || 3) * 1.1 } },
      { id: 'precise', name: '精准扇面', desc: '散射角-15%, 中心伤害+20%, 子弹速度+10%',
        apply: (p) => { p.spreadAngle = (p.spreadAngle || 1) * 0.85; p.bulletDamage *= 1.2; p.bulletSpeed = (p.bulletSpeed || 1) * 1.1 } },
      { id: 'shock', name: '震荡压制', desc: '子弹附带击退, 命中减速10%持续1秒',
        apply: (p) => { p.spreadKnockback = true; p.spreadSlow = (p.spreadSlow || 0) + 0.1 } },
    ],
    evolutions: [
      { id: 'tornado', name: '龙卷弹幕', desc: '子弹旋转飞行, 命中后分裂2颗小弹',
        apply: (p) => { p.tornadoBullets = true } },
      { id: 'wave', name: '波浪射击', desc: '子弹曲线飞行',
        apply: (p) => { p.waveBullets = true } },
      { id: 'shotgun', name: '霰弹风暴', desc: '子弹数量翻倍, 单发伤害-15%, 散射角+30%',
        apply: (p) => { p.extraBullets += p.spreadLevel; p.bulletDamage *= 0.85; p.spreadAngle = (p.spreadAngle || 1) * 1.3 } },
    ],
    ultimates: [
      { id: 'fullcover', name: '全屏覆盖', desc: '360度发射',
        apply: (p) => { p.spread360 = true } },
      { id: 'stormcore', name: '风暴核心', desc: '子弹围绕玩家旋转, 持续命中叠加1%增伤(最高20层)',
        apply: (p) => { p.stormCore = true } },
      { id: 'tear', name: '空间撕裂', desc: '子弹留下裂隙, 裂隙持续造成帧伤',
        apply: (p) => { p.spaceTear = true } },
    ],
  },

  // ────────────── 🔆 激光光束 ──────────────
  laser: {
    name: '激光光束', icon: '🔆', maxLevel: 30,
    tags: ['beam', 'energy', 'continuous'],
    allowedSynergies: ['supernova', 'quantum_annihilation', 'refract_shield', 'gamma_collapse', 'energy_regen', 'laser_guide'],
    base: {
      desc: '发射穿透激光, 每帧0.12x攻击力',
      apply: (p) => { p.hasLaser = true; p.laserLevel += 1 },
    },
    enhancements: [
      { id: 'focus', name: '聚焦激光', desc: '激光伤害+25%, 频率+15%, 宽度-10%',
        apply: (p) => { p.laserDmgMult = (p.laserDmgMult || 1) * 1.25; p.laserFreq = (p.laserFreq || 1) * 1.15; p.laserWidth = (p.laserWidth || 1) * 0.9 } },
      { id: 'diffuse', name: '扩散激光', desc: '激光宽度+25%, 范围+15%',
        apply: (p) => { p.laserWidth = (p.laserWidth || 1) * 1.25; p.laserRange = (p.laserRange || 1) * 1.15 } },
      { id: 'pulse', name: '高频脉冲', desc: '激光开启频率+20%',
        apply: (p) => { p.laserFreq = (p.laserFreq || 1) * 1.2 } },
    ],
    evolutions: [
      { id: 'deathray', name: '死亡射线', desc: '激光永久存在',
        apply: (p) => { p.laserPermanent = true } },
      { id: 'refract', name: '折射激光', desc: '命中传导最近敌人, 最多8次分裂, 每次衰减15%',
        apply: (p) => { p.laserRefract = true } },
      { id: 'techx', name: '科技X', desc: '改为巨大环形激光向外扩散',
        apply: (p) => { p.laserRing = true } },
    ],
    ultimates: [
      { id: 'deathzone', name: '死亡领域', desc: '激光形成持续伤害区域',
        apply: (p) => { p.laserZone = true } },
      { id: 'prismatic', name: '棱镜分裂', desc: '激光分裂为7道彩虹光束',
        apply: (p) => { p.laserPrism = true } },
      { id: 'blackhole', name: '黑洞激光', desc: '激光命中产生吸引力场',
        apply: (p) => { p.laserBlackhole = true } },
    ],
  },

  // ────────────── 🚀 追踪导弹 (完整版) ──────────────
  missile: {
    name: '追踪导弹', icon: '🚀', maxLevel: 30,
    tags: ['tracking', 'explosion', 'heavy'],
    allowedSynergies: ['smart_bomb', 'precision_hunt', 'laser_guide', 'blast_storm', 'homing_barrage', 'doomsday_storm'],
    base: {
      desc: '发射追踪导弹, 伤害=攻击力x2',
      apply: (p) => { p.hasMissile = true; p.missileLevel += 1 },
    },
    enhancements: [
      { id: 'blast', name: '爆炸增幅', desc: '爆炸范围+20%, 爆炸伤害+15%, 附带灼烧',
        apply: (p) => { p.missileBlastRadius = (p.missileBlastRadius || 1) * 1.2; p.missileBlastDmg = (p.missileBlastDmg || 1) * 1.15; p.missileBurn = true } },
      { id: 'thrust', name: '高速推进', desc: '导弹速度+20%, 转向速度+25%',
        apply: (p) => { p.missileSpeed = (p.missileSpeed || 1) * 1.2; p.missileTurn = (p.missileTurn || 1) * 1.25 } },
      { id: 'lockon', name: '多重锁定', desc: '导弹数量+1, 锁定目标+1',
        apply: (p) => { p.missileCount = (p.missileCount || 2) + 1 } },
    ],
    evolutions: [
      { id: 'cluster', name: '集束导弹', desc: '爆炸后分裂3枚小导弹',
        apply: (p) => { p.missileCluster = true } },
      { id: 'nuke', name: '核爆导弹', desc: '超大范围爆炸, 对Boss额外伤害',
        apply: (p) => { p.missileNuke = true } },
      { id: 'swarm', name: '蜂群导弹', desc: '导弹数量翻倍, 单发伤害降低30%',
        apply: (p) => { p.missileCount = (p.missileCount || 2) * 2; p.missileDmgMult = (p.missileDmgMult || 1) * 0.7 } },
    ],
    ultimates: [
      { id: 'orbital', name: '天基轰炸', desc: '周期性导弹雨从天而降',
        apply: (p) => { p.orbitalStrike = true } },
      { id: 'doomsday', name: '末日飞弹', desc: '超巨大导弹, 对Boss造成最大生命值伤害',
        apply: (p) => { p.doomsdayMissile = true } },
      { id: 'network', name: '智能战争网络', desc: '所有导弹共享锁定, 被标记敌人额外受伤15%',
        apply: (p) => { p.smartNetwork = true } },
    ],
  },

  // ────────────── 💥 暴击强化 ──────────────
  crit: {
    name: '暴击强化', icon: '💥', maxLevel: 30,
    tags: ['critical', 'burst'],
    allowedSynergies: ['crit_pierce', 'quantum_annihilation', 'precision_hunt', 'hunt_instinct', 'blood_rage', 'gamma_collapse', 'ballistic_burst', 'speed_crit'],
    base: {
      desc: '暴击率+3%, 暴击伤害200%',
      apply: (p) => { p.critRate += 0.03 },
    },
    enhancements: [
      { id: 'precise', name: '精准打击', desc: '暴击伤害+40%',
        apply: (p) => { p.critDamage = (p.critDamage || 2) + 0.4 } },
      { id: 'lucky', name: '幸运射击', desc: '暴击率+8%',
        apply: (p) => { p.critRate += 0.08 } },
      { id: 'armorbreak', name: '破甲攻击', desc: '暴击额外造成5%最大生命值伤害',
        apply: (p) => { p.critArmorBreak = (p.critArmorBreak || 0) + 0.05 } },
    ],
    evolutions: [
      { id: 'headshot', name: '致命一击', desc: '暴击有15%概率造成3倍伤害',
        apply: (p) => { p.headshotChance = 0.15 } },
      { id: 'chaincrit', name: '连锁暴击', desc: '暴击后下次攻击暴击率+30%',
        apply: (p) => { p.chainCrit = true } },
      { id: 'critheal', name: '暴击吸血', desc: '暴击时回复2%最大生命值',
        apply: (p) => { p.critHeal = 0.02 } },
    ],
    ultimates: [
      { id: 'deathmark', name: '死亡印记', desc: '被标记敌人受到暴击伤害+100%',
        apply: (p) => { p.deathMark = true } },
      { id: 'critstorm', name: '暴击风暴', desc: '暴击时产生范围爆炸',
        apply: (p) => { p.critStorm = true } },
      { id: 'guarantee', name: '必定暴击', desc: '暴击率永久+50%',
        apply: (p) => { p.critRate += 0.5 } },
    ],
  },

  // ────────────── 🔥 加速引擎 ──────────────
  speed: {
    name: '加速引擎', icon: '🔥', maxLevel: 30,
    tags: ['movement', 'speed'],
    allowedSynergies: ['sonic_barrage', 'hunt_instinct', 'doomsday_storm', 'speed_crit', 'leech_speed', 'shield_speed'],
    base: {
      desc: '持续移动获得增益',
      apply: (p) => { p.speedEngine = true; p.moveStacks = (p.moveStacks || 0) + 1 },
    },
    enhancements: [
      { id: 'velocity', name: '极速推进', desc: '每移动2秒+5%伤害, 停止0.5秒重置',
        apply: (p) => { p.velocityDmg = (p.velocityDmg || 0) + 0.05 } },
      { id: 'golden', name: '无敌金身', desc: '移动5秒获得1秒无敌',
        apply: (p) => { p.goldenMove = true; p.goldenThreshold = (p.goldenThreshold || 5000) - 500; p.goldenDuration = (p.goldenDuration || 1000) + 200 } },
      { id: 'phantom', name: '幻影推进', desc: '高速移动时生成残影造成伤害',
        apply: (p) => { p.phantomTrail = true } },
    ],
    evolutions: [
      { id: 'afterimage', name: '残影系统', desc: '移动路径持续造成伤害',
        apply: (p) => { p.afterImage = true } },
      { id: 'supersonic', name: '超音速', desc: '短时间极速爆发',
        apply: (p) => { p.supersonic = true } },
      { id: 'slide', name: '时空滑行', desc: '双击方向键滑行+无敌, CD2秒',
        apply: (p) => { p时空Slide = true } },
    ],
    ultimates: [
      { id: 'lightspeed', name: '光速引擎', desc: '所有加速效果x1.5',
        apply: (p) => { p.lightSpeed = true } },
      { id: 'army', name: '幻影军团', desc: '生成镜像分身',
        apply: (p) => { p.phantomArmy = true } },
      { id: 'warp', name: '空间跃迁', desc: '短距离瞬移, 穿透敌人',
        apply: (p) => { p.spaceWarp = true } },
    ],
  },

  // ────────────── 🛡️ 护盾 ──────────────
  shield: {
    name: '护盾', icon: '🛡️', maxLevel: 30,
    tags: ['shield', 'defense'],
    allowedSynergies: ['blood_barrier', 'reactive_armor', 'refract_shield', 'energy_regen', 'shield_speed'],
    base: {
      desc: '护盾层数+1, 受击抵挡一次伤害',
      apply: (p) => { p.shieldMax += 1; p.shield = p.shieldMax },
    },
    enhancements: [
      { id: 'fortify', name: '强化护甲', desc: '护盾容量+50%, 每层减伤3% (上限60%)',
        apply: (p) => { p.shieldFortify = (p.shieldFortify || 0) + 1; p.shieldMax = Math.floor(p.shieldMax * 1.5); p.shield = p.shieldMax } },
      { id: 'recovery', name: '快速恢复', desc: '恢复时间-0.6秒, 破裂时冲击波',
        apply: (p) => { p.shieldRecovery = (p.shieldRecovery || 0) + 1; p.shieldShockwave = true } },
      { id: 'barrier', name: '稳定屏障', desc: '弹幕减伤8% (上限40%)',
        apply: (p) => { p.shieldBarrier = (p.shieldBarrier || 0) + 1 } },
    ],
    evolutions: [
      { id: 'thorns', name: '荆棘护盾', desc: '护盾被攻击时反弹250%伤害, 无视防御',
        apply: (p) => { p.shieldThorns = true } },
      { id: 'phase', name: '相位护盾', desc: '护盾破裂时2秒相位(无敌+穿透+移速+40%)',
        apply: (p) => { p.shieldPhase = true } },
      { id: 'emp', name: '电磁护盾', desc: '每秒摧毁180px内敌方子弹, 转化为电弧攻击',
        apply: (p) => { p.shieldEMP = true } },
    ],
    ultimates: [
      { id: 'domain', name: '圣盾领域', desc: '300px领域减伤50%+每秒回血',
        apply: (p) => { p.shieldDomain = true } },
      { id: 'mirror', name: '镜像护盾', desc: '护盾存在时每次攻击额外复制',
        apply: (p) => { p.shieldMirror = true } },
      { id: 'immortal', name: '不朽核心', desc: '死亡时复活(70%HP+5秒无敌+15秒增益)',
        apply: (p) => { p.shieldImmortal = true } },
    ],
  },

  // ────────────── 🧛 吸血回复 (完整版) ──────────────
  vampirism: {
    name: '吸血回复', icon: '🧛', maxLevel: 30,
    tags: ['leech', 'sustain'],
    allowedSynergies: ['blood_barrier', 'blood_storm', 'blood_bomb', 'blood_rage', 'rapid_leech', 'leech_speed', 'doomsday_storm'],
    base: {
      desc: '每击杀12个敌人回复15HP',
      apply: (p) => {
        p.hasVampirism = true; p.vampirismLevel += 1
        p.vampirismThreshold = Math.max(2, 12 - Math.floor((p.vampirismLevel - 1) * 10 / 28))
      },
    },
    enhancements: [
      { id: 'potent', name: '强效恢复', desc: '回复量+25%',
        apply: (p) => { p.vampirismHealMult = (p.vampirismHealMult || 1) + 0.25 } },
      { id: 'thirst', name: '饥渴本能', desc: '击杀阈值-2',
        apply: (p) => { p.vampirismThreshold = Math.max(2, p.vampirismThreshold - 2) } },
      { id: 'bloodpower', name: '血液强化', desc: '回血后攻击力+8%暴击率+5%持续3秒',
        apply: (p) => { p.bloodPower = true } },
    ],
    evolutions: [
      { id: 'harvest', name: '猩红收割', desc: '回血时释放范围吸血波, 对周围敌人造成伤害并回血',
        apply: (p) => { p.crimsonHarvest = true } },
      { id: 'sacrifice', name: '鲜血献祭', desc: '消耗20%当前HP, 获得攻击力+50%持续5秒',
        apply: (p) => { p.bloodSacrifice = true } },
      { id: 'infect', name: '血爆感染', desc: '回血触发时对周围敌人造成爆炸伤害',
        apply: (p) => { p.bloodExplode = true } },
    ],
    ultimates: [
      { id: 'undying', name: '不死之身', desc: 'HP降至0时自动回复至30%, 每60秒触发一次',
        apply: (p) => { p.undying = true } },
      { id: 'bloodsea', name: '血海领域', desc: '周围200px内持续吸血, 每秒回复1%maxHP',
        apply: (p) => { p.bloodSea = true } },
      { id: 'feast', name: '永恒盛宴', desc: '每次吸血永久+0.5%攻击力(无上限)',
        apply: (p) => { p.eternalFeast = true } },
    ],
  },
}

// ============================================================
// SkillSystem class
// ============================================================

export { SKILL_TREES }

export class SkillSystem {
  constructor() {
    this.activeSkills = {}
    this.enhancements = {}
    this.evolutions = {}
    this.ultimates = {}
  }

  reset() {
    this.activeSkills = {}
    this.enhancements = {}
    this.evolutions = {}
    this.ultimates = {}
  }

  getSkillLevel(skillId) {
    return this.activeSkills[skillId] || 0
  }

  // Collect all tags from active skills
  getPlayerTags() {
    const tags = new Set()
    for (const [id, level] of Object.entries(this.activeSkills)) {
      if (level > 0 && SKILL_TREES[id]) {
        SKILL_TREES[id].tags.forEach(t => tags.add(t))
      }
    }
    return tags
  }

  // Collect all allowed synergies from active skills
  getAllowedSynergies() {
    const allowed = new Set()
    for (const [id, level] of Object.entries(this.activeSkills)) {
      if (level > 0 && SKILL_TREES[id] && SKILL_TREES[id].allowedSynergies) {
        SKILL_TREES[id].allowedSynergies.forEach(s => allowed.add(s))
      }
    }
    return allowed
  }

  hasTag(tag) {
    return this.getPlayerTags().has(tag)
  }

  getAvailableSkills() {
    return Object.entries(SKILL_TREES)
      .filter(([id]) => (this.activeSkills[id] || 0) < SKILL_TREES[id].maxLevel)
      .map(([id, tree]) => ({
        id, name: tree.name, icon: tree.icon,
        desc: this.getSkillDesc(id),
        level: this.activeSkills[id] || 0,
        maxLevel: tree.maxLevel,
        hasEnhancements: tree.enhancements.length > 0,
      }))
  }

  getSkillDesc(skillId) {
    const tree = SKILL_TREES[skillId]
    if (!tree) return ''
    const level = this.activeSkills[skillId] || 0
    let desc = tree.base.desc
    if (skillId === 'vampirism' && level > 0) {
      const next = Math.max(2, 12 - Math.floor(level * 10 / 28))
      desc = `每击杀${next}个敌人回复15HP`
    }
    const enh = this.enhancements[skillId]
    if (enh) {
      const enhData = tree.enhancements.find(e => e.id === enh.id)
      if (enhData) desc += ` [${enhData.name}x${enh.count}]`
    }
    const evo = this.evolutions[skillId]
    if (evo) {
      const evoData = tree.evolutions.find(e => e.id === evo)
      if (evoData) desc += ` →${evoData.name}`
    }
    const ult = this.ultimates[skillId]
    if (ult) {
      const ultData = tree.ultimates.find(u => u.id === ult)
      if (ultData) desc += ` ★${ultData.name}`
    }
    return desc
  }

  getRandomSkills(count = 3) {
    const available = this.getAvailableSkills()
    if (available.length === 0) return []
    return available.sort(() => Math.random() - 0.5).slice(0, Math.min(count, available.length))
  }

  getChoiceType(skillId) {
    const tree = SKILL_TREES[skillId]
    if (!tree) return null
    const level = this.activeSkills[skillId] || 0
    if (level >= 30 && tree.ultimates.length > 0 && !this.ultimates[skillId]) return 'ultimate'
    if (level >= 15 && tree.evolutions.length > 0 && !this.evolutions[skillId]) return 'evolution'
    if (level % 5 === 0 && tree.enhancements.length > 0) return 'enhancement'
    return null
  }

  getChoices(skillId, type) {
    const tree = SKILL_TREES[skillId]
    if (!tree) return []
    if (type === 'enhancement') return tree.enhancements
    if (type === 'evolution') return tree.evolutions
    if (type === 'ultimate') return tree.ultimates
    return []
  }

  applySkill(skillId, player) {
    const tree = SKILL_TREES[skillId]
    if (!tree) return
    const level = this.activeSkills[skillId] || 0
    if (level >= tree.maxLevel) return
    this.activeSkills[skillId] = level + 1
    tree.base.apply(player)
  }

  applyEnhancement(skillId, enhId, player) {
    const tree = SKILL_TREES[skillId]
    if (!tree) return
    const enh = tree.enhancements.find(e => e.id === enhId)
    if (!enh) return
    const current = this.enhancements[skillId]
    if (current && current.id === enhId) {
      current.count += 1
    } else {
      this.enhancements[skillId] = { id: enhId, count: current ? 1 : 1 }
    }
    enh.apply(player, this.enhancements[skillId].count)
  }

  applyEvolution(skillId, evoId, player) {
    const tree = SKILL_TREES[skillId]
    if (!tree) return
    const evo = tree.evolutions.find(e => e.id === evoId)
    if (!evo) return
    this.evolutions[skillId] = evoId
    evo.apply(player)
  }

  applyUltimate(skillId, ultId, player) {
    const tree = SKILL_TREES[skillId]
    if (!tree) return
    const ult = tree.ultimates.find(u => u.id === ultId)
    if (!ult) return
    this.ultimates[skillId] = ultId
    ult.apply(player)
  }

  getActiveSkillText(player) {
    const entries = Object.entries(this.activeSkills)
    if (entries.length === 0) return ''
    return entries.map(([id, lv]) => {
      const tree = SKILL_TREES[id]
      if (!tree) return ''
      let text = `${tree.name}Lv${lv}`
      if (id === 'vampirism' && player) text = `${tree.name}Lv${lv}(${player.killCount}/${player.vampirismThreshold})`
      const enh = this.enhancements[id]
      if (enh) {
        const enhData = tree.enhancements.find(e => e.id === enh.id)
        if (enhData) text += `[${enhData.name}${enh.count > 1 ? 'x' + enh.count : ''}]`
      }
      if (this.evolutions[id]) text += '★'
      if (this.ultimates[id]) text += '★★'
      return text
    }).filter(Boolean).join(' | ')
  }
}
