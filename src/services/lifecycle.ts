/** Lets the PWA updater force a save before the page reloads. */
const handlers = new Set<() => void>();

export function onFlush(fn: () => void) {
  handlers.add(fn);
  return () => {
    handlers.delete(fn);
  };
}

export function flushBeforeReload() {
  handlers.forEach((h) => {
    try {
      h();
    } catch {
      /* ignore */
    }
  });
}
