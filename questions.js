const QUESTIONS_PER_SECTOR = 6;
const BOSS_QUALIFY_AT = 5;
const formatNumber = new Intl.NumberFormat("en-GB").format;

const lessonRoute = Object.freeze([
  {
    name: "Vịnh ước lượng",
    recap: "Ước lượng",
    skill: "Làm tròn đến hàng trăm rồi ước lượng tích.",
    boss: "Cá Đuối",
    coach: "Em đã làm tròn số nào? Vì sao em chọn mốc đó?",
    problems: [
      [1782, 4, "estimate"], [4249, 6, "estimate"], [651, 3, "estimate"],
      [5643, 8, "estimate"], [3096, 7, "estimate"], [8968, 5, "estimate"],
    ],
  },
  {
    name: "Eo biển giá trị hàng",
    recap: "Tính tích",
    skill: "Tính tích chính xác và theo dõi số nhớ.",
    boss: "Song Dực",
    coach: "Chọn một bước nhớ và nói rõ chữ số đó có giá trị gì.",
    problems: [
      [1406, 7, "product"], [2407, 6, "product"], [4719, 3, "product"],
      [2736, 5, "product"], [7106, 5, "product"], [3984, 6, "product"],
    ],
  },
  {
    name: "Quần đảo kiểm lỗi",
    recap: "Sửa lỗi",
    skill: "Tìm tích đúng và giải thích lỗi giá trị hàng.",
    boss: "Hải Long",
    coach: "Chỉ ra một lỗi đặt tính. Giá trị ước lượng giúp em kiểm tra ra sao?",
    problems: [
      [1205, 6, "repair", 7200, "5 × 6 = 30 đơn vị. Đổi thành 3 chục và ghi 3 ở hàng chục."],
      [1304, 6, "repair", 7804, "4 × 6 = 24 đơn vị. Viết 4 và chuyển 2 chục sang cột hàng chục."],
      [2028, 4, "repair", 8102, "8 × 4 = 32 đơn vị. Lấy 2 chục × 4 rồi cộng 3 chục được 11 chục. Bạn có thể chỉ nhớ 2 chục thay vì 3 chục."],
      [3045, 5, "repair", 15205, "5 × 5 = 25 đơn vị. Lấy 4 chục × 5 rồi cộng 2 chục được 22 chục."],
      [1609, 8, "repair", 12802, "9 × 8 = 72 đơn vị. Lấy 0 chục × 8 rồi cộng 7 chục được 7 chục."],
      [4521, 3, "repair", 135630, "4,521 gần 4,500. Tích xấp xỉ 13,500 nên 135,630 quá lớn."],
    ],
  },
  {
    name: "Vịnh tổng ôn",
    recap: "Tổng ôn",
    skill: "Phân biệt ước lượng với tích chính xác.",
    boss: "Hạm đội Lam",
    coach: "Giải thích vì sao một tích chính xác có thể lớn hơn hoặc nhỏ hơn ước lượng.",
    problems: [
      [1968, 4, "estimate"], [2704, 6, "product"], [6450, 8, "estimate"],
      [5812, 4, "product"], [4365, 7, "estimate"], [9059, 6, "product"],
    ],
  },
].map(sector => Object.freeze({
  ...sector,
  problems: Object.freeze(sector.problems.map(problem => Object.freeze(problem))),
})));

const reviewModes = Object.freeze({
  classroom: Object.freeze({ label: "Ôn 30 phút", counts: Object.freeze([4, 5, 5, 4]), total: 18 }),
  full: Object.freeze({ label: "Đủ 24 câu", counts: Object.freeze([6, 6, 6, 6]), total: 24 }),
});

const firstLesson = Object.freeze({
  title: "Nhân với số có một chữ số",
  englishTitle: "Multiply by one digit",
  gameTitle: "Estimate & Match",
  unit: "10.1",
  objective: "Ước lượng tích, nhân với số có một chữ số và giải thích số nhớ.",
  source: "WB 10.1 Q2a · LB 10.1 Q2, Q4",
  route: lessonRoute,
});

