const $ = id => document.getElementById(id);
const flight = new Flight();
const field = $("field");
const view = new FlightView(field);
const audio = new GameAudio();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const keys = new Set();
const options = [...document.querySelectorAll("[data-option]")];
const streakDots = [...$("streak-track").children];
const routeSteps = [...$("route-list").children];
const quiz = $("quiz");
const report = $("report");
const help = $("help");
const pauseButton = $("pause-button");
const launch = $("start-button");
const fullscreen = $("fullscreen-button");
const directions = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s"]);
const fixedStep = 1 / 90;
const typedInputs = ["numeric-answer", "quotient-answer", "remainder-answer", "whole-answer", "numerator-answer", "denominator-answer"];
$("lesson-select").value = String(selectedLesson());

let study = null;
let studyStage = "";
let current = null;
let postReview = false;
let saved = loadSession(selectedLesson());
let touch = null;
let autoFire = true;
let lastFrame = 0;
let accumulated = 0;
let noteUntil = 0;
let notePriority = 0;
let displayedStats = "";
let displayedBoss = "";
let lastShot = 0;
let lastSaved = 0;
let lastClock = -1;
let dirty = true;
let storageAvailable = true;
let sessionWriter = null;

function clearInput() {
  keys.clear();
  if (touch && field.hasPointerCapture(touch.id)) field.releasePointerCapture(touch.id);
  touch = null;
}

function input() {
  return {
    x: Number(keys.has("arrowright") || keys.has("d")) - Number(keys.has("arrowleft") || keys.has("a")),
    y: Number(keys.has("arrowdown") || keys.has("s")) - Number(keys.has("arrowup") || keys.has("w")),
    target: touch,
    fire: autoFire || Boolean(touch) || keys.has(" "),
  };
}

function focusField() {
  field.focus({ preventScroll: true });
}

function labelButton(button, label) {
  if (button.firstChild?.nodeType === Node.TEXT_NODE) button.firstChild.nodeValue = label + " ";
  else button.textContent = label;
}

function readSettings() {
  return {
    difficulty: $("difficulty-select").value,
    mode: $("mode-select").value,
    stage: $("math-stage-select").value,
    lesson: lessonNumber($("lesson-select").value),
    seed: crypto.getRandomValues(new Uint32Array(1))[0],
  };
}

function selectedSetup() {
  return {
    difficulty: $("difficulty-select").value,
    mode: $("mode-select").value,
    lesson: lessonNumber($("lesson-select").value),
  };
}

function setAutoFire(value) {
  autoFire = value;
  $("auto-fire").setAttribute("aria-pressed", String(value));
}

function saveRun(claim = false) {
  if (!study) return;
  // Save after answers and transitions. Ordinary flight saves omit the transient event queue.
  const snapshot = {
    writer: sessionWriter,
    study: study.export(),
    flight: { ...flight, events: [] },
    studyStage,
    current,
    postReview,
    autoFire,
  };
  const couldSave = storageAvailable;
  storageAvailable = saveSession(snapshot, claim === true);
  if (couldSave && !storageAvailable) note("Phiên không thể tự lưu. Em vẫn có thể tải báo cáo khi kết thúc.", 4800, 2);
  lastSaved = performance.now();
}

function startRun() {
  const settings = readSettings();
  saved = loadSession(settings.lesson);
  if (saved && saved.studyStage !== "complete" && !window.confirm("Bắt đầu phiên mới và thay phiên cũ trên thiết bị này?")) {
    refreshOverlay();
    return;
  }
  clearInput();
  accumulated = 0;
  lastFrame = 0;
  study = new StudySession(settings);
  rememberLesson(settings.lesson);
  studyStage = "";
  current = null;
  postReview = false;
  flight.reset();
  flight.configure(study.settings);
  flight.start();
  saved = null;
  sessionWriter = crypto.getRandomValues(new Uint32Array(2)).join("-");
  lastShot = 0;
  lastClock = -1;
  setAutoFire(true);
  noteUntil = 0;
  notePriority = 0;
  $("stage-note").hidden = true;
  refresh();
  saveRun(true);
  focusField();
}

function resumeRun() {
  saved = loadSession($("lesson-select").value);
  if (!saved) return;
  const snapshot = saved;
  try {
    study = new StudySession(snapshot.study.settings, snapshot.study);
    sessionWriter = crypto.getRandomValues(new Uint32Array(2)).join("-");
    flight.reset();
    flight.configure(study.settings);
    Object.assign(flight, snapshot.flight);
    flight.lesson = study.settings.lesson;
    flight.events = [];
    studyStage = snapshot.studyStage || "";
    current = snapshot.current || null;
    postReview = Boolean(snapshot.postReview);
    if (!studyStage && flight.phase === "flight") flight.pause();
    setAutoFire(snapshot.autoFire !== false);
    $("difficulty-select").value = study.settings.difficulty;
    $("mode-select").value = study.settings.mode;
    $("math-stage-select").value = study.settings.stage;
    $("lesson-select").value = String(study.settings.lesson);
    rememberLesson(study.settings.lesson);
    lastShot = flight.shotSequence || 0;
    lastClock = -1;
    lastFrame = 0;
    saved = null;
    if (current) renderQuestion(true);
    else if (studyStage === "complete") openReport();
    else if (flight.phase === "quiz" && !studyStage) showCampaignQuestion();
    refresh();
    saveRun(true);
  } catch {
    if (quiz.open) quiz.close();
    if (report.open) report.close();
    saved = null;
    study = null;
    studyStage = "";
    current = null;
    flight.reset();
    flight.configure(selectedSetup());
    refresh();
    note("Không đọc được phiên đã lưu. Em có thể bắt đầu phiên mới.", 5000, 2);
  }
}

function returnToSetup() {
  clearInput();
  if (study) {
    if (!studyStage && flight.phase === "flight") flight.pause();
    saveRun();
    if (!storageAvailable && !window.confirm("Không lưu được phiên này. Em vẫn muốn về màn chọn buổi?")) {
      lastFrame = 0;
      refresh();
      return;
    }
    $("lesson-select").value = String(study.settings.lesson);
    saved = loadSession(study.settings.lesson);
  }
  if (quiz.open) quiz.close();
  if (report.open) report.close();
  study = null;
  current = null;
  studyStage = "";
  postReview = false;
  sessionWriter = null;
  flight.reset();
  flight.configure(selectedSetup());
  lastClock = -1;
  displayedStats = "";
  refresh();
  launch.focus({ preventScroll: true });
}

function refresh() {
  dirty = true;
  refreshOverlay();
  refreshStats();
  updateClock();
}

