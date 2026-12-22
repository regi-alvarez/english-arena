import { useEffect, useState, type ReactNode } from "react";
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
import { Shell, Login } from "./Access";
import { Welcome, ProfileForm } from "./Welcome";
import { Busy } from "./controls";
export { Avatar } from "./controls";
export { ProfileForm } from "./Welcome";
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
  if (
    profile &&
    learning !== undefined &&
    !candidate &&
    (!learning || learning.state.welcome)
  )
    return (
      <Shell>
        <Welcome
          profile={profile}
          learning={learning}
          update={update}
          store={state}
        />
        <button onClick={() => db().auth.signOut({ scope: "local" })}>
          Cerrar sesión
        </button>
      </Shell>
    );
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
          {!error && <Busy>Cargando tu cuenta…</Busy>}
          {error && (
            <button onClick={() => location.reload()}>Reintentar</button>
          )}
        </>
      ) : !profile ? (
        <ProfileForm first done={update} />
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
                  const imported: Progress = { ...candidate, welcome: 2 };
                  const revision = await persist(id, 0, imported, true);
                  state({ revision, state: imported, imported: true });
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
        <Busy>Verificando sesión…</Busy>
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
