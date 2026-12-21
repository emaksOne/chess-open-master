import { useEffect, useRef } from 'react';

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

/**
 * Runs `actions[e.key]` on keydown anywhere in the window, except while the user
 * types (chat input, selects) or holds a modifier. Always sees the latest actions.
 */
export function useKeyActions(actions: Record<string, () => unknown>) {
  const latest = useRef(actions);
  latest.current = actions;
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
      const action = latest.current[e.key];
      if (action) {
        e.preventDefault();
        action();
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}
