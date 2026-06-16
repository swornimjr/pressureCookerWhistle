import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';

// Valve is at x≈112 in the 270px-wide cooker container (SVG x=120 / viewBox 290 * 270)
const VALVE_X = 112;

function Particle({ id, xOffset, size, delay, onDone }) {
  return (
    <motion.g
      initial={{ x: VALVE_X, y: 80, opacity: 0, scale: 0.2 }}
      animate={{ x: VALVE_X + xOffset, y: -10, opacity: [0, 0.7, 0], scale: 1.8 }}
      transition={{ duration: 1.8, ease: 'easeOut', delay, opacity: { duration: 1.8, times: [0, 0.3, 1] } }}
      onAnimationComplete={onDone}
    >
      <ellipse cx={0} cy={0} rx={size * 0.75} ry={size * 0.55}
        fill="rgba(210, 230, 255, 0.55)" />
    </motion.g>
  );
}

export function SteamParticles({ isWhistling }) {
  const [particles, setParticles] = useState([]);
  const counterRef = useRef(0);

  useEffect(() => {
    if (!isWhistling) return;

    const burst = Array.from({ length: 7 }, (_, i) => ({
      id: counterRef.current++,
      xOffset: (Math.random() - 0.5) * 50,
      size: 9 + Math.random() * 10,
      delay: i * 0.12,
    }));
    setParticles(prev => [...prev, ...burst]);

    const interval = setInterval(() => {
      setParticles(prev => [
        ...prev.slice(-18),
        {
          id: counterRef.current++,
          xOffset: (Math.random() - 0.5) * 50,
          size: 9 + Math.random() * 10,
          delay: 0,
        },
      ]);
    }, 250);

    return () => clearInterval(interval);
  }, [isWhistling]);

  const remove = (id) => setParticles(prev => prev.filter(p => p.id !== id));

  return (
    <svg
      style={{ position: 'absolute', top: -90, left: 0, pointerEvents: 'none', overflow: 'visible' }}
      width="270" height="90"
      viewBox="0 0 270 90"
    >
      <AnimatePresence>
        {particles.map(p => (
          <Particle key={p.id} {...p} onDone={() => remove(p.id)} />
        ))}
      </AnimatePresence>
    </svg>
  );
}
