import { useRef, useEffect, useCallback, useState } from 'react'
import { useHandGestures } from '../hooks/useHandGestures'
import { useDrawing } from '../hooks/useDrawing'
import { useGemini } from '../hooks/useGemini'
import { drawNeonStroke } from '../lib/strokeSmoother'
import { getAnimation } from '../data/objectAnimations'
import { GESTURES } from '../lib/gestureClassifier'
import DrawingObject from './DrawingObject'
import HUD from './UI/HUD'

// Chalk dust particle system
class Particle {
  constructor(x, y, color) {
    this.x = x
    this.y = y
    this.vx = (Math.random() - 0.5) * 3
    this.vy = (Math.random() - 0.5) * 3 - 1
    this.alpha = Math.random() * 0.6 + 0.3
    this.r = Math.random() * 3 + 1
    this.color = color
    this.life = 1
    this.decay = Math.random() * 0.04 + 0.02
  }
  update() {
    this.x += this.vx
    this.y += this.vy
    this.vy += 0.05
    this.life -= this.decay
    this.alpha = this.life * 0.7
  }
  draw(ctx) {
    ctx.save()
    ctx.globalAlpha = this.alpha
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.shadowBlur = 6
    ctx.shadowColor = this.color
    ctx.fill()
    ctx.restore()
  }
  isDead() { return this.life <= 0 }
}