function lessonNumber(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 6 ? number : 1;
}

function unitLesson(value = 1) {
  const lesson = lessonNumber(value);
  if (lesson === 1) return firstLesson;
  return lesson <= 4 ? operationLessons[lesson] : divisibilityLessons[lesson];
}

// Stage 5 rehearses the same strategies with three-digit multiplicands.
const stage5Questions = [
  [
    [182, 4, "estimate"], [396, 7, "estimate"], [649, 3, "estimate"],
    [543, 8, "estimate"], [249, 6, "estimate"], [968, 5, "estimate"],
  ],
  [
    [406, 7, "product"], [247, 6, "product"], [419, 3, "product"],
    [736, 5, "product"], [706, 5, "product"], [984, 6, "product"],
  ],
  [
    [205, 6, "repair", 1200, "5 × 6 = 30 đơn vị. Giữ 0 đơn vị và chuyển 3 chục sang hàng chục."],
    [304, 6, "repair", 1804, "4 × 6 = 24 đơn vị. Viết 4 và chuyển 2 chục sang hàng chục."],
    [628, 4, "repair", 2482, "8 × 4 = 32 đơn vị. Lấy 2 chục × 4 rồi cộng 3 chục được 11 chục."],
    [345, 5, "repair", 1705, "5 × 5 = 25 đơn vị. Lấy 4 chục × 5 rồi cộng 2 chục được 22 chục."],
    [609, 8, "repair", 4802, "9 × 8 = 72 đơn vị. Lấy 0 chục × 8 rồi cộng 7 chục được 7 chục."],
    [521, 3, "repair", 15630, "521 gần 500. Tích xấp xỉ 1,500 nên 15,630 quá lớn."],
  ],
  [
    [168, 4, "estimate"], [704, 6, "product"], [650, 8, "estimate"],
    [812, 4, "product"], [365, 7, "estimate"], [959, 6, "product"],
  ],
];

// Independent exit tickets use fresh equations and require a typed answer.
const exitQuestionBanks = {
  stage6: [
    [2867, 4, "estimate"],
    [4307, 6, "product"],
    [1207, 6, "repair", 7202, "7 × 6 = 42 đơn vị. Viết 2 rồi cộng 4 chục vào tích của hàng chục."],
  ],
  stage5: [
    [867, 4, "estimate"],
    [407, 6, "product"],
    [207, 6, "repair", 1202, "7 × 6 = 42 đơn vị. Viết 2 rồi cộng 4 chục vào tích của hàng chục."],
  ],
};

const questionTypes = {
  estimate: {
    title: "Ước lượng tích",
    englishTitle: "Estimate the product",
    instruction: "Làm tròn thừa số lớn đến hàng trăm gần nhất (nearest hundred), rồi nhân. Nếu ở chính giữa hai mốc, làm tròn lên.",
    reasonPrompt: "Em đã làm tròn số nào? Vì sao em chọn mốc hàng trăm đó?",
  },
  product: {
    title: "Tính tích chính xác",
    englishTitle: "Find the exact product",
    instruction: "Đặt tính hoặc tách theo giá trị hàng (place value) để tìm tích chính xác.",
    reasonPrompt: "Em đã xử lý số nhớ (carry) hoặc các tích riêng như thế nào?",
  },
  repair: {
    title: "Sửa lỗi phép nhân",
    englishTitle: "Spot the error",
    instruction: "Một bạn ghi kết quả bên dưới. Hãy tìm tích đúng và chỉ ra lỗi sai (spot the error).",
    reasonPrompt: "Bạn có thể đã sai ở bước nào? Em kiểm tra và sửa kết quả ra sao?",
  },
};

