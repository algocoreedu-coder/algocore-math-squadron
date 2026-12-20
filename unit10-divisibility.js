// Unit 10.3 and cumulative review. The four waves in each bank follow the lesson plans.
const divisibilityLessons = {
  5: {
    title: "Dấu hiệu chia hết cho 3, 6 và 9",
    englishTitle: "Tests of divisibility",
    gameTitle: "Divisibility Sort",
    unit: "10.3",
    objective: "Dùng tổng chữ số để xét chia hết cho 3, 9 và kết hợp tính chẵn khi xét chia hết cho 6.",
    source: "LB 10.3 Q1, Q4 và Q5 · tr. 142–143 · 6Ni.07",
    route: [
      { name: "Vịnh tổng chữ số", recap: "Chia hết cho 3", skill: "Cộng tất cả chữ số và kiểm tra bội của 3.", boss: "Cá Đuối", coach: "Tổng chữ số như thế nào thì số ban đầu chia hết cho 3?" },
      { name: "Eo biển bội của 9", recap: "Chia hết cho 9", skill: "Tìm bội của 9 và so sánh dấu hiệu của 3 với 9.", boss: "Song Dực", coach: "Tổng chia hết cho 3 đã đủ để kết luận chia hết cho 9 chưa? Cho ví dụ." },
      { name: "Quần đảo điều kiện kép", recap: "Chia hết cho 6", skill: "Kiểm tra đồng thời tổng chữ số và chữ số cuối.", boss: "Hải Long", coach: "Nêu đủ hai điều kiện để một số chia hết cho 6." },
      { name: "Vịnh phân loại", recap: "Phân loại 3, 6, 9", skill: "Tìm tất cả các dấu hiệu chia hết phù hợp với mỗi số.", boss: "Hạm đội Lam", coach: "Một số có thể chia hết cho 9 mà không chia hết cho 6 khi nào?" },
    ],
    banks: {
      stage6: [
        [
          { type: "digitSum", n: 12321, divisor: 3, topic: "div3" },
          { type: "divisibilityChoice", numbers: [935, 9203, 43719], divisor: 3, topic: "div3" },
          { type: "divisibilityChoice", numbers: [1835, 2736, 2011], divisor: 3, topic: "div3" },
          { type: "divisibilityFromList", numbers: [213, 214, 531, 125], divisor: 3, topic: "div3" },
          { type: "digitSum", n: 14058, divisor: 3, topic: "div3" },
          { type: "nextMultiple", n: 119, divisor: 3, topic: "div3" },
        ],
        [
          { type: "nextMultiple", n: 99, divisor: 9, topic: "div9" },
          { type: "divisibilityChoice", numbers: [243, 246, 254], divisor: 9, topic: "div9" },
          { type: "divisibilityChoice", numbers: [1323, 1326, 5901], divisor: 9, topic: "div9" },
          { type: "divisibilityFromList", numbers: [144, 227, 351, 132], divisor: 9, topic: "div9" },
          { type: "nextMultiple", n: 126, divisor: 9, topic: "div9" },
          { type: "divisibilityChoice", numbers: [5361, 7125, 7164], divisor: 9, topic: "div9" },
        ],
        [
          { type: "divisibilityChoice", numbers: [114, 117, 124], divisor: 6, topic: "div6" },
          { type: "divisibilityRange", low: 90, high: 100, divisor: 6, topic: "div6" },
          { type: "divisibilityFromList", numbers: [231, 234, 242, 252], divisor: 6, topic: "div6" },
          { type: "divisibilityChoice", numbers: [4312, 4314, 4317], divisor: 6, topic: "div6" },
          { type: "divisibilitySort", n: 213, topic: "divisibility" },
          { type: "divisibilityRange", low: 118, high: 124, divisor: 6, topic: "div6" },
        ],
        [
          { type: "divisibilitySort", n: 154, topic: "divisibility" },
          { type: "divisibilitySort", n: 1485, topic: "divisibility" },
          { type: "divisibilitySort", n: 7128, topic: "divisibility" },
          { type: "divisibilitySort", n: 258, topic: "divisibility" },
          { type: "divisibilitySort", n: 234, topic: "divisibility" },
          { type: "divisibilitySort", n: 2114, topic: "divisibility" },
        ],
      ],
      stage5: [
        [
          { type: "digitSum", n: 321, divisor: 3, topic: "div3" },
          { type: "divisibilityChoice", numbers: [154, 231, 208], divisor: 3, topic: "div3" },
          { type: "divisibilityChoice", numbers: [421, 426, 514], divisor: 3, topic: "div3" },
          { type: "divisibilityFromList", numbers: [123, 124, 351, 125], divisor: 3, topic: "div3" },
          { type: "digitSum", n: 758, divisor: 3, topic: "div3" },
          { type: "nextMultiple", n: 89, divisor: 3, topic: "div3" },
        ],
        [
          { type: "nextMultiple", n: 72, divisor: 9, topic: "div9" },
          { type: "divisibilityChoice", numbers: [243, 246, 254], divisor: 9, topic: "div9" },
          { type: "divisibilityChoice", numbers: [328, 324, 327], divisor: 9, topic: "div9" },
          { type: "divisibilityFromList", numbers: [126, 146, 261, 132], divisor: 9, topic: "div9" },
          { type: "nextMultiple", n: 99, divisor: 9, topic: "div9" },
          { type: "divisibilityChoice", numbers: [536, 542, 549], divisor: 9, topic: "div9" },
        ],
        [
          { type: "divisibilityChoice", numbers: [114, 117, 124], divisor: 6, topic: "div6" },
          { type: "divisibilityRange", low: 30, high: 40, divisor: 6, topic: "div6" },
          { type: "divisibilityFromList", numbers: [141, 144, 148, 156], divisor: 6, topic: "div6" },
          { type: "divisibilityChoice", numbers: [311, 314, 318], divisor: 6, topic: "div6" },
          { type: "divisibilitySort", n: 213, topic: "divisibility" },
          { type: "divisibilityRange", low: 61, high: 67, divisor: 6, topic: "div6" },
        ],
        [
          { type: "divisibilitySort", n: 154, topic: "divisibility" },
          { type: "divisibilitySort", n: 315, topic: "divisibility" },
          { type: "divisibilitySort", n: 234, topic: "divisibility" },
          { type: "divisibilitySort", n: 258, topic: "divisibility" },
          { type: "divisibilitySort", n: 405, topic: "divisibility" },
          { type: "divisibilitySort", n: 146, topic: "divisibility" },
        ],
      ],
    },
    exits: {
      stage6: [
        { type: "divisibilityChoice", numbers: [4527, 4528, 4531], divisor: 3, topic: "div3" },
        { type: "divisibilityChoice", numbers: [5361, 5428, 5427], divisor: 9, topic: "div9" },
        { type: "divisibilityFromList", numbers: [327, 336], divisor: 6, topic: "div6" },
      ],
      stage5: [
        { type: "divisibilityChoice", numbers: [528, 529, 527], divisor: 3, topic: "div3" },
        { type: "divisibilityChoice", numbers: [567, 647, 671], divisor: 9, topic: "div9" },
        { type: "divisibilityFromList", numbers: [237, 246], divisor: 6, topic: "div6" },
      ],
    },
  },
  6: {
    title: "Vận dụng và tổng ôn Unit 10",
    englishTitle: "Apply and review Unit 10",
    gameTitle: "Unit 10 Challenge",
    unit: "10.3",
    objective: "Vận dụng phép nhân, phép chia và dấu hiệu chia hết qua sơ đồ Venn và bài tìm chữ số còn thiếu.",
    source: "LB 10.3 Q6, Q9 và Check your progress · tr. 143–145 · 6Ni.04, 6Ni.05, 6Ni.07",
    route: [
      { name: "Vịnh phép nhân", recap: "Phép nhân", skill: "Ước lượng và tính tích với số có một hoặc hai chữ số.", boss: "Cá Đuối", coach: "Vì sao phải ghi đủ giá trị hàng chục khi tách hai tích riêng?" },
      { name: "Eo biển phép chia", recap: "Phép chia", skill: "Ước lượng thương, tìm thương và kiểm tra số dư.", boss: "Song Dực", coach: "Em dùng phép nhân và số dư kiểm tra phép chia bằng cách nào?" },
      { name: "Quần đảo Venn", recap: "Phân loại số", skill: "Đặt số vào đúng miền của sơ đồ chia hết cho 3, 6 và 9.", boss: "Hải Long", coach: "Vì sao mọi số ở giao của hai vòng 6 và 9 đều là bội của 18?" },
      { name: "Vịnh chữ số bí mật", recap: "Chữ số còn thiếu", skill: "Tìm tất cả chữ số có thể điền và giải thích vì sao.", boss: "Hạm đội Lam", coach: "Khi nào chữ số 0 có thể điền vào ô trống? Em biết mình đã tìm đủ cách chưa?" },
    ],
    banks: {
      stage6: [
        [
          { type: "mulEstimate", a: 2306, b: 7, topic: "multiply" },
          { type: "mulProduct", a: 2416, b: 7, topic: "multiply" },
          { type: "mulProduct", a: 1308, b: 24, topic: "multiply" },
          { type: "partialTens", a: 1804, b: 26, topic: "multiply" },
          { type: "mulEstimate", a: 4582, b: 6, topic: "multiply" },
          { type: "mulProduct", a: 627, b: 43, topic: "multiply" },
        ],
        [
          { type: "divRemainder", a: 794, b: 6, topic: "divide" },
          { type: "divExact", a: 864, b: 24, topic: "divide" },
          { type: "divEstimate", a: 815, b: 9, nearA: 810, topic: "divide" },
          { type: "divRemainder", a: 875, b: 26, topic: "divide" },
          { type: "divExact", a: 468, b: 18, topic: "divide" },
          { type: "divRemainder", a: 915, b: 7, topic: "divide" },
        ],
        [
          { type: "vennClassify", n: 16, topic: "divisibility" },
          { type: "vennClassify", n: 21, topic: "divisibility" },
          { type: "vennClassify", n: 24, topic: "divisibility" },
          { type: "vennClassify", n: 27, topic: "divisibility" },
          { type: "vennClassify", n: 36, topic: "divisibility" },
          { type: "vennClassify", n: 342, topic: "divisibility" },
        ],
        [
          { type: "missingDigits", pattern: "46□1", divisors: [3], topic: "divisibility" },
          { type: "missingDigits", pattern: "4□2", divisors: [6, 9], topic: "divisibility" },
          { type: "missingDigits", pattern: "81□", divisors: [6], topic: "divisibility" },
          { type: "missingDigits", pattern: "5□4", divisors: [3], topic: "divisibility" },
          { type: "missingDigits", pattern: "27□8", divisors: [9], topic: "divisibility" },
          { type: "missingDigits", pattern: "92□", divisors: [6], topic: "divisibility" },
        ],
      ],
      stage5: [
        [
          { type: "mulEstimate", a: 306, b: 7, topic: "multiply" },
          { type: "mulProduct", a: 416, b: 7, topic: "multiply" },
          { type: "mulProduct", a: 308, b: 24, topic: "multiply" },
          { type: "partialTens", a: 804, b: 26, topic: "multiply" },
          { type: "mulEstimate", a: 582, b: 6, topic: "multiply" },
          { type: "mulProduct", a: 67, b: 43, topic: "multiply" },
        ],
        [
          { type: "divRemainder", a: 394, b: 6, topic: "divide" },
          { type: "divExact", a: 312, b: 12, topic: "divide" },
          { type: "divEstimate", a: 415, b: 8, nearA: 400, topic: "divide" },
          { type: "divRemainder", a: 375, b: 16, topic: "divide" },
          { type: "divExact", a: 384, b: 12, topic: "divide" },
          { type: "divRemainder", a: 285, b: 7, topic: "divide" },
        ],
        [
          { type: "vennClassify", n: 8, topic: "divisibility" },
          { type: "vennClassify", n: 15, topic: "divisibility" },
          { type: "vennClassify", n: 30, topic: "divisibility" },
          { type: "vennClassify", n: 45, topic: "divisibility" },
          { type: "vennClassify", n: 54, topic: "divisibility" },
          { type: "vennClassify", n: 162, topic: "divisibility" },
        ],
        [
          { type: "missingDigits", pattern: "6□1", divisors: [3], topic: "divisibility" },
          { type: "missingDigits", pattern: "1□2", divisors: [6, 9], topic: "divisibility" },
          { type: "missingDigits", pattern: "24□", divisors: [6], topic: "divisibility" },
          { type: "missingDigits", pattern: "2□7", divisors: [3], topic: "divisibility" },
          { type: "missingDigits", pattern: "7□4", divisors: [9], topic: "divisibility" },
          { type: "missingDigits", pattern: "51□", divisors: [6], topic: "divisibility" },
        ],
      ],
    },
    exits: {
      stage6: [
        { type: "mulProduct", a: 2104, b: 23, topic: "multiply" },
        { type: "divRemainder", a: 756, b: 24, topic: "divide" },
        { type: "divisibilitySort", n: 654, topic: "divisibility" },
      ],
      stage5: [
        { type: "mulProduct", a: 204, b: 23, topic: "multiply" },
        { type: "divRemainder", a: 356, b: 24, topic: "divide" },
        { type: "divisibilitySort", n: 246, topic: "divisibility" },
      ],
    },
  },
};

