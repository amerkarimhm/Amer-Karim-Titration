import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const T = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the equivalence volume for equal strengths is the same volume", () => {
  close(T.equivalenceVolume(0.1, 25, 0.1), 25, 1e-12, "0.1 M against 0.1 M");
  close(T.equivalenceVolume(0.1, 25, 0.05), 50, 1e-12, "half the strength needs twice the volume");
  assert.throws(() => T.equivalenceVolume(0.1, 25, 0), /أكبر من صفر/);
});

test("the pH through a strong acid and strong base titration", () => {
  close(T.pH(0.1, 25, 0.1, 0).pH, 1, 1e-9, "nothing added yet");
  const half = T.pH(0.1, 25, 0.1, 12.5);
  assert.ok(Math.abs(half.pH - 1.4771) < 1e-3, "half way, the acid is diluted to a third");
  assert.equal(half.region, 'acid');
  assert.equal(T.pH(0.1, 25, 0.1, 25).pH, 7, "at the equivalence point");
  assert.equal(T.pH(0.1, 25, 0.1, 25).region, 'equivalence');
  const past = T.pH(0.1, 25, 0.1, 50);
  assert.ok(Math.abs(past.pH - 12.5229) < 1e-3, "past the end the base is in excess");
  assert.equal(past.region, 'base');
});

test("the curve marks the equivalence and rises through it", () => {
  const c = T.curve(0.1, 25, 0.1, 10);
  assert.equal(c.equivalenceVolume, 25);
  assert.equal(c.points.length, 11);
  assert.ok(c.points[0].pH < 2, "it starts acidic");
  assert.ok(c.points[c.points.length - 1].pH > 11, "and ends basic");
  const eqPoint = c.points.find(p => p.region === 'equivalence');
  assert.ok(eqPoint, "the equivalence point is on the curve");
  close(eqPoint.pH, 7, 1e-12, "and it is neutral");
});

test("the pH jump at the equivalence point is what makes an indicator work", () => {
  const j = T.jumpSize(0.1, 25, 0.1);
  assert.ok(j.jump > 5, "a strong acid with a strong base jumps by more than five pH units");
  assert.ok(j.before < j.after);
  assert.throws(() => T.jumpSize(0.1, 25, 0.1, 0), /بين صفر و0.5/);
});

test("the indicators that fit that jump", () => {
  const list = T.suitableIndicator(0.1, 25, 0.1);
  assert.ok(list.includes('فينول فثالين'));
  assert.ok(list.includes('برومو ثيمول أزرق'));
});

test("bad input is refused, not guessed", () => {
  assert.throws(() => T.pH(0.1, 25, 0.1, -1), /سالبة/);
  assert.throws(() => T.pH(0, 25, 0.1, 0), /أكبر من صفر/);
  assert.throws(() => T.curve(0.1, 25, 0.1, 1), /2 على الأقل/);
});