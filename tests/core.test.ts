import test from "node:test";
import assert from "node:assert/strict";
import { questions, normalize } from "../src/engine.ts";
import { lessons } from "../src/content.ts";
import { initial, finish, dateKey, stats, reviewFor } from "../src/progress.ts";
const a = {
  day: dateKey(),
  id: 0,
  ok: true,
  skill: "Lectura",
  prompt: "Hello",
  answer: "Hola",
};
test("16 unidades con soluciones disponibles y siete actividades", () => {
  assert.equal(lessons.length, 16);
  for (const unit of lessons) {
    const deck = questions(unit);
    assert.equal(deck.length, 7);
    for (const q of deck) {
      if (["pick", "listen"].includes(q.kind))
        assert.ok(q.options.includes(q.answer));
      if (["order", "letters"].includes(q.kind))
        assert.deepEqual(
          [...q.options.join("")].sort(),
          [...q.answer.replaceAll(" ", "")].sort(),
        );
    }
  }
});
test("normalización", () =>
  assert.equal(normalize(" ¿Cómo   estás? "), "como estas"));
test("bonificaciones diarias únicas y racha", () => {
  const p = {
    ...initial,
    history: [{ ...a, day: dateKey(-1) }, ...Array(6).fill(a)],
  };
  assert.equal(stats(p).xp, 125);
  assert.equal(stats(p).streak, 2);
});
test("umbral de aprobación y récord independiente", () => {
  assert.deepEqual(finish(initial, 0, "", 4, 7).done, []);
  assert.deepEqual(finish(initial, 0, "", 5, 7).done, [0]);
  const p = finish(initial, 0, "Arena", 4, 5);
  assert.equal(finish(p, 0, "Arena", 2, 5).records.Arena, 4);
  assert.deepEqual(p.done, []);
});
test("repaso de errores y por intervalo", () => {
  const miss = { ...a, ok: false };
  assert.equal(reviewFor({ ...initial, history: [miss] })?.id, 0);
  assert.equal(reviewFor({ ...initial, history: [miss, a] }), undefined);
  assert.equal(
    reviewFor({ ...initial, done: [0], history: [{ ...a, day: dateKey(-1) }] })
      ?.label,
    "Repaso espaciado",
  );
});
