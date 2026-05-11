export class Input {
  constructor(canvas) {
    this.keys = {}
    this.mouse = { x: 0, y: 0, active: false }
    this.canvas = canvas

    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
        e.preventDefault()
      }
    })

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false
    })

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect()
      this.mouse.x = e.clientX - rect.left
      this.mouse.y = e.clientY - rect.top
    })

    canvas.addEventListener('mousedown', () => { this.mouse.active = true })
    canvas.addEventListener('mouseup', () => { this.mouse.active = false })

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault()
      const touch = e.touches[0]
      const rect = canvas.getBoundingClientRect()
      this.mouse.x = touch.clientX - rect.left
      this.mouse.y = touch.clientY - rect.top
      this.mouse.active = true
    }, { passive: false })

    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault()
      const touch = e.touches[0]
      const rect = canvas.getBoundingClientRect()
      this.mouse.x = touch.clientX - rect.left
      this.mouse.y = touch.clientY - rect.top
      this.mouse.active = true
    }, { passive: false })

    canvas.addEventListener('touchend', () => { this.mouse.active = false })

    // G key lock state (for mouse lock toggle)
    this._gKeyLock = false
  }

  isDown(key) {
    return !!this.keys[key]
  }

  getDirection() {
    let dx = 0, dy = 0
    if (this.isDown('arrowleft') || this.isDown('a')) dx -= 1
    if (this.isDown('arrowright') || this.isDown('d')) dx += 1
    if (this.isDown('arrowup') || this.isDown('w')) dy -= 1
    if (this.isDown('arrowdown') || this.isDown('s')) dy += 1
    // Normalize diagonal
    if (dx !== 0 && dy !== 0) {
      dx *= 0.707
      dy *= 0.707
    }
    return { dx, dy }
  }

  isPause() {
    return this.isDown('escape') || this.isDown('p')
  }
}