const unitDivOperationTypes = new Set(["mulEstimate", "mulProduct", "partialTens", "mulError", "divEstimate", "divExact", "divRemainder", "divisionMixed"]);
const unitDivTests = [3, 6, 9];
const unitDivSets = ["none", "3", "3,6", "3,9", "3,6,9"];
const unitDivVennLabels = {
  none: "Ngoài vùng 3",
  "3": "Chỉ vùng 3",
  "3,6": "Vòng 6, ngoài 9",
  "3,9": "Vòng 9, ngoài 6",
  "3,6,9": "Phần giao 6 và 9",
};

function unitDivDigitSum(n) {
  return [...String(n)].reduce((total, digit) => total + Number(digit), 0);
}

function unitDivMembers(n) {
  return unitDivTests.filter(divisor => n % divisor === 0);
}

function unitDivCanonical(values) {
  return [...new Set(values)].sort((a, b) => a - b).join(",") || "none";
}

function unitDivListText(values) {
  return values.length ? values.map(value => formatNumber(value)).join(", ") : "không có số nào";
}

function unitDivEquation(spec) {
  if (spec.pattern) return spec.pattern;
  if (spec.numbers) return spec.numbers.map(number => formatNumber(number)).join(" · ");
  if (spec.low !== undefined) return `${formatNumber(spec.low)} < n < ${formatNumber(spec.high)}`;
  return formatNumber(spec.n);
}

