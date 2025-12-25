class Tower {
  static strategies    = ['Strongest', 'Closest', 'First', 'Last']
  static bulletSymbols = ['⬤', '☆', '🚀', '|']

  constructor(id, pos) {
    this.id         = id
    this.pos        = this.getPos(id, pos)
    this.nextAttack = 0
    this.levels     = [0, 0, 0]
    this.amount     = 1
    this.damage     = 1
    this.pierce     = 1
    this.shots      = 0
    this.fails      = 0
    this.hits       = 0
    this.size       = 16
    this.projectiles = []
    this.bulletSize  = 2
    this.bulletSpeed = 200
    this.strategy    = Tower.strategies[1]
    this.damageDone  = 0
  }

  getPos(id, pos) {
    if (pos)     return { x: pos.x, y: pos.y }
    if (id == 0) return { x: 740, y: 215 }
    if (id == 1) return { x: 740, y: 260 }
    if (id == 2) return { x: 740, y: 305 }
    if (id == 3) return { x: 740, y: 350 }
    if (id == 4) return { x: 740, y: 395 }
  }

  show(x = this.pos.x, y = this.pos.y, dragged) {
    let ctx = dragged ? ctxGame: ctxMap

    if (this == game.panel.tower)
      circle(x, y, this.radius || this.range, 'rgba(0, 0, 0, .2)', ctx)

    write(this.symbol, x + this.offsetX, y + 12 + this.offsetY, this.size * this.factor, 'white', 'center', ctx)

    if (this.pos.x == 740 && !dragged) {
      write(this.price + '🪙', x + 85, y + 5, 16, 'gold', 'right', ctx)
    }

    for (let p of this.projectiles)
      p.show()
  }

  clicked() {
    if (this.pos.x < 700) {
      game.panel.activate(this)
    }
    
    else if (this.checkPoss()) {
      game.selectedTower = this
      game.panel.deactivate(this)
    }
    
  }

  checkPoss() {
    if (mouse.x < 700) return false
    if (game.gold < this.price) return false
    return true
  }

  action() {
    if (game.time < this.nextAttack)
      return

    if (this.name != 'Factory') {
      let target = this.findTarget()
      if (!target) 
        return
      this.attack(target)
    }    
    else
      this.attack()

    this.nextAttack = game.time + this.speed   
    if (this.audio)
      playAudio(this.audio)
  }

  findCloseEnemies(radius) {
    return game.enemies.filter(
      e => dist(e.pos, this.pos) <= radius
    )
  }

  findTarget() {
    let radius = Math.max(this.range || 0, this.radius || 0)
    let closeEnemies = this.findCloseEnemies(radius)

    if (!closeEnemies.length)
      return null

    if (this.strategy == 'First')
      return closeEnemies.sort((a, b) => b.moved - a.moved)[0]

    if (this.strategy == 'Last')
      return closeEnemies.sort((a, b) => a.moved - b.moved)[0]

    if (this.strategy == 'Strongest')
      return closeEnemies.sort((a, b) => b.lvl - a.lvl)[0]

    if (this.strategy == 'Closest')
      return closeEnemies.sort(
        (a, b) =>
          dist(a.pos, this.pos) - dist(b.pos, this.pos)
      )[0]

    return closeEnemies[0]
  }

  getValue() {
    return Math.floor(this.value / 2)
  }

  sell() {
    game.gold += this.getValue()
    let idx = game.towers.indexOf(this)
    game.panel.deactivate()
    game.towers.splice(idx, 1)
    game.objects = game.getObjects()
  }

  checkLevelUp(type, val) {
    if (val == 0) return
    if (this.levels[type] != val - 1) return

    let cost = this.price * val 
    if (game.gold < cost) return

    this.value += cost
    this.levelUp(type, cost)
  }

  levelUp (type, cost) {
    game.loseGold(cost)
    this.levels[type]++

    this.getStats()
    if (this.name == 'Sentinel')
      this.bulletSize++
  }
}


class Sniper extends Tower {
  static ranges  = [100, 150, 200]
  static speeds  = [1.2, 0.9, 0.6]
  static pierces = [1, 2, 3]

  constructor(id, pos) {
    super(id, pos)
    this.getStats()
    this.symbol  = '🔫'
    this.name    = 'Sniper'
    this.factor  = 1.8
    this.offsetX = 0
    this.offsetY = -5
    this.price   = 60
    this.value   = this.price
    this.bulletSymbol = Tower.bulletSymbols[0]
    this.bulletSpeed  = 20
  }

  getStats() {
    this.range  = Sniper.ranges[this.levels[0]]
    this.speed  = Sniper.speeds[this.levels[1]]
    this.pierce = Sniper.pierces[this.levels[2]]
    this.stats  = ['Range', 'Speed', 'Pierce']
    this.values = [this.range, this.speed, this.pierce]
  }

  attack(target) {
    this.projectiles.push(new Projectile(this, target.pos))
  }
}