function summaryText() {
  return `${study.campaignRecords.length}/${study.campaignTotal} câu đã làm · ${flight.history.length}/4 boss`;
}

function refreshOverlay() {
  const phase = flight.phase;
  const flying = !studyStage && phase === "flight";
  const paused = !studyStage && phase === "paused";
  const training = Boolean(flight.training);
  pauseButton.disabled = !flying && !paused;
  pauseButton.setAttribute("aria-label", paused ? "Tiếp tục" : "Tạm dừng");
  pauseButton.firstElementChild.textContent = paused ? "▶" : "Ⅱ";
  $("finish-button").hidden = !study;
  $("quiz-finish").hidden = !study;
  $("quiz-switch").hidden = !study || !current;
  $("skip-training").hidden = !flying || !training;
  $("study-active").hidden = !flying || training || Boolean(flight.boss) || flight.sectorAnswers >= flight.questionCount;
  $("assist-active").hidden = !flying || !flight.boss || Boolean(flight.boss?.assisted);
  $("setup-options").hidden = Boolean(study);
  $("resume-button").hidden = Boolean(study) || !saved;
  $("restart-button").hidden = true;
  $("study-button").hidden = true;
  $("assist-button").hidden = true;
  $("begin-exit").hidden = true;
  $("bonus-button").hidden = true;
  $("sector-results").hidden = true;

  const lesson = unitLesson(flight.lesson);
  const progress = `Chặng ${flight.sectorIndex + 1} / ${flight.route.length}`;
  const count = flight.questionCount;
  const next = flight.route[flight.sectorIndex + 1];
  let screen;
  if (studyStage === "complete") {
    screen = ["Phiên ôn kết thúc", "Kết quả của em", summaryText(), "Xem báo cáo"];
    $("restart-button").hidden = false;
    labelButton($("restart-button"), "Phiên mới");
  } else if (studyStage === "wrapup") {
    const action = nextReview();
    screen = [
      "Tổng kết với giáo viên",
      flight.history.length === 4 ? "Đã hạ bốn boss!" : "Tạm dừng chiến đấu",
      summaryText() + ". Ôn lại cách tính trước khi làm ba câu cá nhân.",
      action.label,
      "Em hãy nói một bước tính mà mình sẽ nhớ ở bài sau.",
    ];
    $("begin-exit").hidden = action.kind === "exit";
    $("bonus-button").hidden = !study.nextBonus() || action.kind !== "exit" || study.elapsed >= REVIEW_SECONDS;
    labelButton($("bonus-button"), `Ôn thêm ${study.bonus.flat().length - study.bonusRecords.length} câu`);
    $("restart-button").hidden = false;
    labelButton($("restart-button"), "Lưu & đổi buổi");
  } else if (!studyStage) {
    const counts = `${flight.sectorCorrect}/${count} câu đúng`;
    const screens = {
      ready: [`Buổi ${flight.lesson} · ${lesson.gameTitle}`, "Bảo vệ quần đảo",
        $("mode-select").value === "classroom"
          ? "Bốn chặng bay, 18 câu ôn và ba câu tự làm trong 30 phút."
          : "Bốn chặng bay, đủ 24 câu ôn và ba câu tự làm.", saved ? "Bắt đầu phiên mới" : "Bắt đầu tập lái"],
      paused: ["Đang tạm dừng", "Nghỉ một nhịp", "Đồng hồ dừng. Tiếp tục khi em đã sẵn sàng.", "Bay tiếp"],
      briefing: [
        progress + (flight.hardBoss ? " · Boss nâng cao" : " · Boss chuẩn"),
        flight.sector.boss,
        counts + ". " + (flight.hardBoss
          ? "Boss mạnh hơn một chút. Quan sát vùng cảnh báo trước khi bắn."
          : "Em đã đủ số câu đúng để gặp boss chuẩn. Hãy tìm lối né đạn."),
        "Đánh boss",
        study?.classroom ? `Mốc lớp học: kết thúc chặng trước phút ${[7, 13, 19, 24][flight.sectorIndex]}.` : "",
      ],
      "sector-clear": [
        `Đã hạ ${flight.sector.boss}`, "Qua chặng " + (flight.sectorIndex + 1),
        counts + `. Tiếp theo là ${next?.name || "tổng ôn"}.`,
        "Sang chặng " + (flight.sectorIndex + 2), flight.sector.coach,
      ],
      lost: [
        progress + " · Hết mạng", "Thử lại nhé",
        counts + ". Các câu Toán em đã làm vẫn được lưu.",
        flight.boss ? "Đấu lại boss" : "Bay lại chặng",
      ],
    };
    screen = screens[phase];
    if (study && ["paused", "lost", "briefing", "sector-clear"].includes(phase)) {
      $("restart-button").hidden = false;
      labelButton($("restart-button"), "Lưu & đổi buổi");
    }
    if (study && (paused || phase === "lost") && !training) {
      if (!flight.boss) {
        $("study-button").hidden = false;
        labelButton($("study-button"), flight.sectorAnswers < count ? "Tới trạm ôn" : "Đến boss");
      }
      if (flight.boss && !flight.boss.assisted) {
        $("assist-button").hidden = false;
        labelButton($("assist-button"), "Hỗ trợ boss");
      }
    }
    if (study && !training && ["paused", "lost", "briefing", "sector-clear"].includes(phase)) {
      $("begin-exit").hidden = false;
      labelButton($("begin-exit"), "Chốt phần bay");
    }
  }
  $("stage-overlay").hidden = !screen;
  if (!screen) return;
  $("mission-kicker").textContent = screen[0];
  $("mission-title").textContent = screen[1];
  $("mission-copy").textContent = screen[2];
  $("mission-copy").hidden = !screen[2];
  labelButton(launch, screen[3]);
  $("coach-prompt").hidden = !screen[4];
  $("coach-prompt").textContent = screen[4] || "";
  if (studyStage === "wrapup") labelButton($("begin-exit"), "Bài cá nhân");
  if (saved) labelButton($("resume-button"), saved.studyStage === "complete" ? "Xem kết quả đã lưu" : "Tiếp tục buổi đã lưu");
}

