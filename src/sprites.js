// Správce pixel-art spritů (32x32 px zvětšené na 48 px) s jednotnou paletou
window.PrijdteZitra = window.PrijdteZitra || {};

window.PrijdteZitra.Sprites = (function () {
  const SRC_SIZE = 32;
  const TILE_SIZE = 48;
  const cache = {};

  // Jednotná paleta barev pro celý úřad
  const P = {
    ol: "#0d1017", sh: "rgba(7, 9, 14, 0.42)",
    fl1: "#252b38", fl2: "#1d222d", flHi: "#2e3545", flGr: "#13171f",
    wlHi: "#636e87", wlTop: "#4f586e", wlMid: "#394050", wlDk: "#2c313f", wlBase: "#1f232e",
    wdDk: "#422717", wdMid: "#6b4328", wdHi: "#8f5c3a", bl: "#2a5440", blHi: "#396e55",
    ppSh: "#b5ad98", ppMid: "#dfd8c5", ppHi: "#f5f0e2", ink: "#3d4454",
    redDk: "#962424", red: "#c93838", redHi: "#eb5959",
    goldDk: "#9e701e", gold: "#d9a441", goldHi: "#f5cd73",
    grn: "#45b368", grnHi: "#7de09b",
    sk: "#e6bfa0", skSh: "#c29472",
    plDk: "#313a4d", plMid: "#4a5773", plHi: "#647494", hairDk: "#261d19",
    pnDk: "#594231", pnMid: "#85674e", pnHi: "#a38367", gy: "#d2d8e3", gySh: "#9aa2b3",
    gdDk: "#141f38", gdMid: "#23365e", gdHi: "#355085",
    mugSh: "#bab29e", mug: "#e8e2d0", mugHi: "#faf6ec", cof: "#522b16", cofHi: "#784426", stm: "rgba(224,234,245,0.75)",
    ckDk: "#9c6428", ckMid: "#cc8b41", ckHi: "#ebb065", choc: "#3b2011"
  };

  // Vykreslí seznam obdélníků [klíč_barvy, x, y, w, h]
  function paint(ctx, rects) {
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      ctx.fillStyle = P[r[0]] || r[0];
      ctx.fillRect(r[1], r[2], r[3] || 1, r[4] || 1);
    }
  }

  function drawFloor(ctx) {
    paint(ctx, [
      ["fl1", 0, 0, 16, 16], ["fl1", 16, 16, 16, 16],
      ["fl2", 16, 0, 16, 16], ["fl2", 0, 16, 16, 16],
      ["flHi", 1, 1, 13, 1], ["flHi", 1, 1, 1, 13], ["flHi", 17, 17, 13, 1], ["flHi", 17, 17, 1, 13],
      ["fl1", 21, 5, 2, 1], ["fl1", 5, 22, 2, 1], ["fl2", 8, 9, 2, 1], ["fl2", 24, 25, 2, 1],
      ["flGr", 0, 15, 32, 1], ["flGr", 15, 0, 1, 32], ["flGr", 0, 31, 32, 1], ["flGr", 31, 0, 1, 32]
    ]);
  }

  function drawWall(ctx) {
    paint(ctx, [
      ["wlTop", 0, 0, 32, 6], ["wlHi", 0, 0, 32, 2], ["ol", 0, 6, 32, 1],
      ["wlMid", 0, 7, 32, 17], ["wlDk", 2, 10, 9, 3], ["wlDk", 16, 9, 12, 3],
      ["wlDk", 6, 16, 11, 3], ["wlDk", 21, 17, 8, 3], ["wlTop", 3, 10, 4, 1], ["wlTop", 18, 9, 5, 1],
      ["ol", 0, 24, 32, 1], ["wlBase", 0, 25, 32, 5], ["wlDk", 0, 25, 32, 1], ["sh", 0, 30, 32, 2]
    ]);
  }

  function drawDesk(ctx) {
    paint(ctx, [
      ["sh", 2, 26, 28, 4], ["ol", 2, 4, 28, 23],
      ["wdMid", 3, 5, 26, 13], ["wdHi", 3, 5, 26, 2], ["wdDk", 3, 18, 26, 8], ["ol", 3, 18, 26, 1],
      ["wdMid", 5, 20, 8, 4], ["wdMid", 19, 20, 8, 4], ["gold", 8, 21, 2, 1], ["gold", 22, 21, 2, 1],
      ["bl", 10, 8, 12, 8], ["blHi", 10, 8, 12, 1],
      ["ppSh", 4, 8, 5, 7], ["ppMid", 4, 7, 5, 6], ["ppHi", 5, 7, 4, 4], ["ink", 5, 9, 3, 1],
      ["ppMid", 23, 9, 5, 6], ["ppHi", 23, 8, 4, 4], ["red", 24, 11, 3, 2]
    ]);
  }

  function drawPlayer(ctx, frame) {
    const b = frame ? 1 : 0;
    paint(ctx, [
      ["sh", 8, 27, 16, 3],
      ["ol", 10, 23 + (frame ? 0 : 1), 4, 5], ["ol", 17, 23 + (frame ? 1 : 0), 4, 5],
      ["ol", 8, 12 + b, 15, 13], ["plMid", 9, 13 + b, 13, 11], ["plDk", 17, 13 + b, 5, 11],
      ["plHi", 9, 13 + b, 6, 2], ["ppHi", 14, 13 + b, 3, 3], ["red", 15, 14 + b, 2, 6], ["redHi", 15, 14 + b, 1, 3],
      ["ol", 21, 17 + b, 7, 8], ["wdMid", 22, 18 + b, 5, 6], ["wdDk", 22, 21 + b, 5, 3], ["goldHi", 24, 19 + b, 1, 2],
      ["ol", 10, 4 + b, 11, 9], ["sk", 11, 6 + b, 9, 6], ["skSh", 18, 7 + b, 2, 5],
      ["hairDk", 10, 4 + b, 11, 3], ["plHi", 12, 4 + b, 4, 1], ["ol", 13, 8 + b, 2, 2], ["ol", 17, 8 + b, 2, 2]
    ]);
  }

  function drawLawyer(ctx, frame) {
    const b = frame ? 1 : 0;
    paint(ctx, [
      ["sh", 8, 27, 16, 3],
      ["ol", 10, 23 + (frame ? 0 : 1), 4, 5], ["ol", 17, 23 + (frame ? 1 : 0), 4, 5],
      ["ol", 8, 12 + b, 15, 13], ["wlDk", 9, 13 + b, 13, 11], ["ol", 16, 13 + b, 6, 11],
      ["wlHi", 9, 13 + b, 5, 2], ["ppHi", 13, 13 + b, 5, 3], ["goldHi", 15, 14 + b, 2, 6],
      ["ol", 21, 16 + b, 7, 9], ["gold", 22, 17 + b, 5, 7], ["red", 23, 19 + b, 3, 3],
      ["ol", 10, 4 + b, 11, 9], ["sk", 11, 6 + b, 9, 6], ["skSh", 18, 7 + b, 2, 5],
      ["hairDk", 10, 3 + b, 11, 4], ["goldHi", 11, 7 + b, 3, 2], ["goldHi", 16, 7 + b, 3, 2],
      ["ol", 12, 7 + b, 2, 2], ["ol", 17, 7 + b, 2, 2]
    ]);
  }

  function drawPensioner(ctx, frame) {
    const b = frame ? 1 : 0;
    paint(ctx, [
      ["sh", 8, 27, 16, 3],
      ["ol", 10, 23 + (frame ? 0 : 1), 4, 5], ["ol", 16, 23 + (frame ? 1 : 0), 4, 5],
      ["ol", 8, 13 + b, 14, 12], ["pnMid", 9, 14 + b, 12, 10], ["pnDk", 14, 14 + b, 3, 10],
      ["pnHi", 9, 14 + b, 5, 2], ["goldDk", 15, 16 + b, 1, 1], ["goldDk", 15, 19 + b, 1, 1],
      ["ol", 21, 14, 5, 14 - b], ["wdHi", 22, 15, 3, 2], ["wdMid", 23, 16, 2, 11 - b],
      ["ol", 9, 5 + b, 11, 9], ["sk", 10, 7 + b, 9, 6], ["skSh", 17, 8 + b, 2, 5],
      ["gy", 10, 5 + b, 9, 3], ["gySh", 9, 6 + b, 2, 3],
      ["ol", 11, 9 + b, 3, 2], ["ol", 15, 9 + b, 3, 2], ["ppHi", 12, 9 + b, 1, 1], ["ppHi", 16, 9 + b, 1, 1]
    ]);
  }

  function drawPlayerPensioner(ctx, frame) {
    const b = frame ? 1 : 0;
    paint(ctx, [
      ["sh", 8, 27, 16, 3],
      ["ol", 10, 23 + (frame ? 0 : 1), 4, 5], ["ol", 16, 23 + (frame ? 1 : 0), 4, 5],
      ["ol", 8, 13 + b, 14, 12], ["bl", 9, 14 + b, 12, 10], ["wlDk", 14, 14 + b, 3, 10],
      ["blHi", 9, 14 + b, 5, 2], ["goldHi", 15, 16 + b, 1, 1], ["goldHi", 15, 19 + b, 1, 1],
      ["ol", 7, 11 + b, 14, 3], ["red", 8, 12 + b, 12, 2], ["redHi", 8, 12 + b, 5, 1],
      ["red", 5, 13 + b, 3, 5], ["redDk", 5, 17 + b, 3, 1],
      ["ol", 21, 14, 5, 14 - b], ["goldHi", 22, 14, 3, 3], ["gold", 23, 16, 2, 11 - b], ["goldDk", 23, 25 - b, 2, 2],
      ["ol", 9, 5 + b, 11, 9], ["sk", 10, 7 + b, 9, 6], ["skSh", 17, 8 + b, 2, 5],
      ["ol", 8, 3 + b, 13, 4], ["plDk", 9, 4 + b, 11, 3], ["plMid", 9, 4 + b, 5, 1], ["goldHi", 16, 4 + b, 2, 2],
      ["ol", 11, 9 + b, 3, 2], ["ol", 15, 9 + b, 3, 2], ["goldHi", 11, 8 + b, 7, 1], ["ppHi", 12, 9 + b, 1, 1], ["ppHi", 16, 9 + b, 1, 1]
    ]);
  }

  function drawGuard(ctx, frame) {
    const b = frame ? 1 : 0;
    paint(ctx, [
      ["sh", 7, 27, 18, 3],
      ["ol", 9, 23 + (frame ? 0 : 1), 5, 5], ["ol", 17, 23 + (frame ? 1 : 0), 5, 5],
      ["ol", 7, 12 + b, 17, 13], ["gdMid", 8, 13 + b, 15, 11], ["gdDk", 17, 13 + b, 6, 11],
      ["gdHi", 8, 13 + b, 7, 2], ["ol", 8, 20 + b, 15, 2], ["goldHi", 14, 20 + b, 3, 2], ["goldHi", 18, 15 + b, 3, 3],
      ["ol", 4, 14 + b, 4, 11], ["wlTop", 5, 15 + b, 2, 9],
      ["ol", 10, 3 + b, 12, 10], ["sk", 11, 7 + b, 10, 5], ["skSh", 18, 7 + b, 3, 5],
      ["gdHi", 10, 3 + b, 12, 3], ["gdDk", 9, 6 + b, 14, 1], ["goldHi", 15, 4 + b, 2, 2],
      ["ol", 13, 9 + b, 2, 2], ["ol", 17, 9 + b, 2, 2]
    ]);
  }

  function drawForm(ctx) {
    paint(ctx, [
      ["sh", 6, 26, 21, 4], ["ol", 5, 3, 22, 26],
      ["ppMid", 6, 4, 20, 24], ["ppHi", 6, 4, 16, 20], ["ppSh", 23, 7, 3, 21], ["ppSh", 6, 26, 20, 2],
      ["ppSh", 22, 4, 4, 4], ["ol", 22, 7, 4, 1], ["ol", 22, 4, 1, 4],
      ["ink", 9, 8, 10, 2], ["ink", 9, 12, 13, 2], ["ink", 9, 16, 9, 2],
      ["redDk", 15, 19, 8, 6], ["red", 16, 20, 6, 4], ["ppHi", 18, 21, 2, 2]
    ]);
  }

  function drawBoost(ctx, name) {
    if (name === "coffee") {
      paint(ctx, [
        ["sh", 6, 26, 18, 4], ["ol", 6, 24, 17, 4], ["mugSh", 7, 25, 15, 2],
        ["ol", 8, 12, 14, 13], ["mug", 9, 13, 12, 11], ["mugHi", 10, 14, 4, 9], ["mugSh", 17, 14, 4, 10],
        ["ol", 22, 15, 4, 7], ["mug", 22, 16, 3, 5], ["ol", 22, 17, 2, 3],
        ["cof", 10, 14, 10, 3], ["cofHi", 11, 14, 6, 1],
        ["stm", 11, 7, 2, 4], ["stm", 17, 5, 2, 5], ["stm", 13, 5, 1, 2]
      ]);
    } else if (name === "cookie") {
      paint(ctx, [
        ["sh", 7, 25, 18, 4], ["ol", 9, 7, 14, 19], ["ol", 7, 9, 18, 15],
        ["ckMid", 8, 10, 16, 13], ["ckMid", 10, 8, 12, 17],
        ["ckHi", 10, 9, 9, 4], ["ckHi", 9, 11, 3, 7], ["ckDk", 13, 21, 9, 3], ["ckDk", 20, 13, 3, 9],
        ["choc", 11, 12, 3, 3], ["choc", 18, 11, 2, 3], ["choc", 14, 17, 3, 3], ["choc", 19, 18, 3, 2], ["choc", 10, 18, 2, 2]
      ]);
    } else if (name === "stamp") {
      paint(ctx, [
        ["sh", 7, 26, 18, 4], ["ol", 12, 4, 8, 12], ["ol", 11, 5, 10, 4],
        ["wdMid", 12, 6, 8, 3], ["wdHi", 13, 6, 3, 2], ["wdMid", 13, 9, 6, 6], ["wdHi", 14, 9, 2, 6], ["wdDk", 17, 9, 2, 6],
        ["ol", 11, 15, 10, 3], ["gold", 12, 16, 8, 2], ["goldHi", 13, 16, 3, 1],
        ["ol", 7, 18, 18, 9], ["wlTop", 8, 19, 16, 4], ["wlDk", 18, 19, 6, 4],
        ["red", 8, 23, 16, 3], ["redHi", 9, 23, 7, 1], ["redDk", 18, 23, 6, 3]
      ]);
    }
  }

  function drawBoss(ctx, frame) {
    const b = frame ? 1 : 0;
    paint(ctx, [
      ["sh", 6, 26, 20, 4],
      ["ol", 9, 23 + (frame ? 0 : 1), 6, 5], ["ol", 17, 23 + (frame ? 1 : 0), 6, 5],
      ["ol", 6, 10 + b, 20, 15], ["redDk", 7, 11 + b, 18, 13], ["red", 8, 12 + b, 8, 11], ["wlDk", 16, 12 + b, 8, 11],
      ["goldHi", 13, 11 + b, 6, 4], ["gold", 15, 14 + b, 2, 7], ["goldHi", 7, 18 + b, 18, 2],
      ["ol", 21, 14 + b, 8, 11], ["gold", 22, 15 + b, 6, 8], ["redHi", 24, 18 + b, 2, 3],
      ["ol", 9, 2 + b, 14, 10], ["sk", 10, 5 + b, 12, 6], ["skSh", 19, 5 + b, 3, 6],
      ["gy", 9, 2 + b, 14, 4], ["gySh", 8, 4 + b, 2, 4],
      ["goldHi", 11, 7 + b, 4, 3], ["goldHi", 17, 7 + b, 4, 3], ["ol", 12, 8 + b, 2, 1], ["ol", 18, 8 + b, 2, 1],
      ["ol", 13, 11 + b, 6, 1]
    ]);
  }

  function drawGoldStamp(ctx) {
    paint(ctx, [
      ["sh", 6, 26, 20, 4], ["ol", 11, 3, 10, 13], ["goldHi", 12, 4, 8, 4], ["gold", 13, 8, 6, 8],
      ["ol", 9, 15, 14, 3], ["goldHi", 10, 16, 12, 2],
      ["ol", 5, 18, 22, 10], ["gold", 6, 19, 20, 5], ["goldHi", 7, 20, 18, 2],
      ["red", 6, 24, 20, 3], ["redHi", 8, 24, 10, 1], ["goldHi", 14, 21, 4, 2]
    ]);
  }

  function drawElevator(ctx, isOpen) {
    paint(ctx, [
      ["sh", 3, 28, 26, 3], ["ol", 2, 2, 28, 28], ["wlTop", 3, 3, 26, 26], ["wlHi", 4, 4, 24, 2], ["wlDk", 25, 4, 4, 25],
      [isOpen ? "grnHi" : "redHi", 14, 4, 4, 2], [isOpen ? "grn" : "red", 13, 4, 1, 2]
    ]);
    if (!isOpen) {
      paint(ctx, [
        ["wlBase", 6, 7, 20, 21], ["wlMid", 7, 8, 8, 19], ["wlMid", 17, 8, 8, 19],
        ["ol", 15, 7, 2, 21], ["wlHi", 9, 12, 14, 2], ["wlHi", 9, 20, 14, 2], ["red", 10, 10, 3, 1]
      ]);
    } else {
      paint(ctx, [
        ["goldDk", 6, 7, 20, 21], ["gold", 8, 8, 16, 19], ["goldHi", 10, 10, 12, 15], ["ppHi", 12, 12, 8, 11],
        ["wlMid", 6, 7, 2, 21], ["wlMid", 24, 7, 2, 21], ["rgba(245,205,115,0.22)", 6, 28, 20, 4]
      ]);
    }
  }

  const ARTISTS = {
    floor: drawFloor, wall: drawWall, desk: drawDesk, form: drawForm,
    player: drawPlayer, player_citizen: drawPlayer, player_lawyer: drawLawyer, player_pensioner: drawPlayerPensioner,
    pensioner: drawPensioner, guard: drawGuard, boss: drawBoss,
    elevator_locked: function (c) { drawElevator(c, false); },
    elevator_open: function (c) { drawElevator(c, true); },
    coffee: function (c) { drawBoost(c, "coffee"); },
    cookie: function (c) { drawBoost(c, "cookie"); },
    stamp: function (c) { drawBoost(c, "stamp"); },
    gold_stamp: drawGoldStamp
  };

  function makeCanvas(name, frame) {
    const canvas = document.createElement("canvas");
    canvas.width = SRC_SIZE; canvas.height = SRC_SIZE;
    const ctx = canvas.getContext("2d");
    if (ARTISTS[name]) ARTISTS[name](ctx, frame);
    else { ctx.fillStyle = "#262b38"; ctx.fillRect(0, 0, SRC_SIZE, SRC_SIZE); }
    return canvas;
  }

  // Načte sprite ze složky assets/sprites/<name>.png nebo použije provizorní pixel art
  function load(name) {
    if (cache[name]) return cache[name];
    const animated = name.startsWith("player") || name === "pensioner" || name === "guard" || name === "boss";
    const entry = {
      image: makeCanvas(name, 0),
      image2: animated ? makeCanvas(name, 1) : null,
      custom: false,
      custom2: false
    };
    cache[name] = entry;

    const img = new Image();
    img.onload = function () { entry.image = img; entry.custom = true; };
    img.onerror = function () {};
    img.src = "assets/sprites/" + name + ".png";

    if (animated) {
      const img2 = new Image();
      img2.onload = function () { entry.image2 = img2; entry.custom2 = true; };
      img2.onerror = function () {};
      img2.src = "assets/sprites/" + name + "_2.png";
    }
    return entry;
  }

  // Vykreslí sprite v pixelové ostrosti (volitelně 2. animační fáze pro postavy)
  function draw(ctx, name, x, y, size, frame) {
    const entry = load(name);
    const drawSize = size || TILE_SIZE;
    ctx.imageSmoothingEnabled = false;
    if (frame === 1) {
      if (entry.custom && !entry.custom2) { ctx.drawImage(entry.image, x, y - 1, drawSize, drawSize); return; }
      if (entry.image2) { ctx.drawImage(entry.image2, x, y, drawSize, drawSize); return; }
    }
    ctx.drawImage(entry.image, x, y, drawSize, drawSize);
  }

  return { SRC_SIZE: SRC_SIZE, TILE_SIZE: TILE_SIZE, load: load, draw: draw };
})();
