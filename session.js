const SESSION_KEY = "algocore.math-squadron.classroom.v1";
const CLASS_SECONDS = 30 * 60;
const REVIEW_SECONDS = 24 * 60;
const EXIT_SECONDS = 25 * 60;
const difficultyLabels = { easy: "Dễ", standard: "Tiêu chuẩn", challenge: "Thử thách" };
const stageLabels = { stage6: "Stage 6 · Unit 10.1", stage5: "Stage 5 · Nền tảng" };
const topicLabels = { estimate: "Ước lượng", product: "Tích chính xác", repair: "Sửa lỗi" };

class StudySession {
  constructor(settings, saved) {
    this.settings = { ...settings };
    this.campaign = campaignQuestions(settings.stage, settings.mode, settings.seed);
    this.bonus = this.classroom
      ? campaignQuestions(settings.stage, "full", settings.seed).map((questions, sector) => questions.slice(this.campaign[sector].length))
      : [];
    this.exit = exitQuestions(settings.stage, settings.seed);
    this.records = saved?.records ?? {};
    this.elapsed = saved?.elapsed ?? 0;
  }

  get classroom() {
    return this.settings.mode === "classroom";
  }

  get target() {
    return this.classroom ? CLASS_SECONDS : null;
  }

  get campaignTotal() {
    return this.campaign.flat().length;
  }

  get answered() {
    return Object.values(this.records);
  }

  get campaignRecords() {
    return this.answered.filter(record => record.kind === "campaign");
  }

  get exitRecords() {
    return this.answered.filter(record => record.kind === "exit");
  }

  get bonusRecords() {
    return this.answered.filter(record => record.kind === "bonus");
  }

  question(id) {
    return [...this.campaign.flat(), ...this.bonus.flat(), ...this.exit].find(question => question.id === id);
  }

  nextMissing() {
    for (const [sector, questions] of this.campaign.entries()) {
      const question = questions.find(question => !this.records[question.id]);
      if (question) return { question, sector };
    }
    return null;
  }

  nextCorrection() {
    return this.answered.find(record => record.kind !== "exit" && !record.correct && !record.correction);
  }

  nextBonus() {
    for (const [sector, questions] of this.bonus.entries()) {
      const question = questions.find(question => !this.records[question.id]);
      if (question) return { question, sector };
    }
    return null;
  }

  nextExit() {
    return this.exit.find(question => !this.records[question.id]);
  }

  record(context, answer, reason = "") {
    const question = context.question;
    const response = {
      answer,
      correct: answer === question.answer,
      hintUsed: Boolean(context.hintUsed),
      reason,
      at: Math.floor(this.elapsed),
    };
    if (context.kind === "correction") {
      const original = this.records[context.originalId];
      if (!original.correction) {
        original.correction = {
          ...response, id: question.id, equation: question.equation, expected: question.answer,
          mistaken: question.mistaken, explanation: question.explanation,
        };
      }
      return original.correction;
    }
    if (!this.records[question.id]) {
      this.records[question.id] = {
        ...response,
        id: question.id,
        kind: ["exit", "bonus"].includes(context.kind) ? context.kind : "campaign",
        sector: context.sector ?? null,
        source: context.source,
        topic: question.type,
        equation: question.equation,
        expected: question.answer,
      };
    }
    return this.records[question.id];
  }

  topics() {
    return Object.entries(topicLabels).map(([key, label]) => {
      const questions = this.campaign.flat().filter(question => question.type === key);
      const records = questions.map(question => this.records[question.id]).filter(Boolean);
      return {
        label,
        total: questions.length,
        answered: records.length,
        correct: records.filter(record => record.correct).length,
        corrections: records.filter(record => record.correction?.correct).length,
        hints: records.filter(record => record.hintUsed).length,
      };
    });
  }

  export() {
    return { settings: this.settings, records: this.records, elapsed: this.elapsed };
  }
}

function validSettings(settings) {
  return settings && Object.hasOwn(difficultyLabels, settings.difficulty)
    && Object.hasOwn(stageLabels, settings.stage)
    && ["classroom", "full"].includes(settings.mode)
    && Number.isInteger(settings.seed);
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!validSettings(saved.study?.settings) || !Number.isFinite(saved.study.elapsed) || saved.study.elapsed < 0) return null;
    if (!saved.study.records || !saved.flight || !Number.isInteger(saved.flight.sectorIndex)) return null;
    return saved;
  } catch {
    return null;
  }
}

function saveSession(snapshot, claim = false) {
  try {
    const previous = loadSession();
    if (!claim && previous?.writer && previous.writer !== snapshot.writer) return false;
    localStorage.setItem(SESSION_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

function formatClock(seconds) {
  const time = Math.max(0, Math.floor(seconds));
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
}
