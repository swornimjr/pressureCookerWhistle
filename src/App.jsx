import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWhistleDetector } from './hooks/useWhistleDetector';
import { PressureCooker } from './components/PressureCooker';
import { SteamParticles } from './components/SteamParticles';
import { WhistleCounter } from './components/WhistleCounter';
import { AudioLevel } from './components/AudioLevel';
import { HistoryLog } from './components/HistoryLog';
import { TargetSetter } from './components/TargetSetter';
import { AlarmOverlay } from './components/AlarmOverlay';
import './App.css';

const HISTORY_KEY = 'whistle_sessions';

function loadSessions() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) ?? []; }
  catch { return []; }
}

function saveSessions(sessions) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(sessions));
}

function playAlarm() {
  try {
    const ctx = new AudioContext();
    [0, 0.35, 0.7, 1.05, 1.4].forEach(offset => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = offset % 0.7 === 0 ? 1046 : 880;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0, ctx.currentTime + offset);
      gain.gain.linearRampToValueAtTime(0.7, ctx.currentTime + offset + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.28);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.3);
    });
  } catch {
    // audio not available
  }
}

export default function App() {
  const [target, setTarget] = useState(7);
  const [sensitivity, setSensitivity] = useState(0.05);
  const [sessions, setSessions] = useState(loadSessions);
  const [alarmTriggered, setAlarmTriggered] = useState(false);
  const alarmFiredRef = useRef(false);

  const { isListening, whistleCount, isWhistling, isCandidate, audioLevel, error, startListening, stopListening, reset } =
    useWhistleDetector(sensitivity);

  // Trigger alarm when target is reached
  useEffect(() => {
    if (whistleCount >= target && isListening && !alarmFiredRef.current) {
      alarmFiredRef.current = true;
      const { duration } = stopListening();
      const newSession = { id: Date.now(), timestamp: Date.now(), whistleCount, duration };
      const updated = [newSession, ...sessions].slice(0, 10);
      setSessions(updated);
      saveSessions(updated);
      playAlarm();
      if (navigator.vibrate) navigator.vibrate([300, 100, 300, 100, 300]);
      setAlarmTriggered(true);
    }
  }, [whistleCount, target, isListening, stopListening, sessions]);

  const handleStop = useCallback(() => {
    const { duration } = stopListening();
    if (whistleCount > 0) {
      const newSession = { id: Date.now(), timestamp: Date.now(), whistleCount, duration };
      const updated = [newSession, ...sessions].slice(0, 10);
      setSessions(updated);
      saveSessions(updated);
    }
  }, [stopListening, whistleCount, sessions]);

  const handleReset = useCallback(() => {
    if (!isListening) {
      reset();
      alarmFiredRef.current = false;
    }
  }, [isListening, reset]);

  const handleDismiss = useCallback(() => {
    setAlarmTriggered(false);
    reset();
    alarmFiredRef.current = false;
  }, [reset]);

  const clearHistory = useCallback(() => {
    setSessions([]);
    saveSessions([]);
  }, []);

  return (
    <div className="app">
      <AnimatePresence>
        {alarmTriggered && (
          <AlarmOverlay targetCount={target} onDismiss={handleDismiss} />
        )}
      </AnimatePresence>

      <header className="app-header">
        <h1 className="app-title">Cooker Whistle</h1>
        <p className="app-subtitle">दाल मासु पकाउनको लागि</p>
      </header>

      <TargetSetter target={target} onChange={setTarget} disabled={isListening} />

      <WhistleCounter count={whistleCount} target={target} />

      <div className="cooker-container">
        <AnimatePresence>
          {isWhistling && (
            <motion.div
              className="whistle-flash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            />
          )}
        </AnimatePresence>
        <SteamParticles isWhistling={isWhistling} />
        <PressureCooker isWhistling={isWhistling} />
      </div>

      <AnimatePresence mode="wait">
        {isWhistling ? (
          <motion.div key="whistling" className="status-badge status-whistle"
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
            Whistle detected!
          </motion.div>
        ) : isListening ? (
          <motion.div key="listening" className="status-badge status-listening"
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
            Listening...
          </motion.div>
        ) : (
          <motion.div key="idle" className="status-badge status-idle"
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
            Press Start to begin
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="error-msg">{error}</p>}

      {isListening && (
        <AudioLevel
          level={audioLevel}
          sensitivity={sensitivity}
          onSensitivityChange={setSensitivity}
          isCandidate={isCandidate}
        />
      )}

      <div className="controls">
        {!isListening ? (
          <motion.button className="btn btn-start" whileTap={{ scale: 0.95 }} onClick={startListening}>
            Start
          </motion.button>
        ) : (
          <motion.button className="btn btn-stop" whileTap={{ scale: 0.95 }} onClick={handleStop}>
            Stop
          </motion.button>
        )}
        <motion.button
          className="btn btn-reset"
          whileTap={{ scale: 0.95 }}
          onClick={handleReset}
          disabled={isListening}
        >
          Reset
        </motion.button>
      </div>

      <HistoryLog sessions={sessions} onClear={clearHistory} />
    </div>
  );
}
