import { scenario } from "./scenarios.ts";
import { academy, lessons, type Unit } from "./content.ts";
import { questions, shuffle, type Question } from "./engine.ts";
import type { Progress } from "./progress.ts";
export const levels = [
  {
    id: "A0",
    name: "First Steps",
    goal: "Saludá, reconocé objetos y seguí instrucciones breves.",
    modules: ["Primer contacto", "Tu entorno"],
    tone: "#69f4d4",
  },
  {
    id: "A1",
    name: "The Explorer",
    goal: "Contá cómo es tu día y pedí ayuda en inglés.",
    modules: ["Hábitos y tecnología", "Personas y preferencias"],
    tone: "#70cdff",
  },
  {
    id: "A2",
    name: "The Adventurer",
    goal: "Narrá hechos, compará alternativas y organizá viajes.",
    modules: ["Tiempo y decisiones", "Viajes y trabajo"],
    tone: "#bc9aff",
  },
  {
    id: "B1",
    name: "The Challenger",
    goal: "Relacioná experiencias, opiniones y soluciones.",
    modules: ["Historias y opiniones", "Procesos y problemas"],
    tone: "#ff99cb",
  },
  {
    id: "B2",
    name: "The Strategist",
    goal: "Evaluá argumentos, condiciones y evidencia profesional.",
    modules: ["Hipótesis y evidencia", "Decisiones profesionales"],
    tone: "#ffcb74",
  },
];
export const atLevel = (level: string) =>
  academy.filter((u) => u.level === level);
export function status(p: Progress, id: number) {
  if (p.done.includes(id))
    return p.completed?.includes(id)
      ? "Completada"
      : p.accredited?.includes(id) ||
          (p.report?.some((a) => a.id === id && a.ok) &&
            p.report.filter((a) => a.id === id && a.ok).length === 3)
        ? "Acreditada por evaluación"
        : "Aprobada anteriormente";
  return p.history.some((a) => a.id === id && a.source !== "diagnostic")
    ? "En progreso"
    : "Pendiente";
}
export function applications(u: Unit): Question[] {
  if (!("error" in u)) return [];
  const [model, , third] = u.pairs;
  const base = { id: u.id, audio: "", options: [], kind: "write", why: u.rule };
  return [
    {
      ...base,
      skill: "Gramática",
      prompt: "Corregí según el primer modelo · " + u.error,
      answer: model[0],
    },
    scenario(u.id),
    {
      ...base,
      skill: "Vocabulario",
      prompt: "Elegí la expresión para decir «" + third[1] + "»",
      kind: "pick",
      options: shuffle(u.pairs.map((pair) => pair[0])),
      answer: third[0],
    },
  ];
}
export function integrator(level: string) {
  return shuffle(atLevel(level)).map(
    (u, i) => questions(u)[[6, 1, 5, 3, 0, 2, 6, 1][i]],
  );
}
export function suggestion(p: Progress, goal: string, id: number) {
  const units = atLevel(lessons[id].level);
  const errors = p.history
    .filter((a) => !a.ok && units.some((u) => u.id === a.id))
    .slice(-12);
  const weak = units.find(
    (u) => errors.filter((a) => a.id === u.id).length >= 2,
  );
  if (weak) return { unit: weak, reason: "Para reforzar errores recientes" };
  const focus = /viaj/i.test(goal)
    ? /viaje|planes|pedir|instrucciones|experiencia/i
    : /trabaj|document/i.test(goal)
      ? /reunión|documentación|técnic|profesional|entrevista|instrucciones/i
      : /convers/i.test(goal)
        ? /pedir|opinión|presentaciones|preguntas|contar/i
        : null;
  const match =
    focus && units.find((u) => focus.test(u.title) && !p.done.includes(u.id));
  return match
    ? { unit: match, reason: "Según tu objetivo" }
    : { unit: lessons[id], reason: "Según tu recorrido" };
}
