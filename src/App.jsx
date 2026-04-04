import { useState, useEffect } from 'react'
import StarryBackground from './components/StarryBackground'
import Canvas from './components/Canvas'

function LoadingScreen({ onReady }) {
  const [phase, setPhase] = useState(0)
  const [shimmer, setShimmer] = useState(0)
  const [camState, setCamState] = useState('idle') // idle | requesting | granted | denied

  useEffect(() => {
    const interval = setInterval(() => setShimmer(s => (s + 2) % 360), 20)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400)
    const t2 = setTimeout(() => setPhase(2), 900)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const hsl1 = `hsl(${shimmer}, 80%, 70%)`
  const hsl2 = `hsl(${(shimmer + 80) % 360}, 80%, 70%)`
  const hsl3 = `hsl(${(shimmer + 160) % 360}, 80%, 70%)`

  const handleBegin = async () => {
    setCamState('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: false,
      })
      setCamState('granted')
      setTimeout(() => onReady(stream), 600)
    } catch (err) {
      console.error('Camera denied:', err)
      setCamState('denied')
    }
  }

  const btnLabel = {
    idle: 'BEGIN DRAWING',
    requesting: 'OPENING CAMERA...',
    granted: '✦ ENTERING',
    denied: 'CAMERA BLOCKED — RETRY',
  }[camState]

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '32px',
      background: 'radial-gradient(ellipse at 50% 40%, #0a0520 0%, #000005 100%)',
    }}>
      <div style={{
        width: '80px', height: '80px',
        borderRadius: '22px',
        background: `linear-gradient(135deg, ${hsl1}, ${hsl2}, ${hsl3})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '36px',
        boxShadow: `0 0 60px ${hsl1}66, 0 0 120px ${hsl2}33`,
        transform: phase >= 1 ? 'scale(1) rotate(0deg)' : 'scale(0.5) rotate(-20deg)',
        transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}>
        ✦
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{
          fontFamily: "'Unbounded', sans-serif",
          fontWeight: 900,
          fontSize: '3rem',
          background: `linear-gradient(90deg, ${hsl1}, ${hsl2}, ${hsl3})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          opacity: phase >= 1 ? 1 : 0,
          transform: phase >= 1 ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s ease 0.2s',
          letterSpacing: '-0.02em',
        }}>
          AirChalk
        </div>
        <div style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '0.9rem',
          color: 'rgba(255,255,255,0.4)',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          marginTop: '8px',
          opacity: phase >= 2 ? 1 : 0,
          transition: 'opacity 0.6s ease',
        }}>
          Draw in the stars
        </div>
      </div>

      <button
        onClick={camState === 'idle' || camState === 'denied' ? handleBegin : undefined}
        disabled={camState === 'requesting' || camState === 'granted'}
        style={{
          padding: '14px 40px',
          borderRadius: '100px',
          border: `1.5px solid ${camState === 'denied' ? '#ff444488' : `${hsl1}66`}`,
          background: camState === 'granted' ? `${hsl1}22` : 'rgba(255,255,255,0.05)',
          color: camState === 'denied' ? '#ff6666' : hsl1,
          fontFamily: "'Unbounded', sans-serif",
          fontSize: '0.75rem',
          fontWeight: 400,
          letterSpacing: '0.15em',
          cursor: camState === 'requesting' || camState === 'granted' ? 'default' : 'pointer',
          backdropFilter: 'blur(16px)',
          boxShadow: `0 0 30px ${hsl1}22`,
          opacity: phase >= 2 ? 1 : 0,
          transform: phase >= 2 ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s ease 0.3s',
        }}
      >
        {btnLabel}
      </button>

      {camState === 'denied' && (
        <div style={{
          maxWidth: '380px',
          textAlign: 'center',
          padding: '16px 24px',
          borderRadius: '16px',
          background: 'rgba(255,60,60,0.08)',
          border: '1px solid rgba(255,60,60,0.2)',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '0.78rem',
          color: 'rgba(255,180,180,0.8)',
          lineHeight: 1.7,
        }}>
          Camera was blocked. Click the 🔒 lock icon in your browser address bar →
          set Camera to <strong style={{color:'#ffaaaa'}}>Allow</strong> → refresh and try again.
        </div>
      )}

      <div style={{
        position: 'absolute', bottom: '32px',
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '0.65rem',
        color: 'rgba(255,255,255,0.2)',
        letterSpacing: '0.1em',
        opacity: phase >= 2 ? 1 : 0,
        transition: 'opacity 0.5s ease 0.5s',
        textAlign: 'center',
      }}>
        Camera required for hand tracking · Nothing is stored or transmitted
      </div>
    </div>
  )
}

export default function App() {
  const [stream, setStream] = useState(null)

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
      <StarryBackground />
      {!stream
        ? <LoadingScreen onReady={(s) => setStream(s)} />
        : <Canvas stream={stream} />
      }
    </div>
  )
}
