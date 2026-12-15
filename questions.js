const QUESTIONS_PER_SECTOR = 6;
const BOSS_QUALIFY_AT = 5;
const formatNumber = new Intl.NumberFormat("en-GB").format;

const lessonRoute = [
  {
    name: "Vịnh ước lượng",
    recap: "Ước lượng",
    skill: "Làm tròn đến hàng trăm rồi ước lượng tích.",
    boss: "Cá Đuối",
    coach: "Em đã làm tròn số nào? Vì sao em chọn mốc đó?",
    problems: [
      [1782, 4, "estimate"], [3096, 7, "estimate"], [651, 3, "estimate"],
      [5643, 8, "estimate"], [4249, 6, "estimate"], [8968, 5, "estimate"],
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
      [2028, 4, "repair", 8102, "8 × 4 = 32 đơn vị. Lấy 2 chục × 4 rồi cộng 3 chục được 11 chục."],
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
      [1968, 4, "estimate"], [2704, 6, "product"], [4365, 7, "estimate"],
      [5812, 4, "product"], [6450, 8, "estimate"], [9059, 6, "product"],
    ],
  },
];

const questionTypes = {
  estimate: {
    title: "Ước lượng tích",
    instruction: "Làm tròn thừa số lớn đến hàng trăm gần nhất rồi nhân.",
  },
  product: {
    title: "Tính tích chính xác",
    instruction: "Đặt tính hoặc tách theo hàng rồi chọn tích chính xác.",
  },
  repair: {
    title: "Sửa lỗi phép nhân",
    instruction: "Một bạn ghi kết quả bên dưới. Hãy chọn tích đúng.",
  },
};

function alternateProblem(type, index, version) {
  const factor = 1024 + (index * 977 + version * 209) % 8200;
  const multiplier = 3 + (index * 5) % 7;
  return [factor, multiplier, type, type === "repair" ? factor * multiplier - 10 : undefined];
}

function makeQuestion(problem, index) {
  const [factor, multiplier, type, mistaken, reason] = problem;
  const rounded = Math.round(factor / 100) * 100;
  const product = factor * multiplier;
  const estimate = rounded * multiplier;
  const answer = type === "estimate" ? estimate : product;
  const thousands = Math.floor(factor / 1000) * 1000;
  const below = Math.floor(factor / 100) * 100;
  const otherHundred = below === rounded ? below + 100 : below;
  const wrong = type === "estimate"
    ? [otherHundred * multiplier, product, thousands * multiplier, estimate + 200 * multiplier]
    : [mistaken, estimate, product - 100, product + 10];
  const options = [...new Set(wrong.filter(value => Number.isInteger(value) && value > 0 && value !== answer))].slice(0, 2);
  options.splice((index * 7 + 1) % 3, 0, answer);

  let explanation = `${formatNumber(factor)} × ${multiplier} = ${formatNumber(product)}.`;
  if (type === "estimate") {
    explanation = `${formatNumber(factor)} làm tròn thành ${formatNumber(rounded)}. ${formatNumber(rounded)} × ${multiplier} = ${formatNumber(estimate)}.`;
  } else if (reason) {
    explanation += " " + reason;
  } else {
    const high = Math.floor(factor / 100) * 100;
    const low = factor - high;
    explanation = `Tách ${formatNumber(factor)} = ${formatNumber(high)} + ${low}. Hai tích riêng là ${formatNumber(high * multiplier)} và ${formatNumber(low * multiplier)}. Cộng lại được ${formatNumber(product)}.`;
  }

  return {
    ...questionTypes[type],
    equation: `${formatNumber(factor)} × ${multiplier}`,
    mistaken: mistaken ? `Bạn viết ${formatNumber(mistaken)}.` : "",
    options,
    answer,
    explanation,
  };
}

function sectorQuestion(sector, round, version) {
  const offset = sector * QUESTIONS_PER_SECTOR + round;
  const original = lessonRoute[sector].problems[round];
  const problem = version ? alternateProblem(original[2], offset, version) : original;
  return makeQuestion(problem, offset);
}
