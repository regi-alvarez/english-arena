import test from "node:test";
import assert from "node:assert/strict";
import {
  diagnose,
  diagnosticItem,
  recommended,
  routeOrder,
  evidence,
} from "../src/assessment.ts";
import { skills, item } from "../src/bank.ts";
import {
  initial,
  stats,
  dateKey,
  finish,
  type Attempt,
} from "../src/progress.ts";
import { progressStore } from "../src/storage.ts";
function run(ok: boolean) {
  const answers: Attempt[] = [];
  for (let round = 0; round < 3; round++)
    for (const id of routeOrder) {
      const q = diagnosticItem(id, answers);
      answers.push({ ...q, ok, day: dateKey(), source: "diagnostic" });
    }
  return answers;
}
test("ambas rutas cubren seis habilidades y ajustan dificultad sin repetir", () => {
  const easy = run(false),
    hard = run(true);
  for (const answers of [easy, hard]) {
    assert.equal(new Set(answers.map((a) => a.prompt + a.answer)).size, 27);
    assert.deepEqual(new Set(answers.map((a) => a.skill)), new Set(skills));
  }
  assert.notEqual(easy[10].prompt, hard[10].prompt);
});
test("acredita solo 3/3 y preserva acreditaciones previas", () => {
  const answers = run(true);
  answers[6].ok = false;
  const p = diagnose(initial, answers);
  assert.equal(p.done.length, 8);
  assert.equal(recommended(p), 6);
  assert.deepEqual(diagnose(p, run(false)).done, p.done);
  assert.equal(stats(p).xp, 0);
  assert.throws(() => diagnose(p, []));
});
test("repeticiones no aportan evidencia nueva y los XP se limitan", () => {
  const a: Attempt = { ...run(true)[0], source: "practice" };
  const history = [a, a, a, a, a];
  assert.equal(evidence(history, a.skill).mastery, null);
  assert.equal(stats({ ...initial, history }).xp, 45);
  assert.equal(
    stats({
      ...initial,
      history: history.map((a) => ({ ...a, source: "exam" })),
    }).xp,
    0,
  );
  const unique = history.map((a, i) => ({ ...a, prompt: String(i) }));
  assert.equal(evidence(unique, a.skill).mastery, 86);
});
test("compatibilidad v1, persistencia v2 y recomendaciones manuales", () => {
  const v1 = {
    history: [
      {
        id: 0,
        skill: "Lectura",
        ok: true,
        prompt: "a",
        answer: "a",
        day: dateKey(),
      },
    ],
    done: [0],
    records: { Arena: 3 },
  };
  const data = new Map([["english-arena:v1", JSON.stringify(v1)]]);
  const repo = progressStore({
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
  });
  assert.deepEqual(repo.load(), { ...v1, start: 0 });
  repo.save({ ...repo.load(), start: 6 });
  assert.equal(recommended(repo.load()), 6);
  assert.equal(stats(repo.load()).xp, 20);
  assert.equal(data.get("english-arena:v1"), JSON.stringify(v1));
});
test("exámenes de cinco ítems y consignas resolubles", () => {
  for (const id of routeOrder)
    for (let i = 0; i < 6; i++) {
      const q = item(id, i);
      assert.ok(q.why);
      if (q.kind === "order")
        assert.deepEqual(q.options.sort(), q.answer.split(" ").sort());
      else if (q.kind !== "write") assert.ok(q.options.includes(q.answer));
    }
  assert.deepEqual(finish(initial, 2, "", 3, 5).done, []);
  assert.deepEqual(finish(initial, 2, "", 4, 5).done, [2]);
});
