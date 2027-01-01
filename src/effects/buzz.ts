// A tiny tick in the hand when a cleaning is saved: not supported on iOS Safari, where it is simply skipped.
export const buzz = (): void => {
  if (typeof navigator.vibrate === 'function') navigator.vibrate(15)
}