function refreshStats() {
  const { lives, lines, sectorCorrect, streak, wave, sectorIndex, boss, history } = flight;
  const count = flight.questionCount;
  const correct = study ? study.campaignRecords.filter(record => record.correct).length : 0;
  const total = study ? study.campaignTotal : flight.totalQuestions;
  const answered = study ? study.campaignRecords.length : 0;
  const snapshot = [flight.lesson, lives, lines, sectorCorrect, streak, wave, sectorIndex,
    Boolean(boss), history.length, flight.training, count, correct, total, answered, flight.qualifyAt].join("|");
  if (snapshot !== displayedStats) {
    displayedStats = snapshot;
    $("lives-hearts").textContent = "♥ ".repeat(Math.min(lives, 5)).trim() || "♡ ♡ ♡";
    $("lives-number").textContent = lives + " mạng";
    $("lane-count").textContent = lines;
    $("round-label").textContent = flight.training ? "Tập lái" : `${sectorIndex + 1}/4 · ${boss ? "Boss" : `Đợt ${wave}/${Flight.waveCount}`}`;
    $("sector-kicker").textContent = `Chặng ${sectorIndex + 1} / 4`;
    $("sector-name").textContent = flight.sector.name;
    $("sector-skill").textContent = flight.sector.skill;
    $("correct-count").textContent = sectorCorrect;
    $("sector-total").textContent = count;
    $("streak-count").textContent = streak;
    $("compact-correct").textContent = `${sectorCorrect}/${count} đúng`;
    $("compact-streak").textContent = `Chuỗi ${streak}`;
    $("boss-progress").max = flight.qualifyAt;
    $("boss-progress").value = Math.min(sectorCorrect, flight.qualifyAt);
    $("boss-goal").textContent = flight.hardBoss
      ? `Đúng ${flight.qualifyAt}/${count} câu để gặp boss chuẩn.`
      : "Đã đủ số câu đúng để gặp boss chuẩn.";
    $("campaign-score").textContent = `${correct}/${total} đúng · ${answered} đã làm · ${history.length}/4 boss`;
    for (const [index, step] of routeSteps.entries()) {
      step.dataset.cleared = String(index < history.length);
      step.querySelector(".route-name").textContent = flight.route[index].name;
      if (index === sectorIndex) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    }
    const rewardProgress = streak > 0 && streak % Flight.lifeStreak === 0 ? Flight.lifeStreak : streak % Flight.lifeStreak;
    streakDots.forEach((dot, index) => dot.classList.toggle("earned", index < rewardProgress));
  }
  $("boss-hud").hidden = !boss || boss.hp <= 0 || Boolean(studyStage);
  const bossStats = boss ? `${sectorIndex}:${boss.hp}:${boss.maxHp}:${boss.assisted}` : "";
  if (boss && bossStats !== displayedBoss) {
    $("boss-name").textContent = `${flight.sector.boss} · ${boss.assisted ? "Hỗ trợ" : boss.hard ? "Nâng cao" : "Chuẩn"}`;
    $("boss-value").textContent = `${boss.hp} / ${boss.maxHp}`;
    $("boss-health").max = boss.maxHp;
    $("boss-health").value = boss.hp;
  }
  displayedBoss = bossStats;
}

function updateClock() {
  const mode = study?.settings.mode || $("mode-select").value;
  const selectedStage = study?.settings.stage || $("math-stage-select").value;
  const lessonId = study?.settings.lesson || lessonNumber($("lesson-select").value);
  const lesson = unitLesson(lessonId);
  const unit = lessonId === 6 ? "10" : lesson.unit;
  const courseLabel = selectedStage === "stage5" ? `Stage 5 · Hỗ trợ / Unit ${unit}` : `Stage 6 / Unit ${unit}`;
  if ($("stage-heading").textContent !== courseLabel) $("stage-heading").textContent = courseLabel;
  const lessonLabel = lessonSummary(lessonId);
  if ($("lesson-heading").textContent !== lessonLabel) $("lesson-heading").textContent = lessonLabel;
  $("practice-link").hidden = lessonId !== 1;
  const modeLabel = mode === "classroom" ? "4 chặng bay · Lớp 1:1" : "4 chặng bay · 24 câu";
  if ($("campaign-length").textContent !== modeLabel) $("campaign-length").textContent = modeLabel;
  const elapsed = study?.elapsed || 0;
  const remaining = mode === "classroom" ? CLASS_SECONDS - elapsed : elapsed;
  const value = mode === "classroom" ? Math.ceil(remaining) : Math.floor(remaining);
  const time = formatClock(value);
  const clockLabel = mode === "classroom" ? "Thời gian ôn còn lại" : "Thời gian đã ôn";
  for (const clock of [$("session-clock"), $("quiz-clock")]) {
    if (clock.textContent !== time) clock.textContent = time;
    if (clock.getAttribute("aria-label") !== clockLabel) clock.setAttribute("aria-label", clockLabel);
  }
  let phase = mode === "classroom" ? "Còn lại" : "Đã ôn";
  if (studyStage === "exit") phase = "Bài cá nhân";
  else if (studyStage === "complete") phase = "Kết thúc";
  else if (studyStage || current) phase = "Ôn Toán";
  else if (flight.training) phase = "Tập lái";
  else if (flight.phase === "paused") phase = "Tạm dừng";
  else if (study && flight.boss) phase = "Đấu boss";
  if ($("session-phase").textContent !== phase) $("session-phase").textContent = phase;
  const timeNote = $("quiz-time-note");
  let reminder = "";
  if (study?.classroom && current && !postReview && elapsed >= REVIEW_SECONDS && current.kind !== "exit") {
    reminder = "Sắp đến phần tự làm. Đồng hồ sẽ chuyển sang bài cá nhân ở phút 25.";
  }
  if (timeNote.textContent !== reminder) {
    timeNote.textContent = reminder;
    timeNote.hidden = !reminder;
  }
}

function note(message, time = 2600, priority = 0) {
  if (noteUntil > performance.now() && notePriority > priority) return;
  $("stage-note").textContent = message;
  $("stage-note").hidden = false;
  noteUntil = performance.now() + time;
  notePriority = priority;
}

function showCampaignQuestion() {
  const sector = flight.sectorIndex;
  const question = study.campaign[sector][flight.sectorAnswers];
  if (!question) throw new Error("Missing campaign question");
  openQuestion({
    kind: "campaign", sector, question,
    source: flight.pending === "station" ? "Trạm ôn" : "Vật phẩm nâng cấp",
  });
}

function openQuestion(context) {
  clearInput();
  current = { ...context, hintUsed: false, submitted: false, inputValue: "", draft: {}, reason: "" };
  renderQuestion(false);
  refresh();
  saveRun();
}

function answerKind(question) {
  return question.answerKind || "number";
}

function renderSetOptions(question) {
  const container = $("set-options");
  const values = (question.allowedValues || []).map(String);
  if (question.allowNone !== false) values.push("none");
  container.replaceChildren(...values.map(value => {
    const label = document.createElement("label");
    label.className = "set-choice";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = value;
    box.setAttribute("data-set-value", "");
    if (value === "none") box.id = "set-none";
    box.checked = (current.draft?.set || []).includes(value);
    const text = document.createElement("span");
    text.textContent = value === "none" ? "Không có" : formatNumber(Number(value));
    label.append(box, text);
    return label;
  }));
}

