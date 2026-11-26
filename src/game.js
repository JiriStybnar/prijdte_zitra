// Herní logika, generátor pater, boss Ing. Šiml, souboje, postavy, boosty a efekty
window.PrijdteZitra = window.PrijdteZitra || {};

window.PrijdteZitra.Game = (function () {
  const COLS = 15, ROWS = 11, FLOORS = 10, MOVE_DURATION = 0.12, TILE_FLOOR = 0, TILE_WALL = 1, TILE_DESK = 2;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]], BOOST_KEYS = ["coffee", "cookie", "stamp"];
  const BOOST_TYPES = {
    coffee: { label: "+5 Trp.", color: "#6ee7b7", log: "Káva: +5 trpělivosti!", apply: function () { state.patience = Math.min(state.maxPatience, state.patience + 5); updateHud(); } }, cookie: { label: "+1 Útok", color: "#f4b966", log: "Sušenka: +1 útok do konce patra!", apply: function () { state.bonusAtk += 1; } },
    stamp: { label: "2x Útok!", color: "#ff6b6b", log: "Razítko: příští útok udělá dvojnásobné poškození!", apply: function () { state.doubleNext = true; } }, gold_stamp: { label: "Zlaté razítko!", color: "#ffd700", log: "Získali jste Zlaté razítko! Výtah je odemčen.", apply: function () { state.hasGoldStamp = true; state.elevatorOpen = true; } }
  };
  const ENEMY_TYPES = { pensioner: { name: "Důchodce", sprite: "pensioner", hp: 3, atk: 1, stepMod: 2 }, guard: { name: "Ochranka", sprite: "guard", hp: 4, atk: 2, stepMod: 1 }, boss: { name: "Ing. Šiml", sprite: "boss", hp: 12, atk: 1, stepMod: 1 } };
  const state = {
    characterId: "citizen", maxPatience: 12, patience: 12, playerBaseDmg: 2, playerSprite: "player_citizen", hasShield: false, floor: 1, floorForms: 0, requiredForms: 3, bonusAtk: 0,
    doubleNext: false, hasGoldStamp: false, turn: 0, animTime: 0, running: false, ended: false, grid: [], enemies: [], forms: [], boosts: [], aoeTiles: [], elevator: { x: 13, y: 9 }, elevatorOpen: false, popups: [], particles: [], shakeTimer: 0
  };
  const player = { x: 1, y: 1, fromX: 1, fromY: 1, renderX: 1, renderY: 1, moveProgress: 1, isMoving: false };
  let canvas = null, ctx = null, rafId = null, lastTimestamp = 0, onGameOver = null, onVictory = null;

  function setCharacter(id) {
    state.characterId = id || "citizen";
    const c = (window.PrijdteZitra.Characters || {})[state.characterId];
    if (c) { state.maxPatience = c.patience; state.playerBaseDmg = c.damage; state.playerSprite = c.sprite; }
    updateHud();
  }
  function init(gameCanvas, gameOverCb, victoryCb) {
    canvas = gameCanvas; ctx = canvas ? canvas.getContext("2d") : null;
    onGameOver = gameOverCb || null; onVictory = victoryCb || null;
    ["floor", "wall", "desk", "player", "player_citizen", "player_lawyer", "player_pensioner", "pensioner", "guard", "boss", "form", "gold_stamp", "elevator_locked", "elevator_open"].concat(BOOST_KEYS).forEach(function (n) { window.PrijdteZitra.Sprites.load(n); });
  }
  function resetPos(ent, x, y) { ent.x = x; ent.y = y; ent.fromX = x; ent.fromY = y; ent.renderX = x; ent.renderY = y; ent.moveProgress = 1; ent.isMoving = false; }
  function setLog(text) { const el = document.getElementById("game-log"); if (el) el.textContent = text; }
  function runBfs(grid, sx, sy, canVisit, onVisit) {
    const visited = Array.from({ length: ROWS }, function () { return Array(COLS).fill(false); }), queue = [{ x: sx, y: sy, fx: null, fy: null }];
    visited[sy][sx] = true;
    while (queue.length > 0) {
      const cur = queue.shift(), res = onVisit(cur); if (res !== undefined) return res;
      for (let i = 0; i < 4; i++) {
        const nx = cur.x + DIRS[i][0], ny = cur.y + DIRS[i][1];
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || visited[ny][nx] || grid[ny][nx] !== TILE_FLOOR) continue;
        if (canVisit && !canVisit(nx, ny)) continue;
        visited[ny][nx] = true; queue.push({ x: nx, y: ny, fx: cur.fx !== null ? cur.fx : nx, fy: cur.fy !== null ? cur.fy : ny });
      }
    }
    return null;
  }
  function isConnected(grid) {
    let total = 0, reached = 0;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (grid[y][x] === TILE_FLOOR) total++;
    if (!total || grid[1][1] !== TILE_FLOOR) return false;
    runBfs(grid, 1, 1, null, function () { reached++; }); return reached === total;
  }
  function takeSpot(open, minDist) { const idx = open.findIndex(function (s) { return s.dist >= minDist; }); return open.splice(idx >= 0 ? idx : 0, 1)[0]; }
  function createEnemy(type, x, y) {
    const cfg = ENEMY_TYPES[type], hpBonus = (type !== "boss") ? Math.floor((state.floor - 1) / 3) : 0, finalHp = cfg.hp + hpBonus;
    const e = { type: type, name: cfg.name, sprite: cfg.sprite, hp: finalHp, maxHp: finalHp, atk: cfg.atk, stepMod: cfg.stepMod, bossTurns: 0 };
    resetPos(e, x, y); return e;
  }
  function setupFloor() {
    state.floorForms = 0; state.bonusAtk = 0; state.elevatorOpen = false; state.hasGoldStamp = false; state.turn = 0; state.popups = []; state.particles = []; state.aoeTiles = [];
    state.hasShield = (state.characterId === "citizen"); state.requiredForms = 3 + Math.floor((state.floor - 1) / 4);
    let grid = null;
    for (let a = 0; a < 80; a++) {
      const cand = Array.from({ length: ROWS }, function (_, y) {
        return Array.from({ length: COLS }, function (__, x) {
          if (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) return TILE_WALL;
          return (x === 1 && y === 1) ? TILE_FLOOR : (Math.random() < 0.14 ? TILE_DESK : (Math.random() < 0.23 ? TILE_WALL : TILE_FLOOR));
        });
      });
      if (isConnected(cand)) { grid = cand; break; }
    }
    state.grid = grid || Array.from({ length: ROWS }, function (_, y) { return Array.from({ length: COLS }, function (__, x) { return (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) ? TILE_WALL : TILE_FLOOR; }); });
    resetPos(player, 1, 1); const open = [];
    for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (state.grid[y][x] === TILE_FLOOR && (x !== 1 || y !== 1)) open.push({ x: x, y: y, dist: x + y - 2 });
    for (let i = open.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = open[i]; open[i] = open[j]; open[j] = t; }
    const elev = takeSpot(open, 10); state.elevator = { x: elev.x, y: elev.y }; state.forms = [];
    for (let i = 0; i < state.requiredForms && open.length > 0; i++) state.forms.push(takeSpot(open, 3));
    state.boosts = [];
    for (let i = 0; i < 2 && open.length > 0; i++) { const s = takeSpot(open, 2); if (s) state.boosts.push({ x: s.x, y: s.y, type: BOOST_KEYS[Math.floor(Math.random() * BOOST_KEYS.length)] }); }
    const spots = open.filter(function (s) { return s.dist >= 5; }); state.enemies = [];
    if (state.floor === FLOORS) {
      const bSpot = spots.shift() || { x: 7, y: 5 }; state.enemies.push(createEnemy("boss", bSpot.x, bSpot.y));
      for (let i = 0; i < 1 && spots.length > 0; i++) state.enemies.push(createEnemy("guard", spots[i].x, spots[i].y));
    } else {
      const total = Math.min(7, 2 + Math.floor(state.floor * 0.52)), guardRatio = Math.min(0.8, 0.2 + (state.floor - 1) * 0.06), guardsCount = Math.round(total * guardRatio);
      for (let i = 0; i < total && i < spots.length; i++) state.enemies.push(createEnemy(i < guardsCount ? "guard" : "pensioner", spots[i].x, spots[i].y));
    }
    updateHud();
  }
  function getEnemyAt(x, y, ignore) { return state.enemies.find(function (e) { return e !== ignore && e.x === x && e.y === y; }) || null; }
  function findNextStep(enemy, avoidEnemies) {
    return runBfs(state.grid, enemy.x, enemy.y, function (nx, ny) {
      return !avoidEnemies || (nx === player.x && ny === player.y) || !getEnemyAt(nx, ny, enemy);
    }, function (cur) { if (cur.x === player.x && cur.y === player.y) return [cur.fx, cur.fy]; });
  }
  function addPopup(tx, ty, text, color) {
    const ts = window.PrijdteZitra.Sprites.TILE_SIZE; state.popups.push({ x: (tx + 0.5) * ts, y: (ty + 0.2) * ts, vx: 0, vy: -28, text: text, color: color, life: 0.65, maxLife: 0.65 });
  }
  function spawnParticles(tx, ty, color) {
    const ts = window.PrijdteZitra.Sprites.TILE_SIZE, cx = (tx + 0.5) * ts, cy = (ty + 0.5) * ts;
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.4, spd = 35 + Math.random() * 55;
      state.particles.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color: color, life: 0.45, maxLife: 0.45 });
    }
  }
  function startNewRun() {
    setCharacter(state.characterId); state.floor = 1; state.patience = state.maxPatience; state.doubleNext = false; state.shakeTimer = 0; state.ended = false; state.running = true;
    setupFloor(); setLog("1. patro: Seberte " + state.requiredForms + " formuláře a najděte výtah.");
    if (rafId !== null) cancelAnimationFrame(rafId);
    lastTimestamp = 0; rafId = requestAnimationFrame(loop);
  }
  function stop() { state.running = false; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
  function isAnimating() { return player.isMoving || state.enemies.some(function (e) { return e.isMoving; }); }
  function finishWith(cb) { state.ended = true; setTimeout(function () { if (state.ended && cb) { stop(); cb(); } }, 240); }
  function handleBossAoe(boss) {
    boss.bossTurns = (boss.bossTurns || 0) + 1;
    if (state.aoeTiles.length > 0) {
      let hit = false;
      state.aoeTiles.forEach(function (t) { spawnParticles(t.x, t.y, "#ff3333"); if (player.x === t.x && player.y === t.y) hit = true; });
      state.aoeTiles = []; window.PrijdteZitra.Audio.playBlast(); state.shakeTimer = 0.25;
      if (hit) {
        if (state.characterId === "citizen" && state.hasShield) {
          state.hasShield = false; addPopup(player.x, player.y, "Štít!", "#52c478"); setLog("Euroobal zachránil situaci před plošným útokem Ing. Šimla!");
        } else {
          state.patience = Math.max(0, state.patience - 2); updateHud(); addPopup(player.x, player.y, "-2", "#ff2222");
          setLog("Zásah úředním razidlem Ing. Šimla (-2 trpělivosti)!");
          if (state.patience <= 0) { state.ended = true; window.PrijdteZitra.Audio.playGameOver(); finishWith(onGameOver); return; }
        }
      }
    }
    if (boss.bossTurns % 5 === 0) {
      const area = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const tx = player.x + dx, ty = player.y + dy;
        if (tx > 0 && tx < COLS - 1 && ty > 0 && ty < ROWS - 1 && state.grid[ty][tx] === TILE_FLOOR) area.push({ x: tx, y: ty });
      }
      state.aoeTiles = area; window.PrijdteZitra.Audio.playWarning(); setLog("POZOR! Ing. Šiml zaměřil plošné razidlo (3x3 pole)!");
    }
  }
  function runEnemyTurns() {
    state.turn += 1;
    if (state.characterId === "pensioner" && state.turn % 5 === 0 && state.patience < state.maxPatience) {
      state.patience = Math.min(state.maxPatience, state.patience + 1); updateHud(); addPopup(player.x, player.y, "+1 Trp.", "#6ee7b7");
    }
    const boss = state.enemies.find(function (e) { return e.type === "boss"; });
    if (boss && !state.ended) handleBossAoe(boss);
    for (let i = 0; i < state.enemies.length && !state.ended; i++) {
      const enemy = state.enemies[i];
      if (state.turn % enemy.stepMod !== 0) continue;
      if (Math.abs(enemy.x - player.x) + Math.abs(enemy.y - player.y) === 1) {
        if (state.characterId === "citizen" && state.hasShield) {
          state.hasShield = false; addPopup(player.x, player.y, "Štít!", "#52c478"); window.PrijdteZitra.Audio.playPickup();
          setLog("Euroobal vykryl útok! Zásah od " + enemy.name + " absorbován.");
        } else {
          state.patience = Math.max(0, state.patience - enemy.atk); updateHud(); addPopup(player.x, player.y, "-" + enemy.atk, "#ff5454");
          state.shakeTimer = 0.16; window.PrijdteZitra.Audio.playHit(); setLog(enemy.name + " vám ubral(a) " + enemy.atk + " trpělivosti.");
          if (state.patience <= 0) { setLog("Trpělivost došla! Žádost byla zamítnuta."); window.PrijdteZitra.Audio.playGameOver(); finishWith(onGameOver); }
        }
      } else {
        const next = findNextStep(enemy, true) || findNextStep(enemy, false);
        if (next && !getEnemyAt(next[0], next[1], enemy) && !(next[0] === player.x && next[1] === player.y)) {
          enemy.fromX = enemy.x; enemy.fromY = enemy.y; enemy.x = next[0]; enemy.y = next[1]; enemy.moveProgress = 0; enemy.isMoving = true;
        }
      }
    }
  }
  function handleTileInteraction() {
    const fIdx = state.forms.findIndex(function (f) { return f.x === player.x && f.y === player.y; });
    if (fIdx >= 0) {
      state.forms.splice(fIdx, 1); state.floorForms += 1; updateHud();
      if (state.floorForms >= state.requiredForms) {
        if (state.floor === FLOORS && !state.hasGoldStamp) setLog("Formuláře kompletní! K výtahu ještě potřebujete Zlaté razítko.");
        else { state.elevatorOpen = true; window.PrijdteZitra.Audio.playFloor(); setLog("Formuláře kompletní – výtah je odemčen!"); }
      } else { window.PrijdteZitra.Audio.playPickup(); setLog("Sebrán formulář (" + state.floorForms + " / " + state.requiredForms + ")."); }
    }
    const bIdx = state.boosts.findIndex(function (b) { return b.x === player.x && b.y === player.y; });
    if (bIdx >= 0) {
      const cfg = BOOST_TYPES[state.boosts.splice(bIdx, 1)[0].type]; cfg.apply();
      spawnParticles(player.x, player.y, cfg.color); addPopup(player.x, player.y, cfg.label, cfg.color);
      if (cfg === BOOST_TYPES.gold_stamp) window.PrijdteZitra.Audio.playStamp(); else window.PrijdteZitra.Audio.playPickup();
      setLog(cfg.log);
    }
    if (player.x === state.elevator.x && player.y === state.elevator.y) {
      if (state.floor === FLOORS && !state.hasGoldStamp) { setLog("Výtah vyžaduje Zlaté razítko! Poražte Ing. Šimla."); return false; }
      if (!state.elevatorOpen) { setLog("Výtah je zamčený. Chybí ještě " + (state.requiredForms - state.floorForms) + " formulář(e)."); return false; }
      if (state.floor < FLOORS) {
        state.floor += 1; window.PrijdteZitra.Audio.playFloor(); setupFloor();
        setLog(state.floor === FLOORS ? "10. patro: Ředitelství! Poražte Ing. Šimla pro Zlaté razítko." : "Postup do " + state.floor + ". patra! Pozor na úředníky.");
        return true;
      }
      window.PrijdteZitra.Audio.playVictory(); setLog("Všech 10 pater zdoláno! Žádost schválena."); finishWith(onVictory); return true;
    }
    return false;
  }
  function tryMove(dx, dy) {
    if (!state.running || state.ended || isAnimating()) return false;
    const nx = player.x + dx, ny = player.y + dy;
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || state.grid[ny][nx] !== TILE_FLOOR) return false;
    const target = getEnemyAt(nx, ny, null);
    if (target) {
      const isCrit = (state.characterId === "lawyer" && Math.random() < 0.2), baseDmg = (state.playerBaseDmg || 2) + state.bonusAtk;
      let dmg = state.doubleNext ? baseDmg * 2 : baseDmg;
      if (isCrit) dmg *= 2;
      state.doubleNext = false; target.hp -= dmg;
      addPopup(nx, ny, (isCrit ? "KRIT! -" : "-") + dmg, isCrit ? "#ff3838" : "#ffd166");
      state.shakeTimer = isCrit ? 0.24 : 0.16; window.PrijdteZitra.Audio.playHit();
      if (state.characterId === "pensioner" && target.hp > 0) {
        const kx = nx + dx, ky = ny + dy;
        if (kx > 0 && kx < COLS - 1 && ky > 0 && ky < ROWS - 1 && state.grid[ky][kx] === TILE_FLOOR && !getEnemyAt(kx, ky, null)) {
          target.fromX = target.x; target.fromY = target.y; target.x = kx; target.y = ky; target.moveProgress = 0; target.isMoving = true;
          addPopup(kx, ky, "Odhozen!", "#9aa0ad");
        }
      }
      if (target.hp <= 0) {
        state.enemies = state.enemies.filter(function (e) { return e !== target; });
        if (target.type === "boss") { state.boosts.push({ x: nx, y: ny, type: "gold_stamp" }); state.aoeTiles = []; setLog("Ing. Šiml poražen! Upustil Zlaté razítko."); }
        else {
          if (!state.boosts.some(function (b) { return b.x === nx && b.y === ny; }) && Math.random() < 0.5) {
            state.boosts.push({ x: nx, y: ny, type: BOOST_KEYS[Math.floor(Math.random() * BOOST_KEYS.length)] });
          }
          setLog("Vyřídil jste nepřítele (" + target.name + ").");
        }
      } else setLog((isCrit ? "Kritický zásah! " : "Zásah do ") + target.name + " (" + target.hp + " HP).");
      runEnemyTurns(); return true;
    }
    player.fromX = player.x; player.fromY = player.y; player.x = nx; player.y = ny; player.moveProgress = 0; player.isMoving = true; window.PrijdteZitra.Audio.playStep();
    if (!handleTileInteraction()) runEnemyTurns();
    return true;
  }
  function waitTurn() { if (!state.running || state.ended || isAnimating()) return false; setLog("Čekáte ve frontě..."); runEnemyTurns(); return true; }
  function handleClick(cx, cy) {
    if (!state.running || state.ended || isAnimating()) return false;
    const ts = window.PrijdteZitra.Sprites.TILE_SIZE, tx = Math.floor(cx / ts), ty = Math.floor(cy / ts), dx = tx - player.x, dy = ty - player.y;
    if (dx === 0 && dy === 0) return waitTurn();
    return Math.abs(dx) >= Math.abs(dy) ? tryMove(Math.sign(dx), 0) : tryMove(0, Math.sign(dy));
  }
  function update(dt) {
    state.animTime += dt;
    [player].concat(state.enemies).forEach(function (ent) {
      if (!ent.isMoving) return;
      ent.moveProgress += dt / MOVE_DURATION;
      if (ent.moveProgress >= 1) { ent.moveProgress = 1; ent.renderX = ent.x; ent.renderY = ent.y; ent.isMoving = false; return; }
      const eased = ent.moveProgress * (2 - ent.moveProgress);
      ent.renderX = ent.fromX + (ent.x - ent.fromX) * eased; ent.renderY = ent.fromY + (ent.y - ent.fromY) * eased;
    });
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    [state.popups, state.particles].forEach(function (list) {
      for (let i = list.length - 1; i >= 0; i--) { list[i].x += (list[i].vx || 0) * dt; list[i].y += (list[i].vy || 0) * dt; list[i].life -= dt; if (list[i].life <= 0) list.splice(i, 1); }
    });
  }
  function renderEntities(ts) {
    const Sprites = window.PrijdteZitra.Sprites;
    Sprites.draw(ctx, state.elevatorOpen ? "elevator_open" : "elevator_locked", state.elevator.x * ts, state.elevator.y * ts, ts);
    state.forms.forEach(function (f) { Sprites.draw(ctx, "form", f.x * ts, f.y * ts, ts); });
    state.boosts.forEach(function (b) { Sprites.draw(ctx, b.type, b.x * ts, b.y * ts, ts); });
    state.enemies.forEach(function (enemy, idx) {
      const hop = enemy.isMoving ? Math.sin(enemy.moveProgress * Math.PI) * 3 : 0, ex = Math.round(enemy.renderX * ts), ey = Math.round(enemy.renderY * ts - hop);
      Sprites.draw(ctx, enemy.sprite, ex, ey, ts, Math.floor((state.animTime + idx * 0.35) * 2.4) % 2);
      const barW = enemy.type === "boss" ? 40 : 32, bx = ex + Math.round((ts - barW) / 2);
      ctx.fillStyle = "#0b0d12"; ctx.fillRect(bx - 1, ey - 7, barW + 2, 6);
      ctx.fillStyle = enemy.type === "boss" ? "#ffd700" : "#d93838"; ctx.fillRect(bx, ey - 6, Math.max(0, Math.round(barW * (enemy.hp / enemy.maxHp))), 4);
    });
    const pHop = player.isMoving ? Math.sin(player.moveProgress * Math.PI) * 4 : 0, px = Math.round(player.renderX * ts), py = Math.round(player.renderY * ts - pHop);
    if (state.characterId === "citizen" && state.hasShield) { ctx.save(); ctx.strokeStyle = "#52c478"; ctx.lineWidth = 2; ctx.strokeRect(px + 4, py + 4, ts - 8, ts - 8); ctx.restore(); }
    Sprites.draw(ctx, state.playerSprite || "player_citizen", px, py, ts, Math.floor(state.animTime * 2.4) % 2);
  }
  function renderFx() {
    state.particles.forEach(function (p) { ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 4, 4); ctx.restore(); });
    ctx.font = "bold 16px Consolas, monospace"; ctx.textAlign = "center";
    state.popups.forEach(function (p) { ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.lineWidth = 3; ctx.strokeStyle = "#0b0d12"; ctx.strokeText(p.text, p.x, p.y); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y); ctx.restore(); });
  }
  function render() {
    if (!ctx || !canvas || state.grid.length === 0) return;
    const ts = window.PrijdteZitra.Sprites.TILE_SIZE; ctx.fillStyle = "#101319"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.save();
    if (state.shakeTimer > 0) ctx.translate((Math.random() * 2 - 1) * (state.shakeTimer / 0.16) * 5, (Math.random() * 2 - 1) * (state.shakeTimer / 0.16) * 5);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const px = x * ts, py = y * ts, tile = state.grid[y][x];
      window.PrijdteZitra.Sprites.draw(ctx, tile === TILE_WALL ? "wall" : "floor", px, py, ts);
      if (tile === TILE_DESK) window.PrijdteZitra.Sprites.draw(ctx, "desk", px, py, ts);
    }
    if (state.aoeTiles.length > 0) {
      ctx.fillStyle = "rgba(220, 40, 40, " + (0.35 + Math.sin(state.animTime * 8) * 0.15) + ")"; ctx.strokeStyle = "#ff3333"; ctx.lineWidth = 2;
      state.aoeTiles.forEach(function (t) { ctx.fillRect(t.x * ts + 2, t.y * ts + 2, ts - 4, ts - 4); ctx.strokeRect(t.x * ts + 2, t.y * ts + 2, ts - 4, ts - 4); });
    }
    renderEntities(ts); renderFx(); ctx.restore();
  }
  function loop(timestamp) {
    if (!state.running) return;
    const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0.016;
    lastTimestamp = timestamp; update(dt); render(); rafId = requestAnimationFrame(loop);
  }
  function updateHud() {
    const chars = window.PrijdteZitra.Characters || {}, charName = (chars[state.characterId] && chars[state.characterId].name) || "Zkušený občan";
    const map = { "hud-floor": state.floor + " / " + FLOORS, "hud-patience": state.patience + " / " + state.maxPatience, "hud-forms": state.floorForms + " / " + state.requiredForms, "hud-character": charName };
    Object.keys(map).forEach(function (id) { const el = document.getElementById(id); if (el) el.textContent = map[id]; });
  }
  return { init: init, startNewRun: startNewRun, stop: stop, tryMove: tryMove, waitTurn: waitTurn, handleClick: handleClick, updateHud: updateHud, setCharacter: setCharacter, state: state, setupFloor: setupFloor, FLOORS: FLOORS, player: player };
})();