function unitDivRule(divisor) {
  if (divisor === 6) return "Một số chia hết cho 6 khi tổng các chữ số chia hết cho 3 và chữ số tận cùng chẵn.";
  return `Một số chia hết cho ${divisor} khi tổng các chữ số chia hết cho ${divisor}.`;
}

function unitDivEvidence(n, divisor) {
  const sum = unitDivDigitSum(n);
  const verdict = n % divisor === 0 ? "chia hết" : "không chia hết";
  if (divisor === 6) {
    const parity = n % 2 === 0 ? "chẵn" : "lẻ";
    const sumCheck = sum % 3 === 0 ? "chia hết cho 3" : "không chia hết cho 3";
    return `${formatNumber(n)} có tổng chữ số ${sum} (${sumCheck}) và là số ${parity}, nên ${verdict} cho 6.`;
  }
  return `${formatNumber(n)} có tổng chữ số ${sum}. Tổng này ${verdict} cho ${divisor}, nên số ban đầu cũng ${verdict} cho ${divisor}.`;
}

function unitDivAllExplanation(n) {
  const sum = unitDivDigitSum(n);
  const members = unitDivMembers(n);
  const yes3 = sum % 3 === 0 ? "đạt" : "không đạt";
  const yes9 = sum % 9 === 0 ? "đạt" : "không đạt";
  const yes6 = n % 6 === 0 ? "thỏa đồng thời" : "chưa đồng thời thỏa";
  const parity = n % 2 === 0 ? "chẵn" : "lẻ";
  const result = members.length ? `Chia hết cho ${unitDivListText(members)}.` : "Không chia hết cho số nào trong ba số 3, 6, 9.";
  return `Tổng chữ số là ${sum}, ${yes3} dấu hiệu 3 và ${yes9} dấu hiệu 9. Số ${formatNumber(n)} ${parity}, ${yes6} hai điều kiện của 6 (chia hết cho 3 và chẵn). ${result}`;
}

