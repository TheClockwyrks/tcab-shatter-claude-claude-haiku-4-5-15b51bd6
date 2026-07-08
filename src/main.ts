import { Game } from './game'

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!

const game = new Game(canvas, ctx)

function resize() {
  const container = canvas.parentElement!
  const width = container.clientWidth
  const height = container.clientHeight

  const aspectRatio = 16 / 9
  let canvasWidth = width
  let canvasHeight = height

  if (width / height > aspectRatio) {
    canvasWidth = height * aspectRatio
  } else {
    canvasHeight = width / aspectRatio
  }

  canvas.width = 1280
  canvas.height = 720
  canvas.style.width = canvasWidth + 'px'
  canvas.style.height = canvasHeight + 'px'
}

window.addEventListener('resize', resize)
resize()

game.start()