function setAnswerControlsDisabled(disabled) {
  for (const id of typedInputs) $(id).disabled = disabled;
  $("set-options").querySelectorAll("input").forEach(input => { input.disabled = disabled; });
  $("answer-reason").disabled = disabled;
  $("submit-number").disabled = disabled;
}

function focusTypedAnswer(kind) {
  if (kind === "set") $("set-options").querySelector("input")?.focus();
  else $({ number: "numeric-answer", remainder: "quotient-answer", mixed: "whole-answer" }[kind]).focus();
}

function renderQuestion(restoring) {
  const { question, kind, source, sector } = current;
  const typed = kind === "exit" || kind === "correction";
  const form = answerKind(question);
  $("quiz-source").textContent = `Buổi ${study.settings.lesson} · ${source}`;
  $("quiz-count").textContent = kind === "exit"
    ? `Câu ${study.exit.findIndex(item => item.id === question.id) + 1} / 3`
    : kind === "correction" ? "Thử lại"
      : kind === "bonus" ? `Câu bổ sung ${study.bonus.flat().findIndex(item => item.id === question.id) + 1} / 6`
        : `Chặng ${sector + 1} · Câu ${study.campaign[sector].findIndex(item => item.id === question.id) + 1} / ${study.campaign[sector].length}`;
  $("quiz-title").textContent = question.title;
  $("quiz-title").setAttribute("aria-label", question.englishTitle ? `${question.title} · ${question.englishTitle}` : question.title);
  $("quiz-instruction").textContent = question.instruction + (typed && question.venn
    ? " Đánh dấu tất cả các số mà số đã cho chia hết, kể cả 3 nếu thuộc vòng 6 hoặc 9. Nếu nằm ngoài vùng 3, hãy chọn Không có." : "");
  $("equation").textContent = question.equation;
  $("reported-answer").textContent = question.mistaken || "";
  $("reported-answer").hidden = !question.mistaken;
  $("venn-diagram").hidden = !question.venn;
  $("options").hidden = typed;
  $("quiz-input-row").hidden = !typed;
  $("numeric-input-row").hidden = form !== "number";
  $("remainder-input-row").hidden = form !== "remainder";
  $("mixed-input-row").hidden = form !== "mixed";
  $("set-answer-row").hidden = form !== "set";
  $("reason-row").hidden = !typed;
  $("answer-reason").value = current.reason || "";
  $("answer-reason").required = kind === "exit";
  $("answer-reason").placeholder = question.reasonPrompt || "Em tính như thế nào?";
  for (const id of typedInputs) {
    $(id).value = current.draft?.[id] ?? (id === "numeric-answer" ? current.inputValue || "" : "");
  }
  if (form === "set" && typed) renderSetOptions(question);
  else $("set-options").replaceChildren();
  setAnswerControlsDisabled(false);
  options.forEach((button, index) => {
    button.lastElementChild.textContent = typed ? "" : formatAnswer(question.options[index], question);
    button.disabled = false;
    delete button.dataset.result;
  });
  $("hint-button").hidden = kind === "exit" || !question.hint || current.hintUsed;
  $("quiz-hint").hidden = !current.hintUsed;
  $("hint-button").setAttribute("aria-expanded", String(current.hintUsed));
  $("quiz-hint").textContent = current.hintUsed ? question.hint : "";
  $("quiz-error").textContent = "";
  $("quiz-error").hidden = true;
  $("quiz-feedback").hidden = true;
  $("continue-button").hidden = true;
  $("retry-question").hidden = true;
  $("submit-number").hidden = false;
  if (!quiz.open) quiz.showModal();
  $("quiz-content").scrollTop = 0;
  if (current.submitted) showFeedback();
  else if (!restoring || !typed) $("quiz-title").focus();
  else focusTypedAnswer(form);
}

function submitAnswer(answer, reason = "") {
  if (!current || current.submitted) return;
  current.answer = answer;
  current.reason = reason;
  current.submitted = true;
  const record = study.record(current, answer, reason);
  current.result = { correct: record.correct };
  if (current.kind === "campaign") {
    const reward = flight.answer(record.correct);
    if (!reward) throw new Error("Flight did not accept campaign answer");
    Object.assign(current.result, reward);
  }
  if (current.kind !== "exit") audio.play(record.correct ? "correct" : "mistake");
  showFeedback();
  refresh();
  saveRun();
}

function submitNumber() {
  if (!current || current.submitted || !["exit", "correction"].includes(current.kind)) return;
  const form = answerKind(current.question);
  let answer;
  let error;
  if (form === "remainder") {
    answer = remainderAnswer($("quotient-answer").value, $("remainder-answer").value);
    error = "Nhập thương và số dư bằng số nguyên không âm. Nếu chia hết, nhập số dư 0.";
  } else if (form === "mixed") {
    answer = mixedAnswer($("whole-answer").value, $("numerator-answer").value, $("denominator-answer").value);
    error = "Nhập phần nguyên, tử số và mẫu số. Mẫu số phải lớn hơn 0 và lớn hơn tử số.";
  } else if (form === "set") {
    const chosen = [...$("set-options").querySelectorAll("input:checked")].map(input => input.value);
    answer = setAnswer(chosen, current.question);
    error = "Chọn các đáp án đúng trước khi gửi.";
  } else {
    current.inputValue = $("numeric-answer").value;
    answer = numericAnswer(current.inputValue);
    error = "Nhập một số nguyên, ví dụ 1200 hoặc 1,200.";
  }
  if (answer === null || answer === undefined) {
    $("quiz-error").textContent = error;
    $("quiz-error").hidden = false;
    focusTypedAnswer(form);
    $("quiz-error").scrollIntoView({ block: "nearest" });
    return;
  }
  const reason = $("answer-reason").value.trim().slice(0, 300);
  if (current.kind === "exit" && !reason) {
    $("quiz-error").textContent = "Hãy ghi một bước tính hoặc giải thích ngắn của em.";
    $("quiz-error").hidden = false;
    $("answer-reason").focus();
    $("quiz-error").scrollIntoView({ block: "nearest" });
    return;
  }
  submitAnswer(answer, reason);
}

