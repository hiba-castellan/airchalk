import { useRef, useEffect, useCallback } from 'react'
import { detectGesture, getPinchMidpoint, getIndexTip, GESTURES } from '../lib/gestureClassifier'
import { LandmarkSmoother } from '../lib/strokeSmoother'

// Load MediaPipe via CDN script tag — npm package doesn't support ESM dynamic import
function loadMediaPipeScript() {
  return new Promise((resolve, reject) => {
    if (window.Hands) { resolve(); return }

    const scripts = [
      'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js',
      'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
      'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js',
    ]

    let loaded = 0
    scripts.forEach((src) => {
      // Skip if already loaded
      if (document.querySelector(`script[src="${src}"]`)) {
        loaded++
        if (loaded === scripts.length) resolve()
        return
      }
      const s = document.createElement('script')
      s.src = src
      s.crossOrigin = 'anonymous'
      s.onload = () => {
        loaded++
        if (loaded === scripts.length) resolve()
      }
      s.onerror = () => reject(new Error(`Failed to load ${src}`))
      document.head.appendChild(s)
    })
  })
}

export function useHandGestures({ videoRef, stream, onGesture, onLandmarks }) {
  const handsRef = useRef(null)
  const indexSmoother = useRef(new LandmarkSmoother(0.28))
  const pinchSmoother = useRef(new LandmarkSmoother(0.28))
  const lastGesture = useRef(GESTURES.IDLE)
  const isInitialized = useRef(false)
  const rafRef = useRef(null)

  const processResults = useCallback((results) => {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      if (lastGesture.current !== GESTURES.IDLE) {
        lastGesture.current = GESTURES.IDLE
        onGesture?.({ gesture: GESTURES.IDLE, point: null, landmarks: null })
      }
      onLandmarks?.(null)
      return
    }

    const landmarks = results.multiHandLandmarks[0]
    onLandmarks?.(landmarks)

    const gesture = detectGesture(landmarks)
    let point = null

    if (gesture === GESTURES.DRAW) {
      const raw = getIndexTip(landmarks)
      const smoothed = indexSmoother.current.smooth({
        x: (1 - raw.x) * window.innerWidth,
        y: raw.y * window.innerHeight,
      })
      point = smoothed
    } else if (gesture === GESTURES.PINCH) {
      const raw = getPinchMidpoint(landmarks)
      const smoothed = pinchSmoother.current.smooth({
        x: (1 - raw.x) * window.innerWidth,
        y: raw.y * window.innerHeight,
      })
      point = smoothed
      indexSmoother.current.reset()
    } else {
      indexSmoother.current.reset()
    }

    onGesture?.({ gesture, point, landmarks })
    lastGesture.current = gesture
  }, [onGesture, onLandmarks])

  useEffect(() => {
    if (!stream || !videoRef.current || isInitialized.current) return
    isInitialized.current = true

    const video = videoRef.current
    video.srcObject = stream
    video.onloadedmetadata = () => video.play().catch(console.error)

    const init = async () => {
      try {
        await loadMediaPipeScript()

        // window.Hands is now available from CDN script
        const hands = new window.Hands({
          locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        })

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.72,
          minTrackingConfidence: 0.6,
        })

        hands.onResults(processResults)
        handsRef.current = hands

        const sendFrame = async () => {
          if (handsRef.current && video.readyState >= 2) {
            try {
              await handsRef.current.send({ image: video })
            } catch (_) {}
          }
          rafRef.current = requestAnimationFrame(sendFrame)
        }

        if (!video.paused && video.readyState >= 2) {
          sendFrame()
        } else {
          video.addEventListener('playing', sendFrame, { once: true })
        }

      } catch (err) {
        console.error('MediaPipe init error:', err)
      }
    }

    init()

    return () => {
      cancelAnimationFrame(rafRef.current)
      handsRef.current?.close?.()
      isInitialized.current = false
    }
  }, [stream, videoRef, processResults])
}
