const cards = [
  { label: "A", factor: 1782, multiplier: 4, estimates: [7200, 21700, 6800], products: [6828, 7128, 71280] },
  { label: "B", factor: 3096, multiplier: 7, estimates: [21000, 7200, 21700], products: [21672, 7128, 21072] },
  { label: "C", factor: 2407, multiplier: 6, estimates: [14100, 14400, 12000], products: [14157, 14442, 14402] },
  { label: "D", factor: 4719, multiplier: 3, estimates: [14400, 15000, 14100], products: [14442, 14127, 14157] },
  { label: "E", factor: 5643, multiplier: 8, estimates: [44800, 35500, 45600], products: [45104, 35530, 45144] },
  { label: "F", factor: 7106, multiplier: 5, estimates: [36000, 35500, 44800], products: [35530, 45144, 35503] },
];

const demonstration = { label: "Mẫu", factor: 312, multiplier: 3, estimates: [960, 900, 1200], products: [903, 936, 9360] };
const number = new Intl.NumberFormat("en-GB");
const $ = (id) => document.getElementById(id);
const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const radar = $("radar");
const flightMap = $("flight-map");
const ship = $("ship");
const beam = $("laser");
const impact = $("target-impact");
const targets = [...document.querySelectorAll(".target")];
const presentationButton = $("fullscreen-button");
const motionButton = $("motion-button");
const mainAction = $("main-action");
const teacherButton = $("teacher-toggle");
const teacherTools = $("teacher-tools");
const awardButton = $("award-point");
const demoButton = $("demo-button");
const help = $("help-dialog");
const reset = $("reset-dialog");
const resetButton = $("reset-button");
const roadWaves = [...document.querySelectorAll(".roadmap li")];
const roadCards = [...document.querySelectorAll("[data-card]")];

let motion = true;
let feedbackAnimations = [];
let lesson = { index: 0, matched: 0, explanations: new Set() };
let demoProgress = null;

function newRound(step = "estimate") {
  return { step, phase: "think", slot: null, feedback: null };
}

let progress = newRound();

function getQuestion() {
  return demoProgress ? demonstration : cards[lesson.index];
}

function getAnswers(question) {
  const rounded = Math.round(question.factor / 100) * 100;
  const estimate = rounded * question.multiplier;
  const product = question.factor * question.multiplier;
  return { rounded, estimate, product };
}

function getScore() {
  return lesson.matched + lesson.explanations.size;
}

function renderFeedback(icon, title, message, tone = "") {
  $("control").classList.toggle("good", tone === "good");
  $("control").classList.toggle("warn", tone === "warn");
  $("feedback-icon").setAttribute("href", "#icon-" + icon);
  $("feedback-title").textContent = title;
  $("feedback-text").textContent = message;
}

function showProgress(done) {
  const waveIndex = Math.floor(lesson.index / 2);
  $("mission-status").textContent = done ? "Hoàn thành sáu thẻ"
    : demoProgress ? "Đang làm lượt mẫu" : `Lượt ${waveIndex + 1}/3 · Thẻ ${cards[lesson.index].label}`;
  $("matched").firstChild.nodeValue = lesson.matched;
  $("score").firstChild.nodeValue = getScore();

  roadWaves.forEach((wave, index) => {
    wave.dataset.done = String(lesson.matched >= (index + 1) * 2);
    if (!done && waveIndex === index && !demoProgress) {
      wave.setAttribute("aria-current", "step");
    } else {
      wave.removeAttribute("aria-current");
    }
  });
  roadCards.forEach((tag, index) => {
    const current = !done && !demoProgress && lesson.index === index;
    const passed = index < lesson.matched;
    tag.dataset.current = String(current);
    tag.dataset.passed = String(passed);
    tag.setAttribute("aria-label", `Thẻ ${tag.dataset.card}${passed ? ", đã ghép" : current ? ", đang chơi" : ""}`);
  });
}

