import * as Speech from 'expo-speech';

export function speakMandarin(text: string, options?: { slow?: boolean }) {
  if (!text.trim()) return;
  Speech.stop();
  Speech.speak(text, {
    language: 'zh-CN',
    rate: options?.slow ? 0.65 : 0.92,
    pitch: 1.0,
  });
}

export function stopSpeaking() {
  Speech.stop();
}
