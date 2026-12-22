import tailwind from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const url = env.VITE_SUPABASE_URL?.trim();
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (
    Object.entries(env).some(
      ([name, value]) =>
        /SERVICE_ROLE|SECRET_KEY/i.test(name) ||
        value.trim().startsWith("sb_secret_"),
    )
  ) {
    throw Error("No incluyas secretos en variables públicas VITE_.");
  }
  if (url || key) {
    if (!key?.startsWith("sb_publishable_") || !url)
      throw Error(
        "Se necesitan la URL de Supabase y una clave sb_publishable_.",
      );
    const endpoint = new URL(url);
    if (
      endpoint.username ||
      endpoint.password ||
      endpoint.search ||
      endpoint.hash ||
      (endpoint.protocol !== "https:" &&
        !(
          endpoint.protocol === "http:" &&
          ["localhost", "127.0.0.1"].includes(endpoint.hostname)
        ))
    )
      throw Error("Usá la URL HTTPS del proyecto Supabase.");
  }
  return { plugins: [tailwind()] };
});