function showTeacherTools(done) {
  const estimating = progress.step === "estimate";
  $("coach-title").textContent = done ? "Cho em nói lại cách dùng ước lượng để kiểm tra."
    : estimating ? "Hỏi em đã làm tròn số nào."
    : "Hỏi vì sao tích này có độ lớn hợp lý.";
  $("coach-question").textContent =
    estimating && !done ? "“Which factor did you round?”" : "“How do you know your answer is reasonable?”";
  const awarded = lesson.explanations.has(lesson.index);
  const available = !demoProgress && !done && progress.phase === "solved" && !awarded;
  awardButton.disabled = !available;
  $("teacher-status").textContent = demoProgress ? "Lượt mẫu dùng để tập cách chơi."
    : progress.phase === "exit" ? "Đáp án bài cá nhân gồm 8,000, 9,842 và 7,230."
    : done ? `Đã ghi ${lesson.explanations.size} điểm giải thích.`
    : awarded ? "Đã ghi điểm giải thích cho thẻ này."
    : available ? "Mời em nêu cách làm tròn hoặc kiểm tra độ lớn của tích."
    : "Có thể ghi điểm sau khi em ghép đúng cả hai kết quả.";
  demoButton.textContent = demoProgress ? "Quay về lượt chơi" : "Mở lượt làm mẫu";
}

function render() {
  const question = getQuestion();
  const { step, phase, slot } = progress;
  const aiming = phase === "aim";
  const done = phase === "finished" || phase === "exit";
  const estimating = step === "estimate";
  radar.dataset.ready = String(aiming);
  radar.dataset.complete = String(done);
  $("radar-status").textContent = done ? "Hoàn thành" : aiming ? "Đang chọn"
    : phase === "matched" || phase === "solved" ? "Đã ghép" : "Chờ tính";
  $("problem-kind").textContent = estimating ? "Estimate / Ước lượng" : "Exact product / Tích chính xác";
  $("problem-text").textContent = `${number.format(question.factor)} × ${question.multiplier}`;
  $("problem-instruction").textContent = estimating ? "Làm tròn thừa số lớn đến hàng trăm gần nhất."
    : "Tính tích chính xác, rồi chọn một máy bay.";
  $("mini-mission").textContent = demoProgress ? "Lượt mẫu" : `Thẻ ${question.label} / F`;
  const options = estimating ? question.estimates : question.products;
  targets.forEach((target, index) => {
    const value = number.format(options[index]);
    const mark = slot === index ? progress.feedback?.[3] : "";
    target.querySelector(".number").textContent = value;
    target.setAttribute("aria-disabled", String(!aiming));
    target.setAttribute("aria-label", `Mục tiêu ${index + 1}, ${value}${mark === "good" ? ", đúng" : mark === "warn" ? ", thử lại" : ""}`);
    target.dataset.mark = mark === "warn" ? "bad" : mark || "";
  });

  $("summary").hidden = !done;
  $("exit-ticket").hidden = phase !== "exit";
  if (done) {
    $("summary-score").textContent = `${getScore()} / ${cards.length * 2}`;
    $("summary-detail").textContent = `${lesson.matched} điểm ghép đúng · ${lesson.explanations.size} điểm giải thích`;
  }

  const actions = {
    think: "Đã tính xong",
    aim: "Tạm dừng",
    matched: "Tính tích chính xác",
    solved: demoProgress ? "Về lượt chơi" : lesson.index === cards.length - 1 ? "Xem kết quả" : "Thẻ tiếp theo",
    finished: "Bài cá nhân",
    exit: "Chơi lại",
  };
  mainAction.querySelector("span").textContent = actions[phase];
  resetButton.querySelector("span").textContent = demoProgress ? "Thoát lượt mẫu" : "Bắt đầu lại";
  if (progress.feedback) {
    renderFeedback(...progress.feedback);
  } else if (phase === "aim") {
    renderFeedback("radar", "Chọn máy bay", "Bấm vào đáp án hoặc chọn bằng phím 1–3.");
  } else {
    renderFeedback("eye", "Tính trước khi chọn", estimating
      ? "Viết phép ước lượng trên bảng con. Bấm khi em đã sẵn sàng."
      : "Đặt tính trên bảng con. Dùng ước lượng để kiểm độ lớn của tích.");
  }
  showProgress(done);
  showTeacherTools(done);
}

function beginDemo() {
  if (!demoProgress) {
    demoProgress = progress;
    progress = newRound();
    render();
    $("problem-text").focus();
  }
}