function showFeedback() {
  const { question, result, kind, answer } = current;
  const exit = kind === "exit";
  options.forEach((button, index) => {
    button.disabled = true;
    if (!question.options || exit || kind === "correction") return;
    if (question.options[index] === question.answer) button.dataset.result = "right";
    else if (question.options[index] === answer) button.dataset.result = "wrong";
  });
  $("hint-button").hidden = true;
  $("quiz-error").hidden = true;
  setAnswerControlsDisabled(true);
  $("submit-number").hidden = true;
  const feedback = $("quiz-feedback");
  feedback.dataset.correct = exit ? "pending" : String(result.correct);
  const bonus = [];
  if (result.newLine) bonus.push(`Đạn nâng lên ${flight.lines} luồng.`);
  if (result.life) bonus.push("Thêm 1 mạng!");
  $("quiz-result").textContent = exit ? "Đã ghi nhận đáp án."
    : result.correct ? ["Chính xác!", ...bonus].join(" ") : "Chưa đúng. Em xem lại cách tính.";
  $("quiz-explanation").textContent = exit ? "Kết quả và cách giải sẽ được xem cùng giáo viên ở cuối phiên." : question.explanation;
  feedback.hidden = false;
  $("retry-question").hidden = !["campaign", "catchup", "bonus"].includes(kind) || result.correct
    || Boolean(study.records[question.id]?.correction) || (study.classroom && !postReview && study.elapsed >= EXIT_SECONDS);
  $("continue-button").hidden = false;
  labelButton($("continue-button"), kind === "campaign" ? "Tiếp tục bay" : kind === "exit" ? "Tiếp theo" : "Tiếp tục");
  $("continue-button").focus();
}

function startCorrection(original, fromQuiz = false) {
  const question = study.question(original.id);
  const usedEquations = new Set(study.answered.flatMap(record => record.correction ? [record.correction.equation] : []));
  const equivalent = repairQuestion(question, study.settings.seed, usedEquations);
  openQuestion({
    kind: "correction", question: equivalent, source: "Ôn lỗi · Câu tương tự", originalId: original.id,
    returnTo: fromQuiz ? current.kind : "corrections",
  });
}

function continueQuestion() {
  if (!current?.submitted) return;
  const context = current;
  current = null;
  quiz.close();
  if (study.classroom && !postReview && study.elapsed >= EXIT_SECONDS && context.kind !== "exit") {
    advanceExit();
    return;
  }
  if (study.classroom && !studyStage && study.elapsed >= REVIEW_SECONDS) {
    enterWrapup();
    if (study.nextMissing()) advanceCatchup();
    else if (study.nextCorrection()) advanceCorrections();
    return;
  }
  if (context.kind === "campaign" || context.returnTo === "campaign") {
    flight.continueAfterAnswer();
    handleEvents();
    if (!current && !studyStage && flight.phase === "flight") focusField();
  } else if (context.kind === "catchup" || context.returnTo === "catchup") {
    advanceCatchup();
  } else if (context.kind === "bonus" || context.returnTo === "bonus") {
    advanceBonus();
  } else if (context.kind === "correction") {
    advanceCorrections();
  } else if (context.kind === "exit") {
    advanceExit();
  }
  refresh();
  saveRun();
}

function nextReview() {
  if (study.nextMissing()) return { label: "Ôn câu còn thiếu", kind: "catchup" };
  if (study.nextCorrection()) return { label: "Ôn lại câu sai", kind: "corrections" };
  return { label: "Bài cá nhân", kind: "exit" };
}

function enterWrapup() {
  clearInput();
  if (flight.phase === "flight") flight.pause();
  noteUntil = 0;
  notePriority = 0;
  $("stage-note").hidden = true;
  studyStage = "wrapup";
  current = null;
  refresh();
  saveRun();
  launch.focus({ preventScroll: true });
}

function startReview(kind) {
  if (kind === "catchup") advanceCatchup();
  else if (kind === "corrections") advanceCorrections();
  else advanceExit();
}

function advanceCatchup() {
  studyStage = "catchup";
  const missing = study.nextMissing();
  if (!missing) {
    if (study.nextCorrection()) advanceCorrections();
    else enterWrapup();
    return;
  }
  openQuestion({ ...missing, kind: "catchup", source: "Ôn Toán · Câu còn thiếu" });
}

function advanceCorrections() {
  studyStage = "corrections";
  const original = study.nextCorrection();
  if (original) {
    startCorrection(original);
  } else if (postReview) {
    postReview = false;
    finishSession();
  } else {
    enterWrapup();
  }
}

function advanceBonus() {
  if (!study || !study.classroom) return;
  if (study.elapsed >= REVIEW_SECONDS) {
    enterWrapup();
    if (study.nextCorrection()) advanceCorrections();
    return;
  }
  studyStage = "bonus";
  const bonus = study.nextBonus();
  if (!bonus) {
    enterWrapup();
    return;
  }
  openQuestion({ ...bonus, kind: "bonus", source: "Luyện nâng cao" });
}

function advanceExit() {
  studyStage = "exit";
  const question = study.nextExit();
  if (!question) {
    finishSession();
    return;
  }
  openQuestion({ kind: "exit", question, source: "Bài cá nhân" });
}

function finishSession() {
  if (!study) return;
  clearInput();
  if (flight.phase === "flight") flight.pause();
  if (quiz.open) quiz.close();
  current = null;
  studyStage = "complete";
  postReview = false;
  $("stage-note").hidden = true;
  study.elapsed = Math.min(study.elapsed, study.target ?? Infinity);
  refresh();
  saveRun();
  openReport();
}

function teacherFinish() {
  if (!study) return;
  if (studyStage === "complete") {
    openReport();
    return;
  }
  const confirmed = window.confirm("Kết thúc phiên ôn và xem báo cáo? Các câu chưa làm sẽ được ghi nhận.");
  lastFrame = 0;
  if (confirmed) finishSession();
}

function handleEvents() {
  for (const event of flight.events.splice(0)) {
    switch (event.type) {
      case "drop":
        audio.play("drop");
        note("Vật phẩm nâng cấp đang rơi");
        break;
      case "training":
        note("Tập lái, né đạn và nhặt vật phẩm. Em có thể bỏ qua khi đã quen.", 4500);
        break;
      case "training-drop":
        audio.play("drop");
        note("Lái tới vật phẩm có dấu + để tập nhặt.", 3000, 1);
        break;
      case "training-pickup":
        audio.play("drop");
        note("Nhặt vật phẩm thành công! Trong chặng thật, em sẽ gặp một câu Toán.", 3400, 1);
        break;
      case "tutorial-end":
        note("Tập lái xong. Bắt đầu chặng 1.", 2300, 1);
        refresh();
        break;
      case "quiz":
        audio.play("question");
        showCampaignQuestion();
        break;
      case "hit":
        audio.play("hit");
        note(`Mất một mạng · còn ${flight.lives} mạng · 1 luồng`, 2500, 1);
        break;
      case "wave":
        note(`Đợt ${flight.wave} / ${Flight.waveCount}`, 1600, 1);
        break;
      case "sector":
        note(flight.sector.name, 2200, 1);
        break;
      case "assist":
        note("Đã giảm áp lực trận boss. Em tiếp tục điều khiển nhé.", 2600, 1);
        break;
      case "won":
        audio.play("win");
        enterWrapup();
        break;
      case "sector-clear":
        audio.play("win");
        // Fall through to the common mission overlay.
      case "briefing":
      case "lost":
        if (event.type === "lost") audio.play("hit");
        clearInput();
        $("stage-note").hidden = true;
        noteUntil = 0;
        notePriority = 0;
        refresh();
        saveRun();
        launch.focus({ preventScroll: true });
        break;
    }
  }
}

