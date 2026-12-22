import type { Unit } from "./content.ts";
export function shuffle<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(
      /\b(i'm|you're|we're|they're|he's|she's|it's|i've|we've|they've|isn't|aren't|wasn't|weren't|don't|doesn't|didn't|can't|cannot|won't|i'll|we'll|couldn't|shouldn't|wouldn't|hasn't|haven't|hadn't|colour|colours|favourite|centre|travelling|travelled|cancelled|organise)\b/g,
      (v) =>
        (
          ({
            "i'm": "i am",
            "you're": "you are",
            "we're": "we are",
            "they're": "they are",
            "he's": "he is",
            "she's": "she is",
            "it's": "it is",
            "i've": "i have",
            "we've": "we have",
            "they've": "they have",
            "isn't": "is not",
            "aren't": "are not",
            "wasn't": "was not",
            "weren't": "were not",
            "don't": "do not",
            "doesn't": "does not",
            "didn't": "did not",
            "can't": "can not",
            cannot: "can not",
            "won't": "will not",
            "i'll": "i will",
            "we'll": "we will",
            "couldn't": "could not",
            "shouldn't": "should not",
            "wouldn't": "would not",
            "hasn't": "has not",
            "haven't": "have not",
            "hadn't": "had not",
            colour: "color",
            colours: "colors",
            favourite: "favorite",
            centre: "center",
            travelling: "traveling",
            travelled: "traveled",
            cancelled: "canceled",
            organise: "organize",
          }) as Record<string, string>
        )[v],
    )
    .normalize("NFD")
    .replace(/[\u0300-\u036f.,?!¿¡:;“”"…]/g, "")
    .trim()
    .replace(/\s+/g, " ");
export function questions(u: Unit) {
  const [a, b, c] = shuffle(u.pairs);
  const words = shuffle(u.pairs).sort(
    (x, y) => y[0].split(" ").length - x[0].split(" ").length,
  )[0];
  const parts = words[0].split(" ");
  const single = parts.length === 1;
  const q = (
    skill: string,
    prompt: string,
    answer: string,
    options: string[] = [],
    kind = "pick",
    audio = "",
  ) => ({
    id: u.id,
    skill,
    prompt,
    answer,
    options: shuffle(options),
    kind,
    audio,
  });
  return [
    q(
      "Vocabulario",
      "¿Qué significa “" + a[0] + "”?",
      a[1],
      u.pairs.map((p) => p[1]),
    ),
    q("Escritura", "Traducí al inglés · " + b[1], b[0], [], "write"),
    q(
      "Gramática",
      "Completá · " +
        (single ? words[0][0] + "___" : parts.slice(0, -1).join(" ") + " ___") +
        " (" +
        words[1] +
        ")",
      single ? words[0].slice(1) : parts.at(-1)!,
      [],
      "write",
    ),
    q(
      "Escritura",
      (single ? "Ordená las letras" : "Ordená las palabras") + " · " + words[1],
      words[0],
      single ? [...words[0]] : parts,
      single ? "letters" : "order",
    ),
    q(
      "Vocabulario",
      "Relacioná cada expresión con su significado",
      "",
      u.pairs.map((p) => p[1]),
      "match",
    ),
    q(
      "Escucha",
      "Escuchá y elegí la traducción",
      c[1],
      u.pairs.map((p) => p[1]),
      "listen",
      c[0],
    ),
    q("Lectura", u.prompt, u.answer, u.choices),
  ];
}
export type Question = ReturnType<typeof questions>[number] & { why?: string };
