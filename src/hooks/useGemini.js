import { useCallback } from 'react'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`

export function useGemini() {
  const recognizeSketch = useCallback(async (canvasElement, strokesBounds) => {
    if (!API_KEY) {
      console.warn('No Gemini API key found in .env')
      return null
    }

    try {
      // Crop the canvas to just the drawing area with padding
      const padding = 40
      const { minX, minY, maxX, maxY } = strokesBounds
      const width = Math.max(maxX - minX + padding * 2, 100)
      const height = Math.max(maxY - minY + padding * 2, 100)

      const cropCanvas = document.createElement('canvas')
      cropCanvas.width = width
      cropCanvas.height = height
      const cropCtx = cropCanvas.getContext('2d')

      // Black background
      cropCtx.fillStyle = '#000011'
      cropCtx.fillRect(0, 0, width, height)

      // Copy the drawing region
      cropCtx.drawImage(
        canvasElement,
        minX - padding, minY - padding, width, height,
        0, 0, width, height
      )

      const base64Image = cropCanvas.toDataURL('image/jpeg', 0.85).split(',')[1]

      const body = {
        contents: [
          {
            parts: [
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: base64Image,
                },
              },
              {
                text: `You are analyzing a glowing neon sketch drawn on a dark starry background. 
                
Look at this hand-drawn sketch and identify what object it represents.

Respond ONLY with a JSON object in this exact format (no markdown, no backticks, just raw JSON):
{
  "object": "the single word name of what was drawn (e.g. fish, car, bird, rocket, cat, tree)",
  "confidence": 0.85,
  "label": "a short witty 3-6 word description of this specific drawing",
  "personality": "one sentence describing how this object should move and behave when animated (e.g. 'swims lazily in slow circles, occasionally blowing bubbles')"
}

If you truly cannot identify it, use "object": "unknown". Be creative and generous with interpretation.`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 200,
        },
      }

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const err = await response.text()
        console.error('Gemini API error:', response.status, err)
        return null
      }

      const data = await response.json()
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

      if (!text) return null

      // Parse JSON from response
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      return parsed
    } catch (err) {
      console.error('Gemini recognition failed:', err)
      return null
    }
  }, [])

  return { recognizeSketch }
}
