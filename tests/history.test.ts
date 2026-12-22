import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, stats, type Attempt } from "../src/progress.ts";
import { timeline, filtered } from "../src/history.ts";
test("Historial privado, modalidades, fechas inclusivas y XP históricos", () => {
  const a: Attempt = {
    day: "2026-02-02",
    prompt: "Hello",
    answer: "Hola",
    skill: "Lectura",
    ok: true,
    id: 0,
    source: "practice",
  };
  const history: Attempt[] = [
    { ...a, day: "2026-02-01", source: undefined },
    a,
    a,
    a,
    a,
    a,
    { ...a, source: "exam" },
    { ...a, source: "arena", modality: "Supervivencia", day: "2026-02-03" },
  ];
  const p = { ...initial, history };
  const list = timeline(p, [
    {
      day: "2026-02-04",
      at: null,
      topic: null,
      prompt: "test",
      points: 10,
      answer: "6",
      response: "6",
      why: null,
    },
  ]);
  assert.equal(list.length, 9);
  assert.equal(list[0].value, "10 pts");
  assert.equal(
    filtered(list, "2026-02-02", "2026-02-02", "Práctica").length,
    5,
  );
  assert.equal(filtered(list, "", "", "Examen")[0].value, "0 XP");
  assert.equal(list[1].mode, "Supervivencia");
  assert.equal(
    list.slice(1).reduce((sum, row) => sum + parseInt(row.value), 0),
    stats(p).xp,
  );
  assert.equal(history[0].source, undefined);
});
