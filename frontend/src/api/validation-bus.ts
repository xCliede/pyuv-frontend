// hooks/invalidation.ts
type Key = string;

const bus = new EventTarget();

function toKey(deps: unknown[]): Key {
  return JSON.stringify(deps);
}

export function invalidate(deps: unknown[]) {
  const key = toKey(deps);
  bus.dispatchEvent(new CustomEvent<Key>('invalidate', { detail: key }));
}

export function subscribeInvalidation(key: Key, cb: () => void) {
  const handler = (e: Event) => {
    const ce = e as CustomEvent<Key>;
    if (ce.detail === key) cb();
  };
  bus.addEventListener('invalidate', handler);
  return () => bus.removeEventListener('invalidate', handler);
}
