import './style.css'
import { Game } from './game/Game.js'

const canvas = document.getElementById('gameCanvas')
const ctx = canvas.getContext('2d')

function resize() {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}
resize()
window.addEventListener('resize', resize)

const game = new Game(canvas, ctx)

// UI elements
const mainMenu = document.getElementById('main-menu')
const howToPlay = document.getElementById('how-to-play')
const hud = document.getElementById('hud')
const bossHud = document.getElementById('boss-hud')
const skillPanel = document.getElementById('skill-panel')
const pausePanel = document.getElementById('pause-panel')
const gameoverPanel = document.getElementById('gameover-panel')
const settlePanel = document.getElementById('settle-panel')
const skillOptions = document.getElementById('skill-options')
const statsPanel = document.getElementById('stats-panel')

function hideAll() {
  mainMenu.classList.add('hidden')
  howToPlay.classList.add('hidden')
  hud.classList.add('hidden')
  bossHud.classList.add('hidden')
  skillPanel.classList.add('hidden')
  pausePanel.classList.add('hidden')
  gameoverPanel.classList.add('hidden')
  settlePanel.classList.add('hidden')
  statsPanel.classList.add('hidden')
}

// Stats panel toggle
let statsVisible = false
document.getElementById('btn-stats').addEventListener('click', () => {
  statsVisible = !statsVisible
  statsPanel.classList.toggle('hidden', !statsVisible)
})
document.getElementById('btn-close-stats').addEventListener('click', () => {
  statsVisible = false
  statsPanel.classList.add('hidden')
})

function showMenu() {
  hideAll()
  mainMenu.classList.remove('hidden')
  game.stop()
}

// Difficulty selection
let selectedDifficulty = 'normal'
document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    selectedDifficulty = btn.dataset.diff
  })
})

// Button events
document.getElementById('btn-start').addEventListener('click', () => {
  hideAll()
  hud.classList.remove('hidden')
  game.setDifficulty(selectedDifficulty)
  game.start()
})

document.getElementById('btn-how').addEventListener('click', () => {
  mainMenu.classList.add('hidden')
  howToPlay.classList.remove('hidden')
})

document.getElementById('btn-back').addEventListener('click', () => {
  howToPlay.classList.add('hidden')
  mainMenu.classList.remove('hidden')
})

document.getElementById('btn-resume').addEventListener('click', () => {
  hideAll()
  hud.classList.remove('hidden')
  game.resume()
})

document.getElementById('btn-restart').addEventListener('click', () => {
  hideAll()
  hud.classList.remove('hidden')
  game.setDifficulty(selectedDifficulty)
  game.start()
})

document.getElementById('btn-menu').addEventListener('click', showMenu)

// Game callbacks
game.onHUDUpdate = (data) => {
  document.getElementById('hud-score').textContent = data.score
  document.getElementById('hud-level').textContent = data.level
  document.getElementById('hud-exp').textContent = data.exp
  document.getElementById('hud-exp-max').textContent = data.expMax
  document.getElementById('hud-hp-bar').style.width = `${(data.hp / data.maxHp) * 100}%`
  document.getElementById('hud-skills').textContent = data.skillsText
  if (data.armorPen > 0) {
    document.getElementById('hud-pen').textContent = `穿透: ${data.armorPen}`
  }
  // Mouse lock indicator
  const lockEl = document.getElementById('hud-lock')
  if (lockEl) {
    lockEl.textContent = data.mouseLock ? '🔒 鼠标锁定' : ''
  }
  if (data.synergiesText) {
    document.getElementById('hud-synergies').textContent = `联动: ${data.synergiesText}`
  }
  // Update stats panel (only when visible for performance)
  if (statsVisible && data.stats) {
    updateStatsPanel(data)
  }
}

game.onBossHUD = (visible, hpPercent, defense) => {
  if (visible) {
    bossHud.classList.remove('hidden')
    document.getElementById('boss-hp-bar').style.width = `${hpPercent * 100}%`
    if (defense !== undefined) {
      const reduction = Math.round(100 * 100 / (100 + defense))
      document.getElementById('boss-defense').textContent = `防御: ${defense} (${reduction}%伤害)`
    }
  } else {
    bossHud.classList.add('hidden')
  }
}

