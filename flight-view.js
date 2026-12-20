// Original pixel silhouettes. Each character is one pixel in the local palette.
const airframe = [
  "........01210........",
  "........01210........",
  ".......0122210.......",
  ".......0134310.......",
  ".......0134310.......",
  "......001343100......",
  ".....01111311110.....",
  "...001221121122100...",
  ".0012222112112222100.",
  "011222111121111222110",
  "012511001121100115210",
  "00100...01210...00100",
  ".......0012100.......",
  "......012121210......",
  "......011111110......",
  ".........050.........",
];
const scoutFrame = [
  "........0........",
  ".......010.......",
  ".......020.......",
  ".......030.......",
  ".......040.......",
  "......01310......",
  ".....0013100.....",
  "....012131210....",
  "...01111311110...",
  "..0122113112210..",
  ".012210131012210.",
  "01210001310001210",
  "...0...010...0...",
  "......01110......",
  ".....0121210.....",
  ".......050.......",
];
const bossFrame = [
  "..............05550..............",
  ".............0522250.............",
  ".............0122210.............",
  "...........00123432100...........",
  "......000001112343211100000......",
  ".....01120111123432111102110.....",
  "....0122200111134311110022210....",
  "..00122211111113431111111222100..",
  "001222221122211343112221122222100",
  "011222211125211121112521112222110",
  "012251111114111121111411111522210",
  "000010001113111121111311100010000",
  ".........013011121110310.........",
  ".........010011121110010.........",
  ".............0122210.............",
  "............012222210............",
  "...........01111111110...........",
  ".............0000000.............",
];

const bossSilhouettes = {
  twin: [
    [4, 5, 6, 2, 0], [6, 3, 2, 2, 2], [3, 8, 9, 8, 0], [4, 9, 7, 6, 1], [6, 9, 3, 6, 2],
    [5, 17, 6, 4, 0], [6, 20, 4, 3, 5], [11, 11, 7, 3, 3], [15, 11, 2, 2, 4],
  ],
  dragon: [
    [1, 10, 7, 4, 0], [2, 11, 7, 2, 1], [4, 9, 3, 2, 2], [6, 7, 4, 5, 0], [7, 8, 3, 4, 1],
    [8, 5, 5, 5, 3], [9, 5, 2, 2, 2], [10, 15, 6, 5, 1], [12, 18, 5, 3, 0], [13, 19, 2, 4, 5],
    [19, 17, 3, 6, 3], [20, 21, 1, 3, 5],
  ],
  flagship: [
    [0, 9, 16, 9, 0], [1, 10, 15, 7, 1], [2, 10, 13, 2, 2], [4, 7, 8, 2, 1],
    [4, 6, 3, 2, 4], [9, 7, 2, 2, 4], [4, 18, 6, 3, 0], [5, 20, 4, 2, 5],
    [14, 17, 4, 4, 0], [15, 20, 2, 3, 5], [17, 3, 5, 3, 0], [18, 2, 3, 3, 2],
  ],
};

const colors = {
  player: ["#0b2436", "#409eae", "#c6fff1", "#174968", "#7ae9ed", "#ffe493"],
  scout: ["#321939", "#b54868", "#ffac9f", "#772d57", "#ffd2c0", "#fff18d"],
  escort: ["#1b2543", "#8262a6", "#c6b9f9", "#534477", "#dff7f9", "#ffb47d"],
  carrier: ["#273a38", "#c19a4e", "#fff298", "#82622c", "#daffe5", "#fcab68"],
  manta: ["#191d3b", "#754f9a", "#cdbde9", "#442b67", "#deabff", "#ffbe66"],
  twin: ["#18233d", "#4679ab", "#9ddcf6", "#364578", "#c6feef", "#fbde85"],
  dragon: ["#22293d", "#7b8551", "#dbe49b", "#45736a", "#c4fff1", "#ffd486"],
  flagship: ["#152743", "#406b9b", "#badff1", "#43577f", "#b5fcfc", "#fff190"],
};

