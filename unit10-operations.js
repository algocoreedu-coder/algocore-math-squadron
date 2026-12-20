// Exercises for Unit 10.1–10.2. Banks follow the approved AlgoCore lesson plans.
function operationEquation(spec) {
  const operator = spec.type.startsWith("div") ? "÷" : "×";
  const expression = `${formatNumber(spec.a)} ${operator} ${formatNumber(spec.b)}`;
  return spec.type === "mulWord" ? `${expression} × ${formatNumber(spec.c)}` : expression;
}

function operationMixed(whole, numerator, denominator) {
  let left = numerator;
  let right = denominator;
  while (right) [left, right] = [right, left % right];
  return `${whole}:${numerator / left}/${denominator / left}`;
}

function operationQuestion(spec, stage, lesson, id, seed, typed = false) {
  const { a, b } = spec;
  let type = spec.type;
  if (type === "divisionMixed") type = "divMixed";
  const equation = operationEquation(spec);
  const product = a * b;
  const tens = Math.floor(b / 10) * 10;
  const ones = b % 10;
  const tensRow = a * tens;
  const onesRow = a * ones;
  const quotient = Math.floor(a / b);
  const remainder = a % b;
  const pair = (q, r) => `${q}:${r}`;
  const check = remainder
    ? `${formatNumber(b)} × ${formatNumber(quotient)} + ${remainder} = ${formatNumber(a)}; ${remainder} < ${b}.`
    : `${formatNumber(b)} × ${formatNumber(quotient)} = ${formatNumber(a)}; số dư bằng 0.`;
  let topic = "";
  let title = "";
  let englishTitle = "";
  let instruction = "";
  let mistaken = "";
  let answerKind = "number";
  let answer;
  let distractors = [];
  let explanation = "";
  let hint = "";
  let reasonPrompt = "";

  switch (type) {
    case "mulTens": {
      topic = "tens";
      title = "Nhân với bội của 10";
      englishTitle = "Multiply by a multiple of ten";
      instruction = "Tính tích chính xác. Nhân chữ số hàng chục trước, rồi nhân với 10.";
      answer = product;
      distractors = [a * (b / 10), a + b, product + 10, product - 10];
      explanation = `${formatNumber(a)} × ${b / 10} = ${formatNumber(a * (b / 10))}. Nhân kết quả với 10 được ${formatNumber(product)}.`;
      hint = `${b} là ${b / 10} chục. Hãy tính ${formatNumber(a)} × ${b / 10} trước.`;
      reasonPrompt = "Vì sao phải nhân với 10 ở bước thứ hai?";
      break;
    }
    case "mulEstimate": {
      const rounded = Math.round(a / 100) * 100;
      const below = Math.floor(a / 100) * 100;
      const alternative = rounded === below ? below + 100 : below;
      topic = "estimate";
      title = "Ước lượng tích";
      englishTitle = "Estimate the product";
      instruction = "Làm tròn thừa số đầu đến hàng trăm gần nhất (giữa hai mốc thì làm tròn lên), rồi nhân.";
      answer = rounded * b;
      distractors = [alternative * b, product, answer + b * 100, answer + b * 200];
      explanation = `${formatNumber(a)} làm tròn thành ${formatNumber(rounded)}. ${formatNumber(rounded)} × ${b} = ${formatNumber(answer)}.`;
      hint = `So sánh ${formatNumber(a)} với hai mốc ${formatNumber(below)} và ${formatNumber(below + 100)}.`;
      reasonPrompt = "Em đã làm tròn đến số nào? Vì sao?";
      break;
    }
    case "partialTens":
    case "partialOnes": {
      const askTens = type === "partialTens";
      topic = "partials";
      title = askTens ? "Tìm tích riêng hàng chục" : "Tìm tích riêng hàng đơn vị";
      englishTitle = askTens ? "Find the tens partial product" : "Find the ones partial product";
      instruction = askTens
        ? `Tách ${b} = ${tens} + ${ones}. Tích với ${tens} bằng bao nhiêu?`
        : `Tách ${b} = ${tens} + ${ones}. Tích với ${ones} bằng bao nhiêu?`;
      if (askTens && spec.shown !== undefined) mistaken = `Một bạn ghi ${formatNumber(spec.shown)} ở tích riêng hàng chục. Hãy sửa dòng đó.`;
      answer = askTens ? tensRow : onesRow;
      distractors = askTens
        ? [tensRow / 10, onesRow, product, tensRow + a]
        : [tensRow, product, onesRow + a, onesRow - a];
      explanation = `${formatNumber(a)} × ${askTens ? tens : ones} = ${formatNumber(answer)}. ${Math.floor(b / 10)} ở hàng chục có giá trị ${tens}.`;
      hint = askTens ? `Số ${tens} có ${Math.floor(b / 10)} chục. Nhân rồi đổi sang chục.`
        : "Chỉ nhân với chữ số hàng đơn vị trong tích riêng này.";
      reasonPrompt = askTens ? "Chữ số hàng chục có giá trị bao nhiêu? Em nhân như thế nào?"
        : "Em đã nhân với chữ số hàng đơn vị nào?";
      break;
    }
    case "mulProduct": {
      topic = "partials";
      title = "Tính tích chính xác";
      englishTitle = "Calculate the exact product";
      instruction = b >= 10 ? "Tách số nhân thành hàng chục và hàng đơn vị. Tính rồi cộng hai tích riêng."
        : "Đặt tính hoặc tách theo giá trị hàng rồi tính tích chính xác.";
      answer = product;
      distractors = b >= 10 ? [onesRow + tensRow / 10, tensRow, onesRow, product - 20, product + 10]
        : [Math.round(a / 100) * 100 * b, product - 10, product + 100, product - b];
      if (b >= 10) {
        explanation = `${formatNumber(a)} × ${tens} = ${formatNumber(tensRow)}; ${formatNumber(a)} × ${ones} = ${formatNumber(onesRow)}. Cộng được ${formatNumber(product)}.`;
        hint = `Viết ${b} = ${tens} + ${ones}; tính hai tích riêng.`;
        reasonPrompt = "Viết hoặc giải thích các tích riêng mà em đã tính.";
      } else {
        const high = Math.floor(a / 100) * 100;
        const low = a - high;
        explanation = `${formatNumber(a)} = ${formatNumber(high)} + ${low}. ${formatNumber(high * b)} + ${formatNumber(low * b)} = ${formatNumber(product)}.`;
        hint = `Tách số ${formatNumber(a)} thành các hàng hoặc bắt đầu nhân từ hàng đơn vị.`;
        reasonPrompt = "Em đã tách theo giá trị hàng hoặc xử lý số nhớ thế nào?";
      }
      break;
    }
    case "mulError": {
      const shownOnes = spec.error === "ones" ? onesRow - 10 : onesRow;
      const shownTens = spec.error === "tens" ? tensRow / 10 : tensRow;
      const shownTotal = shownOnes + shownTens - (spec.error === "total" ? 20 : 0);
      topic = "mulError";
      title = "Tìm lỗi sai";
      englishTitle = "Spot the Error";
      instruction = "Kiểm tra ba dòng bài bạn làm rồi chọn tổng đúng. Nói dòng sai đầu tiên hoặc giải thích vì sao cả ba dòng đều đúng.";
      mistaken = `Đơn vị: ${formatNumber(shownOnes)}\nHàng chục: ${formatNumber(shownTens)}\nTổng: ${formatNumber(shownTotal)}`;
      answer = product;
      distractors = [shownTotal, shownOnes + tensRow / 10, tensRow, product - 20, product + 20];
      const evidence = {
        tens: `Dòng hàng chục đầu tiên sai vì ${Math.floor(b / 10)} ở hàng chục có giá trị ${tens}.`,
        ones: "Dòng hàng đơn vị đầu tiên sai. Hãy kiểm tra tích riêng và số nhớ.",
        total: "Hai tích riêng đều đúng. Lỗi ở bước cộng tổng.",
        none: "Cả hai tích riêng và phép cộng đều đúng.",
      };
      explanation = `${evidence[spec.error] || ""} ${formatNumber(a)} × ${ones} = ${formatNumber(onesRow)}; ${formatNumber(a)} × ${tens} = ${formatNumber(tensRow)}; tổng đúng là ${formatNumber(product)}.`;
      hint = `Số nhân ${b} có ${Math.floor(b / 10)} chục và ${ones} đơn vị. Hãy kiểm tra giá trị từng hàng rồi cộng.`;
      reasonPrompt = "Dòng sai đầu tiên là dòng nào? Nếu không sai, em kiểm tra bằng cách nào?";
      break;
    }
    case "mulWord": {
      const c = spec.c;
      topic = "wordMul";
      title = "Bài toán nhiều bước";
      englishTitle = "Multiply in a word problem";
      instruction = `Có ${a} tủ, mỗi tủ ${b} ngăn, mỗi ngăn ${c} mô hình. Có tất cả bao nhiêu mô hình?`;
      answer = product * c;
      distractors = [a * b, b * c, a * c, answer + c, answer - c];
      explanation = `${a} × ${b} = ${formatNumber(product)} ngăn. ${formatNumber(product)} × ${c} = ${formatNumber(answer)} mô hình.`;
      hint = "Tính tổng số ngăn trước. Mỗi ngăn có cùng số mô hình.";
      reasonPrompt = "Tích thứ nhất đếm gì? Tích cuối cùng đếm gì?";
      break;
    }
    case "divEstimate": {
      const nearA = spec.nearA;
      const nearB = spec.nearB || b;
      topic = "divEstimate";
      title = "Ước lượng thương";
      englishTitle = "Estimate the quotient";
      instruction = `Dùng cặp số tương thích ${formatNumber(nearA)} ÷ ${formatNumber(nearB)} để ước lượng phép chia dưới đây.`;
      answer = nearA / nearB;
      distractors = [answer + 10, answer - 10, quotient, answer + 5, answer - 5, answer + 1];
      explanation = `${formatNumber(nearA)} ÷ ${formatNumber(nearB)} = ${formatNumber(answer)}. Vậy ${equation} xấp xỉ ${formatNumber(answer)}.`;
      hint = `Tìm một số nhân với ${nearB} để được ${formatNumber(nearA)}.`;
      reasonPrompt = "Vì sao cặp số đã cho giúp em ước lượng dễ hơn?";
      if (spec.pickCompatible) {
        const multiple = nearB * (spec.step || 1);
        title = "Chọn số tương thích";
        englishTitle = "Choose a compatible number";
        const roundedDivisor = nearB === b ? `Giữ số chia ${b}.` : `Lấy số chia xấp xỉ ${nearB}.`;
        instruction = `${roundedDivisor} Chọn bội của ${multiple} gần số bị chia nhất (nếu ở giữa, chọn bội lớn hơn).`;
        answer = nearA;
        distractors = [nearA - multiple, nearA + multiple, a, nearA + 2 * multiple];
        explanation = `${formatNumber(nearA)} là bội của ${multiple} gần ${formatNumber(a)} nhất. ${formatNumber(nearA)} ÷ ${nearB} = ${formatNumber(nearA / nearB)}; thương xấp xỉ ${formatNumber(nearA / nearB)}.`;
        const below = Math.floor(a / multiple) * multiple;
        hint = `So sánh khoảng cách từ ${formatNumber(a)} tới ${formatNumber(below)} và ${formatNumber(below + multiple)}.`;
        reasonPrompt = "Em so sánh hai bội của số nào để chọn bội gần nhất?";
      }
      break;
    }
    case "divRemainder":
    case "divExact":
    case "divCheck": {
      const asPair = type === "divRemainder" || (type === "divCheck" && remainder !== 0);
      const verify = type === "divCheck";
      topic = verify ? "divisionCheck" : asPair ? "remainder" : "quotient";
      title = verify ? "Kiểm tra thương" : asPair ? "Ghép thương và số dư" : "Tính thương chính xác";
      englishTitle = verify ? "Check the Quotient" : asPair ? "Remainder Match" : "Calculate the quotient";
      instruction = asPair ? "Tính thương nguyên và số dư. Số dư phải nhỏ hơn số chia; nếu chia hết, ghi số dư 0."
        : "Tìm thương nguyên của phép chia.";
      instruction += " Kiểm tra lại đáp án bằng phép nhân.";
      if (asPair) {
        answerKind = "remainder";
        answer = pair(quotient, remainder);
        distractors = [
          quotient > 0 ? pair(quotient - 1, remainder + b) : pair(quotient + 1, remainder),
          pair(quotient, remainder + 1),
          pair(quotient + 1, remainder),
          pair(quotient, (remainder + b - 1) % b),
        ];
      } else {
        answer = quotient;
        distractors = [quotient - 1, quotient + 1, quotient + 10, quotient - 10, quotient + 2];
      }
      explanation = asPair ? `Thương ${formatNumber(quotient)}, dư ${remainder}. Kiểm tra ${check}` : check;
      hint = `Tìm bội lớn nhất của ${b} không vượt quá ${formatNumber(a)}, rồi kiểm tra phần còn lại.`;
      reasonPrompt = asPair ? "Em kiểm tra cả thương lẫn số dư bằng cách nào?"
        : `Viết phép nhân dùng số chia ${b} để kiểm tra thương.`;
      break;
    }
    case "divChunk": {
      const removed = b * spec.chunk;
      const left = a - removed;
      topic = "quotient";
      title = "Chia bằng cách tách các bội";
      englishTitle = "Partial quotients";
      instruction = `Đã bớt ${spec.chunk} nhóm, mỗi nhóm ${b}. Còn ${formatNumber(left)}. Còn chia được bao nhiêu nhóm nữa?`;
      answer = quotient - spec.chunk;
      distractors = [quotient, answer + 1, answer - 1, left, answer + 2];
      explanation = `${spec.chunk} × ${b} = ${formatNumber(removed)}, còn ${formatNumber(left)}. ${formatNumber(left)} ÷ ${b} = ${formatNumber(answer)}. Tổng số nhóm là ${spec.chunk} + ${answer} = ${formatNumber(quotient)}.`;
      hint = "Lấy số lượng còn lại chia cho số chia ban đầu, rồi cộng hai lượt nhóm nếu muốn tìm thương toàn bộ.";
      reasonPrompt = "Em tìm số nhóm còn lại và kiểm tra tổng số nhóm như thế nào?";
      break;
    }
    case "divWord": {
      const units = spec.units || "vật";
      const container = spec.container || "hộp";
      topic = "wordDiv";
      title = "Giải bài toán chia";
      englishTitle = "Divide in a word problem";
      const base = `Có ${formatNumber(a)} ${units}; mỗi ${container} chứa tối đa ${b} ${units}.`;
      const context = spec.context || "exact";
      instruction = `${base} ${context === "ceil" ? `Cần ít nhất bao nhiêu ${container} để chứa hết?`
        : context === "floor" ? `Đóng được bao nhiêu ${container} đầy?`
          : `Xếp đủ ${b} ${units} mỗi ${container}. Cần bao nhiêu ${container}?`}`;
      answer = quotient + Number(context === "ceil" && remainder > 0);
      distractors = [quotient, quotient + 1, quotient - 1, quotient + 2, remainder];
      explanation = `${check} ${remainder ? (context === "ceil"
        ? `Có ${quotient} ${container} đầy và còn ${remainder} ${units}, nên cần thêm 1 ${container}.`
        : `Có ${quotient} ${container} đầy và còn ${remainder} ${units}.`) : "Chia vừa đủ."} Đáp số ${formatNumber(answer)} ${container}.`;
      hint = "Tính thương và số dư trước. Đọc xem đề hỏi số nhóm đầy hay số nhóm cần để chứa hết.";
      reasonPrompt = "Thương và số dư có ý nghĩa gì? Em cần thêm một nhóm không?";
      break;
    }
    case "divMixed": {
      topic = "fraction";
      title = "Viết kết quả dưới dạng hỗn số";
      englishTitle = "Write a remainder as a mixed number";
      answerKind = "mixed";
      instruction = spec.context === "boxes"
        ? `Có ${formatNumber(a)} vật, một hộp chứa ${b}. Viết kết quả phép chia dưới dạng hỗn số và giải thích phần còn lại.`
        : "Viết thương thành hỗn số (mixed number). Đổi số dư thành phần của số chia.";
      answer = operationMixed(quotient, remainder, b);
      distractors = [
        operationMixed(quotient + 1, remainder, b),
        operationMixed(quotient, remainder, b + 1),
        operationMixed(quotient, b - remainder, b),
        operationMixed(quotient - 1, remainder, b),
      ];
      const [whole, fraction] = answer.split(":");
      explanation = `${check} Số dư ${remainder} là ${remainder}/${b} của một nhóm. Viết ${formatNumber(Number(whole))} ${fraction}.`;
      hint = "Viết thương nguyên trước; dùng số dư làm tử số và số chia làm mẫu số, rồi rút gọn.";
      reasonPrompt = "Số dư chỉ gì? Vì sao mẫu số của phần phân số gắn với số chia?";
      break;
    }
    default:
      throw new Error(`Unsupported operation question: ${spec.type}`);
  }

  const candidates = [...new Set(distractors.filter(value => value !== answer
    && (answerKind !== "number" || Number.isSafeInteger(value) && value >= 0)))].slice(0, 2);
  if (answer === undefined || candidates.length !== 2) throw new Error(`Invalid choices for ${id}`);
  return {
    id, lesson: Number(lesson), stage, type: spec.type, topic: spec.topic || topic,
    title, englishTitle, instruction, equation, mistaken, answer,
    answerKind, options: typed ? [] : shuffleQuestionOptions([...candidates, answer], `${String(seed)}:${id}`),
    explanation, hint, reasonPrompt, spec: { ...spec },
  };
}

