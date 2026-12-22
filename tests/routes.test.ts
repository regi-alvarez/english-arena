import test from "node:test";
import assert from "node:assert/strict";
import { parseRoute, routePath } from "../src/routes.ts";
import { lessons } from "../src/content.ts";
import { readFileSync } from "node:fs";

test("las rutas de secciones y unidades conservan sus índices al recargar", () => {
  const { rewrites } = JSON.parse(
    readFileSync(new URL("../vercel.json", import.meta.url), "utf8"),
  );
  const routes = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((page) => ({
    page,
    id: undefined as number | undefined,
  }));
  for (const { id } of lessons)
    routes.push({ page: id < 9 || id >= 16 ? 1 : 3, id });
  for (const route of routes) {
    const path = routePath(route.page, route.id);
    assert.deepEqual(parseRoute(path), route);
    if (path !== "/")
      assert.ok(
        rewrites.some(
          ({ source, destination }) =>
            destination === "/index.html" &&
            new RegExp("^" + source.replace(":unit", "") + "$").test(path),
        ),
        path,
      );
  }
});
test("no se seleccionan unidades inexistentes", () => {
  for (const path of [
    "/developers/8",
    "/academia/0",
    "/academia/10",
    "/arena/1",
    "/progreso/extra",
  ])
    assert.equal(parseRoute(path).id, undefined);
});
