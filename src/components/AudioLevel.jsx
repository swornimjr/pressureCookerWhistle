import { motion } from 'framer-motion';

export function AudioLevel({ level, sensitivity, onSensitivityChange, isCandidate }) {
  const barColor = isCandidate
    ? 'linear-gradient(90deg, #f8a840, #f8c940)'
    : 'linear-gradient(90deg, #5dc873, #40a8f8)';

  return (
    <div className="audio-panel">
      <div className="level-row">
        <span className="level-label">
          {isCandidate ? 'Whistle?' : 'Mic Level'}
        </span>
        <div className="level-bar-track">
          <motion.div
            className="level-bar-fill"
            animate={{ width: `${level * 100}%`, background: barColor }}
            transition={{ duration: 0.05 }}
          />
          <div
            className="level-bar-threshold"
            style={{ left: `${sensitivity * 100}%` }}
          />
        </div>
      </div>
      <div className="sensitivity-row">
        <span className="level-label">Threshold</span>
        <input
          type="range"
          min="0.01"
          max="0.25"
          step="0.005"
          value={sensitivity}
          onChange={e => onSensitivityChange(parseFloat(e.target.value))}
          className="sensitivity-slider"
        />
        <span className="sensitivity-value">
          {sensitivity < 0.05 ? 'Low' : sensitivity < 0.13 ? 'Med' : 'High'}
        </span>
      </div>
      <p className="detection-hint">
        Bar turns orange when whistle frequency is matched — sustained tone counts
      </p>
    </div>
  );
}