const terrainStyles = [
  { mirror: false, shift: 0, tint: "#05406820", water: "#79c7ce", landmarks: [] },
  { mirror: true, shift: 76, tint: "#006d5646", water: "#9dd6ad", landmarks: [[11, 35, "shoal"], [165, 194, "shoal"], [17, 137, "beacon"]] },
  { mirror: false, shift: 143, tint: "#1b285f48", water: "#9aa7da", landmarks: [[10, 67, "shoal"], [166, 108, "shoal"], [154, 206, "shoal"], [26, 187, "beacon"]] },
  { mirror: true, shift: 24, tint: "#50385353", water: "#ffd1ab", landmarks: [[29, 45, "beacon"], [156, 156, "beacon"], [10, 205, "shoal"]] },
];
const bossTypes = ["manta", "twin", "dragon", "flagship"];

function sprite(rows, palette) {
  const image = document.createElement("canvas");
  image.width = rows[0].length;
  image.height = rows.length;
  const ctx = image.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel === ".") return;
    ctx.fillStyle = palette[Number(pixel)];
    ctx.fillRect(x, y, 1, 1);
  }));
  return image;
}

function bossSprite(type) {
  const palette = colors[type];
  const core = sprite(bossFrame, palette);
  if (!bossSilhouettes[type]) return core;
  const image = document.createElement("canvas");
  image.width = 42;
  image.height = 25;
  const ctx = image.getContext("2d");
  ctx.drawImage(core, Math.floor((image.width - core.width) / 2), 3);
  for (const [x, y, width, height, color] of bossSilhouettes[type]) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, width, height);
    ctx.fillRect(image.width - x - width, y, width, height);
  }
  return image;
}

function enemySprite(kind) {
  const palette = colors[kind];
  if (kind === "scout") return sprite(scoutFrame, palette);
  const image = document.createElement("canvas");
  image.width = kind === "carrier" ? 25 : 23;
  image.height = 18;
  const ctx = image.getContext("2d");
  const core = sprite(airframe, palette);
  ctx.drawImage(core, (image.width - core.width) / 2, 1);
  const details = kind === "carrier" ? [
    [0, 9, 6, 5, 0], [1, 10, 5, 3, 1], [2, 10, 3, 1, 2],
    [5, 5, 4, 10, 0], [6, 6, 2, 8, 2], [5, 15, 4, 2, 5],
  ] : [
    [0, 5, 3, 8, 0], [1, 6, 2, 6, 2], [3, 8, 4, 5, 3], [5, 12, 3, 3, 4],
  ];
  for (const [x, y, width, height, color] of details) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, width, height);
    ctx.fillRect(image.width - x - width, y, width, height);
  }
  return image;
}

function terrainLandmark(ctx, x, y, type, water) {
  ctx.save();
  ctx.translate(x, y);
  // Low-resolution landmarks share the route image's pixel grid.
  if (type === "shoal") {
    ctx.fillStyle = "#a2c4ab66";
    ctx.fillRect(-9, -3, 18, 6);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.fillStyle = water;
    ctx.fillRect(-6, -2, 12, 4);
    ctx.fillRect(-3, -4, 6, 8);
    ctx.fillStyle = "#586f55";
    ctx.fillRect(-3, -1, 6, 2);
    ctx.fillRect(-2, -2, 4, 4);
  } else {
    ctx.fillStyle = "#b9bd8680";
    ctx.fillRect(-8, -5, 16, 10);
    ctx.fillStyle = "#576766";
    ctx.fillRect(-6, -3, 12, 6);
    ctx.fillStyle = "#1b3a51";
    ctx.fillRect(-5, -2, 10, 4);
    ctx.fillStyle = "#8598a3";
    ctx.fillRect(-3, -7, 6, 11);
    ctx.fillStyle = "#344759";
    ctx.fillRect(-3, -7, 2, 11);
    ctx.fillStyle = "#e3bf8d";
    ctx.fillRect(-2, -7, 4, 3);
  }
  ctx.restore();
}

