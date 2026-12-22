import { earnedXP, type Progress } from "./progress.ts";
import { lessons } from "./content.ts";

type Round = {
  day: string;
  at: string | null;
  topic: string | null;
  points: number;
  prompt: string;
  response: string | null;
  answer: string;
  why: string | null;
};
export type Personal = { position: number | null; rounds: Round[] };
const labels = {
  exam: "Examen",
  diagnostic: "Diagnóstico",
  practice: "Práctica",
  arena: "Arena",
};

export function timeline(p: Progress, rounds: Round[] = []) {
  const xp = earnedXP(p.history);
  const entries = p.history
    .map((a, i) => ({
      ...a,
      title: lessons[a.id]?.title ?? "Ejercicio anterior",
      mode:
        a.modality ??
        (a.source ? labels[a.source] : "Sin modalidad registrada"),
      value: xp[i] + " XP",
      why: a.why ?? lessons[a.id]?.rule,
      at: a.at ?? "",
    }))
    .reverse();
  const official = rounds.map((r) => ({
    ...r,
    at: r.at ?? "",
    title: r.topic ?? "Desafío diario",
    mode: "Desafío diario",
    ok: r.points > 0,
    value: r.points + " pts",
  }));
  return [...entries, ...official].sort(
    (a, b) => Date.parse(b.at || b.day) - Date.parse(a.at || a.day),
  );
}
export type Activity = ReturnType<typeof timeline>[number];
export function filtered(
  list: Activity[],
  from: string,
  to: string,
  mode: string,
) {
  return list.filter(
    (a) =>
      (!from || a.day >= from) &&
      (!to || a.day <= to) &&
      (!mode || mode === a.mode),
  );
}