function operationRepair(question, seed, usedEquations = new Set()) {
  const { stage, lesson, spec } = question;
  const type = spec.type === "divisionMixed" ? "divMixed" : spec.type;
  const forbidden = new Set(usedEquations);
  forbidden.add(question.equation);
  if (operationLessons[lesson]) {
    const selected = operationLessons[lesson];
    const originals = [...selected.banks[stage].flat(), ...selected.exits[stage]];
    originals.forEach(item => forbidden.add(operationEquation(item)));
  }
  const random = questionRandom(`${String(seed)}:${question.id}:repair`);
  const first = 10 ** (String(spec.a).length - 1);
  const last = first * 10 - 1;
  const division = type.startsWith("div");
  const min = type === "mulWord" ? 2 : first;
  const max = type === "mulWord" ? (stage === "stage5" ? 8 : 12)
    : Math.min(last, division ? (stage === "stage5" ? 699 : 1000)
      : (stage === "stage5" ? 999 : 10000));
  const originalRemainder = spec.a % spec.b;
  const originalQuotient = Math.floor(spec.a / spec.b);
  const originalZeroTens = String(originalQuotient).length === 3 && Math.floor(originalQuotient / 10) % 10 === 0;
  const start = Math.floor(random() * (max - min + 1));

  for (let offset = 0; offset <= max - min; offset++) {
    const a = min + (start + offset) % (max - min + 1);
    const variant = { ...spec, a };
    if (a === spec.a || forbidden.has(operationEquation(variant))) continue;
    if (type === "mulEstimate") {
      if (a % 100 === 0 || Math.sign(a % 100 - 50) !== Math.sign(spec.a % 100 - 50)) continue;
    }
    if (type === "partialTens" && spec.shown !== undefined) variant.shown = a * Math.floor(spec.b / 10);
    if (division) {
      const quotient = Math.floor(a / spec.b);
      if (quotient < 1) continue;
      if (type === "divEstimate") {
        const nearB = spec.nearB || spec.b;
        const originalEstimate = spec.nearA / nearB;
        const roundStep = spec.pickCompatible ? (spec.step || 1) : (originalEstimate % 10 === 0 ? 10 : originalEstimate % 5 === 0 ? 5 : 1);
        const estimate = Math.round(a / (nearB * roundStep)) * roundStep;
        const nearA = estimate * nearB;
        if (nearA <= 0 || nearA % nearB !== 0 || nearA === a) continue;
        const tolerance = Math.max(40, a * .15);
        if (Math.abs(nearA - a) > tolerance) continue;
        variant.nearA = nearA;
      } else {
        if (a % spec.b !== originalRemainder) continue;
        if (originalZeroTens && !(String(quotient).length === 3 && Math.floor(quotient / 10) % 10 === 0)) continue;
        if (type === "divChunk" && quotient <= spec.chunk) continue;
      }
    }
    const id = `${question.id}:repair:${a}:${encodeURIComponent(String(seed ?? "default"))}`;
    return operationQuestion(variant, stage, lesson, id, seed);
  }
  throw new RangeError(`No unused equivalent operation question for ${question.id}`);
}