class FlightView {
  constructor(canvas) {
    this.ctx = canvas.getContext("2d");
    this.ocean = new Image();
    this.ocean.src = "OCEAN_DATA";
    this.terrain = null;
    this.sprites = {
      player: sprite(airframe, colors.player),
      scout: enemySprite("scout"),
      escort: enemySprite("escort"),
      carrier: enemySprite("carrier"),
      manta: bossSprite("manta"),
      twin: bossSprite("twin"),
      dragon: bossSprite("dragon"),
      flagship: bossSprite("flagship"),
    };
    const H = Flight.height;
    this.shade = this.ctx.createLinearGradient(0, 0, 0, H);
    this.shade.addColorStop(0, "#061c35a5");
    this.shade.addColorStop(0.44, "#092c520d");
    this.shade.addColorStop(1, "#0b183664");
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.imageSmoothingEnabled = false;
  }

  paint(flight, reducedMotion) {
    const { ctx } = this;
    const W = Flight.width;
    const H = Flight.height;
    this.drawTerrain(flight, reducedMotion);
    ctx.fillStyle = this.shade;
    ctx.fillRect(0, 0, W, H);
    this.drawRoute(flight.minY);
    if (flight.boss?.warning > 0) this.drawBossWarning(flight.boss);
    if (flight.phase === "ready") {
      this.drawAircraft("carrier", 240, 129, 76, true);
      this.drawAircraft("scout", 129, 187, 49, true);
      this.drawAircraft("escort", 351, 187, 56, true);
    }
    for (const item of flight.enemies) this.drawEnemy(item);
    if (flight.boss?.hp > 0) {
      const boss = flight.boss;
      const width = boss.hitHalfWidth * 2;
      const height = boss.hitHalfHeight * 2;
      if (boss.hard || boss.assisted) this.drawBossHalo(boss, width, height);
      this.drawAircraft(bossTypes[flight.sectorIndex], boss.x, boss.y, width, true, height);
    }
    for (const shot of flight.shots) this.drawShot(shot);
    for (const pickup of flight.pickups) this.drawPickup(pickup, flight.profile.pickupRadius, reducedMotion);
    for (const effect of flight.effects) this.drawEffect(effect, reducedMotion);
    for (const bullet of flight.hostile) this.drawHostile(bullet);
    if (flight.lives > 0) this.drawPlayer(flight.player, flight.lines);
    if (flight.training) this.drawTraining(flight);
  }

  buildTerrain() {
    const width = 180;
    const height = 228;
    return terrainStyles.map(style => {
      const tile = document.createElement("canvas");
      tile.width = width;
      tile.height = height;
      const ctx = tile.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      if (style.mirror) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(this.ocean, 0, style.shift - height, width, height);
      ctx.drawImage(this.ocean, 0, style.shift, width, height);
      ctx.restore();
      ctx.fillStyle = style.tint;
      ctx.fillRect(0, 0, width, height);
      for (const [x, y, type] of style.landmarks) terrainLandmark(ctx, x, y, type, style.water);
      return tile;
    });
  }

  drawTerrain(flight, reducedMotion) {
    const { ctx } = this;
    if (this.ocean.complete && this.ocean.naturalWidth) {
      if (!this.terrain) this.terrain = this.buildTerrain();
      const tile = this.terrain[flight.sectorIndex];
      const offset = reducedMotion ? 0 : Math.round(flight.distance);
      for (let y = offset - 608; y < Flight.height; y += 608) {
        ctx.drawImage(tile, 0, y, Flight.width, 608);
      }
    } else {
      ctx.fillStyle = "#185980";
      ctx.fillRect(0, 0, Flight.width, Flight.height);
    }
  }

