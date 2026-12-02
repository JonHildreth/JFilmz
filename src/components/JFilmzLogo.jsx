export function JFilmzEye({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 100 72" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="metalRed" x1="0" y1="0" x2="100" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="45%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <radialGradient id="irisGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#09090b" />
          <stop offset="38%" stopColor="#09090b" />
          <stop offset="55%" stopColor="#ef4444" />
          <stop offset="85%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#450a0a" />
        </radialGradient>
      </defs>
      {/* Outer Eye Contour */}
      <path
        d="M6 36C20 14 38 6 50 6C62 6 80 14 94 36C80 58 62 66 50 66C38 66 20 58 6 36Z"
        stroke="url(#metalRed)"
        strokeWidth="3.5"
        fill="#0b090a"
      />
      {/* Shutter Blades */}
      <circle cx="50" cy="36" r="24" stroke="url(#metalRed)" strokeWidth="2.2" />
      <path d="M50 12L62 32M72 24L52 44M72 48L44 46M50 60L38 40M28 48L48 28M28 24L56 26" stroke="url(#metalRed)" strokeWidth="2" strokeLinecap="round" />
      {/* Glowing Crimson Iris */}
      <circle cx="50" cy="36" r="13" fill="url(#irisGlow)" stroke="url(#metalRed)" strokeWidth="2" />
      <circle cx="46" cy="32" r="2.2" fill="#fecaca" opacity="0.85" />
    </svg>
  )
}