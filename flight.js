const laneOffsets = [[0], [-15, 15], [-23, 0, 23], [-30, -10, 10, 30], [-37, -19, 0, 19, 37]];

const sectorFlight = [
  { duration: 76, firstCarrier: 14, groupGap: 5.1, hp: 156, cadence: 1.55, fan: 3, pattern: "fan", hitWidth: 59, hitHeight: 31 },
  { duration: 82, firstCarrier: 8, groupGap: 5.0, hp: 190, cadence: 1.43, fan: 3, pattern: "cross", hitWidth: 64, hitHeight: 35 },
  { duration: 87, firstCarrier: 8, groupGap: 4.8, hp: 228, cadence: 1.32, fan: 4, pattern: "sweep", hitWidth: 70, hitHeight: 35 },
  { duration: 92, firstCarrier: 8, groupGap: 4.7, hp: 272, cadence: 1.22, fan: 4, pattern: "flagship", hitWidth: 75, hitHeight: 38 },
];

const flightProfiles = {
  easy: {
    totals: [21, 24, 27, 33], enemies: [2, 3, 4, 4], shooters: [1, 1, 2, 2],
    hostile: [3, 4, 5, 6], bossHostile: [5, 6, 6, 7],
    enemySpeed: 82, bulletSpeed: 105, bossSpeed: 124, fireDelay: 0.5,
    bossHp: 0.86, bossCadence: 0.35, warning: 1, minY: 350, bossMinY: 410,
    magnet: 135, pickupRadius: 60, autoCatch: 6.5, pickupHold: 7.5, shield: 2.15,
  },
  standard: {
    totals: [27, 33, 39, 45], enemies: [3, 4, 5, 6], shooters: [1, 2, 2, 3],
    hostile: [4, 5, 6, 8], bossHostile: [7, 8, 9, 10],
    enemySpeed: 96, bulletSpeed: 122, bossSpeed: 145, fireDelay: 0,
    bossHp: 1, bossCadence: 0, warning: 0.9, minY: 340, bossMinY: 396,
    magnet: 116, pickupRadius: 52, autoCatch: 8, pickupHold: 8.5, shield: 1.85,
  },
  challenge: {
    totals: [33, 39, 48, 54], enemies: [4, 5, 6, 7], shooters: [2, 2, 3, 3],
    hostile: [5, 7, 8, 10], bossHostile: [8, 10, 11, 12],
    enemySpeed: 108, bulletSpeed: 140, bossSpeed: 161, fireDelay: -0.2,
    bossHp: 1.1, bossCadence: -0.18, warning: 0.8, minY: 330, bossMinY: 382,
    magnet: 94, pickupRadius: 44, autoCatch: Infinity, pickupHold: 10, shield: 1.7,
  },
};

const enemyFormations = ["v", "line", "diagonal", "zigzag"];

class Flight {
  static width = 480;
  static height = 640;
  static maxLines = laneOffsets.length;
  static lifeStreak = 5;
  static startsWithLives = 3;
  static waveCount = 3;
  static trainingDuration = 25;

  constructor() {
    this.difficulty = "standard";
    this.mode = "classroom";
    this.lesson = 1;
    this.reset();
  }

  configure({ difficulty = this.difficulty, mode = this.mode, lesson = this.lesson } = {}) {
    if (this.phase !== "ready") return false;
    if (Object.hasOwn(flightProfiles, difficulty)) this.difficulty = difficulty;
    if (mode === "independent" || mode === "free") mode = "full";
    if (Object.hasOwn(reviewModes, mode)) this.mode = mode;
    this.lesson = lessonNumber(lesson);
    return true;
  }

  reset() {
    this.elapsed = 0;
    this.distance = 0;
    this.correct = 0;
    this.events = [];
    this.history = [];
    this.lives = Flight.startsWithLives;
    this.lines = 1;
    this.streak = 0;
    this.shotSequence = 0;
    this.totalKills = 0;
    this.training = false;
    this.trainingTime = 0;
    this.trainingDuration = Flight.trainingDuration;
    this.trainingSpawned = 0;
    this.trainingSampleCreated = false;
    this.setSector(0);
    this.phase = "ready";
  }

