const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { test } = require("node:test");

const entries = new Map();
const localStorage = {
  getItem(key) { return entries.get(key) ?? null; },
  setItem(key, value) { entries.set(key, value); },
};
const context = vm.createContext({ localStorage });
const sources = ["questions.js", "flight.js", "session.js"];
const code = sources.map(file => readFileSync(join(__dirname, "..", file), "utf8")).join("\n\n");
const {
  Flight, StudySession, campaignQuestions, exitQuestions, repairQuestion, numericAnswer,
  reviewModes, flightProfiles, loadSession, saveSession,
} = vm.runInContext(code + `
  ({ Flight, StudySession, campaignQuestions, exitQuestions, repairQuestion,
     numericAnswer, reviewModes, flightProfiles, loadSession, saveSession })
`, context);
const plain = value => JSON.parse(JSON.stringify(value));

function checkQuestion(question, stage) {
  const { factor, multiplier, type, options, answer } = question;
  const product = factor * multiplier;
  const estimate = Math.floor((factor + 50) / 100) * 100 * multiplier;
  assert.equal(answer, type === "estimate" ? estimate : product);
  assert.ok(factor <= (stage === "stage5" ? 1000 : 10000));
  assert.ok(multiplier >= 2 && multiplier <= 9);
  if (options.length) {
    assert.equal(options.length, 3);
    assert.equal(new Set(options).size, 3);
    assert.ok(options.includes(answer));
  }
  if (type === "repair") assert.notEqual(question.mistakenValue, answer);
  assert.ok(question.explanation);
}

test("both stages, all core and bonus questions, independent ticket and repair variants", () => {
  for (const stage of ["stage5", "stage6"]) {
    const answerPositions = new Map();
    for (let seed = 1; seed <= 24; seed++) {
      const all = campaignQuestions(stage, "full", seed);
      const core = campaignQuestions(stage, "classroom", seed);
      const exit = exitQuestions(stage, seed);
      assert.deepEqual(plain(core.map(questions => questions.length)), [4, 5, 5, 4]);
      assert.deepEqual(plain(all.map(questions => questions.length)), [6, 6, 6, 6]);
      assert.deepEqual(plain(core), plain(all.map((questions, sector) =>
        questions.slice(0, reviewModes.classroom.counts[sector]))));
      const rounding = core.flat().filter(question => question.type === "estimate").map(q => q.factor % 100);
      assert.ok(rounding.includes(50) && rounding.some(x => x < 50) && rounding.some(x => x > 50));
      assert.deepEqual(plain(exit.map(question => question.type)), ["estimate", "product", "repair"]);
      assert.ok(exit.every(question => question.options.length === 0));
      const originals = [...all.flat(), ...exit];
      const originalEquations = new Set(originals.map(question => question.equation));
      assert.equal(originalEquations.size, 27);
      const corrected = new Set();
      for (const question of originals) {
        checkQuestion(question, stage);
        if (question.options.length) {
          const positions = answerPositions.get(question.id) || new Set();
          positions.add(question.options.indexOf(question.answer));
          answerPositions.set(question.id, positions);
        }
        const variant = repairQuestion(question, seed, corrected);
        checkQuestion(variant, stage);
        assert.equal(variant.type, question.type);
        assert.equal(variant.multiplier, question.multiplier);
        assert.ok(!originalEquations.has(variant.equation));
        assert.ok(!corrected.has(variant.equation));
        corrected.add(variant.equation);
      }
    }
    assert.ok([...answerPositions.values()].every(positions => positions.size === 3));
  }
});

test("numeric input accepts integer grouping and rejects ambiguous or unsafe values", () => {
  for (const value of ["12000", "12,000", "12 000", "12\u00a0000", "12\u202f000"]) {
    assert.equal(numericAnswer(value), 12000);
  }
  for (const value of ["", "12,00", "12.000", "12 00", "3e4", "6*7", "3.2", "9007199254740993"]) {
    assert.equal(numericAnswer(value), null);
  }
});

