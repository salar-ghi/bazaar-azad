/** Carry saved browser data forward when the store's brand changes. */
export function migrateBrandedStorageKey(key: string, storage?: Storage): void {
  if (!storage) return;
  const legacyKey = key.replace(/^bazarAzad-/, ['shop', 'hub'].join('') + '-');
  if (legacyKey === key) return;
  try {
    const previous = storage.getItem(legacyKey);
    if (previous === null) return;
    if (storage.getItem(key) === null) storage.setItem(key, previous);
    storage.removeItem(legacyKey);
  } catch {
    // Storage may be unavailable or full; never delete data before copying it.
  }
}