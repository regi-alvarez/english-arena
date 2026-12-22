import { useState } from "react";
import { BookOpen, Compass, Flag, Trophy, ArrowRight } from "lucide-react";
import { academy, lessons, type Unit } from "./content";
import { reviewFor, type Progress } from "./progress";
import { recommended } from "./assessment";
import { levels, atLevel, status, suggestion } from "./course";
import { Bar } from "./Dashboard";
type Props = {
  p: Progress;
  goal: string;
  open: (u: Unit, mode?: string) => void;
  diagnose: () => void;
};
export function Academy({ p, goal, open, diagnose }: Props) {
  const [level, pick] = useState(() => location.hash.slice(1));
  const selected = levels.find((l) => l.id === level);
  const next = recommended(p),
    tip = suggestion(p, goal, next),
    review = reviewFor(p);
  const resume = lessons[p.resume?.id ?? p.lastUnit ?? next];
  function view(id: string) {
    history.replaceState(null, "", location.pathname + (id ? "#" + id : ""));
    pick(id);
    window.scrollTo(0, 0);
  }
  const total = academy.filter((u) => p.done.includes(u.id)).length;
  const units = atLevel(level);
  const count = (list: Unit[]) =>
    list.filter((u) => p.done.includes(u.id)).length;
  return (
    <section className="stack journey">
      {selected ? (
        <>
          <button className="link" onClick={() => view("")}>
            ← Todos los niveles
          </button>
          <div className="panel stack" style={{ borderColor: selected.tone }}>
            <h1>
              {level} · {selected.name}
            </h1>
            <p>{selected.goal}</p>
            <Bar percent={(100 * count(units)) / units.length} />
            <b>
              {count(units)} de {units.length} unidades
            </b>
            <button
              className="link"
              onClick={() =>
                open(
                  units.find((u) => u.id === review?.id) ??
                    units.find((u) => p.done.includes(u.id)) ??
                    units[0],
                )
              }
            >
              Repasar el nivel →
            </button>
          </div>
          {selected.modules.map((title, i) => (
            <details
              className="panel"
              key={title}
              open={
                i ===
                Math.floor(
                  Math.max(
                    0,
                    units.findIndex((u) => u.id === next),
                  ) / 4,
                )
              }
            >
              <summary>
                Módulo {i + 1} · {title}
              </summary>
              {units.slice(i * 4, i * 4 + 4).map((u, j) => (
                <div className="stepUnit" key={u.id}>
                  <button className="lessonLink" onClick={() => open(u)}>
                    <span style={{ color: selected.tone }}>
                      0{1 + i * 4 + j}
                    </span>
                    <span>
                      {u.title}
                      <p>
                        {status(p, u.id)} {next === u.id && " · Recomendada"}
                      </p>
                    </span>
                  </button>
                  <button className="link" onClick={() => open(u, "Examen")}>
                    Rendir examen
                  </button>
                </div>
              ))}
            </details>
          ))}
          <button
            className="panel stack"
            onClick={() => open(units[0], "Integrador")}
          >
            <h3>
              <Trophy />
              Desafío integrador · {level}
            </h3>
            8 consignas · récord {p.records["Integrador " + level] ?? 0}/8 · sin
            XP
          </button>
        </>
      ) : (
        <>
          <h1>Academia</h1>
          <div className="daily stack">
            <div className="eyebrow">
              <Compass />
              Nivel recomendado · {lessons[next].level}
            </div>
            <h2>{resume.title}</h2>
            <Bar percent={(total / academy.length) * 100} />
            <p>
              {total} de {academy.length} unidades aprobadas
            </p>
            <div className="row flex-wrap">
              <button
                className="primary"
                onClick={() => open(resume, p.resume ? "Retomar" : undefined)}
              >
                Continuar <ArrowRight />
              </button>
              <button onClick={diagnose}>Diagnóstico A0–A1</button>
              {review && (
                <button onClick={() => open(lessons[review.id])}>
                  {review.label}
                </button>
              )}
            </div>
            {tip.unit !== resume && (
              <button className="link" onClick={() => open(tip.unit)}>
                {tip.reason} · {tip.unit.title}
              </button>
            )}
          </div>
          <div className="worlds">
            {levels.map((l) => {
              const list = atLevel(l.id),
                done = count(list);
              return (
                <article
                  className="world stack"
                  key={l.id}
                  style={{
                    background:
                      "radial-gradient(circle at top right," +
                      l.tone +
                      "29,transparent 65%),#14182a",
                  }}
                >
                  <button className="stack" onClick={() => view(l.id)}>
                    <div className="row">
                      <strong style={{ color: l.tone }}>{l.id}</strong>
                      <BookOpen color={l.tone} />
                    </div>
                    <h2>{l.name}</h2>
                    <p>{l.goal}</p>
                    <Bar percent={(100 * done) / list.length} />
                    <span>
                      {done}/{list.length} unidades ·{" "}
                      {done === list.length
                        ? "Aprobado"
                        : lessons[next].level === l.id
                          ? "Recomendado"
                          : done ||
                              p.history.some((a) =>
                                list.some((u) => u.id === a.id),
                              )
                            ? "En progreso"
                            : "Disponible"}
                    </span>
                  </button>
                  <div className="row flex-wrap">
                    <button className="link" onClick={() => view(l.id)}>
                      Explorar →
                    </button>
                    <button
                      className="link"
                      onClick={() => open(list[0], "Integrador")}
                    >
                      <Flag size={16} />
                      Integrador
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p>
            A0 es introductorio. Niveles orientativos sin certificación oficial.
            C1 y C2 están en planificación.
          </p>
        </>
      )}
    </section>
  );
}