function endDemo() {
  if (demoProgress) {
    progress = demoProgress;
    demoProgress = null;
    render();
    if ($("summary").hidden) $("problem-text").focus();
    else $("summary-title").focus();
  }
}

function showBeam(target, correct) {
  if (!motion || prefersReducedMotion.matches || !beam.animate) return;
  feedbackAnimations.forEach(animation => animation.cancel());
  const start = ship.getBoundingClientRect();
  const end = target.querySelector(".target-airframe").getBoundingClientRect();
  const frame = radar.getBoundingClientRect();
  const originX = start.x + start.width / 2;
  const originY = start.y + start.height / 12;
  const dx = end.x + end.width / 2 - originX;
  const dy = end.y + end.height / 2 - originY;
  beam.style.left = `${originX - frame.x}px`;
  beam.style.top = `${originY - frame.y}px`;
  beam.style.width = `${Math.hypot(dx, dy)}px`;
  beam.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  beam.classList.toggle("warm", !correct);
  impact.style.left = `${originX + dx - frame.x}px`;
  impact.style.top = `${originY + dy - frame.y}px`;
  impact.classList.toggle("warm", !correct);
  feedbackAnimations = [
    beam.animate([
      { opacity: 0, clipPath: "inset(0 85% 0 0)" },
      { opacity: .9, clipPath: "inset(0 0 0 18%)", offset: .52 },
      { opacity: 0, clipPath: "inset(0 0 0 90%)" },
    ], { duration: 250, easing: "ease-out" }),
    impact.animate([
      { opacity: .8, transform: "translate(-50%,-50%) scale(.5)" },
      { opacity: 0, transform: "translate(-50%,-50%) scale(1.5)" },
    ], { duration: 350, delay: 110, easing: "ease-out" }),
  ];
}

function makeHint(question, numberChosen) {
  if (progress.step === "estimate") {
    const lower = Math.floor(question.factor / 100) * 100;
    return `${number.format(question.factor)} nằm giữa ${number.format(lower)} và ${number.format(lower + 100)}. Chọn mốc gần hơn rồi nhân với ${question.multiplier}.`;
  }
  if (question.label === "A" && numberChosen === 6828) {
    return "Ở hàng chục, 8 × 4 = 32 chục. Em đã viết 2 chục và nhớ 3 trăm sang cột tiếp theo chưa?";
  }
  if (numberChosen > getAnswers(question).product * 2) {
    return "So sánh đáp án với tích ước lượng. Kiểm tra xem đã đặt đúng từng chữ số theo cột chưa.";
  }
  return "Kiểm tra lần lượt từ cột đơn vị. Em đã cộng số nhớ vào cột bên trái chưa?";
}

function choose(index) {
  if (progress.phase === "think") {
    renderFeedback("eye", "Vùng bay đang dừng", "Bấm Đã tính xong khi em sẵn sàng chọn đáp án.");
    return;
  }
  if (progress.phase !== "aim") return;
  const question = getQuestion();
  const { rounded, estimate, product } = getAnswers(question);
  const isEstimate = progress.step === "estimate";
  const chosen = (isEstimate ? question.estimates : question.products)[index];
  const correct = chosen === (isEstimate ? estimate : product);
  showBeam(targets[index], correct);
  progress.slot = index;

  if (!correct) {
    progress.feedback = ["radar", "Thử lại nhé", makeHint(question, chosen), "warn"];
  } else if (isEstimate) {
    progress.phase = "matched";
    progress.feedback = ["shield", "Đã ghép đúng ước lượng",
      `${number.format(rounded)} × ${question.multiplier} = ${number.format(estimate)}. Giờ mình tính tích chính xác.`, "good"];
  } else {
    progress.phase = "solved";
    if (!demoProgress) lesson.matched += 1;
    progress.feedback = ["star", demoProgress ? "Đã ghép đúng lượt mẫu" : `Đã ghép thẻ ${question.label} · +1 điểm`,
      `Ước lượng ${number.format(estimate)}. Tích chính xác ${number.format(product)}. Em giải thích vì sao hai kết quả gần nhau nhé.`, "good"];
  }
  render();
  if (correct) mainAction.focus({ preventScroll: true });
}

