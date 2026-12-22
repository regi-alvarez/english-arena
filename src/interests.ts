import { shuffle, type Question } from "./engine.ts";
import type { Progress } from "./progress.ts";
export const topics = [
  "Videojuegos",
  "Tecnología",
  "Música",
  "Viajes",
  "Deportes",
  "Cine",
  "Ciencia",
  "Cultura general",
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
  Ciencia: {
    thing: ["a microscope", "un microscopio"],
    routine: ["run tests", "Hago pruebas"],
    she: ["runs tests", "hace pruebas"],
    question: ["run tests", "Hacés pruebas"],
    command: ["lab report", "el informe del laboratorio"],
  },
  "Cultura general": {
    thing: ["a book", "un libro"],
    routine: ["read about history", "Leo sobre historia"],
    she: ["reads about history", "lee sobre historia"],
    question: ["read about history", "Leés sobre historia"],
    command: ["encyclopedia", "la enciclopedia"],
  },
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
  if (id < 9) return pairs[id];
  if (id <= 22) return pairs[id === 16 ? 4 : id === 17 ? 8 : 6];
  const [resource, recurso] = command;
  if (id <= 30)
    return ["I opened the " + resource + " yesterday", "Ayer abrí " + recurso];
  if (id <= 38)
    return [
      "If you open the " + resource + ", I will explain",
      "Si abrís " + recurso + ", te explicaré",
    ];
  return [
    "Had I opened the " + resource + ", I would have noticed",
    "Si hubiera abierto " + recurso + ", me habría dado cuenta",
  ];
}
export function lessonExample(p: Progress, id: number) {
  const selected = topics.filter((t) => p.interests?.includes(t));
  if (!selected.length || (id >= 9 && id < 16)) return;
  const rounds = Math.floor(p.history.filter((a) => a.id === id).length / 10);
  const topic = selected[(id + rounds) % selected.length];
  const [en, es] = example(topic, id);
  return { topic, en, es };
}
export function interestCards(p: Progress): Question[] {
  const selected = topics.filter((t) => p.interests?.includes(t));
  const focus = p.resume?.id ?? p.lastUnit ?? p.selected ?? p.start ?? 0;
  const ids =
    focus >= 23
      ? [focus >= 39 ? 39 : focus >= 31 ? 32 : 23, 6, 7, 8]
      : [0, 4, 5, 6, 7, 8];
  const cards = selected.flatMap((t) =>
    ids.map((id) => {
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
