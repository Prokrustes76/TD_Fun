class Enemy {
  static colors = ['crimson', 'blue', 'darkgreen', 'yellow', 'magenta', '#222 ', '#222']
  static sizes  = [8, 9, 10, 11, 12, 10, 20]

  constructor(lvl) {
    this.lvl    = lvl + 1
    this.id     = next()
    this.pos    = { x: 0, y: 100 }
    this.stage  = 1
    this.moved  = 0 
    this.frozen = -1
    this.form   = this.lvl > 6 ? 'circle' : 'ellipse'
    this.armor  = [0, 0, 0, 0, 0, 3, 100][lvl]
    this.adjustToLevel()
  }

  show() {
    if (this.form == 'ellipse') {
      ellipse(this.pos.x, this.pos.y, this.size, this.col, ctxGame)
      if (this.frozen >= game.time)
        ellipse(this.pos.x, this.pos.y, this.size, 'rgba(255,255,255,.5)', ctxGame)
    }
    else {
      circle(this.pos.x, this.pos.y, this.size, this.col, ctxGame)
      if (this.frozen >= game.time)
        circle(this.pos.x, this.pos.y, this.size, 'rgba(255,255,255,.5)', ctxGame)      
    }
  }

  adjustToLevel() {
    this.col   = Enemy.colors[this.lvl - 1]
    this.size  = Enemy.sizes[this.lvl - 1]
    this.speed = [1, 2, 3, 4, 5, 3, 1][this.lvl - 1] * 60
  }

  move(route, dt) {
    if (this.frozen >= game.time)
      return

    let remaining = this.speed * dt
    this.moved += remaining

    while (remaining > 0) {
      if (this.stage >= route.length) {
        this.arrived()
        return
      }

      let goal = {
        x: route[this.stage][0],
        y: route[this.stage][1]
      }

      let dx = goal.x - this.pos.x
      let dy = goal.y - this.pos.y
      let dist = Math.abs(dx) + Math.abs(dy)

      if (dist > remaining) {
        if (dx !== 0)
          this.pos.x += Math.sign(dx) * remaining
        else
          this.pos.y += Math.sign(dy) * remaining

        remaining = 0
      } else {
        this.pos.x = goal.x
        this.pos.y = goal.y
        this.stage++
        remaining -= dist
      }
    }
  }

  slowSpeed(factor) {
    this.speed *= 1 - FrostNova.speedReduction * factor
    this.speed = Math.max(this.speed, 45)
  }

  playSound() {
    if (this.armor > 0)
      playAudio(2)
    else
      playAudio(0)
  }

isHit(damage, tower) {
  this.playSound()
  tower.damageDone += Math.min(this.armor + this.lvl, damage)

  if (this.armor > 0) {
    const absorbed = Math.min(this.armor, damage)
    this.armor -= absorbed
    damage -= absorbed

    if (this.armor == 0) {
      this.form = 'ellipse'
      this.lvl--
      this.adjustToLevel()
    }
    if (damage == 0) return
  }
  
  const effectiveDamage = Math.min(this.lvl, damage)
  this.lvl -= effectiveDamage
  game.gainGold(effectiveDamage)

  if (this.lvl < 1) this.die()
  else              this.adjustToLevel()
}

  die() {
    let idx = game.enemies.indexOf(this)
    game.enemies.splice(idx, 1)
    game.getObjects()
    game.checkNewLevel()
  }

  arrived() {
    game.loseLife(this.lvl)
    this.die()
  }
}
