const laneOffsets = [[0], [-15, 15], [-23, 0, 23], [-30, -10, 10, 30], [-37, -19, 0, 19, 37]];

const sectorFlight = [
  { firstCarrier: 5, spacing: 11, duration: 69, hp: 68, cadence: 1.62, fan: 3, pattern: "fan" },
  { firstCarrier: 5, spacing: 12, duration: 75, hp: 83, cadence: 1.52, fan: 4, pattern: "cross" },
  { firstCarrier: 6, spacing: 12, duration: 76, hp: 103, cadence: 1.42, fan: 5, pattern: "sweep" },
  { firstCarrier: 6, spacing: 13, duration: 82, hp: 124, cadence: 1.32, fan: 5, pattern: "flagship" },
];

class Flight {
  static width = 480;
  static height = 640;
  static maxLines = laneOffsets.length;
  static lifeStreak = 5;
  static startsWithLives = 3;
  static waveCount = 3;

  constructor() {
    this.reset();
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
    this.setSector(0);
    this.phase = "ready";
  }

  setSector(index) {
    this.sectorIndex = index;
    this.sectorTime = 0;
    this.spawned = 0;
    this.carriers = 0;
    this.spawnIn = 1;
    this.wave = 1;
    this.sectorCorrect = 0;
    this.sectorAnswers = 0;
    this.pending = null;
    this.bossLoadout = 1;
    this.questionVersion = 0;
    this.clearArena();
  }

  clearArena() {
    this.player = { x: 240, y: 552, reload: 0, shield: 0.9 };
    this.enemies = [];
    this.shots = [];
    this.hostile = [];
    this.pickups = [];
    this.effects = [];
    this.boss = null;
  }

  start() {
    if (this.phase === "ready") this.phase = "flight";
  }

  pause() {
    if (this.phase === "flight") this.phase = "paused";
  }

  resume() {
    if (this.phase === "paused") this.phase = "flight";
  }

  get sector() {
    return lessonRoute[this.sectorIndex];
  }

  get tune() {
    return sectorFlight[this.sectorIndex];
  }

  get hardBoss() {
    return this.sectorCorrect < BOSS_QUALIFY_AT;
  }

  update(dt, input) {
    if (this.phase !== "flight") return;
    this.elapsed += dt;
    this.distance = (this.distance + dt * (this.boss ? 16 : 45)) % 608;
    this.movePlayer(dt, input);
    this.updateEnemies(dt);
    this.updateShots(dt);
    this.updateHazards(dt);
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
    player.x = clamp(player.x + (dx / (magnitude || 1)) * travel, 22, Flight.width - 22);
    player.y = clamp(player.y + (dy / (magnitude || 1)) * travel, 236, Flight.height - 32);
    player.shield = Math.max(0, player.shield - dt);
    player.reload = Math.max(0, player.reload - dt);
    if (!fire || player.reload > 0) return;

    for (const offset of laneOffsets[this.lines - 1]) {
      this.shots.push({ x: player.x + offset, y: player.y - 21, vx: offset * 1.4, single: this.lines === 1 });
    }
    player.reload = this.lines === 1 ? 0.21 : 0.17;
  }

  advanceMission(dt) {
    if (this.phase !== "flight" || this.boss) return;
    this.sectorTime += dt;
    const { firstCarrier, spacing, duration } = this.tune;
    const wave = Math.min(Flight.waveCount, 1 + Math.floor(this.sectorTime / (duration / Flight.waveCount)));
    if (wave > this.wave) {
      this.wave = wave;
      this.events.push({ type: "wave" });
    }
    if (this.sectorTime < duration) {
      this.spawnIn -= dt;
      if (this.carriers < QUESTIONS_PER_SECTOR && this.sectorTime >= firstCarrier + this.carriers * spacing) {
        this.spawnWaveEnemy(true);
        this.carriers += 1;
        this.spawnIn = Math.max(this.spawnIn, 3.25);
      } else if (this.spawnIn <= 0) {
        this.spawnWaveEnemy(false);
        this.spawnIn = 3.22 - this.sectorIndex * 0.16 - (this.wave - 1) * 0.11;
      }
      return;
    }
    if (this.enemies.length || this.pickups.length) return;
    this.hostile = [];
    this.shots = [];
    if (this.sectorAnswers < QUESTIONS_PER_SECTOR) this.openQuestion("station");
    else this.showBossBriefing();
  }