function updateStatsPanel(data) {
  const s = data.stats
  const sd = data.skillDetails || []
  const syn = data.synergies || []

  let html = ''

  // Base stats — table layout with clear labels
  html += `<div style="color:#ffaa00;font-weight:bold;margin-bottom:8px;font-size:12px;">── 基础属性 ──</div>`
  html += `<table style="width:100%;border-collapse:collapse;margin-bottom:12px;">`

  const rows = [
    ['攻击力', `${s.bulletDmg}`, '#fff'],
    ['攻击间隔', `${s.fireInterval} ms`, '#fff'],
    ['暴击率', `${s.critRate} %`, '#ffdd00'],
    ['暴击伤害', `${s.critDmg} %`, '#ffdd00'],
    ['护甲穿透', `${s.armorPen}`, '#00ffcc'],
    ['移动速度', `${s.moveSpeed}`, '#fff'],
    ['额外子弹', `+${s.extraBullets}`, '#00d4ff'],
    ['连发次数', `×${s.burstCount}`, '#00d4ff'],
    ['护盾层数', `${s.shield} / ${s.shieldMax}`, '#4dff88'],
    ['属性弹概率', `${s.elementalChance} %`, '#ff8800'],
    ['激光等级', `Lv.${s.laserLevel}`, '#00d4ff'],
    ['导弹等级', `Lv.${s.missileLevel}`, '#ff8800'],
  ]

  for (const [label, value, color] of rows) {
    html += `<tr style="border-bottom:1px solid #222;">`
    html += `<td style="padding:3px 0;color:#aaa;font-size:11px;">${label}</td>`
    html += `<td style="padding:3px 0;text-align:right;color:${color};font-size:11px;font-weight:bold;">${value}</td>`
    html += `</tr>`
  }
  html += `</table>`

  // Skill details
  if (sd.length > 0) {
    html += `<div style="color:#00d4ff;font-weight:bold;margin-bottom:6px;">技能详情</div>`
    for (const sk of sd) {
      html += `<div style="margin-bottom:6px;padding:4px 6px;border-left:2px solid #333;">`
      html += `<div>${sk.icon} <span style="color:#00d4ff">${sk.name}</span> <span style="color:#888">Lv${sk.level}</span></div>`
      html += `<div style="color:#aaa;font-size:9px;">${sk.desc}</div>`
      if (sk.enhName) html += `<div style="color:#ffaa00;font-size:9px;">强化: ${sk.enhName}${sk.enhCount > 1 ? ' x' + sk.enhCount : ''}</div>`
      if (sk.evoName) html += `<div style="color:#00ffcc;font-size:9px;">进化: ${sk.evoName}</div>`
      if (sk.ultName) html += `<div style="color:#ff4488;font-size:9px;">终极: ${sk.ultName}</div>`
      html += `</div>`
    }
  }

  // Synergies
  if (syn.length > 0) {
    html += `<div style="color:#ff4488;font-weight:bold;margin-top:10px;margin-bottom:6px;">激活联动 (${syn.length})</div>`
    for (const s of syn) {
      html += `<div style="margin-bottom:4px;padding:3px 6px;border-left:2px solid #ff4488;">`
      html += `<div style="color:#ff88aa;">${s.name}</div>`
      html += `<div style="color:#aaa;font-size:9px;">${s.desc}</div>`
      html += `<div style="color:#666;font-size:8px;">标签: ${s.tags.join(' + ')}</div>`
      html += `</div>`
    }
  }

  document.getElementById('stats-content').innerHTML = html
}

game.onShowSkillPanel = (skills, refreshCount, maxRefresh, refreshCost, playerHp, callback) => {
  skillPanel.classList.remove('hidden')
  skillOptions.innerHTML = ''

  // Skill cards
  skills.forEach((skill, i) => {
    const card = document.createElement('div')
    card.className = 'skill-card'
    card.innerHTML = `
      <div class="skill-icon">${skill.icon}</div>
      <div class="skill-name">${skill.name}</div>
      <div class="skill-desc">${skill.desc}</div>
    `
    card.addEventListener('click', () => {
      skillPanel.classList.add('hidden')
      callback({ type: 'select', idx: i })
    })
    skillOptions.appendChild(card)
  })

  // Refresh info and button
  const remaining = maxRefresh - refreshCount
  const refreshDiv = document.createElement('div')
  refreshDiv.className = 'refresh-area'

  if (remaining > 0) {
    const canRefresh = playerHp > refreshCost
    refreshDiv.innerHTML = `
      <button class="neon-btn neon-btn-refresh ${canRefresh ? '' : 'disabled'}" style="font-size: 10px;">
        刷新 (${remaining}/${maxRefresh}) - 消耗${refreshCost}HP
      </button>
    `
    const btn = refreshDiv.querySelector('button')
    if (canRefresh) {
      btn.addEventListener('click', () => {
        skillPanel.classList.add('hidden')
        callback({ type: 'refresh' })
      })
    }
  } else {
    refreshDiv.innerHTML = `<span class="text-gray-500 text-xs" style="font-size: 10px;">无刷新次数</span>`
  }
  skillOptions.appendChild(refreshDiv)
}

game.onShowSubChoice = (skillId, type, choices, callback) => {
  skillPanel.classList.remove('hidden')
  skillOptions.innerHTML = ''

  const typeLabels = {
    enhancement: '强化方向',
    evolution: '进化路线',
    ultimate: '终极进化',
  }
  const typeColors = {
    enhancement: '#ffaa00',
    evolution: '#00ffcc',
    ultimate: '#ff4488',
  }

  const title = document.createElement('div')
  title.className = 'sub-choice-title'
  title.style.color = typeColors[type] || '#fff'
  title.textContent = `${typeLabels[type] || type}`
  skillOptions.appendChild(title)

  choices.forEach((choice, i) => {
    const card = document.createElement('div')
    card.className = `skill-card skill-card-${type}`
    card.innerHTML = `
      <div class="skill-name">${choice.name}</div>
      <div class="skill-desc">${choice.desc}</div>
    `
    card.addEventListener('click', () => {
      skillPanel.classList.add('hidden')
      callback(i)
    })
    skillOptions.appendChild(card)
  })
}

game.onShowSettlePanel = (score, callback) => {
  settlePanel.classList.remove('hidden')
  document.getElementById('settle-score').textContent = score

  document.getElementById('btn-settle').onclick = () => {
    settlePanel.classList.add('hidden')
    callback(true)
  }
  document.getElementById('btn-continue').onclick = () => {
    settlePanel.classList.add('hidden')
    callback(false)
  }
}

game.onPause = () => {
  pausePanel.classList.remove('hidden')
}

game.onResume = () => {
  pausePanel.classList.add('hidden')
}

game.onGameOver = (score) => {
  const best = parseInt(localStorage.getItem('planeWarBest') || '0')
  const newBest = Math.max(best, score)
  localStorage.setItem('planeWarBest', newBest.toString())
  document.getElementById('final-score').textContent = score
  document.getElementById('best-score').textContent = newBest
  gameoverPanel.classList.remove('hidden')
}
