import { useEffect, useRef } from 'react'

const NUM_STARS = 220
const NUM_SHOOTING = 3

export default function StarryBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId

    // Static stars
    const stars = Array.from({ length: NUM_STARS }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.2,
      alpha: Math.random() * 0.7 + 0.3,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleOffset: Math.random() * Math.PI * 2,
    }))

    // Nebula blobs for depth
    const nebulae = Array.from({ length: 4 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 200 + 100,
      hue: Math.random() * 60 + 220, // purple/blue range
      alpha: Math.random() * 0.06 + 0.02,
    }))

    // Shooting stars
    const createShooter = () => ({
      x: Math.random() * window.innerWidth * 0.7,
      y: Math.random() * window.innerHeight * 0.4,
      len: Math.random() * 180 + 80,
      speed: Math.random() * 12 + 8,
      angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
      alpha: 0,
      state: 'wait',
      waitTime: Math.random() * 300 + 60,
      timer: 0,
      tail: [],
    })

    const shooters = Array.from({ length: NUM_SHOOTING }, createShooter)

    let t = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      t++
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Deep space gradient background
      const bg = ctx.createRadialGradient(
        canvas.width * 0.5, canvas.height * 0.4, 0,
        canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.9
      )
      bg.addColorStop(0, '#0a0520')
      bg.addColorStop(0.5, '#030818')
      bg.addColorStop(1, '#000005')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Nebulae
      nebulae.forEach(n => {
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r)
        grad.addColorStop(0, `hsla(${n.hue}, 80%, 60%, ${n.alpha})`)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      })

      // Stars with twinkle
      stars.forEach(s => {
        const twinkle = Math.sin(t * s.twinkleSpeed + s.twinkleOffset) * 0.3
        const alpha = Math.max(0.1, s.alpha + twinkle)
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
        ctx.shadowBlur = s.r > 1.2 ? 6 : 0
        ctx.shadowColor = 'rgba(200, 220, 255, 0.8)'
        ctx.fill()
      })
      ctx.shadowBlur = 0

      // Shooting stars
      shooters.forEach((s, i) => {
        s.timer++

        if (s.state === 'wait') {
          if (s.timer >= s.waitTime) {
            s.state = 'active'
            s.timer = 0
            s.alpha = 1
          }
          return
        }

        if (s.state === 'active') {
          s.x += Math.cos(s.angle) * s.speed
          s.y += Math.sin(s.angle) * s.speed
          s.tail.push({ x: s.x, y: s.y })
          if (s.tail.length > 20) s.tail.shift()

          // Draw tail
          for (let j = 0; j < s.tail.length; j++) {
            const prog = j / s.tail.length
            const a = prog * s.alpha * 0.8
            ctx.beginPath()
            ctx.arc(s.tail[j].x, s.tail[j].y, 1.5 * prog, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(180, 220, 255, ${a})`
            ctx.shadowBlur = 8
            ctx.shadowColor = 'rgba(140, 200, 255, 0.9)'
            ctx.fill()
          }
          ctx.shadowBlur = 0

          // Head
          ctx.beginPath()
          ctx.arc(s.x, s.y, 2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`
          ctx.shadowBlur = 16
          ctx.shadowColor = 'rgba(150, 220, 255, 1)'
          ctx.fill()
          ctx.shadowBlur = 0

          s.alpha -= 0.025

          if (
            s.alpha <= 0 ||
            s.x > canvas.width + 50 ||
            s.y > canvas.height + 50
          ) {
            shooters[i] = createShooter()
          }
        }
      })

      animId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  )
}