// Morph transition overlay
function MorphOverlay({ bounds, onDone }) {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const ctx = canvas.getContext('2d')
    let t = 0
    let animId

    const draw = () => {
      t++
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const { minX, minY, maxX, maxY } = bounds
      const cx = (minX + maxX) / 2
      const cy = (minY + maxY) / 2
      const r = Math.max((maxX - minX), (maxY - minY)) * 0.6

      // Expanding ring
      const progress = t / 40
      const ringR = r * progress * 2
      const alpha = Math.max(0, 1 - progress)

      // Rainbow ring
      for (let i = 0; i < 360; i += 3) {
        const angle = (i / 360) * Math.PI * 2
        const x = cx + Math.cos(angle) * ringR
        const y = cy + Math.sin(angle) * ringR
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${(i + t * 5) % 360}, 100%, 70%, ${alpha})`
        ctx.shadowBlur = 12
        ctx.shadowColor = `hsl(${(i + t * 5) % 360}, 100%, 70%)`
        ctx.fill()
      }
      ctx.shadowBlur = 0

      // Center flash
      if (t < 20) {
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        grad.addColorStop(0, `rgba(255,255,255,${(1 - t / 20) * 0.5})`)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      if (t >= 50) {
        onDone?.()
        return
      }
      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(animId)
  }, [])

  return (
    <canvas ref={canvasRef} style={{
      position: 'fixed', inset: 0, zIndex: 50, pointerEvents: 'none'
    }} />
  )
}

export default function Canvas({ stream }) {
  const drawCanvasRef = useRef(null)
  const videoRef = useRef(null)
  const particlesRef = useRef([])
  const handPosRef = useRef(null)
  const lastGestureRef = useRef(GESTURES.IDLE)
  const pauseTimerRef = useRef(null)
  const animFrameRef = useRef(null)
  const isMorphing = useRef(false)

  const [objects, setObjects] = useState([])
  const [status, setStatus] = useState('idle')
  const [morphBounds, setMorphBounds] = useState(null)
  const [lastRecognized, setLastRecognized] = useState(null)
  const [handPos, setHandPos] = useState(null)

  const {
    currentStroke, allStrokes, isDrawing,
    strokeColor, startStroke, addPoint, endStroke,
    clearStrokes, getStrokesBounds, hasStrokes
  } = useDrawing()

  const { recognizeSketch } = useGemini()

  // Trigger AI recognition
  const triggerRecognition = useCallback(async () => {
    if (isMorphing.current || !hasStrokes()) return
    isMorphing.current = true
    setStatus('recognizing')

    const bounds = getStrokesBounds()
    const cx = (bounds.minX + bounds.maxX) / 2
    const cy = (bounds.minY + bounds.maxY) / 2

    let recognizedLabel = null
    let wittyLabel = null

    try {
      const result = await recognizeSketch(drawCanvasRef.current, bounds)
      if (result?.object && result.object !== 'unknown') {
        recognizedLabel = result.object
        wittyLabel = result.label || getAnimation(result.object).label
      }
    } catch (e) {
      console.warn('AI failed, using fallback')
    }

    // Fallback: pick random from known objects
    if (!recognizedLabel) {
      const fallbacks = ['fish', 'bird', 'star', 'cloud', 'cat', 'rocket', 'flower']
      recognizedLabel = fallbacks[Math.floor(Math.random() * fallbacks.length)]
      wittyLabel = getAnimation(recognizedLabel).label
      setStatus('error')
    } else {
      setStatus('done')
    }

    // Morph animation
    setMorphBounds(bounds)
    setLastRecognized(wittyLabel)
    setTimeout(() => setLastRecognized(null), 4000)

    // After morph, spawn object
    setTimeout(() => {
      setObjects(prev => [...prev, {
        id: Date.now(),
        label: recognizedLabel,
        x: cx,
        y: cy,
      }])
      clearStrokes()
      setMorphBounds(null)
      isMorphing.current = false
      setStatus('idle')
    }, 800)
  }, [hasStrokes, getStrokesBounds, recognizeSketch, clearStrokes])

  // Gesture handler
  const handleGesture = useCallback(({ gesture, point, landmarks }) => {
    if (!point && gesture !== GESTURES.OPEN && gesture !== GESTURES.FIST && gesture !== GESTURES.IDLE) return

    const screenX = point?.x ?? 0
    const screenY = point?.y ?? 0

    handPosRef.current = point
    setHandPos(point ? { x: screenX, y: screenY } : null)

    // Pause-to-recognize timer (3 seconds of no drawing)
    if (gesture !== GESTURES.DRAW) {
      if (pauseTimerRef.current === null && hasStrokes() && !isMorphing.current) {
        pauseTimerRef.current = setTimeout(() => {
          if (hasStrokes() && !isMorphing.current) triggerRecognition()
          pauseTimerRef.current = null
        }, 3000)
      }
    } else {
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current)
        pauseTimerRef.current = null
      }
    }

    // Drawing
    if (gesture === GESTURES.DRAW) {
      if (!isDrawing.current) {
        startStroke(screenX, screenY)
        setStatus('drawing')
      } else {
        addPoint(screenX, screenY)
      }
      // Spawn chalk dust particles
      if (Math.random() < 0.4) {
        for (let i = 0; i < 3; i++) {
          particlesRef.current.push(new Particle(
            screenX + (Math.random() - 0.5) * 10,
            screenY + (Math.random() - 0.5) * 10,
            strokeColor.current
          ))
        }
      }
    } else if (gesture === GESTURES.FIST || gesture === GESTURES.IDLE) {
      if (isDrawing.current) endStroke()
    }

    // Open hand = done gesture, immediate recognition
    if (gesture === GESTURES.OPEN && lastGestureRef.current !== GESTURES.OPEN) {
      if (hasStrokes() && !isMorphing.current) {
        if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current)
        pauseTimerRef.current = null
        triggerRecognition()
      }
    }

    lastGestureRef.current = gesture
  }, [startStroke, addPoint, endStroke, isDrawing, strokeColor, hasStrokes, triggerRecognition])

  // Landmarks for hand visualization
  const landmarksRef = useRef(null)
  const handleLandmarks = useCallback((lm) => { landmarksRef.current = lm }, [])

  useHandGestures({ videoRef, stream, onGesture: handleGesture, onLandmarks: handleLandmarks })

  // Main render loop
  useEffect(() => {
    const canvas = drawCanvasRef.current
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', resize)

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw committed strokes
      allStrokes.current.forEach(stroke => {
        drawNeonStroke(ctx, stroke.points, stroke.color, 3)
      })

      // Draw current live stroke
      if (currentStroke.current.length > 1) {
        drawNeonStroke(ctx, currentStroke.current, strokeColor.current, 3)
      }

      // Particles
      particlesRef.current = particlesRef.current.filter(p => {
        p.update()
        p.draw(ctx)
        return !p.isDead()
      })

      // Hand skeleton — chalk dust aura
      const lm = landmarksRef.current
      if (lm) {
        const w = canvas.width, h = canvas.height

        // Draw joints and bones
        const CONNECTIONS = [
          [0,1],[1,2],[2,3],[3,4],       // thumb
          [0,5],[5,6],[6,7],[7,8],       // index
          [0,9],[9,10],[10,11],[11,12],  // middle
          [0,13],[13,14],[14,15],[15,16],// ring
          [0,17],[17,18],[18,19],[19,20],// pinky
          [5,9],[9,13],[13,17],          // palm
        ]

        // Bones
        CONNECTIONS.forEach(([a, b]) => {
          const pa = lm[a], pb = lm[b]
          const x1 = (1 - pa.x) * w, y1 = pa.y * h
          const x2 = (1 - pb.x) * w, y2 = pb.y * h
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
          ctx.lineWidth = 1.5
          ctx.shadowBlur = 0
          ctx.stroke()
        })

        // Chalk dust particles around fingertips
        const FINGERTIPS = [4, 8, 12, 16, 20]
        const iridHue = (Date.now() * 0.08) % 360
        FINGERTIPS.forEach((idx, fi) => {
          const lmpt = lm[idx]
          const px = (1 - lmpt.x) * w
          const py = lmpt.y * h
          const hue = (iridHue + fi * 40) % 360

          // Dust cloud
          for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + Date.now() * 0.002
            const r = 10 + Math.sin(Date.now() * 0.004 + i) * 5
            ctx.beginPath()
            ctx.arc(
              px + Math.cos(angle) * r,
              py + Math.sin(angle) * r,
              2.5, 0, Math.PI * 2
            )
            ctx.fillStyle = `hsla(${hue}, 100%, 75%, 0.35)`
            ctx.shadowBlur = 8
            ctx.shadowColor = `hsl(${hue}, 100%, 70%)`
            ctx.fill()
          }

          // Core dot
          ctx.beginPath()
          ctx.arc(px, py, 4, 0, Math.PI * 2)
          ctx.fillStyle = `hsla(${hue}, 100%, 85%, 0.8)`
          ctx.shadowBlur = 16
          ctx.shadowColor = `hsl(${hue}, 100%, 70%)`
          ctx.fill()
          ctx.shadowBlur = 0
        })
      }

      animFrameRef.current = requestAnimationFrame(render)
    }

    render()
    return () => {
      cancelAnimationFrame(animFrameRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <>
      {/* Hidden video for MediaPipe */}
      <video
        ref={videoRef}
        style={{ position: 'fixed', opacity: 0, pointerEvents: 'none', width: 1, height: 1 }}
        playsInline
        muted
      />

      {/* Drawing canvas */}
      <canvas
        ref={drawCanvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 5,
          pointerEvents: 'none',
        }}
      />

      {/* Animated objects */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 10, pointerEvents: 'none' }}>
        {objects.map(obj => (
          <DrawingObject
            key={obj.id}
            object={obj}
            canvasW={window.innerWidth}
            canvasH={window.innerHeight}
            handPos={handPos}
          />
        ))}
      </div>

      {/* Morph transition */}
      {morphBounds && (
        <MorphOverlay
          bounds={morphBounds}
          onDone={() => {}}
        />
      )}

      {/* HUD */}
      <HUD
        status={status}
        gesture={lastGestureRef.current}
        objectCount={objects.length}
        lastRecognized={lastRecognized}
      />
    </>
  )
}
