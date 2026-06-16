import { motion, AnimatePresence } from 'framer-motion';

function formatDuration(seconds) {
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function HistoryLog({ sessions, onClear }) {
  if (sessions.length === 0) return null;

  return (
    <div className="history-section">
      <div className="history-header">
        <span className="history-title">Session History</span>
        <button className="clear-btn" onClick={onClear}>Clear</button>
      </div>
      <AnimatePresence>
        {sessions.map(s => (
          <motion.div
            key={s.id}
            className="history-item"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <span className="history-date">{formatDate(s.timestamp)}</span>
            <span className="history-whistles">{s.whistleCount} {s.whistleCount === 1 ? 'whistle' : 'whistles'}</span>
            <span className="history-duration">{formatDuration(s.duration)}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
