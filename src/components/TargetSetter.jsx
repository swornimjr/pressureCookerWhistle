import { motion } from 'framer-motion';

export function TargetSetter({ target, onChange, disabled }) {
  return (
    <div className="target-wrapper">
      <p className="target-label">STOP AT</p>
      <div className="target-row">
        <motion.button
          className="target-btn"
          whileTap={{ scale: 0.88 }}
          onClick={() => onChange(Math.max(1, target - 1))}
          disabled={disabled}
        >
          −
        </motion.button>
        <span className="target-number">{target}</span>
        <motion.button
          className="target-btn"
          whileTap={{ scale: 0.88 }}
          onClick={() => onChange(Math.min(30, target + 1))}
          disabled={disabled}
        >
          +
        </motion.button>
      </div>
      <p className="target-hint">whistles</p>
    </div>
  );
}
