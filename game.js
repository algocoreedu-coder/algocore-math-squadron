const $ = id => document.getElementById(id);
const flight = new Flight();
const field = $("field");
const view = new FlightView(field);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const keys = new Set();
const options = [...document.querySelectorAll("[data-option]")];
const streakDots = [...$("streak-track").children];
const quiz = $("quiz");
const help = $("help");
const pauseButton = $("pause-button");
const launch = $("start-button");
const fullscreen = $("fullscreen-button");
const directions = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s"]);
const fixedStep = 1 / 90;

let touch = null;
let autoFire = false;
let previousRuns = -1;
let questions = [];
let question = null;
let displayedStats = "";
let noteUntil = 0;
let notePriority = 0;
let lastFrame = 0;
let accumulated = 0;

function clearInput() {
  keys.clear();
  if (touch && field.hasPointerCapture(touch.id)) field.releasePointerCapture(touch.id);
  touch = null;
}

function hasKey(one, two) {
  return keys.has(one) || keys.has(two);
}

function input() {
  return {
    x: Number(hasKey("arrowright", "d")) - Number(hasKey("arrowleft", "a")),
    y: Number(hasKey("arrowdown", "s")) - Number(hasKey("arrowup", "w")),
    target: touch,
    fire: autoFire || Boolean(touch) || keys.has(" "),
  };
}

function focusField() {
  field.focus({ preventScroll: true });
}

function startRun() {
  clearInput();
  accumulated = 0;
  flight.reset();
  flight.start();
  questions = deckForRun(++previousRuns);
  question = null;
  noteUntil = 0;
  notePriority = 0;
  $("stage-note").hidden = true;
  refreshOverlay();
  focusField();
}

function refreshOverlay() {
  const phase = flight.phase;
  pauseButton.disabled = phase !== "flight" && phase !== "paused";
  pauseButton.setAttribute("aria-label", phase === "paused" ? "Tiếp tục" : "Tạm dừng");
  pauseButton.firstElementChild.textContent = phase === "paused" ? "▶" : "Ⅱ";
  const screens = {
    ready: ["Nhiệm vụ 01", "Bảo vệ quần đảo", "Hạ máy bay mang dấu ×2, nhặt vật phẩm rồi giải Toán để nâng cấp hỏa lực.", "Xuất kích"],
    paused: ["Đang tạm dừng", "Nghỉ một nhịp", "Tiếp tục khi em đã sẵn sàng.", "Bay tiếp"],
    briefing: [
      "Chạm trán cuối",
      flight.correct >= Flight.standardBossAt ? "Boss chuẩn xuất hiện" : "Boss khó xuất hiện",
      flight.correct >= Flight.standardBossAt
        ? `Em đã đúng ${flight.correct}/6 câu. Chuẩn bị né đạn và bắn trúng boss.`
        : `Em đã đúng ${flight.correct}/6 câu. Boss khó có nhiều máu hơn và bắn dày hơn.`,
      "Đánh boss",
    ],
    lost: ["Nhiệm vụ kết thúc", "Hết mạng", `Em đã hạ ${flight.kills} máy bay và trả lời đúng ${flight.correct}/6 câu.`, "Chơi lại"],
    won: ["Hoàn thành nhiệm vụ", "Đã hạ boss!", `Em còn ${flight.lives} mạng và đã trả lời đúng ${flight.correct}/6 câu.`, "Chơi lại"],
  };
  const screen = screens[phase];
  $("stage-overlay").hidden = !screen;
  if (!screen) return;
  $("mission-kicker").textContent = screen[0];
  $("mission-title").textContent = screen[1];
  $("mission-copy").textContent = screen[2];
  launch.firstChild.nodeValue = screen[3] + " ";
}

