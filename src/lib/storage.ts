export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function readJson<T>(
  storage: KeyValueStorage,
  key: string,
  validate: (value: unknown) => value is T,
): T | null {
  const raw = storage.getItem(key);

  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeJson<T>(storage: KeyValueStorage, key: string, value: T) {
  storage.setItem(key, JSON.stringify(value));
}
