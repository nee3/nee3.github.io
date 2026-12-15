(() => {
  'use strict';

  // =========================================================================
  // Constants & Tetromino Definitions (SRS)
  // =========================================================================
  const COLS = 10;
  const VISIBLE_ROWS = 20;
  const HIDDEN_ROWS = 2;
  const TOTAL_ROWS = VISIBLE_ROWS + HIDDEN_ROWS;

  const BOARD_W = 300;
  const BOARD_H = 600;
  const CELL = BOARD_W / COLS; // 30px logical size

  const DAS_MS = 140;
  const ARR_MS = 35;
  const SOFT_DROP_MS = 35;
  const LOCK_DELAY_MS = 500;
  const MAX_LOCK_RESETS = 15;
  const CLEAR_ANIM_MS = 170;
  const NEXT_COUNT = 4;

  const STORAGE_KEY = 'web_tetris_high_score_v1';

  const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  const PIECE_COLORS = {
    I: { fill: '#22d3ee', light: '#a5f3fc', dark: '#0891b2', glow: 'rgba(34, 211, 238, 0.45)' },
    O: { fill: '#facc15', light: '#fef08a', dark: '#ca8a04', glow: 'rgba(250, 204, 21, 0.45)' },
    T: { fill: '#c084fc', light: '#e9d5ff', dark: '#9333ea', glow: 'rgba(192, 132, 252, 0.45)' },
    S: { fill: '#4ade80', light: '#bbf7d0', dark: '#16a34a', glow: 'rgba(74, 222, 128, 0.45)' },
    Z: { fill: '#fb7185', light: '#fecdd3', dark: '#e11d48', glow: 'rgba(251, 113, 133, 0.45)' },
    J: { fill: '#60a5fa', light: '#bfdbfe', dark: '#2563eb', glow: 'rgba(96, 165, 250, 0.45)' },
    L: { fill: '#fb923c', light: '#fed7aa', dark: '#ea580c', glow: 'rgba(251, 146, 60, 0.45)' },
  };

  // Cells [col, row] for each rotation state (0: spawn, 1: R, 2: 2, 3: L)
  const SHAPES = {
    I: [
      [[0, 1], [1, 1], [2, 1], [3, 1]],
      [[2, 0], [2, 1], [2, 2], [2, 3]],
      [[0, 2], [1, 2], [2, 2], [3, 2]],
      [[1, 0], [1, 1], [1, 2], [1, 3]],
    ],
    O: [
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
    ],
    T: [
      [[1, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [1, 2]],
      [[1, 0], [0, 1], [1, 1], [1, 2]],
    ],
    S: [
      [[1, 0], [2, 0], [0, 1], [1, 1]],
      [[1, 0], [1, 1], [2, 1], [2, 2]],
      [[1, 1], [2, 1], [0, 2], [1, 2]],
      [[0, 0], [0, 1], [1, 1], [1, 2]],
    ],
    Z: [
      [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[2, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [1, 2], [2, 2]],
      [[1, 0], [0, 1], [1, 1], [0, 2]],
    ],
    J: [
      [[0, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [2, 2]],
      [[1, 0], [1, 1], [0, 2], [1, 2]],
    ],
    L: [
      [[2, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [1, 2], [2, 2]],
      [[0, 1], [1, 1], [2, 1], [0, 2]],
      [[0, 0], [1, 0], [1, 1], [1, 2]],
    ],
  };

  // Standard SRS wall kick offsets [dx, dy] with +y downward
  const KICKS_JLSTZ = {
    '0>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '1>0': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '1>2': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '2>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '2>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '3>2': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '3>0': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '0>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  };

  const KICKS_I = {
    '0>1': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '1>0': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '1>2': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    '2>1': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '2>3': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '3>2': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '3>0': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '0>3': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
  };

  // =========================================================================
  // Retro Web Audio Synthesizer (zero external assets)
  // =========================================================================
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, duration, type = 'triangle', gainPeak = 0.08, delay = 0, freqEnd = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    move() {
      this.tone(240, 0.04, 'triangle', 0.045, 0, 280);
    }

    rotate() {
      this.tone(420, 0.06, 'sine', 0.06, 0, 560);
    }

    hold() {
      this.tone(330, 0.055, 'triangle', 0.06, 0, 440);
      this.tone(440, 0.055, 'triangle', 0.05, 0.045, 520);
    }

    hardDrop() {
      this.tone(170, 0.09, 'sawtooth', 0.06, 0, 70);
    }

    lock() {
      this.tone(150, 0.05, 'triangle', 0.05, 0, 105);
    }

    clear(lines, isSpecial) {
      if (lines >= 4 || isSpecial) {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => this.tone(n, 0.14, 'square', 0.065, i * 0.055));
      } else {
        const base = 440 + lines * 75;
        this.tone(base, 0.1, 'triangle', 0.075, 0, base * 1.25);
        this.tone(base * 1.25, 0.12, 'triangle', 0.065, 0.065);
      }
    }

    levelUp() {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((n, i) => this.tone(n, 0.12, 'triangle', 0.07, i * 0.06));
    }

    gameOver() {
      const notes = [392, 349.23, 311.13, 261.63];
      notes.forEach((n, i) => this.tone(n, 0.2, 'sawtooth', 0.06, i * 0.11, n * 0.92));
    }
  }

  // =========================================================================
  // DOM References & High-DPI Canvas Setup
  // =========================================================================
  const boardCanvas = document.getElementById('board-canvas');
  const holdCanvas = document.getElementById('hold-canvas');
  const nextCanvas = document.getElementById('next-canvas');

  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('high-score');
  const levelEl = document.getElementById('level');
  const linesEl = document.getElementById('lines');
  const b2bBadge = document.getElementById('b2b-badge');
  const comboBadge = document.getElementById('combo-badge');
  const calloutLayer = document.getElementById('callout-layer');

  const overlayEl = document.getElementById('overlay');
  const overlayBadge = document.getElementById('overlay-badge');
  const overlayTitle = document.getElementById('overlay-title');
  const overlaySubtitle = document.getElementById('overlay-subtitle');
  const overlayStats = document.getElementById('overlay-stats');
  const finalScoreEl = document.getElementById('final-score');
  const finalLinesEl = document.getElementById('final-lines');
  const finalLevelEl = document.getElementById('final-level');
  const overlayBtn = document.getElementById('overlay-btn');
  const overlayHint = document.getElementById('overlay-hint');

  const btnSound = document.getElementById('btn-sound');
  const soundIcon = document.getElementById('sound-icon');
  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');

  function setupHiDPI(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  const boardCtx = setupHiDPI(boardCanvas, BOARD_W, BOARD_H);
  const holdCtx = setupHiDPI(holdCanvas, 120, 84);
  const nextCtx = setupHiDPI(nextCanvas, 120, 320);

  // =========================================================================
  // Game State
  // =========================================================================
  const sfx = new SoundFX();

  const state = {
    mode: 'idle', // 'idle' | 'playing' | 'paused' | 'gameover'
    board: [],
    bag: [],
    queue: [],
    current: null,
    hold: null,
    holdUsed: false,
    score: 0,
    highScore: loadHighScore(),
    level: 1,
    lines: 0,
    combo: -1,
    backToBack: false,

    // Timers (ms)
    gravityAcc: 0,
    lockTimer: 0,
    lockResets: 0,
    onGround: false,

    // Line clear animation
    clearingRows: [],
    clearTimer: 0,

    // Visual polish
    lastActionWasRotate: false,
    lastKickIndex: 0,
    hardDropFlash: null, // { cells, alpha }
  };

  // Input state for smooth DAS / ARR
  const input = {
    left: false,
    right: false,
    down: false,
    horizDir: 0, // -1 | 0 | 1
    dasTimer: 0,
    arrTimer: 0,
    softDropTimer: 0,
  };

  function loadHighScore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = Number.parseInt(saved || '0', 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  function saveHighScore(val) {
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }

  // =========================================================================
  // Core Mechanics
  // =========================================================================
  function createEmptyBoard() {
    return Array.from({ length: TOTAL_ROWS }, () => Array(COLS).fill(null));
  }

  function shuffleBag() {
    const bag = PIECE_TYPES.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  }

  function nextFromBag() {
    if (state.bag.length === 0) {
      state.bag = shuffleBag();
    }
    return state.bag.pop();
  }

  function fillQueue() {
    while (state.queue.length < NEXT_COUNT + 2) {
      state.queue.push(nextFromBag());
    }
  }

  function getPieceCells(type, rotation, x, y) {
    return SHAPES[type][rotation].map(([cx, cy]) => [x + cx, y + cy]);
  }

  function isValidPosition(type, rotation, x, y) {
    const cells = SHAPES[type][rotation];
    for (let i = 0; i < cells.length; i++) {
      const nx = x + cells[i][0];
      const ny = y + cells[i][1];
      if (nx < 0 || nx >= COLS || ny >= TOTAL_ROWS) return false;
      if (ny >= 0 && state.board[ny][nx] !== null) return false;
    }
    return true;
  }

  function getGravityMs(level) {
    // Guideline-inspired curve, clamping around fast 20G-lite speed
    const clamped = Math.min(level, 20);
    const seconds = Math.pow(0.8 - (clamped - 1) * 0.007, clamped - 1);
    return Math.max(45, Math.round(seconds * 1000));
  }

  function spawnPiece(forcedType = null) {
    fillQueue();
    const type = forcedType || state.queue.shift();
    fillQueue();

    const startX = 3;
    let startY = HIDDEN_ROWS - 1; // Row 1 so bottom/middle aligns cleanly with visible row 0

    if (!isValidPosition(type, 0, startX, startY)) {
      startY = 0;
      if (!isValidPosition(type, 0, startX, startY)) {
        triggerGameOver();
        return false;
      }
    }

    state.current = { type, rotation: 0, x: startX, y: startY };
    state.gravityAcc = 0;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.onGround = !isValidPosition(type, 0, startX, startY + 1);
    state.lastActionWasRotate = false;
    state.lastKickIndex = 0;

    drawNext();
    drawHold();
    return true;
  }

  function movePiece(dx, dy, isSoftDrop = false) {
    const p = state.current;
    if (!p) return false;

    if (isValidPosition(p.type, p.rotation, p.x + dx, p.y + dy)) {
      p.x += dx;
      p.y += dy;
      state.lastActionWasRotate = false;

      if (dy > 0) {
        if (isSoftDrop) {
          addScore(1);
        }
        state.gravityAcc = 0;
      } else if (dx !== 0) {
        sfx.move();
      }

      handleGroundCheckAfterMove(dy === 0);
      return true;
    }
    return false;
  }

  function rotatePiece(dir) {
    const p = state.current;
    if (!p) return false;

    if (p.type === 'O') {
      // O-piece doesn't change shape, still reset lock lightly if grounded
      sfx.rotate();
      return true;
    }

    const from = p.rotation;
    const to = (from + dir + 4) % 4;
    const key = `${from}>${to}`;
    const kicks = p.type === 'I' ? KICKS_I[key] : KICKS_JLSTZ[key];

    for (let i = 0; i < kicks.length; i++) {
      const [kx, ky] = kicks[i];
      if (isValidPosition(p.type, to, p.x + kx, p.y + ky)) {
        p.rotation = to;
        p.x += kx;
        p.y += ky;
        state.lastActionWasRotate = true;
        state.lastKickIndex = i;
        sfx.rotate();
        handleGroundCheckAfterMove(true);
        return true;
      }
    }
    return false;
  }

  function handleGroundCheckAfterMove(countsAsReset) {
    const p = state.current;
    if (!p) return;

    const nowOnGround = !isValidPosition(p.type, p.rotation, p.x, p.y + 1);
    if (nowOnGround) {
      if (state.onGround && countsAsReset && state.lockResets < MAX_LOCK_RESETS) {
        state.lockTimer = 0;
        state.lockResets += 1;
      }
      state.onGround = true;
    } else {
      state.onGround = false;
      state.lockTimer = 0;
    }
  }

  function getGhostY() {
    const p = state.current;
    if (!p) return 0;
    let gy = p.y;
    while (isValidPosition(p.type, p.rotation, p.x, gy + 1)) {
      gy += 1;
    }
    return gy;
  }

  function hardDrop() {
    const p = state.current;
    if (!p) return;

    const targetY = getGhostY();
    const distance = targetY - p.y;
    if (distance > 0) {
      p.y = targetY;
      addScore(distance * 2);
      state.lastActionWasRotate = false;
    }

    state.hardDropFlash = {
      cells: getPieceCells(p.type, p.rotation, p.x, p.y),
      color: PIECE_COLORS[p.type].fill,
      alpha: 0.75,
    };

    sfx.hardDrop();
    lockPiece(true);
  }

  function holdPiece() {
    if (!state.current || state.holdUsed) return;

    const currentType = state.current.type;
    state.holdUsed = true;
    sfx.hold();

    if (state.hold === null) {
      state.hold = currentType;
      spawnPiece();
    } else {
      const swapType = state.hold;
      state.hold = currentType;
      spawnPiece(swapType);
    }
    drawHold();
  }

  function detectTSpin(piece) {
    if (piece.type !== 'T' || !state.lastActionWasRotate) return false;
    // Center of 3x3 T bounding box is (x + 1, y + 1)
    const cx = piece.x + 1;
    const cy = piece.y + 1;
    const corners = [
      [cx - 1, cy - 1],
      [cx + 1, cy - 1],
      [cx - 1, cy + 1],
      [cx + 1, cy + 1],
    ];
    let occupied = 0;
    for (const [x, y] of corners) {
      if (x < 0 || x >= COLS || y >= TOTAL_ROWS) {
        occupied += 1;
      } else if (y >= 0 && state.board[y][x] !== null) {
        occupied += 1;
      }
    }
    return occupied >= 3;
  }

  function lockPiece(fromHardDrop = false) {
    const p = state.current;
    if (!p) return;

    const isTSpin = detectTSpin(p);
    const cells = getPieceCells(p.type, p.rotation, p.x, p.y);
    let allAboveVisible = true;

    for (const [cx, cy] of cells) {
      if (cy >= HIDDEN_ROWS) {
        allAboveVisible = false;
      }
      if (cy >= 0 && cy < TOTAL_ROWS && cx >= 0 && cx < COLS) {
        state.board[cy][cx] = p.type;
      }
    }

    if (!fromHardDrop) {
      sfx.lock();
    }

    state.current = null;
    state.holdUsed = false;

    if (allAboveVisible) {
      triggerGameOver();
      return;
    }

    // Find full rows
    const fullRows = [];
    for (let r = 0; r < TOTAL_ROWS; r++) {
      if (state.board[r].every((cell) => cell !== null)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      state.clearingRows = fullRows;
      state.clearTimer = CLEAR_ANIM_MS;
      awardLineClear(fullRows.length, isTSpin);
    } else {
      state.combo = -1;
      if (isTSpin) {
        addScore(400 * state.level);
        showCallout('T-SPIN!', null, '#c084fc');
      }
      updateHud();
      spawnPiece();
    }
  }

  function awardLineClear(count, isTSpin) {
    state.combo += 1;

    const baseTable = [0, 100, 300, 500, 800];
    const tSpinTable = [400, 800, 1200, 1600];
    let base = isTSpin ? tSpinTable[Math.min(count, 3)] : baseTable[count];

    const isDifficult = count === 4 || isTSpin;
    let b2bApplied = false;
    if (isDifficult && state.backToBack) {
      base = Math.round(base * 1.5);
      b2bApplied = true;
    }

    if (isDifficult) {
      state.backToBack = true;
    } else {
      state.backToBack = false;
    }

    const comboBonus = state.combo > 0 ? 50 * state.combo * state.level : 0;
    const totalPoints = base * state.level + comboBonus;
    addScore(totalPoints);

    const prevLevel = state.level;
    state.lines += count;
    state.level = Math.floor(state.lines / 10) + 1;

    sfx.clear(count, isTSpin);
    if (state.level > prevLevel) {
      setTimeout(() => sfx.levelUp(), 140);
    }

    // Callout text
    let label = '';
    let color = '#7dd3fc';
    if (isTSpin) {
      const names = ['T-SPIN', 'T-SPIN SINGLE', 'T-SPIN DOUBLE', 'T-SPIN TRIPLE'];
      label = names[Math.min(count, 3)];
      color = '#c084fc';
    } else if (count === 4) {
      label = 'TETRIS!';
      color = '#fbbf24';
    } else if (count === 3) {
      label = 'TRIPLE!';
      color = '#4ade80';
    } else if (count === 2) {
      label = 'DOUBLE';
      color = '#38bdf8';
    }

    const subParts = [];
    if (b2bApplied) subParts.push('BACK-TO-BACK');
    if (state.combo > 0) subParts.push(`COMBO ×${state.combo}`);
    if (state.level > prevLevel) subParts.push(`LEVEL ${state.level}!`);

    if (label || subParts.length > 0) {
      showCallout(label || subParts.shift(), subParts.join(' · ') || null, color);
    }

    updateHud();
  }

  function finishLineClear() {
    const clearSet = new Set(state.clearingRows);
    const remaining = state.board.filter((_, idx) => !clearSet.has(idx));
    while (remaining.length < TOTAL_ROWS) {
      remaining.unshift(Array(COLS).fill(null));
    }
    state.board = remaining;
    state.clearingRows = [];
    state.clearTimer = 0;

    // Perfect Clear check
    const isEmpty = state.board.every((row) => row.every((cell) => cell === null));
    if (isEmpty) {
      addScore(1800 * state.level);
      showCallout('PERFECT CLEAR!', `+${1800 * state.level}`, '#fde047');
      updateHud();
    }

    spawnPiece();
  }

  function addScore(points) {
    state.score += points;
    if (state.score > state.highScore) {
      state.highScore = state.score;
      saveHighScore(state.highScore);
    }
    updateHud();
  }

  // =========================================================================
  // UI & Overlay Management
  // =========================================================================
  function updateHud() {
    scoreEl.textContent = state.score.toLocaleString();
    highScoreEl.textContent = state.highScore.toLocaleString();
    levelEl.textContent = String(state.level);
    linesEl.textContent = String(state.lines);

    b2bBadge.classList.toggle('active', state.backToBack);
    const comboDisplay = Math.max(0, state.combo);
    comboBadge.textContent = `COMBO ×${comboDisplay}`;
    comboBadge.classList.toggle('combo-active', comboDisplay > 0);
  }

  function showCallout(mainText, subText, color = '#38bdf8') {
    calloutLayer.innerHTML = '';

    if (mainText) {
      const el = document.createElement('div');
      el.className = 'callout';
      el.style.color = color;
      el.textContent = mainText;
      calloutLayer.appendChild(el);
    }
    if (subText) {
      const sub = document.createElement('div');
      sub.className = 'callout sub';
      sub.style.color = '#f8fafc';
      sub.textContent = subText;
      calloutLayer.appendChild(sub);
    }
  }

  function setOverlay(mode) {
    if (mode === 'playing') {
      overlayEl.classList.remove('visible');
      return;
    }

    overlayEl.classList.add('visible');
    overlayBadge.classList.remove('gameover');

    if (mode === 'idle') {
      overlayBadge.textContent = 'READY';
      overlayTitle.textContent = 'TETRIS';
      overlaySubtitle.textContent = 'ラインを揃えてハイスコアを目指そう';
      overlayStats.classList.add('hidden');
      overlayBtn.textContent = 'ゲーム開始';
      overlayHint.textContent = 'Enter または Space でも開始できます';
    } else if (mode === 'paused') {
      overlayBadge.textContent = 'PAUSED';
      overlayTitle.textContent = '一時停止中';
      overlaySubtitle.textContent = 'P / Esc または下のボタンで再開';
      overlayStats.classList.add('hidden');
      overlayBtn.textContent = '再開する';
      overlayHint.textContent = 'Enter または Space でも再開できます';
    } else if (mode === 'gameover') {
      overlayBadge.textContent = 'GAME OVER';
      overlayBadge.classList.add('gameover');
      overlayTitle.textContent = 'ゲーム終了';
      overlaySubtitle.textContent =
        state.score > 0 && state.score >= state.highScore
          ? '🎉 ハイスコア更新！'
          : 'もう一度挑戦しよう！';
      finalScoreEl.textContent = state.score.toLocaleString();
      finalLinesEl.textContent = String(state.lines);
      finalLevelEl.textContent = String(state.level);
      overlayStats.classList.remove('hidden');
      overlayBtn.textContent = 'もう一度遊ぶ';
      overlayHint.textContent = 'Enter または Space でも再開できます';
    }
  }

  function startNewGame() {
    sfx.ensureContext();
    state.board = createEmptyBoard();
    state.bag = [];
    state.queue = [];
    state.current = null;
    state.hold = null;
    state.holdUsed = false;
    state.score = 0;
    state.level = 1;
    state.lines = 0;
    state.combo = -1;
    state.backToBack = false;
    state.gravityAcc = 0;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.onGround = false;
    state.clearingRows = [];
    state.clearTimer = 0;
    state.hardDropFlash = null;
    resetInputState();

    state.mode = 'playing';
    setOverlay('playing');
    updateHud();
    spawnPiece();
    drawHold();
    drawNext();
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      resetInputState();
      setOverlay('paused');
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      setOverlay('playing');
    }
  }

  function triggerGameOver() {
    state.mode = 'gameover';
    resetInputState();
    sfx.gameOver();
    setOverlay('gameover');
  }

  function resetInputState() {
    input.left = false;
    input.right = false;
    input.down = false;
    input.horizDir = 0;
    input.dasTimer = 0;
    input.arrTimer = 0;
    input.softDropTimer = 0;
  }

  // =========================================================================
  // Rendering
  // =========================================================================
  function drawBlock(ctx, x, y, size, type, alpha = 1) {
    const palette = PIECE_COLORS[type];
    const pad = 1.25;
    const bx = x + pad;
    const by = y + pad;
    const bs = size - pad * 2;
    const r = Math.max(2, size * 0.16);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Base block
    roundRect(ctx, bx, by, bs, bs, r);
    ctx.fillStyle = palette.fill;
    ctx.fill();

    // Top-left bevel highlight
    ctx.fillStyle = palette.light;
    ctx.globalAlpha = alpha * 0.45;
    ctx.fillRect(bx + 2, by + 2, bs - 4, Math.max(2, size * 0.14));
    ctx.fillRect(bx + 2, by + 2, Math.max(2, size * 0.14), bs - 4);

    // Bottom-right bevel shade
    ctx.fillStyle = palette.dark;
    ctx.globalAlpha = alpha * 0.55;
    ctx.fillRect(bx + 2, by + bs - Math.max(2, size * 0.15) - 1, bs - 4, Math.max(2, size * 0.15));
    ctx.fillRect(bx + bs - Math.max(2, size * 0.15) - 1, by + 2, Math.max(2, size * 0.15), bs - 4);

    // Inner glossy core
    ctx.globalAlpha = alpha * 0.22;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + bs * 0.26, by + bs * 0.26, bs * 0.48, bs * 0.48);

    ctx.restore();
  }

  function drawGhostBlock(ctx, x, y, size, type) {
    const palette = PIECE_COLORS[type];
    const pad = 2;
    const bx = x + pad;
    const by = y + pad;
    const bs = size - pad * 2;

    ctx.save();
    roundRect(ctx, bx, by, bs, bs, 4);
    ctx.fillStyle = palette.fill;
    ctx.globalAlpha = 0.15;
    ctx.fill();

    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = palette.fill;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawBoard() {
    boardCtx.clearRect(0, 0, BOARD_W, BOARD_H);

    // Background & subtle grid
    boardCtx.fillStyle = '#070b16';
    boardCtx.fillRect(0, 0, BOARD_W, BOARD_H);

    boardCtx.strokeStyle = 'rgba(148, 163, 184, 0.075)';
    boardCtx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      const gx = c * CELL + 0.5;
      boardCtx.beginPath();
      boardCtx.moveTo(gx, 0);
      boardCtx.lineTo(gx, BOARD_H);
      boardCtx.stroke();
    }
    for (let r = 1; r < VISIBLE_ROWS; r++) {
      const gy = r * CELL + 0.5;
      boardCtx.beginPath();
      boardCtx.moveTo(0, gy);
      boardCtx.lineTo(BOARD_W, gy);
      boardCtx.stroke();
    }

    // Locked blocks
    const clearSet = new Set(state.clearingRows);
    const clearProgress = state.clearTimer > 0 ? state.clearTimer / CLEAR_ANIM_MS : 0;

    for (let r = HIDDEN_ROWS; r < TOTAL_ROWS; r++) {
      const visY = (r - HIDDEN_ROWS) * CELL;
      const isClearing = clearSet.has(r);

      for (let c = 0; c < COLS; c++) {
        const cellType = state.board[r][c];
        if (!cellType) continue;

        if (isClearing) {
          drawBlock(boardCtx, c * CELL, visY, CELL, cellType, clearProgress);
          boardCtx.save();
          boardCtx.fillStyle = '#ffffff';
          boardCtx.globalAlpha = Math.sin(clearProgress * Math.PI) * 0.75;
          boardCtx.fillRect(c * CELL + 1, visY + 1, CELL - 2, CELL - 2);
          boardCtx.restore();
        } else {
          drawBlock(boardCtx, c * CELL, visY, CELL, cellType, 1);
        }
      }
    }

    // Hard drop brief flash
    if (state.hardDropFlash && state.hardDropFlash.alpha > 0.01) {
      boardCtx.save();
      boardCtx.fillStyle = state.hardDropFlash.color;
      boardCtx.globalAlpha = state.hardDropFlash.alpha * 0.35;
      for (const [cx, cy] of state.hardDropFlash.cells) {
        if (cy >= HIDDEN_ROWS) {
          boardCtx.fillRect(cx * CELL, (cy - HIDDEN_ROWS) * CELL, CELL, CELL);
        }
      }
      boardCtx.restore();
    }

    // Ghost & active piece
    if (state.current && state.mode !== 'idle') {
      const p = state.current;
      const ghostY = getGhostY();

      if (ghostY !== p.y) {
        const ghostCells = getPieceCells(p.type, p.rotation, p.x, ghostY);
        for (const [gx, gy] of ghostCells) {
          if (gy >= HIDDEN_ROWS) {
            drawGhostBlock(boardCtx, gx * CELL, (gy - HIDDEN_ROWS) * CELL, CELL, p.type);
          }
        }
      }

      // Slight lock-delay pulse when resting on ground
      let activeAlpha = 1;
      if (state.onGround && state.lockTimer > 120) {
        const ratio = Math.min(1, state.lockTimer / LOCK_DELAY_MS);
        activeAlpha = 1 - ratio * 0.22;
      }

      const activeCells = getPieceCells(p.type, p.rotation, p.x, p.y);
      for (const [ax, ay] of activeCells) {
        if (ay >= HIDDEN_ROWS) {
          drawBlock(boardCtx, ax * CELL, (ay - HIDDEN_ROWS) * CELL, CELL, p.type, activeAlpha);
        }
      }
    }
  }

  function drawMiniPiece(ctx, type, areaX, areaY, areaW, areaH, blockSize, alpha = 1) {
    const cells = SHAPES[type][0];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [cx, cy] of cells) {
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
    }
    const pieceW = (maxX - minX + 1) * blockSize;
    const pieceH = (maxY - minY + 1) * blockSize;
    const offsetX = areaX + (areaW - pieceW) / 2 - minX * blockSize;
    const offsetY = areaY + (areaH - pieceH) / 2 - minY * blockSize;

    for (const [cx, cy] of cells) {
      drawBlock(ctx, offsetX + cx * blockSize, offsetY + cy * blockSize, blockSize, type, alpha);
    }
  }

  function drawHold() {
    holdCtx.clearRect(0, 0, 120, 84);
    if (!state.hold) return;
    const alpha = state.holdUsed ? 0.38 : 1;
    drawMiniPiece(holdCtx, state.hold, 0, 0, 120, 84, 22, alpha);
  }

  function drawNext() {
    nextCtx.clearRect(0, 0, 120, 320);
    const slotH = 320 / NEXT_COUNT;
    for (let i = 0; i < NEXT_COUNT; i++) {
      const type = state.queue[i];
      if (!type) continue;
      const size = i === 0 ? 22 : 18;
      const alpha = i === 0 ? 1 : 0.85;
      drawMiniPiece(nextCtx, type, 0, i * slotH, 120, slotH, size, alpha);
    }
  }

  // =========================================================================
  // Game Loop
  // =========================================================================
  let lastTimestamp = 0;

  function update(dt) {
    if (state.hardDropFlash) {
      state.hardDropFlash.alpha -= dt * 0.005;
      if (state.hardDropFlash.alpha <= 0) {
        state.hardDropFlash = null;
      }
    }

    if (state.mode !== 'playing') return;

    // Line clear pause animation
    if (state.clearingRows.length > 0) {
      state.clearTimer -= dt;
      if (state.clearTimer <= 0) {
        finishLineClear();
      }
      return;
    }

    if (!state.current) return;

    // Horizontal DAS / ARR
    if (input.horizDir !== 0) {
      input.dasTimer += dt;
      if (input.dasTimer >= DAS_MS) {
        input.arrTimer += dt;
        while (input.arrTimer >= ARR_MS) {
          input.arrTimer -= ARR_MS;
          if (!movePiece(input.horizDir, 0)) break;
        }
      }
    }

    // Soft drop or regular gravity
    if (input.down) {
      input.softDropTimer += dt;
      while (input.softDropTimer >= SOFT_DROP_MS) {
        input.softDropTimer -= SOFT_DROP_MS;
        if (!movePiece(0, 1, true)) {
          break;
        }
      }
    } else {
      const gravityInterval = getGravityMs(state.level);
      state.gravityAcc += dt;
      while (state.gravityAcc >= gravityInterval) {
        state.gravityAcc -= gravityInterval;
        if (!movePiece(0, 1, false)) {
          state.gravityAcc = 0;
          break;
        }
      }
    }

    // Lock delay when resting on ground
    if (state.current) {
      const stillOnGround = !isValidPosition(
        state.current.type,
        state.current.rotation,
        state.current.x,
        state.current.y + 1
      );
      state.onGround = stillOnGround;

      if (stillOnGround) {
        state.lockTimer += dt;
        if (state.lockTimer >= LOCK_DELAY_MS) {
          lockPiece(false);
        }
      } else {
        state.lockTimer = 0;
      }
    }
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(50, Math.max(0, timestamp - lastTimestamp));
    lastTimestamp = timestamp;

    update(dt);
    drawBoard();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // Keyboard, Button & Touch Controls
  // =========================================================================
  function pressHorizontal(dir) {
    if (dir === -1) input.left = true;
    if (dir === 1) input.right = true;
    input.horizDir = dir;
    input.dasTimer = 0;
    input.arrTimer = 0;
    if (state.mode === 'playing' && state.clearingRows.length === 0) {
      movePiece(dir, 0);
    }
  }

  function releaseHorizontal(dir) {
    if (dir === -1) input.left = false;
    if (dir === 1) input.right = false;

    if (input.left && !input.right) {
      input.horizDir = -1;
      input.dasTimer = 0;
      input.arrTimer = 0;
    } else if (input.right && !input.left) {
      input.horizDir = 1;
      input.dasTimer = 0;
      input.arrTimer = 0;
    } else {
      input.horizDir = 0;
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return;

    const code = e.code;

    if (
      ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(code)
    ) {
      e.preventDefault();
    }

    // Global shortcuts
    if (code === 'KeyM' && !e.repeat && !e.ctrlKey) {
      toggleSound();
      return;
    }
    if (code === 'KeyR' && !e.repeat && !e.ctrlKey) {
      startNewGame();
      return;
    }
    if ((code === 'KeyP' || code === 'Escape') && !e.repeat && !e.ctrlKey) {
      if (state.mode === 'playing' || state.mode === 'paused') {
        togglePause();
      }
      return;
    }

    // Start / Resume from overlay with Enter or Space
    if (state.mode !== 'playing') {
      if ((code === 'Enter' || code === 'Space') && !e.repeat) {
        if (state.mode === 'paused') {
          togglePause();
        } else {
          startNewGame();
        }
      }
      return;
    }

    if (e.repeat) return;

    switch (code) {
      case 'ArrowLeft':
      case 'KeyA':
        pressHorizontal(-1);
        break;
      case 'ArrowRight':
      case 'KeyD':
        pressHorizontal(1);
        break;
      case 'ArrowDown':
      case 'KeyS':
        input.down = true;
        input.softDropTimer = 0;
        if (state.clearingRows.length === 0) {
          movePiece(0, 1, true);
        }
        break;
      case 'ArrowUp':
      case 'KeyX':
      case 'KeyW':
        if (state.clearingRows.length === 0) rotatePiece(1);
        break;
      case 'KeyZ':
      case 'ControlLeft':
      case 'ControlRight':
        if (state.clearingRows.length === 0) rotatePiece(-1);
        break;
      case 'Space':
        if (state.clearingRows.length === 0) hardDrop();
        break;
      case 'KeyC':
      case 'ShiftLeft':
      case 'ShiftRight':
        if (state.clearingRows.length === 0) holdPiece();
        break;
      default:
        break;
    }
  });

  window.addEventListener('keyup', (e) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        releaseHorizontal(-1);
        break;
      case 'ArrowRight':
      case 'KeyD':
        releaseHorizontal(1);
        break;
      case 'ArrowDown':
      case 'KeyS':
        input.down = false;
        break;
      default:
        break;
    }
  });

  // Pause automatically if user switches tabs
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.mode === 'playing') {
      togglePause();
    }
  });

  window.addEventListener('blur', () => {
    resetInputState();
  });

  function toggleSound() {
    sfx.enabled = !sfx.enabled;
    soundIcon.textContent = sfx.enabled ? '🔊' : '🔇';
    btnSound.setAttribute('aria-pressed', String(sfx.enabled));
  }

  btnSound.addEventListener('click', () => {
    toggleSound();
    btnSound.blur();
  });

  btnPause.addEventListener('click', () => {
    if (state.mode === 'playing' || state.mode === 'paused') {
      togglePause();
    }
    btnPause.blur();
  });

  btnRestart.addEventListener('click', () => {
    startNewGame();
    btnRestart.blur();
  });

  overlayBtn.addEventListener('click', () => {
    if (state.mode === 'paused') {
      togglePause();
    } else {
      startNewGame();
    }
    overlayBtn.blur();
  });

  // Touch / Pointer Buttons
  document.querySelectorAll('.touch-btn').forEach((btn) => {
    const action = btn.dataset.action;

    const onDown = (ev) => {
      ev.preventDefault();
      if (state.mode !== 'playing') return;
      if (state.clearingRows.length > 0) return;

      switch (action) {
        case 'left':
          pressHorizontal(-1);
          break;
        case 'right':
          pressHorizontal(1);
          break;
        case 'down':
          input.down = true;
          input.softDropTimer = 0;
          movePiece(0, 1, true);
          break;
        case 'rotateLeft':
          rotatePiece(-1);
          break;
        case 'rotateRight':
          rotatePiece(1);
          break;
        case 'hardDrop':
          hardDrop();
          break;
        case 'hold':
          holdPiece();
          break;
        default:
          break;
      }
    };

    const onUp = (ev) => {
      ev.preventDefault();
      if (action === 'left') releaseHorizontal(-1);
      if (action === 'right') releaseHorizontal(1);
      if (action === 'down') input.down = false;
    };

    btn.addEventListener('pointerdown', onDown);
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onUp);
    btn.addEventListener('pointerleave', onUp);
  });

  // =========================================================================
  // Boot
  // =========================================================================
  state.board = createEmptyBoard();
  updateHud();
  setOverlay('idle');
  drawHold();
  drawNext();
  requestAnimationFrame(loop);
})();
