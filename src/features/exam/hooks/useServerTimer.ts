import { useEffect, useRef, useState } from 'react';

export function useServerTimer(
  initialRemainingSeconds: number | null,
  isActive: boolean,
  onExpire: () => void
): number | null {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(initialRemainingSeconds);
  const deadlineRef = useRef<number | null>(null);
  const expiredFiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (initialRemainingSeconds !== null) {
      deadlineRef.current = Date.now() + initialRemainingSeconds * 1000;
      setRemainingSeconds(initialRemainingSeconds);
      expiredFiredRef.current = false;
    } else {
      deadlineRef.current = null;
      setRemainingSeconds(null);
      expiredFiredRef.current = false;
    }
  }, [initialRemainingSeconds]);

  useEffect(() => {
    if (!isActive || deadlineRef.current === null) return;

    const tick = () => {
      if (deadlineRef.current === null) return;
      const secsLeft = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setRemainingSeconds(secsLeft);
      if (secsLeft <= 0 && !expiredFiredRef.current) {
        expiredFiredRef.current = true;
        onExpireRef.current();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, initialRemainingSeconds]);

  return remainingSeconds;
}
