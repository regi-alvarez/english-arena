import { usernameRules, validateUsername } from "./username";
import { useEffect, useState, type FormEvent } from "react";
import {
  AtSign,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Gamepad2,
  Code2,
  Music,
  Plane,
  Activity,
  Film,
  FlaskConical,
  Globe,
  Check,
  ScanLine,
  BookOpen,
  Compass,
  ChevronRight,
} from "lucide-react";
import { Action, Avatars, Field, Modal, Notice } from "./controls";
import { db, message, persist, type Profile, type CloudState } from "./cloud";
import { goals, topics, type Topic } from "./interests";
import { initial, type Progress } from "./progress";
import { academy } from "./content";
import { routeOrder } from "./assessment";
import { shuffle } from "./engine";

function Steps({ step }: { step: number }) {
  useEffect(() => {
    document.getElementById("step-title")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);
  return (
    <div>
      <div className="eyebrow">Paso {step} de 4</div>
      <div className="steps" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={i <= step ? "reached" : ""} />
        ))}
      </div>
    </div>
  );
}
function Picks<T extends string>({
  items,
  value,
  pick,
  icons = false,
}: {
  items: readonly T[];
  value: T[];
  pick: (values: T[]) => void;
  icons?: boolean;
}) {
  return (
    <div className="picks">
      {items.map((name, i) => {
        const on = value.includes(name);
        const Icon = [
          Gamepad2,
          Code2,
          Music,
          Plane,
          Activity,
          Film,
          FlaskConical,
          Globe,
        ][i];
        return (
          <button
            key={name}
            type="button"
            className="choice"
            aria-pressed={on}
            onClick={() =>
              pick(on ? value.filter((x) => x !== name) : [...value, name])
            }
          >
            {icons && <Icon />}
            {name}
            {on && <Check className="ml-auto" size={15} />}
          </button>
        );
      })}
    </div>
  );
}
export function ProfileForm({
  profile,
  done,
  preferences,
  first = false,
}: {
  profile?: Profile;
  done: (p: Profile, interests: Topic[]) => void;
  preferences?: Topic[];
  first?: boolean;
}) {
  const [problem, nameError] = useState(""),
    [avatar, choose] = useState(profile?.avatar ?? 0),
    [busy, set] = useState(false),
    [error, say] = useState(""),
    [interests, pick] = useState(preferences ?? []);
  const [info, open] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const username = validateUsername(String(fields.get("username") ?? ""));
    if (!username) {
      nameError(usernameRules);
      return;
    }
    nameError("");
    const display_name = first
      ? profile && profile.username === username
        ? profile.display_name
        : username
      : String(fields.get("display_name")).trim();
    if (!display_name) {
      say("Elegí un nombre visible.");
      return;
    }
    set(true);
    say("");
    try {
      const values = {
        username,
        display_name,
        avatar,
        ...(!first
          ? {
              global_board: !fields.has("hideGlobal"),
              share_team: fields.has("teamActivity"),
              share_global: fields.has("publicActivity"),
              share_activity: fields.has("share"),
              goal: String(fields.get("goal")).trim() || "Inglés profesional",
            }
          : {}),
      };
      const table = db().from("profiles");
      const { data, error } = await (
        profile
          ? table.update(values).eq("id", profile.id)
          : table.insert(values)
      )
        .select()
        .single();
      if (error?.code === "23505") {
        nameError("Ese nombre de jugador ya está ocupado. Probá con otro.");
        return;
      }
      if (
        error?.code === "23514" &&
        error.message.includes("profiles_username_check")
      ) {
        nameError(usernameRules);
        return;
      }
      if (error) throw error;
      await done(data as Profile, interests);
    } catch (e) {
      say(message(e));
    } finally {
      set(false);
    }
  }
  return (
    <form className="flow" onSubmit={submit}>
      {first && <Steps step={1} />}
      <div>
        <h1 id="step-title" tabIndex={-1}>
          {first ? "Elegí tu identidad" : "Tu perfil"}
        </h1>
        <p>
          {first
            ? "Así te verán tus compañeros de equipo."
            : "Personalizá tu experiencia en English Arena."}
        </p>
      </div>
      <Avatars index={avatar} pick={choose} />
      <Field
        caption="Nombre de jugador"
        name="username"
        icon={<AtSign />}
        required
        placeholder="Ñandú-01"
        problem={problem}
        onChange={() => {
          nameError("");
          say("");
        }}
        spellCheck={false}
        autoCapitalize="none"
        defaultValue={profile?.username}
      />
      {!problem && <small>{usernameRules}</small>}
      {!first && profile && (
        <>
          <Field
            caption="Nombre visible"
            name="display_name"
            icon={<UserRound />}
            required
            maxLength={40}
            defaultValue={profile.display_name}
          />
          <label>
            Objetivos de aprendizaje
            <input
              className="option"
              name="goal"
              maxLength={120}
              defaultValue={profile.goal}
            />
          </label>
          <fieldset>
            <legend>Intereses</legend>
            <Picks items={topics} value={interests} pick={pick} icons />
          </fieldset>
          <label>
            <input
              type="checkbox"
              name="share"
              defaultChecked={profile.share_activity}
            />{" "}
            Mostrar mi última fecha de práctica en mis grupos
          </label>
          <label>
            <input
              type="checkbox"
              name="teamActivity"
              defaultChecked={profile.share_team}
            />{" "}
            Compartir logros y actividad en mis grupos
          </label>
          <label>
            <input
              type="checkbox"
              name="hideGlobal"
              defaultChecked={!profile.global_board}
            />{" "}
            Ocultar mi perfil del ranking global
          </label>
          <label>
            <input
              type="checkbox"
              name="publicActivity"
              defaultChecked={profile.share_global}
            />{" "}
            Compartir actividad en el ranking global si participo
          </label>
          <button type="button" className="link" onClick={() => open(true)}>
            Datos de la cuenta y privacidad
          </button>
          {info && (
            <Modal title="Privacidad de tu cuenta" close={() => open(false)}>
              <p>
                Tus grupos ven tu nombre y usuario. Community Lab muestra tu
                usuario. Las respuestas y los intereses son privados.
              </p>
              <p>
                Registro ·{" "}
                {new Date(profile.registered_at).toLocaleDateString("es-AR")}
                <br />
                ID · {profile.id}
              </p>
            </Modal>
          )}
        </>
      )}
      {error && <Notice error>{error}</Notice>}
      <Action type="submit" loading={busy ? "Guardando…" : undefined}>
        {first ? "Continuar" : "Guardar perfil"}
        <ArrowRight size={18} />
      </Action>
    </form>
  );
}