function refreshStats() {
  const { lives, lines, correct, streak, wave, boss } = flight;
  const snapshot = [lives, lines, correct, streak, wave, Boolean(boss)].join("|");
  if (snapshot !== displayedStats) {
    displayedStats = snapshot;
    $("lives-hearts").textContent = "♥ ".repeat(Math.min(lives, 4)).trim() || "♡ ♡ ♡";
    $("lives-number").textContent = lives + " mạng";
    $("lane-count").textContent = lines;
    $("round-label").textContent = boss ? "Boss" : `Đợt ${wave} / ${Flight.waves}`;
    $("correct-count").textContent = correct;
    $("streak-count").textContent = streak;
    $("compact-correct").textContent = `${correct}/6 đúng`;
    $("compact-streak").textContent = `Chuỗi ${streak}`;
    $("boss-progress").value = Math.min(correct, Flight.standardBossAt);
    $("boss-goal").textContent = correct >= Flight.standardBossAt
      ? "Đã đủ số câu đúng để gặp boss chuẩn."
      : "Đúng ít nhất 5 câu để gặp boss chuẩn.";
    const remaining = streak % Flight.lifeStreak;
    const rewardProgress = streak > 0 && remaining === 0 ? Flight.lifeStreak : remaining;
    streakDots.forEach((dot, index) => dot.classList.toggle("earned", index < rewardProgress));
  }
  $("boss-hud").hidden = !boss || flight.phase === "won";
  if (boss) {
    $("boss-name").textContent = boss.hard ? "Boss khó" : "Boss chuẩn";
    $("boss-value").textContent = `${boss.hp} / ${boss.maxHp}`;
    $("boss-health").max = boss.maxHp;
    $("boss-health").value = boss.hp;
  }
}

function note(message, time = 2600, priority = 0) {
  if (noteUntil > performance.now() && notePriority > priority) return;
  const box = $("stage-note");
  box.textContent = message;
  box.hidden = false;
  noteUntil = performance.now() + time;
  notePriority = priority;
}

function showQuestion(index) {
  clearInput();
  refreshOverlay();
  question = questions[index];
  $("quiz-count").textContent = `Câu ${index + 1} / ${questions.length}`;
  $("quiz-title").textContent = question.estimate ? "Ước lượng tích" : "Tính tích chính xác";
  $("equation").textContent = question.equation;
  $("quiz-instruction").textContent = question.estimate
    ? "Làm tròn thừa số lớn đến hàng trăm gần nhất rồi tính."
    : "Tính kết quả của phép nhân và chọn một đáp án.";
  options.forEach((button, index) => {
    button.lastElementChild.textContent = formatNumber(question.options[index]);
    button.disabled = false;
    delete button.dataset.result;
  });
  $("quiz-feedback").hidden = true;
  $("continue-button").hidden = true;
  quiz.showModal();
  $("quiz-title").focus();
}

function submitAnswer(index) {
  if (flight.phase !== "quiz") return;
  const correct = question.options[index] === question.answer;
  const life = flight.answer(correct);
  options.forEach((button, optionIndex) => {
    button.disabled = true;
    if (question.options[optionIndex] === question.answer) button.dataset.result = "right";
    else if (optionIndex === index) button.dataset.result = "wrong";
  });
  const feedback = $("quiz-feedback");
  feedback.dataset.correct = String(correct);
  $("quiz-result").textContent = correct
    ? (life ? "Hai luồng đạn và thêm 1 mạng!" : "Đúng! Đã có hai luồng đạn.")
    : "Chưa đúng. Vật phẩm này hết hiệu lực.";
  $("quiz-explanation").textContent = question.explanation;
  feedback.hidden = false;
  $("continue-button").hidden = false;
  $("continue-button").focus();
  refreshStats();
}

function handleEvents() {
  for (const event of flight.events.splice(0)) {
    switch (event.type) {
      case "drop":
        note("Vật phẩm ×2 đang rơi");
        break;
      case "quiz":
        showQuestion(event.index);
        break;
      case "hit":
        note(`Mất một mạng · còn ${flight.lives} mạng · 1 luồng`, 2600, 1);
        break;
      case "wave":
        note(`Đợt ${flight.wave} / ${Flight.waves}`, 1600, 1);
        break;
      case "boss":
      case "won":
      case "lost":
        clearInput();
        $("stage-note").hidden = true;
        noteUntil = 0;
        notePriority = 0;
        refreshOverlay();
        launch.focus({ preventScroll: true });
        break;
    }
  }
}