  setSector(index) {
    this.sectorIndex = index;
    this.sectorTime = 0;
    this.spawned = 0;
    this.carriers = 0;
    this.sectorKills = 0;
    this.groupIndex = 0;
    this.spawnIn = 1.1;
    this.wave = 1;
    this.sectorAnswers = 0;
    this.sectorCorrect = 0;
    this.pending = null;
    this.finishing = false;
    this.bossLoadout = 1;
    this.bossCheckpoint = null;
    this.questionVersion = 0;
    this.retryCount = 0;
    this.clearArena();
  }

  clearArena() {
    this.player = { x: 240, y: 552, reload: 0, shield: 1.25 };
    this.enemies = [];
    this.shots = [];
    this.hostile = [];
    this.pickups = [];
    this.effects = [];
    this.boss = null;
  }

  start() {
    if (this.phase !== "ready") return false;
    this.phase = "flight";
    this.training = true;
    this.events.push({ type: "training" });
    return true;
  }

  skipTutorial() {
    if (!this.training) return false;
    this.training = false;
    this.clearArena();
    this.phase = "flight";
    this.events.push({ type: "tutorial-end" });
    return true;
  }

  pause() {
    if (this.phase === "flight") this.phase = "paused";
  }

  resume() {
    if (this.phase === "paused") this.phase = "flight";
  }

  get route() {
    return unitLesson(this.lesson).route;
  }

  get sector() {
    const sector = this.route[this.sectorIndex];
    return { ...sector, boss: lessonRoute[this.sectorIndex].boss };
  }

  get tune() {
    return sectorFlight[this.sectorIndex];
  }

  get profile() {
    return flightProfiles[this.difficulty];
  }

  get questionCount() {
    return reviewModes[this.mode].counts[this.sectorIndex];
  }

  get totalQuestions() {
    return reviewModes[this.mode].total;
  }

  get qualifyAt() {
    return Math.ceil(this.questionCount * 0.75);
  }

  get hardBoss() {
    return this.sectorCorrect < this.qualifyAt;
  }

  get enemyGoal() {
    return this.profile.totals[this.sectorIndex];
  }

  get maxEnemies() {
    return this.profile.enemies[this.sectorIndex];
  }

  get maxShooters() {
    return this.profile.shooters[this.sectorIndex];
  }

  get maxProjectiles() {
    const limits = this.boss ? this.profile.bossHostile : this.profile.hostile;
    return limits[this.sectorIndex];
  }

  get minY() {
    return this.boss ? this.profile.bossMinY : this.profile.minY;
  }

  update(dt, input = {}) {
    if (this.phase !== "flight") return;
    this.elapsed += dt;
    this.distance = (this.distance + dt * (this.boss ? 16 : 45)) % 608;
    this.movePlayer(dt, input);
    this.updateEnemies(dt);
    this.updateShots(dt);
    if (!this.training) this.updateHazards(dt);
    this.updatePickups(dt);
    this.advanceEffects(dt);
    this.advanceMission(dt);
  }

  movePlayer(dt, { x = 0, y = 0, target = null, fire = false }) {
    const player = this.player;
    const dx = target ? target.x - player.x : x;
    const dy = target ? target.y - player.y : y;
    const magnitude = Math.hypot(dx, dy);
    const travel = Math.min(target ? magnitude : Infinity, 310 * dt);
    player.x = clamp(player.x + (dx / (magnitude || 1)) * travel, 26, Flight.width - 26);
    player.y = clamp(player.y + (dy / (magnitude || 1)) * travel, this.minY, Flight.height - 32);
    player.shield = Math.max(0, player.shield - dt);
    player.reload = Math.max(0, player.reload - dt);
    if (!fire || player.reload > 0) return;

    for (const offset of laneOffsets[this.lines - 1]) {
      this.shots.push({ x: player.x + offset, y: player.y - 21, vx: offset * 1.4, single: this.lines === 1 });
    }
    this.shotSequence += 1;
    player.reload = this.lines === 1 ? 0.21 : 0.17;
  }

