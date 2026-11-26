// Offline syntezátor zvuků pomocí Web Audio API s podporou ztlumení
window.PrijdteZitra = window.PrijdteZitra || {};

window.PrijdteZitra.Audio = (function () {
  let audioCtx = null;
  let muted = false;

  function getContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playTone(type, startFreq, endFreq, duration, volume) {
    if (muted) return;
    const ctx = getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  // Tichý krok hráče
  function playStep() {
    playTone("sine", 140, 75, 0.04, 0.045);
  }

  // Zásah v souboji
  function playHit() {
    playTone("sawtooth", 180, 55, 0.1, 0.09);
  }

  // Sebrání předmětu / formuláře
  function playPickup() {
    playTone("sine", 520, 780, 0.09, 0.07);
  }

  // Úřední razítko (klapnutí a úder)
  function playStamp() {
    playTone("triangle", 260, 95, 0.07, 0.12);
  }

  // Výstražný tón před plošným útokem
  function playWarning() {
    playTone("square", 440, 220, 0.15, 0.06);
  }

  // Výbuch plošného útoku
  function playBlast() {
    playTone("sawtooth", 120, 35, 0.22, 0.14);
  }

  // Prohra (zamítnutí)
  function playGameOver() {
    playTone("sawtooth", 150, 48, 0.35, 0.12);
  }

  // Výhra (schválení po 5. patře)
  function playVictory() {
    if (muted) return;
    playTone("triangle", 330, 440, 0.15, 0.09);
    setTimeout(function () { playTone("triangle", 440, 660, 0.25, 0.1); }, 140);
  }

  return {
    toggleMute: toggleMute,
    isMuted: isMuted,
    playClick: playStamp,
    playStep: playStep,
    playHit: playHit,
    playPickup: playPickup,
    playStamp: playStamp,
    playWarning: playWarning,
    playBlast: playBlast,
    playFloor: playPickup,
    playGameOver: playGameOver,
    playVictory: playVictory
  };
})();
