import { Avatar } from "./controls";
import { Standings } from "./Competition";
import { useEffect, useState } from "react";
import { Users, Lightbulb, ThumbsUp, RefreshCw } from "lucide-react";
import { db, message, rpc, type Profile } from "./cloud";
type Props = { profile: Profile };
const roles = {
  owner: "Propietario",
  admin: "Administrador",
  member: "Miembro",
};
type Role = keyof typeof roles;
type Member = {
  id: string;
  name: string;
  username: string;
  avatar: number;
  role: Role;
  active: string | null;
};
type Group = {
  id: string;
  name: string;
  description: string;
  role: Role;
  invite: string | null;
  members: Member[];
};
type Comment = { id: string; author: string; avatar: number; body: string };
type Post = Comment & {
  votes: number;
  voted: boolean;
  kind: string;
  status: string;
  comments: Comment[];
};
type Feed = { moderator: boolean; posts: Post[] };
function useFeed<T>(name: string) {
  const [data, store] = useState<T>(),
    [busy, set] = useState(true),
    [error, say] = useState("");
  async function run(action?: () => Promise<unknown>) {
    set(true);
    say("");
    try {
      if (action) await action();
      store(await rpc<T>(name));
    } catch (e) {
      say(message(e));
    } finally {
      set(false);
    }
  }
  useEffect(() => {
    void run();
  }, [name]);
  const status = (
    <div className="row">
      <span role="status">{busy ? "Actualizando…" : error}</span>
      <button
        type="button"
        className="flex gap-2"
        disabled={busy}
        onClick={() => run()}
      >
        <RefreshCw size={17} />
        Actualizar
      </button>
    </div>
  );
  return { data, busy, run, status };
}
export function Groups({ profile }: Props) {
  const { data, busy, run, status } = useFeed<Group[]>("my_groups");
  const manage = (action: string, group_id: string, target?: string) => () => {
    if (
      ["rotate", "remove", "transfer", "leave", "dissolve"].includes(action) &&
      !confirm("¿Confirmás esta acción en el grupo?")
    )
      return;
    void run(() => rpc("manage_group", { action, group_id, target }));
  };
  return (
    <section className="community stack">
      <h1>Grupos privados</h1>
      <p>
        Compartí tus avances con tu equipo. Controlá la visibilidad de tu
        actividad desde tu perfil.
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              fields = new FormData(form);
            run(async () => {
              await rpc("manage_group", {
                action: "create",
                title: fields.get("title"),
                description_text: fields.get("description"),
              });
              form.reset();
            });
          }}
        >
          <h2>Crear grupo</h2>
          <input
            className="option"
            name="title"
            required
            aria-label="Nombre del grupo"
            placeholder="Nombre del grupo"
            maxLength={60}
          />
          <input
            className="option"
            name="description"
            placeholder="Descripción"
            aria-label="Descripción"
            maxLength={300}
          />
          <button disabled={busy} className="primary">
            Crear grupo
          </button>
        </form>
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              code = new FormData(form).get("code");
            run(async () => {
              await rpc("manage_group", { action: "join", code });
              form.reset();
            });
          }}
        >
          <h2>Unirme a un grupo</h2>
          <input
            required
            name="code"
            className="option"
            aria-label="Código de invitación"
            placeholder="Código de invitación"
            maxLength={50}
          />
          <button className="primary" disabled={busy}>
            Unirme
          </button>
        </form>
      </div>
      {status}
      {data?.length === 0 && <p>Todavía no pertenecés a ningún grupo.</p>}
      {data?.map((g) => (
        <article className="stack" key={g.id}>
          <div className="row">
            <h2>{g.name}</h2>
            <small>{roles[g.role]}</small>
          </div>
          <p>{g.description}</p>
          <Standings team={g.id} />
          {g.invite && (
            <details>
              <summary>Invitar al grupo</summary>
              <p>
                Compartí este código solo con las personas invitadas. Se renueva
                al cambiar roles o expulsar a alguien.
              </p>
              <code>{g.invite}</code>
              <button
                className="block mt-3"
                disabled={busy}
                onClick={manage("rotate", g.id)}
              >
                Renovar código
              </button>
            </details>
          )}
          <h3>
            <Users />
            {g.members.length} integrantes
          </h3>
          {g.members.map((m) => (
            <div className="option" key={m.id}>
              <div className="row flex-wrap">
                <b>
                  <Avatar index={m.avatar} /> {m.name} · @{m.username}
                </b>
                <small>{roles[m.role]}</small>
              </div>
              {m.active && <p>Última práctica · {m.active}</p>}
              {m.id !== profile.id && (
                <div className="flex gap-4 flex-wrap mt-2">
                  {g.role === "owner" && (
                    <>
                      <button
                        disabled={busy}
                        onClick={manage(
                          m.role === "admin" ? "member" : "admin",
                          g.id,
                          m.id,
                        )}
                      >
                        {m.role === "admin"
                          ? "Quitar administración"
                          : "Hacer administrador"}
                      </button>
                      <button
                        disabled={busy}
                        onClick={manage("transfer", g.id, m.id)}
                      >
                        Transferir propiedad
                      </button>
                    </>
                  )}
                  {(g.role === "owner" ||
                    (g.role === "admin" && m.role === "member")) && (
                    <button
                      disabled={busy}
                      onClick={manage("remove", g.id, m.id)}
                    >
                      Expulsar
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          {g.role !== "owner" ? (
            <button disabled={busy} onClick={manage("leave", g.id)}>
              Abandonar grupo
            </button>
          ) : g.members.length === 1 ? (
            <button disabled={busy} onClick={manage("dissolve", g.id)}>
              Disolver grupo
            </button>
          ) : (
            <p>Para salir, transferí primero la propiedad a otro integrante.</p>
          )}
        </article>
      ))}
    </section>
  );
}
async function insert(table: string, fields: Record<string, unknown>) {
  const { error } = await db().from(table).insert(fields);
  if (error) throw error;
}
export function Lab({ profile }: Props) {
  const { data, busy, run, status } = useFeed<Feed>("lab_feed");
  const moderate = (target: string, action: string) => {
    if (action.startsWith("delete") && !confirm("¿Eliminar este contenido?"))
      return;
    void run(() => rpc("moderate", { target, action }));
  };
  return (
    <section className="community stack">
      <h1>Community Lab</h1>
      <details>
        <summary>Novedades de English Arena</summary>
        <p>
          v0.4.0 · Academia hasta B2, nuevos desafíos diarios y rankings reales.
          Podés ocultar tu perfil del ranking global en Configuración de cuenta.
        </p>
        <p>v0.2.0 · Diagnóstico y Academia flexible.</p>
        <p>v0.1.0 · Primeras unidades y Arena.</p>
      </details>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget,
            fields = new FormData(form);
          run(async () => {
            await insert("proposals", {
              kind: fields.get("kind"),
              body: fields.get("body"),
            });
            form.reset();
          });
        }}
      >
        <h2>Compartí tu idea</h2>
        <p>
          Visible para todas las cuentas como @{profile.username}. Evitá datos
          privados y códigos de invitación.
        </p>
        <select className="option" name="kind" aria-label="Tipo de publicación">
          <option>Funcionalidad</option>
          <option>Error</option>
          <option>Sugerencia</option>
        </select>
        <textarea
          name="body"
          className="option"
          required
          maxLength={1200}
          aria-label="Descripción"
          placeholder="¿Qué cambiarías o qué problema encontraste?"
        />
        <button className="primary" disabled={busy}>
          <Lightbulb />
          Publicar
        </button>
      </form>
      {status}
      {data?.posts.length === 0 && (
        <p>Todavía no hay propuestas. ¡Podés publicar la primera!</p>
      )}
      {data?.posts.map((post) => (
        <article className="stack" key={post.id}>
          <div className="row flex-wrap">
            <strong>
              <Avatar index={post.avatar} /> {post.kind} · @{post.author}
            </strong>
            <small>{post.status}</small>
          </div>
          <div className="whitespace-pre-wrap">{post.body}</div>
          <button
            className="flex gap-2"
            disabled={busy || post.voted}
            onClick={() => run(() => insert("votes", { proposal: post.id }))}
          >
            <ThumbsUp size={18} />
            {post.votes} · {post.voted ? "Ya votaste" : "Votar"}
          </button>
          {data.moderator && (
            <div className="stack">
              <select
                className="option"
                aria-label="Estado"
                disabled={busy}
                value={post.status}
                onChange={(e) => moderate(post.id, e.target.value)}
              >
                {[
                  "Recibida",
                  "En revisión",
                  "En desarrollo",
                  "Publicada",
                  "Descartada",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <button
                disabled={busy}
                onClick={() => moderate(post.id, "delete_post")}
              >
                Eliminar propuesta y comentarios
              </button>
            </div>
          )}
          {post.comments.map((c) => (
            <div key={c.id} className="option">
              <Avatar index={c.avatar} /> @{c.author} · {c.body}
              {data.moderator && (
                <button
                  className="block mt-2"
                  disabled={busy}
                  onClick={() => moderate(c.id, "delete_comment")}
                >
                  Eliminar comentario
                </button>
              )}
            </div>
          ))}
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget,
                body = new FormData(form).get("body");
              run(async () => {
                await insert("comments", { proposal: post.id, body });
                form.reset();
              });
            }}
          >
            <input
              name="body"
              className="option"
              required
              maxLength={500}
              aria-label="Comentario"
              placeholder="Tu comentario"
            />
            <button disabled={busy}>Comentar</button>
          </form>
        </article>
      ))}
    </section>
  );
}