  advanceTraining(dt) {
    this.trainingTime = Math.min(this.trainingDuration, this.trainingTime + dt);
    const practice = [
      { at: 1, kind: "scout", x: 240 },
      { at: 5, kind: "scout", x: 134 },
      { at: 9, kind: "carrier", x: 310 },
      { at: 15, kind: "escort", x: 185 },
      { at: 19, kind: "scout", x: 338 },
    ];
    const next = practice[this.trainingSpawned];
    if (next && this.trainingTime >= next.at && this.enemies.length < this.maxEnemies) {
      this.enemies.push(this.createEnemy(next.kind, next.x, 0, this.trainingSpawned, "line", 0));
      this.trainingSpawned += 1;
    }
    if (!this.trainingSampleCreated && this.trainingTime >= 11) {
      this.dropPickup(270, 290, true);
    }
    if (this.trainingTime >= this.trainingDuration) this.skipTutorial();
  }

  advanceMission(dt) {
    if (this.phase !== "flight" || this.boss) return;
    if (this.training) {
      this.advanceTraining(dt);
      return;
    }

    this.sectorTime += dt;
    this.spawnIn -= dt;
    const waveSize = this.enemyGoal / Flight.waveCount;
    const nextWaveAt = this.tune.duration * this.wave / Flight.waveCount;
    let waveEnd = waveSize * this.wave;
    if (this.wave < Flight.waveCount && this.spawned >= waveEnd && this.sectorTime >= nextWaveAt) {
      this.wave += 1;
      waveEnd += waveSize;
      this.events.push({ type: "wave" });
    }

    if (this.spawnIn <= 0 && this.spawned < waveEnd) {
      const room = Math.min(this.maxEnemies - this.enemies.length, waveEnd - this.spawned);
      if (room >= 2 || (room === 1 && waveEnd - this.spawned === 1)) {
        this.spawnWaveGroup(room);
        this.spawnIn = this.tune.groupGap;
      }
    }

    // Every core question has an active-flight deadline, even if its carrier escaped.
    const deadlineSpacing = this.questionCount >= 6 ? 13 : 16;
    const nextQuestionAt = 24 + this.sectorAnswers * deadlineSpacing;
    const approachingPickup = this.pickups.some(pickup => pickup.age < 4);
    if (this.sectorAnswers < this.questionCount && this.sectorTime >= nextQuestionAt
      && (!approachingPickup || this.sectorTime >= nextQuestionAt + 4)) {
      this.openQuestion("station");
      return;
    }
    if (this.spawned >= this.enemyGoal && this.sectorTime >= this.tune.duration && !this.enemies.length
      && (!this.pickups.length || this.sectorAnswers === this.questionCount)) {
      this.finishFlight();
    }
  }

  spawnWaveGroup(room) {
    const formation = enemyFormations[(this.groupIndex + this.sectorIndex) % enemyFormations.length];
    const groupSizes = [this.maxEnemies, Math.max(2, this.maxEnemies - 2), this.maxEnemies - 1];
    const count = Math.min(room, Math.max(2, groupSizes[this.groupIndex % groupSizes.length]));
    const step = 52;
    const spread = (count - 1) * step / 2;
    const anchors = [240, 145, 335, 200, 305, 122, 355, 255];
    const anchor = clamp(anchors[(this.groupIndex + 2 * this.sectorIndex) % anchors.length], 46 + spread, 434 - spread);
    const firstCarrier = this.tune.firstCarrier;
    const carrierGap = (Math.min(this.tune.duration, 74) - firstCarrier - 16) / Math.max(1, this.questionCount - 1);

    for (let i = 0; i < count; i += 1) {
      const relative = i - (count - 1) / 2;
      const due = this.sectorTime >= firstCarrier + this.carriers * carrierGap;
      const reserved = this.enemyGoal - this.spawned <= this.questionCount - this.carriers;
      const carrier = this.carriers < this.questionCount && (due || reserved);
      const kind = carrier ? "carrier" : (this.sectorIndex > 0 && this.spawned % 4 === 0 ? "escort" : "scout");
      let delay = 0;
      if (formation === "v") delay = Math.abs(relative) * 16;
      if (formation === "diagonal") delay = (this.groupIndex % 2 ? i : count - 1 - i) * 13;
      if (formation === "zigzag") delay = (i % 2) * 24;
      const enemy = this.createEnemy(kind, anchor + relative * step, delay, this.spawned, formation, this.groupIndex);
      this.enemies.push(enemy);
      this.spawned += 1;
      this.carriers += Number(carrier);
    }
    this.groupIndex += 1;
  }

