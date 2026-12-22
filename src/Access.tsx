import { useState, type FormEvent, type ReactNode } from "react";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  MailCheck,
} from "lucide-react";
import { db, message } from "./cloud";
import { Action, Card, Field, Notice } from "./controls";
import "./welcome.css";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="portal">
      <div className="portal-frame">
        <aside className="summit">
          <div className="brand">
            <img width="38" src="/logo.svg" alt="" />
            English<span>Arena</span>
          </div>
          <div className="tagline">
            Tu inglés,
            <br />
            <span>en otro nivel.</span>
          </div>
          <p>Practicá a tu ritmo, superá desafíos y aprendé con amigos.</p>
        </aside>
        <div className="gate">
          <Card>{children}</Card>
        </div>
      </div>
    </main>
  );
}
const invalidLink =
  new URLSearchParams(location.hash.slice(1)).has("error") ||
  new URLSearchParams(location.search).has("error");
const titles = [
  "¡Qué bueno verte!",
  "Creá tu cuenta",
  "Recuperá tu acceso",
  "Nueva contraseña",
];
const intro = [
  "Iniciá sesión para seguir aprendiendo.",
  "Empezá con tu correo y una contraseña.",
  "Te enviaremos un enlace para elegir una contraseña nueva.",
  "Elegí una contraseña que no hayas usado antes.",
];
const actions = [
  "Iniciar sesión",
  "Crear cuenta",
  "Enviar enlace",
  "Guardar contraseña",
];
export function Login({
  recovery,
  reset,
}: {
  recovery: boolean;
  reset: () => void;
}) {
  const [mode, change] = useState(recovery ? 3 : 0),
    [visible, reveal] = useState(false),
    [busy, set] = useState(false),
    [sent, notify] = useState(false);
  const [error, say] = useState(
      invalidLink ? "El enlace venció o no es válido. Pedí uno nuevo." : "",
    ),
    [errors, invalid] = useState<{ email?: string; password?: string }>({});
  const [email, type] = useState("");
  function switchMode(next: number) {
    change(next);
    invalid({});
    say("");
    notify(false);
    reveal(false);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const password = String(new FormData(form).get("password") ?? "");
    const issues = {
      email:
        mode !== 3 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
          ? "Revisá el correo. Por ejemplo, ana@correo.com."
          : undefined,
      password:
        mode === 2
          ? undefined
          : !password
            ? "Escribí tu contraseña."
            : mode !== 0 && password.length < 8
              ? "Usá al menos 8 caracteres."
              : undefined,
    };
    invalid(issues);
    say("");
    if (issues.email || issues.password) {
      form
        .querySelector<HTMLInputElement>(issues.email ? "#email" : "#password")
        ?.focus();
      return;
    }
    set(true);
    try {
      const auth = db().auth,
        redirectTo = location.origin + "/",
        credentials = { email: email.trim(), password };
      const result =
        mode === 0
          ? await auth.signInWithPassword(credentials)
          : mode === 1
            ? await auth.signUp({
                ...credentials,
                options: { emailRedirectTo: redirectTo },
              })
            : mode === 2
              ? await auth.resetPasswordForEmail(credentials.email, {
                  redirectTo,
                })
              : await auth.updateUser({ password });
      if (result.error) throw result.error;
      if (mode === 3) reset();
      else if (mode !== 0) notify(true);
    } catch (err) {
      say(message(err));
    } finally {
      set(false);
    }
  }
  if (sent)
    return (
      <Shell>
        <MailCheck size={40} color="#62e6fe" />
        <h1>Revisá tu correo</h1>
        <p role="status">
          {mode === 2
            ? "Si existe una cuenta con ese correo, vas a recibir un enlace para recuperar el acceso."
            : "Si tu cuenta requiere confirmación, abrí el enlace que recibirás en tu correo para continuar."}{" "}
          Revisá también la carpeta de spam.
        </p>
        <Action onClick={() => switchMode(0)}>
          Volver al inicio de sesión
        </Action>
      </Shell>
    );
  return (
    <Shell>
      <form className="flow" key={mode} noValidate onSubmit={submit}>
        {mode === 2 && (
          <button
            type="button"
            className="link"
            onClick={() => switchMode(0)}
            disabled={busy}
          >
            <ArrowLeft size={17} />
            Volver
          </button>
        )}
        <div>
          <h1>{titles[mode]}</h1>
          <p>{intro[mode]}</p>
          {mode === 1 && (
            <p className="caption">
              Al crear tu perfil, aparecés en el ranking global con tu usuario,
              avatar, nivel y puntuación. Podés ocultarte desde Configuración de
              cuenta.
            </p>
          )}
        </div>
        {mode !== 3 && (
          <Field
            caption="Correo electrónico"
            icon={<Mail />}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            required
            value={email}
            onChange={(e) => {
              type(e.target.value);
              invalid({ ...errors, email: undefined });
            }}
            problem={errors.email}
          />
        )}
        {mode !== 2 && (
          <div>
            <Field
              caption="Contraseña"
              icon={<LockKeyhole />}
              name="password"
              type={visible ? "text" : "password"}
              autoComplete={mode === 0 ? "current-password" : "new-password"}
              required
              placeholder={mode === 0 ? "Tu contraseña" : "Mínimo 8 caracteres"}
              onChange={() => invalid({ ...errors, password: undefined })}
              problem={errors.password}
              end={
                <button
                  type="button"
                  aria-label={
                    visible ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  onClick={() => reveal(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              }
            />
            {mode === 0 && (
              <button
                type="button"
                className="link forgot"
                disabled={busy}
                onClick={() => switchMode(2)}
              >
                ¿Olvidaste tu contraseña?
              </button>
            )}
          </div>
        )}
        {error && <Notice error>{error}</Notice>}
        <Action type="submit" loading={busy ? "Procesando…" : undefined}>
          {actions[mode]}
          <ArrowRight size={20} />
        </Action>
        {mode < 2 && (
          <div className="alternate">
            {mode ? "¿Ya tenés cuenta?" : "¿Todavía no tenés cuenta?"}{" "}
            <button
              type="button"
              className="link"
              disabled={busy}
              onClick={() => switchMode(1 - mode)}
            >
              {actions[1 - mode]}
            </button>
          </div>
        )}
        {mode === 3 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => db().auth.signOut({ scope: "local" })}
          >
            Cancelar y salir
          </button>
        )}
      </form>
    </Shell>
  );
}