function runClock(delta) {
  if (!study || studyStage === "complete" || postReview || document.hidden || help.open || report.open) return;
  if (!studyStage && flight.phase === "paused") return;
  study.elapsed += delta;
  const second = Math.floor(study.elapsed);
  if (lastClock === second) return;
  lastClock = second;
  if (!study.classroom) return;
  if (study.elapsed >= CLASS_SECONDS) {
    finishSession();
    return;
  }
  if (study.elapsed >= EXIT_SECONDS && studyStage !== "exit") {
    if (!studyStage) enterWrapup();
    advanceExit();
    return;
  }
  if (study.elapsed >= REVIEW_SECONDS && studyStage === "bonus") {
    if (current?.kind === "correction") {
      studyStage = "corrections";
      current.returnTo = "corrections";
      refresh();
      saveRun();
    } else {
      if (quiz.open) quiz.close();
      enterWrapup();
      if (study.nextCorrection()) advanceCorrections();
    }
    return;
  }
  if (study.elapsed >= REVIEW_SECONDS && studyStage === "wrapup" && !$("bonus-button").hidden) {
    refreshOverlay();
  }
  if (study.elapsed >= REVIEW_SECONDS && !studyStage && !current) {
    enterWrapup();
    if (study.nextMissing()) advanceCatchup();
    else if (study.nextCorrection()) advanceCorrections();
    return;
  }
  const sectorDeadline = [7, 13, 19, 24][flight.sectorIndex] * 60;
  if (second === sectorDeadline && flight.phase === "flight" && !studyStage) {
    note("Đến mốc ôn của chặng. Dùng trạm ôn hoặc hỗ trợ boss nếu cần.", 5000, 2);
  }
}

function frame(now) {
  const elapsedDelta = lastFrame ? Math.max(0, (now - lastFrame) / 1000) : 0;
  lastFrame = now;
  runClock(elapsedDelta);
  const delta = Math.min(elapsedDelta, 0.05);
  const controls = input();
  if (!studyStage && flight.phase === "flight" && !document.hidden && !help.open) {
    accumulated += delta;
    while (accumulated >= fixedStep) {
      flight.update(fixedStep, controls);
      accumulated -= fixedStep;
    }
    dirty = true;
  } else {
    accumulated = 0;
  }
  handleEvents();
  if (!studyStage && ["lost", "sector-clear"].includes(flight.phase) && flight.effects.length > 0) {
    flight.advanceEffects(delta);
    dirty = true;
  }
  const shot = flight.shotSequence || 0;
  if (shot > lastShot) audio.play("shot");
  lastShot = shot;
  audio.updateBoss(!studyStage && flight.phase === "flight" && Boolean(flight.boss), now);
  refreshStats();
  updateClock();
  if (noteUntil && now >= noteUntil) {
    $("stage-note").hidden = true;
    noteUntil = 0;
    notePriority = 0;
  }
  if (dirty) {
    view.paint(flight, reduceMotion.matches);
    dirty = false;
  }
  if (study && studyStage !== "complete" && now - lastSaved >= 4500) saveRun();
  requestAnimationFrame(frame);
}

function togglePause() {
  if (studyStage) return;
  if (flight.phase === "flight") {
    clearInput();
    flight.pause();
    refresh();
    launch.focus({ preventScroll: true });
    saveRun();
  } else if (flight.phase === "paused") {
    flight.resume();
    refresh();
    focusField();
    saveRun();
  }
}

function flyAgain() {
  current = null;
  handleEvents();
  refresh();
  saveRun();
  if (!current && !studyStage && flight.phase === "flight") focusField();
}

function stationReview() {
  if (!study || studyStage || flight.training || flight.boss) return;
  if (flight.phase === "flight") flight.openQuestion("station");
  else flight.finishFlight();
  flyAgain();
}

function assistBoss() {
  if (!study || studyStage || !flight.boss) return;
  if (flight.phase === "lost") flight.retry();
  if (flight.phase === "paused") flight.resume();
  flight.assistBoss();
  flyAgain();
}

function reportLine(name, value) {
  const item = document.createElement("li");
  const label = document.createElement("span");
  const result = document.createElement("strong");
  label.textContent = name;
  result.textContent = value;
  item.append(label, result);
  return item;
}

function reportItem(question, label) {
  const record = study.records[question.id];
  const item = document.createElement("article");
  const title = document.createElement("strong");
  const result = document.createElement("p");
  title.textContent = `${label} · ${topicLabel(question)} · ${question.equation}`;
  const status = !record ? "Chưa làm" : record.correct ? "Đúng" : "Sai";
  item.dataset.result = !record ? "missing" : record.correct ? "right" : "wrong";
  result.textContent = record
    ? `${status} · Em trả lời ${formatAnswer(record.answer, question)} · Đáp án ${formatAnswer(question.answer, question)}${record.hintUsed ? " · Đã xem gợi ý" : ""}`
    : "Chưa làm";
  const instruction = document.createElement("p");
  instruction.textContent = question.instruction;
  item.append(title, instruction, result);
  if (question.mistaken) {
    const prompt = document.createElement("p");
    prompt.textContent = question.mistaken;
    prompt.style.whiteSpace = "pre-line";
    item.append(prompt);
  }
  if (record && (record.reason || !record.correct || record.kind === "exit")) {
    const detail = document.createElement("p");
    detail.textContent = record.kind === "exit"
      ? `Giải thích của em: ${record.reason || "Chưa ghi"}. GV kiểm tra cách làm. ${question.explanation}`
      : question.explanation;
    item.append(detail);
  }
  if (record?.correction) {
    const correction = document.createElement("p");
    const correctionAnswer = record.correction.answerText ?? formatAnswer(record.correction.answer, question);
    const correctionExpected = record.correction.expectedText ?? formatAnswer(record.correction.expected, question);
    correction.textContent = `Câu tương tự ${record.correction.equation}${record.correction.mistaken ? " · " + record.correction.mistaken : ""} · ${record.correction.correct ? "Đã sửa đúng" : "Cần ôn thêm"} · ${correctionAnswer} (đáp án ${correctionExpected})${record.correction.hintUsed ? " · Đã xem gợi ý" : ""}`;
    correction.style.whiteSpace = "pre-line";
    item.append(correction);
    if (record.correction.instruction) {
      const prompt = document.createElement("p");
      prompt.textContent = record.correction.instruction;
      item.append(prompt);
    }
    if (record.correction.reason || !record.correction.correct) {
      const explanation = document.createElement("p");
      explanation.textContent = `${record.correction.reason ? "Em giải thích " + record.correction.reason + ". " : ""}${record.correction.explanation || ""}`;
      item.append(explanation);
    }
  }
  return item;
}