  createEnemy(kind, anchor, delay, slot, formation, group) {
    const carrier = kind === "carrier";
    const size = carrier ? 25 : (kind === "escort" ? 20 : 17);
    return {
      x: anchor, anchor, y: -size - 4 - delay, age: 0, seed: group * 1.49,
      kind, formation, carrier, size, slot, canBeHit: false, canFire: false,
      hp: carrier ? 3 + Math.floor(this.sectorIndex / 2) : (kind === "escort" ? 2 : 1),
      fireIn: (carrier ? 2.5 : 2.0) + (slot % 3) * 0.32 + this.profile.fireDelay,
    };
  }

  updateEnemies(dt) {
    for (const enemy of this.enemies) {
      enemy.age += dt;
      const sway = enemy.carrier ? 17 : 25;
      enemy.x = clamp(enemy.anchor + Math.sin(enemy.age * 1.3 + enemy.seed) * sway, enemy.size + 3, Flight.width - enemy.size - 3);
      const speed = this.profile.enemySpeed + this.sectorIndex * 5;
      enemy.y += (enemy.carrier ? speed * 0.72 : speed) * dt;
      if (enemy.carrier && enemy.y > 315) enemy.y += 43 * dt;
      enemy.canBeHit = enemy.age >= 0.75 && enemy.y >= enemy.size + 5 && enemy.y <= Flight.height - enemy.size;
      enemy.canFire = false;
      enemy.fireIn -= dt;
    }

    this.enemies = this.enemies.filter(enemy => enemy.y <= Flight.height + enemy.size);
    if (!this.training) this.updateEnemyFire();
    if (this.boss?.hp > 0) this.updateBoss(dt);
  }

  updateEnemyFire() {
    let shooters = 0;
    for (const enemy of this.enemies) {
      if (!enemy.canBeHit || enemy.y > 252 || this.player.y - enemy.y < 205) continue;
      if (shooters >= this.maxShooters) break;
      enemy.canFire = true;
      shooters += 1;
      if (enemy.fireIn > 0) continue;
      if (this.hostile.length >= this.maxProjectiles) {
        enemy.fireIn = 0.35;
        continue;
      }
      const speed = this.profile.bulletSpeed + 7 * this.sectorIndex;
      if (enemy.carrier) this.shootAtPlayer(enemy.x, enemy.y + 12, speed);
      else this.fireFan(enemy.x, enemy.y + 12, 1, speed, Math.sin(enemy.seed) * 0.33);
      enemy.fireIn = (enemy.carrier ? 2.8 : 3.1) + this.profile.fireDelay;
    }
  }

  finishFlight() {
    if (!["flight", "paused", "lost", "briefing"].includes(this.phase)) return false;
    if (this.phase === "briefing") return false;
    if (this.training) this.skipTutorial();
    if (this.boss) this.bossCheckpoint = this.boss;
    if (this.lives === 0) {
      this.lives = Flight.startsWithLives;
      this.lines = 1;
      this.retryCount += 1;
    }
    this.finishing = true;
    this.clearArena();
    this.phase = "flight";
    if (this.sectorAnswers < this.questionCount) this.openQuestion("station");
    else this.showBossBriefing();
    return true;
  }

  showBossBriefing() {
    this.phase = "briefing";
    this.events.push({ type: "briefing" });
  }

