// Elemental bullet types and status effects
export const ELEMENT_TYPES = {
  BURN: 'burn',
  FREEZE: 'freeze',
  PARALYZE: 'paralyze',
  CORRODE: 'corrode',
  HEAL: 'heal',
  EXPLODE: 'explode',
  VOID: 'void',
}

const ELEMENT_COLORS = {
  burn: '#ff4400',
  freeze: '#00ccff',
  paralyze: '#ffff00',
  corrode: '#88ff00',
  heal: '#44ff88',
  explode: '#ff8800',
  void: '#cc44ff',
}

const ELEMENT_ICONS = {
  burn: '🔥',
  freeze: '❄',
  paralyze: '⚡',
  corrode: '☠',
  heal: '💚',
  explode: '💥',
  void: '🌌',
}

// Roll for elemental bullet on hit
export function rollElemental(player) {
  const chance = player.elementalChance || 0
  if (Math.random() >= chance) return null

  const elements = Object.values(ELEMENT_TYPES)
  return elements[Math.floor(Math.random() * elements.length)]
}

// Apply elemental effect to enemy
export function applyElementalEffect(element, enemy, player, isBoss, particles, enemies, game) {
  const power = player.elementalPower || 1

  switch (element) {
    case ELEMENT_TYPES.BURN: {
      const percentPerSec = isBoss ? 0.003 : 0.015
      // Check if already burning, refresh
      const existing = enemy.statusEffects.find(s => s.type === 'burn')
      if (existing) {
        existing.timer = 5000
      } else {
        enemy.statusEffects.push({
          type: 'burn',
          timer: 5000,
          tickTimer: 0,
          percentPerSec: percentPerSec * power,
        })
      }
      break
    }

    case ELEMENT_TYPES.FREEZE: {
      const existing = enemy.statusEffects.find(s => s.type === 'freeze')
      if (existing) {
        existing.timer = 2000
      } else {
        enemy.statusEffects.push({
          type: 'freeze',
          timer: 2000,
        })
      }
      break
    }

    case ELEMENT_TYPES.PARALYZE: {
      enemy.statusEffects.push({
        type: 'paralyze',
        timer: 500 * power,
      })
      break
    }

    case ELEMENT_TYPES.CORRODE: {
      const existing = enemy.statusEffects.find(s => s.type === 'corrode')
      if (existing) {
        existing.timer = 6000
      } else {
        enemy.statusEffects.push({
          type: 'corrode',
          timer: 6000,
        })
      }
      break
    }

    case ELEMENT_TYPES.HEAL: {
      const healAmount = Math.floor(player.maxHp * 0.03 * power)
      player.heal(healAmount)
      if (particles) {
        particles.emit(player.x, player.y, 6, { color: '#44ff88', speed: 2, life: 400 })
      }
      break
    }

    case ELEMENT_TYPES.EXPLODE: {
      const radius = 80 * power
      const dmg = player.bulletDamage * 0.8
      if (particles) {
        particles.explosion(enemy.x, enemy.y, 'medium')
      }
      // Damage nearby enemies
      if (enemies) {
        enemies.pool.forEach((e) => {
          if (!e.active || e === enemy) return
          const dist = Math.hypot(e.x - enemy.x, e.y - enemy.y)
          if (dist < radius) {
            e.hp -= dmg
            if (e.hp <= 0 && game) game.killEnemy(e)
          }
        })
      }
      // Also damage the target
      enemy.hp -= dmg
      break
    }

    case ELEMENT_TYPES.VOID: {
      const percent = isBoss ? 0.02 : 0.08
      const voidDmg = enemy.maxHp * percent * power
      enemy.hp -= voidDmg
      break
    }
  }
}

// Get element color for rendering
export function getElementColor(element) {
  return ELEMENT_COLORS[element] || '#ffffff'
}

// Get element icon for UI
export function getElementIcon(element) {
  return ELEMENT_ICONS[element] || ''
}
