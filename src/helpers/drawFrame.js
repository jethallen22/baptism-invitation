// Canvas compositing for photobooth frames. All sizes are in output pixels.

const COLORS = { ivory: '#FAF8F3', paper: '#FFFDF9', navy: '#26384A', gold: '#B89E74', muted: '#6B655E', dusty: '#A9BBCB' }

export async function loadFrameFonts() {
  if (!document.fonts?.load) return
  await Promise.allSettled([
    document.fonts.load('400 64px "Cormorant Garamond"'),
    document.fonts.load('italic 400 64px "Cormorant Garamond"'),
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

function corners(ctx, x, y, w, h, color, inset = 28, len = 70) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  for (const [cx, cy, dx, dy] of [
    [x + inset, y + inset, 1, 1],
    [x + w - inset, y + inset, -1, 1],
    [x + inset, y + h - inset, 1, -1],
    [x + w - inset, y + h - inset, -1, -1],
  ]) {
    ctx.moveTo(cx, cy + dy * len)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx + dx * len, cy)
  }
  ctx.stroke()
  ctx.restore()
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

const TEMPLATES = {
  ivory: { width: 1200, height: 1640 },
  polaroid: { width: 1200, height: 1480 },
  water: { width: 1200, height: 1500 },
}

export function renderFramedPhoto(source, { template = 'ivory', babyName = '', dateText = '', overlay = true }) {
  const { width, height } = TEMPLATES[template] ?? TEMPLATES.ivory
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (template === 'polaroid') {
    ctx.fillStyle = COLORS.paper
    ctx.fillRect(0, 0, width, height)
    drawCover(ctx, source, 70, 70, 1060, 1060)
    text(ctx, babyName, width / 2, 1290, { font: '110px "Pinyon Script", cursive', color: COLORS.navy })
    text(ctx, dateText.toUpperCase(), width / 2, 1370, { font: '600 26px Manrope, sans-serif', color: COLORS.muted, spacing: 8 })
    if (overlay) droplet(ctx, width - 120, 1300, 34, COLORS.gold)
  } else if (template === 'water') {
    drawCover(ctx, source, 0, 0, width, height)
    const shade = ctx.createLinearGradient(0, height * 0.5, 0, height)
    shade.addColorStop(0, 'rgba(38,56,74,0)')
    shade.addColorStop(1, 'rgba(38,56,74,0.82)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, width, height)
    const light = ctx.createRadialGradient(width * 0.15, 0, 0, width * 0.15, 0, width * 0.9)
    light.addColorStop(0, 'rgba(250,248,243,0.45)')
    light.addColorStop(1, 'rgba(250,248,243,0)')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, width, height)
    if (overlay) {
      ctx.save()
      ctx.strokeStyle = 'rgba(250,248,243,0.35)'
      ctx.lineWidth = 2
      for (let r = 120; r <= 520; r += 100) {
        ctx.beginPath()
        ctx.ellipse(width - 80, height - 60, r, r * 0.32, 0, Math.PI, Math.PI * 2)
        ctx.stroke()
      }
      ctx.restore()
    }
    text(ctx, babyName, 90, height - 170, { font: 'italic 400 120px "Cormorant Garamond", serif', color: COLORS.ivory, align: 'left' })
    text(ctx, `BAPTISM · ${dateText.toUpperCase()}`, 96, height - 100, {
      font: '600 26px Manrope, sans-serif',
      color: 'rgba(250,248,243,0.85)',
      align: 'left',
      spacing: 7,
    })
  } else {
    ctx.fillStyle = COLORS.ivory
    ctx.fillRect(0, 0, width, height)
    drawCover(ctx, source, 60, 60, 1080, 1350)
    if (overlay) corners(ctx, 60, 60, 1080, 1350, 'rgba(250,248,243,0.9)')
    ctx.fillStyle = COLORS.gold
    ctx.fillRect(width / 2 - 60, 1452, 120, 2)
    text(ctx, babyName, width / 2, 1540, { font: '400 76px "Cormorant Garamond", serif', color: COLORS.navy })
    text(ctx, `BAPTISM · ${dateText.toUpperCase()}`, width / 2, 1592, {
      font: '600 24px Manrope, sans-serif',
      color: COLORS.muted,
      spacing: 7,
    })
  }
  return canvas
}

export function canvasToBlob(canvas, quality = 0.9) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create image'))), 'image/jpeg', quality),
  )
}
