import { useRef, useCallback } from 'react'
import { LandmarkSmoother } from '../lib/strokeSmoother'

// Neon color palette that shifts over time
const NEON_COLORS = [
  '#00ffff', // cyan
  '#ff00ff', // magenta
  '#7c4dff', // violet
  '#00ff88', // green
  '#ff6b35', // orange
  '#fff700', // yellow
]

let colorIndex = 0

export function useDrawing() {
  const currentStroke = useRef([])
  const allStrokes = useRef([]) // array of { points, color }
  const smoother = useRef(new LandmarkSmoother(0.28))
  const isDrawing = useRef(false)
  const strokeColor = useRef(NEON_COLORS[0])
  const lastPoint = useRef(null)

  const startStroke = useCallback((x, y) => {
    isDrawing.current = true
    strokeColor.current = NEON_COLORS[colorIndex % NEON_COLORS.length]
    colorIndex++
    smoother.current.reset()
    currentStroke.current = [{ x, y }]
    lastPoint.current = { x, y }
  }, [])

  const addPoint = useCallback((rawX, rawY) => {
    if (!isDrawing.current) return

    const smoothed = smoother.current.smooth({ x: rawX, y: rawY })

    // Minimum distance threshold to reduce jitter
    if (lastPoint.current) {
      const dx = smoothed.x - lastPoint.current.x
      const dy = smoothed.y - lastPoint.current.y
      if (Math.sqrt(dx * dx + dy * dy) < 2) return
    }

    currentStroke.current.push(smoothed)
    lastPoint.current = smoothed
  }, [])

  const endStroke = useCallback(() => {
    if (!isDrawing.current) return
    if (currentStroke.current.length > 2) {
      allStrokes.current.push({
        points: [...currentStroke.current],
        color: strokeColor.current,
      })
    }
    currentStroke.current = []
    isDrawing.current = false
    smoother.current.reset()
    lastPoint.current = null
  }, [])

  const clearStrokes = useCallback(() => {
    allStrokes.current = []
    currentStroke.current = []
    isDrawing.current = false
    smoother.current.reset()
    lastPoint.current = null
  }, [])

  const getStrokesBounds = useCallback(() => {
    const all = allStrokes.current.flatMap(s => s.points)
    if (all.length === 0) return { minX: 0, minY: 0, maxX: 100, maxY: 100 }
    const xs = all.map(p => p.x)
    const ys = all.map(p => p.y)
    return {
      minX: Math.min(...xs),
      minY: Math.min(...ys),
      maxX: Math.max(...xs),
      maxY: Math.max(...ys),
    }
  }, [])

  const hasStrokes = useCallback(() => allStrokes.current.length > 0, [])

  return {
    currentStroke,
    allStrokes,
    isDrawing,
    strokeColor,
    startStroke,
    addPoint,
    endStroke,
    clearStrokes,
    getStrokesBounds,
    hasStrokes,
  }
}