class Sentinel extends Tower {
  static radii    = [ 60,  80, 100]
  static speeds   = [  2, 1.5,   1]
  static amounts  = [  5,  10,  15]

  constructor(level, pos, nextAttack) {
    super(level, pos, nextAttack)
    this.getStats()
    this.symbol = '✪'
    this.name = 'Sentinel'
    this.factor  = 2.2
    this.offsetX = 0
    this.offsetY = 0
    this.price  = 80
    this.value  = this.price
    this.bulletSymbol = Tower.bulletSymbols[1]
    this.bulletSize   = 6
    this.bulletSpeed  = 13
  }

  getStats() {
    this.radius = Sentinel.radii[this.levels[0]]
    this.speed  = Sentinel.speeds[this.levels[1]]
    this.amount = Sentinel.amounts[this.levels[2]]
    this.stats  = ['Radius', 'Speed', 'Amount']
    this.values = [this.radius, this.speed, this.amount]
  }

  attack() {
    for (let i = 0; i < this.amount; i++) {
      let angle = (i / this.amount) * Math.PI * 2 + Math.PI * 1.1

      let x = Math.cos(angle)
      let y = Math.sin(angle)

      this.projectiles.push(new Projectile(this, {x: x + this.pos.x, y: y + this.pos.y}))
    }
  }
}

class FrostNova extends Tower {
  static radii    = [ 60,  75,  90]
  static speeds   = [  3, 2.7, 2.4]
  static duration = [ .9, 1.1, 1.3]
  static speedReduction = .08

  constructor(level, pos, nextAttack) {
    super(level, pos, nextAttack)
    this.getStats()
    this.symbol = '❄️'
    this.factor  = 1.9
    this.offsetX = -1
    this.offsetY = -1
    this.name    = 'Frost Tower'
    this.audio   = 1

    this.price  = 70
    this.value  = this.price
  }

  getStats() {
    this.radius     = FrostNova.radii[this.levels[0]]
    this.speed      = FrostNova.speeds[this.levels[1]]
    this.duration   = FrostNova.duration[this.levels[2]]
    this.stats      = ['Radius', 'Speed', 'Duration']
    this.values     = [this.radius, this.speed, this.duration]
  }

  attack() {
    let closeEnem = this.findCloseEnemies(this.radius)
    for (let e of closeEnem) {
      e.frozen = game.time + this.duration
      e.slowSpeed(this.levels.reduce((a, b) => a + b, 0) + 1)
    }
  }
}

class Cannon extends Tower {
  static radii    = [120, 135, 150]
  static speeds   = [2.5,   2, 1.5]
  static damages  = [  2,   3,   4]

  constructor(level, pos, nextAttack) {
    super(level, pos, nextAttack)
    this.getStats()
    this.symbol = '🚀'
    this.name = 'Cannon'
    this.factor  = 1.6
    this.offsetX = -1
    this.offsetY = -3
    this.price  = 120
    this.value  = this.price
    this.bulletSize = 6
    this.effectSymbol = '💥'
    this.bulletSymbol = Tower.bulletSymbols[2]
    this.bulletSpeed  = 28
  }

  getStats() {
    this.radius = Cannon.radii[this.levels[0]]
    this.speed  = Cannon.speeds[this.levels[1]]
    this.damage = Cannon.damages[this.levels[2]]
    this.stats  = ['Radius', 'Speed', 'Damage']
    this.values = [this.radius, this.speed, this.damage]
  }

  attack(target) {
    this.projectiles.push(new Projectile(this, target.pos))
  }
}

class Factory extends Tower {
  static amounts  = [  1,   2,  3]
  static speeds   = [  2, 1.5,  1]
  static damages  = [  1,   2,  3]

  constructor(level, pos, nextAttack) {
    super(level, pos, nextAttack)
    this.getStats()
    this.symbol = '⚙️'
    this.name = 'Factory'
    this.factor  = 1.6
    this.offsetX = -1
    this.offsetY = -3
    this.price  = 100
    this.radius = 100
    this.bulletSize = 5
    this.value  = this.price
    this.bulletSymbol = Tower.bulletSymbols[3]
  }

  getStats() {
    this.amount = Factory.amounts[this.levels[0]]
    this.speed  = Factory.speeds[this.levels[1]]
    this.damage = Factory.damages[this.levels[2]]
    this.stats  = ['Amount', 'Speed', 'Damage']
    this.values = [this.amount, this.speed, this.damage]
  }

  getNearPoints() {
    let arr = []
    for (let pos of game.karte.sample)
      if (dist(this.pos, pos) < this.radius)
        arr.push(pos)
    return arr
  }

  attack() {
    for (let i = 0; i < this.amount; i++) {
      this.nearPoints = this.nearPoints || this.getNearPoints()
      let rand = Math.floor(Math.random() * this.nearPoints.length)
      let pos = {x: this.nearPoints[rand].x, y: this.nearPoints[rand].y}
      this.projectiles.push(new Projectile(this, undefined, pos))
    }

  }

 
}

