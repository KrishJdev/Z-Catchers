/** Lock immediately, including a second submit before React renders the disabled button. */
export function createCardSleepAction() {
  let pending = false;
  return async (
    save: () => Promise<boolean | void> | void,
    showError: (message: string | null) => void,
    failure: string,
  ) => {
    if (pending) return false;
    pending = true;
    showError(null);
    try {
      if (await save() !== false) return true;
    } catch {
      // The request may have committed before the connection failed.
    } finally {
      pending = false;
    }
    showError(failure);
    return false;
  };
}
