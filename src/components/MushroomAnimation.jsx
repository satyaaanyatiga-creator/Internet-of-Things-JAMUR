import { motion, AnimatePresence } from 'framer-motion'

// ═══════════════════════════════════════════════════════════
// Mood definitions
// dry      → merah  → menangis
// ideal    → hijau  → senang
// wet      → biru   → ceria / mantul
// sleeping → abu    → tidur + zzz
// normal   → coklat → float biasa
// watered  → hijau  → disiram
// ═══════════════════════════════════════════════════════════

const MOOD_PALETTE = {
  dry: {
    cap:    '#c0392b',
    capShade:'#922b21',
    spots:  '#f1948a',
    stem:   '#fdfefe',
    cheeks: '#85c1e9',   // mata merah + pipi kebiruan (nangis)
    eyeColor: '#fff',
    outline: '#7b241c',
  },
  ideal: {
    cap:    '#1db954',
    capShade:'#0e6b30',
    spots:  '#a9dfbf',
    stem:   '#fdfefe',
    cheeks: '#a9dfbf',
    eyeColor: '#fff',
    outline: '#0a5c27',
  },
  wet: {
    cap:    '#2980b9',
    capShade:'#1a5276',
    spots:  '#aed6f1',
    stem:   '#fdfefe',
    cheeks: '#aed6f1',
    eyeColor: '#fff',
    outline: '#154360',
  },
  sleeping: {
    cap:    '#5d6d7e',
    capShade:'#2e4057',
    spots:  '#aab7b8',
    stem:   '#d5dbdb',
    cheeks: 'transparent',
    eyeColor: '#fff',
    outline: '#2e4057',
  },
  normal: {
    cap:    '#9B7653',
    capShade:'#7d5a3c',
    spots:  '#F7F3E9',
    stem:   '#F7F3E9',
    cheeks: 'transparent',
    eyeColor: '#fff',
    outline: '#5d4037',
  },
  watered: {
    cap:    '#1db954',
    capShade:'#0e6b30',
    spots:  '#a9dfbf',
    stem:   '#fdfefe',
    cheeks: '#a9dfbf',
    eyeColor: '#fff',
    outline: '#0a5c27',
  },
}

// ── Water drop (pompa aktif) ──────────────────────────────
function WaterDrop({ x = 0, delay = 0 }) {
  return (
    <motion.div
      className="absolute w-2 h-3 rounded-full bg-blue-400/80"
      style={{ left: x, top: -6 }}
      initial={{ y: -6, opacity: 0, scaleY: 0.5 }}
      animate={{ y: 55, opacity: [0, 1, 1, 0], scaleY: 1 }}
      transition={{ duration: 1.1, delay, repeat: Infinity, ease: 'easeIn' }}
    />
  )
}

// ── Ripple ───────────────────────────────────────────────
function Ripple({ delay = 0 }) {
  return (
    <motion.div
      className="absolute rounded-full border-2 border-blue-400/50"
      style={{ width: 56, height: 18, bottom: -8, left: '50%', marginLeft: -28 }}
      initial={{ scale: 0.5, opacity: 0.8 }}
      animate={{ scale: 2.2, opacity: 0 }}
      transition={{ duration: 1.4, delay, repeat: Infinity, ease: 'easeOut' }}
    />
  )
}

// ── Sparkle (ideal / wet) ────────────────────────────────
function Sparkle({ x, y, delay = 0, color = '#1db954' }) {
  return (
    <motion.span
      className="absolute font-bold select-none pointer-events-none"
      style={{ left: x, top: y, color, fontSize: 13 }}
      animate={{ scale: [0.6, 1.3, 0.6], opacity: [0.3, 1, 0.3] }}
      transition={{ duration: 1.5, delay, repeat: Infinity }}
    >✦</motion.span>
  )
}

// ── Tear drop (dry) ──────────────────────────────────────
function Tear({ x, delay = 0 }) {
  return (
    <motion.div
      className="absolute rounded-full"
      style={{ left: x, top: 54, width: 5, height: 8, background: '#85c1e9' }}
      initial={{ y: 0, opacity: 0, scaleY: 0.5 }}
      animate={{ y: 28, opacity: [0, 1, 0.8, 0], scaleY: 1 }}
      transition={{ duration: 1.3, delay, repeat: Infinity, ease: 'easeIn' }}
    />
  )
}

// ── Splash drop (wet) ────────────────────────────────────
function Splash({ angle, delay = 0 }) {
  const rad = (angle * Math.PI) / 180
  const tx  = Math.cos(rad) * 22
  const ty  = Math.sin(rad) * 22
  return (
    <motion.div
      className="absolute rounded-full bg-blue-400"
      style={{ width: 5, height: 5, left: '50%', top: '80%' }}
      initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
      animate={{ x: tx, y: ty, opacity: 0, scale: 1 }}
      transition={{ duration: 0.85, delay, repeat: Infinity, ease: 'easeOut' }}
    />
  )
}

