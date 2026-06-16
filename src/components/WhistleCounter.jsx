import { motion, AnimatePresence } from 'framer-motion';

export function WhistleCounter({ count, target }) {
  const progress = Math.min(count / target, 1);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * progress;

  return (
    <div className="counter-wrapper">
      <p className="counter-label">WHISTLES</p>
      <div className="counter-display">
        <svg className="counter-ring" viewBox="0 0 100 100" width="120" height="120">
          <circle cx="50" cy="50" r={radius} className="ring-track" />
          <motion.circle
            cx="50" cy="50" r={radius}
            className="ring-fill"
            strokeDasharray={`${dash} ${circumference}`}
            strokeDashoffset="0"
            animate={{ strokeDasharray: `${dash} ${circumference}` }}
            transition={{ duration: 0.3 }}
          />
        </svg>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={count}
            className="counter-number"
            initial={{ y: -40, opacity: 0, scale: 0.6 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.6 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="counter-of">of {target}</p>
    </div>
  );
}
