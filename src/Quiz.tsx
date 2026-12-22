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
  const timed = mode === modes[2],
    survival = mode === modes[1];
  const [deck] = useState(() => {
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
      return [items[0], ...practice, items[6]];
    }
    const pool = lessons.filter(
      (u) =>
        u.id === 0 ||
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
    return Array.from({ length: Math.ceil(size / choices.length) }, () =>
      shuffle(choices),
    )
      .flat()
      .slice(0, size)
      .map((q) => ({ ...q, options: shuffle(q.options) }));
  });
  const [deadline] = useState(() => Date.now() + 60000);
  const [index, next] = useState(0),
    [score, setScore] = useState(0),
    [ended, end] = useState(false),
    [seconds, tick] = useState(60),
    [checked, check] = useState(false);
  const q = deck[index];
  function complete(points: number) {
    save(finish(p, unit.id, mode, points, deck.length));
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
        <div className="stack">
          <h2>
            {mode
              ? "Fin del desafío"
              : score >= 5
                ? "¡Unidad completada!"
                : "Seguí practicando"}
          </h2>
          <p>
            {score} aciertos de {index + Number(checked)} intentos ·{" "}
            {score * 10} XP por respuestas
          </p>
          <p>
            {mode
              ? "Récord personal · " + p.records[mode]
              : "Necesitás 5 de 7 aciertos para avanzar."}
          </p>
          <button className="primary" onClick={exit}>
            Volver
          </button>
        </div>
      ) : (
        <>
          <div className="row my-5">
            {mode
              ? "Puntos · " + score
              : index === 0
                ? "Práctica guiada"
                : index === 6
                  ? "Evaluación"
                  : "Práctica"}{" "}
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
            onAnswer={(ok, skill) => {
              check(true);
              setScore(score + Number(ok));
              save({
                ...p,
                history: [
                  ...p.history,
                  {
                    id: q.id,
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
function Exercise({
  q,
  onAnswer,
  guided,
}: {
  q: Question;
  onAnswer: (ok: boolean, skill: string) => void;
  guided: boolean;
}) {
  const [value, set] = useState(""),
    [result, show] = useState<boolean>(),
    [selected, select] = useState<number[]>([]),
    [fallback, read] = useState(!("speechSynthesis" in window));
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
    const ok = normalize(s) === normalize(solution);
    show(ok);
    onAnswer(ok, q.audio && fallback ? "Lectura" : q.skill);
  }
  return (
    <div className="stack">
      <h2>{q.prompt}</h2>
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
              disabled={result !== undefined || selected.includes(i)}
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
          <b>
            {result ? "¡Correcto! +10 XP" : "Respuesta correcta · " + solution}
          </b>
          <p>
            {q.audio} {u.rule}
          </p>
        </div>
      )}
    </div>
  );
}
