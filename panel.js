class Panel {
  constructor() {
    this.tower = null
  }

  activate(tower) {
    this.tower = tower
  }

  deactivate() {
    this.tower = null
    for (let b of game.buttons)
      b.active = false
  }

  show() {
    rect( 15, 460, 160, 130, '#222')
    rect(190, 460, 140, 130, '#222')
    rect(345, 460, 190, 130, '#222')
    rect(645, 460, 180, 130, '#222')

    for (let b of game.buttons)
      b.active = true

    this.showInfo() 
    this.showStrategy() 
    this.showUpgrades() 
    this.showSell() 
  }

  showInfo(t = this.tower, x = 15, y = 460) {
    let ratio  = (100 * (t.hits / (t.shots) || 0)).toFixed(1) 
    write(t.symbol,   x + 5,  y +  30, 30, '#CCC')
    write(t.name,     x + 60, y +  30, 25, '#CCC')
    write(t.stats[0], x + 10, y +  55, 15, '#888')
    write(t.stats[1], x + 10, y +  72, 15, '#888')
    write(t.stats[2], x + 10, y +  89, 15, '#888')
    write("Damage:",  x + 10, y + 106, 15, '#888')
    write("Ratio:",   x + 10, y + 123, 15, '#888')
    
    write(t.values[0],  x + 150, y +  55, 15, '#888', 'right' )
    write(t.values[1],  x + 150, y +  72, 15, '#888', 'right' )
    write(t.values[2],  x + 150, y +  89, 15, '#888', 'right' )
    write(t.damageDone, x + 150, y + 106, 15, '#888', 'right' )
    write(ratio +"%",   x + 150, y + 123, 15, '#888', 'right' )
  }

  showStrategy() {    
    write("Target:", 260, 490, 25, '#CCC', 'center')
  }

  showUpgrades(t = this.tower, x = 345, y = 460) {
    write("Upgrades:", x + 90, y +  30, 25, '#CCC', 'center')
    write(t.stats[0], x + 10, y +  65, 15, '#888')
    write(t.stats[1],  x + 10, y +  90, 15, '#888')
    write(t.stats[2],  x + 10, y + 115, 15, '#888')
  }

  showSell(t = this.tower, x = 645, y = 460) {
    write(`${t.getValue()}🪙`, x + 92, y + 90, 15, 'gold', 'center')
  }
}
