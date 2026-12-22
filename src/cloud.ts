import { createClient } from "@supabase/supabase-js";
import { stats, type Progress } from "./progress";
import { evidence } from "./assessment";
import { skills } from "./bank";
const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const configured = !!(url || key);
function connect() {
  if (!url || !key || !key.startsWith("sb_publishable_")) return null;
  try {
    return createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch {
    return null;
  }
}
export const supabase = connect();
export function db() {
  if (!supabase) throw Error("Revisá la configuración de Supabase.");
  return supabase;
}
export type Profile = {
  id: string;
  username: string;
  display_name: string;
  avatar: number;
  goal: string;
  share_team: boolean;
  global_board: boolean;
  share_global: boolean;
  share_activity: boolean;
  registered_at: string;
};
export type CloudState = {
  revision: number;
  state: Progress;
  imported: boolean;
};
export function message(err: unknown) {
  const error = err as { message?: string; code?: string };
  const detail = error?.message ?? "";
  if (error?.code === "email_address_invalid")
    return "Revisá la dirección de correo.";
  if (error?.code === "user_already_exists")
    return "Ese correo ya está registrado. Iniciá sesión o recuperá tu contraseña.";
  if (error?.code === "same_password")
    return "Elegí una contraseña distinta de la anterior.";
  if (error?.code === "weak_password")
    return "Probá una contraseña más larga con letras, números y símbolos.";
  if (detail.includes("invalid_round"))
    return "El desafío cambió o la respuesta está vacía. Volvé a consultar.";
  if (error?.code === "PGRST202")
    return "Función no disponible. Revisá la migración de Supabase v0.4.";
  if (detail.includes("revision_conflict"))
    return "Hay cambios en otro dispositivo. Recargá para recuperar la versión guardada.";
  if (error?.code === "23505") return "Ese nombre o registro ya existe.";
  if (detail.includes("invalid_invite"))
    return "Código inválido. Pedí un código vigente al grupo.";
  if (detail.includes("forbidden"))
    return "No tenés permiso para realizar esta acción.";
  if (detail.includes("Invalid login"))
    return "Correo o contraseña incorrectos.";
  if (detail.includes("Email not confirmed"))
    return "Confirmá tu correo antes de ingresar.";
  if (detail.includes("rate limit"))
    return "Demasiados intentos. Volvé a probar más tarde.";
  if (detail.includes("Password"))
    return "La contraseña no cumple los requisitos del proyecto o ya fue usada.";
  return "No se pudo completar la operación. Revisá la conexión y los datos ingresados.";
}
export function summary(p: Progress) {
  const { xp, level, streak, correct } = stats(p);
  return {
    xp,
    level,
    streak,
    correct,
    achievements: [correct > 0, p.done.length > 0, streak >= 3, xp >= 100],
    skills: skills.map((skill) => ({ skill, ...evidence(p.history, skill) })),
  };
}
export async function persist(
  account: string,
  expected: number,
  p: Progress,
  import_local = false,
) {
  const { data, error } = await db().rpc("save_learning", {
    account,
    expected,
    payload: p,
    metrics: summary(p),
    import_local,
  });
  if (error) throw error;
  return data as number;
}
export async function rpc<T>(name: string, args: Record<string, unknown> = {}) {
  const { data, error } = await db().rpc(name, args);
  if (error) throw error;
  return data as T;
}