  spawnWaveEnemy(carrier) {
    const slot = this.spawned++;
    const regularLanes = [207, 98, 372, 185, 306, 110, 272, 390, 146, 246, 104, 353];
    const carrierLanes = [242, 165, 313, 111, 365, 232];
    const anchor = carrier
      ? carrierLanes[(this.carriers + this.sectorIndex) % carrierLanes.length]
      : regularLanes[(slot * 5 + this.sectorIndex * 3) % regularLanes.length];
    this.enemies.push({
      x: anchor, anchor, y: -30, age: 0, seed: slot * 1.75, carrier,
      hp: carrier ? 3 + Math.floor(this.sectorIndex / 2) : 1 + Number(this.sectorIndex > 1 && slot % 3 === 0),
      size: carrier ? 27 : 20,
      fireIn: carrier ? 2.65 : 1.58 + (slot % 3) * 0.35,
    });
  }

  updateEnemies(dt) {
    for (const enemy of this.enemies) {
      enemy.age += dt;
      const sway = enemy.carrier ? 23 : 39 + this.sectorIndex * 3;
      enemy.x = enemy.anchor + Math.sin(enemy.age * 1.3 + enemy.seed) * sway;
      enemy.y += (enemy.carrier ? 63 : 110 + this.sectorIndex * 7) * dt;
      if (enemy.carrier && enemy.y > 327) enemy.y += 64 * dt;
      enemy.fireIn -= dt;
      if (enemy.fireIn <= 0 && enemy.y > 48 && enemy.y < 315 && enemy.y < this.player.y - 140) {
        const speed = 151 + 11 * this.sectorIndex + 6 * this.wave;
        if (enemy.carrier) this.shootAtPlayer(enemy.x, enemy.y + 15, speed);
        else this.fireFan(enemy.x, enemy.y + 15, 1, speed, Math.sin(enemy.seed) * 0.24);
        enemy.fireIn = enemy.carrier ? 2.37 : 2.74;
      }
    }
    this.enemies = this.enemies.filter(enemy => enemy.y <= Flight.height + enemy.size);
    if (this.boss) this.updateBoss(dt);
  }

  showBossBriefing() {
    this.phase = "briefing";
    this.events.push({ type: "briefing" });
  }

  beginBoss(restore = false) {
    if (this.phase !== "briefing" && !restore) return;
    if (!restore) this.bossLoadout = this.lines;
    const hard = this.hardBoss;
    const hp = Math.round(this.tune.hp * (hard ? 1.47 : 1));
    this.clearArena();
    this.player.shield = 2.4;
    this.boss = {
      x: 240, y: -62, age: 0, hp, maxHp: hp, hard,
      fireIn: 2.55, volley: 0,
    };
    this.phase = "flight";
  }

  updateBoss(dt) {
    const boss = this.boss;
    const { pattern, fan, cadence } = this.tune;
    boss.age += dt;
    boss.y = Math.min(125, boss.y + 138 * dt);
    const stride = (boss.hard ? 0.77 : 0.66) + this.sectorIndex * 0.11;
    boss.x = 240 + Math.sin(boss.age * stride) * (102 + this.sectorIndex * 7);
    boss.fireIn -= dt;
    if (boss.fireIn > 0 || boss.y < 96) return;

    const speed = (boss.hard ? 208 : 164) + this.sectorIndex * 14;
    const count = fan + (boss.hard ? 2 : 0);
    const sweep = Math.sin(boss.volley * 0.88) * 0.44;
    const tilt = pattern === "sweep" ? sweep : Math.sin(boss.volley * 1.48) * 0.17;
    if (pattern === "cross" && boss.volley % 2 === 0) {
      this.fireFan(boss.x - 34, boss.y + 26, 3, speed, 0.2);
      this.fireFan(boss.x + 34, boss.y + 26, 3, speed, -0.2);
    } else {
      this.fireFan(boss.x, boss.y + 30, count, speed, tilt);
    }
    if (boss.hard || (pattern === "flagship" && boss.volley % 2 === 1)) {
      this.shootAtPlayer(boss.x, boss.y + 35, speed + 31);
    }
    boss.volley += 1;
    const rest = boss.volley % 3 === 0 ? (boss.hard ? 0.58 : 1.45) : 0;
    boss.fireIn = cadence * (boss.hard ? 0.74 : 1) + rest;
  }

  fireFan(x, y, count, speed, tilt) {
    for (let i = 0; i < count; i += 1) {
      const spread = i - (count - 1) / 2;
      const angle = spread * 0.218 + tilt;
      this.hostile.push({
        x: x + spread * 9, y,
        vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, radius: 7, aimed: false,
      });
    }
  }

  shootAtPlayer(x, y, speed) {
    const angle = Math.atan2(this.player.x - x, Math.max(75, this.player.y - y));
    this.hostile.push({ x, y, vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, radius: 6, aimed: true });
  }