// ── Zzz bubble (sleeping) ────────────────────────────────
function Zzz({ delay, x, size = 14, color = '#94a3b8' }) {
  return (
    <motion.span
      className="absolute font-black select-none pointer-events-none"
      style={{ right: x, top: 0, fontSize: size, color }}
      initial={{ y: 0, opacity: 0, scale: 0.7 }}
      animate={{ y: -32, opacity: [0, 1, 1, 0], scale: 1.2 }}
      transition={{ duration: 2.1, delay, repeat: Infinity, ease: 'easeInOut' }}
    >z</motion.span>
  )
}

// ── Leaf ─────────────────────────────────────────────────
function Leaf({ side = 'left', color = '#1db954', delay = 0 }) {
  const isLeft = side === 'left'
  return (
    <motion.div
      className={`absolute bottom-7 ${isLeft ? '-left-5' : '-right-5'}`}
      animate={{ rotate: isLeft ? [-8, 8, -8] : [8, -8, 8] }}
      transition={{ duration: 3.5, delay, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: 'bottom center' }}
    >
      <svg width="20" height="28" viewBox="0 0 20 28">
        <path
          d={isLeft
            ? 'M16 26 C8 18 2 12 4 2 C8 7 18 10 16 26Z'
            : 'M4 26 C12 18 18 12 16 2 C12 7 2 10 4 26Z'}
          fill={color} opacity="0.85"
        />
      </svg>
    </motion.div>
  )
}

// ── Main mushroom SVG face ────────────────────────────────
function MushroomFace({ mood, size = 100 }) {
  const p = MOOD_PALETTE[mood] ?? MOOD_PALETTE.normal

  // Eyes
  const eyeClosed  = mood === 'sleeping'
  const eyeStar    = mood === 'wet'
  const eyeSad     = mood === 'dry'

  // Mouth path
  const mouth = {
    dry:      'M 36 73 Q 50 65 64 73',   // frown
    ideal:    'M 36 70 Q 50 80 64 70',   // big smile
    wet:      'M 34 69 Q 50 82 66 69',   // huge smile
    sleeping: 'M 42 72 Q 50 76 58 72',   // tiny smile
    normal:   'M 38 71 Q 50 78 62 71',
    watered:  'M 36 70 Q 50 80 64 70',
  }[mood] ?? 'M 38 71 Q 50 78 62 71'

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {/* Stem */}
      <rect x="38" y="66" width="24" height="24" rx="8" fill={p.stem} />

      {/* Cap shadow */}
      <ellipse cx="50" cy="55" rx="37" ry="31" fill={p.capShade} opacity="0.4" />
      {/* Cap */}
      <ellipse cx="50" cy="52" rx="36" ry="30" fill={p.cap} />
      {/* Cap highlight */}
      <ellipse cx="50" cy="52" rx="36" ry="30"
        fill="url(#capHL)" />

      {/* Spots */}
      <circle cx="36" cy="43" r="6"   fill={p.spots} opacity="0.75" />
      <circle cx="58" cy="37" r="4.5" fill={p.spots} opacity="0.75" />
      <circle cx="69" cy="52" r="5"   fill={p.spots} opacity="0.75" />
      <circle cx="45" cy="56" r="3.5" fill={p.spots} opacity="0.55" />

      {/* Face area (bottom of cap) */}
      <ellipse cx="50" cy="69" rx="20" ry="10" fill={p.stem} />

      {/* Cheeks */}
      {p.cheeks !== 'transparent' && (
        <>
          <ellipse cx="31" cy="69" rx="6" ry="4" fill={p.cheeks} opacity="0.55" />
          <ellipse cx="69" cy="69" rx="6" ry="4" fill={p.cheeks} opacity="0.55" />
        </>
      )}

      {/* Eyes */}
      {eyeClosed ? (
        <>
          <path d="M 30 65 Q 35 60 40 65" stroke={p.outline} strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          <path d="M 60 65 Q 65 60 70 65" stroke={p.outline} strokeWidth="2.5" strokeLinecap="round" fill="none"/>
        </>
      ) : eyeStar ? (
        <>
          <text x="27" y="69" fontSize="12" fill={p.outline}>★</text>
          <text x="58" y="69" fontSize="12" fill={p.outline}>★</text>
        </>
      ) : eyeSad ? (
        // Sad eyes — heavy brows drooping inward
        <>
          {/* Droopy brows */}
          <path d="M 28 59 Q 34 55 40 58" stroke={p.outline} strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          <path d="M 60 58 Q 66 55 72 59" stroke={p.outline} strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          {/* Eyes filled with tears */}
          <circle cx="34" cy="65" r="4.5" fill={p.outline} />
          <circle cx="66" cy="65" r="4.5" fill={p.outline} />
          <circle cx="35.5" cy="63.5" r="1.5" fill="white" opacity="0.8"/>
          <circle cx="67.5" cy="63.5" r="1.5" fill="white" opacity="0.8"/>
        </>
      ) : (
        // Normal / happy eyes
        <>
          <circle cx="34" cy="65" r="4.5" fill={p.outline} />
          <circle cx="66" cy="65" r="4.5" fill={p.outline} />
          <circle cx="35.5" cy="63.5" r="1.5" fill="white" opacity="0.8"/>
          <circle cx="67.5" cy="63.5" r="1.5" fill="white" opacity="0.8"/>
        </>
      )}

      {/* Mouth */}
      <path d={mouth} stroke={p.outline} strokeWidth="2.5" strokeLinecap="round" fill="none"/>

      {/* Gradient defs */}
      <defs>
        <radialGradient id="capHL" cx="38%" cy="28%">
          <stop offset="0%"   stopColor="white" stopOpacity="0.18" />
          <stop offset="100%" stopColor="black" stopOpacity="0.12" />
        </radialGradient>
      </defs>
    </svg>
  )
}

