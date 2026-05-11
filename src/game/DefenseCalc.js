// Defense reduction formula: finalDamage = baseDamage * (100 / (100 + effectiveDefense))
export function calcDamage(baseDamage, enemyDefense, armorPen = 0) {
  const effectiveDef = Math.max(0, enemyDefense - armorPen)
  return baseDamage * (100 / (100 + effectiveDef))
}

// Percentage HP damage with boss attenuation
// Normal enemies: 100%, Boss: 15%
export function calcPercentDamage(target, percent, isBoss) {
  const multiplier = isBoss ? 0.15 : 1
  return target.maxHp * percent * multiplier
}
