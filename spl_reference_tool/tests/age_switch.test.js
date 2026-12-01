// Regression test: switching from a newborn (days field) to an older child (years field)
// must update the result. Reported 2026-11-19: after checking a neonate, deleting the age
// and entering a 15-year-old, the calculator stayed stuck on the newborn result because a
// filled days field silently overrode years/months.
//
// Runs the calculator's own script against a minimal DOM stub, so it needs nothing beyond Node:
//   node --test spl_reference_tool/tests/age_switch.test.js
// Set SPL_APP=/path/to/index.html to test another build (e.g. the published page).
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const APP = process.env.SPL_APP || path.join(__dirname, "..", "app", "index.html");

function loadApp() {
  const html = fs.readFileSync(APP, "utf8");
  const model = html.match(/<script type="application\/json" id="model">([\s\S]*?)<\/script>/)[1];
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length, "no inline app script found");
  // Ids of every form control, so the stub knows which elements exist.
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));

  const els = {};
  const mk = (id) => {
    const listeners = {};
    const el = {
      id, value: "", checked: false, hidden: false, innerHTML: "", textContent: "", children: [],
      addEventListener: (t, f) => (listeners[t] = listeners[t] || []).push(f),
      dispatch: (t) => (listeners[t] || []).forEach((f) => f({ type: t, target: el, preventDefault() {} })),
      querySelector: () => (el._sub = el._sub || mk(id + ">sub")),
      appendChild: (c) => el.children.push(c),
    };
    return el;
  };
  ids.forEach((id) => (els[id] = mk(id)));
  els.model.textContent = model;
  const document = {
    getElementById: (id) => els[id] || null,
    createElement: () => mk("new"),
  };
  vm.runInNewContext(scripts.join("\n"), { document, window: {}, console, Math, JSON, Number, String, Object, Array, isFinite, parseFloat, parseInt });

  const type = (id, v) => { els[id].value = String(v); els[id].dispatch("input"); els[id].dispatch("change"); };
  const out = () => els.out.innerHTML.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  return { els, type, out };
}

test("newborn -> delete days -> 15 years updates the result", () => {
  const { els, type, out } = loadApp();
  type("ageY", ""); type("ageM", "");
  type("ageD", "2"); type("spl", "2.4");
  assert.match(out(), /newborn, 2 days/);
  type("ageD", "");                     // user deletes the newborn age
  type("ageY", "1"); type("ageY", "15"); // then types 15 into years, keystroke by keystroke
  assert.match(out(), /Calculated for: 15 y 0 mo/);
  assert.doesNotMatch(out(), /Calculated for: newborn/);
  type("spl", "9");
  assert.match(out(), /15 y 0 mo .*SPL 9\.00 cm/);
});

test("typing years while newborn days are still filled clears days and uses years", () => {
  const { els, type, out } = loadApp();
  type("ageY", ""); type("ageM", "");
  type("ageD", "2"); type("spl", "2.4");
  type("ageY", "15");                    // days never deleted
  assert.strictEqual(els.ageD.value, "", "days field should be cleared");
  assert.match(out(), /Calculated for: 15 y 0 mo/);
});

test("switching back from 15 years to newborn days clears years/months", () => {
  const { els, type, out } = loadApp();
  type("ageY", "15"); type("ageM", "3"); type("spl", "9");
  assert.match(out(), /15 y 3 mo/);
  type("ageD", "5");
  assert.strictEqual(els.ageY.value, ""); assert.strictEqual(els.ageM.value, "");
  assert.match(out(), /newborn, 5 days/);
});
