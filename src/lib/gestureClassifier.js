// Gesture detection from MediaPipe hand landmarks
// Landmark indices: https://mediapipe.dev/solutions/hands

export const GESTURES = {
  DRAW: 'DRAW',           // index finger extended, others curled
  FIST: 'FIST',           // all fingers curled
  OPEN: 'OPEN',           // all 5 fingers extended (done gesture)
  PINCH: 'PINCH',         // thumb + index close together
  IDLE: 'IDLE',
}

function dist(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}

function isFingerExtended(landmarks, tipIdx, pipIdx, mcpIdx) {
  const tip = landmarks[tipIdx]
  const pip = landmarks[pipIdx]
  const mcp = landmarks[mcpIdx]
  // Finger is extended if tip is further from wrist than pip
  return dist(tip, landmarks[0]) > dist(pip, landmarks[0]) &&
         tip.y < pip.y - 0.01
}

function isThumbExtended(landmarks) {
  const tip = landmarks[4]
  const ip = landmarks[3]
  return dist(tip, landmarks[0]) > dist(ip, landmarks[0])
}

export function detectGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) return GESTURES.IDLE

  const index = isFingerExtended(landmarks, 8, 6, 5)
  const middle = isFingerExtended(landmarks, 12, 10, 9)
  const ring = isFingerExtended(landmarks, 16, 14, 13)
  const pinky = isFingerExtended(landmarks, 20, 18, 17)
  const thumb = isThumbExtended(landmarks)

  // Pinch: thumb tip close to index tip
  const pinchDist = dist(landmarks[4], landmarks[8])
  if (pinchDist < 0.06) return GESTURES.PINCH

  // All 5 fingers open = DONE gesture
  if (index && middle && ring && pinky && thumb) return GESTURES.OPEN

  // Index only = DRAW
  if (index && !middle && !ring && !pinky) return GESTURES.DRAW

  // All curled = FIST
  if (!index && !middle && !ring && !pinky) return GESTURES.FIST

  return GESTURES.IDLE
}

export function getPinchMidpoint(landmarks) {
  const thumb = landmarks[4]
  const index = landmarks[8]
  return {
    x: (thumb.x + index.x) / 2,
    y: (thumb.y + index.y) / 2,
  }
}

export function getIndexTip(landmarks) {
  return landmarks[8]
}
