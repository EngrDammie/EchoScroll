import { useState, useRef, useCallback, useEffect } from 'react';
import { chunkText } from '../utils/chunkingEngine';
import { useLocalStorage } from './useLocalStorage';

export default function useTTS() {
  const [sentences, setSentences] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playbackState, setPlaybackState] = useState('stopped'); 
  const [progress, setProgress] = useState(0);
  const [voices, setVoices] = useState([]);
  const [fileName, setFileName] = useState('');

  const [voiceURI, setVoiceURI] = useLocalStorage('echoscroll_voice', '');
  const [rate, setRate] = useLocalStorage('echoscroll_rate', 1);
  const [pitch, setPitch] = useLocalStorage('echoscroll_pitch', 1);

  const synthRef = useRef(window.speechSynthesis);
  const utteranceRef = useRef(null);
  const currentIndexRef = useRef(0);
  const isPausedRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const loadVoices = useCallback(() => {
    const available = synthRef.current.getVoices();
    if (available.length > 0) {
      setVoices(available);
      if (!voiceURI && available.length > 0) {
        setVoiceURI(available[0].voiceURI);
      }
    }
  }, [voiceURI, setVoiceURI]);

  useEffect(() => {
    loadVoices();
    synthRef.current.addEventListener('voiceschanged', loadVoices);
    return () => {
      synthRef.current.removeEventListener('voiceschanged', loadVoices);
    };
  }, [loadVoices]);

  const findVoice = useCallback(() => {
    if (!voiceURI) return null;
    return voices.find((v) => v.voiceURI === voiceURI) || null;
  }, [voiceURI, voices]);

  function speakSentence(index) {
    if (index >= sentences.length) {
      setPlaybackState('stopped');
      setProgress(100);
      return;
    }

    const text = sentences[index];
    if (!text || text.trim().length === 0) {
      setCurrentIndex(index + 1);
      setProgress(((index + 1) / sentences.length) * 100);
      speakSentence(index + 1);
      return;
    }

    if (synthRef.current.speaking && !isPausedRef.current) {
      synthRef.current.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = findVoice();
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onend = () => {
      const next = currentIndexRef.current + 1;
      setCurrentIndex(next);
      setProgress((next / sentences.length) * 100);
      speakSentence(next);
    };

    utterance.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        const next = currentIndexRef.current + 1;
        setCurrentIndex(next);
        setProgress((next / sentences.length) * 100);
        speakSentence(next);
      }
    };

    utteranceRef.current = utterance;
    isPausedRef.current = false;
    synthRef.current.speak(utterance);
  }

  const play = useCallback(() => {
    if (playbackState === 'paused') {
      isPausedRef.current = false;
      synthRef.current.resume();
      setPlaybackState('playing');
      return;
    }

    if (playbackState === 'stopped' && sentences.length > 0) {
      setPlaybackState('playing');
      speakSentence(currentIndex);
    }
  }, [playbackState, sentences, currentIndex]);

  const pause = useCallback(() => {
    if (playbackState === 'playing') {
      isPausedRef.current = true;
      synthRef.current.pause();
      setPlaybackState('paused');
    }
  }, [playbackState]);

  const stop = useCallback(() => {
    synthRef.current.cancel();
    isPausedRef.current = false;
    setPlaybackState('stopped');
    setProgress(0);
    setCurrentIndex(0);
  }, []);

  const nextSentence = useCallback(() => {
    const next = Math.min(currentIndex + 1, sentences.length - 1);
    synthRef.current.cancel();
    isPausedRef.current = false;
    setCurrentIndex(next);
    setProgress((next / sentences.length) * 100);
    if (playbackState === 'playing' || playbackState === 'paused') {
      setPlaybackState('playing');
      speakSentence(next);
    }
  }, [currentIndex, sentences.length, playbackState]);

  const prevSentence = useCallback(() => {
    const prev = Math.max(currentIndex - 1, 0);
    synthRef.current.cancel();
    isPausedRef.current = false;
    setCurrentIndex(prev);
    setProgress((prev / sentences.length) * 100);
    if (playbackState === 'playing' || playbackState === 'paused') {
      setPlaybackState('playing');
      speakSentence(prev);
    }
  }, [currentIndex, sentences.length, playbackState]);

  const loadDocument = useCallback((text, name) => {
    stop();
    const chunked = chunkText(text);
    setSentences(chunked);
    setCurrentIndex(0);
    setProgress(0);
    setFileName(name);
    setPlaybackState('stopped');
  }, [stop]);

  return {
    sentences,
    currentIndex,
    setCurrentIndex,
    playbackState,
    progress,
    voices,
    voiceURI,
    setVoiceURI,
    rate,
    setRate,
    pitch,
    setPitch,
    fileName,
    play,
    pause,
    stop,
    nextSentence,
    prevSentence,
    loadDocument,
  };
}
