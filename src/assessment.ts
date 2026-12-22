import { academy } from "./content.ts";
import { item } from "./bank.ts";
import { shuffle } from "./engine.ts";
import type { Progress, Attempt } from "./progress.ts";

export const routeOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export function diagnosticItem(id: number, answers: Attempt[]) {
  const prior = answers.filter((a) => a.id === id);
  // Anchor listening and reading even when the learner follows the easier path.
  const index =
    prior.length === 0
      ? 0
      : prior.length === 1
        ? id === 5 || id === 3 || id === 0
          ? 1
          : prior[0].ok
            ? 2
            : 1
        : prior.every((a) => a.ok)
          ? 5
          : 3;
  return item(id, index);
}
export function diagnose(p: Progress, answers: Attempt[]): Progress {
  if (
    answers.length !== 27 ||
    routeOrder.some((id) => answers.filter((a) => a.id === id).length !== 3)
  )
    throw Error("Diagnóstico incompleto");
  const score = (id: number) =>
    answers.filter((a) => a.id === id && a.ok).length;
  const done = [
    ...new Set([...p.done, ...routeOrder.filter((id) => score(id) === 3)]),
  ];
  const candidates = routeOrder.filter((id) => !done.includes(id));
  const start = [...(candidates.length ? candidates : routeOrder)].sort(
    (a, b) => score(a) - score(b),
  )[0];
  return {
    ...p,
    done,
    accredited: [
      ...new Set([
        ...(p.accredited ?? []),
        ...routeOrder.filter((id) => score(id) === 3),
      ]),
    ],
    lastUnit: undefined,
    resume: undefined,
    start,
    selected: undefined,
    history: [...p.history, ...answers],
    report: answers,
  };
}
export function recommended(p: Progress) {
  if (p.selected !== undefined) return p.selected;
  const order = academy.map((u) => u.id);
  const start = Math.max(0, order.indexOf(p.start ?? 0));
  return (
    [...order.slice(start), ...order.slice(0, start)].find(
      (id) => !p.done.includes(id),
    ) ?? order[start]
  );
}
export function evidence(history: Attempt[], skill: string) {
  const attempts = history.filter((a) => a.skill === skill);
  const unique = [
    ...new Map(
      attempts.map((a) => [a.id + "|" + a.prompt + "|" + a.answer, a]),
    ).values(),
  ];
  const hits = attempts.filter((a) => a.ok).length;
  const mastery =
    unique.length < 3
      ? null
      : Math.round(
          (100 * (unique.filter((a) => a.ok).length + 1)) / (unique.length + 2),
        );
  return { hits, count: attempts.length, distinct: unique.length, mastery };
}
export function extraPractice(id: number, p: Progress) {
  const last = p.history.filter((a) => a.id === id).slice(-3);
  const cards = shuffle([0, 1, 2, 3, 4, 5]).map((i) => item(id, i));
  return cards
    .sort(
      (a, b) =>
        Number(last.some((x) => x.answer === a.answer)) -
        Number(last.some((x) => x.answer === b.answer)),
    )
    .slice(0, 3)
    .sort((a, b) => Number(a.kind === "write") - Number(b.kind === "write"));
}
