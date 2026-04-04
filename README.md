# ✦ AirChalk — Draw in the Stars

> Gesture-driven AI drawing in mid-air. Draw with your hand. Watch your sketches come alive.

**Live Demo:** https://hiba-castellan.github.io/airchalk

---

## What is AirChalk?

AirChalk is an innovative, gesture-driven drawing system that lets you create digital content in mid-air using only your hand — no mouse, no touch, no device. Just your imagination and the air in front of you.

Built on real-time hand tracking (MediaPipe) and AI-powered sketch recognition (Google Gemini), AirChalk transforms your rough sketches into living, animated entities on a starry canvas.

Draw a fish → it swims around the canvas.  
Draw a rocket → it launches into the stars.  
Draw a cat → it wanders around plotting its next move.

---

## Features

- **Touchless drawing** — index finger extended draws glowing neon trails
- **Chalk dust hand visualization** — iridescent particle cloud around your fingertips
- **AI sketch recognition** — Gemini Vision identifies what you drew
- **Morph transition** — rainbow burst animation from sketch → living entity
- **30+ animated entities** — fish, birds, cars, rockets, dragons, ghosts, and more
- **Hand proximity reactions** — entities scatter or follow when your hand gets close
- **Pinch to move** — grab and reposition completed objects
- **Shooting star canvas** — passive starry sky backdrop with nebulae
- **Iridescent UI** — dark base with shifting rainbow highlights

---

## Gesture Guide

| Gesture | Action |
|---|---|
| ☝️ Index finger extended | Draw |
| ✊ Fist | Stop drawing |
| ✋ Open hand (5 fingers) | Recognize & animate drawing |
| 🤏 Pinch | Move completed objects |

The system also auto-recognizes after 3 seconds of no new strokes.

---

## Tech Stack

| | |
|---|---|
| Framework | React 18 + Vite |
| Hand Tracking | MediaPipe Hands (WASM) |
| Drawing | HTML5 Canvas + Catmull-Rom spline smoothing |
| AI Recognition | Google Gemini 2.0 Flash (Vision + Text) |
| Animations | CSS keyframes + Canvas 2D |
| Hosting | GitHub Pages |

---

## Running Locally

```bash
git clone https://github.com/hiba-castellan/airchalk
cd airchalk
npm install
```

Create a `.env` file:
```
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

```bash
npm run dev
```

Open `http://localhost:5173` — allow camera access when prompted.

---

## Deploying to GitHub Pages

```bash
npm run deploy
```

This builds the app and publishes to the `gh-pages` branch automatically.

---

## Getting a Gemini API Key

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Sign in with Google
3. Click **Get API Key** → **Create API Key**
4. Paste it in your `.env` file

The free tier is more than sufficient for personal/portfolio use.

---

## Project Structure

```
src/
├── components/
│   ├── Canvas.jsx          # Main drawing canvas + hand render loop
│   ├── DrawingObject.jsx   # Animated entity after recognition
│   ├── StarryBackground.jsx
│   └── UI/HUD.jsx          # Status, gestures, labels
├── hooks/
│   ├── useHandGestures.js  # MediaPipe integration
│   ├── useDrawing.js       # Stroke management + smoothing
│   └── useGemini.js        # AI recognition pipeline
├── lib/
│   ├── strokeSmoother.js   # Catmull-Rom + EMA jitter removal
│   └── gestureClassifier.js
├── data/
│   └── objectAnimations.js # 30+ animation personalities
└── App.jsx
```

---

*Made with ✦ by Hiba Castellan*
