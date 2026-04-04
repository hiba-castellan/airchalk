// Pre-built animation personalities for recognized objects
// Each entry maps a recognized label to animation config

export const OBJECT_ANIMATIONS = {
  // === AQUATIC ===
  fish: {
    emoji: '🐠',
    color: '#ff6b35',
    glowColor: '#ff9500',
    behavior: 'swim',
    speed: 1.2,
    wobble: true,
    label: 'A very judgmental fish',
  },
  shark: {
    emoji: '🦈',
    color: '#607d8b',
    glowColor: '#90caf9',
    behavior: 'swim',
    speed: 2,
    wobble: false,
    label: 'Apex predator incoming',
  },
  jellyfish: {
    emoji: '🪼',
    color: '#ce93d8',
    glowColor: '#e040fb',
    behavior: 'float',
    speed: 0.5,
    wobble: true,
    label: 'Vibing with no brain and thriving',
  },
  whale: {
    emoji: '🐋',
    color: '#1565c0',
    glowColor: '#42a5f5',
    behavior: 'swim',
    speed: 0.8,
    wobble: false,
    label: "Ocean's gentle giant",
  },

  // === LAND ANIMALS ===
  cat: {
    emoji: '🐱',
    color: '#ff8f00',
    glowColor: '#ffca28',
    behavior: 'wander',
    speed: 1,
    wobble: false,
    label: 'Plotting world domination',
  },
  dog: {
    emoji: '🐶',
    color: '#8d6e63',
    glowColor: '#ffab91',
    behavior: 'bounce',
    speed: 1.5,
    wobble: true,
    label: 'Best friend energy: 100%',
  },
  bird: {
    emoji: '🦅',
    color: '#546e7a',
    glowColor: '#80deea',
    behavior: 'fly',
    speed: 2.5,
    wobble: false,
    label: 'Born to be free',
  },
  butterfly: {
    emoji: '🦋',
    color: '#7b1fa2',
    glowColor: '#e040fb',
    behavior: 'flutter',
    speed: 1.8,
    wobble: true,
    label: 'Chaotic fluttering on purpose',
  },
  rabbit: {
    emoji: '🐇',
    color: '#f8bbd0',
    glowColor: '#f48fb1',
    behavior: 'bounce',
    speed: 2,
    wobble: false,
    label: 'Late for something, probably',
  },
  snake: {
    emoji: '🐍',
    color: '#388e3c',
    glowColor: '#69f0ae',
    behavior: 'slither',
    speed: 1.3,
    wobble: true,
    label: 'Smooth operator',
  },

  // === VEHICLES ===
  car: {
    emoji: '🚗',
    color: '#e53935',
    glowColor: '#ff5252',
    behavior: 'drive',
    speed: 3,
    wobble: false,
    label: 'Vroom vroom (no license required)',
  },
  rocket: {
    emoji: '🚀',
    color: '#7c4dff',
    glowColor: '#b388ff',
    behavior: 'launch',
    speed: 4,
    wobble: false,
    label: 'To infinity and beyond',
  },
  airplane: {
    emoji: '✈️',
    color: '#0277bd',
    glowColor: '#4fc3f7',
    behavior: 'fly',
    speed: 2.8,
    wobble: false,
    label: 'Boarding pass: your imagination',
  },
  boat: {
    emoji: '⛵',
    color: '#00838f',
    glowColor: '#80deea',
    behavior: 'sail',
    speed: 0.9,
    wobble: true,
    label: 'Sailing into the void',
  },

  // === NATURE ===
  tree: {
    emoji: '🌳',
    color: '#2e7d32',
    glowColor: '#a5d6a7',
    behavior: 'sway',
    speed: 0.4,
    wobble: true,
    label: 'Rooted but reaching',
  },
  flower: {
    emoji: '🌸',
    color: '#e91e63',
    glowColor: '#f48fb1',
    behavior: 'bloom',
    speed: 0.3,
    wobble: true,
    label: 'Growing in the dark',
  },
  sun: {
    emoji: '☀️',
    color: '#fdd835',
    glowColor: '#ffee58',
    behavior: 'spin',
    speed: 0.5,
    wobble: false,
    label: 'The original energy source',
  },
  moon: {
    emoji: '🌙',
    color: '#b0bec5',
    glowColor: '#eceff1',
    behavior: 'orbit',
    speed: 0.3,
    wobble: false,
    label: 'Always watching, always glowing',
  },
  star: {
    emoji: '⭐',
    color: '#fff176',
    glowColor: '#ffee58',
    behavior: 'twinkle',
    speed: 0.8,
    wobble: false,
    label: 'You drew a star on a star canvas. Meta.',
  },
  cloud: {
    emoji: '☁️',
    color: '#b0bec5',
    glowColor: '#eceff1',
    behavior: 'drift',
    speed: 0.5,
    wobble: true,
    label: 'Floating through your thoughts',
  },
  mountain: {
    emoji: '⛰️',
    color: '#546e7a',
    glowColor: '#90a4ae',
    behavior: 'pulse',
    speed: 0.2,
    wobble: false,
    label: 'Unmovable. Majestic. Stoic.',
  },

  // === SPACE ===
  planet: {
    emoji: '🪐',
    color: '#ff7043',
    glowColor: '#ff8a65',
    behavior: 'orbit',
    speed: 0.6,
    wobble: false,
    label: 'A whole world you built',
  },
  comet: {
    emoji: '☄️',
    color: '#ffd740',
    glowColor: '#ffe57f',
    behavior: 'shoot',
    speed: 5,
    wobble: false,
    label: 'Blazing through your universe',
  },
  ufo: {
    emoji: '🛸',
    color: '#69f0ae',
    glowColor: '#b9f6ca',
    behavior: 'hover',
    speed: 1,
    wobble: true,
    label: 'They were here all along',
  },

  // === FANTASY ===
  dragon: {
    emoji: '🐉',
    color: '#d32f2f',
    glowColor: '#ff5252',
    behavior: 'fly',
    speed: 2.2,
    wobble: false,
    label: 'Ancient. Wise. Slightly dangerous.',
  },
  unicorn: {
    emoji: '🦄',
    color: '#e040fb',
    glowColor: '#ea80fc',
    behavior: 'gallop',
    speed: 2,
    wobble: true,
    label: 'Defying all laws of reality',
  },
  ghost: {
    emoji: '👻',
    color: '#eceff1',
    glowColor: '#ffffff',
    behavior: 'float',
    speed: 0.8,
    wobble: true,
    label: 'Boo. (Are you scared? No? Fair.)',
  },

  // === DEFAULT FALLBACK ===
  default: {
    emoji: '✨',
    color: '#7c4dff',
    glowColor: '#b388ff',
    behavior: 'float',
    speed: 1,
    wobble: true,
    label: 'Something magical, for sure',
  },
}

export function getAnimation(label) {
  if (!label) return OBJECT_ANIMATIONS.default
  const key = label.toLowerCase().trim()
  // Direct match
  if (OBJECT_ANIMATIONS[key]) return OBJECT_ANIMATIONS[key]
  // Partial match
  for (const [k, v] of Object.entries(OBJECT_ANIMATIONS)) {
    if (key.includes(k) || k.includes(key)) return v
  }
  return OBJECT_ANIMATIONS.default
}
