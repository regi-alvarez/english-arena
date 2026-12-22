import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, type Progress } from "../src/progress.ts";
import { interestCards, lessonExample, topics } from "../src/interests.ts";
test("Las cuentas anteriores conservan el contenido base y los temas rotan según la práctica", () => {
  assert.equal(lessonExample(initial, 0), undefined);
  assert.deepEqual(interestCards(initial), []);
  const p: Progress = { ...initial, interests: ["Viajes", "Cine"] };
  assert.equal(lessonExample(p, 0)?.topic, "Viajes");
  assert.equal(lessonExample(p, 9), undefined);
  const q = interestCards(p)[0];
  const attempt = { ...q, id: 0, day: "2026-01-01", ok: true };
  const practiced = { ...p, history: Array(10).fill(attempt) };
  assert.equal(lessonExample(practiced, 0)?.topic, "Cine");
  assert.equal(interestCards(practiced).at(-1)?.prompt, q.prompt);
});
test("Las traducciones temáticas tienen una solución y distractores distintos", () => {
  const cards = interestCards({ ...initial, interests: [...topics] });
  assert.equal(new Set(cards.map((q) => q.prompt)).size, 48);
  for (const q of cards) {
    assert.equal(new Set(q.options).size, 3);
    assert.equal(q.options.filter((o) => o === q.answer).length, 1);
    assert.ok(q.why?.includes(q.answer));
  }
});
