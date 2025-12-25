class Karte {
  constructor() {
    this.route = [[  0,100], [400,100], [400,200], [500,200], [500,100], [600,100],
                  [600,350], [300,350], [300,200], [200,200], [200,350], [  0,350]]
    this.routeLength = this.computeRouteLength()
    this.sample = this.sampleRoute(this.route)
  }

  computeRouteLength() {
    let length = 0

    for (let i = 0; i < this.route.length - 1; i++) {
      const dx = this.route[i + 1][0] - this.route[i][0]
      const dy = this.route[i + 1][1] - this.route[i][1]
      length += Math.hypot(dx, dy)
    }

    return length
  }

  sampleRoute(route, step = 5) {
    const points = []

    let remaining = 0

    for (let i = 0; i < route.length - 1; i++) {
      const x1 = route[i][0]
      const y1 = route[i][1]
      const x2 = route[i + 1][0]
      const y2 = route[i + 1][1]

      const dx = x2 - x1
      const dy = y2 - y1
      const length = Math.hypot(dx, dy)

      let dist = remaining

      while (dist <= length) {
        const t = dist / length
        points.push({
          x: x1 + dx * t,
          y: y1 + dy * t
        })
        dist += step
      }

      remaining = dist - length
    }

    return points
  }


  show() {
    rect(0,  0,850,650,'#000')
    rect(0,  0,700,450,'#030')

    this.showSpeed()
    this.showText()

    ctxMap.strokeStyle = '#666'
    ctxMap.lineWidth = 30
    ctxMap.beginPath()
    ctxMap.moveTo(this.route[0][0], this.route[0][1])
    for (let i = 1; i < this.route.length; i++) {
      let x = this.route[i][0]
      let y = this.route[i][1]

      ctxMap.lineTo(x, y)
    }
    ctxMap.stroke()
  }

  showSpeed() {
    for (let i = 1; i <= 5; i++) {
      let col = i % 2 == 0 ? '#272727' : '#555'
      let textCol = i == game.speed ? 'gold' : 'goldenrod'
      let x = 680 + 27 * i,
          y = 10
      rect(x, y, 27, 30, col)
      write(`x${i}`, x + 14, y + 19, 15, textCol, 'center')
    }
   }

  showText() {
    rect(700, 145, 150, 305, '#222')
    write('Level:', 720, 75, 20, 'gold')
    write(game.level + 1, 820, 75, 20, 'gold', 'right')
    write('Lives:', 720, 95, 20, 'gold')
    write(game.lives , 820, 95, 20, 'gold', 'right')
    write('Gold:', 720, 115, 20, 'gold', )
    write(game.gold , 820, 115, 20, 'gold', 'right')
    write('Buy:' , 720, 170, 20, 'gold')
  }
}