function openReport() {
  if (!study) return;
  const campaign = study.campaignRecords;
  const exit = study.exitRecords;
  const correct = campaign.filter(record => record.correct).length;
  const exitCorrect = exit.filter(record => record.correct).length;
  const corrections = campaign.filter(record => record.correction?.correct).length;
  const hints = campaign.filter(record => record.hintUsed).length;
  const unassisted = campaign.filter(record => record.correct && !record.hintUsed).length;
  const lesson = unitLesson(study.settings.lesson);
  $("report-title").textContent = "Báo cáo phiên học";
  const unit = study.settings.lesson === 6 ? "10" : lesson.unit;
  $("report-summary").textContent = `${lessonSummary(study.settings.lesson)} · Unit ${unit} · ${stageLabels[study.settings.stage]} · ${difficultyLabels[study.settings.difficulty]} · ${study.classroom ? "Lớp 1:1" : "Đầy đủ"} · ${Math.floor(study.elapsed / 60)} phút ${Math.floor(study.elapsed % 60)} giây`;
  $("report-totals").replaceChildren(
    reportLine("Đúng lần đầu", `${correct}/${study.campaignTotal}`),
    reportLine("Đúng không gợi ý", `${unassisted}/${study.campaignTotal}`),
    reportLine("Đã làm", `${campaign.length}/${study.campaignTotal}`),
    reportLine("Sửa đúng câu tương tự", String(corrections)),
    reportLine("Câu có gợi ý", String(hints)),
    reportLine("Boss đã hạ", `${flight.history.length}/4`),
    reportLine("Bài cá nhân", `${exitCorrect}/3 đúng · ${exit.length} đã làm`),
  );
  if (study.bonusRecords.length) $("report-totals").append(reportLine(
    "Câu bổ sung", `${study.bonusRecords.filter(record => record.correct).length}/6 đúng · ${study.bonusRecords.length} đã làm`
  ));
  $("report-topics").replaceChildren(...study.topics().map(topic => reportLine(
    topic.label, `${topic.correct}/${topic.total} đúng · ${topic.answered} đã làm · ${topic.corrections} sửa đúng · ${topic.hints} gợi ý`
  )));
  const items = [];
  for (const [sector, questions] of study.campaign.entries()) {
    questions.forEach((question, index) => items.push(reportItem(question, `Chặng ${sector + 1} · Câu ${index + 1}`)));
  }
  for (const question of study.bonus.flat()) {
    if (study.records[question.id]) items.push(reportItem(question, "Bổ sung"));
  }
  study.exit.forEach((question, index) => items.push(reportItem(question, `Bài cá nhân · Câu ${index + 1}`)));
  $("report-items").replaceChildren(...items);
  $("review-errors").hidden = !study.nextCorrection();
  labelButton($("review-errors"), "Ôn thêm câu sai");
  if (!storageAvailable) $("report-summary").textContent += " · Phiên chưa được lưu trên thiết bị, hãy tải kết quả.";
  if (!report.open) report.showModal();
}

