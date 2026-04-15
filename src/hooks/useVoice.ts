import { useState, useCallback, useEffect } from 'react';
import { VoicePreference } from '../types';

export function useVoice(preference: VoicePreference = 'default') {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  const speak = useCallback((text: string) => {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    let voice: SpeechSynthesisVoice | undefined;

    if (preference === 'indian-male') {
      voice = voices.find(v => v.lang.includes('en-IN') && (v.name.includes('Male') || v.name.includes('Rishi')));
    } else if (preference === 'indian-female') {
      voice = voices.find(v => v.lang.includes('en-IN') && (v.name.includes('Female') || v.name.includes('Heera') || v.name.includes('Veena')));
    }

    // Fallback if specific preference not found
    if (!voice) {
      voice = voices.find(v => v.lang.includes('en-IN')) || 
              voices.find(v => v.name.includes('Male') || v.name.includes('Google')) || 
              voices[0];
    }

    if (voice) {
      utterance.voice = voice;
    }

    utterance.pitch = preference === 'indian-male' ? 0.85 : 1.0;
    utterance.rate = 0.95;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [voices, preference]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return { speak, stop, isSpeaking };
}
