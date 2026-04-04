import { useEffect, useRef, useState } from 'react'
import { getAnimation } from '../data/objectAnimations'

function useObjectAnimation(config, x, y, canvasW, canvasH) {
  const posRef = useRef({ x, y })
  const velRef = useRef({
    x: (Math.random() - 0.5) * config.speed * 2,
    y: (Math.random() - 0.5) * config.speed * 0.5,
  })
  const [pos, setPos] = useState({ x, y })
  const [angle, setAngle] = useState(0)
  const frameRef = useRef(0)
  const animRef = useRef(null)

  useEffect(() => {
    let t = 0
    const behavior = config.behavior

    const tick = () => {
      t++
      const p = posRef.current
      const v = velRef.current
      let nx = p.x, ny = p.y, na = angle

      switch (behavior) {
        case 'swim':
        case 'fly':
        case 'drive':
        case 'sail': {
          nx = p.x + v.x * config.speed
          ny = p.y + Math.sin(t * 0.03) * config.speed * 0.4
          na = v.x > 0 ? 0 : Math.PI
          if (nx > canvasW + 60) { nx = -60; ny = Math.random() * canvasH }
          if (nx < -60) { nx = canvasW + 60; ny = Math.random() * canvasH }
          break
        }
        case 'float':
        case 'hover': {
          nx = p.x + Math.sin(t * 0.02) * config.speed * 0.8
          ny = p.y + Math.cos(t * 0.015) * config.speed * 0.6
          break
        }
        case 'bounce': {
          nx = p.x + v.x * config.speed
          ny = p.y + v.y * config.speed
          if (nx < 20 || nx > canvasW - 20) v.x *= -1
          if (ny < 20 || ny > canvasH - 20) v.y *= -1
          break
        }
        case 'orbit': {
          const cx = canvasW / 2, cy = canvasH / 2
          const r = Math.min(canvasW, canvasH) * 0.3
          const speed = config.speed * 0.008
          nx = cx + Math.cos(t * speed) * r
          ny = cy + Math.sin(t * speed) * r * 0.5
          na = t * speed + Math.PI / 2
          break
        }
        case 'launch':
        case 'shoot': {
          ny = p.y - config.speed * 1.5
          if (ny < -60) { ny = canvasH + 60; nx = Math.random() * canvasW }
          break
        }
        case 'spin':
        case 'twinkle': {
          nx = p.x + Math.sin(t * 0.01) * 30
          ny = p.y + Math.cos(t * 0.013) * 20
          na = t * config.speed * 0.03
          break
        }
        case 'sway': {
          nx = p.x + Math.sin(t * 0.02) * config.speed * 1.5
          ny = p.y
          na = Math.sin(t * 0.02) * 0.1
          break
        }
        case 'drift': {
          nx = p.x + config.speed * 0.3
          ny = p.y + Math.sin(t * 0.01) * 0.5
          if (nx > canvasW + 80) nx = -80
          break
        }
        case 'wander': {
          if (t % 90 === 0) {
            v.x = (Math.random() - 0.5) * config.speed * 2
            v.y = (Math.random() - 0.5) * config.speed
          }
          nx = Math.max(20, Math.min(canvasW - 20, p.x + v.x))
          ny = Math.max(20, Math.min(canvasH - 20, p.y + v.y))
          break
        }
        case 'gallop': {
          nx = p.x + v.x * config.speed
          ny = p.y + Math.abs(Math.sin(t * 0.15)) * -config.speed * 0.5
          if (nx > canvasW + 60) { nx = -60; ny = Math.random() * canvasH }
          if (nx < -60) { nx = canvasW + 60 }
          break
        }
        case 'slither': {
          nx = p.x + config.speed
          ny = p.y + Math.sin(t * 0.08) * config.speed * 2
          na = Math.sin(t * 0.08) * 0.5
          if (nx > canvasW + 60) nx = -60
          break
        }
        case 'flutter': {
          nx = p.x + Math.sin(t * 0.04) * config.speed * 3
          ny = p.y - Math.abs(Math.cos(t * 0.06)) * config.speed
          if (ny < 20) velRef.current.y = Math.abs(v.y)
          if (ny > canvasH - 20) velRef.current.y = -Math.abs(v.y)
          break
        }
        case 'bloom':
        case 'pulse': {
          nx = p.x + Math.sin(t * 0.01) * 5
          ny = p.y + Math.cos(t * 0.013) * 5
          na = Math.sin(t * 0.02) * 0.05
          break
        }
        default: {
          nx = p.x + Math.sin(t * 0.02) * config.speed
          ny = p.y + Math.cos(t * 0.015) * config.speed * 0.6
        }
      }

      posRef.current = { x: nx, y: ny }
      frameRef.current = t
      setPos({ x: nx, y: ny })
      setAngle(na)
      animRef.current = requestAnimationFrame(tick)
    }

    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [config, canvasW, canvasH])

  return { pos, angle }
}

export default function DrawingObject({ object, canvasW, canvasH, onHandNear, handPos }) {
  const config = getAnimation(object.label)
  const { pos, angle } = useObjectAnimation(config, object.x, object.y, canvasW, canvasH)
  const [isNear, setIsNear] = useState(false)
  const [born, setBorn] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setBorn(true), 50)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!handPos) { setIsNear(false); return }
    const dx = handPos.x - pos.x
    const dy = handPos.y - pos.y
    const d = Math.sqrt(dx * dx + dy * dy)
    setIsNear(d < 120)
  }, [handPos, pos])

  // Wobble scale
  const wobbleScale = config.wobble
    ? 1 + Math.sin(Date.now() * 0.003) * 0.05
    : 1

  const scale = isNear ? 1.4 : born ? 1 : 0
  const nearOffset = isNear ? {
    x: pos.x + (pos.x - (handPos?.x || pos.x)) * 0.3,
    y: pos.y + (pos.y - (handPos?.y || pos.y)) * 0.3,
  } : pos

  return (
    <div
      style={{
        position: 'absolute',
        left: nearOffset.x,
        top: nearOffset.y,
        transform: `translate(-50%, -50%) rotate(${angle}rad) scale(${scale * wobbleScale})`,
        transition: born ? 'transform 0.15s ease-out' : 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        zIndex: 10,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      {/* Glow halo */}
      <div style={{
        position: 'absolute',
        inset: '-20px',
        borderRadius: '50%',
        background: `radial-gradient(circle, ${config.glowColor}33 0%, transparent 70%)`,
        animation: 'pulse-glow 2s ease-in-out infinite',
      }} />

      {/* Emoji entity */}
      <div style={{
        fontSize: isNear ? '3rem' : '2.4rem',
        filter: `drop-shadow(0 0 12px ${config.glowColor}) drop-shadow(0 0 24px ${config.glowColor}88)`,
        transition: 'font-size 0.2s ease',
        position: 'relative',
        zIndex: 1,
      }}>
        {config.emoji}
      </div>

      {/* Witty label */}
      {isNear && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          whiteSpace: 'nowrap',
          marginTop: '6px',
          padding: '4px 10px',
          background: 'rgba(0,0,0,0.7)',
          border: `1px solid ${config.glowColor}66`,
          borderRadius: '20px',
          color: config.glowColor,
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '0.65rem',
          fontStyle: 'italic',
          backdropFilter: 'blur(8px)',
        }}>
          {config.label}
        </div>
      )}
    </div>
  )
}
