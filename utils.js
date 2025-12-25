class Effect {

  static checkEffects() {
    for (let e of game.effects) {
      if (game.time > e.till)
        e.delete()
    }
  }

  constructor(type, pos, size, duration, effect) {
    this.type   = type
    this.pos    = pos
    this.size   = size 
    this.till   = game.time + duration
    this.effect = effect
  }

  delete() {
    let idx = game.effects.indexOf(this)
    game.effects.splice(idx, 1)
  }

  show() {
    circle(this.pos.x, this.pos.y, this.size, 'rgba(0, 0, 0, .5)', ctxMap)
    write(this.effect, this.pos.x + 2, this.pos.y + this.size / 1.5, this.size * 1.8, 'white', 'center', ctxMap)
  }
}

document.addEventListener('keydown', key)
document.addEventListener('mousemove', mousemove)
document.addEventListener('mousedown', clicked)

let mouse 
let audios = getAudios()

function getAudios() {
  let names = ['pop', 'ice', 'clank', 'rocket']
  let volume = [.4, .4, 1, .18]
  let arr = []
  for (let i = 0; i < names.length; i++) {
    arr.push(new Audio())
    arr[i].src = `rsc/${names[i]}.wav`
    arr[i].volume = volume[i]
  }
  return arr
}

function playAudio(nr) {
  audios[nr].currentTime = 0
  audios[nr].play()
}

function clicked(e) {
  for (let o of game.objects) {
    if (dist(mouse, o.pos) <= o.size) {
      o.clicked()
      return
    }
  }

  for (let b of game.buttons) {
    if (b.isHovered()) {
      b.clicked()
      return
    }
  }

  if (mouse.y >= 10 && mouse.y <= 40 && mouse.x > 700) {
    let idx = Math.floor((mouse.x - 680) / 27)
    if (idx > 0 && idx <= 5)
      game.speed = idx
  }

  else if (mouse.x >= 25 && mouse.x <= 750 && mouse.y >= 14 && mouse.y <= 425)
    if (game.selectedTower) 
      game.addTower()

  else
    game.panel.deactivate()

}

function mousemove(e) {
  mouse = {x: e.clientX, y: e.clientY}
}

function key(e) {
  if (e.key == 'p')
    game.paused = !game.paused

  if (e.key == 'Dead')
    game.selectedTower = undefined

  if (e.key == ' ')
    game.newStart = false
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function rect(x, y, w, h, col, ctx = ctxMap) {
  ctx.fillStyle = col
  ctx.fillRect(x, y, w, h)
}

function write(text, x, y, size, col, align = 'left', ctx = ctxMap) {
  ctx.textAlign = align
  ctx.fillStyle = col
  ctx.font = `${size}px Comic Sans`
  ctx.fillText(text, x, y)
}

function circle(x, y, rad, col, ctx = ctxMap) {
  ctx.fillStyle = col
  ctx.beginPath()
  ctx.arc(x, y, rad, 2*Math.PI, 0)
  ctx.fill()
}

function ellipse(x, y, rad, col, ctx = ctxMap) {
  ctx.fillStyle = col
  ctx.beginPath()
  ctx.ellipse(x, y, rad * .8, rad, 0, 2*Math.PI, 0)
  ctx.fill()
}

function makeCounter(start = 0) {
  let i = start

  return function () {
    return i++
  }
}
const next = makeCounter(0)

