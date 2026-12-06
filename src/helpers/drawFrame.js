// Canvas compositing for photobooth frames. All sizes are in output pixels.
import { FRAME_SIZES } from '../constants/frameTemplates'

const COLORS = { paper: '#FFFDF9', navy: '#26384A', gold: '#B89E74', muted: '#6B655E' }

export async function loadFrameFonts() {
  if (!document.fonts?.load) return
  await Promise.allSettled([
    document.fonts.load('600 24px "Manrope"'),
    document.fonts.load('64px "Pinyon Script"'),
  ])
}

// Copies the current video frame, mirrored for the front camera so the photo matches the preview.
export function captureVideoFrame(video, mirrored) {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const ctx = canvas.getContext('2d')
  if (mirrored) {
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(video, 0, 0)
  return canvas
}

// object-fit: cover
function drawCover(ctx, src, x, y, w, h) {
  const scale = Math.max(w / src.width, h / src.height)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, x, y, w, h)
}

function text(ctx, value, x, y, { font, color, align = 'center', spacing = 0 }) {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
  ctx.fillText(value, x, y)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
}

function droplet(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx, cy - size)
  ctx.bezierCurveTo(cx + size * 0.9, cy - size * 0.1, cx + size * 0.7, cy + size * 0.8, cx, cy + size * 0.8)
  ctx.bezierCurveTo(cx - size * 0.7, cy + size * 0.8, cx - size * 0.9, cy - size * 0.1, cx, cy - size)
  ctx.moveTo(cx, cy - size * 0.15)
  ctx.lineTo(cx, cy + size * 0.5)
  ctx.moveTo(cx - size * 0.28, cy + size * 0.12)
  ctx.lineTo(cx + size * 0.28, cy + size * 0.12)
  ctx.stroke()
  ctx.restore()
}

// The Keepsake frame: an instant-photo card with a script caption.
export function renderFramedPhoto(source, { size = '4:5', babyName = '', dateText = '', overlay = true }) {
  const { width, height, caption } = FRAME_SIZES.find((f) => f.id === size) ?? FRAME_SIZES[0]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const margin = 64
  const photoBottom = height - caption

  ctx.fillStyle = COLORS.paper
  ctx.fillRect(0, 0, width, height)
  drawCover(ctx, source, margin, margin, width - margin * 2, photoBottom - margin)
  text(ctx, 'THE HOLY BAPTISM OF', width / 2, photoBottom + 90, { font: '600 24px Manrope, sans-serif', color: COLORS.muted, spacing: 7 })
  text(ctx, babyName, width / 2, photoBottom + 200, { font: '100px "Pinyon Script", cursive', color: COLORS.navy })
  text(ctx, dateText.toUpperCase(), width / 2, photoBottom + 272, { font: '600 24px Manrope, sans-serif', color: COLORS.muted, spacing: 7 })
  if (overlay) droplet(ctx, width - 108, photoBottom + 170, 30, COLORS.gold)
  return canvas
}

export function canvasToBlob(canvas, quality = 0.9) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create image'))), 'image/jpeg', quality),
  )
}