function frame(now) {
  const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
  accumulated += delta;
  lastFrame = now;
  const controls = input();
  while (accumulated >= fixedStep) {
    flight.update(fixedStep, controls);
    accumulated -= fixedStep;
  }
  handleEvents();
  if ((flight.phase === "won" || flight.phase === "lost") && flight.effects.length > 0) {
    flight.advanceEffects(delta);
  }
  refreshStats();
  if (noteUntil && now >= noteUntil) {
    $("stage-note").hidden = true;
    noteUntil = 0;
    notePriority = 0;
  }
  view.paint(flight, reduceMotion.matches);
  requestAnimationFrame(frame);
}

function togglePause() {
  if (flight.phase === "flight") {
    clearInput();
    flight.pause();
    refreshOverlay();
    launch.focus({ preventScroll: true });
  } else if (flight.phase === "paused") {
    flight.resume();
    refreshOverlay();
    focusField();
  }
}

launch.addEventListener("click", () => {
  if (flight.phase === "paused") {
    togglePause();
  } else if (flight.phase === "briefing") {
    flight.beginBoss();
    refreshOverlay();
    focusField();
  } else {
    startRun();
  }
});

pauseButton.addEventListener("click", togglePause);
$("auto-fire").addEventListener("click", event => {
  autoFire = !autoFire;
  event.currentTarget.setAttribute("aria-pressed", String(autoFire));
  if (flight.phase === "flight") focusField();
});

$("help-button").addEventListener("click", () => {
  if (flight.phase === "flight") {
    clearInput();
    flight.pause();
    refreshOverlay();
  }
  help.showModal();
});

options.forEach((button, index) => button.addEventListener("click", () => submitAnswer(index)));
quiz.addEventListener("cancel", event => event.preventDefault());
$("continue-button").addEventListener("click", () => {
  quiz.close();
  flight.resume();
  refreshOverlay();
  focusField();
});

document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || help.open) return;
  const key = event.key.toLowerCase();
  if (quiz.open) {
    if (!event.repeat && /^[1-3]$/.test(key)) submitAnswer(Number(key) - 1);
    return;
  }
  if ((key === "p" || key === "escape") && !event.repeat) {
    if (flight.phase === "flight" || flight.phase === "paused") event.preventDefault();
    togglePause();
    return;
  }
  if (flight.phase !== "flight" || (!directions.has(key) && key !== " ")) return;
  if (event.target instanceof HTMLElement && event.target.closest("button, a")) return;
  event.preventDefault();
  keys.add(key);
});
document.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));

function pointOnField(event) {
  const bounds = field.getBoundingClientRect();
  return {
    id: event.pointerId,
    x: (event.clientX - bounds.left) / bounds.width * Flight.width,
    y: (event.clientY - bounds.top) / bounds.height * Flight.height - (event.pointerType === "touch" ? 33 : 0),
  };
}

field.addEventListener("pointerdown", event => {
  if (flight.phase !== "flight" || touch || event.button !== 0) return;
  event.preventDefault();
  touch = pointOnField(event);
  field.setPointerCapture(event.pointerId);
  focusField();
});
field.addEventListener("pointermove", event => {
  if (touch?.id === event.pointerId) touch = pointOnField(event);
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  field.addEventListener(type, event => {
    if (touch?.id === event.pointerId) touch = null;
  });
}

function pauseWhenLeaving() {
  if (flight.phase !== "flight") return;
  clearInput();
  flight.pause();
  refreshOverlay();
}

window.addEventListener("blur", pauseWhenLeaving);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseWhenLeaving();
});

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    note("Thiết bị không mở được toàn màn hình.");
  }
  if (flight.phase === "flight") focusField();
});
document.addEventListener("fullscreenchange", () => {
  fullscreen.textContent = document.fullscreenElement ? "Thoát toàn màn hình" : "Toàn màn hình";
});

refreshStats();
refreshOverlay();
requestAnimationFrame(frame);
