const $ = id => document.getElementById(id);
const flight = new Flight();
const field = $("field");
const view = new FlightView(field);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const keys = new Set();
const options = [...document.querySelectorAll("[data-option]")];
const streakDots = [...$("streak-track").children];
const routeSteps = [...$("route-list").children];
const quiz = $("quiz");
const help = $("help");
const pauseButton = $("pause-button");
const launch = $("start-button");
const fullscreen = $("fullscreen-button");
const directions = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s"]);
const fixedStep = 1 / 90;
const totalQuestions = lessonRoute.length * QUESTIONS_PER_SECTOR;

let touch = null;
let autoFire = false;
let question = null;
let displayedStats = "";
let displayedBoss = "";
let startedAt = null;
let finishedAt = null;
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
  startedAt = performance.now();
  finishedAt = null;
  question = null;
  noteUntil = 0;
  notePriority = 0;
  $("stage-note").hidden = true;
  refreshOverlay();
  refreshStats();
  updateClock(performance.now());
  focusField();
}

function startFlying() {
  question = null;
  refreshOverlay();
  refreshStats();
  focusField();
}

function refreshOverlay() {
  const phase = flight.phase;
  pauseButton.disabled = phase !== "flight" && phase !== "paused";
  pauseButton.setAttribute("aria-label", phase === "paused" ? "Tiếp tục" : "Tạm dừng");
  pauseButton.firstElementChild.textContent = phase === "paused" ? "▶" : "Ⅱ";
  $("restart-button").hidden = phase !== "lost";
  const recap = $("sector-results");
  recap.hidden = phase !== "won";
  if (phase === "won") {
    recap.replaceChildren(...lessonRoute.map((sector, index) => {
      const item = document.createElement("li");
      const score = document.createElement("strong");
      score.textContent = `${flight.history[index]}/${QUESTIONS_PER_SECTOR}`;
      item.append(sector.recap, score);
      return item;
    }));
  }
  const progress = `Chặng ${flight.sectorIndex + 1} / ${lessonRoute.length}`;
  const cleared = flight.history.length;
  const next = lessonRoute[flight.sectorIndex + 1];
  const result = `Đúng ${flight.correct}/${totalQuestions} câu · hạ ${cleared}/${lessonRoute.length} boss.`;
  const screens = {
    ready: ["Phiên ôn · Khoảng 30 phút", "Bảo vệ quần đảo", "Bay qua bốn chặng, giải 24 câu Toán và đấu bốn boss.", "Bắt đầu chặng 1"],
    paused: ["Đang tạm dừng", "Nghỉ một nhịp", "Tiếp tục khi em đã sẵn sàng.", "Bay tiếp"],
    briefing: [
      progress + (flight.hardBoss ? " · Boss khó" : " · Boss chuẩn"),
      flight.sector.boss,
      `Đúng ${flight.sectorCorrect}/${QUESTIONS_PER_SECTOR} câu trong chặng. ` +
        (flight.hardBoss ? "Boss khó có nhiều máu và bắn dày hơn." : "Em đã đủ điểm để gặp boss chuẩn."),
      "Đánh boss",
    ],
    "sector-clear": [
      `Đã hạ ${flight.sector.boss}`,
      "Qua chặng " + (flight.sectorIndex + 1),
      `Đúng ${flight.sectorCorrect}/${QUESTIONS_PER_SECTOR} câu. Tiếp theo là ${next?.name ?? ""}.`,
      "Sang chặng " + (flight.sectorIndex + 2),
      flight.sector.coach,
    ],
    lost: [
      progress + " · Lượt chơi kết thúc",
      "Hết mạng",
      result,
      flight.boss ? "Đấu lại boss" : "Chơi lại chặng",
    ],
    won: ["Hoàn thành bốn chặng", "Đã hạ boss cuối!", result, "Chơi từ đầu", flight.sector.coach],
  };
  const screen = screens[phase];
  $("stage-overlay").hidden = !screen;
  if (!screen) return;
  $("mission-kicker").textContent = screen[0];
  $("mission-title").textContent = screen[1];
  $("mission-copy").textContent = screen[2];
  launch.firstChild.nodeValue = screen[3] + " ";
  const coach = $("coach-prompt");
  coach.hidden = !screen[4];
  coach.textContent = screen[4] || "";
}

