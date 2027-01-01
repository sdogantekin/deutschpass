/** Instead of expo-sqlite/kv-store, which needs a phone. */
export function createFakeStorage() {
  const saved = new Map<string, string>();
  const storage = {
    saved,
    isBroken: false,
    getItemSync(key: string): string | null {
      if (storage.isBroken) throw new Error("No database");
      return saved.get(key) ?? null;
    },
    setItemSync(key: string, value: string): void {
      if (storage.isBroken) throw new Error("No database");
      saved.set(key, value);
    },
  };
  return storage;
}
