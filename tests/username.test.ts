import { test } from "node:test";
import assert from "node:assert/strict";
import { validateUsername } from "../src/username.ts";

test("Nombres de jugador conservan mayúsculas y cuentan caracteres en NFC", () => {
  for (const name of [
    "Ñ-1",
    "ÁÉÍÓÚÑÜ_0123456789-abcDE",
    "áéíóúñü",
    "Ü".repeat(24),
  ]) {
    assert.equal(validateUsername(name.normalize("NFD")), name);
  }
  for (const name of [
    "",
    "ab",
    "ü".repeat(25),
    "Ana ",
    "a b",
    "Ana.",
    "a🦆b",
    "a@b",
  ]) {
    assert.equal(validateUsername(name), null);
  }
});