// ── EXPORTED COMPONENT ────────────────────────────────────
export default function MushroomAnimation({ mood = 'normal', size = 110, showLabel = true }) {
  const isDry      = mood === 'dry'
  const isIdeal    = mood === 'ideal'
  const isWet      = mood === 'wet'
  const isSleeping = mood === 'sleeping'
  const isWatered  = mood === 'watered'

  // Map mood → CSS animation class
  const animClass = {
    dry:      'mushroom-sad',
    ideal:    'mushroom-happy',
    wet:      'mushroom-wet',
    sleeping: 'mushroom-sleeping',
    normal:   'mushroom-float',
    watered:  'mushroom-happy',
  }[mood] ?? 'mushroom-float'

  // Leaf & sparkle colors
  const leafColor = {
    dry: '#c0392b', ideal: '#1db954', wet: '#2980b9',
    sleeping: '#5d6d7e', normal: '#9B7653', watered: '#1db954',
  }[mood] ?? '#9B7653'

  const sparkleColor = isWet ? '#4cc7f4' : '#1db954'

  // Mood label
  const labels = {
    dry:      '😢 Kelembapan Terlalu Rendah!',
    ideal:    '😊 Kelembapan Ideal!',
    wet:      '💦 Kelembapan Tinggi!',
    sleeping: '😴 Menunggu Data…',
    normal:   '🍄 Kondisi Normal',
    watered:  '💧 Sedang Disiram!',
  }

  return (
    <div
      className="relative flex flex-col items-center select-none"
      style={{ width: size + 70, minHeight: size + 60 }}
    >
      {/* Water drops — pompa aktif */}
      <AnimatePresence>
        {isWatered && (
          <div className="absolute inset-0 pointer-events-none">
            <WaterDrop delay={0}    x={size * 0.3} />
            <WaterDrop delay={0.28} x={size * 0.5} />
            <WaterDrop delay={0.56} x={size * 0.7} />
            <WaterDrop delay={0.84} x={size * 0.4} />
            <Ripple delay={0} />
            <Ripple delay={0.55} />
          </div>
        )}
      </AnimatePresence>

      {/* Mushroom + decorations */}
      <div className="relative" style={{ width: size, height: size }}>

        {/* Leaves (hide when sleeping) */}
        {!isSleeping && (
          <>
            <Leaf side="left"  color={leafColor} delay={0}   />
            <Leaf side="right" color={leafColor} delay={0.9} />
          </>
        )}

        {/* Main body */}
        <div className={animClass} style={{ display: 'inline-block' }}>
          <MushroomFace mood={mood} size={size} />
        </div>

        {/* ── Sleeping: Zzz ── */}
        {isSleeping && (
          <div className="absolute -top-3 right-0">
            <Zzz delay={0}    x={0}  size={18} color="#94a3b8" />
            <Zzz delay={0.65} x={18} size={13} color="#64748b" />
            <Zzz delay={1.3}  x={34} size={9}  color="#475569" />
          </div>
        )}

        {/* ── Dry: tear drops ── */}
        {isDry && (
          <>
            <Tear x={size * 0.27} delay={0}   />
            <Tear x={size * 0.60} delay={0.55} />
          </>
        )}

        {/* ── Ideal: sparkles ── */}
        {isIdeal && (
          <>
            <Sparkle x={-10} y={-10} delay={0}    color={sparkleColor} />
            <Sparkle x={size-18} y={-6} delay={0.5} color={sparkleColor} />
            <Sparkle x={size+2} y={size*0.3} delay={1} color={sparkleColor} />
          </>
        )}

        {/* ── Wet: splashes + sparkles ── */}
        {isWet && (
          <>
            <Splash angle={-120} delay={0}   />
            <Splash angle={-60}  delay={0.3} />
            <Splash angle={-150} delay={0.6} />
            <Sparkle x={-8}      y={-8}  delay={0}   color="#4cc7f4" />
            <Sparkle x={size-16} y={-4}  delay={0.4} color="#4cc7f4" />
            <Sparkle x={size+4}  y={22}  delay={0.8} color="#93e0ff" />
          </>
        )}
      </div>

      {/* Mood label */}
      {showLabel && (
        <motion.p
          key={mood}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`mt-2 text-xs font-bold text-center font-nunito ${
            isDry      ? 'text-red-400'  :
            isIdeal    ? 'text-humid'    :
            isWet      ? 'text-temp'     :
            isSleeping ? 'text-slate-500':
                         'text-slate-400'
          }`}
        >
          {labels[mood]}
        </motion.p>
      )}
    </div>
  )
}
