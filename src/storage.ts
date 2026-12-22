import { initial, type Progress } from "./progress.ts";
export interface Repository<T> {
  load(): T;
  save(value: T): void;
}
export function progressStore(
  storage: Pick<Storage, "getItem" | "setItem">,
): Repository<Progress> {
  const key = "english-arena:v2";
  return {
    load() {
      const raw = storage.getItem(key) ?? storage.getItem("english-arena:v1");
      if (!raw) return initial;
      const old: Progress = JSON.parse(raw);
      if (
        !Array.isArray(old.history) ||
        !Array.isArray(old.done) ||
        !old.records
      )
        throw Error("Datos inválidos");
      return { ...old, start: old.start ?? 0 };
    },
    save(p) {
      storage.setItem(key, JSON.stringify(p));
    },
  };
}
export const local: Repository<Progress> = {
  load: () => progressStore(localStorage).load(),
  save: (p) => progressStore(localStorage).save(p),
};
