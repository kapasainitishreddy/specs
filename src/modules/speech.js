export function speechRecognitionAvailable() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startSpeechRecognition({ onResult, onError, lang = 'en-US', continuous = true, interimResults = true } = {}) {
  if (typeof window === 'undefined') return null;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return null;
  const recognition = new Recognition();
  recognition.lang = lang;
  recognition.interimResults = interimResults;
  recognition.continuous = continuous;
  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      transcript += event.results[i][0]?.transcript || '';
    }
    if (transcript) onResult?.(transcript, event);
  };
  recognition.onerror = (event) => onError?.(event.error || 'speech_error');
  try { recognition.start(); return recognition; } catch (error) { onError?.(error.message || 'speech_start_failed'); return null; }
}

export function speak(text, lang = 'en-US') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(String(text || ''));
  utterance.lang = lang;
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}
