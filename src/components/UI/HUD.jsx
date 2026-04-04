import { useEffect, useState } from 'react'

const GESTURE_HINTS = [
  { icon: '☝️', text: 'Point to draw' },
  { icon: '✋', text: 'Open hand when done' },
  { icon: '🤏', text: 'Pinch to move objects' },
  { icon: '✊', text: 'Fist to stop drawing' },
]

const STATUS_COLORS = {
  idle: '#7c4dff',
  drawing: '#00ffff',
  recognizing: '#ff6b35',
  done: '#00ff88',
  error: '#ff4444',
}

export default function HUD({ status, gesture, objectCount, lastRecognized }) {
  const [shimmer, setShimmer] = useState(0)
  const [showHints, setShowHints] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setShimmer(s => (s + 1) % 360)
    }, 30)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (objectCount > 0) {
      const t = setTimeout(() => setShowHints(false), 5000)
      return () => clearTimeout(t)
    }
  }, [objectCount])

  const statusColor = STATUS_COLORS[status] || STATUS_COLORS.idle

  const iridescent = `hsl(${shimmer}, 80%, 70%)`
  const iridescent2 = `hsl(${(shimmer + 60) % 360}, 80%, 70%)`
  const iridescent3 = `hsl(${(shimmer + 120) % 360}, 80%, 70%)`

  return (
    <>
      {/* Top header */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '20px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)',
        backdropFilter: 'blur(2px)',
        pointerEvents: 'none',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: `linear-gradient(135deg, ${iridescent}, ${iridescent2}, ${iridescent3})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            boxShadow: `0 0 20px ${iridescent}66`,
          }}>
            ✦
          </div>
          <div>
            <div style={{
              fontFamily: "'Unbounded', sans-serif",
              fontWeight: 700,
              fontSize: '1.1rem',
              background: `linear-gradient(90deg, ${iridescent}, ${iridescent2}, ${iridescent3})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '0.05em',
            }}>
              AirChalk
            </div>
            <div style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '0.62rem',
              color: 'rgba(255,255,255,0.4)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}>
              Draw in the stars
            </div>
          </div>
        </div>

        {/* Status pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          borderRadius: '100px',
          background: 'rgba(0,0,0,0.5)',
          border: `1px solid ${statusColor}44`,
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: statusColor,
            boxShadow: `0 0 10px ${statusColor}`,
            animation: status === 'drawing' || status === 'recognizing' ? 'pulse-dot 1s infinite' : 'none',
          }} />
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '0.72rem',
            color: statusColor,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            fontWeight: 400,
          }}>
            {status === 'idle' && 'Ready'}
            {status === 'drawing' && 'Drawing...'}
            {status === 'recognizing' && 'Thinking...'}
            {status === 'done' && `${objectCount} alive`}
            {status === 'error' && 'AI offline'}
          </span>
        </div>

        {/* Object count badge */}
        {objectCount > 0 && (
          <div style={{
            fontFamily: "'Unbounded', sans-serif",
            fontSize: '0.7rem',
            color: 'rgba(255,255,255,0.5)',
          }}>
            {objectCount} {objectCount === 1 ? 'entity' : 'entities'}
          </div>
        )}
      </div>

      {/* Last recognized label */}
      {lastRecognized && (
        <div style={{
          position: 'fixed',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 100,
          padding: '10px 24px',
          borderRadius: '100px',
          background: 'rgba(0,0,0,0.7)',
          border: `1px solid ${iridescent}55`,
          backdropFilter: 'blur(16px)',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '0.85rem',
          color: iridescent,
          fontStyle: 'italic',
          animation: 'fade-label 3s forwards',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
        }}>
          ✦ {lastRecognized}
        </div>
      )}

      {/* Gesture hints panel */}
      {showHints && (
        <div style={{
          position: 'fixed',
          bottom: '32px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 100,
          display: 'flex',
          gap: '12px',
          pointerEvents: 'none',
        }}>
          {GESTURE_HINTS.map((hint, i) => (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '100px',
              background: 'rgba(0,0,0,0.55)',
              border: `1px solid rgba(255,255,255,0.08)`,
              backdropFilter: 'blur(12px)',
            }}>
              <span style={{ fontSize: '14px' }}>{hint.icon}</span>
              <span style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '0.65rem',
                color: 'rgba(255,255,255,0.55)',
                letterSpacing: '0.03em',
              }}>
                {hint.text}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* CSS animations */}
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.5); }
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        @keyframes fade-label {
          0% { opacity: 0; transform: translateX(-50%) translateY(8px); }
          15% { opacity: 1; transform: translateX(-50%) translateY(0); }
          70% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </>
  )
}
