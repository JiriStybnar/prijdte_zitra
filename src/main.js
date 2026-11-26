// Řízení obrazovek, výběru postav, tlačítek a animovaného pozadí
(function () {
  if (typeof process !== "undefined" && process.versions && process.versions.electron && process.type !== "renderer") {
    try { require("../main.js"); return; } catch (_) {}
  }
  const Sprites = window.PrijdteZitra.Sprites;
  const Audio = window.PrijdteZitra.Audio;
  const Game = window.PrijdteZitra.Game;

  let currentScreen = "menu";
  let selectedCharacter = "citizen";
  let bgCanvas = null, bgCtx = null, papers = [], lastTime = 0;

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function updateFullscreenBtn() {
    const fsBtn = document.getElementById("btn-fullscreen");
    if (fsBtn) fsBtn.textContent = document.fullscreenElement ? "Okenní režim" : "Celá obrazovka";
  }

  function showScreen(name) {
    if (name !== "game") Game.stop();
    if (name === "characters") updateCharacterIcons();
    document.querySelectorAll(".screen").forEach(function (el) {
      el.classList.toggle("active", el.id === "screen-" + name);
    });
    currentScreen = name;
    if (name === "game") requestAnimationFrame(resizeGameCanvas);
  }

  function resizeGameCanvas() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas || !canvas.parentElement) return;
    const wrap = canvas.parentElement, b = (parseFloat(getComputedStyle(canvas).borderLeftWidth) || 2) * 2;
    const availW = Math.max(0, wrap.clientWidth - b), availH = Math.max(0, wrap.clientHeight - b);
    if (availW <= 0 || availH <= 0) return;
    const scale = Math.min(availW / 720, availH / 528);
    const w = Math.max(1, Math.floor(720 * scale)), h = Math.max(1, Math.floor(528 * scale));
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    document.documentElement.style.setProperty("--game-canvas-width", (w + b) + "px");
  }

  function handleCanvasClick(event) {
    const canvas = document.getElementById("game-canvas");
    if (!canvas || currentScreen !== "game") return;
    const rect = canvas.getBoundingClientRect();
    const bL = parseFloat(getComputedStyle(canvas).borderLeftWidth) || 0;
    const bT = parseFloat(getComputedStyle(canvas).borderTopWidth) || 0;
    const clientW = rect.width - bL * 2, clientH = rect.height - bT * 2;
    if (clientW <= 0 || clientH <= 0) return;
    const cx = (event.clientX - rect.left - bL) * (canvas.width / clientW);
    const cy = (event.clientY - rect.top - bT) * (canvas.height / clientH);
    if (cx >= 0 && cx < canvas.width && cy >= 0 && cy < canvas.height) Game.handleClick(cx, cy);
  }

  function initBackground() {
    bgCanvas = document.getElementById("bg-canvas");
    if (!bgCanvas) return;
    bgCtx = bgCanvas.getContext("2d");
    resizeBackground();
    window.addEventListener("resize", function () { resizeBackground(); resizeGameCanvas(); });
    papers = [];
    for (let i = 0; i < 22; i++) papers.push(createPaper(true));
    requestAnimationFrame(animateBackground);
  }

  function resizeBackground() {
    if (!bgCanvas) return;
    bgCanvas.width = window.innerWidth; bgCanvas.height = window.innerHeight;
  }

  function createPaper(randomY) {
    const w = bgCanvas ? bgCanvas.width : window.innerWidth;
    const h = bgCanvas ? bgCanvas.height : window.innerHeight;
    return {
      x: Math.random() * w, y: randomY ? Math.random() * h : -60,
      speedY: 16 + Math.random() * 24, swayAmp: 12 + Math.random() * 20,
      swayFreq: 0.6 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2,
      scale: 0.65 + Math.random() * 0.45, alpha: 0.16 + Math.random() * 0.22
    };
  }

  function drawCorridorBackdrop(ctx, w, h, timeSec) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0b0d12"); grad.addColorStop(0.5, "#151923"); grad.addColorStop(1, "#0d1016");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.46, innerW = Math.min(w * 0.24, 240), innerH = Math.min(h * 0.28, 210);
    ctx.strokeStyle = "rgba(84, 94, 118, 0.22)"; ctx.lineWidth = 2;
    ctx.strokeRect(cx - innerW / 2, cy - innerH / 2, innerW, innerH);
    [[0, 0, cx - innerW / 2, cy - innerH / 2], [w, 0, cx + innerW / 2, cy - innerH / 2],
     [0, h, cx - innerW / 2, cy + innerH / 2], [w, h, cx + innerW / 2, cy + innerH / 2]].forEach(function (line) {
      ctx.beginPath(); ctx.moveTo(line[0], line[1]); ctx.lineTo(line[2], line[3]); ctx.stroke();
    });
    ctx.strokeStyle = "rgba(217, 164, 65, 0.045)"; ctx.lineWidth = 1;
    const step = Sprites.TILE_SIZE;
    for (let x = 0; x < w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const flicker = 0.09 + Math.sin(timeSec * 2.1) * 0.02;
    ctx.fillStyle = "rgba(217, 164, 65, " + flicker.toFixed(3) + ")";
    ctx.fillRect(cx - 36, cy - innerH / 2 + 6, 72, 6);
  }

  function animateBackground(timestamp) {
    if (!bgCtx || !bgCanvas) return;
    const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.05) : 0.016;
    lastTime = timestamp;
    drawCorridorBackdrop(bgCtx, bgCanvas.width, bgCanvas.height, timestamp / 1000);
    for (let i = 0; i < papers.length; i++) {
      const p = papers[i];
      p.y += p.speedY * dt;
      const drawX = p.x + Math.sin((timestamp / 1000) * p.swayFreq + p.phase) * p.swayAmp;
      const size = Math.round(Sprites.TILE_SIZE * p.scale);
      bgCtx.save(); bgCtx.globalAlpha = p.alpha;
      Sprites.draw(bgCtx, "form", Math.round(drawX), Math.round(p.y), size);
      bgCtx.restore();
      if (p.y > bgCanvas.height + 60) papers[i] = createPaper(false);
    }
    requestAnimationFrame(animateBackground);
  }

  function updateCharacterIcons() {
    document.querySelectorAll(".char-card").forEach(function (card) {
      const charId = card.getAttribute("data-char");
      const canvas = card.querySelector("canvas");
      const c = window.PrijdteZitra.Characters && window.PrijdteZitra.Characters[charId];
      if (canvas && c) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, 48, 48);
        Sprites.draw(ctx, c.sprite, 0, 0, 48, 0);
      }
    });
  }

  function initCharacterCards() {
    const container = document.getElementById("character-cards");
    const chars = window.PrijdteZitra.Characters;
    if (!container || !chars) return;
    container.innerHTML = "";
    Object.keys(chars).forEach(function (id) {
      const c = chars[id];
      const card = document.createElement("div");
      card.className = "char-card" + (id === selectedCharacter ? " selected" : "");
      card.setAttribute("data-char", id);

      const canvas = document.createElement("canvas");
      canvas.width = 48; canvas.height = 48; canvas.className = "char-icon";
      const iconCtx = canvas.getContext("2d");
      Sprites.draw(iconCtx, c.sprite, 0, 0, 48, 0);

      const nameEl = document.createElement("div");
      nameEl.className = "char-name"; nameEl.textContent = c.name;

      const descEl = document.createElement("div");
      descEl.className = "char-desc"; descEl.textContent = c.desc;

      const statsEl = document.createElement("div");
      statsEl.className = "char-stats"; statsEl.textContent = c.stats;

      const badgeEl = document.createElement("div");
      badgeEl.className = "char-badge"; badgeEl.textContent = (id === selectedCharacter ? "VYBRÁNO" : "ZVOLIT");

      card.appendChild(canvas);
      card.appendChild(nameEl);
      card.appendChild(descEl);
      card.appendChild(statsEl);
      card.appendChild(badgeEl);

      card.addEventListener("click", function () {
        selectedCharacter = id;
        Audio.playClick();
        Game.setCharacter(id);
        document.querySelectorAll(".char-card").forEach(function (other) {
          const isSel = other.getAttribute("data-char") === id;
          other.classList.toggle("selected", isSel);
          const b = other.querySelector(".char-badge");
          if (b) b.textContent = isSel ? "VYBRÁNO" : "ZVOLIT";
        });
      });
      container.appendChild(card);
    });
  }

  function handleGameKey(event) {
    if (event.code === "Space") { event.preventDefault(); Game.waitTurn(); return; }
    const moveMap = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    const dir = moveMap[event.code];
    if (dir) { event.preventDefault(); Game.tryMove(dir[0], dir[1]); }
  }

  function bindEvents() {
    document.querySelectorAll("[data-screen]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        Audio.playClick();
        showScreen(btn.getAttribute("data-screen"));
      });
    });

    document.querySelectorAll("[data-action='start']").forEach(function (btn) {
      btn.addEventListener("click", function () {
        Audio.playClick();
        Game.setCharacter(selectedCharacter);
        Game.startNewRun();
        showScreen("game");
      });
    });

    document.querySelectorAll("[data-action='quit']").forEach(function (btn) {
      btn.addEventListener("click", function () { Audio.playClick(); showScreen("exit"); });
    });

    const muteBtn = document.getElementById("btn-mute");
    if (muteBtn) {
      muteBtn.addEventListener("click", function () {
        const isMuted = Audio.toggleMute();
        muteBtn.textContent = isMuted ? "Zvuk: VYP" : "Zvuk: ZAP";
        if (!isMuted) Audio.playClick();
      });
    }

    const fsBtn = document.getElementById("btn-fullscreen");
    if (fsBtn) {
      fsBtn.addEventListener("click", function () {
        Audio.playClick();
        toggleFullscreen();
      });
    }

    document.addEventListener("fullscreenchange", function () {
      updateFullscreenBtn();
      resizeBackground();
      resizeGameCanvas();
    });

    const gameCanvas = document.getElementById("game-canvas");
    if (gameCanvas) gameCanvas.addEventListener("click", handleCanvasClick);

    window.addEventListener("keydown", function (event) {
      if (event.key === "F11") {
        event.preventDefault();
        toggleFullscreen();
        return;
      }
      if (event.key === "Escape" && currentScreen !== "menu") {
        Audio.playClick();
        showScreen("menu");
        return;
      }
      if (currentScreen === "game") handleGameKey(event);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    Sprites.load("form");
    Sprites.load("player_citizen");
    Sprites.load("player_lawyer");
    Sprites.load("player_pensioner");
    initCharacterCards();
    Game.init(
      document.getElementById("game-canvas"),
      function () { showScreen("gameover"); },
      function () { showScreen("victory"); }
    );
    Game.setCharacter(selectedCharacter);
    initBackground();
    bindEvents();
    resizeGameCanvas();
    showScreen("menu");
  });
})();
