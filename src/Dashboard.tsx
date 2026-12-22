import {
  ArrowRight,
  Target,
  Trophy,
  ChartNoAxesColumn,
  BookOpen,
  Crosshair,
  Headphones,
  Clock3,
  Check,
  Flame,
  Zap,
  Languages,
  PenLine,
  BookText,
  Braces,
} from "lucide-react";
import { stats, type Progress } from "./progress";
import { lessons } from "./content";
import { Landscape } from "./Landscape";
export function Bar({ percent }: { percent: number }) {
  return (
    <div className="bar">
      <div style={{ width: Math.min(percent, 100) + "%" }} />
    </div>
  );
}
export function Ranking() {
  return (
    <article>
      <h3>
        <Trophy color="#ffca57" />
        Ranking semanal <small>Demo</small>
      </h3>
      {["Nova", "Byte", "Pixel", "Echo", "Neo"].map((name, i) => (
        <div className="rank" key={name}>
          <b style={{ color: ["#ffcf58", "#c6d6ee", "#ff996b"][i] }}>{i + 1}</b>
          <span
            style={{
              background: [
                "#713adb",
                "#176d9c",
                "#bf506d",
                "#21817a",
                "#4455ad",
              ][i],
            }}
          >
            {name[0]}
          </span>
          {name}
          <strong>{[940, 820, 765, 640, 520][i]} XP</strong>
        </div>
      ))}
      <p className="caption">Clasificación simulada con jugadores ficticios.</p>
    </article>
  );
}
import { skills } from "./bank";
import { recommended, evidence } from "./assessment";
export function Skills({ p }: { p: Progress }) {
  return (
    <article>
      <h3>
        <ChartNoAxesColumn color="#48d8ff" />
        Habilidades
      </h3>
      {skills.map((name, i) => {
        const { hits, count, distinct, mastery } = evidence(p.history, name);
        const Icon = [Languages, Braces, BookText, PenLine, Headphones, Braces][
          i
        ];
        return (
          <div
            className="skill"
            key={name}
            style={{
              color: [
                "#ac82ff",
                "#45ddf6",
                "#628bff",
                "#ed91fa",
                "#45e4b6",
                "#ffca57",
              ][i],
            }}
          >
            <div className="row">
              <Icon size={17} />
              <span>{name}</span>
              {mastery === null ? "Sin evaluar" : mastery + "%"}
            </div>
            <Bar percent={mastery ?? 0} />
            {count > 0 && (
              <p className="text-xs">
                Precisión · {hits}/{count} aciertos · {distinct} ítems distintos
              </p>
            )}
          </div>
        );
      })}
      <p className="caption">
        Dominio estimado a partir de 3 ejercicios distintos.
      </p>
    </article>
  );
}
export function Dashboard({
  player,
  p,
  start,
  profile,
}: {
  p: Progress;
  start: (id: number) => void;
  profile: () => void;
  player: string;
}) {
  const { missions, level, streak, xp } = stats(p);
  const count = p.done.filter((n) => n < 9).length;
  const unit = lessons[recommended(p)];
  return (
    <>
      <div className="row welcome">
        <div>
          <h1>
            ¡Hola, {player}
            <span>!</span>
          </h1>
          <p>¿Listo para tu próximo desafío?</p>
        </div>
        <button className="metrics" onClick={profile}>
          <span>
            <Flame color="#ff914e" fill="#f76b2d" />
            {streak} {streak === 1 ? "día" : "días"}
          </span>
          <span>
            <Zap color="#ffda59" fill="#ffda59" />
            {xp} XP
          </span>
          <div>
            Nivel {level}
            <em>{xp % 200} / 200 XP</em>
            <Bar percent={(xp % 200) / 2} />
          </div>
        </button>
      </div>
      <section className="hero">
        <Landscape />
        <div className="copy">
          <div className="eyebrow">
            <BookOpen size={17} /> ACADEMIA <i /> {unit.level} · UNIDAD{" "}
            {String(unit.id + 1).padStart(2, "0")}
          </div>
          <h2>{unit.title}</h2>
          <div className="flex items-center gap-3 mb-6">
            <Clock3 size={16} /> 8 min <i /> 10 ejercicios
          </div>
          <button className="primary" onClick={() => start(unit.id)}>
            {p.done.includes(unit.id)
              ? "Repasar"
              : p.history.length
                ? "Continuar aprendiendo"
                : "Empezar a aprender"}
            <ArrowRight size={19} />
          </button>
          <div className="course">
            <Bar percent={(100 * count) / 9} />
            {count} de 9 unidades
          </div>
        </div>
      </section>
      <div className="cards">
        <article>
          <h3>
            <Target color="#ad85ff" />
            Misiones diarias{" "}
            <small>{missions.filter(([, n, max]) => n >= max).length}/3</small>
          </h3>
          {missions.map(([title, n, max, reward], i) => {
            const Icon =
              n >= max ? Check : [BookOpen, Crosshair, Headphones][i];
            return (
              <div className="mission" key={title}>
                <div className="tile">
                  <Icon size={20} />
                </div>
                <div className="grow">
                  <div className="row">
                    {title}
                    <b>+{reward} XP</b>
                  </div>
                  <div className="row mt-2">
                    <Bar percent={(100 * n) / max} />
                    <em>
                      {Math.min(n, max)}/{max}
                    </em>
                  </div>
                </div>
              </div>
            );
          })}
          <p className="caption flex gap-2">
            <Clock3 size={15} /> Se renuevan a medianoche
          </p>
        </article>
        <Skills p={p} />
        <Ranking />
      </div>
    </>
  );
}
