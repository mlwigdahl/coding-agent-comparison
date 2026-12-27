import { useCallback, useEffect, useRef, useState } from 'react';

/** Slightly longer than the 2s CSS transition in TimelineGrid.module.css. */
const SWITCH_WINDOW_MS = 2100;

/** `isSwitching` is true while a timeline switch is animating; ordinary edits do not animate. */
export function useSwitchAnimation() {
  const [isSwitching, setIsSwitching] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const beginSwitch = useCallback(() => {
    window.clearTimeout(timer.current);
    setIsSwitching(true);
    timer.current = window.setTimeout(() => setIsSwitching(false), SWITCH_WINDOW_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { isSwitching, beginSwitch };
}