  updateShots(dt) {
    for (const shot of this.shots) {
      shot.x += shot.vx * dt;
      shot.y -= 562 * dt;
      const enemy = this.enemies.find(item => item.hp > 0 && Math.abs(item.x - shot.x) < item.size
        && Math.abs(item.y - shot.y) < item.size);
      if (enemy) {
        shot.spent = true;
        enemy.hp -= 1;
        if (!enemy.hp) this.destroyEnemy(enemy);
        continue;
      }
      const boss = this.boss;
      if (!boss || boss.hp <= 0 || boss.y < 66 || Math.abs(boss.x - shot.x) >= 57
        || Math.abs(boss.y - shot.y) >= 32) continue;
      shot.spent = true;
      boss.hp = Math.max(0, boss.hp - (shot.single && !boss.hard ? 2 : 1));
      if (boss.hp === 0) this.finishBoss();
      else if (boss.hp % 6 === 0) this.burst(shot.x, shot.y, "gold", 0.23);
    }
    this.shots = this.shots.filter(shot => !shot.spent && shot.y > -10 && shot.x > -15 && shot.x < Flight.width + 15);
    this.enemies = this.enemies.filter(enemy => enemy.hp > 0);
  }

  finishBoss() {
    this.burst(this.boss.x, this.boss.y, "gold", 1.1);
    this.history.push(this.sectorCorrect);
    this.phase = this.sectorIndex === lessonRoute.length - 1 ? "won" : "sector-clear";
    this.events.push({ type: this.phase });
  }

  nextSector() {
    if (this.phase !== "sector-clear") return;
    this.setSector(this.sectorIndex + 1);
    this.phase = "flight";
    this.events.push({ type: "sector" });
  }

  destroyEnemy(enemy) {
    this.burst(enemy.x, enemy.y, enemy.carrier ? "aqua" : "gold");
    if (enemy.carrier) {
      this.pickups.push({ x: enemy.x, y: enemy.y, age: 0, held: 0 });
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
    if (this.phase === "flight" && this.enemies.some(enemy => near(enemy, player, enemy.size + 5))) {
      this.hit();
    }
    this.hostile = this.hostile.filter(bullet => !bullet.spent && bullet.y < Flight.height + 15
      && bullet.x > -19 && bullet.x < Flight.width + 19);
  }

  hit() {
    const { player } = this;
    if (this.phase !== "flight" || player.shield > 0) return;
    this.lives -= 1;
    this.lines = 1;
    player.shield = 1.85;
    this.burst(player.x, player.y, "red", 0.62);
    if (this.lives === 0) {
      this.phase = "lost";
      this.events.push({ type: "lost" });
    } else {
      this.events.push({ type: "hit" });
    }
  }

  updatePickups(dt) {
    if (this.phase !== "flight") return;
    for (const pickup of this.pickups) {
      pickup.age += dt;
      if (pickup.y < 508) pickup.y += (pickup.y < 364 ? 123 : 80) * dt;
      else if ((pickup.held += dt) > 2.05) pickup.y += 87 * dt;
      if (pickup.y > 421 && Math.abs(pickup.x - this.player.x) < 62) {
        pickup.x += clamp(this.player.x - pickup.x, -110 * dt, 110 * dt);
      }
    }
    this.pickups = this.pickups.filter(pickup => pickup.y < Flight.height + 15);
    const caught = this.pickups.findIndex(pickup => near(pickup, this.player, 31));
    if (caught < 0 || this.sectorAnswers >= QUESTIONS_PER_SECTOR) return;
    this.pickups.splice(caught, 1);
    this.openQuestion("pickup");
  }

  openQuestion(source) {
    this.pending = source;
    this.phase = "quiz";
    this.events.push({ type: "quiz" });
  }

  answer(correct) {
    if (this.phase !== "quiz") return null;
    this.phase = "answer";
    const newLine = correct && this.pending === "pickup" && this.lines < Flight.maxLines;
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
    if (this.phase !== "answer") return;
    const source = this.pending;
    this.pending = null;
    if (source === "station") {
      if (this.sectorAnswers < QUESTIONS_PER_SECTOR) this.openQuestion("station");
      else this.showBossBriefing();
      return;
    }
    this.player.shield = Math.max(this.player.shield, 0.70);
    this.phase = "flight";
  }

  retry() {
    if (this.phase !== "lost") return;
    this.lives = Flight.startsWithLives;
    this.lines = 1;
    if (this.boss) {
      this.lines = this.bossLoadout;
      this.beginBoss(true);
      return;
    }
    const nextQuestionVersion = this.questionVersion + 1;
    this.correct -= this.sectorCorrect;
    this.setSector(this.sectorIndex);
    this.questionVersion = nextQuestionVersion;
    this.streak = 0;
    this.phase = "flight";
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
