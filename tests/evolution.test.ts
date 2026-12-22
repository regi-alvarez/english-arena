import test from "node:test";
import assert from "node:assert/strict";
import {
  levels,
  atLevel,
  applications,
  integrator,
  status,
  suggestion,
} from "../src/course.ts";
import { lessons, academy } from "../src/content.ts";
import { normalize, questions } from "../src/engine.ts";
import { initial } from "../src/progress.ts";
import { recommended } from "../src/assessment.ts";
import { progressStore } from "../src/storage.ts";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
test("Catálogo SQL alineado con los modelos publicados", () => {
  const rows = execFileSync(process.execPath, ["scripts/catalog.mjs"], {
    encoding: "utf8",
  });
  assert.ok(
    readFileSync(
      "supabase/migrations/202609010005_evolution.sql",
      "utf8",
    ).includes(rows),
  );
});
test("Cinco recorridos, dos módulos por nivel, integradores y claves persistentes", () => {
  assert.equal(academy.length, 40);
  assert.equal(levels.length, 5);
  lessons.forEach((u, i) => assert.equal(u.id, i));
  for (const l of levels) {
    assert.equal(l.modules.length, 2);
    assert.equal(atLevel(l.id).length, 8);
    const tasks = integrator(l.id);
    assert.deepEqual(
      new Set(tasks.map((q) => q.id)),
      new Set(atLevel(l.id).map((u) => u.id)),
    );
  }
  for (const u of lessons.slice(16)) {
    assert.equal(new Set(u.choices).size, 3);
    assert.equal(applications(u).length, 3);
    for (const q of applications(u)) {
      assert.ok(q.answer && q.why);
      assert.ok(!q.prompt.includes("undefined"));
      if (q.kind === "pick") assert.ok(q.options.includes(q.answer));
    }
  }
});
test("La práctica se reanuda y los exámenes se distinguen de las unidades cursadas", () => {
  const deck = questions(lessons[39]);
  const p = {
    ...initial,
    start: 39,
    done: [39],
    accredited: [39],
    resume: { id: 39, index: 2, score: 1, deck },
  };
  let raw = "";
  const store = progressStore({
    getItem: () => raw,
    setItem: (_, v) => {
      raw = v;
    },
  });
  store.save(p);
  assert.deepEqual(store.load(), p);
  assert.equal(recommended(p), 40);
  assert.equal(status(p, 39), "Acreditada por evaluación");
  assert.equal(status({ ...p, completed: [39] }, 39), "Completada");
  assert.equal(suggestion(p, "Trabajar en inglés", 40).unit.id, 45);
});
test("Variantes y contracciones sin confundir afirmación y negación", () => {
  assert.equal(normalize("  I’m travelling! "), normalize("I am traveling"));
  assert.equal(normalize("She won't go."), normalize("she will not go"));
  assert.notEqual(normalize("She won't go"), normalize("She will go"));
});
