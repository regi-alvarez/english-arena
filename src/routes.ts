const paths = [
  "/",
  "/academia",
  "/arena",
  "/developers",
  "/progreso",
  "/cuenta",
  "/grupos",
  "/lab",
  "/historial",
];

export function routePath(page: number, id?: number) {
  if (id === undefined) return paths[page];
  return id < 9 || id >= 16
    ? "/academia/" + (id + 1)
    : "/developers/" + (id - 8);
}

export function parseRoute(path: string) {
  const parts = path.replace(/\/$/, "").split("/");
  const page = paths.indexOf("/" + parts[1]);
  if (parts.length === 2 && page >= 0) return { page, id: undefined };
  if (
    parts.length === 3 &&
    (page === 1 || page === 3) &&
    /^[1-9]\d?$/.test(parts[2])
  ) {
    const n = Number(parts[2]);
    if (page === 1 ? n <= 9 || (n >= 17 && n <= 47) : n <= 7)
      return { page, id: page === 1 ? n - 1 : n + 8 };
  }
  return { page: 0, id: undefined };
}
