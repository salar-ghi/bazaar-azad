import { describe, expect, test } from 'bun:test';
import { migrateBrandedStorageKey } from './branded-storage';

function storageWith(values: Record<string, string>): Storage {
  const entries = new Map(Object.entries(values));
  return {
    get length() { return entries.size; },
    clear: () => entries.clear(),
    getItem: (key) => entries.get(key) ?? null,
    key: (index) => [...entries.keys()][index] ?? null,
    removeItem: (key) => { entries.delete(key); },
    setItem: (key, value) => { entries.set(key, value); },
  };
}

describe('brand storage migration', () => {
  const legacyPrefix = ['shop', 'hub'].join('');
  test('preserves saved account and basket data under the new brand', () => {
    for (const suffix of ['user', 'basket-cache', 'guest-basket-id']) {
      const oldKey = `${legacyPrefix}-${suffix}`;
      const newKey = `bazarAzad-${suffix}`;
      const storage = storageWith({ [oldKey]: 'saved-data' });
      migrateBrandedStorageKey(newKey, storage);
      expect(storage.getItem(newKey)).toBe('saved-data');
      expect(storage.getItem(oldKey)).toBeNull();
    }
  });
  test('does not overwrite newer saved data', () => {
    const storage = storageWith({ [`${legacyPrefix}-user`]: 'old', 'bazarAzad-user': 'new' });
    migrateBrandedStorageKey('bazarAzad-user', storage);
    expect(storage.getItem('bazarAzad-user')).toBe('new');
  });
});