function unitDivAllowedDigits(pattern) {
  return Array.from({ length: 10 }, (_, digit) => digit).filter(digit => digit !== 0 || !pattern.startsWith("□"));
}

function unitDivDigitSolutions(pattern, divisors) {
  return unitDivAllowedDigits(pattern).filter(digit => {
    const number = Number(pattern.replace("□", String(digit)));
    return divisors.every(divisor => number % divisor === 0);
  });
}

// Return exactly two distinct distractors, retaining only plausible values.
function unitDivNumericChoices(answer, guesses) {
  const wrong = [...new Set(guesses)].filter(value => Number.isSafeInteger(value) && value > 0 && value !== answer);
  if (wrong.length < 2) throw new RangeError("A divisibility question requires two distractors");
  return [answer, ...wrong.slice(0, 2)];
}

function unitDivSubsetChoices(values, correctValues, preferred, allowNone) {
  const answer = unitDivCanonical(correctValues);
  const complement = values.filter(value => !correctValues.includes(value));
  const guesses = [
    ...preferred,
    ...correctValues.map(value => correctValues.filter(item => item !== value)),
    ...complement.map(value => [...correctValues, value]),
    complement,
    ...values.map(value => [value]),
    [],
  ];
  const wrong = [...new Set(guesses.map(unitDivCanonical))]
    .filter(value => value !== answer && (allowNone || value !== "none"));
  if (wrong.length < 2) throw new RangeError("A set question requires two distractors");
  return [answer, ...wrong.slice(0, 2)];
}

