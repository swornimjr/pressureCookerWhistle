import { useState, useRef, useCallback, useEffect } from 'react';

const FFT_SIZE = 2048;

// Pressure cooker whistle lives in this band
const WHISTLE_MIN_HZ = 800;
const WHISTLE_MAX_HZ = 3200;

// How long the whistle-like sound must stay present before counting
const SUSTAIN_MS = 450;

// Min gap between two counted whistles
const DEBOUNCE_MS = 2500;

// Frequency tonality: peak bin must be X times the average in the band.
// A sharp whistle tone scores 5–15. Speech/noise scores 1–3.
const TONE_RATIO_MIN = 4.5;

// Fraction of total spectral energy that must be in the whistle band.
// Whistle: 0.4–0.7. Broadband noise: 0.1–0.25.
const FREQ_RATIO_MIN = 0.32;

function analyzeFrame(analyser, audioCtx, amplitudeThreshold) {
  // --- Amplitude (RMS) ---
  const timeData = new Float32Array(analyser.fftSize);
  analyser.getFloatTimeDomainData(timeData);
  let sumSq = 0;
  for (let i = 0; i < timeData.length; i++) sumSq += timeData[i] ** 2;
  const rms = Math.sqrt(sumSq / timeData.length);

  if (rms < amplitudeThreshold) return { rms, isCandidate: false };

  // --- Frequency + Tonality ---
  const freqData = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(freqData);

  const binHz = audioCtx.sampleRate / analyser.fftSize;
  const minBin = Math.floor(WHISTLE_MIN_HZ / binHz);
  const maxBin = Math.min(Math.ceil(WHISTLE_MAX_HZ / binHz), freqData.length - 1);

  let totalEnergy = 0;
  let bandEnergy = 0;
  let peakBandVal = 0;

  for (let i = 0; i < freqData.length; i++) {
    totalEnergy += freqData[i];
    if (i >= minBin && i <= maxBin) {
      bandEnergy += freqData[i];
      if (freqData[i] > peakBandVal) peakBandVal = freqData[i];
    }
  }

  const bandBins = maxBin - minBin + 1;
  const bandAvg = bandBins > 0 ? bandEnergy / bandBins : 1;
  const toneRatio = bandAvg > 0 ? peakBandVal / bandAvg : 0;
  const freqRatio = totalEnergy > 0 ? bandEnergy / totalEnergy : 0;

  const isCandidate = freqRatio >= FREQ_RATIO_MIN && toneRatio >= TONE_RATIO_MIN;

  return { rms, isCandidate };
}

export function useWhistleDetector(sensitivity = 0.05) {
  const [isListening, setIsListening] = useState(false);
  const [whistleCount, setWhistleCount] = useState(0);
  const [isWhistling, setIsWhistling] = useState(false);
  const [isCandidate, setIsCandidate] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState(null);

  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastWhistleRef = useRef(0);
  const whistlingRef = useRef(false);
  const sustainStartRef = useRef(null);
  const sessionStartRef = useRef(null);
  const sensitivityRef = useRef(sensitivity);

  useEffect(() => { sensitivityRef.current = sensitivity; }, [sensitivity]);

  const analyze = useCallback(() => {
    if (!analyserRef.current || !audioCtxRef.current) return;

    const { rms, isCandidate: candidate } = analyzeFrame(
      analyserRef.current,
      audioCtxRef.current,
      sensitivityRef.current,
    );

    setAudioLevel(Math.min(rms * 8, 1));
    setIsCandidate(candidate);

    const now = Date.now();

    if (candidate) {
      if (sustainStartRef.current === null) {
        sustainStartRef.current = now;
      } else if (
        now - sustainStartRef.current >= SUSTAIN_MS &&
        !whistlingRef.current &&
        now - lastWhistleRef.current > DEBOUNCE_MS
      ) {
        // Whistle confirmed — sustained long enough
        whistlingRef.current = true;
        lastWhistleRef.current = now;
        sustainStartRef.current = null;
        setIsWhistling(true);
        setWhistleCount(prev => prev + 1);
        if (navigator.vibrate) navigator.vibrate(200);

        setTimeout(() => {
          whistlingRef.current = false;
          setIsWhistling(false);
        }, 1500);
      }
    } else {
      // Sound stopped — reset sustain timer
      sustainStartRef.current = null;
    }

    rafRef.current = requestAnimationFrame(analyze);
  }, []);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;

      const ctx = new AudioContext();
      if (ctx.state === 'suspended') await ctx.resume();
      audioCtxRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = 0.3;
      analyserRef.current = analyser;

      ctx.createMediaStreamSource(stream).connect(analyser);
      sessionStartRef.current = Date.now();

      setIsListening(true);
      setError(null);
      analyze();
    } catch {
      setError('Microphone access denied. Please allow mic permission and try again.');
    }
  }, [analyze]);

  const stopListening = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioCtxRef.current) audioCtxRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());

    audioCtxRef.current = null;
    analyserRef.current = null;
    streamRef.current = null;
    sustainStartRef.current = null;

    setIsListening(false);
    setIsWhistling(false);
    setIsCandidate(false);
    setAudioLevel(0);

    return {
      duration: sessionStartRef.current
        ? Math.floor((Date.now() - sessionStartRef.current) / 1000)
        : 0,
    };
  }, []);

  const reset = useCallback(() => {
    setWhistleCount(0);
    lastWhistleRef.current = 0;
  }, []);

  useEffect(() => () => stopListening(), [stopListening]);

  return {
    isListening, whistleCount, isWhistling, isCandidate,
    audioLevel, error, startListening, stopListening, reset,
  };
}
