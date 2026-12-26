export function shouldPollRoster(visible: boolean, online: boolean, busy: boolean) {
  return visible && online && !busy;
}

// A write or session refresh supersedes any older read, including its error and cleanup.
export function createRosterRequests() {
  let active: AbortController | undefined;
  let timeout: ReturnType<typeof setTimeout>;
  function cancel() {
    clearTimeout(timeout);
    active?.abort();
    active = undefined;
  }
  return {
    cancel,
    busy: () => Boolean(active),
    start() {
      cancel();
      const controller = new AbortController();
      active = controller;
      timeout = setTimeout(() => controller.abort(), 15000);
      return {
        signal: controller.signal,
        current: () => active === controller,
        finish() {
          if (active === controller) {
            clearTimeout(timeout);
            active = undefined;
          }
        },
      };
    },
  };
}

export function readNagExpiry(stored: string | null, cycle: string, fallback: number) {
  const [date, expiry] = (stored ?? '').split('|');
  return date === cycle && Number.isFinite(Number(expiry))
    ? Math.max(fallback, Number(expiry)) : fallback;
}

export function watchCooldown(expiry: number, update: (seconds: number) => void) {
  let timer: ReturnType<typeof setTimeout>;
  function tick() {
    const remaining = expiry - Date.now();
    const seconds = Math.max(0, Math.ceil(remaining / 1000));
    update(seconds);
    if (seconds > 0) timer = setTimeout(tick, remaining - (seconds - 1) * 1000);
  }
  tick();
  return () => clearTimeout(timer);
}