function unitDivSortDetails(spec) {
  const answer = unitDivCanonical(unitDivMembers(spec.n));
  const answerValues = unitDivMembers(spec.n);
  const venn = spec.type === "vennClassify";
  const distance = value => {
    const other = value === "none" ? [] : value.split(",").map(Number);
    return unitDivTests.filter(divisor => other.includes(divisor) !== answerValues.includes(divisor)).length;
  };
  const plausible = unitDivSets.filter(value => value !== answer).sort((a, b) => distance(a) - distance(b));
  // For a sorting question, test the misconception that 6 or 9 may be factors without 3.
  const omittedThree = unitDivCanonical(answerValues.filter(divisor => divisor !== 3));
  const wrong = !venn && answerValues.length > 1 ? [omittedThree, plausible[0]] : plausible.slice(0, 2);
  const explanation = unitDivAllExplanation(spec.n) + (venn ? ` Em đặt số này ở ${unitDivVennLabels[answer].toLowerCase()}.` : "");
  return {
    title: venn ? "Chọn miền sơ đồ Venn" : "Phân loại dấu hiệu chia hết",
    englishTitle: venn ? "Choose the Venn diagram region" : "Divisibility Sort",
    instruction: venn
      ? "Hai vòng 6 và 9 nằm trong miền của các bội của 3. Xác định các dấu hiệu phù hợp và vùng chứa số bên dưới."
      : "Trong 3, 6 và 9, chọn đầy đủ các số là ước của số bên dưới.",
    reasonPrompt: "Nêu tổng chữ số (digit sum), tính chẵn lẻ (parity) và ba kết luận của em.",
    hint: "Cộng tất cả chữ số. Xét dấu hiệu 3 và 9, rồi kiểm tra thêm tính chẵn cho dấu hiệu 6.",
    answer, answerKind: "set", allowedValues: unitDivTests, allowNone: true,
    choices: [answer, ...wrong], explanation,
    ...(venn ? { venn: true, choiceLabels: unitDivVennLabels } : {}),
  };
}

function unitDivMissingDetails(spec) {
  const { pattern, divisors } = spec;
  const allowedValues = unitDivAllowedDigits(pattern);
  const correctValues = unitDivDigitSolutions(pattern, divisors);
  if (!correctValues.length) throw new RangeError("The missing-digit question has no solution");
  const answer = unitDivCanonical(correctValues);
  const fixedSum = [...pattern.replace("□", "")].reduce((sum, digit) => sum + Number(digit), 0);
  const sumDivisor = divisors.includes(9) ? 9 : 3;
  const fromSum = allowedValues.filter(digit => (fixedSum + digit) % sumDivisor === 0);
  const condition = divisors.length === 1 ? `cho ${divisors[0]}` : `cho cả ${divisors.join(" và ")}`;
  const withParity = divisors.includes(6);
  let parityExplanation = "";
  if (withParity) {
    parityExplanation = pattern.endsWith("□")
      ? " Ô trống ở hàng đơn vị nên chỉ giữ những chữ số chẵn trong các lựa chọn này."
      : ` Chữ số tận cùng là ${pattern.at(-1)}, một chữ số chẵn, nên điều kiện chẵn đã thỏa.`;
  }
  const explanation = `Tổng chữ số cố định là ${fixedSum}. Theo dấu hiệu ${sumDivisor}, tổng mới ${fixedSum} + □ phải chia hết cho ${sumDivisor}. Các chữ số đạt điều kiện tổng là ${unitDivListText(fromSum)}.${parityExplanation} Vậy tất cả nghiệm là ${unitDivListText(correctValues)}.`;
  const preferred = [fromSum, allowedValues.filter(digit => digit % 2 === 0),
    allowedValues.filter(digit => (fixedSum + digit) % (sumDivisor === 9 ? 3 : 9) === 0)];
  return {
    title: "Tìm tất cả chữ số còn thiếu",
    englishTitle: "Find all possible missing digits",
    instruction: `Điền một chữ số vào ô □ sao cho số thu được chia hết ${condition}. Chọn tất cả chữ số có thể điền.`,
    reasonPrompt: "Tổng các chữ số đã biết là bao nhiêu? Em đã xét đủ các tổng và điều kiện chẵn chưa?",
    hint: `Cộng các chữ số đã có, rồi tìm các tổng từ ${fixedSum} đến ${fixedSum + 9} chia hết cho ${sumDivisor}. ${withParity ? "Kiểm tra chữ số cuối chẵn nữa." : "Đừng quên ô trống có thể là 0."}`,
    answer, answerKind: "set", allowedValues, allowNone: false,
    choices: unitDivSubsetChoices(allowedValues, correctValues, preferred, false), explanation,
  };
}

