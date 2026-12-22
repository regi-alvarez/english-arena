import { applications, integrator } from "./course";
import { interestCards } from "./interests";
import { extraPractice } from "./assessment";
import { item } from "./bank";
import { sessionXP } from "./progress";
import { useEffect, useState } from "react";
import { Volume2, X, Heart } from "lucide-react";
import { lessons, type Unit } from "./content";
import { questions, normalize, shuffle, type Question } from "./engine";
import { finish, dateKey, type Progress } from "./progress";
export const modes = ["Desafío individual", "Supervivencia", "Contrarreloj"];
type Props = {
  unit: Unit;
  mode: string;
  p: Progress;
  save: (p: Progress) => void;
  exit: () => void;
};
export function Quiz({ unit, mode, p, save, exit }: Props) {
  const final = mode === "Integrador",
    exam = mode === "Examen" || final;
  const resume = !mode && p.resume?.id === unit.id ? p.resume : undefined;
  const [from] = useState(p.history.length);
  const [recordBefore] = useState(
    p.records[final ? "Integrador " + unit.level : mode] ?? 0,
  );
  const timed = mode === modes[2],
    survival = mode === modes[1];
  const [deck] = useState(() => {
    if (resume) return resume.deck;
    if (final) return integrator(unit.level);
    if (exam && unit.id >= 16) {
      const base = questions(unit);
      return shuffle([
        base[6],
        base[5],
        ...shuffle([
          base[1],
          base[2],
          base[3],
          base[4],
          ...applications(unit),
        ]).slice(0, 3),
      ]);
    }
    if (exam)
      return shuffle([0, 1, 2, 3, 4, 5])
        .slice(0, 5)
        .map((i) => item(unit.id, i));
    if (!mode) {
      const items = questions(unit);
      const lastMiss = p.history.findLast((a) => a.id === unit.id && !a.ok);
      const practice = shuffle(items.slice(1, -1));
      if (lastMiss)
        practice.sort(
          (a, b) =>
            Number(b.skill === lastMiss.skill) -
            Number(a.skill === lastMiss.skill),
        );
      return [
        items[0],
        ...practice,
        ...(unit.id < 9
          ? [items[6], ...extraPractice(unit.id, p)]
          : [...shuffle(applications(unit)), items[6]]),
      ];
    }
    const pool = lessons.filter(
      (u) =>
        u.id === (p.lastUnit ?? p.selected ?? p.start ?? 0) ||
        p.done.includes(u.id) ||
        p.history.some((a) => a.id === u.id),
    );
    const choices = pool.flatMap((u) => [
      ...questions(u).filter((q) => q.prompt === u.prompt),
      ...u.pairs.flatMap(([en, es]) => [
        {
          id: u.id,
          skill: "Vocabulario",
          prompt: "Traducí · " + en,
          answer: es,
          kind: "pick",
          audio: "",
          options: u.pairs.map((pair) => pair[1]),
        },
        {
          id: u.id,
          skill: "Vocabulario",
          prompt: "Traducí · " + es,
          answer: en,
          kind: "pick",
          audio: "",
          options: u.pairs.map((pair) => pair[0]),
        },
      ]),
    ]);
    const size = timed || survival ? 100 : 5;
    const custom = mode === modes[0] ? interestCards(p).slice(0, 2) : [];
    const base = Array.from({ length: Math.ceil(size / choices.length) }, () =>
      shuffle(choices),
    )
      .flat()
      .slice(0, size - custom.length)
      .map((q) => ({ ...q, options: shuffle(q.options) }));
    return custom.length ? shuffle([...custom, ...base]) : base;
  });
  const [deadline] = useState(() => Date.now() + 60000);
  const [index, next] = useState(resume?.index ?? 0),
    [score, setScore] = useState(resume?.score ?? 0),
    [ended, end] = useState(false),
    [seconds, tick] = useState(60),
    [checked, check] = useState(false);
  const q: Question = deck[index];
  const required = Math.ceil(deck.length * 0.7);
  function complete(points: number) {
    const result = finish(
      p,
      unit.id,
      final ? "Integrador " + unit.level : exam ? "" : mode,
      points,
      deck.length,
    );
    const key = exam ? "accredited" : "completed";
    save({
      ...result,
      ...(!mode && points >= required ? { lastUnit: undefined } : {}),
      ...(!mode && p.resume?.id === unit.id ? { resume: undefined } : {}),
      ...(!final && (!mode || exam) && points >= required
        ? { [key]: [...new Set([...(p[key] ?? []), unit.id])] }
        : {}),
    });
    end(true);
  }
  useEffect(() => {
    if (!timed || ended) return;
    if (seconds <= 0) {
      complete(score);
      return;
    }
    const timer = setTimeout(
      () => tick(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      1000,
    );
    return () => clearTimeout(timer);
  }, [seconds, ended]);
  const lives = 3 - index - Number(checked) + score;
  const stop = index + 1 === deck.length || (survival && lives === 0);
  return (
    <section className="panel narrow">
      <div className="row">
        <strong>{mode || unit.title}</strong>
        <button aria-label="Salir" onClick={exit}>
          <X />
        </button>
      </div>
      {ended ? (
        <div className="stack celebrate" role="status">
          {mode && mode !== "Examen" && score > recordBefore && (
            <div className="eyebrow">¡Nuevo récord personal!</div>
          )}
          <h2>
            {final
              ? "Integrador · " + unit.level
              : mode && !exam
                ? "Fin del desafío"
                : score >= required
                  ? exam
                    ? "¡Unidad acreditada!"
                    : "¡Unidad completada!"
                  : "Seguí practicando"}
          </h2>
          <p>
            {score} aciertos de {index + Number(checked)} intentos ·{" "}
            {sessionXP(p, from)} XP en esta sesión
          </p>
          <p>
            {final
              ? "Récord · " + p.records["Integrador " + unit.level] + "/8"
              : mode && !exam
                ? "Récord personal · " + p.records[mode]
                : `Acreditación con ${required} de ${deck.length} aciertos.`}
          </p>
          <button className="primary" onClick={exit}>
            Volver
          </button>
        </div>
      ) : (
        <>
          <div className="row my-5">
            {mode && !exam
              ? "Puntos · " + score
              : exam
                ? final
                  ? "Integrador"
                  : "Acreditación"
                : index === 0
                  ? "Práctica guiada"
                  : index === deck.length - 1
                    ? "Challenge"
                    : index >= 6
                      ? "Apply"
                      : "Practice"}{" "}
            {survival ? (
              <span className="flex gap-2">
                <Heart />
                {lives}
              </span>
            ) : timed ? (
              seconds + " s"
            ) : (
              index + 1 + " / " + deck.length
            )}
          </div>
          <Exercise
            key={index}
            q={q}
            guided={!mode && !index}
            onAnswer={(ok, skill, response) => {
              check(true);
              setScore(score + Number(ok));
              save({
                ...p,
                history: [
                  ...p.history,
                  {
                    id: q.id,
                    exerciseId: [q.id, q.kind, q.prompt, q.answer].join("|"),
                    response,
                    at: new Date().toISOString(),
                    modality: final
                      ? "Integrador"
                      : mode ||
                        (unit.level === "DEV" ? "Developers" : "Práctica"),
                    source: exam ? "exam" : mode ? "arena" : "practice",
                    why: q.why,
                    skill,
                    ok,
                    day: dateKey(),
                    prompt: q.prompt,
                    answer:
                      q.answer ||
                      lessons[q.id].pairs
                        .map((pair) => pair.join(" = "))
                        .join(", "),
                  },
                ],
              });
            }}
          />
          {checked && (
            <button
              className="primary mt-5"
              onClick={() => {
                if (stop) complete(score);
                else {
                  if (!mode && unit.level !== "DEV")
                    save({
                      ...p,
                      resume: { id: unit.id, deck, index: index + 1, score },
                    });
                  next(index + 1);
                  check(false);
                }
              }}
            >
              {stop ? "Ver resultado" : "Siguiente"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
export function Exercise({
  q,
  onAnswer,
  guided,
}: {
  q: Question;
  onAnswer: (ok: boolean, skill: string, response: string) => void;
  guided: boolean;
}) {
  const [value, set] = useState(""),
    [result, show] = useState<boolean>(),
    [selected, select] = useState<number[]>([]),
    [fallback, read] = useState(!("speechSynthesis" in window));
  const [heard, listen] = useState(false);
  const needsAudio = !!q.audio && !fallback && !heard;
  const u = lessons[q.id],
    match = q.kind === "match",
    write = q.kind === "write",
    order = ["order", "letters"].includes(q.kind);
  const solution = match
    ? u.pairs.map((pair) => pair[1]).join(" | ")
    : q.answer;
  const response =
    order || match
      ? selected
          .map((i) => q.options[i])
          .join(match ? " | " : q.kind === "letters" ? "" : " ")
      : value;
  function submit(s: string) {
    const ok =
      q.kind === "write"
        ? normalize(s) === normalize(solution)
        : s === solution;
    if (result !== undefined) return;
    show(ok);
    onAnswer(ok, q.audio && fallback ? "Lectura" : q.skill, s);
  }
  return (
    <div className="stack">
      <h2>{q.prompt}</h2>
      {write && (
        <p className="caption">
          Usá el modelo de la unidad. Se comprueban respuestas concretas y
          variantes conocidas.
        </p>
      )}
      {guided && <p>Pista · {u.rule}</p>}
      {q.audio &&
        (fallback ? (
          <p>Lectura alternativa · {q.audio}</p>
        ) : (
          <div className="flex gap-4">
            <button
              className="option flex gap-2"
              onClick={() => {
                const msg = new SpeechSynthesisUtterance(q.audio);
                msg.lang = "en-US";
                msg.rate = 0.8;
                msg.onend = () => listen(true);
                msg.onerror = () => read(true);
                speechSynthesis.speak(msg);
              }}
            >
              <Volume2 /> Reproducir
            </button>
            <button onClick={() => read(true)}>Leer texto</button>
          </div>
        ))}
      {match &&
        u.pairs.map(([en], i) => (
          <div key={en}>
            {en} → {q.options[selected[i]] || "…"}
          </div>
        ))}
      {order && <p>{response || "…"}</p>}
      {write ? (
        <input
          aria-label="Respuesta"
          maxLength={300}
          placeholder="Tu respuesta"
          className="option"
          disabled={result !== undefined}
          value={value}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && value.trim()) submit(value);
          }}
        />
      ) : (
        <div className={order ? "flex gap-2 flex-wrap" : "grid gap-3"}>
          {q.options.map((o, i) => (
            <button
              key={i}
              className={
                "option " +
                (result !== undefined && o === q.answer
                  ? "good"
                  : o === value
                    ? "bad"
                    : "")
              }
              disabled={
                needsAudio || result !== undefined || selected.includes(i)
              }
              onClick={() => {
                if (match || order) select([...selected, i]);
                else {
                  set(o);
                  submit(o);
                }
              }}
            >
              {o}
            </button>
          ))}
        </div>
      )}
      {result === undefined && (write || match || order) && (
        <div className="row">
          {!write && (
            <button onClick={() => select(selected.slice(0, -1))}>
              Deshacer
            </button>
          )}
          <button
            className="primary"
            disabled={
              write ? !value.trim() : selected.length !== q.options.length
            }
            onClick={() => submit(response)}
          >
            Comprobar
          </button>
        </div>
      )}
      {result !== undefined && (
        <div role="status" className={"option " + (result ? "good" : "bad")}>
          <b>{result ? "¡Correcto!" : "Respuesta correcta · " + solution}</b>
          <p>
            {q.audio} {q.why ?? u.rule}
          </p>
        </div>
      )}
    </div>
  );
}