function questionStage(stage) {
  return stage === "stage5" ? "stage5" : "stage6";
}

function questionBank(stage) {
  return questionStage(stage) === "stage5" ? stage5Questions : lessonRoute.map(sector => sector.problems);
}

function questionRandom(seed) {
  const seedText = String(seed ?? "math-squadron");
  let state = 2166136261;
  for (let index = 0; index < seedText.length; index += 1) {
    state = Math.imul(state ^ seedText.charCodeAt(index), 16777619);
  }

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleQuestionOptions(options, seed) {
  const random = questionRandom(seed);
  const shuffled = [...options];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function carryFromOnes(factor, multiplier) {
  return Math.floor((factor % 10) * multiplier / 10);
}

function carryExplanation(factor, multiplier) {
  const onesProduct = (factor % 10) * multiplier;
  const carry = carryFromOnes(factor, multiplier);
  return `${factor % 10} × ${multiplier} = ${onesProduct} đơn vị. Viết ${onesProduct % 10} ở hàng đơn vị${carry ? ` và chuyển ${carry} chục sang cột hàng chục` : ""}.`;
}

function makeQuestion(problem, stage, id, seed, typed = false) {
  const [factor, multiplier, type, mistaken, reason] = problem;
  const rounded = Math.round(factor / 100) * 100;
  const product = factor * multiplier;
  const estimate = rounded * multiplier;
  const answer = type === "estimate" ? estimate : product;
  const below = Math.floor(factor / 100) * 100;
  const otherHundred = below === rounded ? below + 100 : below;
  const scaleError = type === "repair" && mistaken === product * 10;
  const carry = carryFromOnes(factor, multiplier);
  const wrong = type === "estimate"
    ? [otherHundred * multiplier, product, estimate + 200 * multiplier]
    : [mistaken, product - carry * 10, estimate, product - 100, product + 10];
  const distractors = [...new Set(wrong.filter(value => Number.isSafeInteger(value) && value > 0 && value !== answer))].slice(0, 2);
  const options = typed ? [] : shuffleQuestionOptions([...distractors, answer], `${String(seed)}:${id}`);

  let explanation = `${formatNumber(factor)} × ${multiplier} = ${formatNumber(product)}.`;
  const ones = factor % 10;
  let hint = `Bắt đầu với hàng đơn vị (ones): ${ones} × ${multiplier}. Nếu được từ 10 trở lên, hãy chuyển số nhớ sang hàng chục.`;
  if (type === "estimate") {
    const midpoint = factor % 100 === 50 ? " nằm chính giữa hai mốc nên làm tròn lên thành " : " làm tròn thành ";
    explanation = `${formatNumber(factor)}${midpoint}${formatNumber(rounded)}. ${formatNumber(rounded)} × ${multiplier} = ${formatNumber(estimate)}.`;
    hint = `Số ${formatNumber(factor)} nằm giữa ${formatNumber(below)} và ${formatNumber(below + 100)}. Xét chữ số hàng chục (tens) để chọn mốc gần nhất.`;
  } else if (type === "repair") {
    explanation += " " + (reason || carryExplanation(factor, multiplier));
    hint = scaleError
      ? "Thử ước lượng tích rồi so sánh giá trị hàng (place value) của kết quả bạn ghi."
      : `Kiểm tra ${ones} × ${multiplier}: chữ số nào ở hàng đơn vị, số nhớ (carry) chuyển sang hàng chục là bao nhiêu?`;
  } else {
    const high = Math.floor(factor / 100) * 100;
    const low = factor - high;
    explanation = `Tách ${formatNumber(factor)} = ${formatNumber(high)} + ${low}. Hai tích riêng là ${formatNumber(high * multiplier)} và ${formatNumber(low * multiplier)}. Cộng lại được ${formatNumber(product)}. ${carryExplanation(factor, multiplier)}`;
  }

  return Object.freeze({
    id,
    lesson: 1,
    stage,
    type,
    topic: type,
    answerKind: "number",
    factor,
    multiplier,
    ...questionTypes[type],
    equation: `${formatNumber(factor)} × ${multiplier}`,
    mistaken: type === "repair" ? `Bạn viết ${formatNumber(mistaken)}.` : "",
    mistakenValue: type === "repair" ? mistaken : null,
    options: Object.freeze(options),
    answer,
    explanation,
    hint,
  });
}

function campaignQuestions(stage, mode, seed, lesson = 1) {
  const selectedStage = questionStage(stage);
  const review = mode === "full" ? reviewModes.full : reviewModes.classroom;
  lesson = lessonNumber(lesson);
  if (lesson !== 1) {
    const make = lesson <= 4 ? operationQuestion : divisibilityQuestion;
    return unitLesson(lesson).banks[selectedStage].map((sector, sectorIndex) =>
      sector.slice(0, review.counts[sectorIndex]).map((spec, round) =>
        make(spec, selectedStage, lesson, `lesson${lesson}:${selectedStage}:${sectorIndex}:${round}`, seed)));
  }
  return questionBank(selectedStage).map((sector, sectorIndex) => (
    sector.slice(0, review.counts[sectorIndex]).map((problem, round) => (
      makeQuestion(problem, selectedStage, `${selectedStage}:${sectorIndex}:${round}`, seed)
    ))
  ));
}

function exitQuestions(stage, seed, lesson = 1) {
  const selectedStage = questionStage(stage);
  lesson = lessonNumber(lesson);
  if (lesson !== 1) {
    const make = lesson <= 4 ? operationQuestion : divisibilityQuestion;
    return unitLesson(lesson).exits[selectedStage].map((spec, index) =>
      make(spec, selectedStage, lesson, `lesson${lesson}:${selectedStage}:exit:${index}`, seed, true));
  }
  return exitQuestionBanks[selectedStage].map((problem, index) => (
    makeQuestion(problem, selectedStage, `${selectedStage}:exit:${index}`, seed, true)
  ));
}

function repairQuestion(question, seed, usedEquations = new Set()) {
  const lesson = lessonNumber(question.lesson);
  if (lesson !== 1) {
    return lesson <= 4
      ? operationRepair(question, seed, usedEquations)
      : divisibilityRepair(question, seed, usedEquations);
  }
  const { factor, multiplier, type } = question;
  const stage = questionStage(question.stage);
  const first = 10 ** (String(factor).length - 1);
  const last = Math.min(first * 10 - 1, stage === "stage5" ? 1000 : 10000);
  const originalProduct = factor * multiplier;
  const originalCarry = carryFromOnes(factor, multiplier);
  const scaleError = type === "repair" && question.mistakenValue === originalProduct * 10;
  const partialCarryError = type === "repair" && originalCarry >= 2 && question.mistakenValue === originalProduct - 10;
  const forbidden = new Set([...questionBank(stage).flat(), ...exitQuestionBanks[stage]]
    .filter(problem => problem[1] === multiplier).map(problem => problem[0]));
  forbidden.add(factor);

  const candidates = [];
  for (let candidate = first; candidate <= last; candidate += 1) {
    if (forbidden.has(candidate)) continue;
    if (type === "estimate") {
      const remainder = factor % 100;
      const candidateRemainder = candidate % 100;
      if (candidateRemainder === 0 || Math.sign(candidateRemainder - 50) !== Math.sign(remainder - 50)) continue;
    } else if (type === "product") {
      if (Boolean(originalCarry) !== Boolean(carryFromOnes(candidate, multiplier))) continue;
    } else if (!scaleError && carryFromOnes(candidate, multiplier) < (partialCarryError ? 2 : 1)) {
      continue;
    }
    if (usedEquations.size && usedEquations.has(`${formatNumber(candidate)} × ${multiplier}`)) continue;
    candidates.push(candidate);
  }

  if (!candidates.length) throw new RangeError("No unused equivalent question available");
  const key = `${String(seed)}:${question.id}:repair`;
  const nextFactor = candidates[Math.floor(questionRandom(key)() * candidates.length)];
  const exact = nextFactor * multiplier;
  const carry = carryFromOnes(nextFactor, multiplier);
  let mistaken;
  let reason;
  if (scaleError) {
    mistaken = exact * 10;
    reason = `Ước lượng đến hàng trăm cho tích khoảng ${formatNumber(Math.round(nextFactor / 100) * 100 * multiplier)}, nên số bạn ghi đã lớn gấp mười lần tích đúng.`;
  } else if (partialCarryError) {
    mistaken = exact - 10;
    reason = `${carryExplanation(nextFactor, multiplier)} Bạn có thể chỉ nhớ ${carry - 1} chục thay vì ${carry} chục nên tích bị thiếu 10.`;
  } else if (type === "repair") {
    mistaken = exact - carry * 10;
  }
  // Include the variant key so a new repair attempt has its own identifier,
  // even if distinct seeds happen to select the same equivalent calculation.
  const repairId = `${question.id}:repair:${nextFactor}:${encodeURIComponent(String(seed ?? "default"))}`;
  return makeQuestion([nextFactor, multiplier, type, mistaken, reason], stage, repairId, seed);
}

function numericAnswer(text) {
  const value = String(text ?? "").trim();
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(value)) return null;
  const integer = Number(value.replace(/[, \u00a0\u202f]/g, ""));
  return Number.isSafeInteger(integer) ? integer : null;
}

function remainderAnswer(quotientText, remainderText) {
  const quotient = numericAnswer(quotientText);
  const remainder = numericAnswer(remainderText);
  if (quotient === null || remainder === null || quotient < 0 || remainder < 0) return null;
  return `${quotient}:${remainder}`;
}

function mixedAnswer(wholeText, numeratorText, denominatorText) {
  const whole = numericAnswer(wholeText);
  const numerator = numericAnswer(numeratorText);
  const denominator = numericAnswer(denominatorText);
  if (whole === null || numerator === null || denominator === null || whole < 0
    || numerator < 0 || denominator <= 0 || numerator >= denominator) return null;
  let a = numerator;
  let b = denominator;
  while (b) [a, b] = [b, a % b];
  return `${whole}:${numerator / a}/${denominator / a}`;
}

function setAnswer(chosen, question) {
  const values = [...new Set(chosen.map(String))];
  if (!values.length) return null;
  if (values.includes("none")) {
    return values.length === 1 && question.allowNone !== false ? "none" : null;
  }
  const allowed = (question.allowedValues || []).map(String);
  if (values.some(value => !allowed.includes(value))) return null;
  return values.map(Number).sort((a, b) => a - b).join(",");
}

function formatAnswer(value, question = {}) {
  if (value === null || value === undefined) return "Chưa làm";
  if (question.choiceLabels && Object.hasOwn(question.choiceLabels, String(value))) {
    return question.choiceLabels[String(value)];
  }
  if (Number.isFinite(value)) return formatNumber(value);
  if (typeof value !== "string") return "";
  if (question.answerKind === "remainder") {
    const [quotient, remainder] = value.split(":").map(Number);
    return `${formatNumber(quotient)} dư ${formatNumber(remainder)}`;
  }
  if (question.answerKind === "mixed") {
    const [whole, fraction] = value.split(":");
    return `${formatNumber(Number(whole))} ${fraction}`;
  }
  if (question.answerKind === "set") {
    if (value === "none") return "Không có";
    return value.split(",").map(part => formatNumber(Number(part))).join(", ");
  }
  return value;
}

function sectorQuestion(sector, round, version) {
  const original = campaignQuestions("stage6", "full", version)[sector][round];
  return version ? repairQuestion(original, version) : original;
}
