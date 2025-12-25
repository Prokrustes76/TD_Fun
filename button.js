class Button {
  constructor(id, shape, pos, size, text, color, offsetY = 0) {
    this.id       = id
    this.active   = false
    this.pos      = pos
    this.shape    = shape
    this.size     = size
    this.text     = text
    this.col      = color
    this.offsetY  = offsetY
    this.selected = this.id == 1 
  }

  checkCol() {
    if (this.id < 5)
      return game.panel.tower.strategy == Tower.strategies[this.id - 1] ? '#DDD' : this.col
    else{
      let tals = game.panel.tower.levels
      for (let i = 0; i < tals.length; i++) {
        if (3 * i + tals[i] == this.id - 5) return '#DDD' 
      }
      return this.col
    }      
  }

  show() {
    if (!this.active)
      return

    if (this.shape == 'circle') {
      circle(this.pos.x, this.pos.y, this.size, this.checkCol())
      write(this.text, this.pos.x, this.pos.y, this.size, 'black', 'center')
    }
    else {
      rect(this.pos.x, this.pos.y, this.size.x, this.size.y, this.checkCol())
      write(this.text, this.pos.x + this.size.x/2, this.pos.y + this.size.y/2 + this.offsetY, this.size.y, 'black', 'center')
    }
  }

  isHovered(x = mouse.x, y = mouse.y) {
    if (this.shape == 'rect') 
      return x >= this.pos.x && x <= this.pos.x + this.size.x &&
             y >= this.pos.y && y <= this.pos.y + this.size.y
    else 
      return dist(mouse, this.pos) < this.size
  }

  clicked() {
    if (!this.active)
      return

    if (this.id == 0) game.panel.tower.sell()

    else if (this.id > 0 && this.id < 5) {
      if (this.id == 1) game.panel.tower.strategy = Tower.strategies[this.id - 1]
      if (this.id == 2) game.panel.tower.strategy = Tower.strategies[this.id - 1]
      if (this.id == 3) game.panel.tower.strategy = Tower.strategies[this.id - 1]
      if (this.id == 4) game.panel.tower.strategy = Tower.strategies[this.id - 1]

      for (let i = 1; i < 5; i++)
        game.buttons[i].selected = false
      this.selected = true
    }

    else {
      let lvlType = Math.floor((this.id - 5) / 3)
      let lvlValue = (this.id - 5) % 3
      game.panel.tower.checkLevelUp(lvlType, lvlValue)
    }
  }
}