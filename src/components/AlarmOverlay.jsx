import { motion } from 'framer-motion';

export function AlarmOverlay({ targetCount, onDismiss }) {
  return (
    <motion.div
      className="alarm-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="alarm-content"
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.05 }}
      >
        <div className="alarm-icon">🔔</div>
        <h2 className="alarm-title">{targetCount} whistles!</h2>
        <p className="alarm-subtitle">Turn off the gas now</p>
        <p className="alarm-nepali">ग्यास बन्द गर्नुस्</p>
        <motion.button
          className="btn btn-start alarm-dismiss"
          whileTap={{ scale: 0.95 }}
          onClick={onDismiss}
        >
          Done
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