function unitDivListDetails(spec, typed) {
  const { numbers, divisor } = spec;
  const correctValues = numbers.filter(number => number % divisor === 0);
  const explanation = numbers.map(number => unitDivEvidence(number, divisor)).join(" ");
  const hint = unitDivRule(divisor);
  const reasonPrompt = divisor === 6 ? "Nêu tổng chữ số và tính chẵn lẻ của từng số để giải thích." : "Nêu tổng chữ số và kiểm tra xem tổng có chia hết hay không.";
  if (spec.type === "divisibilityChoice") {
    if (correctValues.length !== 1) throw new RangeError("The divisibility choice must have exactly one answer");
    return {
      title: `Chọn số chia hết cho ${divisor}`, englishTitle: `Choose the number divisible by ${divisor}`,
      instruction: typed ? "Trong ba số dưới đây có đúng một đáp án. Em nhập số đó và giải thích."
        : `Số nào bên dưới chia hết cho ${divisor}?`,
      answer: correctValues[0], answerKind: "number", choices: numbers, explanation, hint, reasonPrompt,
    };
  }
  const ruleOnly = numbers.filter(number => unitDivDigitSum(number) % (divisor === 9 ? 3 : divisor === 6 ? 3 : 9) === 0);
  const preferred = divisor === 6 ? [ruleOnly, numbers.filter(number => number % 2 === 0)] : [ruleOnly];
  return {
    title: `Tìm tất cả số chia hết cho ${divisor}`, englishTitle: `Find all numbers divisible by ${divisor}`,
    instruction: `Trong dãy số bên dưới, chọn tất cả các số chia hết cho ${divisor}.`,
    answer: unitDivCanonical(correctValues), answerKind: "set", allowedValues: [...numbers].sort((a, b) => a - b), allowNone: true,
    choices: unitDivSubsetChoices(numbers, correctValues, preferred, true), explanation, hint, reasonPrompt,
  };
}

