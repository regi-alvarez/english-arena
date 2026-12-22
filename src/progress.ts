import type { Topic } from "./interests.ts";
import type { Question } from "./engine.ts";
export type Attempt = {
  exerciseId?: string;
  response?: string;
  source?: "diagnostic" | "exam" | "practice" | "arena";
  why?: string;
  id: number;
  skill: string;
  day: string;
  ok: boolean;
  prompt: string;
  answer: string;
};
export type Progress = {
  lastUnit?: number;
  completed?: number[];
  accredited?: number[];
  resume?: { id: number; deck: Question[]; index: number; score: number };
  interests?: Topic[];
  welcome?: 1 | 2 | 3 | 4;
  diagnostic?: { sequence: number[]; answers: Attempt[] };
  start?: number;
  selected?: number;
  report?: Attempt[];
  history: Attempt[];
  done: number[];
  records: Record<string, number>;
};
export const initial: Progress = { history: [], done: [], records: {} };
export function dateKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function stats(p: Progress) {
  const days = new Set(p.history.map((a) => a.day));
  let streak = 0;
  const offset = days.has(dateKey()) ? 0 : 1;
  while (days.has(dateKey(-offset - streak))) streak++;
  const eligible = p.history.filter(
    (a) => a.source !== "diagnostic" && a.source !== "exam",
  );
  const today = eligible.filter((a) => a.day === dateKey());
  const missions: [string, number, number, number][] = [
    ["Resolvé 5 ejercicios", today.length, 5, 20],
    ["Acertá 3 respuestas", today.filter((a) => a.ok).length, 3, 15],
    [
      "Leé o escuchá",
      today.filter((a) => ["Lectura", "Escucha"].includes(a.skill)).length,
      1,
      10,
    ],
  ];
  const groups = new Map<string, Attempt[]>();
  for (const a of eligible) {
    if (!groups.has(a.day)) groups.set(a.day, []);
    groups.get(a.day)!.push(a);
  }
  const correct = p.history.filter((a) => a.ok).length;
  const rewarded = new Set<string>();
  let xp = 0;
  for (const a of eligible) {
    if (!a.ok) continue;
    const key = rewardKey(a);
    if (!a.source || !rewarded.has(key)) xp += 10;
    rewarded.add(key);
  }
  for (const g of groups.values())
    xp +=
      (g.length >= 5 ? 20 : 0) +
      (g.filter((a) => a.ok).length >= 3 ? 15 : 0) +
      (g.some((a) => ["Lectura", "Escucha"].includes(a.skill)) ? 10 : 0);
  return { xp, level: 1 + Math.floor(xp / 200), streak, missions, correct };
}
export function finish(
  p: Progress,
  id: number,
  mode: string,
  score: number,
  total: number,
) {
  if (mode)
    return {
      ...p,
      records: { ...p.records, [mode]: Math.max(score, p.records[mode] || 0) },
    };
  if (p.selected === id) p = { ...p, selected: undefined };
  return score >= Math.ceil(total * 0.7) && !p.done.includes(id)
    ? { ...p, done: [...p.done, id] }
    : p;
}
// Prioritize unanswered mistakes, then revisit completed topics at increasing intervals.
export function reviewFor(p: Progress) {
  const seen = new Set<string>();
  for (const a of p.history.slice().reverse()) {
    const key = JSON.stringify([a.id, a.prompt, a.answer]);
    if (!seen.has(key) && !a.ok) return { id: a.id, label: "Repasar errores" };
    seen.add(key);
  }
  for (const id of p.done) {
    const attempts = p.history.filter((a) => a.id === id);
    const days = new Set(attempts.map((a) => a.day)).size;
    const interval = [1, 3, 7, 14][Math.min(3, days - 1)];
    if (days && attempts.at(-1)!.day <= dateKey(-interval))
      return { id, label: "Repaso espaciado" };
  }
}

function rewardKey(a: Attempt) {
  return JSON.stringify([a.id, a.prompt, a.answer]);
}
export function sessionXP(p: Progress, from: number) {
  const before = { ...p, history: p.history.slice(0, from) };
  return stats(p).xp - stats(before).xp;
}
