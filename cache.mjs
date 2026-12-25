// Answers held in memory for a limited time. Every method takes the time in milliseconds.
export function createCache({ size, ttl }) {
  const entries = new Map();
  return {
    get size() {
      return entries.size;
    },
    get(key, now) {
      const entry = entries.get(key);
      return entry && now - entry.at < ttl ? entry.answer : undefined;
    },
    set(key, answer, now) {
      entries.delete(key);
      entries.set(key, { at: now, answer });
      if (entries.size > size) entries.delete(entries.keys().next().value);
    },
    sweep(now) {
      for (const [key, { at }] of entries) {
        if (now - at >= ttl) entries.delete(key);
      }
    },
  };
}