mainAction.addEventListener("click", (event) => {
  switch (progress.phase) {
    case "think":
      progress.phase = "aim";
      progress.feedback = null;
      progress.slot = null;
      render();
      if (event.detail === 0) targets[0].focus({ preventScroll: true });
      break;
    case "aim":
      progress.phase = "think";
      progress.feedback = null;
      progress.slot = null;
      render();
      break;
    case "matched":
      progress = newRound("exact");
      render();
      $("problem-text").focus();
      break;
    case "solved":
      if (demoProgress) {
        endDemo();
      } else if (lesson.index === cards.length - 1) {
        progress.phase = "finished";
        progress.feedback = ["flag", "Kết thúc chuyến bay", "Mời em làm ba câu ngắn để tự kiểm tra.", "good"];
        render();
        $("summary-title").focus();
      } else {
        lesson.index += 1;
        progress = newRound();
        render();
        $("problem-text").focus();
      }
      break;
    case "finished":
      progress.phase = "exit";
      progress.feedback = ["eye", "Tự kiểm tra sau trò chơi", "Viết phép tính và giải thích bằng lời."];
      render();
      $("summary-title").focus();
      break;
    case "exit":
      openDialog(reset);
      break;
  }
});

targets.forEach((target, index) => target.addEventListener("click", () => choose(index)));
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || help.open || reset.open) return;
  if (!["1", "2", "3"].includes(event.key) || !["think", "aim"].includes(progress.phase)) return;
  event.preventDefault();
  choose(Number(event.key) - 1);
});

teacherButton.addEventListener("click", () => {
  teacherTools.hidden = !teacherTools.hidden;
  teacherButton.setAttribute("aria-expanded", String(!teacherTools.hidden));
  teacherButton.textContent = teacherTools.hidden ? "Mở công cụ giáo viên" : "Đóng công cụ giáo viên";
});
awardButton.addEventListener("click", () => {
  if (awardButton.disabled) return;
  lesson.explanations.add(lesson.index);
  progress.feedback = ["star", "Đã ghi thêm 1 điểm giải thích", "Mời em sẵn sàng cho thẻ tiếp theo.", "good"];
  render();
  mainAction.focus({ preventScroll: true });
});
demoButton.addEventListener("click", () => {
  if (demoProgress) endDemo();
  else beginDemo();
});

function openDialog(dialog) {
  dialog.returnValue = "";
  dialog.showModal();
}

$("help-button").addEventListener("click", () => openDialog(help));
help.addEventListener("close", () => {
  if (help.returnValue === "demo") beginDemo();
});
resetButton.addEventListener("click", () => {
  if (demoProgress) endDemo();
  else openDialog(reset);
});
reset.addEventListener("close", () => {
  if (reset.returnValue !== "restart") return;
  lesson = { index: 0, matched: 0, explanations: new Set() };
  demoProgress = null;
  progress = newRound();
  render();
  $("problem-text").focus();
});

function renderMotion() {
  const enabled = motion && !prefersReducedMotion.matches;
  radar.dataset.moving = String(enabled);
  motionButton.setAttribute("aria-pressed", String(enabled));
  motionButton.querySelector("span").textContent = enabled ? "Chuyển động bật" : "Chuyển động tắt";
  motionButton.title = prefersReducedMotion.matches ? "Thiết bị đang bật chế độ giảm chuyển động" : "";
  motionButton.setAttribute("aria-disabled", String(prefersReducedMotion.matches));
  if (!enabled) feedbackAnimations.forEach(animation => animation.cancel());
}

new ResizeObserver(([entry]) => {
  const tileHeight = entry.contentRect.width * 228 / 180;
  flightMap.style.setProperty("--flight-tile-size", `${tileHeight}px`);
}).observe(flightMap);

motionButton.addEventListener("click", () => {
  if (prefersReducedMotion.matches) return;
  motion = !motion;
  renderMotion();
});
prefersReducedMotion.addEventListener("change", renderMotion);

presentationButton.hidden = !document.fullscreenEnabled;
presentationButton.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    renderFeedback("eye", "Chưa mở được toàn màn hình", "Em có thể tiếp tục chơi trong cửa sổ này.");
  }
});
document.addEventListener("fullscreenchange", () => {
  presentationButton.querySelector("span").textContent = document.fullscreenElement ? "Thoát toàn màn hình" : "Toàn màn hình";
});

renderMotion();
render();
