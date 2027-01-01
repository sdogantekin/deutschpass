/** Instead of expo-sqlite/kv-store, which needs a phone. */
export function createFakeStorage() {
  const saved = new Map<string, string>();
  const storage = {
    saved,
    isBroken: false,
    fullFor: null as string | null, // this key cannot be written
    getItemSync(key: string): string | null {
      if (storage.isBroken) throw new Error("No database");
      return saved.get(key) ?? null;
    },
    setItemSync(key: string, value: string): void {
      if (storage.isBroken || key === storage.fullFor) throw new Error("No database");
      saved.set(key, value);
    },
  };
  return storage;
}
