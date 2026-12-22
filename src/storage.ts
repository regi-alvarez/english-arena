import { initial, type Progress } from "./progress";
export interface Repository {
  load(): Progress;
  save(p: Progress): void;
}
const key = "english-arena:v1";
export const local: Repository = {
  load() {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? initial;
  },
  save(p) {
    localStorage.setItem(key, JSON.stringify(p));
  },
};
