import { lessonExample } from "./interests";
import { Placement, Report } from "./Placement";
import { recommended } from "./assessment";
import { advancedNotes, notes } from "./bank";
import { createRoot } from "react-dom/client";
import { parseRoute, routePath } from "./routes";
import { useEffect, useState } from "react";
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
import { stats, reviewFor } from "./progress";
import { Gate, Avatar, ProfileForm, type Account } from "./Account";
import { useLearning } from "./useLearning";
import { db, message } from "./cloud";
import { Groups, Lab, Challenge } from "./Community";
import { Quiz, modes } from "./Quiz";
import { Dashboard, Ranking, Skills } from "./Dashboard";

const tabs = ["Inicio", "Academia", "Arena", "Developers", "Progreso"];
function App({ account }: { account?: Account }) {
  const [route, setRoute] = useState(() => parseRoute(location.pathname));
  const { page, id } = route;
  const unit = id === undefined ? undefined : lessons[id];
  const [mode, setMode] = useState(""),
    [playing, play] = useState(false);
  const { p, save, failed, status, flush, unsaved } = useLearning(account);
  const theme = unit && lessonExample(p, unit.id);
  const [placing, placement] = useState(
    !!p.diagnostic || (p.start === undefined && page === 0),
  );
  const [menu, toggle] = useState(false),
    [notice, say] = useState("");
  const player = account?.profile.display_name ?? "Player One";
  function show(next: ReturnType<typeof parseRoute>) {
    toggle(false);
    say("");
    placement(false);
    setRoute(next);
    play(false);
    setMode("");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const restore = () => show(parseRoute(location.pathname));
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function go(page: number, id?: number) {
    const path = routePath(page, id);
    if (location.pathname !== path) history.pushState(null, "", path);
    show({ page, id });
  }
  function learn(u: Unit) {
    go(u.id < 9 ? 1 : 3, u.id);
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
          <div
            className="account-menu"
            onKeyDown={(e) => {
              if (e.key === "Escape") toggle(false);
            }}
          >
            <button
              className="profile"
              aria-expanded={menu}
              aria-label="Perfil"
              onClick={() => toggle(!menu)}
            >
              <Avatar index={account?.profile.avatar} />
              <ChevronDown size={16} />
            </button>
            {menu && (
              <div className="panel stack popover">
                <strong>{player}</strong>
                <button onClick={() => go(4)}>Mi progreso e historial</button>
                {account ? (
                  <>
                    <button onClick={() => go(5)}>
                      Configuración de cuenta
                    </button>
                    <button onClick={() => go(6)}>Grupos privados</button>
                    <button onClick={() => go(7)}>Community Lab</button>
                    <button
                      onClick={async () => {
                        if (
                          unsaved() &&
                          !confirm(
                            "Hay cambios sin guardar. ¿Salir aunque se pierdan?",
                          )
                        )
                          return;
                        const { error } = await db().auth.signOut({
                          scope: "local",
                        });
                        if (error) say(message(error));
                      }}
                    >
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <p>Modo local · Cuentas y comunidad requieren Supabase.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="wrap">
        {notice && <p role="alert">{notice}</p>}
        {account && (
          <div className="row flex-wrap mb-4">
            <div className="flex gap-4">
              <button onClick={() => go(6)}>Grupos</button>
              <button onClick={() => go(7)}>Community Lab</button>
            </div>
            <span role="status">{status}</span>
            {failed && (
              <button onClick={() => flush()}>Reintentar guardado</button>
            )}
          </div>
        )}
        {!account && failed && (
          <p role="alert">
            Almacenamiento local no disponible. El progreso podría perderse.
          </p>
        )}
        {page >= 5 && !account ? (
          <article>
            Para acceder a esta sección hace falta configurar Supabase.
          </article>
        ) : placing ? (
          <Placement p={p} save={save} close={() => go(0)} />
        ) : page === 5 && account ? (
          <section className="panel narrow">
            <ProfileForm
              profile={account.profile}
              preferences={p.interests}
              done={(data, interests) => {
                save({ ...p, interests });
                account.update(data);
                say("Perfil actualizado");
              }}
            />
          </section>
        ) : page === 6 && account ? (
          <Groups profile={account.profile} />
        ) : page === 7 && account ? (
          <Lab profile={account.profile} />
        ) : playing ? (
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
            {notes[unit.id] && (
              <>
                <p>{notes[unit.id]}</p>
                <details>
                  <summary>Contexto avanzado</summary>
                  {advancedNotes[unit.id]}
                </details>
              </>
            )}
            {theme && (
              <aside className="option">
                <div className="eyebrow">{theme.topic}</div>
                <b>{theme.en}</b>
                <p>{theme.es}</p>
              </aside>
            )}
            {unit.pairs.map(([en, es]) => (
              <div className="row option" key={en}>
                <b>{en}</b>
                {es}
              </div>
            ))}
            <p>
              {unit.id < 9
                ? "Práctica completa · 7 de 10 aciertos para acreditar."
                : "Completá 7 ejercicios. Con 5 aciertos aprobás la unidad."}
            </p>
            <button className="primary" onClick={() => play(true)}>
              Empezar práctica <ChevronRight />
            </button>
          </section>
        ) : page === 0 ? (
          <Dashboard
            player={player}
            p={p}
            start={(i) => {
              learn(lessons[i]);
            }}
            profile={() => go(4)}
          />
        ) : page === 2 ? (
          <>
            <h1>Arena {!account && <small>Demo</small>}</h1>
            {account && <Challenge />}
            <p>
              Entrenamiento individual · Competí contra tu récord. Estos modos
              solo suman XP de aprendizaje.
            </p>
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
            <h1>
              {player} · Nivel {level}
            </h1>
            <button className="primary my-4" onClick={() => placement(true)}>
              Cambiar punto de partida
            </button>
            <p>
              Academia · {p.done.filter((id) => id < 9).length}/9 unidades
              acreditadas · Rango competitivo pendiente
            </p>
            {account && <p>Objetivo · {account.profile.goal}</p>}
            <Report p={p} />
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
                    {a.response !== undefined && (
                      <p>Tu respuesta · {a.response}</p>
                    )}
                    <p>{a.why ?? lessons[a.id].rule}</p>
                  </details>
                ))}
            </article>
          </>
        ) : (
          <>
            <h1>{page === 1 ? "Academia" : "English for Developers"}</h1>
            <p>
              {page === 1
                ? "Explorá cualquier tema. El examen acredita con 4 de 5 aciertos y no suma XP."
                : "Elegí una situación y practicá inglés técnico."}
            </p>
            <div className="grid md:grid-cols-2 gap-4 mt-7">
              {lessons
                .filter((u) => u.id < 9 === (page === 1))
                .map((u) => {
                  const done = p.done.includes(u.id);
                  const active = p.history.some(
                    (a) => a.id === u.id && a.source !== "diagnostic",
                  );
                  return (
                    <div className="panel stack" key={u.id}>
                      <button className="row" onClick={() => learn(u)}>
                        <div>
                          <div className="eyebrow mb-2">
                            {u.level} · {(u.id % 9) + 1}
                          </div>
                          <h2>{u.title}</h2>
                        </div>
                        {done ? <Check color="cyan" /> : <ChevronRight />}
                      </button>
                      <div className="row flex-wrap">
                        <span>
                          {done
                            ? "Acreditada"
                            : active
                              ? "En progreso"
                              : "Pendiente"}
                        </span>
                        {u.id === recommended(p) && <small>Recomendada</small>}
                      </div>
                      <div className="row flex-wrap">
                        <button className="primary" onClick={() => learn(u)}>
                          {done ? "Repasar" : "Estudiar"}
                        </button>
                        {page === 1 && (
                          <button
                            onClick={() => {
                              learn(u);
                              setMode("Examen");
                              play(true);
                            }}
                          >
                            Rendir examen
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </>
        )}
      </main>
      <footer>English Arena v0.3.0</footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Gate>
    {(account) => (
      <App key={account?.profile.id ?? "local"} account={account} />
    )}
  </Gate>,
);