// Short specifications keep values and method requirements auditable.
function op(type, a, b, extras = {}) {
  return { type, a, b, ...extras };
}

const operationLessons = {
  2: {
    title: "Nhân với số có hai chữ số", englishTitle: "Multiply by two digits", gameTitle: "Spot the Error",
    unit: "10.1", objective: "Nhân với bội của 10, ghép hai tích riêng, phát hiện lỗi và giải bài toán nhiều bước.",
    source: "LB 10.1 Q7–9, tr. 136–137; giáo án Buổi 2",
    route: [
      { name: "Vịnh hàng chục", recap: "Nhân bội của 10", skill: "Ý nghĩa giá trị chữ số hàng chục khi nhân với 10, 20, 30…", coach: "Vì sao tích với 30 gấp 10 lần tích với 3?" },
      { name: "Eo biển tích riêng", recap: "Tích riêng", skill: "Tách số nhân thành hàng chục và hàng đơn vị.", coach: "Chỉ ra hai tích riêng mà em đã tính, rồi cộng chúng." },
      { name: "Quần đảo tìm lỗi", recap: "Tìm lỗi nhân", skill: "Spot the Error: kiểm tra từng tích riêng và tổng.", coach: "Hàng chục biểu thị giá trị nào? Dòng nào sai đầu tiên?" },
      { name: "Vịnh bài toán", recap: "Vận dụng", skill: "Giải bài toán nhiều bước bằng phép nhân.", coach: "Mỗi tích đếm số lượng gì? Đơn vị của đáp số là gì?" },
    ],
    banks: {
      stage6: [
        [op("mulTens", 1248, 30), op("mulTens", 549, 60), op("mulTens", 325, 30), op("mulTens", 1762, 50), op("mulTens", 246, 70), op("mulTens", 3845, 20)],
        [op("partialTens", 742, 38), op("partialOnes", 2146, 23), op("mulProduct", 1356, 19), op("mulProduct", 1684, 26), op("partialTens", 2306, 27), op("mulProduct", 1521, 42)],
        [op("mulError", 326, 24, { error: "tens" }), op("mulError", 413, 32, { error: "none" }), op("mulError", 1204, 36, { error: "tens" }), op("mulError", 2015, 15, { error: "tens" }), op("mulError", 1113, 28, { error: "total" }), op("mulError", 732, 47, { error: "none" })],
        [op("mulWord", 4, 12, { c: 16 }), op("mulWord", 7, 18, { c: 25 }), op("mulWord", 6, 14, { c: 18 }), op("mulWord", 8, 11, { c: 23 }), op("mulProduct", 2384, 32), op("mulWord", 9, 13, { c: 17 })],
      ],
      stage5: [
        [op("mulTens", 148, 30), op("mulTens", 59, 60), op("mulTens", 325, 20), op("mulTens", 176, 50), op("mulTens", 46, 70), op("mulTens", 385, 20)],
        [op("partialTens", 74, 38), op("partialOnes", 146, 23), op("mulProduct", 156, 19), op("mulProduct", 184, 26), op("partialTens", 306, 27), op("mulProduct", 521, 42)],
        [op("mulError", 126, 24, { error: "tens" }), op("mulError", 113, 32, { error: "none" }), op("mulError", 204, 36, { error: "tens" }), op("mulError", 215, 15, { error: "tens" }), op("mulError", 113, 28, { error: "total" }), op("mulError", 132, 47, { error: "none" })],
        [op("mulWord", 4, 6, { c: 16 }), op("mulWord", 3, 8, { c: 15 }), op("mulWord", 6, 4, { c: 12 }), op("mulWord", 5, 7, { c: 11 }), op("mulProduct", 84, 32), op("mulWord", 6, 8, { c: 13 })],
      ],
    },
    exits: {
      stage6: [op("mulTens", 528, 40), op("mulProduct", 1203, 24), op("partialTens", 312, 26, { shown: 624 })],
      stage5: [op("mulTens", 128, 40), op("mulProduct", 203, 24), op("partialTens", 112, 26, { shown: 224 })],
    },
  },
  3: {
    title: "Chia cho số có một chữ số", englishTitle: "Divide by one digit", gameTitle: "Remainder Match",
    unit: "10.2", objective: "Ước lượng thương, tìm thương và số dư, kiểm tra bằng phép nhân, hiểu và biểu diễn phần còn lại.",
    source: "WB 10.2 Q1, tr. 111; LB 10.2 Q2a, Q3, tr. 138–139; giáo án Buổi 3",
    route: [
      { name: "Vịnh ước lượng thương", recap: "Ước lượng thương", skill: "Chọn bội gần đúng có thể chia nhẩm.", coach: "Em chọn bội nào quanh số bị chia, vì sao?" },
      { name: "Eo biển số dư", recap: "Thương và số dư", skill: "Ghép thương, số dư; chú ý chữ số 0 trong thương.", coach: "Vì sao số dư luôn nhỏ hơn số chia?" },
      { name: "Quần đảo phép tính ngược", recap: "Kiểm tra phép chia", skill: "Dùng số chia × thương + số dư để kiểm tra.", coach: "Em có thể tìm lại số bị chia như thế nào?" },
      { name: "Vịnh ý nghĩa số dư", recap: "Vận dụng số dư", skill: "Diễn giải phần còn; số nhóm đầy, số nhóm cần và hỗn số.", coach: "Nếu phải chứa hết thì em sẽ xử lý phần dư thế nào?" },
    ],
    banks: {
      stage6: [
        [op("divEstimate", 718, 8, { nearA: 720 }), op("divEstimate", 837, 9, { nearA: 810, pickCompatible: true, step: 10 }), op("divEstimate", 412, 6, { nearA: 420, pickCompatible: true, step: 10 }), op("divEstimate", 592, 6, { nearA: 600 }), op("divEstimate", 489, 5, { nearA: 500 }), op("divEstimate", 359, 4, { nearA: 360 })],
        [op("divRemainder", 624, 7), op("divRemainder", 482, 6), op("divRemainder", 765, 7), op("divRemainder", 731, 8), op("divRemainder", 565, 9), op("divRemainder", 814, 5)],
        [op("divCheck", 693, 4), op("divCheck", 658, 6), op("divCheck", 912, 8), op("divRemainder", 805, 8), op("divRemainder", 432, 6), op("divCheck", 451, 7)],
        [op("divMixed", 398, 5), op("divMixed", 493, 7), op("divWord", 314, 6, { context: "floor", units: "thẻ", container: "túi" }), op("divWord", 617, 8, { context: "ceil", units: "quyển vở", container: "hộp" }), op("divMixed", 425, 6), op("divWord", 286, 4, { context: "floor" })],
      ],
      stage5: [
        [op("divEstimate", 161, 4, { nearA: 160 }), op("divEstimate", 238, 6, { nearA: 240, pickCompatible: true, step: 10 }), op("divEstimate", 149, 5, { nearA: 150, pickCompatible: true, step: 10 }), op("divEstimate", 358, 4, { nearA: 360 }), op("divEstimate", 197, 5, { nearA: 200 }), op("divEstimate", 271, 9, { nearA: 270 })],
        [op("divRemainder", 124, 7), op("divRemainder", 182, 6), op("divRemainder", 205, 2), op("divRemainder", 131, 8), op("divRemainder", 165, 9), op("divRemainder", 214, 5)],
        [op("divCheck", 193, 4), op("divCheck", 218, 2), op("divCheck", 132, 6), op("divRemainder", 305, 3), op("divRemainder", 248, 4), op("divCheck", 151, 7)],
        [op("divMixed", 98, 5), op("divMixed", 193, 7), op("divWord", 115, 6, { context: "floor", units: "thẻ", container: "túi" }), op("divWord", 117, 8, { context: "ceil", units: "quyển vở", container: "hộp" }), op("divMixed", 124, 6), op("divWord", 86, 4, { context: "floor" })],
      ],
    },
    exits: {
      stage6: [op("divEstimate", 563, 7, { nearA: 560 }), op("divRemainder", 707, 6), op("divMixed", 287, 4, { context: "boxes" })],
      stage5: [op("divEstimate", 263, 7, { nearA: 280 }), op("divRemainder", 227, 2), op("divMixed", 87, 4, { context: "boxes" })],
    },
  },
  4: {
    title: "Chia cho số có hai chữ số", englishTitle: "Divide by two digits", gameTitle: "Check the Quotient",
    unit: "10.2", objective: "Ước lượng và chia theo các bội của số chia, kiểm tra thương và vận dụng vào bài toán.",
    source: "LB 10.2 Q1, tr. 138–139; WB 10.2 Q6–8, tr. 112–113; giáo án Buổi 4",
    route: [
      { name: "Vịnh số tương thích", recap: "Ước lượng thương", skill: "Ước lượng phép chia bằng các cặp số dễ tính.", coach: "Em chọn cặp số nào để ước lượng gần đúng?" },
      { name: "Eo biển thương từng phần", recap: "Thương từng phần", skill: "Tách phép chia thành các bội của số chia.", coach: "Mỗi số nhóm tương ứng với số lượng đã bớt nào?" },
      { name: "Quần đảo kiểm tra thương", recap: "Kiểm tra thương", skill: "Check the Quotient: dùng phép nhân để xác minh thương.", coach: "Làm sao biết đây là thương cuối cùng và số dư hợp lệ?" },
      { name: "Vịnh chia nhóm", recap: "Vận dụng", skill: "Xếp nhóm, đóng gói và xử lý số dư trong thực tế.", coach: "Câu hỏi yêu cầu số nhóm đầy hay số nhóm đủ chứa hết?" },
    ],
    banks: {
      stage6: [
        [op("divEstimate", 697, 19, { nearA: 700, nearB: 20 }), op("divEstimate", 603, 21, { nearA: 600, nearB: 20, pickCompatible: true, step: 5 }), op("divEstimate", 904, 28, { nearA: 900, nearB: 30 }), op("divEstimate", 558, 14, { nearA: 560, pickCompatible: true, step: 10 }), op("divEstimate", 341, 13, { nearA: 338 }), op("divEstimate", 756, 25, { nearA: 750 })],
        [op("divChunk", 936, 12, { chunk: 70 }), op("divChunk", 696, 24, { chunk: 20 }), op("divChunk", 585, 15, { chunk: 30 }), op("divChunk", 714, 21, { chunk: 30 }), op("divChunk", 846, 18, { chunk: 40 }), op("divChunk", 792, 22, { chunk: 30 })],
        [op("divCheck", 624, 24), op("divCheck", 715, 13), op("divCheck", 828, 36), op("divCheck", 957, 29), op("divCheck", 763, 24), op("divCheck", 851, 23)],
        [op("divWord", 896, 32, { context: "exact", units: "bút chì", container: "thùng" }), op("divWord", 672, 24, { context: "exact", units: "hạt đếm", container: "túi" }), op("divWord", 675, 24, { context: "ceil", units: "hạt đếm", container: "túi" }), op("divWord", 785, 26, { context: "floor", units: "tờ giấy", container: "gói" }), op("divWord", 912, 38, { context: "exact", units: "thẻ", container: "hộp" }), op("divWord", 625, 24, { context: "ceil" })],
      ],
      stage5: [
        [op("divEstimate", 297, 19, { nearA: 300, nearB: 20 }), op("divEstimate", 403, 21, { nearA: 400, nearB: 20, pickCompatible: true, step: 5 }), op("divEstimate", 304, 28, { nearA: 300, nearB: 30 }), op("divEstimate", 278, 14, { nearA: 280, pickCompatible: true, step: 10 }), op("divEstimate", 211, 13, { nearA: 208 }), op("divEstimate", 202, 24, { nearA: 200, nearB: 25 })],
        [op("divChunk", 336, 12, { chunk: 20 }), op("divChunk", 216, 24, { chunk: 5 }), op("divChunk", 285, 15, { chunk: 10 }), op("divChunk", 294, 21, { chunk: 10 }), op("divChunk", 396, 18, { chunk: 20 }), op("divChunk", 352, 22, { chunk: 10 })],
        [op("divCheck", 312, 24), op("divCheck", 195, 13), op("divCheck", 288, 36), op("divCheck", 377, 29), op("divCheck", 283, 24), op("divCheck", 161, 23)],
        [op("divWord", 256, 32, { context: "exact", units: "bút chì", container: "thùng" }), op("divWord", 168, 24, { context: "exact", units: "hạt đếm", container: "túi" }), op("divWord", 175, 24, { context: "ceil", units: "hạt đếm", container: "túi" }), op("divWord", 185, 26, { context: "floor", units: "tờ giấy", container: "gói" }), op("divWord", 228, 38, { context: "exact", units: "thẻ", container: "hộp" }), op("divWord", 146, 24, { context: "ceil" })],
      ],
    },
    exits: {
      stage6: [op("divEstimate", 789, 19, { nearA: 800, nearB: 20 }), op("divCheck", 864, 27), op("divWord", 770, 22, { context: "exact", units: "tờ giấy", container: "gói" })],
      stage5: [op("divEstimate", 389, 19, { nearA: 400, nearB: 20 }), op("divCheck", 216, 27), op("divWord", 330, 22, { context: "exact", units: "tờ giấy", container: "gói" })],
    },
  },
};
