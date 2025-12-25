class Projectile {
  constructor(tower, targetPos, pos) {
    tower.shots++

    this.tower  = tower
    this.speed  = tower.bulletSpeed
    this.size   = tower.bulletSize
    this.damage = tower.damage
    this.pierce = tower.pierce
    this.dist   = (tower.range || tower.radius) * 1.5
    this.moved  = 0
    this.pos    = pos || {x: tower.pos.x, y: tower.pos.y}
    this.dir    = this.getDir(targetPos)
    this.collisions = []
    this.targetPos  = targetPos
    this.flightDist = tower.name == 'Cannon' ? dist(targetPos, tower.pos) : 0
    this.moveable   = tower.name != 'Factory'
    this.angle      = this.getAngle(targetPos, tower.pos) 
    if (tower.name == 'Factory')
    this.level  = tower.levels[2]
  }

  getAngle(tpos, pos) {
    return !tpos ? Math.random() * Math.PI * 2 :
                   Math.atan2(tpos.y - pos.y, tpos.x - pos.x) + Math.PI * .25
  }

  getDir(targetPos) {
    if (this.tower.name == 'Factory')
      return
    let vector = {x: targetPos.x - this.pos.x,
                  y: targetPos.y - this.pos.y
    }

    let sum = Math.abs(vector.x) + Math.abs(vector.y)
    vector.x /= (sum / this.speed) 
    vector.y /= (sum / this.speed) 
    return vector
  }

  show() {
    if(this.tower.name == 'Factory' || this.tower.name == 'Cannon') {
      ctxGame.save()
      ctxGame.translate(this.pos.x, this.pos.y)
      ctxGame.lineWidth = this.tower.levels[2] + 1
      ctxGame.rotate(this.angle)
      //write(this.tower.bulletSymbol, 0, 0, this.size * 2, 'black', 'center', ctxGame)
      rect(0, 0 - 5, this.level + 1, 8, 'black', ctxGame)
      ctxGame.restore()
    }
    else
      write(this.tower.bulletSymbol, this.pos.x, this.pos.y, this.size * 2, 'black', 'center')
  }

 move(dt) {
  if (!this.moveable) {
    this.checkCollision()
    return
  }
    
  const steps = Math.ceil(game.speed)
  const subDt = dt / steps

  for (let i = 0; i < steps; i++) {
    const dx = this.dir.x * this.speed * subDt
    const dy = this.dir.y * this.speed * subDt

    this.pos.x += dx
    this.pos.y += dy
    this.moved += Math.hypot(dx, dy)

    if (this.tower.name == 'Cannon') {
      if (this.moved >= this.flightDist)
        this.explode()
          break
    }

    if (this.moved >= this.dist) {
      this.miss()
      break
    }

    if (this.tower.name != 'Cannon')
      if (this.checkCollision()) 
        break
    }
  } 

  explode() {
    playAudio(3)
    let radius = this.tower.radius - 80
    game.effects.push(new Effect('explosion', this.pos, radius, .5, this.tower.effectSymbol))
    for (let e of game.enemies) 
      if (dist(e.pos, this.pos) <= radius) {
        e.isHit(this.damage, this.tower)
        this.tower.hits++
      }
    this.disappear()
  }

  miss() {
    this.disappear()
  }

  disappear() {
    let idx = this.tower.projectiles.indexOf(this)
    this.tower.projectiles.splice(idx, 1)
  }

  checkCollision() {
    for (let e of game.enemies)
      if (dist(this.pos, e.pos) <= e.size) {
        if (this.collisions.includes(e.id))
          return
        
        this.collisions.push(e.id)
        e.isHit(this.damage, this.tower)
        if (--this.pierce <= 0)
          this.disappear()
        this.tower.hits++
      }
  }
}