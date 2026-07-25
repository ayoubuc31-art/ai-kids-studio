// Helper utility for browser Speech Synthesis (Audio Voiceover Preview)

export function speakText(text: string, language: 'en' | 'ar', onEnd?: () => void) {
  if (!('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis is not supported in this browser.');
    return null;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'ar' ? 'ar-SA' : 'en-US';
  utterance.rate = 0.95; // Slightly slower and clearer for kids
  utterance.pitch = 1.1; // Friendly warm pitch

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
