import { Challenge, Standings } from "./Competition";
import { lessonExample } from "./interests";
import { Placement, Report } from "./Placement";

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
  Crown,
  Users,
  Medal,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./style.css";
import { Academy } from "./Academy";
import "./evolution.css";
import { academy, lessons, type Unit } from "./content";
import { stats, reviewFor } from "./progress";
import { Gate, Avatar, ProfileForm, type Account } from "./Account";
import { useLearning } from "./useLearning";
import { db, message } from "./cloud";
import { Groups, Lab } from "./Community";
import { Quiz, modes } from "./Quiz";
import { Dashboard, Skills } from "./Dashboard";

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
  const [revision, bump] = useState(0);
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
  function learn(u: Unit, activity?: string) {
    go(u.level === "DEV" ? 3 : 1, u.id);
    if (u.level !== "DEV" && !activity && p.lastUnit !== u.id)
      save({ ...p, lastUnit: u.id });
    if (activity) {
      setMode(activity === "Retomar" ? "" : activity);
      play(true);
    }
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
          <Placement
            direct={page === 1}
            p={p}
            save={save}
            close={() => go(0)}
          />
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
            exit={() => {
              if (unit) {
                play(false);
                setMode("");
                window.scrollTo(0, 0);
              } else go(page);
            }}
          />
        ) : unit ? (
          <section className="panel narrow stack">
            <button
              className="flex gap-2"
              onClick={() => {
                go(page);
                if (page === 1)
                  history.replaceState(
                    null,
                    "",
                    location.pathname + "#" + unit.level,
                  );
              }}
            >
              <ArrowLeft />
              Volver
            </button>
            <div className="eyebrow">{unit.level} · Discover</div>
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
              {unit.level !== "DEV"
                ? "Práctica completa · 7 de 10 aciertos para acreditar."
                : "Completá 7 ejercicios. Con 5 aciertos aprobás la unidad."}
            </p>
            <button className="primary" onClick={() => play(true)}>
              {p.resume?.id === unit.id
                ? "Continuar práctica"
                : "Empezar práctica"}{" "}
              <ChevronRight />
            </button>
            {unit.level !== "DEV" && (
              <>
                <button
                  className="link"
                  onClick={() => {
                    setMode("Examen");
                    play(true);
                  }}
                >
                  Challenge · Rendir examen (4 de 5)
                </button>
                <p>
                  Master · Volvé desde Progreso para repasar errores y
                  consolidar lo aprendido.
                </p>
              </>
            )}
          </section>
        ) : page === 0 ? (
          <Dashboard
            player={player}
            p={p}
            start={(i) => {
              learn(lessons[i], p.resume?.id === i ? "Retomar" : undefined);
            }}
            profile={() => go(4)}
          />
        ) : page === 2 ? (
          <>
            <h1>Arena {!account && <small>Local</small>}</h1>
            {account && <Challenge changed={() => bump((v) => v + 1)} />}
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
              <Standings revision={revision} />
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
              Academia · {academy.filter((u) => p.done.includes(u.id)).length}/
              {academy.length} unidades acreditadas · Rango competitivo
              pendiente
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
        ) : page === 1 ? (
          <Academy
            p={p}
            goal={account?.profile.goal ?? ""}
            open={learn}
            diagnose={() => placement(true)}
          />
        ) : (
          <>
            <h1>English for Developers</h1>
            <p>Elegí una situación y practicá inglés técnico.</p>
            <div className="grid md:grid-cols-2 gap-4 mt-7">
              {lessons
                .filter((u) => u.level === "DEV")
                .map((u) => (
                  <button
                    className="panel stack"
                    key={u.id}
                    onClick={() => learn(u)}
                  >
                    <h2>{u.title}</h2>
                    {p.done.includes(u.id)
                      ? "Repasar"
                      : p.history.some((a) => a.id === u.id)
                        ? "Continuar"
                        : "Estudiar"}
                  </button>
                ))}
            </div>
          </>
        )}
      </main>
      <footer>English Arena v0.4.0</footer>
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
