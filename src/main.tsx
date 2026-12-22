import { createRoot } from "react-dom/client";
import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  Swords,
  CodeXml,
  ChartNoAxesCombined,
  ChevronRight,
  Lock,
  Check,
  Crown,
  Users,
  Medal,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./style.css";
import { lessons, type Unit } from "./content";
import { initial, stats, reviewFor, type Progress } from "./progress";
import { local } from "./storage";
import { Quiz, modes } from "./Quiz";
import { Dashboard, Ranking, Skills } from "./Dashboard";

const tabs = ["Inicio", "Academia", "Arena", "Developers", "Progreso"];
function App() {
  const [page, setPage] = useState(0),
    [unit, setUnit] = useState<Unit>(),
    [mode, setMode] = useState(""),
    [playing, play] = useState(false);
  const [failed, warn] = useState(false);
  const [p, update] = useState(() => {
    try {
      return local.load();
    } catch {
      warn(true);
      return initial;
    }
  });
  function save(data: Progress) {
    update(data);
    try {
      local.save(data);
    } catch {
      warn(true);
    }
  }
  function go(i: number) {
    setPage(i);
    setUnit(undefined);
    play(false);
    setMode("");
    window.scrollTo(0, 0);
  }
  function learn(u: Unit) {
    setUnit(u);
    window.scrollTo(0, 0);
  }
  const { level, correct, xp, streak } = stats(p);
  const errors = p.history.filter((a) => !a.ok);
  const review = reviewFor(p);
  return (
    <>
      <header>
        <div className="wrap row">
          <button className="brand" onClick={() => go(0)}>
            <img src="/logo.svg" width="38" />
            English<span>Arena</span>
          </button>
          <nav>
            {tabs.map((t, i) => {
              const Icon = [
                LayoutDashboard,
                BookOpen,
                Swords,
                CodeXml,
                ChartNoAxesCombined,
              ][i];
              return (
                <button
                  key={t}
                  aria-current={page === i ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <Icon size={18} />
                  {t}
                </button>
              );
            })}
          </nav>
          <button className="profile" aria-label="Perfil" onClick={() => go(4)}>
            <img src="/player.svg" />
            <ChevronDown size={16} />
          </button>
        </div>
      </header>
      <main className="wrap">
        {failed && (
          <p role="alert">
            Almacenamiento local no disponible. El progreso podría perderse.
          </p>
        )}
        {playing ? (
          <Quiz
            p={p}
            mode={mode}
            save={save}
            unit={unit ?? lessons[0]}
            exit={() => go(page)}
          />
        ) : unit ? (
          <section className="panel narrow stack">
            <button className="flex gap-2" onClick={() => go(page)}>
              <ArrowLeft />
              Volver
            </button>
            <div className="eyebrow">
              {unit.level} · LECCIÓN {(unit.id % 9) + 1}
            </div>
            <h1>{unit.title}</h1>
            <p>{unit.rule}</p>
            {unit.pairs.map(([en, es]) => (
              <div className="row option" key={en}>
                <b>{en}</b>
                {es}
              </div>
            ))}
            <p>Completá 7 ejercicios. Con 5 aciertos aprobás la unidad.</p>
            <button className="primary" onClick={() => play(true)}>
              Empezar práctica <ChevronRight />
            </button>
          </section>
        ) : page === 0 ? (
          <Dashboard
            p={p}
            start={(i) => {
              go(1);
              learn(lessons[i]);
            }}
            profile={() => go(4)}
          />
        ) : page === 2 ? (
          <>
            <h1>
              Arena <small>Demo</small>
            </h1>
            <p>Competí contra tu récord con los temas que ya practicaste.</p>
            <div className="cards">
              <section className="stack wide">
                {modes.map((m, i) => (
                  <button
                    key={m}
                    className="panel row"
                    onClick={() => {
                      setMode(m);
                      play(true);
                    }}
                  >
                    <div>
                      <h2>{m}</h2>
                      <p>
                        {
                          [
                            "5 preguntas",
                            "3 vidas · Hasta 100 preguntas",
                            "60 segundos · Hasta 100 preguntas",
                          ][i]
                        }
                      </p>
                      Récord personal · {p.records[m] || 0}
                    </div>
                    <ChevronRight />
                  </button>
                ))}
                <article>
                  <h3>
                    <Users />
                    Duelos entre amigos
                  </h3>
                  <p>
                    Próximamente · Invitá a un amigo y resolvé las mismas
                    preguntas en tiempo real.
                  </p>
                </article>
              </section>
              <Ranking />
            </div>
          </>
        ) : page === 4 ? (
          <>
            <h1>Player One · Nivel {level}</h1>
            <p>
              {xp} XP · {streak} días de racha · {correct} aciertos ·{" "}
              {errors.length} errores
            </p>
            <div className="cards">
              <Skills p={p} />
              <article className="wide stack">
                <h3>
                  <Medal />
                  Logros
                </h3>
                {[
                  "Primer acierto",
                  "Primera unidad",
                  "Racha de 3 días",
                  "100 XP",
                ].map((a, i) => (
                  <div key={a} className="row">
                    {a}
                    {[correct, p.done.length, streak >= 3, xp >= 100][i] ? (
                      <Crown color="gold" />
                    ) : (
                      <Lock />
                    )}
                  </div>
                ))}
                {review && (
                  <button
                    className="primary"
                    onClick={() => learn(lessons[review.id])}
                  >
                    {review.label} · {lessons[review.id].title}
                  </button>
                )}
              </article>
            </div>
            <article className="mt-6">
              <h3>Historial de ejercicios</h3>
              {!p.history.length && <p>Tus respuestas aparecerán acá.</p>}
              {p.history
                .slice()
                .reverse()
                .map((a, i) => (
                  <details key={i}>
                    <summary>
                      {a.ok ? "✓" : "✗"} {a.day} · {lessons[a.id].title} ·{" "}
                      {a.skill}
                    </summary>
                    {a.prompt} → {a.answer}
                  </details>
                ))}
            </article>
          </>
        ) : (
          <>
            <h1>{page === 1 ? "Academia" : "English for Developers"}</h1>
            <p>
              {page === 1
                ? "De A0 a A1 · Aprobá cada unidad para desbloquear la próxima."
                : "Elegí una situación y practicá inglés técnico."}
            </p>
            <div className="grid md:grid-cols-2 gap-4 mt-7">
              {lessons
                .filter((u) => u.id < 9 === (page === 1))
                .map((u) => {
                  const locked =
                    page === 1 && u.id > 0 && !p.done.includes(u.id - 1);
                  return (
                    <button
                      className="panel row"
                      key={u.id}
                      disabled={locked}
                      onClick={() => learn(u)}
                    >
                      <div>
                        <div className="eyebrow mb-2">
                          {u.level} · {(u.id % 9) + 1}
                        </div>
                        <h2>{u.title}</h2>
                      </div>
                      {locked ? (
                        <Lock />
                      ) : p.done.includes(u.id) ? (
                        <Check color="cyan" />
                      ) : (
                        <ChevronRight />
                      )}
                    </button>
                  );
                })}
            </div>
          </>
        )}
      </main>
      <footer>English Arena v0.1.0</footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