function refreshStats() {
  const { lives, lines, correct, sectorCorrect, streak, wave, sectorIndex, boss, history } = flight;
  const snapshot = [lives, lines, correct, sectorCorrect, streak, wave, sectorIndex, Boolean(boss), history.length].join("|");
  if (snapshot !== displayedStats) {
    displayedStats = snapshot;
    $("lives-hearts").textContent = "♥ ".repeat(Math.min(lives, 4)).trim() || "♡ ♡ ♡";
    $("lives-number").textContent = lives + " mạng";
    $("lane-count").textContent = lines;
    $("round-label").textContent = `${sectorIndex + 1}/${lessonRoute.length} · ${boss ? "Boss" : `Đợt ${wave}/${Flight.waveCount}`}`;
    $("sector-kicker").textContent = `Chặng ${sectorIndex + 1} / ${lessonRoute.length}`;
    $("sector-name").textContent = flight.sector.name;
    $("sector-skill").textContent = flight.sector.skill;
    $("correct-count").textContent = sectorCorrect;
    $("streak-count").textContent = streak;
    $("compact-correct").textContent = `${sectorCorrect}/${QUESTIONS_PER_SECTOR} đúng`;
    $("compact-streak").textContent = `Chuỗi ${streak}`;
    $("boss-progress").value = Math.min(sectorCorrect, BOSS_QUALIFY_AT);
    $("boss-goal").textContent = !flight.hardBoss
      ? "Đã đủ số câu đúng để gặp boss chuẩn."
      : `Đúng ${BOSS_QUALIFY_AT}/${QUESTIONS_PER_SECTOR} câu trong chặng để gặp boss chuẩn.`;
    $("campaign-score").textContent = `${correct}/${totalQuestions} câu đúng · ${history.length}/${lessonRoute.length} boss`;
    routeSteps.forEach((step, index) => {
      step.dataset.cleared = String(index < history.length);
      if (index === sectorIndex) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    const remaining = streak % Flight.lifeStreak;
    const rewardProgress = streak > 0 && remaining === 0 ? Flight.lifeStreak : remaining;
    streakDots.forEach((dot, index) => dot.classList.toggle("earned", index < rewardProgress));
  }
  $("boss-hud").hidden = !boss || boss.hp <= 0;
  const bossStats = boss ? `${sectorIndex}:${boss.hp}:${boss.maxHp}` : "";
  if (boss && bossStats !== displayedBoss) {
    $("boss-name").textContent = `${flight.sector.boss} · ${boss.hard ? "Khó" : "Chuẩn"}`;
    $("boss-value").textContent = `${boss.hp} / ${boss.maxHp}`;
    $("boss-health").max = boss.maxHp;
    $("boss-health").value = boss.hp;
  }
  displayedBoss = bossStats;
}

function updateClock(now) {
  const seconds = startedAt === null ? 0 : Math.max(0, Math.floor(((finishedAt ?? now) - startedAt) / 1000));
  const label = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  if ($("session-clock").textContent !== label) $("session-clock").textContent = label;
}

function note(message, time = 2600, priority = 0) {
  if (noteUntil > performance.now() && notePriority > priority) return;
  const box = $("stage-note");
  box.textContent = message;
  box.hidden = false;
  noteUntil = performance.now() + time;
  notePriority = priority;
}

function showQuestion() {
  clearInput();
  refreshOverlay();
  const round = flight.sectorAnswers;
  question = sectorQuestion(flight.sectorIndex, round, flight.questionVersion);
  $("quiz-source").textContent = flight.pending === "station" ? "Trạm ôn trước boss" : "Vật phẩm nâng cấp";
  $("quiz-count").textContent = `Câu ${round + 1} / ${QUESTIONS_PER_SECTOR}`;
  $("quiz-title").textContent = question.title;
  $("equation").textContent = question.equation;
  $("quiz-instruction").textContent = question.instruction;
  $("reported-answer").textContent = question.mistaken;
  $("reported-answer").hidden = !question.mistaken;
  options.forEach((button, index) => {
    button.lastElementChild.textContent = formatNumber(question.options[index]);
    button.disabled = false;
    delete button.dataset.result;
  });
  $("quiz-feedback").hidden = true;
  $("continue-button").hidden = true;
  $("continue-button").firstChild.nodeValue = flight.pending === "station" ? "Tiếp tục " : "Bay tiếp ";
  if (!quiz.open) quiz.showModal();
  $("quiz-title").focus();
}

function submitAnswer(index) {
  if (flight.phase !== "quiz") return;
  const correct = question.options[index] === question.answer;
  const reward = flight.answer(correct);
  options.forEach((button, optionIndex) => {
    button.disabled = true;
    if (question.options[optionIndex] === question.answer) button.dataset.result = "right";
    else if (optionIndex === index) button.dataset.result = "wrong";
  });
  const feedback = $("quiz-feedback");
  feedback.dataset.correct = String(correct);
  const bonus = [];
  if (reward.newLine) bonus.push(`Đã có ${flight.lines} luồng đạn.`);
  if (reward.life) bonus.push("Thêm 1 mạng!");
  $("quiz-result").textContent = correct
    ? ["Chính xác!", ...bonus].join(" ")
    : "Chưa đúng. Em xem lại cách tính bên dưới.";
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
        note("Vật phẩm nâng cấp đang rơi");
        break;
      case "quiz":
        showQuestion();
        break;
      case "hit":
        note(`Mất một mạng · còn ${flight.lives} mạng · 1 luồng`, 2600, 1);
        break;
      case "wave":
        note(`Đợt ${flight.wave} / ${Flight.waveCount}`, 1600, 1);
        break;
      case "sector":
        note(flight.sector.name, 1500, 1);
        break;
      case "briefing":
      case "sector-clear":
      case "won":
      case "lost":
        if (event.type === "won") finishedAt = performance.now();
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
  if (["won", "lost", "sector-clear"].includes(flight.phase) && flight.effects.length > 0) {
    flight.advanceEffects(delta);
  }
  refreshStats();
  updateClock(now);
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
    startFlying();
  } else if (flight.phase === "sector-clear") {
    flight.nextSector();
    startFlying();
  } else if (flight.phase === "lost") {
    flight.retry();
    startFlying();
  } else {
    startRun();
  }
});
$("restart-button").addEventListener("click", startRun);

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
  flight.continueAfterAnswer();
  if (flight.phase === "flight") startFlying();
  else handleEvents();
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