function unitDivNumberDetails(spec) {
  const { type, n, divisor } = spec;
  if (type === "digitSum") {
    const digits = [...String(n)].map(Number);
    const answer = unitDivDigitSum(n);
    return {
      title: "Tính tổng chữ số", englishTitle: "Find the digit sum",
      instruction: `Cộng tất cả chữ số của số bên dưới trước khi xét dấu hiệu chia hết cho ${divisor}.`,
      answer, answerKind: "number",
      choices: unitDivNumericChoices(answer, [answer - digits.at(-1), answer - digits[0], answer + 1, answer + 3]),
      explanation: `${digits.join(" + ")} = ${answer}. Tổng này ${answer % divisor === 0 ? "chia hết" : "không chia hết"} cho ${divisor}, nên số ban đầu cũng ${n % divisor === 0 ? "chia hết" : "không chia hết"} cho ${divisor}.`,
      hint: "Viết lần lượt từng chữ số, kể cả chữ số 0, rồi cộng chúng.",
      reasonPrompt: "Em đã cộng các chữ số nào và tổng là bao nhiêu?",
    };
  }
  if (type === "nextMultiple") {
    const answer = (Math.floor(n / divisor) + 1) * divisor;
    return {
      title: `Bội tiếp theo của ${divisor}`, englishTitle: `Find the next multiple of ${divisor}`,
      instruction: `Tìm bội của ${divisor} nhỏ nhất lớn hơn số bên dưới.`,
      answer, answerKind: "number",
      choices: unitDivNumericChoices(answer, [answer - divisor, n + 1, answer + divisor, answer + 1]),
      explanation: `${answer - divisor} là bội của ${divisor} liền trước ${answer}. Vì ${answer - divisor} ≤ ${n} < ${answer}, bội tiếp theo là ${answer}.`,
      hint: `Liệt kê các bội của ${divisor}. Chọn bội đầu tiên lớn hơn số đã cho.`,
      reasonPrompt: "Em tìm bội trước rồi cộng bao nhiêu để được bội cần tìm?",
    };
  }
  const { low, high } = spec;
  const values = Array.from({ length: high - low - 1 }, (_, index) => low + index + 1);
  const matching = values.filter(value => value % divisor === 0);
  if (matching.length !== 1) throw new RangeError("The divisibility interval must contain exactly one matching integer");
  const answer = matching[0];
  const wrong = type === "divisibilityRange" && divisor === 6
    ? [...values.filter(value => value % 3 === 0 && value % 2 === 1), ...values.filter(value => value % 2 === 0), ...values]
    : values;
  return {
    title: `Tìm bội của ${divisor} trong khoảng`, englishTitle: `Find a multiple of ${divisor}`,
    instruction: `Tìm số nguyên n chia hết cho ${divisor} và nằm giữa hai mốc (không tính các đầu mút).`,
    answer, answerKind: "number",
    choices: unitDivNumericChoices(answer, wrong),
    explanation: `Bội liền trước là ${answer - divisor} và bội liền sau là ${answer + divisor}. Chỉ ${answer} nằm trong khoảng đã cho. ${unitDivEvidence(answer, divisor)}`,
    hint: divisor === 6 ? "Chỉ xét những số chẵn và sau đó kiểm tra tổng chữ số chia hết cho 3." : unitDivRule(divisor),
    reasonPrompt: "Vì sao số của em nằm trong khoảng và thỏa dấu hiệu chia hết?",
  };
}

function divisibilityQuestion(spec, stage, lesson, id, seed, typed = false) {
  if (unitDivOperationTypes.has(spec.type)) return operationQuestion(spec, stage, lesson, id, seed, typed);
  let details;
  if (["divisibilitySort", "vennClassify"].includes(spec.type)) details = unitDivSortDetails(spec);
  else if (spec.type === "missingDigits") details = unitDivMissingDetails(spec);
  else if (spec.numbers) details = unitDivListDetails(spec, typed);
  else details = unitDivNumberDetails(spec);
  const { choices, ...content } = details;
  return Object.freeze({
    id, lesson, stage, type: spec.type, topic: spec.topic, spec,
    mistaken: "", equation: unitDivEquation(spec),
    ...content,
    options: Object.freeze(typed ? [] : shuffleQuestionOptions(choices, `${String(seed)}:${id}`)),
  });
}

function unitDivDifferentCongruent(number, modulus, random, stage, excluded = new Set()) {
  const length = String(number).length;
  const min = Math.pow(10, length - 1);
  const max = Math.min(Math.pow(10, length) - 1, stage === "stage5" ? 999 : 99999);
  const first = number + Math.ceil((min - number) / modulus) * modulus;
  const count = Math.floor((max - first) / modulus) + 1;
  const candidates = [];
  for (let index = 0; index < count; index++) {
    const candidate = first + index * modulus;
    if (candidate !== number && !excluded.has(candidate)) candidates.push(candidate);
  }
  // One-digit examples have no different number in the same residue class.
  if (!candidates.length) {
    const widerMax = Math.min(max * 10 + 9, stage === "stage5" ? 999 : 99999);
    for (let candidate = first; candidate <= widerMax; candidate += modulus) {
      if (candidate !== number && !excluded.has(candidate)) candidates.push(candidate);
    }
  }
  if (!candidates.length) throw new RangeError("No equivalent number for this divisibility example");
  return candidates[Math.floor(random() * candidates.length)];
}

