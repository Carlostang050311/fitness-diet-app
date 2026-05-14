import { createCanvas } from 'canvas'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const sizes = {
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192,
}

function drawCuteCatIcon(size) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')
  const s = size / 512

  const cx = size / 2
  const cy = size / 2

  ctx.fillStyle = '#FF6B35'
  ctx.fillRect(0, 0, size, size)

  const grad = ctx.createRadialGradient(cx, cy - 20 * s, 50 * s, cx, cy, 280 * s)
  grad.addColorStop(0, '#FF8C5A')
  grad.addColorStop(1, '#FF6B35')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  ctx.fillStyle = '#FFD93D'
  ctx.beginPath()
  ctx.moveTo(cx - 80 * s, cy - 60 * s)
  ctx.lineTo(cx - 55 * s, cy - 130 * s)
  ctx.lineTo(cx - 30 * s, cy - 55 * s)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#FFB347'
  ctx.beginPath()
  ctx.moveTo(cx - 72 * s, cy - 65 * s)
  ctx.lineTo(cx - 55 * s, cy - 118 * s)
  ctx.lineTo(cx - 40 * s, cy - 60 * s)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#FFD93D'
  ctx.beginPath()
  ctx.moveTo(cx + 80 * s, cy - 60 * s)
  ctx.lineTo(cx + 55 * s, cy - 130 * s)
  ctx.lineTo(cx + 30 * s, cy - 55 * s)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#FFB347'
  ctx.beginPath()
  ctx.moveTo(cx + 72 * s, cy - 65 * s)
  ctx.lineTo(cx + 55 * s, cy - 118 * s)
  ctx.lineTo(cx + 40 * s, cy - 60 * s)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#FFF5E6'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 10 * s, 95 * s, 100 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFE4C4'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 30 * s, 55 * s, 40 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#2D2D2D'
  ctx.beginPath()
  ctx.ellipse(cx - 32 * s, cy - 15 * s, 14 * s, 18 * s, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 32 * s, cy - 15 * s, 14 * s, 18 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.ellipse(cx - 26 * s, cy - 22 * s, 6 * s, 7 * s, -0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 38 * s, cy - 22 * s, 6 * s, 7 * s, 0.3, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FF8FA3'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 12 * s, 10 * s, 7 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#2D2D2D'
  ctx.lineWidth = 3 * s
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - 3 * s, cy + 20 * s)
  ctx.quadraticCurveTo(cx, cy + 28 * s, cx + 3 * s, cy + 20 * s)
  ctx.stroke()

  ctx.strokeStyle = '#2D2D2D'
  ctx.lineWidth = 2.5 * s
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - 15 * s, cy + 5 * s)
  ctx.lineTo(cx - 55 * s, cy - 5 * s)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx - 15 * s, cy + 10 * s)
  ctx.lineTo(cx - 55 * s, cy + 10 * s)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx + 15 * s, cy + 5 * s)
  ctx.lineTo(cx + 55 * s, cy - 5 * s)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx + 15 * s, cy + 10 * s)
  ctx.lineTo(cx + 55 * s, cy + 10 * s)
  ctx.stroke()

  ctx.strokeStyle = '#FFF5E6'
  ctx.lineWidth = 18 * s
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - 60 * s, cy + 15 * s)
  ctx.lineTo(cx - 90 * s, cy - 40 * s)
  ctx.lineTo(cx - 90 * s, cy - 70 * s)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx + 60 * s, cy + 15 * s)
  ctx.lineTo(cx + 90 * s, cy - 40 * s)
  ctx.lineTo(cx + 90 * s, cy - 70 * s)
  ctx.stroke()

  ctx.fillStyle = '#555555'
  ctx.beginPath()
  ctx.roundRect(cx - 115 * s, cy - 95 * s, 50 * s, 22 * s, 6 * s)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(cx + 65 * s, cy - 95 * s, 50 * s, 22 * s, 6 * s)
  ctx.fill()

  ctx.fillStyle = '#777777'
  ctx.beginPath()
  ctx.roundRect(cx - 110 * s, cy - 80 * s, 40 * s, 14 * s, 4 * s)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(cx + 70 * s, cy - 80 * s, 40 * s, 14 * s, 4 * s)
  ctx.fill()

  ctx.fillStyle = '#999999'
  ctx.beginPath()
  ctx.roundRect(cx - 106 * s, cy - 68 * s, 32 * s, 10 * s, 3 * s)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(cx + 74 * s, cy - 68 * s, 32 * s, 10 * s, 3 * s)
  ctx.fill()

  ctx.fillStyle = '#FFD93D'
  ctx.beginPath()
  ctx.ellipse(cx - 55 * s, cy - 50 * s, 12 * s, 16 * s, -0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 55 * s, cy - 50 * s, 12 * s, 16 * s, 0.4, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFB347'
  ctx.beginPath()
  ctx.ellipse(cx - 55 * s, cy - 50 * s, 8 * s, 11 * s, -0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 55 * s, cy - 50 * s, 8 * s, 11 * s, 0.4, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFD93D'
  ctx.beginPath()
  ctx.ellipse(cx - 20 * s, cy + 105 * s, 18 * s, 12 * s, -0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 20 * s, cy + 105 * s, 18 * s, 12 * s, 0.3, 0, Math.PI * 2)
  ctx.fill()

  return canvas
}

function drawForeground(size) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')
  const s = size / 512

  ctx.clearRect(0, 0, size, size)

  const cx = size / 2
  const cy = size / 2 + 20 * s

  ctx.fillStyle = '#FFF5E6'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 10 * s, 95 * s, 100 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFE4C4'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 30 * s, 55 * s, 40 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#2D2D2D'
  ctx.beginPath()
  ctx.ellipse(cx - 32 * s, cy - 15 * s, 14 * s, 18 * s, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 32 * s, cy - 15 * s, 14 * s, 18 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.ellipse(cx - 26 * s, cy - 22 * s, 6 * s, 7 * s, -0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 38 * s, cy - 22 * s, 6 * s, 7 * s, 0.3, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FF8FA3'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 12 * s, 10 * s, 7 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#2D2D2D'
  ctx.lineWidth = 3 * s
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - 3 * s, cy + 20 * s)
  ctx.quadraticCurveTo(cx, cy + 28 * s, cx + 3 * s, cy + 20 * s)
  ctx.stroke()

  ctx.strokeStyle = '#FFF5E6'
  ctx.lineWidth = 18 * s
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - 60 * s, cy + 15 * s)
  ctx.lineTo(cx - 90 * s, cy - 40 * s)
  ctx.lineTo(cx - 90 * s, cy - 70 * s)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx + 60 * s, cy + 15 * s)
  ctx.lineTo(cx + 90 * s, cy - 40 * s)
  ctx.lineTo(cx + 90 * s, cy - 70 * s)
  ctx.stroke()

  ctx.fillStyle = '#555555'
  ctx.beginPath()
  ctx.roundRect(cx - 115 * s, cy - 95 * s, 50 * s, 22 * s, 6 * s)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(cx + 65 * s, cy - 95 * s, 50 * s, 22 * s, 6 * s)
  ctx.fill()

  ctx.fillStyle = '#777777'
  ctx.beginPath()
  ctx.roundRect(cx - 110 * s, cy - 80 * s, 40 * s, 14 * s, 4 * s)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(cx + 70 * s, cy - 80 * s, 40 * s, 14 * s, 4 * s)
  ctx.fill()

  ctx.fillStyle = '#999999'
  ctx.beginPath()
  ctx.roundRect(cx - 106 * s, cy - 68 * s, 32 * s, 10 * s, 3 * s)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(cx + 74 * s, cy - 68 * s, 32 * s, 10 * s, 3 * s)
  ctx.fill()

  ctx.fillStyle = '#FFD93D'
  ctx.beginPath()
  ctx.ellipse(cx - 55 * s, cy - 50 * s, 12 * s, 16 * s, -0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 55 * s, cy - 50 * s, 12 * s, 16 * s, 0.4, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFB347'
  ctx.beginPath()
  ctx.ellipse(cx - 55 * s, cy - 50 * s, 8 * s, 11 * s, -0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + 55 * s, cy - 50 * s, 8 * s, 11 * s, 0.4, 0, Math.PI * 2)
  ctx.fill()

  return canvas
}

const resDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res')

Object.entries(sizes).forEach(([density, size]) => {
  const mipmapDir = path.join(resDir, `mipmap-${density}`)
  if (!fs.existsSync(mipmapDir)) fs.mkdirSync(mipmapDir, { recursive: true })

  const iconCanvas = drawCuteCatIcon(size)
  fs.writeFileSync(path.join(mipmapDir, 'ic_launcher.png'), iconCanvas.toBuffer('image/png'))

  const roundCanvas = drawCuteCatIcon(size)
  fs.writeFileSync(path.join(mipmapDir, 'ic_launcher_round.png'), roundCanvas.toBuffer('image/png'))

  if (density !== 'mdpi') {
    const fgCanvas = drawForeground(size)
    fs.writeFileSync(path.join(mipmapDir, 'ic_launcher_foreground.png'), fgCanvas.toBuffer('image/png'))
  }
})

const publicDir = path.join(__dirname, '..', 'public')
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true })
const pwaCanvas = drawCuteCatIcon(512)
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), pwaCanvas.toBuffer('image/png'))
const pwa192 = drawCuteCatIcon(192)
fs.writeFileSync(path.join(publicDir, 'icon-192.png'), pwa192.toBuffer('image/png'))

console.log('Cute cat dumbbell icons generated successfully!')
