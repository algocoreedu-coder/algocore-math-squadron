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

const colors = {
  player: ["#0b2436", "#409eae", "#c6fff1", "#174968", "#7ae9ed", "#ffe493"],
  regular: ["#321939", "#b54868", "#ffac9f", "#772d57", "#ffcead", "#fff18d"],
  carrier: ["#1a3b39", "#93a34c", "#fff298", "#657939", "#ffc775", "#dffcb0"],
  boss: ["#191d3b", "#754f9a", "#cdbde9", "#442b67", "#deabff", "#ffbe66"],
  hard: ["#281c36", "#a74c62", "#fde394", "#65476d", "#ff94ad", "#ffe998"],
};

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

class FlightView {
  constructor(canvas) {
    this.ctx = canvas.getContext("2d");
    this.ocean = new Image();
    this.ocean.src = "OCEAN_DATA";
    this.sprites = {
      player: sprite(airframe, colors.player),
      regular: sprite(airframe, colors.regular),
      carrier: sprite(airframe, colors.carrier),
      boss: sprite(bossFrame, colors.boss),
      hard: sprite(bossFrame, colors.hard),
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
    if (this.ocean.complete && this.ocean.naturalWidth) {
      const offset = reducedMotion ? 0 : Math.round(flight.distance);
      for (let y = offset - 608; y < H; y += 608) {
        ctx.drawImage(this.ocean, 0, y, W, 608);
      }
    } else {
      ctx.fillStyle = "#185980";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = this.shade;
    ctx.fillRect(0, 0, W, H);
    this.drawRoute();
    if (flight.phase === "ready") {
      this.drawAircraft("carrier", 240, 129, 76, true);
      this.drawAircraft("regular", 129, 187, 56, true);
      this.drawAircraft("regular", 351, 187, 56, true);
    }
    for (const item of flight.enemies) {
      this.drawAircraft(item.carrier ? "carrier" : "regular", item.x, item.y, item.carrier ? 61 : 49, true);
      if (item.carrier) this.label("×2", item.x, item.y - 29);
    }
    if (flight.boss?.hp > 0) {
      this.drawAircraft(flight.boss.hard ? "hard" : "boss", flight.boss.x, flight.boss.y, 147, true);
    }
    for (const bullet of flight.hostile) this.drawHostile(bullet);
    for (const shot of flight.shots) this.drawShot(shot);
    for (const pickup of flight.pickups) this.drawPickup(pickup, reducedMotion);
    for (const effect of flight.effects) this.drawEffect(effect, reducedMotion);
    if (flight.lives > 0) this.drawPlayer(flight.player, flight.lines);
  }

  drawRoute() {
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
  }

  drawAircraft(type, x, y, width, inverted = false) {
    const { ctx } = this;
    const model = this.sprites[type];
    const height = Math.round(width * model.height / model.width);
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

  drawPlayer(player, lines) {
    const { ctx } = this;
    if (player.shield > 0) {
      ctx.beginPath();
      ctx.arc(player.x, player.y, 37, 0, Math.PI * 2);
      ctx.fillStyle = "#4bd3e826";
      ctx.strokeStyle = "#b0fff0df";
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    }
    this.drawAircraft("player", player.x, player.y, 70);
    if (lines === 2) {
      ctx.fillStyle = "#fff4ab";
      ctx.fillRect(player.x - 19, player.y - 13, 5, 6);
      ctx.fillRect(player.x + 14, player.y - 13, 5, 6);
    }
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
    ctx.fillStyle = "#542341";
    ctx.fillRect(bullet.x - radius - 1, bullet.y - radius - 1, radius * 2 + 2, radius * 2 + 2);
    ctx.fillStyle = bullet.aimed ? "#ff9677" : "#ff69af";
    ctx.fillRect(bullet.x - radius + 1, bullet.y - radius + 1, radius * 2 - 2, radius * 2 - 2);
    ctx.fillStyle = "#ffecd9";
    ctx.fillRect(bullet.x - 2, bullet.y - 3, 4, 4);
  }

  label(text, x, y) {
    const { ctx } = this;
    ctx.fillStyle = "#122740";
    ctx.fillRect(x - 15, y - 10, 30, 17);
    ctx.fillStyle = "#ffdf87";
    ctx.font = "bold 13px Consolas, monospace";
    ctx.fillText(text, x, y - 1);
  }

  drawPickup(pickup, reducedMotion) {
    const { ctx } = this;
    const shift = reducedMotion ? 0 : Math.sin(pickup.age * 7) * 3;
    const x = pickup.x;
    const y = pickup.y + shift;
    ctx.strokeStyle = "#fff59ba8";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 21, y - 21, 42, 42);
    ctx.fillStyle = "#ffa64b";
    ctx.fillRect(x - 16, y - 16, 32, 32);
    ctx.fillStyle = "#20354b";
    ctx.fillRect(x - 13, y - 13, 26, 26);
    ctx.fillStyle = "#fff3b1";
    ctx.font = "bold 17px Consolas, monospace";
    ctx.fillText("×2", x, y + 1);
  }

  drawEffect(effect, reducedMotion) {
    const { ctx } = this;
    const ratio = 1 - effect.time / effect.duration;
    const color = { gold: "#ffdb89", aqua: "#a8ffe3", red: "#ff9f98" }[effect.color];
    const radius = reducedMotion ? 15 : 6 + ratio * 42;
    ctx.save();
    ctx.globalAlpha = (1 - ratio) * 0.88;
    ctx.fillStyle = color;
    for (let i = 0; i < 8; i += 1) {
      const angle = (i * Math.PI) / 4;
      ctx.fillRect(effect.x + Math.cos(angle) * radius - 2, effect.y + Math.sin(angle) * radius - 2, 5, 5);
    }
    ctx.restore();
  }
}
