import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Flame,
  Medal,
  Trophy,
  Zap,
  Settings2,
} from "lucide-react";
import { Avatar, Busy, Notice } from "./controls";
import { Bar, Skills } from "./Dashboard";
import { Report } from "./Placement";
import { academy, lessons, type Unit } from "./content";
import { stats, reviewFor, type Progress } from "./progress";
import { rpc, message, type Profile } from "./cloud";
import { timeline, filtered, type Activity, type Personal } from "./history";
import "./player.css";

function Entries({ list }: { list: Activity[] }) {
  return (
    <div className="entries">
      {list.map((a, i) => (
        <details key={[a.day, a.at, a.prompt, i].join("|")}>
          <summary>
            <span
              className={a.ok ? "hit" : "miss"}
              aria-label={a.ok ? "Correcto" : "Incorrecto"}
            >
              {a.ok ? "✓" : "×"}
            </span>
            <span>
              {a.title}
              <span className="meta">
                {a.mode} · {a.day}
                {a.mode === "Desafío diario" ? " UTC" : ""}
              </span>
            </span>
            <b>{a.value}</b>
            <ChevronRight size={16} />
          </summary>
          <div className="answer">
            <strong>{a.ok ? "Correcto" : "Incorrecto"}</strong> · {a.prompt}
            {a.response != null && <p>Tu respuesta · {a.response}</p>}
            <p>Solución · {a.answer}</p>
            <p>{a.why}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

function History({ list }: { list: Activity[] }) {
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [mode, choose] = useState(""),
    [limit, more] = useState(20);
  const rows = filtered(list, from, to, mode);
  const invalid = !!from && !!to && from > to;
  return (
    <>
      <h1>Historial completo</h1>
      <div className="historyFilters" onChange={() => more(20)}>
        <label>
          Desde
          <input
            type="date"
            value={from}
            onChange={(e) => start(e.target.value)}
          />
        </label>
        <label>
          Hasta
          <input type="date" value={to} onChange={(e) => end(e.target.value)} />
        </label>
        <label>
          Modalidad
          <select value={mode} onChange={(e) => choose(e.target.value)}>
            <option value="">Todas</option>
            {Array.from(new Set(list.map((a) => a.mode)))
              .sort()
              .map((m) => (
                <option key={m}>{m}</option>
              ))}
          </select>
        </label>
        <button
          className="link"
          onClick={() => {
            start("");
            end("");
            choose("");
            more(20);
          }}
        >
          Limpiar filtros
        </button>
      </div>
      {invalid ? (
        <Notice error>
          La fecha de inicio debe ser anterior o igual a la final.
        </Notice>
      ) : (
        <>
          <p role="status">
            {rows.length
              ? Math.min(rows.length, limit) +
                " de " +
                rows.length +
                " actividades"
              : "No hay actividades para mostrar."}
          </p>
          <Entries list={rows.slice(0, limit)} />
          {limit < rows.length && (
            <button className="primary" onClick={() => more(limit + 20)}>
              Cargar más
            </button>
          )}
          <p className="caption">
            Los XP incluyen los bonos de misión. Los puntos corresponden al
            desafío oficial. Las actividades antiguas sin hora se ordenan por
            fecha.
          </p>
        </>
      )}
    </>
  );
}
type Props = {
  p: Progress;
  profile?: Profile;
  full: boolean;
  go: (page: number) => void;
  learn: (unit: Unit) => void;
  change: () => void;
};
export function Player({ p, profile, full, go, learn, change }: Props) {
  const [data, set] = useState<Personal>(),
    [error, warn] = useState(""),
    [retry, refresh] = useState(0);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    warn("");
    rpc<Personal>("my_activity")
      .then((result) => {
        if (live) set(result);
      })
      .catch((e) => {
        if (live) warn(message(e));
      });
    return () => {
      live = false;
    };
  }, [profile?.id, retry]);
  const list = useMemo(() => timeline(p, data?.rounds), [p, data]);
  const { level, xp, streak, correct } = stats(p);
  const count = academy.filter((u) => p.done.includes(u.id)).length;
  const review = reviewFor(p);
  const badges = [
    correct > 0 && "Primer acierto",
    p.done.length > 0 && "Primera unidad",
    streak >= 3 && "Racha de 3 días",
    xp >= 100 && "100 XP",
  ].filter(Boolean);
  const records = Object.entries(p.records);
  const position = !profile
    ? "Local"
    : error
      ? "—"
      : !data
        ? "…"
        : data.position === null
          ? "Oculto"
          : "#" + data.position;
  return (
    <section className="player stack">
      {error ? (
        <Notice error>
          Faltan la posición y los desafíos diarios. {error}{" "}
          <button className="link" onClick={() => refresh(retry + 1)}>
            Reintentar
          </button>
        </Notice>
      ) : (
        profile && !data && <Busy>Consultando actividad…</Busy>
      )}
      {full ? (
        <>
          <button className="link" onClick={() => go(4)}>
            <ArrowLeft size={17} />
            Volver a mi perfil
          </button>
          <History list={list} />
        </>
      ) : (
        <>
          <div className="identity">
            <div className="row">
              <Avatar index={profile?.avatar} />
              <div className="nickname">
                <div className="eyebrow">Nivel {level} · Experiencia</div>
                <h1>{profile ? "@" + profile.username : "Player One"}</h1>
              </div>
              {profile && (
                <button
                  aria-label="Configuración de cuenta"
                  onClick={() => go(5)}
                >
                  <Settings2 />
                </button>
              )}
            </div>
            <div className="playerStats">
              <div>
                <Zap />
                {xp} XP<span>Acumulados</span>
              </div>
              <div>
                <Flame />
                {streak} {streak === 1 ? "día" : "días"}
                <span>Racha actual</span>
              </div>
              <div>
                <Trophy />
                {position}
                <span>Global semanal</span>
              </div>
            </div>
            <div className="row">
              <b>Academia</b>
              <span>
                {count} / {academy.length} unidades
              </span>
            </div>
            <Bar percent={(count * 100) / academy.length} />
            <div className="row flex-wrap">
              <button className="link" onClick={change}>
                Cambiar punto de partida
              </button>
              {review && (
                <button
                  className="link"
                  onClick={() => learn(lessons[review.id])}
                >
                  {review.label}
                </button>
              )}
            </div>
          </div>
          <div className="highlights">
            <article>
              <h3>
                <Medal size={20} />
                Logros destacados
              </h3>
              <div className="badges">
                {badges.length ? (
                  badges.map((b) => <span key={String(b)}>{b}</span>)
                ) : (
                  <p>Acertá un ejercicio para ganar tu primer logro.</p>
                )}
              </div>
            </article>
            <article>
              <h3>
                <Trophy size={20} />
                Récords personales
              </h3>
              {records.length ? (
                records.map(([name, score]) => (
                  <div className="row" key={name}>
                    {name}
                    <b>{score}</b>
                  </div>
                ))
              ) : (
                <p>Jugá en Arena o probá un integrador.</p>
              )}
            </article>
          </div>
          <article>
            <h3>Últimas actividades</h3>
            {list.length ? (
              <Entries list={list.slice(0, 3)} />
            ) : (
              <p>Tu primera práctica aparecerá acá.</p>
            )}
            <button className="link" onClick={() => go(8)}>
              Ver historial completo <ChevronRight size={18} />
            </button>
          </article>
          <details className="panel">
            <summary>Habilidades y diagnóstico</summary>
            {profile && <p>Objetivo · {profile.goal}</p>}
            <p>
              {correct} aciertos · {p.history.length - correct} errores
            </p>
            <Skills p={p} />
            <Report p={p} />
          </details>
        </>
      )}
    </section>
  );
}
