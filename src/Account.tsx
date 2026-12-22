import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import {
  db,
  configured,
  supabase,
  message,
  persist,
  type Profile,
  type CloudState,
} from "./cloud";
import { local } from "./storage";
import type { Progress } from "./progress";
import type { Session } from "@supabase/supabase-js";
import { ShieldCheck } from "lucide-react";

export function Avatar({ index = 0 }: { index?: number }) {
  return (
    <img
      alt=""
      width="44"
      className="rounded-full"
      style={{ filter: "hue-rotate(" + index * 72 + "deg)" }}
      src="/player.svg"
    />
  );
}
export function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="wrap">
      <section className="panel narrow stack">
        <div className="brand">
          <img width="38" src="/logo.svg" alt="" />
          English<span>Arena</span>
        </div>
        {children}
      </section>
    </main>
  );
}
const invalidLink =
  new URLSearchParams(location.hash.slice(1)).has("error") ||
  new URLSearchParams(location.search).has("error");
const actions = [
  "Iniciar sesión",
  "Crear cuenta",
  "Recuperar contraseña",
  "Guardar nueva contraseña",
];
function Login({ recovery, reset }: { recovery: boolean; reset: () => void }) {
  const [mode, change] = useState(recovery ? 3 : 0),
    [busy, set] = useState(false),
    [notice, say] = useState(
      invalidLink ? "Enlace inválido o vencido. Solicitá uno nuevo." : "",
    );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim(),
      password = String(data.get("password") ?? "");
    set(true);
    say("");
    try {
      const auth = db().auth;
      const redirectTo = location.origin + "/";
      const result =
        mode === 0
          ? await auth.signInWithPassword({ email, password })
          : mode === 1
            ? await auth.signUp({
                email,
                password,
                options: { emailRedirectTo: redirectTo },
              })
            : mode === 2
              ? await auth.resetPasswordForEmail(email, { redirectTo })
              : await auth.updateUser({ password });
      if (result.error) throw result.error;
      if (mode === 3) {
        reset();
        return;
      }
      if (mode !== 0) {
        say(
          "Si corresponde, recibirás un enlace por correo. Revisá también el correo no deseado.",
        );
        change(0);
      }
    } catch (error) {
      say(message(error));
    } finally {
      set(false);
    }
  }
  return (
    <Shell>
      <h1>{actions[mode]}</h1>
      <p>Tu progreso, tus grupos y tus desafíos en cualquier dispositivo.</p>
      <form key={mode} onSubmit={submit} className="stack">
        {mode !== 3 && (
          <label>
            Correo electrónico
            <input
              autoComplete="email"
              name="email"
              className="option"
              required
              type="email"
            />
          </label>
        )}
        {mode !== 2 && (
          <label>
            Contraseña{mode !== 0 ? " · mínimo 8 caracteres" : ""}
            <input
              name="password"
              className="option"
              type="password"
              autoComplete={mode === 0 ? "current-password" : "new-password"}
              required
              minLength={mode === 0 ? 1 : 8}
            />
          </label>
        )}
        <button className="primary" disabled={busy}>
          {busy ? "Procesando…" : actions[mode]}
        </button>
      </form>
      <div role="status">{notice}</div>
      {mode !== 3 &&
        actions.slice(0, 3).map(
          (a, i) =>
            i !== mode && (
              <button
                key={a}
                disabled={busy}
                onClick={() => {
                  change(i);
                  say("");
                }}
              >
                {a}
              </button>
            ),
        )}
      {mode === 3 && (
        <button onClick={() => db().auth.signOut({ scope: "local" })}>
          Cancelar y salir
        </button>
      )}
    </Shell>
  );
}
export function ProfileForm({
  profile,
  done,
}: {
  profile?: Profile;
  done: (p: Profile) => void;
}) {
  const [avatar, choose] = useState(profile?.avatar ?? 0),
    [busy, set] = useState(false),
    [error, say] = useState("");
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        set(true);
        say("");
        const form = new FormData(e.currentTarget);
        const fields = {
          username: String(form.get("username")).trim().toLowerCase(),
          display_name: String(form.get("display_name")).trim(),
          goal: String(form.get("goal")).trim(),
          share_activity: form.has("share"),
          avatar,
        };
        try {
          const table = db().from("profiles");
          const { data, error } = await (
            profile
              ? table.update(fields).eq("id", profile.id)
              : table.insert(fields)
          )
            .select()
            .single();
          if (error) throw error;
          done(data as Profile);
        } catch (e) {
          say(message(e));
        } finally {
          set(false);
        }
      }}
    >
      <h2>{profile ? "Configuración de cuenta" : "Creá tu perfil"}</h2>
      {profile && (
        <p>
          Registro ·{" "}
          {new Date(profile.registered_at).toLocaleDateString("es-AR")}
          <br />
          ID · {profile.id}
        </p>
      )}
      <div className="flex gap-2 flex-wrap">
        {[0, 1, 2, 3, 4].map((i) => (
          <button
            key={i}
            type="button"
            aria-label={"Avatar " + (i + 1)}
            aria-pressed={avatar === i}
            className={avatar === i ? "rounded-full ring-2 ring-cyan-300" : ""}
            onClick={() => choose(i)}
          >
            <Avatar index={i} />
          </button>
        ))}
      </div>
      <label>
        Usuario · 3 a 24 letras, números o guiones bajos
        <input
          className="option"
          name="username"
          required
          pattern="[a-zA-Z0-9_]{3,24}"
          defaultValue={profile?.username}
        />
      </label>
      <label>
        Nombre visible
        <input
          className="option"
          name="display_name"
          required
          maxLength={40}
          defaultValue={profile?.display_name}
        />
      </label>
      <label>
        Objetivo de aprendizaje
        <input
          className="option"
          name="goal"
          required
          maxLength={120}
          defaultValue={profile?.goal ?? "Inglés profesional"}
        />
      </label>
      <label>
        <input
          type="checkbox"
          name="share"
          defaultChecked={profile?.share_activity}
        />{" "}
        Mostrar la fecha de mi última práctica en mis grupos
      </label>
      <p>
        Tus grupos ven tu nombre y usuario. En Community Lab se muestra tu
        usuario.
      </p>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        {busy ? "Guardando…" : "Guardar perfil"}
      </button>
    </form>
  );
}
export type Account = {
  profile: Profile;
  update: (p: Profile) => void;
  learning: CloudState | null;
};
type Child = (account?: Account) => ReactNode;
function Private({ id, children }: { id: string; children: Child }) {
  const [profile, update] = useState<Profile | null>(),
    [learning, state] = useState<CloudState | null>(),
    [error, say] = useState(""),
    [busy, set] = useState(false);
  const [candidate, offer] = useState<Progress>();
  useEffect(() => {
    let live = true;
    async function load() {
      const [user, progress] = await Promise.all([
        db().from("profiles").select().eq("id", id).maybeSingle(),
        db()
          .from("learning")
          .select("state,revision,imported")
          .eq("player", id)
          .maybeSingle(),
      ]);
      if (!live) return;
      if (user.error || progress.error) throw user.error || progress.error;
      update(user.data as Profile | null);
      state(progress.data as CloudState | null);
      if (!progress.data) {
        try {
          const old = local.load();
          if (
            old.history.length ||
            old.done.length ||
            old.start !== undefined ||
            Object.keys(old.records).length
          )
            offer(old);
        } catch {
          say(
            "No pudimos leer el perfil local. Se conserva en este dispositivo.",
          );
        }
      }
    }
    load().catch((e) => say(message(e)));
    return () => {
      live = false;
    };
  }, [id]);
  if (profile && learning !== undefined && !candidate)
    return (
      <>
        {error && (
          <p className="wrap" role="alert">
            {error}
          </p>
        )}
        {children({ profile, update, learning })}
      </>
    );
  return (
    <Shell>
      {error && <p role="alert">{error}</p>}
      {profile === undefined ? (
        <>
          {!error && <p>Cargando tu cuenta…</p>}
          {error && (
            <button onClick={() => location.reload()}>Reintentar</button>
          )}
        </>
      ) : !profile ? (
        <ProfileForm done={update} />
      ) : (
        candidate && (
          <>
            <h2>¿Traer el progreso de este navegador?</h2>
            <p>
              Se copiarán {candidate.history.length} intentos, diagnósticos y
              récords a @{profile.username}. Usalo solo si los datos son tuyos.
              La copia local se conserva. No genera XP competitivo. Solo podés
              importar antes del primer guardado.
            </p>
            <button
              className="primary"
              disabled={busy}
              onClick={async () => {
                set(true);
                try {
                  const revision = await persist(id, 0, candidate, true);
                  state({ revision, state: candidate, imported: true });
                  offer(undefined);
                } catch (e) {
                  say(message(e));
                } finally {
                  set(false);
                }
              }}
            >
              Importar mi progreso
            </button>
            <button disabled={busy} onClick={() => offer(undefined)}>
              Continuar sin importar
            </button>
          </>
        )
      )}
      <button onClick={() => db().auth.signOut({ scope: "local" })}>
        Cerrar sesión
      </button>
    </Shell>
  );
}
export function Gate({ children }: { children: Child }) {
  const [session, set] = useState<Session | null>(),
    [recover, reset] = useState(false);
  const [delayed, delay] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    const timer = setTimeout(() => delay(true), 12000);
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "PASSWORD_RECOVERY") reset(true);
      if (!s) reset(false);
      set(s);
    });
    return () => {
      clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, []);
  if (!configured) return children();
  if (!supabase)
    return (
      <Shell>
        Configuración incompleta. Revisá la URL y la clave publicable de
        Supabase.
      </Shell>
    );
  if (session === undefined)
    return (
      <Shell>
        <ShieldCheck />
        Verificando sesión…
        {delayed && (
          <button onClick={() => location.reload()}>Reintentar conexión</button>
        )}
      </Shell>
    );
  if (!session || recover)
    return (
      <Login
        key={String(recover)}
        recovery={recover}
        reset={() => reset(false)}
      />
    );
  return (
    <Private key={session.user.id} id={session.user.id}>
      {children}
    </Private>
  );
}
