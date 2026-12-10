/**
 * Configurable failure simulator for testing optimistic UI rollback resilience.
 * Default production probability is 20% (0.2) per IFG technical test specification.
 */
const DEFAULT_FAILURE_RATE = 0.2;

let currentFailureRate = DEFAULT_FAILURE_RATE;

export function getFailureRate(): number {
  return currentFailureRate;
}

export function setFailureRate(rate: number): void {
  if (rate < 0 || rate > 1) {
    throw new RangeError("Failure rate must be between 0 and 1.");
  }
  currentFailureRate = rate;
}

export function resetFailureRate(): void {
  currentFailureRate = DEFAULT_FAILURE_RATE;
}

export function shouldSimulateFailure(randomFn: () => number = Math.random): boolean {
  if (currentFailureRate <= 0) {
    return false;
  }
  if (currentFailureRate >= 1) {
    return true;
  }
  return randomFn() < currentFailureRate;
}
