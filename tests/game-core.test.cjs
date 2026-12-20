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
const sources = ["questions.js", "unit10-operations.js", "unit10-divisibility.js", "flight.js", "session.js"];
const code = sources.map(file => readFileSync(join(__dirname, "..", file), "utf8")).join("\n\n");
const {
  Flight, StudySession, campaignQuestions, exitQuestions, repairQuestion, numericAnswer,
  remainderAnswer, mixedAnswer, setAnswer, formatAnswer, unitLesson,
  reviewModes, flightProfiles, loadSession, saveSession, sessionKey, topicLabel,
} = vm.runInContext(code + `
  ({ Flight, StudySession, campaignQuestions, exitQuestions, repairQuestion,
     numericAnswer, remainderAnswer, mixedAnswer, setAnswer, formatAnswer, unitLesson,
     reviewModes, flightProfiles, loadSession, saveSession, sessionKey, topicLabel })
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

test("typed division and set input normalizes equivalent mixed fractions and sets", () => {
  assert.equal(remainderAnswer(" 1,008", "0"), "1008:0");
  assert.equal(remainderAnswer("108", "12"), "108:12");
  for (const values of [["108", ""], ["", "0"], ["108.1", "2"], ["1", "-1"]]) {
    assert.equal(remainderAnswer(...values), null);
  }
  assert.equal(mixedAnswer("71", "6", "8"), "71:3/4");
  assert.equal(mixedAnswer("71", "3", "4"), "71:3/4");
  assert.equal(mixedAnswer("5", "0", "8"), "5:0/1");
  for (const values of [["-5", "1", "2"], ["5", "4", "4"], ["5", "2", "0"], ["5", "2", ""]]) {
    assert.equal(mixedAnswer(...values), null);
  }
  const numbers = { allowedValues: [3, 6, 9], allowNone: true };
  assert.equal(setAnswer(["9", "3", "6", "3"], numbers), "3,6,9");
  assert.equal(setAnswer(["none"], numbers), "none");
  assert.equal(setAnswer(["none", "3"], numbers), null);
  assert.equal(setAnswer([], numbers), null);
  assert.equal(setAnswer(["1"], numbers), null);
  const digits = { allowedValues: [0, 2, 4, 6, 8], allowNone: false };
  assert.equal(setAnswer(["0", "8", "4"], digits), "0,4,8");
  assert.equal(setAnswer(["none"], digits), null);
  assert.equal(formatAnswer("109:2", { answerKind: "remainder" }), "109 dư 2");
  assert.equal(formatAnswer("71:3/4", { answerKind: "mixed" }), "71 3/4");
  assert.equal(formatAnswer("0,3,6,9", { answerKind: "set" }), "0, 3, 6, 9");
});

function expectedUnit10(question) {
  const { type, a, b, c, nearA, nearB, chunk, n, numbers, divisor, low, high, pattern, divisors } = question.spec;
  if (type === "mulProduct" || type === "mulError" || type === "mulTens") return a * b;
  if (type === "mulEstimate") return Math.floor((a + 50) / 100) * 100 * b;
  if (type === "partialTens") return a * Math.floor(b / 10) * 10;
  if (type === "partialOnes") return a * (b % 10);
  if (type === "mulWord") return a * b * c;
  if (type === "divEstimate") return question.spec.pickCompatible
    ? Math.floor(a / ((nearB ?? b) * (question.spec.step || 1)) + 0.5) * (nearB ?? b) * (question.spec.step || 1)
    : nearA / (nearB ?? b);
  if (type === "divExact") return a / b;
  if (type === "divChunk") return Math.floor(a / b) - chunk;
  if (type === "divRemainder" || type === "divCheck") {
    return question.answerKind === "remainder" ? `${Math.floor(a / b)}:${a % b}` : a / b;
  }
  if (type === "divMixed" || type === "divisionMixed") {
    return mixedAnswer(String(Math.floor(a / b)), String(a % b), String(b));
  }
  if (type === "divWord") {
    if (question.answerKind === "remainder") return `${Math.floor(a / b)}:${a % b}`;
    return question.spec.context === "ceil" || question.spec.round === "up" ? Math.ceil(a / b) : Math.floor(a / b);
  }
  if (type === "digitSum") return String(n).split("").reduce((sum, item) => sum + Number(item), 0);
  if (type === "nextMultiple") return (Math.floor(n / divisor) + 1) * divisor;
  if (type === "divisibilityChoice") return numbers.find(number => number % divisor === 0);
  if (type === "divisibilityRange") return (Math.floor(low / divisor) + 1) * divisor;
  if (type === "divisibilitySort" || type === "vennClassify") {
    return [3, 6, 9].filter(value => n % value === 0).join(",") || "none";
  }
  if (type === "divisibilityFromList") {
    return numbers.filter(value => value % divisor === 0).sort((a, b) => a - b).join(",") || "none";
  }
  if (type === "missingDigits") {
    return Array.from({ length: 10 }, (_, digit) => digit).filter(digit => {
      if (digit === 0 && pattern.startsWith("□")) return false;
      return divisors.every(value => Number(pattern.replace("□", digit)) % value === 0);
    }).join(",");
  }
  assert.fail("Untested question type: " + type);
}

test("lessons 2–6 each contain valid core, bonus, independent and equivalent questions", () => {
  for (const stage of ["stage5", "stage6"]) {
    for (let lesson = 2; lesson <= 6; lesson++) {
      const positions = new Map();
      for (let seed = 1; seed <= 8; seed++) {
        const core = campaignQuestions(stage, "classroom", seed, lesson);
        const full = campaignQuestions(stage, "full", seed, lesson);
        const exit = exitQuestions(stage, seed, lesson);
        assert.deepEqual(plain(core.map(questions => questions.length)), [4, 5, 5, 4]);
        assert.deepEqual(plain(full.map(questions => questions.length)), [6, 6, 6, 6]);
        assert.deepEqual(plain(core), plain(full.map((questions, sector) => questions.slice(0, reviewModes.classroom.counts[sector]))));
        assert.equal(exit.length, 3);
        assert.ok(exit.every(question => question.options.length === 0));
        const all = [...full.flat(), ...exit];
        const equations = new Set(all.map(question => question.equation));
        assert.equal(new Set(all.map(question => question.id)).size, 27);
        assert.equal(equations.size, 27, `duplicate prompt lesson ${lesson}, ${stage}`);
        if (lesson === 3 || lesson === 4) {
          assert.equal(core[0].filter(question => question.spec.pickCompatible).length, 2);
        }
        const used = new Set();
        for (const question of all) {
          assert.equal(question.stage, stage);
          assert.equal(question.lesson, lesson);
          assert.equal(question.answer, expectedUnit10(question), JSON.stringify(question.spec));
          assert.ok(question.explanation && question.hint && question.reasonPrompt);
          assert.ok(topicLabel(question));
          if (question.options.length) {
            assert.equal(new Set(question.options).size, 3);
            const displayed = question.options.map(option => formatAnswer(option, question));
            assert.equal(new Set(displayed).size, 3);
            assert.ok(displayed.every(value => value && !value.includes("undefined") && !value.includes("NaN")));
            const correctPosition = question.options.indexOf(question.answer);
            assert.ok(correctPosition >= 0);
            if (!positions.has(question.id)) positions.set(question.id, new Set());
            positions.get(question.id).add(correctPosition);
          }
          if (question.answerKind === "set") {
            const items = question.answer === "none" ? ["none"] : question.answer.split(",");
            assert.equal(setAnswer(items.reverse(), question), question.answer);
          }
          const equivalent = repairQuestion(question, seed, used);
          assert.equal(equivalent.type, question.type);
          assert.equal(equivalent.lesson, lesson);
          assert.equal(equivalent.stage, stage);
          assert.equal(equivalent.answerKind, question.answerKind);
          assert.equal(equivalent.answer, expectedUnit10(equivalent), JSON.stringify(equivalent.spec));
          assert.ok(!equations.has(equivalent.equation), equivalent.equation);
          assert.ok(!used.has(equivalent.equation), equivalent.equation);
          used.add(equivalent.equation);
        }
      }
      assert.ok([...positions.values()].every(value => value.size >= 2), `lesson ${lesson} ${stage}`);
    }
  }
});

test("six lessons keep separate saved sessions, old lesson 1 remains readable", () => {
  entries.clear();
  const base = { difficulty: "standard", stage: "stage6", mode: "classroom", seed: 17 };
  const oldSettings = { ...base };
  const old = new StudySession(oldSettings);
  const priorQuestion = old.nextMissing().question;
  old.record({ question: priorQuestion, kind: "campaign", sector: 0 }, priorQuestion.answer);
  entries.set(sessionKey(1), JSON.stringify({
    writer: "legacy", study: { settings: oldSettings, records: old.records, elapsed: 19.5 },
    flight: { sectorIndex: 0 },
  }));
  const legacy = loadSession(1);
  assert.equal(legacy.study.settings.lesson, undefined);
  const migrated = new StudySession(legacy.study.settings, legacy.study);
  assert.equal(migrated.settings.lesson, 1);
  assert.ok(migrated.records[priorQuestion.id].correct);
  for (let lesson = 2; lesson <= 6; lesson++) {
    const study = new StudySession({ ...base, lesson });
    const next = study.nextMissing();
    study.record({ ...next, question: next.question, kind: "campaign" }, next.question.answer);
    assert.equal(study.campaignRecords.length, 1);
    assert.equal(study.campaign[0][0].lesson, lesson);
    study.elapsed = lesson * 10;
    const snapshot = { writer: "tab-a", study: study.export(), flight: { sectorIndex: 0, lesson } };
    assert.equal(saveSession(snapshot, true), true);
    assert.equal(saveSession({ ...snapshot, writer: "tab-b" }), false);
    assert.equal(loadSession(lesson).study.settings.lesson, lesson);
    assert.equal(loadSession(lesson).study.elapsed, lesson * 10);
    assert.equal(loadSession(1).writer, "legacy");
  }
  const oldAgain = new StudySession(loadSession().study.settings, loadSession().study);
  assert.equal(oldAgain.campaignRecords.length, 1);
  assert.equal(oldAgain.elapsed, 19.5);
  assert.equal(new StudySession(loadSession(6).study.settings, loadSession(6).study).campaignRecords.length, 1);
  assert.equal(entries.size, 6);
});

test("every lesson keeps four bosses and the same difficulty and core/full counts", () => {
  for (let lesson = 1; lesson <= 6; lesson++) {
    const info = unitLesson(lesson);
    assert.ok(info.title && info.gameTitle && info.source);
    assert.equal(info.route.length, 4);
    for (const difficulty of Object.keys(flightProfiles)) {
      for (const mode of Object.keys(reviewModes)) {
        const flight = new Flight();
        flight.configure({ difficulty, mode, lesson });
        assert.equal(flight.lesson, lesson);
        assert.equal(flight.totalQuestions, reviewModes[mode].total);
        flight.start();
        flight.skipTutorial();
        for (let sector = 0; sector < 4; sector++) {
          assert.equal(flight.sector.name, info.route[sector].name);
          flight.finishFlight();
          for (let question = 0; question < reviewModes[mode].counts[sector]; question++) {
            assert.equal(flight.phase, "quiz");
            flight.answer(true);
            flight.continueAfterAnswer();
          }
          assert.equal(flight.phase, "briefing");
          flight.beginBoss();
          assert.ok(flight.boss.hp > 0);
          flight.finishBoss();
          if (sector < 3) flight.nextSector();
        }
        assert.equal(flight.phase, "won");
        assert.equal(flight.history.length, 4);
      }
    }
  }
});
