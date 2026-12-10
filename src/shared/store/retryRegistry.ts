/**
 * External callback registry for toast retry actions.
 * Keeps non-serializable functions outside Redux state so RTK serializability
 * checks remain strictly intact.
 */
const retryActionRegistry = new Map<string, () => void>();

export function registerRetryAction(retryId: string, callback: () => void): void {
  retryActionRegistry.set(retryId, callback);
}

export function executeRetryAction(retryId: string): boolean {
  const action = retryActionRegistry.get(retryId);
  if (!action) {
    return false;
  }
  retryActionRegistry.delete(retryId);
  action();
  return true;
}

export function unregisterRetryAction(retryId: string): void {
  retryActionRegistry.delete(retryId);
}

export function clearRetryActions(): void {
  retryActionRegistry.clear();
}