test("each difficulty and mode reaches all four bosses with bounded combat", () => {
  for (const difficulty of Object.keys(flightProfiles)) {
    for (const mode of ["classroom", "full"]) {
      const flight = new Flight();
      flight.configure({ difficulty, mode });
      flight.start();
      flight.skipTutorial();
      const profile = flightProfiles[difficulty];
      const totals = [];
      const firstQuestions = [];
      let maxSteps = 160000;
      let time = 0;
      let retried = 0;
      while (flight.phase !== "won" && maxSteps-- > 0) {
        if (flight.phase === "flight") {
          time += 1 / 90;
          const x = 240 + Math.sin(time * 0.8) * 140;
          flight.update(1 / 90, { target: { x, y: 550 }, fire: true });
          assert.ok(flight.enemies.length <= flight.maxEnemies);
          assert.ok(flight.hostile.length <= flight.maxProjectiles);
          assert.ok(flight.enemies.filter(enemy => enemy.canFire).length <= flight.maxShooters);
          assert.ok(flight.lines >= 1 && flight.lines <= 5);
        } else if (flight.phase === "quiz") {
          if (flight.sectorAnswers === 0) firstQuestions.push(flight.sectorTime);
          // Include a harder boss in each difficulty and mode.
          flight.answer(flight.sectorIndex !== 1);
        } else if (flight.phase === "answer") {
          flight.continueAfterAnswer();
        } else if (flight.phase === "briefing") {
          const sector = flight.sectorIndex;
          assert.equal(flight.sectorAnswers, reviewModes[mode].counts[sector]);
          assert.equal(flight.carriers, reviewModes[mode].counts[sector]);
          assert.equal(flight.hardBoss, sector === 1);
          totals.push(flight.spawned);
          flight.beginBoss();
        } else if (flight.phase === "sector-clear") {
          flight.nextSector();
        } else if (flight.phase === "lost") {
          assert.equal(flight.lives, 0);
          const count = flight.sectorAnswers;
          const hp = flight.boss?.hp;
          flight.retry();
          assert.equal(flight.sectorAnswers, count);
          assert.equal(flight.boss?.hp, hp);
          assert.equal(flight.lines, 1);
          assert.equal(flight.lives, 3);
          retried++;
        } else {
          assert.fail("unexpected phase " + flight.phase);
        }
        flight.events.length = 0;
      }
      assert.equal(flight.phase, "won", `${difficulty} ${mode} retries=${retried}`);
      assert.deepEqual(totals, plain(profile.totals));
      assert.equal(flight.history.length, 4);
      assert.equal(firstQuestions.length, 4);
      assert.ok(firstQuestions.every(time => time <= 29));
    }
  }
});

test("safe tutorial, line rewards, three-hit loss and boss assistance", () => {
  const flight = new Flight();
  flight.start();
  for (let step = 0; step < 25 * 90 + 1; step++) {
    flight.update(1 / 90, { fire: true });
  }
  assert.equal(flight.training, false);
  assert.equal(flight.lives, 3);
  assert.equal(flight.sectorAnswers, 0);
  for (let answer = 0; answer < flight.questionCount; answer++) {
    assert.ok(flight.openQuestion("station"));
    assert.equal(flight.answer(true).newLine, true);
    flight.continueAfterAnswer();
  }
  assert.equal(flight.lines, 5);
  flight.finishFlight();
  assert.equal(flight.phase, "briefing");
  flight.beginBoss();
  const maxHp = flight.boss.maxHp;
  assert.ok(flight.assistBoss());
  assert.ok(flight.boss.hp > 0 && flight.boss.hp < maxHp);
  assert.equal(flight.assistBoss(), false);
  for (let hit = 0; hit < 3; hit++) {
    flight.player.shield = 0;
    assert.ok(flight.hit());
    assert.equal(flight.lines, 1);
  }
  assert.equal(flight.phase, "lost");
  const hp = flight.boss.hp;
  flight.retry();
  assert.equal(flight.boss.hp, hp);
  flight.finishBoss();
  flight.nextSector();
  flight.openQuestion("station");
  assert.equal(flight.answer(true).life, true);
  assert.equal(flight.lives, 4);
});

test("study ledger preserves first attempt and records corrections, bonus, exit and storage ownership", () => {
  const settings = { difficulty: "standard", stage: "stage6", mode: "classroom", seed: 9 };
  const study = new StudySession(settings);
  const { question, sector } = study.nextMissing();
  const first = { kind: "campaign", question, sector, hintUsed: true, source: "Trạm ôn" };
  const wrong = question.options.find(value => value !== question.answer);
  study.record(first, wrong);
  study.record(first, question.answer);
  assert.equal(study.records[question.id].answer, wrong);
  const correction = repairQuestion(question, settings.seed);
  study.record({ kind: "correction", question: correction, originalId: question.id }, correction.answer, "Cách tính");
  assert.equal(study.records[question.id].correct, false);
  assert.equal(study.records[question.id].correction.correct, true);
  assert.equal(study.records[question.id].hintUsed, true);
  const bonus = study.nextBonus();
  study.record({ ...bonus, kind: "bonus" }, bonus.question.answer);
  const exit = study.nextExit();
  study.record({ question: exit, kind: "exit" }, exit.answer, "Tách theo hàng");
  assert.equal(study.campaignRecords.length, 1);
  assert.equal(study.bonusRecords.length, 1);
  assert.equal(study.exitRecords.length, 1);
  assert.equal(study.campaignTotal, 18);
  study.elapsed = 925;
  const snapshot = { writer: "tab-a", study: study.export(), flight: { sectorIndex: 0 } };
  assert.equal(saveSession(snapshot, true), true);
  const saved = loadSession();
  const resumed = new StudySession(saved.study.settings, saved.study);
  assert.deepEqual(plain(resumed.records), plain(study.records));
  assert.equal(resumed.elapsed, 925);
  assert.equal(saveSession({ ...snapshot, writer: "tab-b" }), false);
  assert.equal(saveSession({ ...snapshot, writer: "tab-b" }, true), true);
  assert.equal(saveSession(snapshot), false);
  assert.equal(loadSession().writer, "tab-b");
});
