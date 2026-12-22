import { shuffle, type Question } from "./engine.ts";
import type { Progress } from "./progress.ts";
export const topics = [
  "Videojuegos",
  "Tecnología",
  "Música",
  "Viajes",
  "Deportes",
  "Cine",
] as const;
export type Topic = (typeof topics)[number];
export const goals = [
  "Conversar",
  "Viajar",
  "Trabajar en inglés",
  "Preparar exámenes",
  "Leer documentación",
  "Entender series",
];
type Pair = [string, string];
type Context = {
  thing: Pair;
  routine: Pair;
  she: Pair;
  question: Pair;
  command: Pair;
};
const contexts: Record<Topic, Context> = {
  Videojuegos: {
    thing: ["a controller", "un control"],
    routine: ["play online", "Juego en línea"],
    she: ["plays online", "juega en línea"],
    question: ["play online", "Jugás en línea"],
    command: ["game", "el juego"],
  },
  Tecnología: {
    thing: ["a laptop", "una portátil"],
    routine: ["write code", "Escribo código"],
    she: ["writes code", "escribe código"],
    question: ["write code", "Escribís código"],
    command: ["file", "el archivo"],
  },
  Música: {
    thing: ["a guitar", "una guitarra"],
    routine: ["play guitar", "Toco la guitarra"],
    she: ["plays guitar", "toca la guitarra"],
    question: ["play guitar", "Tocás la guitarra"],
    command: ["playlist", "la lista de reproducción"],
  },
  Viajes: {
    thing: ["a ticket", "un pasaje"],
    routine: ["travel by train", "Viajo en tren"],
    she: ["travels by train", "viaja en tren"],
    question: ["travel by train", "Viajás en tren"],
    command: ["map", "el mapa"],
  },
  Deportes: {
    thing: ["a ball", "una pelota"],
    routine: ["play soccer", "Juego al fútbol"],
    she: ["plays soccer", "juega al fútbol"],
    question: ["play soccer", "Jugás al fútbol"],
    command: ["scoreboard", "el marcador"],
  },
  Cine: {
    thing: ["a camera", "una cámara"],
    routine: ["watch films", "Miro películas"],
    she: ["watches films", "mira películas"],
    question: ["watch films", "Mirás películas"],
    command: ["video", "el video"],
  },
};
export function example(topic: Topic, id: number): Pair {
  const {
    thing: [thing, es],
    routine,
    she,
    question,
    command,
  } = contexts[topic];
  const pairs: Pair[] = [
    ["Hi, I need " + thing, "Hola, necesito " + es],
    ["They need " + thing, "Ellos necesitan " + es],
    ["Is it " + thing + "?", "¿Es " + es + "?"],
    ["I " + routine[0] + " twice a week", routine[1] + " dos veces por semana"],
    ["I have " + thing, "Tengo " + es],
    ["I need " + thing, "Necesito " + es],
    ["She " + she[0], "Ella " + she[1]],
    ["Do you " + question[0] + "?", "¿" + question[1] + "?"],
    ["Open the " + command[0], "Abrí " + command[1]],
  ];
  return pairs[id];
}
export function lessonExample(p: Progress, id: number) {
  const selected = topics.filter((t) => p.interests?.includes(t));
  if (!selected.length || id >= 9) return;
  const rounds = Math.floor(p.history.filter((a) => a.id === id).length / 10);
  const topic = selected[(id + rounds) % selected.length];
  const [en, es] = example(topic, id);
  return { topic, en, es };
}
export function interestCards(p: Progress): Question[] {
  const selected = topics.filter((t) => p.interests?.includes(t));
  const cards = selected.flatMap((t) =>
    [0, 4, 5, 6, 7, 8].map((id) => {
      const [prompt, answer] = example(t, id);
      const alternatives = shuffle(topics.filter((x) => x !== t))
        .slice(0, 2)
        .map((x) => example(x, id)[1]);
      return {
        id,
        kind: "pick",
        prompt: "Traducí · " + prompt,
        answer,
        options: shuffle([answer, ...alternatives]),
        skill: "Vocabulario",
        audio: "",
        why: t + " · " + prompt + " significa «" + answer + "».",
      };
    }),
  );
  const counts = new Map<string, number>();
  for (const { prompt } of p.history)
    counts.set(prompt, (counts.get(prompt) ?? 0) + 1);
  const attempts = (q: Question) => counts.get(q.prompt) ?? 0;
  return shuffle(cards).sort((a, b) => attempts(a) - attempts(b));
}
