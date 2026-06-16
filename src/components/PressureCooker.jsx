import { motion, useAnimation } from 'framer-motion';
import { useEffect } from 'react';

export function PressureCooker({ isWhistling }) {
  const bodyControls = useAnimation();

  useEffect(() => {
    if (isWhistling) {
      bodyControls.start({
        x: [-2, 2, -2, 2, 0],
        transition: { duration: 0.45, ease: 'easeInOut' },
      });
    }
  }, [isWhistling, bodyControls]);

  return (
    <svg viewBox="0 0 290 295" style={{ width: '100%', height: 'auto' }}>
      <defs>
        {/* Cylindrical aluminum sheen — bright left, darkening right */}
        <linearGradient id="aluminumGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#9A9A9A" />
          <stop offset="6%"   stopColor="#D8D8D8" />
          <stop offset="14%"  stopColor="#F2F2F2" />
          <stop offset="30%"  stopColor="#EAEAEA" />
          <stop offset="52%"  stopColor="#D8D8D8" />
          <stop offset="74%"  stopColor="#C4C4C4" />
          <stop offset="90%"  stopColor="#B0B0B0" />
          <stop offset="100%" stopColor="#8C8C8C" />
        </linearGradient>

        <linearGradient id="lidGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#969696" />
          <stop offset="8%"   stopColor="#C8C8C8" />
          <stop offset="28%"  stopColor="#E0E0E0" />
          <stop offset="55%"  stopColor="#D4D4D4" />
          <stop offset="82%"  stopColor="#BABABA" />
          <stop offset="100%" stopColor="#8E8E8E" />
        </linearGradient>

        <linearGradient id="valveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#E8E8E8" />
          <stop offset="45%"  stopColor="#CCCCCC" />
          <stop offset="100%" stopColor="#8C8C8C" />
        </linearGradient>

        <linearGradient id="stemGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#ADADAD" />
          <stop offset="40%"  stopColor="#E2E2E2" />
          <stop offset="100%" stopColor="#9C9C9C" />
        </linearGradient>

        <filter id="mainShadow">
          <feDropShadow dx="3" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.22" />
        </filter>
        <filter id="lidShadow">
          <feDropShadow dx="2" dy="3" stdDeviation="4" floodColor="#000" floodOpacity="0.18" />
        </filter>
        <filter id="smShadow">
          <feDropShadow dx="1" dy="2" stdDeviation="2.5" floodColor="#000" floodOpacity="0.38" />
        </filter>
      </defs>

      {/* ===== WHISTLE WEIGHT (springs up on whistle) ===== */}
      <motion.g
        animate={{ y: isWhistling ? -20 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 7, mass: 0.5 }}
      >
        {/* Lifting ring */}
        <circle cx="120" cy="46" r="7.5" fill="none" stroke="#C8C8C8" strokeWidth="3.5" />
        <circle cx="120" cy="46" r="4.5" fill="none" stroke="#E2E2E2" strokeWidth="1.5" />

        {/* Weight cylinder */}
        <rect x="105" y="52" width="30" height="18" rx="5" fill="url(#valveGrad)" filter="url(#smShadow)" />
        <rect x="109" y="54" width="22" height="7" rx="3.5" fill="rgba(255,255,255,0.55)" />
        <rect x="105" y="64" width="30" height="6" rx="0 0 5 5" fill="rgba(0,0,0,0.14)" />
      </motion.g>

      {/* Valve stem — fixed, doesn't animate */}
      <rect x="117" y="68" width="6" height="42" rx="2.5" fill="url(#stemGrad)" />
      <rect x="118.5" y="68" width="2.5" height="42" rx="1" fill="rgba(255,255,255,0.4)" />

      {/* ===== EVERYTHING BELOW SHAKES ===== */}
      <motion.g animate={bodyControls}>

        {/* Valve base plate */}
        <rect x="113" y="107" width="14" height="13" rx="3" fill="#ACACAC" />
        <rect x="115" y="108" width="9" height="5" rx="2" fill="rgba(255,255,255,0.38)" />

        {/* ===== LID ===== */}
        {/* Outer flange — slightly wider than body */}
        <rect x="26" y="114" width="189" height="10" rx="4" fill="url(#lidGrad)" filter="url(#lidShadow)" />
        {/* Lid surface */}
        <rect x="33" y="121" width="175" height="22" rx="3" fill="url(#lidGrad)" />
        <rect x="38" y="123" width="165" height="9" rx="3" fill="rgba(255,255,255,0.2)" />
        {/* Sealing band at bottom of lid */}
        <rect x="29" y="139" width="183" height="5" rx="2" fill="#969696" />

        {/* ===== LEFT HANDLE (small black flap) ===== */}
        <g filter="url(#smShadow)">
          <rect x="2" y="118" width="33" height="28" rx="6" fill="#111" />
          <rect x="5" y="120" width="27" height="10" rx="4" fill="#232323" />
          <rect x="5" y="132" width="27" height="10" rx="3" fill="#181818" />
          {/* Rivets */}
          <circle cx="13" cy="124" r="3" fill="#3a3a3a" />
          <circle cx="13" cy="124" r="1.4" fill="#5a5a5a" />
          <circle cx="13" cy="135" r="3" fill="#3a3a3a" />
          <circle cx="13" cy="135" r="1.4" fill="#5a5a5a" />
        </g>

        {/* ===== RIGHT LONG HANDLE ===== */}
        <g filter="url(#smShadow)">
          {/* Mount bracket on lid */}
          <rect x="204" y="110" width="18" height="16" rx="3" fill="#282828" />
          {/* Chrome pivot pin */}
          <circle cx="213" cy="118" r="4.5" fill="#555" />
          <circle cx="213" cy="118" r="2.2" fill="#8a8a8a" />
          {/* Long arm */}
          <rect x="210" y="117" width="70" height="14" rx="5" fill="#111" />
          <rect x="213" y="118" width="64" height="5" rx="2.5" fill="#1d1d1d" />
          <rect x="215" y="125" width="60" height="2" rx="1" fill="#080808" />
          {/* End grip */}
          <rect x="271" y="114" width="16" height="20" rx="6" fill="#0c0c0c" />
          <line x1="274" y1="117" x2="274" y2="131" stroke="#272727" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="278" y1="117" x2="278" y2="131" stroke="#272727" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="282" y1="117" x2="282" y2="131" stroke="#272727" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* ===== MAIN BODY ===== */}
        <rect x="33" y="141" width="175" height="128" rx="16"
          fill="url(#aluminumGrad)" filter="url(#mainShadow)" />

        {/* Left specular highlight — brightest shine on curved aluminum */}
        <rect x="37" y="146" width="28" height="118" rx="14"
          fill="rgba(255,255,255,0.44)" />
        {/* Inner secondary sheen */}
        <rect x="48" y="146" width="9" height="118" rx="4.5"
          fill="rgba(255,255,255,0.2)" />
        {/* Right-side darkening (cylinder curving away from light) */}
        <rect x="186" y="146" width="19" height="118" rx="8"
          fill="rgba(0,0,0,0.09)" />

        {/* ===== HAWKINS CLASSIC LOGO ===== */}
        {/* White background oval */}
        <ellipse cx="138" cy="218" rx="66" ry="53" fill="white" />
        {/* Red oval */}
        <ellipse cx="138" cy="218" rx="59" ry="47" fill="#CC1010" />
        {/* Subtle inner shadow at bottom of red */}
        <ellipse cx="138" cy="232" rx="42" ry="18" fill="rgba(0,0,0,0.1)" />
        {/* Hawkins text */}
        <text x="138" y="216"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="bold"
          fontSize="23"
          fill="#0d0d0d">
          Hawkins
        </text>
        {/* CLASSIC text */}
        <text x="138" y="233"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="800"
          fontSize="11"
          letterSpacing="3"
          fill="white">
          CLASSIC
        </text>

        {/* Ground shadow */}
        <ellipse cx="121" cy="269" rx="89" ry="7" fill="rgba(0,0,0,0.1)" />
      </motion.g>
    </svg>
  );
}
