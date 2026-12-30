import React from 'react'

export function ChapterWheel({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="l365-g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#52796F" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#D4A373" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <circle cx="120" cy="120" r="108" fill="none" stroke="#52796F" strokeOpacity="0.14" strokeDasharray="4 6" />
      <circle cx="120" cy="120" r="82" fill="url(#l365-g1)" />
      {petals.map((deg, idx) => (
        <g key={deg} transform={`rotate(${deg} 120 120)`}>
          <rect
            x="115"
            y="18"
            width="10"
            height="34"
            rx="5"
            fill={idx % 3 === 0 ? '#52796F' : idx % 3 === 1 ? '#D4A373' : '#7CA59A'}
            fillOpacity={idx === 0 ? 0.95 : 0.42}
          />
        </g>
      ))}
      <circle cx="120" cy="120" r="46" fill="#F8F7F2" stroke="#52796F" strokeOpacity="0.22" strokeWidth="1.5" />
      <text x="120" y="116" textAnchor="middle" fill="#202922" fontFamily="Fraunces, Georgia, serif" fontSize="22" fontWeight="600">
        2027
      </text>
      <text x="120" y="135" textAnchor="middle" fill="#52796F" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10" fontWeight="600" letterSpacing="2">
        365 DAYS
      </text>
    </svg>
  )
}

export function BotanicalCorner({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 120" fill="none" className={className} aria-hidden="true">
      <path d="M16 108C40 72 78 44 164 20" stroke="#52796F" strokeOpacity="0.24" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M52 76C48 56 62 42 78 46C74 64 64 74 52 76Z" fill="#52796F" fillOpacity="0.16" />
      <path d="M88 54C92 34 110 26 122 34C112 48 100 54 88 54Z" fill="#D4A373" fillOpacity="0.24" />
      <path d="M118 38C128 20 148 16 158 26C146 38 130 42 118 38Z" fill="#52796F" fillOpacity="0.14" />
    </svg>
  )
}