  beginBoss(restore = false) {
    if (this.phase !== "briefing" && !restore) return false;
    if (!restore && !this.bossCheckpoint) this.bossLoadout = this.lines;
    const previous = restore ? this.boss : this.bossCheckpoint;
    const hard = this.hardBoss;
    const hp = Math.round(this.tune.hp * this.profile.bossHp * (hard ? 1.15 : 1));
    this.clearArena();
    this.player.shield = 2.45;
    this.boss = {
      x: 240, y: -62, age: 0, hp: previous?.hp ?? hp, maxHp: previous?.maxHp ?? hp, hard,
      hitHalfWidth: this.tune.hitWidth, hitHalfHeight: this.tune.hitHeight,
      fireIn: 1.65, volley: previous?.volley ?? 0, assisted: previous?.assisted ?? false,
      warning: 0, warningTargets: [],
    };
    this.bossCheckpoint = null;
    this.phase = "flight";
    return true;
  }

  bossPosition(age) {
    return 240 + Math.sin(age * (0.64 + this.sectorIndex * 0.07)) * (87 + this.sectorIndex * 7);
  }

  updateBoss(dt) {
    const boss = this.boss;
    boss.age += dt;
    boss.y = Math.min(125, boss.y + 138 * dt);
    boss.x = this.bossPosition(boss.age);
    if (boss.warning > 0) {
      boss.warning = Math.max(0, boss.warning - dt);
      if (boss.warning > 0) return;
      this.addHostile(boss.warningTargets);
      boss.warningTargets = [];
      boss.volley += 1;
      boss.fireIn = this.tune.cadence + this.profile.bossCadence + (boss.assisted ? 0.65 : 0);
      if (boss.volley % 3 === 0) boss.fireIn += 0.8;
      return;
    }

    boss.fireIn -= dt;
    if (boss.fireIn > 0 || boss.y < 125) return;
    const room = this.maxProjectiles - this.hostile.length;
    if (room <= 0) {
      boss.fireIn = 0.35;
      return;
    }
    const warning = this.profile.warning + (boss.assisted ? 0.25 : 0);
    boss.warningTargets = this.planBossVolley(this.bossPosition(boss.age + warning), 155).slice(0, room);
    boss.warning = warning;
  }

  planBossVolley(x, y) {
    const { pattern, fan } = this.tune;
    const boss = this.boss;
    const speed = this.profile.bossSpeed + 7 * this.sectorIndex - (boss.assisted ? 20 : 0);
    const count = Math.max(2, fan + Number(boss.hard) - (boss.assisted ? 2 : 0));
    let tilt = Math.sin(boss.volley * 1.34) * 0.17;
    if (pattern === "cross") {
      const direction = boss.volley % 2 ? 1 : -1;
      x -= direction * 24;
      tilt = direction * 0.24;
    }
    if (pattern === "sweep") tilt = Math.sin(boss.volley * 0.88) * 0.4;
    const aimed = pattern === "flagship" && boss.volley % 2 === 1;
    const bullets = this.fanProjectiles(x, y, count - Number(aimed), speed, tilt);
    if (aimed) bullets.push(this.aimedProjectile(x, y, speed));
    return bullets;
  }

  fanProjectiles(x, y, count, speed, tilt) {
    const bullets = [];
    for (let i = 0; i < count; i += 1) {
      const spread = i - (count - 1) / 2;
      const angle = spread * 0.25 + tilt;
      bullets.push({
        x: x + spread * 10, y,
        vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, radius: 6, aimed: false,
      });
    }
    return bullets;
  }

  aimedProjectile(x, y, speed) {
    const angle = Math.atan2(this.player.x - x, Math.max(75, this.player.y - y));
    return { x, y, vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, radius: 6, aimed: true };
  }

  addHostile(bullets) {
    const room = Math.max(0, this.maxProjectiles - this.hostile.length);
    this.hostile.push(...bullets.slice(0, room));
  }

  fireFan(x, y, count, speed, tilt) {
    this.addHostile(this.fanProjectiles(x, y, count, speed, tilt));
  }

