const cards = [
  [1782, 4, [6_800, 7_200, 7_128], [7_128, 6_828, 71_280]],
  [3096, 7, [21_700, 21_000, 21_672], [21_607, 21_072, 21_672]],
  [2407, 6, [14_442, 14_100, 14_400], [14_042, 14_442, 14_402]],
  [4719, 3, [14_157, 14_100, 15_000], [14_027, 14_157, 14_547]],
  [5643, 8, [45_144, 44_800, 45_600], [45_144, 45_104, 45_414]],
  [7106, 5, [35_500, 35_530, 36_000], [35_503, 35_300, 35_530]],
];

const formatNumber = new Intl.NumberFormat("en-GB").format;

function deckForRun(previousRuns) {
  return cards.map(([factor, multiplier, estimates, products], index) => {
    const estimate = (index + previousRuns) % 2 === 0;
    const rounded = Math.round(factor / 100) * 100;
    const answer = (estimate ? rounded : factor) * multiplier;
    return {
      estimate,
      equation: `${formatNumber(factor)} × ${multiplier}`,
      options: estimate ? estimates : products,
      answer,
      explanation: estimate
        ? `${formatNumber(factor)} làm tròn thành ${formatNumber(rounded)}. ${formatNumber(rounded)} × ${multiplier} = ${formatNumber(answer)}.`
        : `${formatNumber(factor)} × ${multiplier} = ${formatNumber(answer)}.`,
    };
  });
}
