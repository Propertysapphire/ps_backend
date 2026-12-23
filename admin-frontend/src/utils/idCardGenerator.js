function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawWrappedText(ctx, text, x, startY, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  if (!words.length) return startY

  const lines = []
  let current = words[0]
  for (let i = 1; i < words.length; i += 1) {
    const next = `${current} ${words[i]}`
    if (ctx.measureText(next).width <= maxWidth) {
      current = next
    } else {
      lines.push(current)
      current = words[i]
      if (lines.length >= maxLines - 1) break
    }
  }
  lines.push(current)

  let y = startY
  lines.slice(0, maxLines).forEach((line) => {
    ctx.fillText(line, x, y, maxWidth)
    y += lineHeight
  })
  return y
}

export async function generateIdCardDataUrl({ name, email, role }) {
  const width = 1024
  const height = 1440
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return '/assets/logo-mark.png'

  // Background
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width, height)

  // Top Sapphire Navy Banner
  ctx.fillStyle = '#102B50'
  ctx.fillRect(0, 0, width, 280)

  // Gold Accent Strip
  ctx.fillStyle = '#C6A15B'
  ctx.fillRect(0, 280, width, 16)

  // Brand Header Text
  ctx.fillStyle = '#E5C378'
  ctx.font = '700 32px Inter, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('PROPERTY SAPPHIRE', width / 2, 185)

  ctx.fillStyle = '#CBD5E1'
  ctx.font = '600 22px Inter, Arial, sans-serif'
  ctx.fillText('AUTHORIZED ACCESS PASS', width / 2, 230)

  // Logo Badge
  const logoSize = 230
  const logoX = (width - logoSize) / 2
  const logoY = 340
  ctx.fillStyle = '#FAF7F2'
  ctx.strokeStyle = '#E2D6C3'
  ctx.lineWidth = 4
  drawRoundedRect(ctx, logoX - 24, logoY - 24, logoSize + 48, logoSize + 48, 36)
  ctx.fill()
  ctx.stroke()

  const logo = await loadImage('/assets/logo-mark.png')
  if (logo) {
    ctx.drawImage(logo, logoX, logoY, logoSize, logoSize)
  }

  // Divider
  ctx.strokeStyle = '#E2E8F0'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(110, 650)
  ctx.lineTo(width - 110, 650)
  ctx.stroke()

  // Details Block
  const leftX = 110
  const maxTextWidth = width - 220

  // Name
  ctx.textAlign = 'left'
  ctx.fillStyle = '#9D7B38'
  ctx.font = '700 24px Inter, Arial, sans-serif'
  ctx.fillText('NAME', leftX, 725)

  ctx.fillStyle = '#102B50'
  ctx.font = '700 44px Inter, Arial, sans-serif'
  const afterNameY = drawWrappedText(ctx, name || 'Admin User', leftX, 780, maxTextWidth, 52, 2)

  // Email
  const emailLabelY = Math.max(855, afterNameY + 28)
  ctx.fillStyle = '#9D7B38'
  ctx.font = '700 24px Inter, Arial, sans-serif'
  ctx.fillText('EMAIL', leftX, emailLabelY)

  ctx.fillStyle = '#334155'
  ctx.font = '600 32px Inter, Arial, sans-serif'
  ctx.fillText(email || '', leftX, emailLabelY + 48, maxTextWidth)

  // Role
  const roleLabelY = emailLabelY + 125
  ctx.fillStyle = '#9D7B38'
  ctx.font = '700 24px Inter, Arial, sans-serif'
  ctx.fillText('ROLE', leftX, roleLabelY)

  const roleText = String(role || 'admin').toUpperCase()
  ctx.fillStyle = '#102B50'
  drawRoundedRect(ctx, leftX, roleLabelY + 20, 280, 62, 16)
  ctx.fill()

  ctx.fillStyle = '#E5C378'
  ctx.font = '700 28px Inter, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(roleText, leftX + 140, roleLabelY + 61)

  // Welcome Back Footer
  ctx.fillStyle = '#FDF8ED'
  ctx.fillRect(0, height - 180, width, 180)
  ctx.fillStyle = '#C6A15B'
  ctx.fillRect(0, height - 180, width, 8)

  ctx.fillStyle = '#102B50'
  ctx.font = '700 46px Inter, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('Welcome Back!', width / 2, height - 92)

  ctx.fillStyle = '#64748B'
  ctx.font = '500 24px Inter, Arial, sans-serif'
  ctx.fillText('Session verified & active', width / 2, height - 46)

  return canvas.toDataURL('image/png')
}