  shootAtPlayer(x, y, speed) {
    this.addHostile([this.aimedProjectile(x, y, speed)]);
  }

  assistBoss() {
    if (!this.boss || !["flight", "paused", "lost"].includes(this.phase) || this.boss.assisted) return false;
    if (this.phase === "lost") this.retry();
    const boss = this.boss;
    boss.assisted = true;
    boss.hp = Math.min(boss.hp, Math.ceil(boss.maxHp * 0.65));
    boss.warning = 0;
    boss.warningTargets = [];
    boss.fireIn = Math.max(boss.fireIn, 2.3);
    this.hostile = [];
    this.player.shield = Math.max(this.player.shield, 2.6);
    this.events.push({ type: "assist" });
    return true;
  }

  updateShots(dt) {
    for (const shot of this.shots) {
      shot.x += shot.vx * dt;
      shot.y -= 562 * dt;
      const enemy = this.enemies.find(item => item.hp > 0 && item.canBeHit
        && Math.abs(item.x - shot.x) < item.size && Math.abs(item.y - shot.y) < item.size);
      if (enemy) {
        shot.spent = true;
        enemy.hp -= 1;
        if (!enemy.hp) this.destroyEnemy(enemy);
        continue;
      }
      const boss = this.boss;
      if (!boss || boss.hp <= 0 || boss.y < boss.hitHalfHeight + 8 || boss.age < 0.75
        || Math.abs(boss.x - shot.x) >= boss.hitHalfWidth || Math.abs(boss.y - shot.y) >= boss.hitHalfHeight) continue;
      shot.spent = true;
      boss.hp = Math.max(0, boss.hp - (shot.single ? 2 : 1));
      if (boss.hp === 0) {
        this.finishBoss();
        break;
      }
      if (boss.hp % 6 === 0) this.burst(shot.x, shot.y, "gold", 0.23);
    }
    this.shots = this.shots.filter(shot => !shot.spent && shot.y > -10 && shot.x > -15 && shot.x < Flight.width + 15);
    this.enemies = this.enemies.filter(enemy => enemy.hp > 0);
  }

  finishBoss() {
    if (this.phase !== "flight") return;
    this.burst(this.boss.x, this.boss.y, "gold", 1.1);
    this.boss.warning = 0;
    this.boss.warningTargets = [];
    this.hostile = [];
    this.history.push(this.sectorCorrect);
    this.phase = this.sectorIndex === this.route.length - 1 ? "won" : "sector-clear";
    this.events.push({ type: this.phase });
  }

  nextSector() {
    if (this.phase !== "sector-clear") return false;
    this.setSector(this.sectorIndex + 1);
    this.phase = "flight";
    this.events.push({ type: "sector" });
    return true;
  }

  destroyEnemy(enemy) {
    this.burst(enemy.x, enemy.y, enemy.carrier ? "aqua" : "gold");
    if (!this.training) {
      this.sectorKills += 1;
      this.totalKills += 1;
    }
    if (!enemy.carrier) return;
    if (this.training && this.trainingSampleCreated) return;
    if (!this.training && this.sectorAnswers >= this.questionCount) return;
    this.dropPickup(enemy.x, enemy.y, this.training);
  }

  dropPickup(x, y, training) {
    this.pickups.push({ x, y, age: 0, held: 0, training });
    if (training) {
      this.trainingSampleCreated = true;
      this.events.push({ type: "training-drop" });
    } else {
      this.events.push({ type: "drop" });
    }
  }

  updateHazards(dt) {
    if (this.phase !== "flight") return;
    const { player } = this;
    for (const bullet of this.hostile) {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      if (!near(bullet, player, 9 + bullet.radius)) continue;
      bullet.spent = true;
      this.hit();
      if (this.phase !== "flight") break;
    }
    if (this.phase === "flight" && this.enemies.some(enemy => enemy.canBeHit && near(enemy, player, enemy.size + 5))) {
      this.hit();
    }
    this.hostile = this.hostile.filter(bullet => !bullet.spent && bullet.y < Flight.height + 15
      && bullet.x > -19 && bullet.x < Flight.width + 19);
  }

