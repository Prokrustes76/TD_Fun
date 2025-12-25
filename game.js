// game.js
class Game {
  constructor() {
    this.panel    = new Panel()
    this.gameOver = false
    this.paused   = false
    this.newStart = true
    this.level    = 0
    this.speed    = 1
    this.time     = 0
    this.lastFrameTime = performance.now()
    this.karte    = new Karte()
    this.allEnem  = this.getEnemies()
    this.enemies  = []
    this.towers   = []
    this.effects  = []
    this.buttons  = this.getButtons()
    this.gold     = 100
    this.lives    = 100

    this.exposition = [
      new Sniper(0),
      new FrostNova(1),
      new Sentinel(2),
      new Factory(3),
      new Cannon(4)
    ]

    this.objects  = this.getObjects()
    this.selectedTower = undefined
    this.nextSpawn = 0 
  }

  loop() {
    const now = performance.now()
    let realDt = (now - this.lastFrameTime) / 1000
    this.lastFrameTime = now

    if (!this.paused && !this.gameOver && !this.newStart) {
      const dt = realDt * this.speed

      this.time += dt
      this.logic(dt)
    }
    this.show()
  }

  logic(dt) {
    Effect.checkEffects()

    while (this.time >= this.nextSpawn) {
      this.addEnemy()
      this.nextSpawn += 1
    }

    for (let e of this.enemies) {
      e.move(this.karte.route, dt)
    }

    for (let t of this.towers) {
      t.action(this.time)
      for (let p of t.projectiles)
        p.move(dt)
    }
  }

  show() {
    ctxGame.clearRect(0, 0, 700, 500)

    for (let e of game.effects)
      e.show()

    if (this.panel.tower)
      this.panel.show()

    for (let e of this.enemies)
      e.show()

    for (let o of this.objects)
      o.show()

    for (let b of this.buttons)
      b.show()

    if (this.selectedTower)
      this.selectedTower.show(mouse.x, mouse.y, true)
  }

  getButtons() {
    let arr = []
    arr.push(new Button(0, 'rect', {x:685, y:493}, {x:100, y:40}, 'SELL',      'crimson', 12))
    arr.push(new Button(1, 'rect', {x:200, y:505}, {x:120, y:15}, 'Strongest', '#888', 4))
    arr.push(new Button(2, 'rect', {x:200, y:525}, {x:120, y:15}, 'Closest',   '#888', 4))
    arr.push(new Button(3, 'rect', {x:200, y:545}, {x:120, y:15}, 'First',     '#888', 4))
    arr.push(new Button(4, 'rect', {x:200, y:565}, {x:120, y:15}, 'Last',      '#888', 4))
    for (let i = 0; i < 9; i++){
      let pos = {x: 435 + (i % 3) * 30, y: 520 + Math.floor(i / 3) * 24}
      arr.push(new Button(5 + i, 'circle', pos, 6, '', '#888'))
    }
    return arr
  }

  getObjects() {
    return [...this.towers, ...this.exposition]
  }

  checkNewLevel() {
    if (this.allEnem.length + this.enemies.length > 0)
      return

    for (let t of game.towers)
      t.projectiles = []
    this.newStart = true
    this.level++
    this.allEnem = this.getEnemies() || []
  }

  addEnemy() {
    if (!this.allEnem.length)
      return

    const enem = this.allEnem.shift()
    this.enemies.push(enem)
  }

  gainGold(amount) {
    this.gold += amount
  }

    loseGold(amount) {
    this.gold -= amount
  }

  addTower() {
    const tower = this.selectedTower
    if (!tower || !this.checkPurchase(tower)) return

    this.selectedTower = undefined

    const TowerClass = tower.constructor
    this.towers.push(new TowerClass(undefined, mouse))

    this.loseGold(tower.price)
    this.objects = this.getObjects()
  }

  checkStreetCollision(x, y, radius) {
    const step = 1; radius += 2

    for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
      for (let r = 0; r <= radius; r += step) {
        let px = Math.round(x + Math.cos(a) * r)
        let py = Math.round(y + Math.sin(a) * r)

        let data = ctxMap.getImageData(px, py, 1, 1).data
        let [red, green, blue] = data
        if (!(red == 0 && green == 51 && blue == 0)) return false
        }
      }
      return true
    }

  checkPurchase(tower) {
    if (!this.checkStreetCollision(mouse.x, mouse.y, tower.size)) return false
    return this.gold >= tower.price
  }

  getEnemies() {
    let enemies = [
      '000000000000000000000000000000',
      '00000000000000000000000000000000000000000000000000',
      '00100100100100100100100100100100100100100100100100',
      '11111111111111111111111111111111111111111111111111',
      '21121121121121121121121121121121121121121121121121',
      '31231231231231231231231231231231231231231231231231',
      '33333333333333333333333333333333333333333333333333',
      '44344344344344344344344344344344344344344344344344',
      '444444444444444444444444444444444444444444444444444444444444',
      '34534534534534534534534534534534534534534534534534',
      '555555555555555555555555555555555555555555555555555555555555',
      '33333333333333333336',
      '6666',
      '']
      
    let arr = enemies[this.level].split('')
    return arr.map(a => new Enemy(a * 1))
  }

  loseLife(points) {
    this.lives -= points
    if (this.lives <= 0)
      this.gameOver = true
  }
}