  drawRoute(minY) {
    const { ctx } = this;
    ctx.strokeStyle = "#b0e6f138";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 14]);
    ctx.beginPath();
    ctx.moveTo(240, 68);
    ctx.lineTo(240, 612);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#d2f9ef99";
    for (const [x, y, dx, dy] of [[12, 20, 1, 1], [468, 20, -1, 1], [12, 620, 1, -1], [468, 620, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(x, y + dy * 18);
      ctx.lineTo(x, y);
      ctx.lineTo(x + dx * 18, y);
      ctx.stroke();
    }
    // Guide shows the player's upper travel boundary. Hazards can enter this area.
    ctx.strokeStyle = "#c5f0e690";
    ctx.setLineDash([6, 9]);
    ctx.beginPath();
    ctx.moveTo(11, minY);
    ctx.lineTo(Flight.width - 11, minY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#0f253bb8";
    ctx.fillRect(13, minY + 5, 86, 21);
    ctx.fillStyle = "#bdeee5";
    ctx.font = "bold 13px Consolas, monospace";
    ctx.fillText("VÙNG BAY ↓", 56, minY + 16);
  }

  drawAircraft(type, x, y, width, inverted = false, hitHeight) {
    const { ctx } = this;
    const model = this.sprites[type];
    const height = hitHeight ?? Math.round(width * model.height / model.width);
    const halfWidth = Math.round(width / 2);
    const halfHeight = Math.round(height / 2);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = "#091e386d";
    ctx.fillRect(-halfWidth + 4, 7, width - 3, height * 0.26);
    if (inverted) ctx.scale(1, -1);
    ctx.drawImage(model, -halfWidth, -halfHeight, width, height);
    ctx.restore();
  }

  drawEnemy(enemy) {
    const kind = enemy.kind || (enemy.carrier ? "carrier" : "scout");
    const width = enemy.size * 2 + 4;
    this.drawAircraft(kind, enemy.x, enemy.y, width, true);
    if (enemy.carrier) this.label("+", enemy.x, enemy.y - enemy.size - 10);
  }

  drawPlayer(player, lines) {
    const { ctx } = this;
    if (player.shield > 0) {
      ctx.beginPath();
      ctx.arc(player.x, player.y, 35, 0, Math.PI * 2);
      ctx.fillStyle = "#4bd3e818";
      ctx.strokeStyle = "#b0fff0e0";
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    }
    this.drawAircraft("player", player.x, player.y, 68);
    if (lines > 1) {
      ctx.fillStyle = "#fff4ab";
      for (const offset of laneOffsets[lines - 1]) {
        const x = player.x + offset * .79;
        ctx.fillRect(x - 2.5, player.y - 13, 5, 6);
      }
    }
    // Clear centre marker visualises the nine-pixel projectile hit radius.
    ctx.beginPath();
    ctx.arc(player.x, player.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#10223de0";
    ctx.strokeStyle = "#f2fff9";
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f7f4a6";
    ctx.fillRect(player.x - 2, player.y - 2, 4, 4);
  }

  drawBossHalo(boss, width, height) {
    const { ctx } = this;
    const { x, y } = boss;
    ctx.strokeStyle = boss.assisted ? "#b2fae2b0" : "#ffc98baa";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(x - width / 2 - 4, y - height / 2 - 4, width + 8, height + 8);
    ctx.setLineDash([]);
  }

  drawBossWarning(boss) {
    const { ctx } = this;
    ctx.save();
    for (const target of boss.warningTargets) {
      // Match the engine's projected origin/trajectory all the way to the bottom.
      if (target.vy <= 0) continue;
      const toBottom = (Flight.height + 15 - target.y) / target.vy;
      const endX = target.x + target.vx * toBottom;
      const endY = target.y + target.vy * toBottom;
      ctx.setLineDash([]);
      ctx.lineCap = "round";
      ctx.strokeStyle = "#f595574d";
      ctx.lineWidth = (target.radius + 9) * 2;
      ctx.beginPath();
      ctx.moveTo(target.x, target.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#ffe0a0d9";
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius + 2, 0, Math.PI * 2);
      ctx.fillStyle = "#ffe3a4";
      ctx.fill();
    }
    ctx.restore();
    const labelY = 194;
    ctx.fillStyle = "#4a2c43de";
    ctx.fillRect(156, labelY - 13, 168, 26);
    ctx.strokeStyle = "#ffc28a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(156, labelY - 13, 168, 26);
    ctx.fillStyle = "#fff1b4";
    ctx.font = "bold 14px Consolas, monospace";
    ctx.fillText("NÉ ĐƯỜNG ĐẠN !", 240, labelY);
  }

  drawShot(shot) {
    const { ctx } = this;
    ctx.fillStyle = "#ff9e41";
    ctx.fillRect(shot.x - 3, shot.y + 4, 6, 13);
    ctx.fillStyle = "#fff6aa";
    ctx.fillRect(shot.x - 2, shot.y, 4, 12);
  }

  drawHostile(bullet) {
    const { ctx } = this;
    const radius = bullet.radius;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, radius + 2, 0, Math.PI * 2);
    ctx.fillStyle = "#391e3f";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bullet.aimed ? "#ffac82" : "#ff7aa9";
    ctx.strokeStyle = "#fff4c8";
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff5e4";
    ctx.fillRect(bullet.x - 2, bullet.y - 1, 4, 2);
    ctx.fillRect(bullet.x - 1, bullet.y - 2, 2, 4);
  }

  label(text, x, y) {
    const { ctx } = this;
    ctx.fillStyle = "#122740f3";
    ctx.fillRect(x - 12, y - 10, 24, 20);
    ctx.strokeStyle = "#ffe28c";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x - 12, y - 10, 24, 20);
    ctx.fillStyle = "#ffdf87";
    ctx.font = "bold 17px Consolas, monospace";
    ctx.fillText(text, x, y);
  }

  drawPickup(pickup, catchRadius, reducedMotion) {
    const { ctx } = this;
    const shift = reducedMotion ? 0 : Math.round(Math.sin(pickup.age * 3.5) * 2);
    const x = pickup.x;
    const y = pickup.y;
    ctx.fillStyle = "#ffea9a15";
    ctx.strokeStyle = "#fff0acaa";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.arc(x, y, catchRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffcf75";
    ctx.fillRect(x - 18, y + shift - 18, 36, 36);
    ctx.fillStyle = "#25374a";
    ctx.fillRect(x - 14, y + shift - 14, 28, 28);
    ctx.fillStyle = "#ffcab4";
    ctx.fillRect(x - 14, y + shift + 10, 28, 4);
    ctx.fillStyle = "#fff3b1";
    ctx.font = "bold 22px Consolas, monospace";
    ctx.fillText("+", x, y + shift - 1);
  }

  drawEffect(effect, reducedMotion) {
    const { ctx } = this;
    const ratio = 1 - effect.time / effect.duration;
    const color = { gold: "#ffdb89", aqua: "#a8ffe3", red: "#ff9f98" }[effect.color];
    const radius = reducedMotion ? 15 : 6 + ratio * 28;
    ctx.save();
    ctx.globalAlpha = (1 - ratio) * 0.65;
    ctx.fillStyle = color;
    const particles = reducedMotion ? 4 : 8;
    for (let i = 0; i < particles; i += 1) {
      const angle = (i * Math.PI * 2) / particles;
      ctx.fillRect(effect.x + Math.cos(angle) * radius - 2, effect.y + Math.sin(angle) * radius - 2, 4, 4);
    }
    ctx.restore();
  }

  drawTraining(flight) {
    const { ctx } = this;
    const remaining = Math.max(0, Math.ceil(flight.trainingDuration - flight.trainingTime));
    ctx.fillStyle = "#102942ef";
    ctx.strokeStyle = "#a4f3dd";
    ctx.fillRect(16, 12, Flight.width - 32, 43);
    ctx.strokeRect(16, 12, Flight.width - 32, 43);
    ctx.fillStyle = "#c2ffe9";
    ctx.font = "bold 16px Consolas, monospace";
    ctx.fillText(`TẬP LÁI · ${remaining}s · KHÔNG MẤT MẠNG`, Flight.width / 2, 25);
    ctx.font = "bold 14px Consolas, monospace";
    const tip = flight.trainingTime < 10 ? "Di chuyển máy bay qua trái hoặc phải."
      : "Bay qua thẻ + để luyện cách nhặt vật phẩm.";
    ctx.fillStyle = "#eef7ff";
    ctx.fillText(tip, Flight.width / 2, 43);
  }
}