export function Welcome({
  profile,
  learning,
  update,
  store,
}: {
  profile: Profile;
  learning: CloudState | null;
  update: (p: Profile) => void;
  store: (data: CloudState) => void;
}) {
  const p = learning?.state ?? initial;
  const step = p.welcome ?? 2;
  const [interests, pick] = useState<Topic[]>(p.interests ?? []);
  const [targets, select] = useState(
    goals.filter((g) => profile.goal.split(" · ").includes(g)),
  );
  const [busy, set] = useState(false),
    [error, say] = useState(""),
    [manual, show] = useState(false),
    [unit, choose] = useState(0);
  async function advance(next: Progress, goal?: string) {
    set(true);
    say("");
    try {
      if (goal !== undefined && goal !== profile.goal) {
        const { data, error } = await db()
          .from("profiles")
          .update({ goal })
          .eq("id", profile.id)
          .select()
          .single();
        if (error) throw error;
        update(data as Profile);
      }
      const revision = await persist(profile.id, learning?.revision ?? 0, next);
      store({ state: next, revision, imported: learning?.imported ?? false });
    } catch (e) {
      say(message(e));
    } finally {
      set(false);
    }
  }
  const draft = { ...p, interests };
  if (step === 1)
    return (
      <>
        <ProfileForm
          first
          profile={profile}
          done={(data) => {
            update(data);
            return advance({ ...draft, welcome: 2 });
          }}
        />
        {error && <Notice error>{error}</Notice>}
      </>
    );
  function back() {
    if (manual) {
      show(false);
      return;
    }
    void advance(
      { ...draft, welcome: step === 4 ? 3 : step === 3 ? 2 : 1 },
      step === 3 ? targets.join(" · ") || "Inglés profesional" : undefined,
    );
  }
  return (
    <div className="flow" key={step}>
      <Steps step={step} />
      <div>
        <h1 id="step-title" tabIndex={-1}>
          {step === 2
            ? "¿Qué te interesa?"
            : step === 3
              ? "¿Para qué aprendés inglés?"
              : "Elegí tu punto de partida"}
        </h1>
        <p>
          {step === 2
            ? "Tus temas aparecerán en ejemplos de Academia y en el desafío individual."
            : step === 3
              ? "Podés elegir varias metas. Las verás en tu perfil y en Progreso."
              : "Podés cambiar el recorrido desde Progreso sin perder lo aprendido."}
        </p>
      </div>
      <fieldset className="flow" disabled={busy}>
        {step === 2 ? (
          <Picks items={topics} value={interests} pick={pick} icons />
        ) : step === 3 ? (
          <Picks items={goals} value={targets} pick={select} />
        ) : manual ? (
          <>
            <label>
              Empezar en
              <select
                className="option"
                value={unit}
                onChange={(e) => choose(Number(e.target.value))}
              >
                {academy.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.level} · {u.title}
                  </option>
                ))}
              </select>
            </label>
            <Action
              onClick={() =>
                advance({
                  ...draft,
                  welcome: undefined,
                  start: unit,
                  selected: unit,
                })
              }
            >
              Empezar en esta unidad
            </Action>
          </>
        ) : (
          <>
            {[
              {
                title: "Evaluar mi nivel",
                detail: "A0–A1 · 27 preguntas · 10–15 min",
                icon: ScanLine,
                action: () =>
                  advance({
                    ...draft,
                    welcome: undefined,
                    diagnostic: {
                      sequence: [
                        ...routeOrder,
                        ...shuffle(routeOrder),
                        ...shuffle(routeOrder),
                      ],
                      answers: [],
                    },
                  }),
              },
              {
                title: "Empezar desde cero",
                detail: "A0 · Saludos y presentaciones",
                icon: BookOpen,
                action: () =>
                  advance({
                    ...draft,
                    welcome: undefined,
                    start: 0,
                    selected: 0,
                  }),
              },
              {
                title: "Elegir una unidad",
                detail: "Explorá los temas de A0 a B2",
                icon: Compass,
                action: () => show(true),
              },
            ].map(({ title, detail, icon: Icon, action }) => (
              <button key={title} className="choice" onClick={action}>
                <Icon />
                <span>
                  {title}
                  <small>{detail}</small>
                </span>
                <ChevronRight className="ml-auto" />
              </button>
            ))}
            {p.start !== undefined && (
              <Action onClick={() => advance({ ...draft, welcome: undefined })}>
                Continuar mi recorrido
              </Action>
            )}
          </>
        )}
        {step < 4 && (
          <Action
            onClick={() =>
              advance(
                { ...draft, welcome: step === 2 ? 3 : 4 },
                step === 3
                  ? targets.join(" · ") || "Inglés profesional"
                  : undefined,
              )
            }
          >
            Continuar
            <ArrowRight size={18} />
          </Action>
        )}
        <div className="row">
          <button className="link" onClick={back}>
            <ArrowLeft size={16} />
            Atrás
          </button>
          {step < 4 && (
            <button
              className="link"
              onClick={() => {
                if (step === 2) pick(p.interests ?? []);
                else
                  select(
                    goals.filter((g) => profile.goal.split(" · ").includes(g)),
                  );
                void advance({ ...p, welcome: step === 2 ? 3 : 4 });
              }}
            >
              Omitir
            </button>
          )}
        </div>
      </fieldset>
      {busy && <span role="status">Guardando…</span>}
      {error && <Notice error>{error}</Notice>}
    </div>
  );
}
