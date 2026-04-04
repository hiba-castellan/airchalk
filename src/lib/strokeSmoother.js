// Exponential moving average for landmark smoothing
export class LandmarkSmoother {
  constructor(alpha = 0.35) {
    this.alpha = alpha
    this.smoothed = null
  }

  smooth(point) {
    if (!this.smoothed) {
      this.smoothed = { x: point.x, y: point.y }
      return this.smoothed
    }
    this.smoothed = {
      x: this.alpha * point.x + (1 - this.alpha) * this.smoothed.x,
      y: this.alpha * point.y + (1 - this.alpha) * this.smoothed.y,
    }
    return { ...this.smoothed }
  }

  reset() {
    this.smoothed = null
  }
}

// Catmull-Rom spline — converts raw points into silky smooth curves
export function catmullRomPoints(points, tension = 0.5, numSegments = 16) {
  if (points.length < 2) return points
  if (points.length === 2) return points

  const result = []

  // Duplicate endpoints for spline math
  const pts = [points[0], ...points, points[points.length - 1]]

  for (let i = 1; i < pts.length - 2; i++) {
    const p0 = pts[i - 1]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2]

    for (let t = 0; t <= 1; t += 1 / numSegments) {
      const t2 = t * t
      const t3 = t2 * t

      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3)

      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)

      result.push({ x, y })
    }
  }

  result.push(points[points.length - 1])
  return result
}

// Draw a smooth neon stroke on canvas
export function drawNeonStroke(ctx, points, color = '#00ffff', width = 3, alpha = 1) {
  if (points.length < 2) return

  const smooth = catmullRomPoints(points)

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Outer glow
  ctx.shadowBlur = 24
  ctx.shadowColor = color
  ctx.strokeStyle = color
  ctx.lineWidth = width + 2
  ctx.globalAlpha = alpha * 0.3

  ctx.beginPath()
  ctx.moveTo(smooth[0].x, smooth[0].y)
  for (let i = 1; i < smooth.length; i++) {
    ctx.lineTo(smooth[i].x, smooth[i].y)
  }
  ctx.stroke()

  // Core glow
  ctx.shadowBlur = 12
  ctx.lineWidth = width
  ctx.globalAlpha = alpha * 0.7

  ctx.beginPath()
  ctx.moveTo(smooth[0].x, smooth[0].y)
  for (let i = 1; i < smooth.length; i++) {
    ctx.lineTo(smooth[i].x, smooth[i].y)
  }
  ctx.stroke()

  // Bright core
  ctx.shadowBlur = 4
  ctx.lineWidth = width * 0.5
  ctx.globalAlpha = alpha
  ctx.strokeStyle = '#ffffff'

  ctx.beginPath()
  ctx.moveTo(smooth[0].x, smooth[0].y)
  for (let i = 1; i < smooth.length; i++) {
    ctx.lineTo(smooth[i].x, smooth[i].y)
  }
  ctx.stroke()

  ctx.restore()
}