function downloadReport() {
  const lesson = unitLesson(study.settings.lesson);
  const rows = [
    ["Phiên", `Buổi ${study.settings.lesson}`, lesson.gameTitle, study.settings.lesson === 6 ? "10" : lesson.unit,
      stageLabels[study.settings.stage], difficultyLabels[study.settings.difficulty], study.classroom ? "1:1" : "Đầy đủ"],
    ["Thời gian", formatClock(study.elapsed), "Boss đã hạ", flight.history.length],
    ["Nhóm", "Chặng", "Loại câu", "Bài", "Đề lỗi", "Kết quả lần đầu", "Trả lời", "Đáp án", "Gợi ý", "Câu sửa", "Đề lỗi câu sửa",
      "Trả lời sửa", "Đáp án sửa", "Kết quả sửa", "Gợi ý sửa", "Giải thích của em", "Giải thích câu sửa của em", "Yêu cầu đề", "Yêu cầu câu sửa"],
  ];
  function addQuestion(group, sector, question) {
    const record = study.records[question.id];
    rows.push([
      group, sector, topicLabel(question), question.equation, question.mistaken || "", record ? (record.correct ? "Đúng" : "Sai") : "Chưa làm",
      record ? formatAnswer(record.answer, question) : "", formatAnswer(question.answer, question), record?.hintUsed ? "Có" : "",
      record?.correction?.equation || "", record?.correction?.mistaken || "",
      record?.correction ? (record.correction.answerText ?? formatAnswer(record.correction.answer, question)) : "",
      record?.correction ? (record.correction.expectedText ?? formatAnswer(record.correction.expected, question)) : "",
      record?.correction ? (record.correction.correct ? "Đúng" : "Sai") : "",
      record?.correction?.hintUsed ? "Có" : "", record?.reason || "", record?.correction?.reason || "", question.instruction, record?.correction?.instruction || "",
    ]);
  }
  for (const [sector, questions] of study.campaign.entries()) {
    for (const question of questions) addQuestion("Ôn Toán", sector + 1, question);
  }
  for (const [sector, questions] of study.bonus.entries()) {
    for (const question of questions) {
      if (study.records[question.id]) addQuestion("Bổ sung", sector + 1, question);
    }
  }
  for (const question of study.exit) addQuestion("Bài cá nhân", "", question);
  const csvCell = value => {
    let text = String(value);
    if (/^[=+@\t\r\n-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const csv = "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `math-squadron-buoi-${study.settings.lesson}-ket-qua.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

launch.addEventListener("click", () => {
  if (studyStage === "complete") openReport();
  else if (studyStage === "wrapup") startReview(nextReview().kind);
  else if (flight.phase === "paused") togglePause();
  else if (flight.phase === "briefing") { flight.beginBoss(); flyAgain(); }
  else if (flight.phase === "sector-clear") { flight.nextSector(); flyAgain(); }
  else if (flight.phase === "lost") { flight.retry(); flyAgain(); }
  else startRun();
});
$("resume-button").addEventListener("click", resumeRun);
$("restart-button").addEventListener("click", returnToSetup);
$("report-restart").addEventListener("click", returnToSetup);
$("quiz-switch").addEventListener("click", returnToSetup);
$("study-active").addEventListener("click", stationReview);
$("study-button").addEventListener("click", stationReview);
$("assist-active").addEventListener("click", assistBoss);
$("assist-button").addEventListener("click", assistBoss);
$("skip-training").addEventListener("click", () => {
  flight.skipTutorial();
  flyAgain();
});
$("begin-exit").addEventListener("click", () => {
  if (!studyStage && ["paused", "lost", "briefing", "sector-clear"].includes(flight.phase)) {
    enterWrapup();
  } else if (studyStage === "wrapup") advanceExit();
});
$("bonus-button").addEventListener("click", advanceBonus);
$("finish-button").addEventListener("click", teacherFinish);
$("quiz-finish").addEventListener("click", teacherFinish);
$("review-errors").addEventListener("click", () => {
  if (!study.nextCorrection()) return;
  report.close();
  postReview = true;
  advanceCorrections();
});
$("report-close").addEventListener("click", () => report.close());
$("download-report").addEventListener("click", downloadReport);

for (const id of ["difficulty-select", "mode-select", "math-stage-select", "lesson-select"]) {
  $(id).addEventListener("change", () => {
    if (study) return;
    flight.configure(selectedSetup());
    if (id === "lesson-select") {
      rememberLesson(flight.lesson);
      saved = loadSession(flight.lesson);
    }
    refresh();
  });
}
pauseButton.addEventListener("click", togglePause);
$("auto-fire").addEventListener("click", () => {
  setAutoFire(!autoFire);
  saveRun();
  if (!studyStage && flight.phase === "flight") focusField();
});
$("sound-button").addEventListener("click", async () => {
  const enabled = await audio.setEnabled(!audio.enabled);
  $("sound-button").setAttribute("aria-pressed", String(enabled));
  $("sound-button").textContent = enabled ? "Âm bật" : "Âm tắt";
  if (enabled) audio.play("question");
  if (!studyStage && flight.phase === "flight") focusField();
});
$("help-button").addEventListener("click", () => {
  if (!studyStage && flight.phase === "flight") togglePause();
  help.showModal();
});

options.forEach((button, index) => button.addEventListener("click", () => {
  if (current?.question.options && !["exit", "correction"].includes(current.kind)) submitAnswer(current.question.options[index]);
}));
$("submit-number").addEventListener("click", submitNumber);
for (const id of typedInputs) {
  $(id).addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      submitNumber();
    }
  });
  $(id).addEventListener("input", () => {
    if (!current || current.submitted) return;
    current.draft ??= {};
    current.draft[id] = $(id).value.slice(0, 40);
    if (id === "numeric-answer") current.inputValue = current.draft[id];
  });
}
$("answer-reason").addEventListener("input", () => {
  if (current && !current.submitted) current.reason = $("answer-reason").value.slice(0, 300);
});
$("set-options").addEventListener("change", event => {
  if (!current || current.submitted || !event.target.matches("input[type=checkbox]")) return;
  const changed = event.target;
  const boxes = [...$("set-options").querySelectorAll("input")];
  if (changed.checked) {
    for (const box of boxes) {
      if (box !== changed && (changed.value === "none" || box.value === "none")) box.checked = false;
    }
  }
  current.draft ??= {};
  current.draft.set = boxes.filter(box => box.checked).map(box => box.value);
});
$("hint-button").addEventListener("click", () => {
  if (!current || current.submitted || current.kind === "exit") return;
  current.hintUsed = true;
  $("quiz-hint").textContent = current.question.hint;
  $("quiz-hint").hidden = false;
  $("hint-button").hidden = true;
  $("hint-button").setAttribute("aria-expanded", "true");
  saveRun();
});
$("retry-question").addEventListener("click", () => {
  if (current?.submitted && !current.result.correct) startCorrection(study.records[current.question.id], true);
});
$("continue-button").addEventListener("click", continueQuestion);
quiz.addEventListener("cancel", event => event.preventDefault());

document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || help.open || report.open) return;
  const key = event.key.toLowerCase();
  if (quiz.open) {
    if (!event.repeat && current && !current.submitted && !["exit", "correction"].includes(current.kind) && /^[1-3]$/.test(key)) {
      event.preventDefault();
      submitAnswer(current.question.options[Number(key) - 1]);
    }
    return;
  }
  if (event.target instanceof HTMLElement && event.target.closest("input, select, textarea")) return;
  if ((key === "p" || key === "escape") && !event.repeat && !studyStage) {
    if (flight.phase === "flight" || flight.phase === "paused") event.preventDefault();
    togglePause();
    return;
  }
  if (studyStage || flight.phase !== "flight" || (!directions.has(key) && key !== " ")) return;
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
  if (studyStage || flight.phase !== "flight" || touch || event.button !== 0) return;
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
  if (!studyStage && flight.phase === "flight") {
    clearInput();
    flight.pause();
    refresh();
  }
  saveRun();
}

window.addEventListener("blur", pauseWhenLeaving);
window.addEventListener("pagehide", saveRun);
window.addEventListener("storage", event => {
  const lesson = study?.settings.lesson || lessonNumber($("lesson-select").value);
  if (event.key !== sessionKey(lesson) && event.key !== null) return;
  const latest = loadSession(lesson);
  if (!study) {
    saved = latest;
    refreshOverlay();
  } else if (latest?.writer && latest.writer !== sessionWriter && storageAvailable) {
    storageAvailable = false;
    if (!studyStage && flight.phase === "flight") {
      clearInput();
      flight.pause();
      refresh();
    }
    note("Phiên đã được mở ở tab khác. Em vẫn có thể tải báo cáo của tab này.", 7000, 2);
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseWhenLeaving();
  lastFrame = 0;
});

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    note("Thiết bị không mở được toàn màn hình.");
  }
  if (!studyStage && flight.phase === "flight") focusField();
});
document.addEventListener("fullscreenchange", () => {
  fullscreen.textContent = document.fullscreenElement ? "Thoát toàn màn hình" : "Toàn màn hình";
});
reduceMotion.addEventListener?.("change", () => { dirty = true; });
window.addEventListener("load", () => { dirty = true; });
flight.configure(selectedSetup());
setAutoFire(true);
$("sound-button").textContent = "Âm tắt";
refresh();
requestAnimationFrame(frame);
