class Flight {
  static width = 480;
  static height = 640;
  static waves = 3;
  static standardBossAt = 5;
  static lifeStreak = 5;

  constructor() {
    this.reset();
  }

  reset() {
    this.phase = "ready";
    this.wave = 1;
    this.spawned = 0;
    this.spawnIn = 0.7;
    this.elapsed = 0;
    this.distance = 0;
    this.lives = 3;
    this.lines = 1;
    this.correct = 0;
    this.attempts = 0;
    this.streak = 0;
    this.kills = 0;
    this.player = { x: 240, y: 554, reload: 0, shield: 0 };
    this.enemies = [];
    this.shots = [];
    this.hostile = [];
    this.pickups = [];
    this.effects = [];
    this.events = [];
    this.boss = null;
  }

  start() {
    if (this.phase === "ready") this.phase = "flight";
  }

  pause() {
    if (this.phase === "flight") this.phase = "paused";
  }

  resume() {
    if (this.phase === "answer") this.player.shield = Math.max(this.player.shield, 0.78);
    if (this.phase === "paused" || this.phase === "answer") this.phase = "flight";
  }

  update(dt, input) {
    if (this.phase !== "flight") return;
    this.elapsed += dt;
    this.distance = (this.distance + dt * (this.boss ? 13 : 43)) % 608;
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
    let dx = x;
    let dy = y;
    let distance = Infinity;
    if (target) {
      dx = target.x - player.x;
      dy = target.y - player.y;
      distance = Math.hypot(dx, dy);
    }
    const magnitude = Math.hypot(dx, dy) || 1;
    const travel = Math.min(distance, 310 * dt);
    player.x = clamp(player.x + (dx / magnitude) * travel, 22, Flight.width - 22);
    player.y = clamp(player.y + (dy / magnitude) * travel, 240, Flight.height - 32);
    player.shield = Math.max(0, player.shield - dt);
    player.reload -= dt;
    if (fire && player.reload <= 0) {
      const offsets = this.lines === 2 ? [-17, 17] : [0];
      for (const offset of offsets) this.shots.push({ x: player.x + offset, y: player.y - 21 });
      player.reload = this.lines === 2 ? 0.16 : 0.20;
    }
  }

  advanceMission(dt) {
    if (this.phase !== "flight" || this.boss) return;
    if (this.spawned < 7) {
      this.spawnIn -= dt;
      if (this.spawnIn <= 0) this.spawnWaveEnemy();
      return;
    }
    if (this.enemies.length || this.pickups.length) return;
    if (this.wave === Flight.waves) {
      this.phase = "briefing";
      this.events.push({ type: "boss" });
      return;
    }
    this.wave += 1;
    this.spawned = 0;
    this.spawnIn = 1.7;
    this.events.push({ type: "wave" });
  }

  spawnWaveEnemy() {
    const positions = [
      [242, 98, 372, 185, 312, 110, 280],
      [123, 358, 241, 330, 145, 383, 234],
      [342, 151, 258, 114, 350, 222, 400],
    ];
    const slot = this.spawned;
    const carrier = slot === 1 || slot === 4;
    const x = positions[this.wave - 1][slot];
    this.enemies.push({
      x, anchor: x, y: -31, age: 0, seed: slot * 1.8,
      carrier, hp: carrier ? 3 : slot > 3 && this.wave > 1 ? 2 : 1,
      size: carrier ? 27 : 21,
      fireIn: carrier ? 2.6 : 1.65 + (slot % 3) * 0.36,
    });
    this.spawned += 1;
    this.spawnIn = 1.52 - 0.13 * (this.wave - 1);
  }

  updateEnemies(dt) {
    for (const enemy of this.enemies) {
      enemy.age += dt;
      enemy.x = enemy.anchor + Math.sin(enemy.age * 1.38 + enemy.seed) * (enemy.carrier ? 26 : 43);
      enemy.y += (enemy.carrier ? 57 : 98 + this.wave * 7) * dt;
      if (enemy.carrier && enemy.y > 340) enemy.y += 55 * dt;
      enemy.fireIn -= dt;
      if (enemy.fireIn <= 0 && enemy.y > 48 && enemy.y < 427 && enemy.y < this.player.y - 55) {
        this.shootAtPlayer(enemy.x, enemy.y + 17, 160 + 22 * this.wave);
        enemy.fireIn = enemy.carrier ? 1.9 : 2.35;
      }
    }
    this.enemies = this.enemies.filter(enemy => enemy.y <= Flight.height + enemy.size);
    if (this.boss) this.updateBoss(dt);
  }