  hit() {
    const { player } = this;
    if (this.phase !== "flight" || this.training || player.shield > 0) return false;
    this.lives = Math.max(0, this.lives - 1);
    this.lines = 1;
    player.shield = this.profile.shield;
    this.burst(player.x, player.y, "red", 0.62);
    if (this.lives === 0) {
      this.phase = "lost";
      this.events.push({ type: "lost" });
    } else {
      this.events.push({ type: "hit" });
    }
    return true;
  }

  updatePickups(dt) {
    if (this.phase !== "flight") return;
    if (!this.training && this.sectorAnswers >= this.questionCount) {
      this.pickups = [];
      return;
    }
    let caught = null;
    for (const pickup of this.pickups) {
      pickup.age += dt;
      if (pickup.y < 512) pickup.y = Math.min(512, pickup.y + (pickup.y < 360 ? 126 : 90) * dt);
      else if ((pickup.held += dt) > this.profile.pickupHold) pickup.y += 75 * dt;
      if (near(pickup, this.player, this.profile.magnet)) {
        const dx = this.player.x - pickup.x;
        const dy = this.player.y - pickup.y;
        const magnitude = Math.hypot(dx, dy);
        const travel = Math.min(magnitude, 170 * dt);
        pickup.x += dx / (magnitude || 1) * travel;
        pickup.y += dy / (magnitude || 1) * travel;
      }
      const timeout = pickup.training ? 6 : this.profile.autoCatch;
      if (!caught && (near(pickup, this.player, this.profile.pickupRadius) || pickup.age >= timeout)) caught = pickup;
    }

    this.pickups = this.pickups.filter(pickup => pickup !== caught && pickup.y < Flight.height + 15);
    if (!caught) return;
    this.burst(caught.x, caught.y, "aqua", 0.35);
    if (caught.training) {
      this.events.push({ type: "training-pickup" });
      return;
    }
    this.openQuestion("pickup");
  }

  openQuestion(source) {
    if (this.phase !== "flight" || this.boss || this.training || this.sectorAnswers >= this.questionCount) return false;
    if (source !== "pickup" && source !== "station") return false;
    this.pending = source;
    this.phase = "quiz";
    this.events.push({ type: "quiz", source });
    return true;
  }

  answer(correct) {
    if (this.phase !== "quiz" || this.sectorAnswers >= this.questionCount) return null;
    this.phase = "answer";
    const newLine = Boolean(correct) && this.lines < Flight.maxLines;
    this.sectorAnswers += 1;
    if (!correct) {
      this.streak = 0;
      return { newLine: false, life: false };
    }
    this.correct += 1;
    this.sectorCorrect += 1;
    this.lines += Number(newLine);
    this.streak += 1;
    const life = this.streak % Flight.lifeStreak === 0;
    this.lives += Number(life);
    return { newLine, life };
  }

  continueAfterAnswer() {
    if (this.phase !== "answer") return false;
    this.pending = null;
    this.phase = "flight";
    if (this.finishing) {
      if (this.sectorAnswers < this.questionCount) this.openQuestion("station");
      else this.showBossBriefing();
      return true;
    }
    this.player.shield = Math.max(this.player.shield, 1.2);
    return true;
  }

  retry() {
    if (this.phase !== "lost") return false;
    this.lives = Flight.startsWithLives;
    this.lines = 1;
    this.retryCount += 1;
    if (this.boss) return this.beginBoss(true);

    this.clearArena();
    this.spawnIn = Math.max(this.spawnIn, 2);
    this.phase = "flight";
    return true;
  }

  burst(x, y, color, time = 0.48) {
    this.effects.push({ x, y, color, time, duration: time });
  }

  advanceEffects(dt) {
    for (const effect of this.effects) effect.time -= dt;
    if (this.effects.length) this.effects = this.effects.filter(effect => effect.time > 0);
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function near(a, b, radius) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= radius ** 2;
}
