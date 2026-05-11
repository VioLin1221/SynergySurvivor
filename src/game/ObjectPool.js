export class ObjectPool {
  constructor(createFn, resetFn, initialSize = 50) {
    this.createFn = createFn
    this.resetFn = resetFn
    this.pool = []
    this.active = []
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn())
    }
  }

  get() {
    let obj = this.pool.pop()
    if (!obj) obj = this.createFn()
    this.active.push(obj)
    return obj
  }

  release(obj) {
    const idx = this.active.indexOf(obj)
    if (idx !== -1) {
      this.active.splice(idx, 1)
      this.resetFn(obj)
      this.pool.push(obj)
    }
  }

  releaseAll() {
    while (this.active.length > 0) {
      const obj = this.active.pop()
      this.resetFn(obj)
      this.pool.push(obj)
    }
  }

  forEach(fn) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      fn(this.active[i], i)
    }
  }

  get count() {
    return this.active.length
  }
}
