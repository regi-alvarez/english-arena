import { useState, useEffect } from "react";
import { Trophy, RefreshCw, Volume2 } from "lucide-react";
import { rpc, message, supabase } from "./cloud";
import { Avatar, Action, Notice, Busy } from "./controls";

type Task = {
  day: string;
  topic: string;
  scene: string;
  difficulty: string;
  prompt: string;
  total: number;
  points: number | null;
  solution: string | null;
  why: string | null;
};
type Board = {
  rows: {
    pos: number;
    name: string;
    avatar: number;
    score: number;
    lvl: number;
    me: boolean;
  }[];
  feed: { name: string; label: string; day: string }[];
};

export function Standings({
  team,
  revision = 0,
}: {
  team?: string;
  revision?: number;
}) {
  const [period, filter] = useState("week"),
    [metric, choose] = useState("points"),
    [refresh, reload] = useState(0);
  const [data, set] = useState<Board>(),
    [error, warn] = useState("");
  useEffect(() => {
    if (!supabase) return;
    let live = true;
    set(undefined);
    warn("");
    rpc<Board>("standings", { period, metric, team_id: team ?? null })
      .then((b) => {
        if (live) set(b);
      })
      .catch((e) => {
        if (live) warn(message(e));
      });
    return () => {
      live = false;
    };
  }, [period, metric, team, refresh, revision]);
  if (!supabase)
    return (
      <article>
        Con una cuenta podés participar en el ranking y ver actividad.
      </article>
    );
  return (
    <section className="panel stack standings">
      <div className="row">
        <h3>
          <Trophy color="#ffcf61" /> Ranking {team ? "del grupo" : "global"}
        </h3>
        <button
          aria-label="Actualizar ranking"
          onClick={() => reload(refresh + 1)}
        >
          <RefreshCw size={18} />
        </button>
      </div>
      <div className="filters">
        <select
          aria-label="Clasificación"
          value={metric}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="points">Competencia</option>
          <option value="xp">XP de práctica</option>
        </select>
        <select
          aria-label="Período"
          value={period}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="week">Semanal</option>
          <option value="month">Mensual</option>
          <option value="all">Histórico</option>
        </select>
      </div>
      {error ? (
        <Notice error>{error}</Notice>
      ) : !data ? (
        <Busy>Consultando posiciones…</Busy>
      ) : (
        <>
          {!data.rows.length && (
            <p>Todavía no hay perfiles visibles en esta clasificación.</p>
          )}
          <div className="ladder">
            {data.rows.map((r) => (
              <div key={r.pos} className={"rank " + (r.me ? "mine" : "")}>
                <strong>#{r.pos}</strong>
                <Avatar index={r.avatar} />
                <div>
                  {r.name}
                  {r.me ? " · Vos" : ""}
                  <p>Nv. {r.lvl}</p>
                </div>
                <b>
                  {r.score} {metric === "xp" ? "XP" : "pts"}
                </b>
              </div>
            ))}
          </div>
          <p className="caption">
            Nivel del ranking según XP de práctica registrados desde v0.4.{" "}
            {team
              ? "Solo integrantes."
              : "Podés ocultarte en Configuración de cuenta."}
          </p>
          <details>
            <summary>Cómo se puntúa</summary>
            <p>
              10 puntos por acertar el desafío diario. El ranking de XP reconoce
              cada traducción o lectura del catálogo una vez, con 10 XP. Las
              misiones solo suman en tu perfil. El período cambia a las 00:00
              UTC los lunes o el primer día del mes.
            </p>
          </details>
          <h3>Actividad reciente</h3>
          {!data.feed.length && (
            <p>Todavía no hay actividad compartida. ¡Invitá a tu equipo!</p>
          )}
          {data.feed.map((a, i) => (
            <div key={i}>
              <Avatar
                index={data.rows.find((r) => r.name === a.name)?.avatar}
              />{" "}
              <b>{a.name}</b> · {a.label}
              <p>{a.day} UTC</p>
            </div>
          ))}
        </>
      )}
    </section>
  );
}

export function Challenge({ changed }: { changed: () => void }) {
  const [task, set] = useState<Task>(),
    [busy, wait] = useState(true),
    [error, warn] = useState(""),
    [practice, show] = useState(""),
    [now, tick] = useState(Date.now());
  const today = new Date(now).toISOString().slice(0, 10);
  const minutes = Math.ceil((86400000 - (now % 86400000)) / 60000);
  async function load(submission?: string) {
    wait(true);
    warn("");
    try {
      const next = await rpc<Task>(
        "daily_round",
        submission ? { submission, challenge_day: task?.day } : {},
      );
      set(next);
      show("");
      if (task && (task.points !== next.points || task.day !== next.day))
        changed();
    } catch (e) {
      warn(message(e));
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    void load();
  }, [today]);
  return (
    <article className="daily stack my-5">
      <div className="row flex-wrap">
        <h2>Desafío diario</h2>
        <small>
          Próximo en {Math.floor(minutes / 60)} h {minutes % 60} min · UTC
        </small>
      </div>
      {error && (
        <>
          <Notice error>{error}</Notice>
          <button onClick={() => load()}>Volver a consultar</button>
        </>
      )}
      {busy && <Busy>Consultando desafío…</Busy>}
      {task && (
        <div key={task.day + String(task.points)} className="stack">
          <div className="eyebrow">
            {task.topic} · {task.difficulty} · +10 puntos ·{" "}
            {task.points === null
              ? "1 intento oficial disponible"
              : "Intento oficial usado"}
          </div>
          {task.scene && <div className="option">{task.scene}</div>}
          {task.topic === "Escucha" && "speechSynthesis" in window && (
            <button
              className="link"
              onClick={() => {
                const msg = new SpeechSynthesisUtterance(task.scene);
                msg.lang = "en-US";
                speechSynthesis.speak(msg);
              }}
            >
              <Volume2 />
              Escuchar en inglés
            </button>
          )}
          <b>{task.prompt}</b>
          {task.points !== null && (
            <div className="option celebrate" role="status">
              {task.points
                ? "¡Superado! +10 puntos"
                : "Intento registrado · 0 puntos"}{" "}
              · {task.solution}
              <p>{task.why}</p>
            </div>
          )}
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const value = String(
                new FormData(e.currentTarget).get("answer"),
              ).trim();
              if (!value) return;
              if (task.points === null) void load(value);
              else
                show(
                  value.toLowerCase().replace(/^[ .!?,]+|[ .!?,]+$/g, "") ===
                    task.solution?.toLowerCase()
                    ? "¡Correcto!"
                    : "Revisá la explicación y probá otra vez.",
                );
            }}
          >
            <label>
              {task.points === null
                ? "Tu respuesta"
                : "Práctica libre · sin puntos"}
              <input
                name="answer"
                className="option"
                required
                pattern=".*\S.*"
                maxLength={100}
                autoComplete="off"
                placeholder="Escribí tu respuesta"
              />
            </label>
            <Action type="submit" disabled={busy || !!error}>
              {task.points === null ? "Enviar respuesta" : "Practicar otra vez"}
            </Action>
            {practice && <span role="status">{practice}</span>}
          </form>
          <p>Puntuación competitiva acumulada · {task.total}</p>
        </div>
      )}
    </article>
  );
}