  beginBoss() {
    if (this.phase !== "briefing") return;
    const hard = this.correct < Flight.standardBossAt;
    const hp = hard ? 78 : 47;
    this.boss = { x: 240, y: -68, age: 0, hp, maxHp: hp, hard, fireIn: 2.5, volley: 0 };
    this.hostile = [];
    this.shots = [];
    this.player.shield = 1.35;
    this.phase = "flight";
  }

  updateBoss(dt) {
    const boss = this.boss;
    boss.age += dt;
    boss.y = Math.min(124, boss.y + 145 * dt);
    boss.x = 240 + Math.sin(boss.age * (boss.hard ? 0.89 : 0.68)) * (boss.hard ? 138 : 119);
    boss.fireIn -= dt;
    if (boss.fireIn > 0 || boss.y < 96) return;

    const speed = boss.hard ? 233 : 180;
    const count = boss.hard ? 7 : 5;
    const tilt = Math.sin(boss.volley * 1.8) * 0.21;
    for (let i = 0; i < count; i += 1) {
      const angle = (i - (count - 1) / 2) * 0.226 + tilt;
      this.hostile.push({
        x: boss.x + (i - (count - 1) / 2) * 11, y: boss.y + 31,
        vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, radius: 7, aimed: false,
      });
    }
    if (boss.hard) this.shootAtPlayer(boss.x, boss.y + 40, 265);
    boss.volley += 1;
    boss.fireIn = boss.hard ? 0.92 : 1.36;
  }

  shootAtPlayer(x, y, speed) {
    const angle = Math.atan2(this.player.x - x, Math.max(75, this.player.y - y));
    this.hostile.push({ x, y, vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, radius: 6, aimed: true });
  }

  updateShots(dt) {
    for (const shot of this.shots) {
      shot.y -= 540 * dt;
      const enemy = this.enemies.find(item => item.hp > 0 && Math.abs(item.x - shot.x) < item.size
        && Math.abs(item.y - shot.y) < item.size);
      if (enemy) {
        shot.spent = true;
        enemy.hp -= 1;
        if (enemy.hp === 0) this.destroyEnemy(enemy);
        continue;
      }
      const boss = this.boss;
      if (!boss || boss.hp <= 0 || boss.y < 65 || Math.abs(boss.x - shot.x) >= 57
        || Math.abs(boss.y - shot.y) >= 32) continue;
      shot.spent = true;
      boss.hp -= 1;
      if (boss.hp === 0) {
        this.phase = "won";
        this.burst(boss.x, boss.y, "gold", 1.3);
        this.events.push({ type: "won" });
      } else if (boss.hp % 4 === 0) {
        this.burst(shot.x, shot.y, "gold", 0.23);
      }
    }
    this.shots = this.shots.filter(shot => !shot.spent && shot.y > -10);
    this.enemies = this.enemies.filter(enemy => enemy.hp > 0);
  }

  destroyEnemy(enemy) {
    this.kills += 1;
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
      if (near(bullet, player, 9 + bullet.radius)) {
        bullet.spent = true;
        this.hit();
        if (this.phase !== "flight") break;
      }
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
    player.shield = 1.65;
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
      const y = pickup.y;
      if (y < 508) pickup.y += (y < 370 ? 118 : 73) * dt;
      else if ((pickup.held += dt) > 2.0) pickup.y += 85 * dt;
      if (pickup.y > 448 && Math.abs(pickup.x - this.player.x) < 58) {
        pickup.x += clamp(this.player.x - pickup.x, -105 * dt, 105 * dt);
      }
    }
    this.pickups = this.pickups.filter(pickup => pickup.y < Flight.height + 15);
    const caught = this.pickups.findIndex(pickup => near(pickup, this.player, 31));
    if (caught >= 0) {
      this.pickups.splice(caught, 1);
      this.phase = "quiz";
      this.events.push({ type: "quiz", index: this.attempts });
    }
  }

  answer(correct) {
    if (this.phase !== "quiz") return 0;
    this.attempts += 1;
    this.phase = "answer";
    if (!correct) {
      this.streak = 0;
      return 0;
    }
    this.correct += 1;
    this.lines = 2;
    this.streak += 1;
    if (this.streak % Flight.lifeStreak !== 0) return 0;
    this.lives += 1;
    return 1;
  }

  burst(x, y, color, time = 0.48) {
    this.effects.push({ x, y, color, time, duration: time });
  }

  advanceEffects(dt) {
    for (const effect of this.effects) effect.time -= dt;
    this.effects = this.effects.filter(effect => effect.time > 0);
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function near(a, b, radius) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= radius ** 2;
}
