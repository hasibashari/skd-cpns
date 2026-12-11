import { useCallback, useEffect, useState } from 'react';

export type QuestionFontSize = 'normal' | 'large';

const STORAGE_KEY = 'skd_question_font_size';

function readStoredFontSize(): QuestionFontSize {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'large' ? 'large' : 'normal';
  } catch {
    return 'normal';
  }
}

export function useReadingPreference() {
  const [fontSize, setFontSizeState] = useState<QuestionFontSize>(readStoredFontSize);

  const setFontSize = useCallback((next: QuestionFontSize) => {
    setFontSizeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new CustomEvent('skd-font-pref', { detail: next }));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<QuestionFontSize>).detail;
      if (detail === 'normal' || detail === 'large') {
        setFontSizeState(detail);
      }
    };
    window.addEventListener('skd-font-pref', handler);
    return () => window.removeEventListener('skd-font-pref', handler);
  }, []);

  return { fontSize, setFontSize };
}
