import { useState } from "react";
import { BookOpen, Compass, ScanLine, ArrowRight } from "lucide-react";
import { academy, lessons } from "./content";
import {
  diagnose,
  diagnosticItem,
  evidence,
  recommended,
  routeOrder,
} from "./assessment";
import { skills } from "./bank";
import { shuffle } from "./engine";
import { dateKey, type Attempt, type Progress } from "./progress";
import { Exercise } from "./Quiz";
import { Bar } from "./Dashboard";

type Props = {
  direct?: boolean;
  p: Progress;
  save: (p: Progress) => void;
  close: () => void;
};
export function Report({ p }: { p: Progress }) {
  if (!p.report) return null;
  const report = p.report;
  const strong = skills.filter(
    (s) =>
      evidence(report, s).mastery !== null &&
      report.filter((a) => a.skill === s).every((a) => a.ok),
  );
  const weak = skills.filter((s) => report.some((a) => a.skill === s && !a.ok));
  const passed = routeOrder.filter(
    (id) => report.filter((a) => a.id === id && a.ok).length === 3,
  );
  return (
    <article className="stack my-5">
      <h2>Tu diagnóstico · {report.filter((a) => a.ok).length}/27</h2>
      <p>
        Orientación para practicar. No es una certificación oficial del MCER.
      </p>
      {skills.map((s) => {
        const { hits, count, mastery } = evidence(report, s);
        return (
          <div key={s} className="row flex-wrap">
            <b>{s}</b>
            <span>
              {hits}/{count} aciertos ·{" "}
              {mastery === null
                ? "Sin evaluar"
                : mastery + "% de dominio estimado"}
            </span>
          </div>
        );
      })}
      <p>
        Fortalezas en esta muestra ·{" "}
        {strong.join(", ") || "Todavía sin señales claras"}
      </p>
      <p>
        Para reforzar · {weak.join(", ") || "Probá los talleres de Developers"}
      </p>
      <p>
        Acreditadas en la evaluación ·{" "}
        {passed.map((id) => lessons[id].title).join(", ") || "Ninguna"}
      </p>
      <b>
        {passed.length === 9 ? "Repaso recomendado" : "Recorrido sugerido"} ·{" "}
        {lessons[diagnose({ ...p, history: [] }, report).start!].title} →
        English for Developers
      </b>
    </article>
  );
}
export function Placement({ direct, p, save, close }: Props) {
  const [step, set] = useState(p.diagnostic || direct ? "test" : "choose");
  const [answers, record] = useState<Attempt[]>(p.diagnostic?.answers ?? []);
  const [sequence] = useState(
    () =>
      p.diagnostic?.sequence ?? [
        ...routeOrder,
        ...shuffle(routeOrder),
        ...shuffle(routeOrder),
      ],
  );
  const [index, next] = useState(answers.length);
  const [id, choose] = useState(recommended(p));
  const [q, question] = useState(() =>
    diagnosticItem(sequence[index], answers),
  );
  function start(start: number) {
    save({
      ...p,
      resume: undefined,
      lastUnit: undefined,
      diagnostic: undefined,
      start,
      selected: start,
    });
    close();
  }
  if (step === "report")
    return (
      <section className="narrow">
        <Report p={p} />
        <button className="primary" onClick={close}>
          Ir al inicio <ArrowRight />
        </button>
      </section>
    );
  if (step === "test")
    return (
      <section className="panel narrow stack">
        <div className="row">
          <strong>Diagnóstico · {index + 1}/27</strong>
          <button
            onClick={() => {
              if (p.diagnostic) save({ ...p, diagnostic: undefined });
              record([]);
              next(0);
              question(diagnosticItem(0, []));
              set("choose");
            }}
          >
            Cancelar
          </button>
        </div>
        <Bar percent={(100 * answers.length) / 27} />
        <Exercise
          key={index}
          q={q}
          guided={false}
          onAnswer={(ok, skill, response) =>
            record([
              ...answers,
              {
                id: q.id,
                response,
                skill,
                at: new Date().toISOString(),
                source: "diagnostic",
                day: dateKey(),
                ok,
                prompt: q.prompt,
                answer: q.answer,
                why: q.why,
              },
            ])
          }
        />
        {answers.length > index && (
          <button
            className="primary"
            onClick={() => {
              if (index === 26) {
                save(diagnose({ ...p, diagnostic: undefined }, answers));
                set("report");
              } else {
                if (p.diagnostic)
                  save({ ...p, diagnostic: { sequence, answers } });
                question(diagnosticItem(sequence[index + 1], answers));
                next(index + 1);
              }
              window.scrollTo(0, 0);
            }}
          >
            {index === 26 ? "Ver diagnóstico" : "Siguiente"}
          </button>
        )}
      </section>
    );
  return (
    <section className="stack">
      <div className="eyebrow">ENGLISH ARENA · TU RECORRIDO</div>
      <h1>¿Por dónde querés empezar?</h1>
      <p>
        Podés cambiar tu elección desde Progreso. Tu historial y tus
        acreditaciones se conservan.
      </p>
      <div className="cards">
        <button className="panel stack" onClick={() => start(0)}>
          <BookOpen color="#ac82ff" />
          <h2>Empezar desde cero</h2>
          <p>
            Comenzá por saludos y presentaciones con explicaciones en español.
          </p>
        </button>
        <button
          className="panel stack border-violet-500"
          onClick={() => set("test")}
        >
          <ScanLine color="#48d8ff" />
          <h2>Evaluar mi nivel</h2>
          <p>
            10–15 min · 27 preguntas adaptativas. Acreditá cada tema con 3/3. Se
            guarda al finalizar y no suma XP.
          </p>
        </button>
        <button className="panel stack" onClick={() => set("manual")}>
          <Compass color="#ffca57" />
          <h2>Elegir una unidad</h2>
          <p>Saltá al tema que necesitás y explorá el resto a tu ritmo.</p>
        </button>
      </div>
      {step === "manual" && (
        <div className="row flex-wrap">
          <select
            className="option max-w-full"
            aria-label="Unidad inicial"
            value={id}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {academy.map((u) => (
              <option key={u.id} value={u.id}>
                {u.level} · {u.title}
              </option>
            ))}
          </select>
          <button className="primary" onClick={() => start(id)}>
            Confirmar punto de partida
          </button>
        </div>
      )}
      {p.start !== undefined && (
        <button onClick={close}>Conservar recorrido actual</button>
      )}
    </section>
  );
}