function unitDivMissingVariant(spec, random) {
  const blank = spec.pattern.indexOf("□");
  const numbers = Array.from(spec.pattern, (digit, index) => {
    if (index === blank) return "□";
    if (index === spec.pattern.length - 1 && spec.divisors.includes(6)) return String(2 * Math.floor(random() * 5));
    if (index === 0) return String(1 + Math.floor(random() * 9));
    return String(Math.floor(random() * 10));
  });
  return { ...spec, pattern: numbers.join("") };
}

function unitDivVariant(spec, stage, random) {
  if (spec.pattern) return unitDivMissingVariant(spec, random);
  if (spec.numbers) {
    const excluded = new Set(spec.numbers);
    const numbers = spec.numbers.map(number => {
      // Residue modulo 18 preserves digit-sum and parity conclusions, including common errors.
      const result = unitDivDifferentCongruent(number, 18, random, stage, excluded);
      excluded.add(result);
      return result;
    });
    // Reorder the new candidates so their roles do not reveal the previous answer.
    return { ...spec, numbers: shuffleQuestionOptions(numbers, random()) };
  }
  if (spec.low !== undefined) {
    const gap = spec.high - spec.low;
    const low = unitDivDifferentCongruent(spec.low, spec.divisor, random, stage);
    return { ...spec, low, high: low + gap };
  }
  if (["divisibilitySort", "vennClassify"].includes(spec.type)) {
    // Preserve both digit-sum tests and alternate parity, so the learner must recheck 6.
    const residue = (spec.n + 9) % 18;
    const length = Math.max(2, String(spec.n).length);
    const min = 10 ** (length - 1);
    const anchor = min + ((residue - min % 18 + 18) % 18);
    const target = unitDivDifferentCongruent(anchor, 18, random, stage, new Set([spec.n]));
    return { ...spec, n: target };
  }
  const modulus = spec.type === "nextMultiple" ? spec.divisor : 18;
  return { ...spec, n: unitDivDifferentCongruent(spec.n, modulus, random, stage) };
}

function divisibilityRepair(question, seed, usedEquations = new Set()) {
  const { lesson, stage, spec } = question;
  const forbidden = new Set(usedEquations);
  const lessonBank = divisibilityLessons[lesson];
  const originalSpecs = [...lessonBank.banks[stage].flat(), ...lessonBank.exits[stage]];
  for (const original of originalSpecs) {
    const equation = unitDivOperationTypes.has(original.type)
      ? operationQuestion(original, stage, lesson, "exclude", 0, true).equation
      : unitDivEquation(original);
    forbidden.add(equation);
  }
  if (unitDivOperationTypes.has(spec.type)) return operationRepair(question, seed, forbidden);

  forbidden.add(question.equation);
  const random = questionRandom(`${String(seed)}:${question.id}:repair-divisibility`);
  const originalDigits = spec.pattern ? unitDivDigitSolutions(spec.pattern, spec.divisors) : null;
  // Some rules force a single possible answer set once zero membership and the number
  // of solutions have been fixed, even though the given digits can still change.
  const mustKeepDigitSet = originalDigits && (originalDigits.includes(0)
    || (originalDigits.length === 1 && spec.pattern.endsWith("□")
      && spec.divisors.includes(6) && !spec.divisors.includes(9)));
  const stageMaximum = stage === "stage5" ? 999 : 99999;
  let fallback = null;
  for (let attempt = 0; attempt < 512; attempt++) {
    const variant = unitDivVariant(spec, stage, random);
    const equation = unitDivEquation(variant);
    if (forbidden.has(equation) || variant.high > stageMaximum) continue;
    if (originalDigits) {
      const digits = unitDivDigitSolutions(variant.pattern, variant.divisors);
      if (digits.length !== originalDigits.length || digits.includes(0) !== originalDigits.includes(0)) continue;
      // Prefer changes to the correct digit set as well as to the visible question.
      if (!mustKeepDigitSet && unitDivCanonical(digits) === question.answer) {
        fallback ??= variant;
        continue;
      }
    }
    if (spec.type === "digitSum" && unitDivDigitSum(variant.n) === question.answer) {
      fallback ??= variant;
      continue;
    }
    return divisibilityQuestion(variant, stage, lesson, `${question.id}:repair:${attempt}:${String(seed)}`, seed);
  }
  if (fallback) return divisibilityQuestion(fallback, stage, lesson, `${question.id}:repair:fallback:${String(seed)}`, seed);
  throw new RangeError("No unused equivalent divisibility question");
}
