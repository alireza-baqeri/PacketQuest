(function (global) {
  'use strict';

  const LOGICAL_W = 960;
  const LOGICAL_H = 540;

  const PALETTE = {
    bgDeep: '#151021',
    surface: '#211a33',
    orange: '#f97316',
    emerald: '#10b981',
    amber: '#fbbf24',
    rose: '#f43f5e',
    violet: '#a855f7',
    cream: '#fef3c7',
    textLight: '#faf8ff',
    textMuted: '#b4acc8'
  };

  const SVG_ICONS = {
    lockOpen: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/></svg>',
    lockClosed: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    soundOn: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>',
    soundOff: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
    shield: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l8 4v6c0 5-3.4 9.5-8 10-4.6-.5-8-5-8-10V6l8-4z"/></svg>',
    packet: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 8l9 6 9-6"/></svg>',
    bolt: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    gauge: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    compass: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polygon points="16 8 10 10 8 16 14 14 16 8"/></svg>',
    server: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><circle cx="7" cy="6.5" r="1"/><circle cx="7" cy="17.5" r="1"/></svg>'
  };

  /* =====================================================================
     STORAGE
  ===================================================================== */
  const STORAGE_KEY = 'packet_post_phaser_v4';
  const Storage = {
    data: {
      muted: false,
      musicVolume: 0.45,
      difficulty: 'normal',
      unlockedIdx: 0,
      selectedFace: 'default',
      customFaceUrl: '',
      bestScores: [0, 0, 0, 0, 0, 0],
      bestStars: [0, 0, 0, 0, 0, 0]
    },
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.muted === 'boolean') this.data.muted = parsed.muted;
        if (typeof parsed.musicVolume === 'number' && isFinite(parsed.musicVolume)) {
          this.data.musicVolume = Math.max(0, Math.min(1, parsed.musicVolume));
        }
        if (parsed.difficulty === 'normal' || parsed.difficulty === 'hard') this.data.difficulty = parsed.difficulty;
        if (typeof parsed.unlockedIdx === 'number') this.data.unlockedIdx = Math.max(0, Math.min(5, parsed.unlockedIdx));
        if (typeof parsed.selectedFace === 'string' && parsed.selectedFace) this.data.selectedFace = parsed.selectedFace;
        if (typeof parsed.customFaceUrl === 'string') this.data.customFaceUrl = parsed.customFaceUrl;
        for (let i = 0; i < 6; i++) {
          if (Array.isArray(parsed.bestScores)) this.data.bestScores[i] = Number(parsed.bestScores[i]) || 0;
          if (Array.isArray(parsed.bestStars)) this.data.bestStars[i] = Number(parsed.bestStars[i]) || 0;
        }
      } catch (_) {}
    },
    save() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); } catch (_) {}
    }
  };
  Storage.load();
  global.PacketAudio.init(Storage.data.muted, Storage.data.musicVolume);

  /* =====================================================================
     DIRECT INPUT STATE (Works 100% with Arrows, WASD, Space, Shift, V, T)
  ===================================================================== */
  const InputState = {
    keys: {},
    justPressed: {},
    justReleased: {},
    isDown(code) { return !!this.keys[code]; },
    wasPressed(code) { return !!this.justPressed[code]; },
    wasReleased(code) { return !!this.justReleased[code]; },
    endFrame() {
      this.justPressed = {};
      this.justReleased = {};
    },
    clearAll() {
      this.keys = {};
      this.justPressed = {};
      this.justReleased = {};
    }
  };

  const App = {
    mode: 'ENTRANCE',
    legIdx: 0,
    difficulty: Storage.data.difficulty,
    game: null,
    activePlayScene: null,
    sessionScores: [0, 0, 0, 0, 0, 0],
    sessionStars: [0, 0, 0, 0, 0, 0],
    lastScore: null,
    touch: { left: false, right: false, jump: false, dash: false, prevJump: false, prevDash: false },
    touchMode: 'auto',
    isTouchDevice: !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
  };

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }

  function toFaDigits(v) {
    const fa = '۰۱۲۳۴۵۶۷۸۹';
    return String(v).replace(/\d/g, (d) => fa[d]);
  }

  function drawNetworkGoal(gfx, w, h, col, unlocked = true, legIdx = 0) {
    gfx.clear();
    // Base Archway Chassis (outer footprint matches exact w x h)
    gfx.fillStyle(0x161026, 0.94);
    gfx.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 14);
    gfx.lineStyle(2.8, col, 1);
    gfx.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 14);

    // Threshold Metal Step
    gfx.fillStyle(0x334155, 0.95);
    gfx.fillRoundedRect(-w * 0.5 - 3, h * 0.5 - 6, w + 6, 7, 3);

    // Inner Portal Doorway
    const dw = w - 24;
    const dh = h - 28;
    const dx = -dw * 0.5;
    const dy = -h * 0.5 + 23;
    gfx.fillStyle(col, unlocked ? 0.28 : 0.14);
    gfx.fillRoundedRect(dx, dy, dw, dh, { tl: 15, tr: 15, bl: 4, br: 4 });
    gfx.lineStyle(1.8, col, 0.9);
    gfx.strokeRoundedRect(dx, dy, dw, dh, { tl: 15, tr: 15, bl: 4, br: 4 });

    if (legIdx === 0) {
      // LEG 1: TLS Armored Vault Door (Side Laser Columns + Locking Dial + Rivets)
      gfx.fillStyle(0xfbbf24, 0.9);
      for (const rx of [-w * 0.5 + 6, w * 0.5 - 6]) {
        gfx.fillCircle(rx, -h * 0.5 + 7, 2.2);
        gfx.fillCircle(rx, h * 0.5 - 11, 2.2);
      }
      gfx.fillStyle(0x34d399, 0.85);
      gfx.fillRect(-w * 0.5 + 6, dy + 6, 3, dh - 12);
      gfx.fillRect(w * 0.5 - 9, dy + 6, 3, dh - 12);
      // Vault dial circle
      gfx.lineStyle(2.2, 0xfef3c7, 0.9);
      gfx.strokeCircle(0, dy + dh * 0.5, 10);
      gfx.fillStyle(0x10b981, 1);
      gfx.fillCircle(0, dy + dh * 0.5, 4);
    } else if (legIdx === 1) {
      // LEG 2: DNS Directory & 301 Teleport Terminal (Twin Roof Antennas + Routing Nodes)
      gfx.lineStyle(2.2, 0xc084fc, 1);
      gfx.lineBetween(-16, -h * 0.5, -16, -h * 0.5 - 11);
      gfx.lineBetween(16, -h * 0.5, 16, -h * 0.5 - 11);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(-16, -h * 0.5 - 12, 3.2);
      gfx.fillCircle(16, -h * 0.5 - 12, 3.2);
      gfx.lineStyle(1.5, 0xfbbf24, 0.75);
      gfx.lineBetween(-16, -h * 0.5 - 12, 16, -h * 0.5 - 12);
      // Diamond portal core
      gfx.fillStyle(0xc084fc, 0.65);
      gfx.fillTriangle(0, dy + 8, 12, dy + dh * 0.5, -12, dy + dh * 0.5);
      gfx.fillTriangle(0, dy + dh - 8, 12, dy + dh * 0.5, -12, dy + dh * 0.5);
    } else if (legIdx === 2) {
      // LEG 3: VPN International Customs Gate (Striped Visor + Passport Scanner)
      for (let bx = -w * 0.5 + 8; bx < w * 0.5 - 10; bx += 12) {
        gfx.fillStyle(((bx + 100) % 24 < 12) ? 0xfbbf24 : 0xa855f7, 0.85);
        gfx.fillRect(bx, -h * 0.5 + 6, 8, 7);
      }
      gfx.fillStyle(0x10b981, 0.95);
      gfx.fillRoundedRect(-14, -h * 0.5 + 15, 28, 5, 2.5);
      gfx.lineStyle(2, 0xfbbf24, 0.85);
      gfx.lineBetween(0, dy + 8, 0, dy + dh - 8);
    } else if (legIdx === 3) {
      // LEG 4: TCP/UDP Transport Airlock Cargo Dock (Roof Beacon Domes + Twin Door Seam)
      gfx.fillStyle(0xf43f5e, 0.9);
      gfx.fillRoundedRect(-18, -h * 0.5 - 7, 14, 7, 3);
      gfx.fillStyle(0xfbbf24, 0.9);
      gfx.fillRoundedRect(4, -h * 0.5 - 7, 14, 7, 3);
      // Double vertical airlock seam + chevron bars
      gfx.lineStyle(2, 0xfef3c7, 0.75);
      gfx.lineBetween(0, dy + 4, 0, dy + dh - 4);
      gfx.fillStyle(0xfb923c, 0.75);
      gfx.fillRect(dx + 5, dy + dh * 0.45, dw - 10, 4);
    } else if (legIdx === 4) {
      // LEG 5: Fiber-Optic Low-Ping Express Terminal (Speed Chevrons + Optical Beams)
      gfx.fillStyle(0x818cf8, 0.85);
      gfx.fillRect(-w * 0.5 + 6, -h * 0.5 + 7, w - 12, 9);
      gfx.lineStyle(2.4, 0x34d399, 0.95);
      for (let cy = dy + 14; cy <= dy + dh - 10; cy += 12) {
        gfx.lineBetween(-10, cy + 4, 0, cy - 3);
        gfx.lineBetween(0, cy - 3, 10, cy + 4);
      }
    } else {
      // LEG 6: Grand Central Server Mainframe Core (Server Spires + Telemetry LEDs)
      gfx.fillStyle(col, 0.25);
      gfx.fillRoundedRect(-w * 0.5 + 6, -h * 0.5 + 6, w - 12, 13, 6);
      for (let i = 0; i < 3; i++) {
        gfx.fillStyle(unlocked ? (i === 2 ? 0xfbbf24 : 0x34d399) : 0xf43f5e, 1);
        gfx.fillCircle(-w * 0.5 + 14 + i * 10, -h * 0.5 + 12.5, 2.6);
      }
      // Crown mainframe spires
      gfx.fillStyle(0x334155, 1);
      gfx.fillRoundedRect(-26, -h * 0.5 - 10, 10, 10, 3);
      gfx.fillRoundedRect(16, -h * 0.5 - 10, 10, 10, 3);
      gfx.fillStyle(unlocked ? 0x34d399 : 0xf43f5e, 1);
      gfx.fillCircle(-21, -h * 0.5 - 11, 3.2);
      gfx.fillCircle(21, -h * 0.5 - 11, 3.2);
    }
  }

  function drawRealisticGate(gfx, kind, w, h, isOpen = false) {
    gfx.clear();
    const isGood = kind === 'httpsValid';
    const isFree = kind === 'freeVpn';
    const isLockedDoor = kind === 'gate403' || kind === 'switchGate' || kind === 'timed';
    const col = isOpen ? 0x10b981 : isGood ? 0x10b981 : isFree ? 0xc084fc : 0xf43f5e;

    if (isLockedDoor) {
      // Heavy Industrial Blast-Door Frame + Laser Shutter Bars (same exact w x h collision footprint)
      gfx.fillStyle(0x140f23, 0.92);
      gfx.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);
      gfx.lineStyle(2.4, 0x64748b, 0.95);
      gfx.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);

      // Left & Right armored door tracks
      gfx.fillStyle(0x334155, 0.95);
      gfx.fillRect(-w * 0.5 + 2, -h * 0.5 + 12, 5, h - 24);
      gfx.fillRect(w * 0.5 - 7, -h * 0.5 + 12, 5, h - 24);

      // Top & Bottom caution hazard stripe plates
      gfx.fillStyle(0xfbbf24, 0.92);
      gfx.fillRoundedRect(-w * 0.5 + 2, -h * 0.5 + 2, w - 4, 10, 4);
      gfx.fillRoundedRect(-w * 0.5 + 2, h * 0.5 - 12, w - 4, 10, 4);
      gfx.fillStyle(0x18181b, 0.9);
      for (let sy = -h * 0.5 + 3; sy < -h * 0.5 + 10; sy += 4) {
        gfx.fillRect(-w * 0.5 + 5, sy, Math.max(4, w - 10), 2);
      }

      // Horizontal glowing energy barrier bars across door span
      for (let y = -h * 0.5 + 20; y < h * 0.5 - 18; y += 18) {
        gfx.fillStyle(col, isOpen ? 0.25 : 0.85);
        gfx.fillRoundedRect(-w * 0.5 + 8, y, w - 16, 6, 3);
        gfx.fillStyle(0xfef3c7, isOpen ? 0.15 : 0.55);
        gfx.fillRect(-w * 0.5 + 10, y + 2, Math.max(2, w - 20), 2);
      }

      // Central Metallic Security Lock Hub
      gfx.fillStyle(0x1e293b, 1);
      gfx.lineStyle(2, col, 1);
      gfx.fillRoundedRect(-w * 0.5 + 4, -14, w - 8, 28, 6);
      gfx.strokeRoundedRect(-w * 0.5 + 4, -14, w - 8, 28, 6);
      gfx.fillStyle(col, 1);
      gfx.fillCircle(0, -2, 4.5);
      gfx.fillRect(-2, 1, 4, 7);
    } else {
      // Scanner Arch Portal (HTTPS 443 / HTTP 80 / Free VPN)
      gfx.fillStyle(col, 0.16);
      gfx.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
      // Twin metallic scanner pylons
      gfx.fillStyle(0x1e293b, 0.95);
      gfx.fillRoundedRect(-w * 0.5, -h * 0.5, 9, h, 4);
      gfx.fillRoundedRect(w * 0.5 - 9, -h * 0.5, 9, h, 4);
      gfx.lineStyle(2, col, 0.95);
      gfx.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
      // Top scanner header & glowing status LED
      gfx.fillStyle(0x0f172a, 0.98);
      gfx.fillRoundedRect(-w * 0.5 - 2, -h * 0.5 - 2, w + 4, 13, 5);
      gfx.fillStyle(col, 1);
      gfx.fillCircle(0, -h * 0.5 + 4.5, 4);
      // Horizontal scan laser lines
      gfx.lineStyle(1.6, col, 0.55);
      for (let y = -h * 0.5 + 22; y < h * 0.5 - 10; y += 16) {
        gfx.lineBetween(-w * 0.5 + 10, y, w * 0.5 - 10, y);
      }
      // Floor scanner plate
      gfx.fillStyle(col, 0.85);
      gfx.fillRoundedRect(-w * 0.5 + 4, h * 0.5 - 5, w - 8, 5, 2.5);
    }
  }

  /**
   * Cute glowing arcade cap for Leg 2 DNS / Routing switches.
   */
  function drawRouterButtonCap(gfx, id, active) {
    gfx.clear();
    const isDns = id === 'sw_dns1';
    const col = active ? 0x10b981 : (isDns ? 0xfbbf24 : 0xc084fc);
    const hi = active ? 0xa7f3d0 : 0xfef3c7;

    // Chunky glossy dome cap (bottom sits at y = 0 inside domeContainer)
    gfx.fillStyle(col, 1);
    gfx.fillRoundedRect(-17, -13, 34, 13, 6);
    gfx.lineStyle(2, hi, 0.95);
    gfx.strokeRoundedRect(-17, -13, 34, 13, 6);

    // Specular shine highlight strip
    gfx.fillStyle(hi, 0.55);
    gfx.fillRoundedRect(-12, -11, 14, 3, 1.5);

    if (active) {
      // Crisp active checkmark bars
      gfx.lineStyle(2.4, 0x052e16, 0.95);
      gfx.lineBetween(-5, -6, -1, -3);
      gfx.lineBetween(-1, -3, 6, -9);
    } else if (isDns) {
      // Mini DNS linked nodes emblem
      gfx.lineStyle(1.5, 0x1e1b2e, 0.9);
      gfx.lineBetween(-7, -6.5, 0, -6.5);
      gfx.lineBetween(0, -6.5, 7, -6.5);
      gfx.fillStyle(0x1e1b2e, 0.95);
      gfx.fillCircle(-7, -6.5, 2.1);
      gfx.fillCircle(0, -6.5, 2.3);
      gfx.fillCircle(7, -6.5, 2.1);
    } else {
      // Routing directional chevrons (>>)
      gfx.lineStyle(2.2, 0x1e1b2e, 0.95);
      gfx.lineBetween(-6, -9.5, -2, -6.5);
      gfx.lineBetween(-2, -6.5, -6, -3.5);
      gfx.lineBetween(1, -9.5, 5, -6.5);
      gfx.lineBetween(5, -6.5, 1, -3.5);
    }
  }

  /**
   * Comical arcade smash-dome button for Leg 4 timed UDP gate.
   */
  function drawTimedSmashButton(gfx, pressed) {
    gfx.clear();
    // Base slate plate flush with platform top (y = 0)
    gfx.fillStyle(0x1e293b, 1);
    gfx.fillRoundedRect(-28, -9, 56, 9, 4);
    gfx.lineStyle(1.8, 0x94a3b8, 0.9);
    gfx.strokeRoundedRect(-28, -9, 56, 9, 4);
    // Caution amber stripes on base bezel
    gfx.fillStyle(0xfbbf24, 0.9);
    for (let sx = -20; sx <= 14; sx += 11) {
      gfx.fillRect(sx, -6, 6, 3);
    }
    // Zig-zag spring plunger neck
    gfx.lineStyle(2.2, 0xe2e8f0, 0.9);
    const springH = pressed ? -11 : -16;
    gfx.lineBetween(-10, -9, 10, (springH - 9) * 0.5);
    gfx.lineBetween(10, (springH - 9) * 0.5, -10, springH);

    // Big glossy dome mushroom cap
    const col = pressed ? 0x10b981 : 0xf43f5e;
    const hi = pressed ? 0xa7f3d0 : 0xfef3c7;
    const capY = pressed ? -13 : -21;
    const capH = pressed ? 10 : 18;
    gfx.fillStyle(col, 1);
    gfx.fillEllipse(0, capY, 46, capH);
    gfx.lineStyle(2.2, hi, 0.95);
    gfx.strokeEllipse(0, capY, 46, capH);
    // Cute shine bubble
    gfx.fillStyle(0xffffff, 0.52);
    gfx.fillEllipse(-9, capY - capH * 0.2, 13, Math.max(3, capH * 0.24));
    // Speed bolt / timer tick mark on cap
    gfx.fillStyle(pressed ? 0x052e16 : 0xfef3c7, 0.95);
    gfx.fillTriangle(1, capY - capH * 0.3, -4, capY + 1, 1, capY + 1);
    gfx.fillTriangle(-1, capY + capH * 0.3, 4, capY - 1, -1, capY - 1);
  }

  /**
   * Cute spring launch pad for Leg 4 retry teleport.
   */
  function drawRetryLaunchPad(gfx) {
    gfx.clear();
    gfx.fillStyle(0x1e293b, 1);
    gfx.fillRoundedRect(-23, -7, 46, 7, 3);
    gfx.lineStyle(2, 0xfbbf24, 0.9);
    gfx.lineBetween(-12, -7, 0, -13);
    gfx.lineBetween(0, -13, 12, -7);
    gfx.fillStyle(0xf97316, 1);
    gfx.fillRoundedRect(-21, -18, 42, 7, 3.5);
    gfx.lineStyle(1.6, 0xfef3c7, 0.95);
    gfx.strokeRoundedRect(-21, -18, 42, 7, 3.5);
  }

  /**
   * Three distinct cyber-defense hardware modules for Leg 6 DDoS mitigation.
   */
  function drawDdosShieldModule(gfx, id, active) {
    gfx.clear();
    const isWaf = id === 'node_west';
    const isAcl = id === 'node_sky';
    const mainCol = active ? 0x10b981 : (isWaf ? 0xf97316 : isAcl ? 0xa855f7 : 0xf43f5e);
    const hiCol = active ? 0xa7f3d0 : 0xfef3c7;

    // Outer hexagonal holo-chassis
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i - Math.PI / 6;
      pts.push({ x: Math.cos(ang) * 26, y: Math.sin(ang) * 26 });
    }
    gfx.fillStyle(0x161026, 0.94);
    gfx.fillPoints(pts, true);
    gfx.lineStyle(2.6, mainCol, 0.98);
    gfx.strokePoints(pts, true);

    if (isWaf) {
      // WAF Traffic Filter Sieve: incoming threat dots blocked on top, clean diamond output below
      gfx.lineStyle(2, hiCol, 0.92);
      gfx.lineBetween(-15, -6, 15, -6);
      gfx.lineBetween(-11, 2, 11, 2);
      gfx.lineBetween(-7, 10, 7, 10);
      gfx.lineStyle(1.4, mainCol, 0.75);
      gfx.lineBetween(-10, -11, -10, 12);
      gfx.lineBetween(0, -11, 0, 12);
      gfx.lineBetween(10, -11, 10, 12);
      // Incoming noisy dots vs filtered clean emerald jewel below
      gfx.fillStyle(active ? 0x34d399 : 0xf43f5e, 0.95);
      gfx.fillCircle(-8, -13, 2.5);
      gfx.fillCircle(7, -14, 2.5);
      gfx.fillStyle(active ? 0x34d399 : 0xfbbf24, 1);
      gfx.fillCircle(0, 15, 3);
    } else if (isAcl) {
      // ACL Biometric Shield + Keyhole Lock
      const sh = [
        { x: -14, y: -14 },
        { x: 14, y: -14 },
        { x: 15, y: 1 },
        { x: 0, y: 16 },
        { x: -15, y: 1 }
      ];
      gfx.fillStyle(mainCol, active ? 0.34 : 0.22);
      gfx.fillPoints(sh, true);
      gfx.lineStyle(2.2, hiCol, 0.95);
      gfx.strokePoints(sh, true);
      // Keyhole iris
      gfx.fillStyle(hiCol, 1);
      gfx.fillCircle(0, -3, 4.2);
      gfx.fillTriangle(0, -1, -3.2, 8, 3.2, 8);
      if (active) {
        gfx.lineStyle(1.8, 0x34d399, 0.95);
        gfx.strokeCircle(0, 0, 18);
      }
    } else {
      // Load Balancer 3-Way Server Hub
      const targets = [{ x: -13, y: -12 }, { x: 0, y: -15 }, { x: 13, y: -12 }];
      targets.forEach((t, idx) => {
        const branchActive = active || idx === 1;
        gfx.lineStyle(2.2, branchActive ? (active ? 0x34d399 : 0xf43f5e) : 0x475569, 0.95);
        gfx.lineBetween(0, 10, t.x, t.y + 4);
        gfx.fillStyle(branchActive ? (active ? 0x10b981 : 0xf43f5e) : 0x334155, 1);
        gfx.fillRoundedRect(t.x - 5, t.y - 4, 10, 8, 2.5);
        gfx.lineStyle(1.2, hiCol, active ? 0.9 : 0.45);
        gfx.strokeRoundedRect(t.x - 5, t.y - 4, 10, 8, 2.5);
      });
      // Central distributor hub
      gfx.fillStyle(hiCol, 1);
      gfx.fillCircle(0, 11, 5.2);
      gfx.fillStyle(mainCol, 1);
      gfx.fillCircle(0, 11, 2.6);
    }
  }

  /* =====================================================================
     BLURRED DEPTH-OF-FIELD WARM ATMOSPHERIC BACKDROP (ZERO CYAN!)
  ===================================================================== */
  function getZoneTheme(zone, sealed) {
    if (zone === 'http' && sealed) zone = 'https';
    const map = {
      http:  { a1: '#f97316', a2: '#fb7185', a1Hex: 0xf97316, a2Hex: 0xfb7185, bgTop: '#160d1f', bgBot: '#291528' },
      https: { a1: '#10b981', a2: '#fbbf24', a1Hex: 0x10b981, a2Hex: 0xfbbf24, bgTop: '#0b1917', bgBot: '#132b24' },
      dns:   { a1: '#a855f7', a2: '#fbbf24', a1Hex: 0xa855f7, a2Hex: 0xfbbf24, bgTop: '#150f26', bgBot: '#251840' },
      vpn:   { a1: '#c084fc', a2: '#f59e0b', a1Hex: 0xc084fc, a2Hex: 0xf59e0b, bgTop: '#1a111d', bgBot: '#2d1c24' },
      loss:  { a1: '#f43f5e', a2: '#fb923c', a1Hex: 0xf43f5e, a2Hex: 0xfb923c, bgTop: '#1a0e16', bgBot: '#2d1520' },
      ping:  { a1: '#fbbf24', a2: '#c084fc', a1Hex: 0xfbbf24, a2Hex: 0xc084fc, bgTop: '#17121c', bgBot: '#29201c' },
      ddos:  { a1: '#fb923c', a2: '#f43f5e', a1Hex: 0xfb923c, a2Hex: 0xf43f5e, bgTop: '#180d1e', bgBot: '#2c1324' }
    };
    return map[zone] || map.https;
  }

  function formatRtlText(text) {
    const str = String(text || '');
    if (!/[\u0600-\u06FF]/.test(str)) return str;
    return str.split('\n').map((line) => (/[\u0600-\u06FF]/.test(line) ? `\u202B${line}\u202C` : line)).join('\n');
  }

  function drawRoundedBox(gfx, w, h, fillHex, fillAlpha, strokeHex, strokeAlpha, radius = 10, clear = true) {
    if (clear) gfx.clear();
    if (fillAlpha > 0) {
      gfx.fillStyle(fillHex, fillAlpha);
      gfx.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, radius);
    }
    if (strokeAlpha > 0 && strokeHex !== null) {
      gfx.lineStyle(2.4, strokeHex, strokeAlpha);
      gfx.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, radius);
    }
  }

  function addCrispText(scene, x, y, text, style = {}) {
    return scene.add.text(x, y, formatRtlText(text), {
      fontFamily: 'Vazirmatn, Tahoma, sans-serif',
      resolution: 2.5,
      padding: { x: 2, y: 2 },
      ...style
    });
  }

  function addRoundedBadgeText(scene, x, y, text, textColor, strokeHex, fontSize = '12px', depth = 6) {
    const txt = addCrispText(scene, x, y, text, {
      fontSize,
      fontStyle: 'bold',
      color: textColor,
      align: 'center',
      padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setDepth(depth + 1);
    const w = Math.max(44, txt.width + 10);
    const h = Math.max(24, txt.height + 4);
    const bg = scene.add.graphics().setDepth(depth);
    bg.fillStyle(0x161026, 0.94);
    bg.fillRoundedRect(x - w * 0.5, y - h * 0.5, w, h, 9);
    bg.lineStyle(1.6, strokeHex, 0.9);
    bg.strokeRoundedRect(x - w * 0.5, y - h * 0.5, w, h, 9);
    return { txt, bg };
  }

  function drawDashedSegment(gfx, x1, y1, x2, y2, dashLen = 6, gapLen = 4) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const ux = dx / dist;
    const uy = dy / dist;
    for (let pos = 0; pos < dist; pos += dashLen + gapLen) {
      const end = Math.min(dist, pos + dashLen);
      gfx.lineBetween(x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end);
    }
  }

  function drawDashedRect(gfx, x, y, w, h, dashLen = 6, gapLen = 4) {
    drawDashedSegment(gfx, x, y, x + w, y, dashLen, gapLen);
    drawDashedSegment(gfx, x + w, y, x + w, y + h, dashLen, gapLen);
    drawDashedSegment(gfx, x + w, y + h, x, y + h, dashLen, gapLen);
    drawDashedSegment(gfx, x, y + h, x, y, dashLen, gapLen);
  }

  function buildBlurredBackdrop(scene, theme, keySuffix) {
    const texKey = `bg_blur_v5_${keySuffix}`;
    const bw = LOGICAL_W * 2;
    const bh = LOGICAL_H * 2;
    if (!scene.textures.exists(texKey)) {
      const tex = scene.textures.createCanvas(texKey, bw, bh);
      const ctx = tex.getContext();

      const grad = ctx.createLinearGradient(0, 0, 0, bh);
      grad.addColorStop(0, theme.bgTop);
      grad.addColorStop(1, theme.bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, bw, bh);

      ctx.save();
      if ('filter' in ctx) ctx.filter = 'blur(8px)';
      // Soft ambient horizon glow orbs
      const orb1 = ctx.createRadialGradient(480, 360, 20, 480, 360, 440);
      orb1.addColorStop(0, theme.a1 + '34');
      orb1.addColorStop(1, 'transparent');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, bw, bh);

      const orb2 = ctx.createRadialGradient(1480, 480, 20, 1480, 480, 480);
      orb2.addColorStop(0, theme.a2 + '2e');
      orb2.addColorStop(1, 'transparent');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, bw, bh);

      // Muted rounded city/server silhouettes in deep background
      ctx.fillStyle = 'rgba(18, 12, 26, 0.55)';
      for (let i = 0; i < 9; i++) {
        const rx = i * 232 - 20;
        const rh = 300 + ((i * 126) % 330);
        ctx.beginPath();
        ctx.roundRect(rx, bh - rh, 144, rh + 24, 24);
        ctx.fill();
      }
      ctx.restore();
      tex.refresh();
    }

    const bgImg = scene.add.image(LOGICAL_W, LOGICAL_H, texKey)
      .setOrigin(0.5, 0.5)
      .setScale(0.54)
      .setDepth(-50)
      .setScrollFactor(0);
    const mist = scene.add.rectangle(LOGICAL_W, LOGICAL_H, LOGICAL_W * 1.1, LOGICAL_H * 1.1, 0x100b18, 0.16)
      .setOrigin(0.5, 0.5)
      .setDepth(-20)
      .setScrollFactor(0);
    return { bgImg, mist };
  }

  function refreshActiveCourierFace() {
    if (!App.game) return;
    const faceId = Storage.data.selectedFace || 'default';
    const activeMenu = App.game.scene.isActive('MenuScene') ? App.game.scene.getScene('MenuScene') : null;
    const activePlay = App.game.scene.isActive('PlayScene') ? App.game.scene.getScene('PlayScene') : null;
    const targetScene = activeMenu || activePlay || App.game.scene.getScene('BootScene');
    if (targetScene && targetScene.textures) {
      global.PacketTextures.generateCourierTextures(targetScene, faceId, true);
    }
    if (activeMenu && activeMenu.courier) {
      activeMenu.courier.setTexture(activeMenu.courier.texture.key);
    }
    if (activePlay && activePlay.playerVisual) {
      activePlay.playerVisual.setTexture(activePlay.playerVisual.texture.key);
    }
    if (activePlay && activePlay.player) {
      activePlay.player.setTexture(activePlay.player.texture.key);
    }
  }

  function preloadConfiguredFaces() {
    const presets = global.PacketFacePresets || [];
    const jobs = [];
    for (const p of presets) {
      const src = (p.id === 'custom' && Storage.data.customFaceUrl)
        ? Storage.data.customFaceUrl
        : (p.dataUrl || (window.location.protocol !== 'file:' ? p.customFile : '') || '');
      if (src) {
        jobs.push(global.PacketTextures.loadFaceImage(p.id, src));
      }
    }
    if (jobs.length > 0) {
      Promise.all(jobs).then(() => {
        refreshActiveCourierFace();
        if (typeof UI !== 'undefined' && UI.renderFacePicker) UI.renderFacePicker();
      });
    }
  }

  /* =====================================================================
     BOOT SCENE
  ===================================================================== */
  class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }
    create() {
      preloadConfiguredFaces();
      global.PacketTextures.generateAllTextures(this, Storage.data.selectedFace || 'default');
      this.scene.start('MenuScene');
      if (typeof UI !== 'undefined' && UI.renderFacePicker) UI.renderFacePicker();
    }
  }

  /* =====================================================================
     LIVE BLURRED MENU DIORAMA (Left Showcase + Minimal Right Menu)
  ===================================================================== */
  class MenuScene extends Phaser.Scene {
    constructor() { super('MenuScene'); }
    create() {
      this.cameras.main.setZoom(2);
      this.cameras.main.centerOn(LOGICAL_W * 0.5, LOGICAL_H * 0.5);

      const theme = getZoneTheme('http', false);
      buildBlurredBackdrop(this, theme, 'menu_warm');

      // Rounded warm cyber bridge for courier showcase on left half
      const g = this.add.graphics().setDepth(2);
      g.fillStyle(0x211a33, 1);
      g.fillRoundedRect(-12, 436, LOGICAL_W + 24, 120, 14);
      g.fillStyle(0xf97316, 1);
      g.fillRect(0, 436, LOGICAL_W, 4);

      this.lightsStrip = [];
      for (let x = 0; x < LOGICAL_W + 100; x += 100) {
        const l = this.add.graphics().setDepth(3);
        l.fillStyle(0xfbbf24, 0.35);
        l.fillRoundedRect(0, 0, 32, 6, 3);
        l.setPosition(x, 456);
        this.lightsStrip.push(l);
      }

      // 3x Hi-Res Courier jogging smoothly on the open left half (x = 225)
      this.courier = this.add.sprite(225, 438, 'courier_suit_walk0')
        .setOrigin(0.5, 0.96)
        .setScale(0.64)
        .setDepth(6);
      this.walkTimer = 0;
      this.arabPreviewTimer = 0;

      // Floating warm sparks
      this.emitter = this.add.particles(0, 0, 'particle_glow', {
        x: { min: 40, max: 460 },
        y: { min: 140, max: 430 },
        speedY: { min: -24, max: -8 },
        scale: { start: 0.34, end: 0 },
        alpha: { start: 0.5, end: 0 },
        tint: [0xfbbf24, 0xf97316, 0xa855f7],
        lifespan: 2400,
        frequency: 260
      }).setDepth(4);
    }

    update(_, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1000);
      global.PacketAudio.setZone('menu');
      global.PacketAudio.tickMusic(dt);

      for (const l of this.lightsStrip) {
        l.x -= 140 * dt;
        if (l.x < -40) l.x += LOGICAL_W + 100;
      }

      this.walkTimer += dt * 10;
      this.arabPreviewTimer += dt;
      const cycle = Math.floor(this.arabPreviewTimer / 4) % 3;
      const variant = cycle === 0 ? 'suit' : cycle === 1 ? 'https' : 'arab';
      const poses = ['walk0', 'walk1', 'walk2', 'walk3'];
      const pose = poses[Math.floor(this.walkTimer) % 4];
      this.courier.setTexture(`courier_${variant}_${pose}`);
      this.courier.y = 438 - Math.abs(Math.sin(this.walkTimer * 0.5 * Math.PI)) * 2.5;
      this.courier.setRotation(0.03 + Math.sin(this.walkTimer * 0.5) * 0.014);
    }
  }

  /* =====================================================================
     PLAY SCENE (6 NON-LINEAR STAGES + FIXED ELEVATORS + ARROW CONTROLS)
  ===================================================================== */
  class PlayScene extends Phaser.Scene {
    constructor() { super('PlayScene'); }

    init(data) {
      this.legIdx = data && typeof data.legIdx === 'number' ? data.legIdx : 0;
    }

    create() {
      App.activePlayScene = this;
      InputState.endFrame();
      const def = global.PacketLevels[this.legIdx];
      this.def = def;
      this.elapsed = 0;
      this.sealed = false;
      this.vpnOn = false;
      this.freeVpnTimer = 0;
      this.freeVpnTainted = false;
      this.freeVpnWarned = false;
      this.freeVpnCountdownTxt = null;
      this.protoMode = 'tcp';
      this.leak = 0;
      this.respawnPos = { x: def.spawn.x, y: def.spawn.y };
      this.invulnTimer = 0;
      this.dashTimer = 0;
      this.dashCooldown = 0;
      this.portalCooldown = 0;
      this.droppingThrough = 0;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.wasGrounded = false;
      this.walkTimer = 0;
      this.facing = 1;
      this.currentMult = 1;
      this.currentPing = 24;
      this.trailHistory = [];
      this.bubbles = [];
      this.bubbleCooldowns = {};
      this.activatedNodes = 0;
      this.runwayShown = false;
      this.introTimer = 0;
      this.guideTimer = 0;
      this.guideOnboardTimer = 3.8;
      this.squashX = 1;
      this.squashY = 1;
      this.guideItems = [];

      this.physics.world.setBounds(0, 0, def.width, def.height + 120);
      this.cameras.main.setBounds(0, 0, def.width, def.height);
      this.cameras.main.setZoom(2);
      this.baseZoom = 2;

      const theme = getZoneTheme(def.zone, false);
      this.theme = theme;
      buildBlurredBackdrop(this, theme, def.zone);

      this.emitter = this.add.particles(0, 0, 'particle_glow', {
        speed: { min: 45, max: 185 },
        scale: { start: 0.62, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 450,
        emitting: false
      }).setDepth(30);

      this.zoneGfx = this.add.graphics().setDepth(0);
      this.drawZoneBackdrops();

      this.solidGroup = this.physics.add.staticGroup();
      this.onewayGroup = this.physics.add.staticGroup();
      this.crumblePlatforms = [];
      this.routerBridges = [];
      this.latencyBridges = [];
      this.buildPlatforms();

      this.elevators = [];
      this.buildElevators();

      this.build404Pits();
      this.buildSigns();

      if (def.runwayStartX && def.runwaySummary) {
        const floorY = this.legIdx === 3 ? 490 : 660;
        const summaryY = floorY >= 640 ? floorY + 46 : floorY - 108;
        this.registerGuide(addRoundedBadgeText(this, def.runwayStartX + 205, summaryY, def.runwaySummary, '#d1fae5', 0x10b981, '11.5px', 6));
      }

      this.gates = [];
      this.buildGates();
      this.routerSwitches = [];
      this.buildRouterSwitches();
      this.portals = [];
      this.buildPortals();
      this.checkpoints = [];
      this.buildCheckpoints();
      this.tcpStations = [];
      this.buildTcpStations();
      this.zappers = [];
      this.buildZappers();
      this.ddosNodes = [];
      this.buildDdosNodes();
      this.ddosSpawners = [];
      this.buildDdosSpawners();
      this.timedState = null;
      this.buildTimedRun();
      this.latencySwitches = [];
      this.buildLatencySwitches();

      this.dataBits = [];
      for (const b of (def.dataBits || [])) {
        const sp = this.add.sprite(b.x, b.y, 'databit').setScale(0.44).setDepth(8);
        this.tweens.add({ targets: sp, y: b.y - 6, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.dataBits.push({ x: b.x, y: b.y, collected: false, sprite: sp });
      }

      this.sniffers = [];
      this.snifferGfx = this.add.graphics().setDepth(3);
      for (const s of (def.sniffers || [])) {
        const sp = this.add.sprite(s.x, s.y, 'sniffer_0').setOrigin(0.5, 1).setScale(0.38).setDepth(9);
        this.sniffers.push({ ...s, sprite: sp, animTimer: 0 });
      }

      this.lagDrones = [];
      this.lagGfx = this.add.graphics().setDepth(8);
      for (const d of (def.lagDrones || [])) {
        const halfW = (d.w || 42) * 0.5;
        const halfH = (d.h || 42) * 0.5;
        const realSprite = this.add.sprite(d.x + halfW, d.y + halfH - 2, 'ping_enemy_dashed')
          .setScale(0.38)
          .setDepth(9);
        const sp = this.add.sprite(d.x + halfW, d.y + halfH - 2, 'ping_enemy')
          .setScale(0.38)
          .setAlpha(0.92)
          .setDepth(10);
        this.lagDrones.push({
          ...d,
          realSprite,
          sprite: sp,
          history: [{ t: 0, x: d.x, y: d.y, dir: d.dir }]
        });
      }

      this.buildGoal();

      this.followers = [];
      const fCount = def.followerCount || 0;
      for (let i = 0; i < fCount; i++) {
        const sp = this.add.sprite(def.spawn.x - (i + 1) * 24, def.spawn.y + 20, 'packet_tcp').setScale(0.38).setDepth(11);
        this.followers.push({ idx: i, alive: true, x: sp.x, y: sp.y, sprite: sp });
      }

      // Ensure latest chosen character outfit & head portrait is active
      global.PacketTextures.generateCourierTextures(this, Storage.data.selectedFace || 'default', true);
      // 3x Hi-Res Courier (144x192 @ 0.36 scale -> 51.8x69.1 visual, 26.6x42.5 steady hitbox)
      this.player = this.physics.add.sprite(def.spawn.x, def.spawn.y, 'courier_suit_idle').setScale(0.36).setVisible(false).setDepth(12);
      this.player.body.setSize(74, 118);
      this.player.body.setOffset(35, 65);
      this.player.body.setMaxVelocity(700, 1150);
      this.player.body.setCollideWorldBounds(true);

      // Feet-anchored visual sprite for smooth Squash & Stretch without affecting physics hitbox
      this.playerVisual = this.add.sprite(def.spawn.x, def.spawn.y + 31.32, 'courier_suit_idle')
        .setOrigin(0.5, 183 / 192)
        .setScale(0.36)
        .setDepth(12);

      this.physics.add.collider(this.player, this.solidGroup);
      this.physics.add.collider(
        this.player,
        this.onewayGroup,
        null,
        (plr, plat) => {
          if (this.droppingThrough > 0) return false;
          return plr.body.velocity.y >= 0 && plr.body.prev.y + plr.body.height <= plat.getTopLeft().y + 22;
        }
      );

      // Rock-Solid Moving Elevator Colliders (Velocity-based one-way!)
      for (const el of this.elevators) {
        this.physics.add.collider(
          this.player,
          el.rect,
          null,
          (plr, elevRect) => {
            if (this.droppingThrough > 0) return false;
            const elevTop = elevRect.body.top;
            const prevBot = plr.body.prev.y + plr.body.height;
            return plr.body.velocity.y >= elevRect.body.velocity.y - 35 && prevBot <= elevTop + 24;
          }
        );
      }

      for (const item of this.crumblePlatforms) {
        this.physics.add.collider(this.player, item.rect, () => {
          if (item.state === 'idle' && this.player.body.touching.down) {
            item.state = 'shaking';
            item.timer = 0.72;
          }
        });
      }

      for (const br of this.routerBridges) {
        this.physics.add.collider(this.player, br.rect);
      }
      for (const lb of this.latencyBridges) {
        this.physics.add.collider(this.player, lb.rect);
      }

      this.cameras.main.startFollow(this.player, true, 0.14, 0.16);
      this.cameras.main.setFollowOffset(-40, 20);

      global.PacketAudio.setZone(def.zone);
      UI.syncScreens();
      UI.updateHud(this);
    }

    registerGuide(item) {
      if (!item) return;
      const targets = item.txt && item.bg ? [item.txt, item.bg] : [item];
      targets.forEach((t) => {
        t.setVisible(false).setAlpha(0);
        this.guideItems.push(t);
      });
    }

    showGuidesFor(sec = 5.0) {
      this.guideTimer = sec;
      this.guideOnboardTimer = 0;
      for (const t of this.guideItems) {
        t.setVisible(true).setAlpha(1);
      }
      const def = this.def;
      const useSummary = !!(def.runwaySummary && ((def.runwayStartX && this.player.x >= def.runwayStartX) || (def.goal && def.goal.requiresNodes && this.activatedNodes >= def.goal.requiresNodes)));
      const msg = useSummary ? def.runwaySummary : def.introLine;
      const tag = useSummary ? 'نتیجه' : 'راهنما';
      this.introTimer = sec;
      UI.showIntro(msg, tag);
      global.PacketAudio.playSwitch();
      UI.updateHud(this);
    }

    hideGuides() {
      this.guideTimer = 0;
      this.introTimer = 0;
      for (const t of this.guideItems) {
        t.setVisible(false).setAlpha(0);
      }
      document.getElementById('intro-banner').classList.remove('visible');
    }

    drawZoneBackdrops() {
      const g = this.zoneGfx;
      g.clear();
      if (this.def.slowZones) {
        for (const z of this.def.slowZones) {
          g.fillStyle(0xfbbf24, 0.08);
          g.fillRoundedRect(z.x, 420, z.w, 240, 14);
          g.lineStyle(2, 0xfbbf24, 0.4);
          g.strokeRoundedRect(z.x, 420, z.w, 240, 14);
        }
      }
      if (this.def.pingZones) {
        for (const pz of this.def.pingZones) {
          g.fillStyle(0xa855f7, 0.06);
          g.fillRoundedRect(pz.x, 220, pz.w, 440, 14);
          g.lineStyle(1.5, 0xa855f7, 0.28);
          g.strokeRoundedRect(pz.x, 220, pz.w, 440, 14);
        }
      }
      if (this.def.expressLane) {
        const el = this.def.expressLane;
        g.fillStyle(0x10b981, 0.09);
        g.fillRoundedRect(el.x, el.y, el.w, el.h, 14);
        g.lineStyle(2, 0x10b981, 0.58);
        g.strokeRoundedRect(el.x, el.y, el.w, el.h, 14);
      }
    }

    drawBridgeVisual(gfx, w, h, active, activeCol = 0x10b981) {
      gfx.clear();
      const hw = w * 0.5;
      const hh = h * 0.5;
      const col = active ? activeCol : 0xf43f5e;
      // Left & Right Bridge Emitter Anchors
      gfx.fillStyle(0x1e293b, 0.96);
      gfx.fillRoundedRect(-hw, -hh - 2, 12, h + 4, 4);
      gfx.fillRoundedRect(hw - 12, -hh - 2, 12, h + 4, 4);
      gfx.fillStyle(col, 1);
      gfx.fillCircle(-hw + 6, 0, 3);
      gfx.fillCircle(hw - 6, 0, 3);

      // Segmented Energy Deck Plates
      gfx.fillStyle(col, active ? 0.34 : 0.10);
      gfx.fillRoundedRect(-hw + 11, -hh + 1, w - 22, h - 2, 6);
      gfx.lineStyle(2, col, active ? 0.95 : 0.55);
      gfx.strokeRoundedRect(-hw + 11, -hh + 1, w - 22, h - 2, 6);
      if (active) {
        gfx.fillStyle(0xfef3c7, 0.45);
        for (let sx = -hw + 22; sx < hw - 22; sx += 26) {
          gfx.fillRect(sx, -hh + 3, 14, 2.5);
        }
      }
    }

    buildPlatforms() {
      const a1 = this.theme.a1Hex;
      for (const pl of this.def.platforms) {
        if (pl.type === 'solid') {
          const isFloating = pl.h <= 60;
          const corners = isFloating ? { tl: 10, tr: 10, bl: 10, br: 10 } : { tl: 10, tr: 10, bl: 0, br: 0 };
          const gfx = this.add.graphics().setDepth(2);

          // Main reinforced dark metal chassis
          gfx.fillStyle(0x1b152b, 1);
          gfx.fillRoundedRect(pl.x, pl.y, pl.w, pl.h, corners);

          if (isFloating) {
            // Floating Steel Truss Deck
            gfx.fillStyle(0x28203f, 0.95);
            gfx.fillRoundedRect(pl.x + 3, pl.y + 8, Math.max(4, pl.w - 6), Math.max(4, pl.h - 12), 5);
            // Diagonal structural X-truss ribs
            gfx.lineStyle(1.4, 0x94a3b8, 0.16);
            for (let rx = pl.x + 12; rx < pl.x + pl.w - 22; rx += 26) {
              gfx.lineBetween(rx, pl.y + 9, rx + 14, pl.y + pl.h - 5);
              gfx.lineBetween(rx + 14, pl.y + 9, rx, pl.y + pl.h - 5);
            }
            // Beveled top deck curb + glowing accent strip + rivets
            gfx.fillStyle(0x334155, 0.95);
            gfx.fillRoundedRect(pl.x + 1, pl.y + 3, Math.max(4, pl.w - 2), 6, 2);
            gfx.fillStyle(a1, 1);
            gfx.fillRoundedRect(pl.x + 1, pl.y, Math.max(4, pl.w - 2), 4, { tl: 10, tr: 10, bl: 1, br: 1 });
            gfx.lineStyle(1.8, a1, 0.45);
            gfx.strokeRoundedRect(pl.x, pl.y, pl.w, pl.h, corners);
            gfx.fillStyle(0xfef3c7, 0.55);
            gfx.fillCircle(pl.x + 8, pl.y + 12, 1.8);
            gfx.fillCircle(pl.x + pl.w - 8, pl.y + 12, 1.8);
          } else {
            // Ground Slab: Vertical Structural Columns + Fiber Conduit + Tread Curb
            for (let colX = pl.x + 48; colX < pl.x + pl.w - 40; colX += 135) {
              gfx.fillStyle(0x130e20, 0.92);
              gfx.fillRect(colX, pl.y + 12, 26, pl.h - 14);
              gfx.fillStyle(0x2c2246, 0.5);
              gfx.fillRect(colX + 4, pl.y + 14, 4, pl.h - 18);
              gfx.fillRect(colX + 18, pl.y + 14, 4, pl.h - 18);
            }
            // Brushed top steel walkway curb + tread ribs
            gfx.fillStyle(0x2e2547, 1);
            gfx.fillRect(pl.x + 1, pl.y + 4, Math.max(4, pl.w - 2), 10);
            gfx.fillStyle(a1, 1);
            gfx.fillRoundedRect(pl.x + 1, pl.y, Math.max(4, pl.w - 2), 5, { tl: 10, tr: 10, bl: 1, br: 1 });
            gfx.fillStyle(0xfef3c7, 0.16);
            for (let tx = pl.x + 14; tx < pl.x + pl.w - 14; tx += 22) {
              gfx.fillRect(tx, pl.y + 6, 10, 3);
            }
            // Sub-surface horizontal fiber conduit & junction nodes (stays cleanly above underground signs)
            gfx.lineStyle(1.6, a1, 0.28);
            gfx.lineBetween(pl.x + 8, pl.y + 21, pl.x + pl.w - 8, pl.y + 21);
            for (let jx = pl.x + 36; jx < pl.x + pl.w - 24; jx += 92) {
              gfx.fillStyle(0x0f172a, 1);
              gfx.fillRoundedRect(jx - 7, pl.y + 16, 14, 10, 3);
              gfx.fillStyle(a1, 0.72);
              gfx.fillCircle(jx, pl.y + 21, 2.3);
            }
            gfx.lineStyle(1.2, a1, 0.28);
            gfx.strokeRoundedRect(pl.x, pl.y, pl.w, pl.h, corners);
          }

          const bodyRect = this.add.rectangle(pl.x + pl.w * 0.5, pl.y + pl.h * 0.5, pl.w, pl.h, 0, 0);
          this.physics.add.existing(bodyRect, true);
          this.solidGroup.add(bodyRect);
        } else if (pl.type === 'oneway') {
          // Suspended Metal Grate Catwalk with Steel End Clamps
          const gfx = this.add.graphics().setDepth(2);
          gfx.fillStyle(0x1f1933, 0.92);
          gfx.fillRoundedRect(pl.x, pl.y, pl.w, pl.h, 6);
          // Diagonal grate bars inside catwalk
          gfx.lineStyle(1.3, a1, 0.34);
          for (let gx = pl.x + 10; gx < pl.x + pl.w - 14; gx += 14) {
            gfx.lineBetween(gx, pl.y + pl.h - 2, gx + 8, pl.y + 4);
          }
          // Twin end steel mounting brackets
          gfx.fillStyle(0x475569, 1);
          gfx.fillRoundedRect(pl.x, pl.y - 1, 8, pl.h + 2, 3);
          gfx.fillRoundedRect(pl.x + pl.w - 8, pl.y - 1, 8, pl.h + 2, 3);
          // Dual-highlight upper rail
          gfx.fillStyle(a1, 0.98);
          gfx.fillRoundedRect(pl.x + 1, pl.y, Math.max(4, pl.w - 2), 4.5, 3);
          gfx.fillStyle(0xfef3c7, 0.4);
          gfx.fillRect(pl.x + 8, pl.y + 1, Math.max(4, pl.w - 16), 1.4);

          const bodyRect = this.add.rectangle(pl.x + pl.w * 0.5, pl.y + pl.h * 0.5, pl.w, pl.h, 0, 0);
          this.physics.add.existing(bodyRect, true);
          this.onewayGroup.add(bodyRect);
        } else if (pl.type === 'crumble') {
          // Realistic Cracked Fragile Ceramic/Masonry Bridge Slab
          const gfx = this.add.graphics().setDepth(3);
          const hw = pl.w * 0.5;
          const hh = pl.h * 0.5;
          gfx.fillStyle(0x5c210e, 0.96);
          gfx.fillRoundedRect(-hw, -hh, pl.w, pl.h, 7);
          // Individual weathered tile blocks
          gfx.fillStyle(0x7c2d12, 0.95);
          for (let tx = -hw + 5; tx < hw - 18; tx += 28) {
            gfx.fillRoundedRect(tx, -hh + 3, Math.min(24, hw - tx - 3), pl.h - 6, 3);
          }
          // Jagged dark fracture cracks showing fragility
          gfx.lineStyle(2, 0x1e0b05, 0.92);
          for (let cx = -hw + 26; cx < hw - 20; cx += 40) {
            gfx.lineBetween(cx, -hh + 1, cx + 6, 0);
            gfx.lineBetween(cx + 6, 0, cx + 1, hh - 1);
          }
          gfx.lineStyle(2, 0xfb923c, 0.95);
          gfx.strokeRoundedRect(-hw, -hh, pl.w, pl.h, 7);
          // End hazard rivets
          gfx.fillStyle(0xfbbf24, 1);
          gfx.fillCircle(-hw + 6, 0, 2.2);
          gfx.fillCircle(hw - 6, 0, 2.2);
          gfx.setPosition(pl.x + hw, pl.y + hh);

          const bodyRect = this.add.rectangle(pl.x + hw, pl.y + hh, pl.w, pl.h, 0, 0);
          this.physics.add.existing(bodyRect, true);
          const item = { ...pl, gfx, rect: bodyRect, state: 'idle', timer: 0 };
          this.crumblePlatforms.push(item);
        } else if (pl.type === 'routerBridge' || pl.type === 'latencyBridge') {
          const rect = this.add.rectangle(pl.x + pl.w * 0.5, pl.y + pl.h * 0.5, pl.w, pl.h, 0, 0);
          this.physics.add.existing(rect, true);
          rect.body.enable = false;
          const gfx = this.add.graphics().setPosition(pl.x + pl.w * 0.5, pl.y + pl.h * 0.5).setDepth(2);
          this.drawBridgeVisual(gfx, pl.w, pl.h, false);
          const obj = { ...pl, rect, gfx, active: false };
          if (pl.type === 'routerBridge') this.routerBridges.push(obj);
          else this.latencyBridges.push(obj);
        }
      }
    }

    buildElevators() {
      for (const el of (this.def.elevators || [])) {
        const rect = this.add.rectangle(el.startX + el.w * 0.5, el.startY, el.w, el.h, 0, 0).setDepth(4);
        this.physics.add.existing(rect, false);
        rect.body.setImmovable(true);
        rect.body.allowGravity = false;
        rect.body.setFriction(1, 0);

        const gfx = this.add.graphics().setDepth(4);
        const hw = el.w * 0.5;
        const hh = el.h * 0.5;
        // Brushed steel hydraulic capsule + amber thruster strip + hazard notches
        gfx.fillStyle(0x281b3d, 0.98);
        gfx.fillRoundedRect(-hw, -hh, el.w, el.h, 7);
        gfx.fillStyle(0x475569, 1);
        gfx.fillRoundedRect(-hw, -hh, 11, el.h, 4);
        gfx.fillRoundedRect(hw - 11, -hh, 11, el.h, 4);
        gfx.fillStyle(0xf97316, 1);
        gfx.fillRect(-hw + 10, -hh, el.w - 20, 4);
        gfx.fillStyle(0xfbbf24, 0.7);
        for (let tx = -hw + 18; tx < hw - 18; tx += 18) {
          gfx.fillRect(tx, hh - 4, 8, 2.5);
        }
        gfx.lineStyle(2, 0xf97316, 0.95);
        gfx.strokeRoundedRect(-hw, -hh, el.w, el.h, 7);
        gfx.setPosition(rect.x, rect.y);

        // Twin vertical guide rails
        const track = this.add.graphics().setDepth(1);
        track.lineStyle(2, 0x64748b, 0.32);
        track.lineBetween(el.startX + 12, el.endY, el.startX + 12, el.startY);
        track.lineBetween(el.startX + el.w - 12, el.endY, el.startX + el.w - 12, el.startY);
        track.lineStyle(1.5, 0xf97316, 0.3);
        track.lineBetween(el.startX + hw, el.endY, el.startX + hw, el.startY);

        const arrowLbl = addCrispText(this, rect.x, rect.y - 16, '▲ ▼', {
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#fbbf24'
        }).setOrigin(0.5).setDepth(5);

        this.elevators.push({
          ...el,
          rect,
          gfx,
          arrowLbl,
          dir: -1,
          dwell: 0.4
        });
      }
    }

    build404Pits() {
      for (const pit of (this.def.pits404 || [])) {
        const g = this.add.graphics().setDepth(1);
        g.fillGradientStyle(0xf43f5e, 0xf43f5e, 0xf43f5e, 0xf43f5e, 0.04, 0.04, 0.36, 0.36);
        g.fillRoundedRect(pit.x, pit.y, pit.w, 120, 10);
        addCrispText(this, pit.x + pit.w * 0.5, pit.y + 44, '404', {
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#fb7185'
        }).setOrigin(0.5).setDepth(2);
      }
    }

    buildSigns() {
      for (const sg of (this.def.signs || [])) {
        const strokeHex = parseInt(String(sg.color || '#f97316').replace('#', ''), 16) || 0xf97316;
        // Ground signs go cleanly inside the dark floor slab below the courier's feet;
        // elevated platform signs sit high overhead so the courier never blocks them
        const signY = sg.y >= 640 ? sg.y + 44 : sg.y - 108;
        this.registerGuide(addRoundedBadgeText(this, sg.x, signY, sg.text, '#faf8ff', strokeHex, '12px', 6));
      }
    }

    buildGates() {
      for (const g of (this.def.gates || [])) {
        const isGood = g.kind === 'httpsValid';
        const isFree = g.kind === 'freeVpn';
        const isLockedDoor = g.kind === 'gate403' || g.kind === 'switchGate';
        const col = isGood ? 0x10b981 : isFree ? 0xc084fc : 0xf43f5e;

        const gfx = this.add.graphics().setPosition(g.x + g.w * 0.5, g.y + g.h * 0.5).setDepth(5);
        drawRealisticGate(gfx, g.kind, g.w, g.h, false);

        const lblColor = isGood ? '#34d399' : isFree ? '#e9d5ff' : '#fda4af';
        const shortY = isLockedDoor ? Math.max(g.y - 22, g.y + g.h - 142) : g.y - 20;
        // Always-visible short gate name only (e.g., 443, HTTP 80, 403, VPN رایگان)
        const shortBadge = addRoundedBadgeText(this, g.x + g.w * 0.5, shortY, g.label, lblColor, col, '10.5px', 7);

        // Full descriptive explanation stays hidden until user presses I
        if (g.sub && g.sub !== g.label) {
          this.registerGuide(addRoundedBadgeText(this, g.x + g.w * 0.5, shortY - 28, g.sub, lblColor, col, '10.5px', 7));
        }

        let bodyRect = null;
        if (isLockedDoor) {
          bodyRect = this.add.rectangle(g.x + g.w * 0.5, g.y + g.h * 0.5, g.w, g.h, 0, 0);
          this.physics.add.existing(bodyRect, true);
          this.solidGroup.add(bodyRect);
        }
        this.gates.push({ ...g, gfx, lbl: shortBadge.txt, bodyRect, triggered: false, open: false });
      }
    }

    buildRouterSwitches() {
      for (const sw of (this.def.routerSwitches || [])) {
        const isDns = sw.id === 'sw_dns1';
        const baseCol = isDns ? 0xfbbf24 : 0xc084fc;
        // Sleek arcade switch pedestal flush with platform surface
        const baseGfx = this.add.graphics().setPosition(sw.x, sw.y + 4).setDepth(5);
        baseGfx.fillStyle(0x1e293b, 1);
        baseGfx.fillRoundedRect(-23, 0, 46, 11, 5);
        baseGfx.lineStyle(1.8, 0x64748b, 0.95);
        baseGfx.strokeRoundedRect(-23, 0, 46, 11, 5);
        baseGfx.fillStyle(0x94a3b8, 0.9);
        baseGfx.fillCircle(-17, 5.5, 1.8);
        baseGfx.fillCircle(17, 5.5, 1.8);
        baseGfx.fillStyle(baseCol, 0.95);
        baseGfx.fillCircle(0, 5.5, 2.2);

        // Glowing spring dome cap (bottom-anchored at sw.y + 5 so press squashes cleanly down)
        const domeGfx = this.add.graphics().setPosition(sw.x, sw.y + 5).setDepth(6);
        drawRouterButtonCap(domeGfx, sw.id, false);
        const idleTween = this.tweens.add({
          targets: domeGfx,
          scaleY: 1.09,
          duration: 650,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        // Floating bobbing indicator jewel
        const beacon = this.add.circle(sw.x, sw.y - 14, 3.6, baseCol, 0.95).setStrokeStyle(1.4, 0xfef3c7, 0.9).setDepth(6);
        const beaconTween = this.tweens.add({
          targets: beacon,
          y: sw.y - 19,
          duration: 720,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        const shortName = isDns ? 'DNS' : 'روت';
        const shortBadge = addRoundedBadgeText(this, sw.x, sw.y - 31, shortName, isDns ? '#fbbf24' : '#e9d5ff', baseCol, '10.5px', 7);
        const lbl = addCrispText(this, sw.x, sw.y - 52, sw.label, {
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#fef3c7'
        }).setOrigin(0.5).setDepth(7);
        this.registerGuide(lbl);
        this.routerSwitches.push({
          ...sw,
          gfx: domeGfx,
          baseGfx,
          beacon,
          idleTween,
          beaconTween,
          shortTxt: shortBadge.txt,
          activated: false
        });
      }
    }

    buildPortals() {
      for (const pt of (this.def.portals301 || [])) {
        const isViolet = pt.color === '#a855f7';
        const col = isViolet ? 0xa855f7 : 0xfbbf24;
        const subCol = isViolet ? 0xfbbf24 : 0x10b981;
        const cx = pt.x;
        const cy = pt.y + 28;

        // Ground warp emitter pedestal
        const padGfx = this.add.graphics().setPosition(cx, pt.y + 73).setDepth(5);
        padGfx.fillStyle(0x1e293b, 0.95);
        padGfx.fillRoundedRect(-27, -4, 54, 8, 4);
        padGfx.lineStyle(1.8, col, 0.9);
        padGfx.strokeRoundedRect(-27, -4, 54, 8, 4);
        padGfx.fillStyle(col, 0.9);
        padGfx.fillRoundedRect(-15, -6, 30, 3, 1.5);

        // Soft glowing warp field
        const ring = this.add.circle(cx, cy, 29, col, 0.22).setDepth(6);
        ring.setStrokeStyle(2.6, col, 0.92);
        this.tweens.add({ targets: ring, scale: 1.14, duration: 760, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // Outer spinning orbital arcs + energy motes
        const outerRing = this.add.graphics().setPosition(cx, cy).setDepth(6);
        outerRing.lineStyle(2.4, col, 0.92);
        for (let i = 0; i < 4; i++) {
          const a0 = i * (Math.PI * 0.5) + 0.14;
          outerRing.beginPath();
          outerRing.arc(0, 0, 27, a0, a0 + 0.95, false);
          outerRing.strokePath();
          outerRing.fillStyle(0xfef3c7, 0.95);
          outerRing.fillCircle(Math.cos(a0) * 27, Math.sin(a0) * 27, 2.3);
        }
        this.tweens.add({ targets: outerRing, angle: 360, duration: 2800, repeat: -1, ease: 'Linear' });

        // Counter-rotating inner star-diamond vortex
        const innerRing = this.add.graphics().setPosition(cx, cy).setDepth(7);
        innerRing.lineStyle(2, subCol, 0.95);
        innerRing.strokeRect(-14, -14, 28, 28);
        innerRing.fillStyle(subCol, 0.18);
        innerRing.fillCircle(0, 0, 12);
        this.tweens.add({ targets: innerRing, angle: -360, duration: 1900, repeat: -1, ease: 'Linear' });

        // Directional chevron showing warp elevation (up or down)
        const dirChar = pt.id === 'p_up' ? '▲' : '▼';
        const dirTxt = addCrispText(this, cx, cy, dirChar, {
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#fef3c7'
        }).setOrigin(0.5).setDepth(8);
        this.tweens.add({
          targets: dirTxt,
          y: pt.id === 'p_up' ? cy - 5 : cy + 5,
          duration: 580,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        addRoundedBadgeText(this, cx, pt.y - 14, pt.id === 'p_up' ? '301 ▲' : '301 ▼', '#fef3c7', col, '10.5px', 8);
        const lbl = addCrispText(this, cx, pt.y - 38, pt.label, {
          fontSize: '11.5px',
          fontStyle: 'bold',
          color: '#fef3c7'
        }).setOrigin(0.5).setDepth(8);
        this.registerGuide(lbl);
        this.portals.push({ ...pt, ring, outerRing, innerRing });
      }
    }

    buildCheckpoints() {
      for (const cp of (this.def.checkpoints || [])) {
        const pole = this.add.graphics().setPosition(cp.x, cp.y - 22).setDepth(4);
        drawRoundedBox(pole, 5, 44, 0x716885, 1, null, 0, 2.5);
        const orb = this.add.circle(cp.x + 7, cp.y - 38, 8, 0x3b3154).setStrokeStyle(2, 0xb4acc8).setDepth(5);
        this.checkpoints.push({ ...cp, pole, orb, reached: false });
      }
    }

    buildTcpStations() {
      for (const st of (this.def.tcpStations || [])) {
        const gfx = this.add.graphics().setPosition(st.x + st.w * 0.5, st.y + st.h * 0.5).setDepth(4);
        drawRoundedBox(gfx, st.w, st.h, 0x10b981, 0.16, 0x10b981, 1, 12);
        addCrispText(this, st.x + st.w * 0.5, st.y + 24, 'TCP\nبازیابی', {
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#34d399',
          align: 'center'
        }).setOrigin(0.5).setDepth(5);
        this.tcpStations.push({ ...st, gfx });
      }
    }

    buildZappers() {
      for (const z of (this.def.zappers || [])) {
        const gfx = this.add.graphics().setPosition(z.x + z.w * 0.5, z.y + z.h * 0.5).setDepth(6);
        drawRoundedBox(gfx, z.w - 6, z.h, 0xf43f5e, 0.9, 0xfef3c7, 0.75, 8);
        gfx.setAlpha(0.25);
        this.zappers.push({ ...z, gfx, active: false });
      }
    }

    buildDdosNodes() {
      for (const nd of (this.def.ddosNodes || [])) {
        const col = nd.id === 'node_west' ? 0xf97316 : nd.id === 'node_sky' ? 0xa855f7 : 0xf43f5e;
        const ring = this.add.circle(nd.x, nd.y, 31, col, 0.14).setStrokeStyle(2, col, 0.65).setDepth(5);
        this.tweens.add({ targets: ring, scale: 1.14, duration: 780, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // Orbital 4-node telemetry scanner rotating around the defense core
        const orbitGfx = this.add.graphics().setPosition(nd.x, nd.y).setDepth(6);
        orbitGfx.lineStyle(1.4, col, 0.45);
        orbitGfx.strokeCircle(0, 0, 31);
        orbitGfx.fillStyle(0xfef3c7, 0.9);
        for (let k = 0; k < 4; k++) {
          const ang = k * (Math.PI * 0.5);
          orbitGfx.fillCircle(Math.cos(ang) * 31, Math.sin(ang) * 31, 2.2);
        }
        this.tweens.add({ targets: orbitGfx, angle: 360, duration: 4200, repeat: -1, ease: 'Linear' });

        // Custom thematic hardware module artwork (WAF sieve / ACL keyhole / Load Balancer)
        const moduleGfx = this.add.graphics().setPosition(nd.x, nd.y).setDepth(7);
        drawDdosShieldModule(moduleGfx, nd.id, false);
        this.tweens.add({ targets: moduleGfx, scale: 1.07, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        const shortBadge = addRoundedBadgeText(this, nd.x, nd.y - 42, nd.shortName || 'سپر', '#fef3c7', col, '10.5px', 8);
        const lbl = addCrispText(this, nd.x, nd.y - 66, nd.label, {
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#fef3c7'
        }).setOrigin(0.5).setDepth(8);
        this.registerGuide(lbl);
        this.ddosNodes.push({ ...nd, ring, orbitGfx, moduleGfx, shortBadge, lbl, active: false });
      }
    }

    buildDdosSpawners() {
      this.ddosGfx = this.add.graphics().setDepth(8);
      for (const sp of (this.def.ddosSpawners || [])) {
        this.ddosSpawners.push({ ...sp, state: 'idle', prog: 0 });
      }
    }

    buildTimedRun() {
      if (!this.def.timedRun) return;
      const tr = this.def.timedRun;
      const sensorGfx = this.add.graphics().setPosition(tr.sensorX, tr.sensorY + 2).setDepth(6);
      drawTimedSmashButton(sensorGfx, false);
      const sensorTween = this.tweens.add({
        targets: sensorGfx,
        scaleY: 1.09,
        scaleX: 1.03,
        duration: 540,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      const sensorTag = addCrispText(this, tr.sensorX, tr.sensorY - 34, '⏱️ بکوب روش!', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fda4af'
      }).setOrigin(0.5).setDepth(7);
      this.tweens.add({
        targets: sensorTag,
        y: tr.sensorY - 39,
        duration: 620,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      const gateGfx = this.add.graphics().setPosition(tr.gateX + 14, tr.gateY + tr.gateH * 0.5).setDepth(5);
      drawRealisticGate(gateGfx, 'timed', 28, tr.gateH, false);

      const bodyRect = this.add.rectangle(tr.gateX + 14, tr.gateY + tr.gateH * 0.5, 28, tr.gateH, 0, 0);
      this.physics.add.existing(bodyRect, true);
      this.solidGroup.add(bodyRect);

      const retryPad = this.add.graphics().setPosition(tr.resetPadX, tr.sensorY + 2).setVisible(false).setDepth(6);
      drawRetryLaunchPad(retryPad);
      const retryLbl = addCrispText(this, tr.resetPadX, tr.sensorY - 26, '↺ برگشت سریع', {
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: '#fb923c'
      }).setOrigin(0.5).setVisible(false).setDepth(6);

      const timerGfx = this.add.graphics().setDepth(7);
      this.timedState = {
        ...tr,
        sensorGfx,
        sensorTween,
        sensorTag,
        gateRect: gateGfx,
        bodyRect,
        retryPad,
        retryLbl,
        timerGfx,
        active: false,
        open: false,
        remaining: 0,
        closedOnce: false
      };
    }

    buildLatencySwitches() {
      this.signalGfx = this.add.graphics().setDepth(5);
      for (const sw of (this.def.latencySwitches || [])) {
        const gfx = this.add.graphics().setPosition(sw.x + sw.w * 0.5, sw.y + sw.h * 0.5).setDepth(5);
        drawRoundedBox(gfx, sw.w, sw.h, 0xfbbf24, 1, 0xfef3c7, 0.9, 7);
        this.latencySwitches.push({ ...sw, gfx, pendingQueue: [], activeTimer: 0, signalProgress: -1 });
      }
    }

    buildGoal() {
      const g = this.def.goal;
      const col = g.isServerCore ? 0xf43f5e : 0x10b981;
      const cx = g.x + g.w * 0.5;
      const cy = g.y + g.h * 0.5;
      this.goalRect = this.add.graphics().setPosition(cx, cy).setDepth(5);
      drawNetworkGoal(this.goalRect, g.w, g.h, col, !g.isServerCore, this.legIdx);
      this.goalRing = this.add.circle(cx, cy + 8, 15, 0xfbbf24, 0.14).setStrokeStyle(2.2, 0xfbbf24).setDepth(6);
      this.tweens.add({ targets: this.goalRing, scale: 1.25, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const topTxt = g.isServerCore ? 'قفل ۵۰۳ (۰ از ۳ سپر)' : g.portLabel ? `${g.label} • ${g.portLabel}` : g.label;
      this.goalLabel = addCrispText(this, cx, g.y - 16, topTxt, {
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fef3c7'
      }).setOrigin(0.5).setDepth(7);
    }

    addBubble(key, x, y, text, tone = 'normal', duration = 2.1, cooldown = 2.8) {
      if (key && this.bubbleCooldowns[key] && this.elapsed < this.bubbleCooldowns[key]) return;
      if (key) this.bubbleCooldowns[key] = this.elapsed + cooldown;
      if (this.bubbles.length >= 4) this.bubbles.shift();
      this.bubbles.push({ id: Math.random().toString(36).slice(2), x, y, text, tone, ttl: duration });
    }

    pulseZoom(peak = 2.05, duration = 180) {
      const cam = this.cameras.main;
      this.tweens.killTweensOf(cam);
      cam.setZoom(this.baseZoom || 2);
      this.tweens.add({
        targets: cam,
        zoom: peak,
        duration,
        yoyo: true,
        ease: 'Sine.easeOut'
      });
    }

    toggleVpn() {
      if (!this.def.hasVpn || App.mode !== 'PLAY') return;
      this.vpnOn = !this.vpnOn;
      global.PacketAudio.playVpn(this.vpnOn);
      this.pulseZoom(2.06, 170);
      this.emitter.emitParticleAt(this.player.x, this.player.y - 12, 24);
      this.addBubble('vpn_t', this.player.x, this.player.y - 44, this.vpnOn ? 'لباس عربی فعال! (سرعت ۸۰٪)' : 'کت‌وشلوار برگشت! (سرعت ۱۰۰٪)', 'vpn', 1.6, 0.3);
      UI.updateHud(this);
    }

    toggleProto() {
      if (!this.def.hasProto || App.mode !== 'PLAY') return;
      this.protoMode = this.protoMode === 'tcp' ? 'udp' : 'tcp';
      global.PacketAudio.playProto(this.protoMode === 'tcp');
      this.emitter.emitParticleAt(this.player.x, this.player.y - 12, 16);
      this.addBubble('proto_t', this.player.x, this.player.y - 44, this.protoMode === 'tcp' ? 'TCP: مطمئن و بازیابی‌پذیر' : 'UDP: حداکثر سرعت!', this.protoMode === 'tcp' ? 'safe' : 'normal', 1.5, 0.3);
      UI.updateHud(this);
    }

    triggerDash() {
      if (this.dashCooldown > 0 || App.mode !== 'PLAY') return;
      if (this.def.hasVpn && this.vpnOn) {
        this.addBubble('vpn_nodash', this.player.x, this.player.y - 44, 'با لباس VPN سرعت محدود است — پرش پهن نمی‌شود!', 'warn', 1.6, 1.5);
        return;
      }
      this.dashTimer = 0.15;
      this.dashCooldown = 1.1;
      global.PacketAudio.playDash();
      this.emitter.emitParticleAt(this.player.x, this.player.y, 12);
    }

    getZoneSpeedMult() {
      let mult = 1.0;
      if (this.def.hasVpn && this.vpnOn) mult *= 0.8;
      if (this.def.hasVpn && this.freeVpnTimer > 0) mult *= 1.18;
      if (this.def.hasProto) mult *= this.protoMode === 'tcp' ? 0.85 : 1.15;
      if (this.def.slowZones) {
        for (const z of this.def.slowZones) {
          if (this.player.x + 14 > z.x && this.player.x - 14 < z.x + z.w) {
            mult *= z.mult;
            break;
          }
        }
      }
      return mult;
    }

    getCurrentPing() {
      if (!this.def.pingZones) return 24;
      for (const pz of this.def.pingZones) {
        if (this.def.expressLane && this.player.x >= this.def.expressLane.triggerX && this.player.y <= (this.def.expressLane.maxY || 510)) return 20;
        if (this.player.x + 14 > pz.x && this.player.x - 14 < pz.x + pz.w) return pz.pingMs;
      }
      return 24;
    }

    snifferSeesPlayer(s) {
      const eyeX = s.x;
      const eyeY = s.y - 26;
      const dx = this.player.x - eyeX;
      if (s.dir > 0 && (dx < -10 || dx > s.range)) return false;
      if (s.dir < 0 && (dx > 10 || dx < -s.range)) return false;
      if (Math.abs(this.player.y - eyeY) > 52) return false;
      return true;
    }

    handleHazardHit(title, reason) {
      if (this.invulnTimer > 0) return;
      if (App.difficulty === 'normal') {
        this.cameras.main.shake(170, 0.012);
        this.cameras.main.flash(180, 244, 63, 94, false);
        global.PacketAudio.playAlert();
        this.emitter.emitParticleAt(this.player.x, this.player.y, 20);
        this.player.setPosition(this.respawnPos.x, this.respawnPos.y - 42);
        this.player.body.setVelocity(0, 0);
        this.invulnTimer = 1.0;
        this.leak = Math.min(this.leak, 35);
        this.trailHistory = [];
        for (const cr of this.crumblePlatforms) {
          cr.state = 'idle';
          cr.timer = 0;
          cr.gfx.setVisible(true);
          cr.gfx.setPosition(cr.x + cr.w * 0.5, cr.y + cr.h * 0.5);
          cr.rect.body.enable = true;
        }
        this.addBubble('respawn', this.player.x, this.player.y - 44, 'بازگشت به ایستگاه امن!', 'warn', 1.7, 1.0);
      } else {
        this.failLeg(title, reason);
      }
    }

    failLeg(title, reason) {
      if (App.mode !== 'PLAY') return;
      App.mode = 'LOSE';
      if (this.freeVpnCountdownTxt) { this.freeVpnCountdownTxt.destroy(); this.freeVpnCountdownTxt = null; }
      this.physics.pause();
      global.PacketAudio.playLose();
      document.getElementById('lose-title').textContent = title;
      document.getElementById('lose-reason').textContent = reason;
      UI.syncScreens();
    }

    winLeg() {
      if (App.mode !== 'PLAY') return;
      App.mode = 'WIN_ANIM';
      if (this.freeVpnCountdownTxt) { this.freeVpnCountdownTxt.destroy(); this.freeVpnCountdownTxt = null; }
      this.physics.pause();
      global.PacketAudio.playStamp();
      global.PacketAudio.playWin();
      this.cameras.main.flash(260, 16, 185, 129, false);

      const aliveFollowers = this.followers.filter((f) => f.alive).length;
      const bitsEarned = this.dataBits.filter((b) => b.collected).length;
      const bitsTotal = this.dataBits.length;
      const baseStampScore = 100 * (this.legIdx + 1);
      const packetScore = aliveFollowers * 50;
      const bitsScore = bitsEarned * 35;
      const parTime = this.def.parTime || 25;
      let timeBonus = 0;
      let speedGrade = '';
      let speedClass = 'good';
      if (this.elapsed <= parTime) {
        speedGrade = `زمان عالی! (هدف ${parTime}s)`;
        speedClass = 'excellent';
        timeBonus = 240 + Math.min(60, Math.round((parTime - this.elapsed) * 5));
      } else if (this.elapsed <= parTime * 1.45) {
        speedGrade = `زمان خوب (هدف ${parTime}s)`;
        speedClass = 'good';
        const ratio = (this.elapsed - parTime) / (parTime * 0.45);
        timeBonus = Math.max(90, Math.round(240 - ratio * 150));
      } else {
        speedGrade = `آرام (هدف ${parTime}s)`;
        speedClass = 'slow';
        timeBonus = Math.max(0, Math.round(90 - (this.elapsed - parTime * 1.45) * 4));
      }
      const privacyBonus = this.def.hasLeak ? Math.max(0, Math.round(100 - this.leak)) : 100;
      const total = baseStampScore + packetScore + bitsScore + timeBonus + privacyBonus;

      const maxPossible = baseStampScore + (this.def.followerCount || 0) * 50 + bitsTotal * 35 + 360;
      let stars = 1;
      if (total >= maxPossible * 0.78) stars = 3;
      else if (total >= maxPossible * 0.54) stars = 2;

      App.sessionScores[this.legIdx] = Math.max(App.sessionScores[this.legIdx], total);
      App.sessionStars[this.legIdx] = Math.max(App.sessionStars[this.legIdx], stars);

      if (total > Storage.data.bestScores[this.legIdx]) Storage.data.bestScores[this.legIdx] = total;
      if (stars > Storage.data.bestStars[this.legIdx]) Storage.data.bestStars[this.legIdx] = stars;
      if (this.legIdx + 1 > Storage.data.unlockedIdx && this.legIdx < 5) Storage.data.unlockedIdx = this.legIdx + 1;
      Storage.save();

      App.lastScore = {
        total,
        bits: `${bitsEarned}/${bitsTotal}`,
        bonus: timeBonus + privacyBonus,
        stars,
        stamp: this.def.stampLabel,
        timeStr: `${this.elapsed.toFixed(1)}s`,
        speedGrade,
        speedClass
      };

      if (this.legIdx === 5) {
        this.physics.pause();
        UI.renderFinal();
        VictoryCutscene.start();
        return;
      } else {
        App.mode = 'SUMMARY';
        UI.renderSummary();
      }
      UI.syncScreens();
    }

    update(_, deltaMs) {
      if (App.mode !== 'PLAY') return;
      const dt = Math.min(0.035, deltaMs / 1000);
      this.elapsed += dt;
      global.PacketAudio.tickMusic(dt);

      if (this.introTimer > 0) {
        this.introTimer -= dt;
        if (this.introTimer <= 0) document.getElementById('intro-banner').classList.remove('visible');
      }
      if (this.guideTimer > 0) {
        this.guideTimer -= dt;
        const alpha = this.guideTimer < 0.45 ? Math.max(0, this.guideTimer / 0.45) : 1;
        for (const t of this.guideItems) t.setAlpha(alpha);
        if (this.guideTimer <= 0) this.hideGuides();
      }
      if (this.guideOnboardTimer > 0) {
        this.guideOnboardTimer = Math.max(0, this.guideOnboardTimer - dt);
      }
      if (this.invulnTimer > 0) {
        this.invulnTimer -= dt;
        const blinkAlpha = Math.floor(this.elapsed * 20) % 2 === 0 ? 0.35 : 1;
        if (this.playerVisual) this.playerVisual.setAlpha(blinkAlpha);
      } else {
        if (this.playerVisual) this.playerVisual.setAlpha(1);
      }
      if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
      if (this.portalCooldown > 0) this.portalCooldown = Math.max(0, this.portalCooldown - dt);
      if (this.droppingThrough > 0) this.droppingThrough = Math.max(0, this.droppingThrough - dt);

      if (this.freeVpnTimer > 0) {
        this.freeVpnTimer -= dt;
        const secLeft = Math.max(1, Math.ceil(this.freeVpnTimer));
        if (!this.freeVpnCountdownTxt && !this.freeVpnTainted) {
          this.freeVpnCountdownTxt = addCrispText(this, this.player.x, this.player.y - 46, '', {
            fontSize: '11.5px',
            fontStyle: 'bold',
            color: '#fbbf24',
            backgroundColor: '#1a0e24',
            padding: { x: 7, y: 3 }
          }).setOrigin(0.5).setDepth(26);
        }
        if (this.freeVpnCountdownTxt) {
          this.freeVpnCountdownTxt
            .setPosition(this.player.x, this.player.y - 52)
            .setText(formatRtlText(`⚠ شنود VPN رایگان: ${toFaDigits(secLeft)} ثانیه`))
            .setColor(this.freeVpnTimer <= 2.0 ? '#fda4af' : '#fbbf24');
        }
        if (this.freeVpnTimer <= 2.5 && !this.freeVpnWarned) {
          this.freeVpnWarned = true;
          this.addBubble('freevpn_mid', this.player.x, this.player.y - 26, 'VPN رایگان داره ترافیک و کوکی‌هات رو ضبط می‌کنه!', 'warn', 2.2, 3);
        }
        if (this.freeVpnTimer <= 0 && !this.freeVpnTainted) {
          this.freeVpnTainted = true;
          if (this.freeVpnCountdownTxt) {
            this.freeVpnCountdownTxt.destroy();
            this.freeVpnCountdownTxt = null;
          }
          this.leak = Math.min(100, this.leak + (App.difficulty === 'hard' ? 58 : 48));
          this.cameras.main.shake(170, 0.01);
          global.PacketAudio.playAlert();
          this.addBubble('freevpn', this.player.x, this.player.y - 44, 'ممنون از رمز کارتت! اطلاعاتت لو رفت!', 'warn', 2.8, 5);
        }
      }

      // 1. Velocity-Driven Moving Elevators with smooth dwell pause!
      let onElevator = null;
      for (const el of this.elevators) {
        if (el.dwell > 0) {
          el.dwell -= dt;
          el.rect.body.setVelocityY(0);
        } else {
          el.rect.body.setVelocityY(el.speed * el.dir);
          if (el.dir < 0 && el.rect.y <= el.endY) {
            el.rect.y = el.endY;
            el.rect.body.setVelocityY(0);
            el.dir = 1;
            el.dwell = 0.55;
          } else if (el.dir > 0 && el.rect.y >= el.startY) {
            el.rect.y = el.startY;
            el.rect.body.setVelocityY(0);
            el.dir = -1;
            el.dwell = 0.55;
          }
        }
        el.gfx.setPosition(el.rect.x, el.rect.y);
        el.arrowLbl.setPosition(el.rect.x, el.rect.y - 16);

        // Detect cleanly if player is standing on this elevator
        if (
          Math.abs(this.player.body.bottom - el.rect.body.top) <= 8 &&
          this.player.body.right > el.rect.body.left + 2 &&
          this.player.body.left < el.rect.body.right - 2 &&
          this.player.body.velocity.y >= -10
        ) {
          onElevator = el;
        }
      }

      // 2. Direct Keyboard + Touch Controls (Arrows & WASD & Space & Shift & V & T)
      if (this.def.hasVpn && InputState.wasPressed('KeyV')) this.toggleVpn();
      if (this.def.hasProto && InputState.wasPressed('KeyT')) this.toggleProto();

      const mult = this.getZoneSpeedMult();
      this.currentMult = mult;
      this.currentPing = this.getCurrentPing();
      const maxSpeed = 265 * mult;

      const leftHeld = InputState.isDown('ArrowLeft') || InputState.isDown('KeyA') || App.touch.left;
      const rightHeld = InputState.isDown('ArrowRight') || InputState.isDown('KeyD') || App.touch.right;
      const downHeld = InputState.isDown('ArrowDown') || InputState.isDown('KeyS');

      const jumpJustPressed =
        InputState.wasPressed('Space') ||
        InputState.wasPressed('ArrowUp') ||
        InputState.wasPressed('KeyW') ||
        (App.touch.jump && !App.touch.prevJump);
      const jumpJustReleased =
        InputState.wasReleased('Space') ||
        InputState.wasReleased('ArrowUp') ||
        InputState.wasReleased('KeyW') ||
        (!App.touch.jump && App.touch.prevJump);
      const dashPressed =
        InputState.wasPressed('ShiftLeft') ||
        InputState.wasPressed('ShiftRight') ||
        (App.touch.dash && !App.touch.prevDash);

      App.touch.prevJump = App.touch.jump;
      App.touch.prevDash = App.touch.dash;

      if (dashPressed) this.triggerDash();

      const moveDir = (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);
      if (moveDir !== 0) this.facing = moveDir;

      if (this.dashTimer > 0) {
        this.dashTimer -= dt;
        const dashSpeed = (this.vpnOn || mult < 0.8) ? 290 : 580;
        this.player.body.allowGravity = false;
        this.player.body.setVelocity(this.facing * dashSpeed, 0);
        if (Math.random() < 0.78) {
          const vis = this.playerVisual || this.player;
          const ghost = this.add.sprite(this.player.x, this.player.y, vis.texture.key)
            .setScale(0.36).setFlipX(vis.flipX).setAlpha(0.52).setTint(0xf97316).setDepth(11);
          this.tweens.add({ targets: ghost, alpha: 0, duration: 190, ease: 'Sine.easeOut', onComplete: () => ghost.destroy() });
        }
      } else {
        this.player.body.allowGravity = true;
        if (moveDir !== 0) {
          this.player.body.setVelocityX(moveDir * maxSpeed);
        } else {
          this.player.body.setVelocityX(this.player.body.velocity.x * 0.72);
          if (Math.abs(this.player.body.velocity.x) < 12) this.player.body.setVelocityX(0);
        }
      }

      const grounded = this.player.body.blocked.down || this.player.body.touching.down || !!onElevator;
      if (downHeld && grounded) this.droppingThrough = 0.16;

      if (grounded) this.coyoteTimer = 0.12;
      else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

      if (jumpJustPressed) this.jumpBufferTimer = 0.12;
      else this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.player.body.setVelocityY(-735);
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.squashX = 0.84;
        this.squashY = 1.18;
        global.PacketAudio.playJump();
        this.emitter.emitParticleAt(this.player.x, this.player.y + 24, 7);
      }

      if (jumpJustReleased && this.player.body.velocity.y < -220) {
        this.player.body.setVelocityY(this.player.body.velocity.y * 0.48);
      }

      if (!this.wasGrounded && grounded) {
        this.squashX = 1.22;
        this.squashY = 0.80;
        global.PacketAudio.playLand();
        this.emitter.emitParticleAt(this.player.x, this.player.y + 28, 8);
      }
      this.wasGrounded = grounded;

      // Expressive 4-frame Courier Animation + Smooth Tilt Lean + Feet-Anchored Squash & Stretch
      const walkFrames = ['walk0', 'walk1', 'walk2', 'walk3'];
      let pose = 'idle';
      let targetRot = 0;
      if (!grounded) {
        pose = 'jump';
        targetRot = clamp(this.player.body.velocity.y * 0.00012 * this.facing, -0.07, 0.07);
      } else if (Math.abs(this.player.body.velocity.x) > 18) {
        this.walkTimer += dt * 14 * mult;
        pose = walkFrames[Math.floor(this.walkTimer) % 4];
        targetRot = (this.dashTimer > 0 ? 0.09 : 0.045) * this.facing;
      }
      this.squashX += (1 - this.squashX) * Math.min(1, dt * 16);
      this.squashY += (1 - this.squashY) * Math.min(1, dt * 16);
      const variant = this.freeVpnTimer > 0 ? 'crown' : this.vpnOn ? 'arab' : this.sealed ? 'https' : 'suit';
      const texKey = `courier_${variant}_${pose}`;
      this.player.setTexture(texKey);
      if (this.playerVisual) {
        this.playerVisual.rotation += (targetRot - this.playerVisual.rotation) * Math.min(1, dt * 16);
        this.playerVisual.setTexture(texKey);
        this.playerVisual.setFlipX(this.facing < 0);
        this.playerVisual.setScale(0.36 * this.squashX, 0.36 * this.squashY);
        this.playerVisual.setPosition(this.player.x, this.player.y + 31.32);
      }

      // Clear per-frame input edge triggers AFTER reading them
      InputState.endFrame();

      if (this.player.y > this.def.height + 40) {
        if (App.difficulty === 'normal') this.handleHazardHit('سقوط در خطای ۴۰۴!', 'مسیر پیدا نشد (404 Not Found).');
        else this.failLeg('سقوط در خطای ۴۰۴!', 'مسیر زیر پایت وجود نداشت (404 Not Found).');
        return;
      }

      // Crumble bridges
      for (const cr of this.crumblePlatforms) {
        if (cr.state === 'shaking') {
          cr.timer -= dt;
          cr.gfx.x = cr.x + cr.w * 0.5 + (Math.random() - 0.5) * 4;
          if (cr.timer <= 0) {
            cr.state = 'fallen';
            cr.timer = 2.6;
            cr.gfx.setVisible(false);
            cr.rect.body.enable = false;
            this.emitter.emitParticleAt(cr.x + cr.w * 0.5, cr.y, 12);
          }
        } else if (cr.state === 'fallen') {
          cr.timer -= dt;
          if (cr.timer <= 0) {
            cr.state = 'idle';
            cr.gfx.setPosition(cr.x + cr.w * 0.5, cr.y + cr.h * 0.5);
            cr.gfx.setVisible(true);
            cr.rect.body.enable = true;
          }
        }
      }

      // Golden Data Bits
      for (const b of this.dataBits) {
        if (b.collected) continue;
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, b.x, b.y) < 32) {
          b.collected = true;
          b.sprite.destroy();
          global.PacketAudio.playBit();
          this.emitter.emitParticleAt(b.x, b.y, 14);
          const ptsTxt = addCrispText(this, b.x, b.y - 8, '+۳۵', {
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#fbbf24'
          }).setOrigin(0.5).setDepth(25);
          this.tweens.add({ targets: ptsTxt, y: b.y - 36, alpha: 0, duration: 580, ease: 'Sine.easeOut', onComplete: () => ptsTxt.destroy() });
        }
      }

      // Checkpoints
      for (const cp of this.checkpoints) {
        if (!cp.reached && Math.abs(this.player.x - cp.x) < 32 && Math.abs(this.player.y + 20 - cp.y) < 55) {
          cp.reached = true;
          drawRoundedBox(cp.pole, 5, 44, 0x10b981, 1, null, 0, 2.5);
          cp.orb.setFillStyle(0x10b981);
          this.respawnPos = { x: cp.x, y: cp.y };
          global.PacketAudio.playCheckpoint();
          this.emitter.emitParticleAt(cp.x, cp.y - 35, 12);
        }
      }

      // Router Switches
      for (const sw of this.routerSwitches) {
        if (!sw.activated && Phaser.Math.Distance.Between(this.player.x, this.player.y + 10, sw.x, sw.y) < 34) {
          sw.activated = true;
          if (sw.idleTween) sw.idleTween.stop();
          if (sw.beaconTween) sw.beaconTween.stop();
          drawRouterButtonCap(sw.gfx, sw.id, true);
          this.tweens.add({ targets: sw.gfx, scaleY: 0.55, duration: 190, ease: 'Bounce.easeOut' });
          if (sw.beacon) {
            sw.beacon.setFillStyle(0x10b981, 1).setStrokeStyle(1.6, 0xa7f3d0, 1);
            this.tweens.add({ targets: sw.beacon, y: sw.y - 12, scale: 1.2, duration: 180, ease: 'Back.easeOut' });
          }
          if (sw.shortTxt) sw.shortTxt.setColor('#34d399');
          global.PacketAudio.playLock();
          this.emitter.emitParticleAt(sw.x, sw.y, 16);
          this.addBubble('sw_' + sw.id, sw.x, sw.y - 25, 'مسیر ثبت و باز شد!', 'safe', 2.0, 4);

          for (const rb of this.routerBridges) {
            if (rb.switchId === sw.id) {
              rb.active = true;
              this.drawBridgeVisual(rb.gfx, rb.w, rb.h, true, 0xfbbf24);
              rb.rect.body.enable = true;
            }
          }
          for (const g of this.gates) {
            if (g.kind === 'switchGate' && g.switchId === sw.id && !g.open) {
              g.open = true;
              drawRealisticGate(g.gfx, g.kind, g.w, g.h, true);
              if (g.lbl) g.lbl.setText(formatRtlText('باز')).setColor('#34d399');
              if (g.bodyRect) g.bodyRect.body.enable = false;
              this.tweens.killTweensOf(g.gfx);
              this.tweens.add({ targets: g.gfx, scaleY: 0.08, y: g.y + 8, alpha: 0.25, duration: 260, ease: 'Back.easeOut' });
            }
          }
        }
      }

      // 301 Redirect Portals
      if (this.portalCooldown <= 0) {
        for (const pt of this.portals) {
          if (Phaser.Math.Distance.Between(this.player.x, this.player.y, pt.x, pt.y + 24) < 36) {
            this.portalCooldown = 0.7;
            global.PacketAudio.playPortal();
            this.cameras.main.flash(180, 168, 85, 247, false);
            if (pt.outerRing) this.tweens.add({ targets: pt.outerRing, scale: 1.38, yoyo: true, duration: 200, ease: 'Back.easeOut' });
            this.player.setPosition(pt.targetX, pt.targetY);
            this.player.body.setVelocity(0, -120);
            this.emitter.emitParticleAt(pt.targetX, pt.targetY, 18);
            this.addBubble('pt_' + pt.id, pt.targetX, pt.targetY - 40, 'ریدایرکت ۳۰۱ انجام شد!', 'safe', 1.8, 1);
            break;
          }
        }
      }

      // Gates
      for (const g of this.gates) {
        if (g.kind === 'gate403') {
          const shouldOpen = !!this.vpnOn;
          if (shouldOpen && !g.open) {
            g.open = true;
            drawRealisticGate(g.gfx, g.kind, g.w, g.h, true);
            if (g.lbl) g.lbl.setText(formatRtlText('باز')).setColor('#34d399');
            this.tweens.killTweensOf(g.gfx);
            this.tweens.add({ targets: g.gfx, scaleY: 0.12, y: g.y + 12, duration: 240, ease: 'Back.easeOut' });
            if (g.bodyRect) g.bodyRect.body.enable = false;
            global.PacketAudio.playLock();
            const cam = this.cameras.main;
            const viewX = cam.worldView.x;
            const viewW = cam.worldView.width || LOGICAL_W;
            if (g.x >= viewX - 60 && g.x <= viewX + viewW + 60) {
              this.addBubble('g403_' + g.id, g.x + 16, g.y + g.h - 110, 'اهلاً و سهلاً! عقال و دشداشت که اوکیه، بفرما!', 'vpn', 2.6, 3.0);
            }
          } else if (!shouldOpen && g.open) {
            g.open = false;
            drawRealisticGate(g.gfx, g.kind, g.w, g.h, false);
            if (g.lbl) g.lbl.setText(formatRtlText(g.label)).setColor('#fda4af');
            this.tweens.killTweensOf(g.gfx);
            this.tweens.add({ targets: g.gfx, scaleY: 1, y: g.y + g.h * 0.5, duration: 220, ease: 'Bounce.easeOut' });
            if (g.bodyRect) g.bodyRect.body.enable = true;
          }
        } else if (!g.triggered) {
          const gx = g.x + g.w * 0.5;
          const gy = g.y + g.h * 0.5;
          if (Math.abs(this.player.x - gx) < g.w * 0.5 + 12 && Math.abs(this.player.y - gy) < g.h * 0.5 + 16) {
            g.triggered = true;
            if (g.kind === 'httpsValid') {
              this.sealed = true;
              global.PacketAudio.playLock();
              global.PacketAudio.setZone('https');
              this.pulseZoom(2.05, 190);
              this.emitter.emitParticleAt(this.player.x, this.player.y, 24);
              this.addBubble('sealed', this.player.x, this.player.y - 44, 'نامه با HTTPS (۴۴۳) قفل شد!', 'safe', 2.4, 5);
            } else if (g.kind === 'httpsFake') {
              this.leak = Math.min(100, this.leak + (App.difficulty === 'hard' ? 68 : 55));
              this.cameras.main.shake(180, 0.015);
              this.cameras.main.flash(200, 244, 63, 94, false);
              global.PacketAudio.playAlert();
              this.addBubble('mitm', gx, g.y - 12, 'در HTTP (۸۰) رمز بدون قفل می‌رود! شنود شد!', 'warn', 2.8, 5);
            } else if (g.kind === 'freeVpn') {
              this.freeVpnTimer = 5.0;
              this.freeVpnWarned = false;
              global.PacketAudio.playVpn(true);
              this.addBubble('crown', this.player.x, this.player.y - 44, 'VPN رایگان وصل شد! ولی خیلی مشکوکه... ۵ ثانیه!', 'vpn', 2.4, 5);
            }
          }
        }
      }

      // Sniffers
      this.snifferGfx.clear();
      let beingSeen = false;
      for (const s of this.sniffers) {
        s.x += s.dir * s.speed * dt;
        if (s.x >= s.maxX) { s.x = s.maxX; s.dir = -1; }
        else if (s.x <= s.minX) { s.x = s.minX; s.dir = 1; }
        s.animTimer += dt * 6;
        s.sprite.setPosition(s.x, s.y);
        s.sprite.setTexture(`sniffer_${Math.floor(s.animTimer) % 2}`);
        s.sprite.setFlipX(s.dir < 0);

        const shield = this.sealed || this.vpnOn;
        this.snifferGfx.fillStyle(shield ? 0x10b981 : 0xfbbf24, shield ? 0.16 : 0.25);
        this.snifferGfx.beginPath();
        this.snifferGfx.moveTo(s.x, s.y - 26);
        this.snifferGfx.lineTo(s.x + s.dir * s.range, s.y - 62);
        this.snifferGfx.lineTo(s.x + s.dir * s.range, s.y);
        this.snifferGfx.closePath();
        this.snifferGfx.fillPath();

        if (this.snifferSeesPlayer(s)) {
          if (shield) {
            this.addBubble('snf_' + s.id, s.x, s.y - 54, this.sealed ? 'فقط قفل می‌بینم!' : 'کجاست؟ تونل بسته‌ست!', 'safe', 1.8, 3.2);
          } else {
            beingSeen = true;
            this.addBubble('snfs_' + s.id, s.x, s.y - 54, 'رمز رو دیدم!!', 'warn', 1.2, 2.0);
          }
        }
      }

      if (this.def.hasLeak) {
        if (beingSeen) {
          const rate = App.difficulty === 'hard' ? 36 : 25;
          this.leak = Math.min(100, this.leak + rate * dt);
        } else {
          const cool = App.difficulty === 'hard' ? 3 : 6;
          this.leak = Math.max(0, this.leak - cool * dt);
        }
        if (this.leak >= 100) {
          if (App.difficulty === 'normal') this.handleHazardHit('نشت اطلاعات ۱۰۰٪!', 'جاسوس‌ها کل رمز کارت بانکی را خواندند!');
          else this.failLeg('نشت اطلاعات ۱۰۰٪!', 'نامه قبل از رسیدن به سرور شنود شد!');
          return;
        }
      }

      // TCP Stations
      for (const st of this.tcpStations) {
        if (Math.abs(this.player.x - (st.x + st.w * 0.5)) < 36 && Math.abs(this.player.y - (st.y + st.h * 0.5)) < 48) {
          const anyDead = this.followers.some((f) => !f.alive);
          if (this.protoMode === 'tcp') {
            let restored = 0;
            for (const f of this.followers) {
              if (!f.alive) { f.alive = true; f.sprite.setVisible(true); restored++; }
            }
            if (restored > 0) {
              global.PacketAudio.playLock();
              this.emitter.emitParticleAt(st.x + 29, st.y + 30, 18);
              this.addBubble('tcp_r', st.x + 29, st.y - 12, `${toFaDigits(restored)} پاکت افتاده با TCP دوباره ارسال شد!`, 'safe', 2.4, 2.0);
            }
          } else if (anyDead) {
            this.addBubble('tcp_need', st.x + 29, st.y - 12, 'در UDP بازیابی نیست! کلید T (TCP) را بزن', 'warn', 2.2, 2.2);
          }
        }
      }

      // Zappers
      for (const z of this.zappers) {
        const cyc = (this.elapsed + z.phase) % z.period;
        z.active = cyc < z.activeDur;
        z.gfx.setAlpha(z.active ? 0.96 : 0.24);
        z.gfx.setScale(z.active ? 1.06 : 0.88, 1);
        if (this.invulnTimer <= 0 && z.active && Math.abs(this.player.x - (z.x + z.w * 0.5)) < 20 && Math.abs(this.player.y + 10 - (z.y + z.h * 0.5)) < 26) {
          this.player.body.setVelocity(-this.facing * 180, -250);
          this.invulnTimer = 0.65;
          global.PacketAudio.playAlert();
        }
      }

      // Timed UDP Gate
      if (this.timedState) {
        const ts = this.timedState;
        const arcY = ts.gateY + ts.gateH - 135;
        ts.timerGfx.clear();
        if (ts.active && ts.open) {
          ts.remaining -= dt;
          const frac = Math.max(0, ts.remaining / ts.duration);
          ts.timerGfx.lineStyle(4, frac < 0.35 ? 0xf43f5e : 0x10b981, 1);
          ts.timerGfx.beginPath();
          ts.timerGfx.arc(ts.gateX + 14, arcY, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
          ts.timerGfx.strokePath();

          if (ts.remaining <= 0) {
            ts.open = false;
            ts.active = false;
            ts.closedOnce = true;
            ts.gateRect.setVisible(true);
            ts.bodyRect.body.enable = true;
            if (ts.sensorGfx) {
              drawTimedSmashButton(ts.sensorGfx, false);
              ts.sensorGfx.setScale(1, 0.7);
              this.tweens.add({ targets: ts.sensorGfx, scaleY: 1, scaleX: 1, duration: 240, ease: 'Bounce.easeOut' });
            }
            if (ts.sensorTag) ts.sensorTag.setText(formatRtlText('⏱️ بکوب روش!')).setColor('#fda4af');
            ts.retryPad.setVisible(true);
            if (ts.retryLbl) ts.retryLbl.setVisible(true);
            global.PacketAudio.playAlert();
            this.addBubble('tc', ts.gateX, arcY, 'بسته شد! با TCP دیر رسیدی — برو روی UDP (T)', 'warn', 3.0, 2.0);
          }
        }
        if (!ts.open && Math.abs(this.player.x - ts.sensorX) < 28 && Math.abs(this.player.y + 21 - ts.sensorY) < 28) {
          ts.active = true;
          ts.open = true;
          ts.remaining = ts.duration;
          ts.gateRect.setVisible(false);
          ts.bodyRect.body.enable = false;
          if (ts.sensorTween) ts.sensorTween.stop();
          if (ts.sensorGfx) {
            drawTimedSmashButton(ts.sensorGfx, true);
            ts.sensorGfx.setScale(1.12, 0.72);
            this.tweens.add({ targets: ts.sensorGfx, scaleX: 1, scaleY: 1, duration: 160, ease: 'Back.easeOut' });
          }
          if (ts.sensorTag) ts.sensorTag.setText(formatRtlText('⚡ تق! بدو!')).setColor('#34d399');
          this.emitter.emitParticleAt(ts.sensorX, ts.sensorY - 12, 18);
          global.PacketAudio.playSwitch();
          this.addBubble('tgo', ts.sensorX, ts.sensorY - 40, 'دروازه باز شد! سریع بدو!', 'safe', 1.6, 1.8);
        }
        if (!ts.open && ts.closedOnce && Math.abs(this.player.x - ts.resetPadX) < 26 && Math.abs(this.player.y + 21 - ts.sensorY) < 28) {
          this.player.setPosition(ts.returnX, ts.sensorY - 36);
          this.player.body.setVelocity(0, 0);
          this.trailHistory = [];
          global.PacketAudio.playCheckpoint();
          this.addBubble('ret', this.player.x, this.player.y - 44, 'حالت UDP (T) بزن و بدو!', 'normal', 2.0, 1.5);
        }
      }

      // Follower Mini-Packets
      this.trailHistory.unshift({ x: this.player.x, y: this.player.y });
      if (this.trailHistory.length > 140) this.trailHistory.pop();
      for (let i = 0; i < this.followers.length; i++) {
        const f = this.followers[i];
        if (!f.alive) continue;
        const idx = Math.min(this.trailHistory.length - 1, (i + 1) * 14);
        if (idx >= 0 && this.trailHistory[idx]) {
          const tgt = this.trailHistory[idx];
          f.x += (tgt.x - this.facing * 6 - f.x) * Math.min(1, dt * 14);
          f.y += (tgt.y + 12 - f.y) * Math.min(1, dt * 14);
          f.sprite.setPosition(f.x, f.y);
          f.sprite.setTexture(this.protoMode === 'udp' && this.def.hasProto ? 'packet_udp' : 'packet_tcp');
        }
        let killed = false;
        for (const cr of this.crumblePlatforms) {
          if (cr.state === 'fallen' && Math.abs((f.y + 12) - cr.y) <= 14 && f.x > cr.x + 8 && f.x < cr.x + cr.w - 8) {
            killed = true;
            break;
          }
        }
        if (!killed) {
          for (const z of this.zappers) {
            if (z.active && Math.abs(f.x - (z.x + z.w * 0.5)) < 16 && Math.abs(f.y - (z.y + z.h * 0.5)) < 22) {
              killed = true;
              break;
            }
          }
        }
        if (!killed) {
          for (const sp of this.ddosSpawners) {
            if (sp.state === 'fire') {
              const hit = sp.kind === 'rain'
                ? (f.x > sp.x + 6 && f.x < sp.x + sp.w - 6 && f.y > sp.yTop && f.y < sp.yBot)
                : (f.x > sp.minX && f.x < sp.maxX && Math.abs(f.y - (sp.y + 16)) < 22);
              if (hit) { killed = true; break; }
            }
          }
        }
        if (killed) {
          f.alive = false;
          f.sprite.setVisible(false);
          global.PacketAudio.playPacketPop();
          this.emitter.emitParticleAt(f.x, f.y, 12);
          const lossLine = this.protoMode === 'udp' && this.def.hasProto
            ? 'در UDP گم شدم و برنمی‌گردم!'
            : 'افتادم... ایستگاه سبز TCP برم می‌گرداند!';
          this.addBubble('fd_' + i, f.x, f.y - 18, lossLine, 'warn', 2.2, 1.5);
        }
      }

      if (this.def.requireOneFollower && this.followers.length > 0 && this.followers.every((f) => !f.alive)) {
        if (App.difficulty === 'normal') {
          for (const f of this.followers) { f.alive = true; f.sprite.setVisible(true); }
          this.handleHazardHit('همهٔ پاکت‌ها گم شدند!', 'بازگشت به آخرین ایستگاه امن.');
        } else {
          this.failLeg('همهٔ پاکت‌ها گم شدند!', 'هیچ پاکتی سالم نماند. از TCP استفاده کن!');
        }
        return;
      }

      // Latency Switches & Signal Orb (Leg 5)
      this.signalGfx.clear();
      for (const sw of this.latencySwitches) {
        const sx = sw.x + sw.w * 0.5;
        const sy = sw.y + sw.h;
        this.signalGfx.lineStyle(2.5, sw.activeTimer > 0 ? 0x10b981 : 0xfbbf24, 0.7);
        this.signalGfx.beginPath();
        this.signalGfx.moveTo(sx, sy);
        this.signalGfx.lineTo(sw.bridgeX, 668);
        this.signalGfx.strokePath();

        if (sw.activeTimer > 0) {
          sw.activeTimer -= dt;
          if (sw.activeTimer <= 0) {
            for (const lb of this.latencyBridges) {
              if (lb.bridgeId === sw.bridgeId) {
                lb.active = false;
                this.drawBridgeVisual(lb.gfx, lb.w, lb.h, false);
                lb.rect.body.enable = false;
              }
            }
          }
        }
        for (let i = sw.pendingQueue.length - 1; i >= 0; i--) {
          sw.pendingQueue[i] -= dt;
          sw.signalProgress = 1 - Math.max(0, sw.pendingQueue[i]) / sw.delay;
          const ox = sx + (sw.bridgeX - sx) * sw.signalProgress;
          const oy = sy + (668 - sy) * sw.signalProgress;
          this.signalGfx.fillStyle(0xf97316, 1);
          this.signalGfx.fillCircle(ox, oy, 6);
          if (sw.pendingQueue[i] <= 0) {
            sw.pendingQueue.splice(i, 1);
            sw.signalProgress = -1;
            sw.activeTimer = sw.openDuration;
            for (const lb of this.latencyBridges) {
              if (lb.bridgeId === sw.bridgeId) {
                lb.active = true;
                this.drawBridgeVisual(lb.gfx, lb.w, lb.h, true, 0x10b981);
                lb.rect.body.enable = true;
              }
            }
            global.PacketAudio.playLock();
            this.addBubble('br_on', sw.bridgeX + 90, 625, 'پاسخ سرور با ۴۸۰ms تأخیر رسید!', 'safe', 1.8, 2.0);
          }
        }
        if (Math.abs(this.player.x - sx) < 28 && Math.abs(this.player.y + 18 - sy) < 26) {
          if (sw.pendingQueue.length === 0 && sw.activeTimer < sw.openDuration - 0.5) {
            sw.pendingQueue.push(sw.delay);
            sw.signalProgress = 0;
            global.PacketAudio.playSwitch();
          }
        }
      }

      // Armed Ping Shooters (Leg 5) — 480ms network delay between delayed image and dashed true character!
      this.lagGfx.clear();
      const targetLagTime = this.elapsed - 0.48;
      for (const d of this.lagDrones) {
        d.x += d.dir * d.speed * dt;
        if (d.x >= d.maxX) { d.x = d.maxX; d.dir = -1; }
        else if (d.x <= d.minX) { d.x = d.minX; d.dir = 1; }
        d.history.push({ t: this.elapsed, x: d.x, y: d.y, dir: d.dir });
        while (d.history.length > 2 && d.history[1].t <= targetLagTime) {
          d.history.shift();
        }
        const delayed = d.history[0];
        const halfW = (d.w || 42) * 0.5;
        const halfH = (d.h || 42) * 0.5;
        d.realSprite.setPosition(d.x + halfW, d.y + halfH - 4);
        d.realSprite.setFlipX(d.dir < 0);
        d.sprite.setPosition(delayed.x + halfW, delayed.y + halfH - 4);
        d.sprite.setFlipX((delayed.dir !== undefined ? delayed.dir : d.dir) < 0);

        this.lagGfx.lineStyle(1.8, 0xfbbf24, 0.65);
        drawDashedSegment(this.lagGfx, delayed.x + halfW, delayed.y + halfH - 2, d.x + halfW, d.y + halfH - 2, 5, 4);

        if (Math.abs(this.player.x - (d.x + halfW)) < 24 && Math.abs(this.player.y - (d.y + halfH)) < 28) {
          this.handleHazardHit('تیرخوردی از دشمنِ پینگ بالا!', 'در بازی آنلاین با پینگ ۴۸۰ms جای واقعی دشمن مسلح (کاراکتر خط‌چین) جلوتر است.');
          return;
        }
      }

      // DDoS Defense Shields (Leg 6)
      for (const nd of this.ddosNodes) {
        if (!nd.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, nd.x, nd.y) < 42) {
          nd.active = true;
          nd.ring.setFillStyle(0x10b981, 0.28).setStrokeStyle(2.6, 0x10b981, 0.95);
          if (nd.moduleGfx) {
            drawDdosShieldModule(nd.moduleGfx, nd.id, true);
            this.tweens.add({ targets: nd.moduleGfx, scale: 1.24, yoyo: true, duration: 160, ease: 'Back.easeOut' });
          }
          if (nd.orbitGfx) {
            nd.orbitGfx.clear();
            nd.orbitGfx.lineStyle(1.8, 0x10b981, 0.72);
            nd.orbitGfx.strokeCircle(0, 0, 31);
            nd.orbitGfx.fillStyle(0xa7f3d0, 1);
            for (let k = 0; k < 4; k++) {
              const ang = k * (Math.PI * 0.5);
              nd.orbitGfx.fillCircle(Math.cos(ang) * 31, Math.sin(ang) * 31, 2.4);
            }
          }
          if (nd.shortBadge && nd.shortBadge.txt) {
            nd.shortBadge.txt.setText(formatRtlText(`${nd.shortName || 'سپر'} ✓`)).setColor('#34d399');
            if (nd.shortBadge.bg) {
              const bw = Math.max(44, nd.shortBadge.txt.width + 10);
              const bh = Math.max(24, nd.shortBadge.txt.height + 4);
              const bx = nd.x;
              const by = nd.y - 42;
              nd.shortBadge.bg.clear();
              nd.shortBadge.bg.fillStyle(0x091e17, 0.96);
              nd.shortBadge.bg.fillRoundedRect(bx - bw * 0.5, by - bh * 0.5, bw, bh, 9);
              nd.shortBadge.bg.lineStyle(1.8, 0x10b981, 0.95);
              nd.shortBadge.bg.strokeRoundedRect(bx - bw * 0.5, by - bh * 0.5, bw, bh, 9);
            }
          }
          this.activatedNodes++;
          global.PacketAudio.playLock();
          this.emitter.emitParticleAt(nd.x, nd.y, 24);
          const loadPct = Math.max(0, Math.round(((3 - this.activatedNodes) / 3) * 100));
          const allReady = this.activatedNodes >= 3;
          this.goalLabel.setText(formatRtlText(allReady ? '۲۰۰ OK • سرور آزاد شد!' : `قفل ۵۰۳ (${toFaDigits(this.activatedNodes)} از ۳ سپر)`));
          if (allReady) {
            const gDef = this.def.goal;
            drawNetworkGoal(this.goalRect, gDef.w, gDef.h, 0x10b981, true, this.legIdx);
            this.pulseZoom(2.06, 220);
            this.runwayShown = true;
          }
          const leftNames = this.ddosNodes
            .filter((item) => !item.active)
            .map((item) => item.shortName || 'سپر');
          const remMsg = leftNames.length ? ` • مانده: ${leftNames.join('، ')}` : ' • طوفان مهار شد! به دروازهٔ سرور برو';
          this.addBubble('nd_' + nd.id, nd.x, nd.y - 30, `سپر فعال شد! بار سرور: ${toFaDigits(loadPct)}٪${remMsg}`, 'safe', 2.8, 4);
        }
      }

      // DDoS Spawners (Shut down smoothly once all 3 shields are active!)
      this.ddosGfx.clear();
      const stormActive = !(this.def.goal.requiresNodes && this.activatedNodes >= this.def.goal.requiresNodes);
      for (const sp of this.ddosSpawners) {
        if (!stormActive) {
          sp.state = 'idle';
          continue;
        }
        const cyc = (this.elapsed + sp.phase) % sp.period;
        if (cyc < sp.warnDur) {
          sp.state = 'warn';
          sp.prog = cyc / sp.warnDur;
          this.ddosGfx.fillStyle(0xfbbf24, 0.16);
          if (sp.kind === 'rain') {
            this.ddosGfx.fillRoundedRect(sp.x + 8, sp.yTop, sp.w - 16, sp.yBot - sp.yTop, 8);
          } else {
            this.ddosGfx.fillRoundedRect(sp.minX, sp.y, sp.maxX - sp.minX, 34, 8);
          }
        } else if (cyc < sp.warnDur + sp.fireDur) {
          sp.state = 'fire';
          sp.prog = (cyc - sp.warnDur) / sp.fireDur;
          this.ddosGfx.fillStyle(0xf43f5e, 0.28);
          if (sp.kind === 'rain') {
            this.ddosGfx.fillRoundedRect(sp.x + 6, sp.yTop, sp.w - 12, sp.yBot - sp.yTop, 8);
            this.ddosGfx.fillStyle(0xf43f5e, 1);
            for (let k = 0; k < 5; k++) {
              const jy = sp.yTop + ((k * 75 + sp.prog * 340) % Math.max(40, sp.yBot - sp.yTop - 20));
              this.ddosGfx.fillTriangle(sp.x + 22, jy + 14, sp.x + 15, jy, sp.x + 29, jy);
            }
            if (this.player.x + 10 > sp.x + 8 && this.player.x - 10 < sp.x + sp.w - 8 && this.player.y + 18 > sp.yTop && this.player.y - 18 < sp.yBot) {
              this.handleHazardHit('برخورد با موج DDoS (۵۰۳)!', 'سیل بسته‌های مزاحم اجازه عبور نداد.');
              return;
            }
          } else {
            this.ddosGfx.fillRoundedRect(sp.minX, sp.y, sp.maxX - sp.minX, 34, 8);
            this.ddosGfx.fillStyle(0xf43f5e, 1);
            for (let k = 0; k < 6; k++) {
              const jx = sp.minX + ((k * 62 + sp.prog * 290) % Math.max(40, sp.maxX - sp.minX - 18));
              this.ddosGfx.fillTriangle(jx, sp.y + 17, jx + 16, sp.y + 9, jx + 16, sp.y + 25);
            }
            if (this.player.x + 10 > sp.minX && this.player.x - 10 < sp.maxX && Math.abs(this.player.y - (sp.y + 17)) < 26) {
              this.handleHazardHit('برخورد با موج DDoS (۵۰۳)!', 'موج افقی ۵۰۳ به پیک برخورد کرد.');
              return;
            }
          }
        } else {
          sp.state = 'idle';
        }
      }

      // Quiet Finish Runway Checkpoint (Legs 1-6; guides remain hidden unless user presses I)
      if (this.def.runwayStartX && !this.runwayShown && this.player.x >= this.def.runwayStartX) {
        this.runwayShown = true;
        global.PacketAudio.playCheckpoint();
      }

      // Goal Check
      const g = this.def.goal;
      if (Math.abs(this.player.x - (g.x + g.w * 0.5)) < g.w * 0.5 + 10 && Math.abs(this.player.y - (g.y + g.h * 0.5)) < g.h * 0.5 + 12) {
        if (g.requiresNodes && this.activatedNodes < g.requiresNodes) {
          this.addBubble('need_nodes', g.x + g.w * 0.5, g.y - 28, `ابتدا هر ۳ سپر را روشن کن! (${toFaDigits(this.activatedNodes)} از ۳)`, 'warn', 1.8, 2.2);
        } else {
          this.winLeg();
          return;
        }
      }

      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        this.bubbles[i].ttl -= dt;
        if (this.bubbles[i].ttl <= 0) this.bubbles.splice(i, 1);
      }
      if (this.playerVisual) {
        this.playerVisual.setPosition(this.player.x, this.player.y + 31.32);
      }
      UI.updateHud(this);
    }
  }

  /* =====================================================================
     HTML / CSS RTL UI CONTROLLER
  ===================================================================== */
  const UI = {
    els: {
      shell: document.getElementById('game-shell'),
      uiLayer: document.getElementById('ui-layer'),
      topHud: document.getElementById('top-hud'),
      bubblesLayer: document.getElementById('bubbles-layer'),
      introBanner: document.getElementById('intro-banner'),
      passport: document.getElementById('hud-passport'),
      envelope: document.getElementById('hud-envelope'),
      stamps: document.querySelectorAll('#hud-stamps .stamp-dot'),
      legName: document.getElementById('hud-leg-name'),
      bitsWrap: document.getElementById('hud-bits'),
      bitsVal: document.getElementById('hud-bits-val'),
      leakWrap: document.getElementById('hud-leak'),
      leakFill: document.getElementById('hud-leak-fill'),
      leakVal: document.getElementById('hud-leak-val'),
      packetsWrap: document.getElementById('hud-packets'),
      packetsVal: document.getElementById('hud-packets-val'),
      netWrap: document.getElementById('hud-net'),
      speedVal: document.getElementById('hud-speed-val'),
      pingVal: document.getElementById('hud-ping-val'),
      timerWrap: document.getElementById('hud-timer'),
      timerVal: document.getElementById('hud-timer-val'),
      btnDiff: document.getElementById('btn-difficulty'),
      btnMute: document.getElementById('btn-mute'),
      musicSlider: document.getElementById('music-volume-slider'),
      musicVal: document.getElementById('music-volume-val'),
      titleMusicSlider: document.getElementById('title-music-slider'),
      titleMusicVal: document.getElementById('title-music-val'),
      btnRestart: document.getElementById('btn-restart'),
      btnPause: document.getElementById('btn-pause'),
      btnGuide: document.getElementById('btn-guide-hint'),
      btnDash: document.getElementById('btn-dash-action'),
      btnVpn: document.getElementById('btn-vpn-toggle'),
      btnProto: document.getElementById('btn-proto-toggle'),
      touchControls: document.getElementById('touch-controls'),
      screens: {
        ENTRANCE: document.getElementById('screen-entrance'),
        TITLE: document.getElementById('screen-title'),
        CODEX: document.getElementById('screen-codex'),
        MAP: document.getElementById('screen-map'),
        PAUSE: document.getElementById('screen-pause'),
        LOSE: document.getElementById('screen-lose'),
        SUMMARY: document.getElementById('screen-summary'),
        VICTORY_VIDEO: document.getElementById('screen-victory-video'),
        FINAL: document.getElementById('screen-final'),
        CROP: document.getElementById('screen-crop')
      }
    },

    formatTime(s) {
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    },

    showIntro(line, tag = 'نکته') {
      this.els.introBanner.innerHTML = `<span class="tip-tag">${tag}</span> <span>${line}</span>`;
      this.els.introBanner.classList.add('visible');
    },

    syncScreens() {
      for (const [key, el] of Object.entries(this.els.screens)) {
        if (!el) continue;
        if (key === 'ENTRANCE' && typeof EntranceController !== 'undefined' && EntranceController.fading) {
          el.classList.remove('hidden');
          continue;
        }
        el.classList.toggle('hidden', App.mode !== key);
      }

      if (this.els.topHud) {
        this.els.topHud.classList.toggle('hidden', App.mode === 'ENTRANCE' || App.mode === 'VICTORY_VIDEO');
      }

      const inPlay = App.mode === 'PLAY' || App.mode === 'PAUSE';
      this.els.passport.classList.toggle('hidden', !inPlay);
      this.els.legName.classList.toggle('hidden', !inPlay);
      this.els.bitsWrap.classList.toggle('hidden', !inPlay);
      this.els.timerWrap.classList.toggle('hidden', !inPlay);
      this.els.btnRestart.classList.toggle('hidden', !inPlay);
      this.els.btnPause.classList.toggle('hidden', !inPlay);
      if (this.els.btnGuide) this.els.btnGuide.classList.toggle('hidden', !inPlay);
      this.els.btnDash.classList.toggle('hidden', !inPlay);

      if (!inPlay) {
        this.els.leakWrap.classList.add('hidden');
        this.els.packetsWrap.classList.add('hidden');
        this.els.netWrap.classList.add('hidden');
        this.els.btnVpn.classList.add('hidden');
        this.els.btnProto.classList.add('hidden');
        this.els.introBanner.classList.remove('visible');
        this.els.bubblesLayer.innerHTML = '';
      }

      const wantTouch = App.touchMode === 'on' || (App.touchMode === 'auto' && (App.isTouchDevice || window.innerWidth <= 860));
      this.els.touchControls.classList.toggle('active', App.mode === 'PLAY' && wantTouch);

      this.updateTopButtons();
      if (App.mode === 'TITLE') {
        this.updateTitleBadge();
        this.renderFacePicker();
      }
      if (App.mode === 'MAP') this.renderMap();
    },

    renderFacePicker() {
      const row = document.getElementById('face-picker-row');
      if (!row) return;
      row.innerHTML = '';
      const presets = global.PacketFacePresets || [];
      const currentFace = Storage.data.selectedFace || 'default';
      presets.forEach((p) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        const hasUploaded = p.id === 'custom' && !!Storage.data.customFaceUrl;
        chip.className = `face-chip${currentFace === p.id ? ' selected' : ''}${hasUploaded ? ' has-photo' : ''}`;
        chip.title = p.title || p.label;

        const thumb = document.createElement('canvas');
        thumb.width = 60;
        thumb.height = 78;
        thumb.className = 'face-thumb';
        global.PacketTextures.renderFaceThumb(thumb, p.id);

        const lbl = document.createElement('span');
        lbl.textContent = p.label;

        chip.appendChild(thumb);
        chip.appendChild(lbl);

        if (hasUploaded) {
          const clr = document.createElement('span');
          clr.className = 'face-clear-btn';
          clr.textContent = '×';
          clr.title = 'حذف عکس سفارشی';
          clr.addEventListener('click', (ev) => {
            ev.stopPropagation();
            Storage.data.customFaceUrl = '';
            Storage.data.selectedFace = 'default';
            Storage.save();
            global.PacketTextures.loadFaceImage('custom', '').then(() => {
              refreshActiveCourierFace();
              UI.renderFacePicker();
            });
          });
          chip.appendChild(clr);
        }

        chip.addEventListener('click', () => {
          global.PacketAudio.unlock();
          if (p.isUploadSlot && !Storage.data.customFaceUrl && !p.dataUrl && !p.customFile) {
            const inp = document.getElementById('face-upload-input');
            if (inp) inp.click();
            return;
          }
          Storage.data.selectedFace = p.id;
          Storage.save();
          global.PacketAudio.playSwitch();
          refreshActiveCourierFace();
          UI.renderFacePicker();
        });

        row.appendChild(chip);
      });
    },

    updateTopButtons() {
      const muted = global.PacketAudio.muted;
      this.els.btnMute.innerHTML = muted ? `${SVG_ICONS.soundOff}<span>صدا: خاموش</span>` : `${SVG_ICONS.soundOn}<span>صدا: روشن</span>`;
      this.els.btnMute.classList.toggle('muted', muted);
      const pct = Math.round(Storage.data.musicVolume * 100);
      if (this.els.musicSlider && this.els.musicVal) {
        this.els.musicSlider.value = String(pct);
        this.els.musicVal.textContent = `${pct}%`;
        this.els.musicSlider.style.opacity = muted ? '0.45' : '1';
      }
      if (this.els.titleMusicSlider && this.els.titleMusicVal) {
        this.els.titleMusicSlider.value = String(pct);
        this.els.titleMusicVal.textContent = `${pct}%`;
        this.els.titleMusicSlider.style.opacity = muted ? '0.45' : '1';
      }
      const hard = App.difficulty === 'hard';
      this.els.btnDiff.textContent = hard ? 'سختی: سخت' : 'سختی: عادی';
      this.els.btnDiff.classList.toggle('hard', hard);
    },

    updateTitleBadge() {
      const totalStars = Storage.data.bestStars.reduce((a, b) => a + b, 0);
      const totalScore = Storage.data.bestScores.reduce((a, b) => a + b, 0);
      const badge = document.getElementById('title-best-badge');
      if (totalScore > 0) {
        badge.textContent = `بهترین: ${totalScore} امتیاز (★ ${totalStars}/18)`;
      } else {
        badge.textContent = 'مأموریت آمادهٔ شروع';
      }
    },

    renderMap() {
      const grid = document.getElementById('map-grid');
      const svg = document.getElementById('map-mesh-svg');
      grid.innerHTML = '';
      if (svg) svg.innerHTML = '';

      const coords = [
        { x: 660, y: 136 },
        { x: 540, y: 68 },
        { x: 422, y: 204 },
        { x: 302, y: 68 },
        { x: 184, y: 204 },
        { x: 64,  y: 132 }
      ];

      if (svg) {
        const NS = 'http://www.w3.org/2000/svg';
        // Subtle background mesh links so it evokes a real network topology without clutter
        [[0, 2], [1, 3], [2, 4], [3, 5]].forEach(([a, b]) => {
          const p = document.createElementNS(NS, 'path');
          const ca = coords[a], cb = coords[b];
          p.setAttribute('class', 'map-mesh-line');
          p.setAttribute('d', `M ${ca.x} ${ca.y} Q ${(ca.x + cb.x) * 0.5} ${(ca.y + cb.y) * 0.5 + (a % 2 === 0 ? -24 : 24)} ${cb.x} ${cb.y}`);
          p.setAttribute('stroke', 'rgba(180, 172, 200, 0.14)');
          p.setAttribute('stroke-width', '1.5');
          p.setAttribute('stroke-dasharray', '4 6');
          svg.appendChild(p);
        });

        for (let i = 0; i < coords.length - 1; i++) {
          const a = coords[i];
          const b = coords[i + 1];
          const mx = (a.x + b.x) * 0.5;
          const nextLvl = global.PacketLevels[i + 1];
          const isOpen = (i + 1) <= Storage.data.unlockedIdx;

          const base = document.createElementNS(NS, 'path');
          base.setAttribute('class', 'map-mesh-line');
          base.setAttribute('d', `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`);
          base.setAttribute('stroke', isOpen ? nextLvl.mapColor : 'rgba(180, 172, 200, 0.20)');
          base.setAttribute('stroke-opacity', isOpen ? '0.28' : '0.35');
          base.setAttribute('stroke-width', isOpen ? '4' : '2');
          svg.appendChild(base);

          if (isOpen) {
            const flow = document.createElementNS(NS, 'path');
            flow.setAttribute('class', 'map-mesh-flow');
            flow.setAttribute('d', `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`);
            flow.setAttribute('stroke', nextLvl.mapColor);
            flow.setAttribute('stroke-opacity', '0.9');
            svg.appendChild(flow);
          }
        }
      }

      global.PacketLevels.forEach((lvl, idx) => {
        const unlocked = idx <= Storage.data.unlockedIdx;
        const stars = Math.max(Storage.data.bestStars[idx], App.sessionStars[idx]);
        const pos = coords[idx] || { x: 60 + idx * 110, y: 120 };
        const nodeColor = lvl.mapColor || '#f97316';
        const node = document.createElement('div');
        node.className = `leg-node ${unlocked ? 'unlocked' : 'locked'} ${stars > 0 ? 'completed' : ''}`;
        node.style.setProperty('--node-color', nodeColor);
        node.style.left = `${pos.x - 54}px`;
        node.style.top = `${pos.y - 58}px`;
        node.innerHTML = `
          ${stars > 0 ? '<span class="leg-done-tick">✓</span>' : ''}
          <div class="leg-icon-circle">${SVG_ICONS[lvl.iconKey]}</div>
          <div class="leg-num">لِگ ${toFaDigits(idx + 1)}</div>
          <div class="leg-title">${lvl.shortTitle}</div>
          <div class="leg-topic">${lvl.topic}</div>
          <div class="leg-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        `;
        if (unlocked) {
          node.addEventListener('click', () => {
            global.PacketAudio.unlock();
            startLeg(idx);
          });
        }
        grid.appendChild(node);
      });
    },

    renderSummary() {
      const def = global.PacketLevels[App.legIdx];
      const s = App.lastScore;
      document.getElementById('summary-title').textContent = `${def.shortTitle} با موفقیت تمام شد!`;
      document.getElementById('summary-stars').textContent = '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars);
      document.getElementById('sum-score').textContent = s.total;
      document.getElementById('sum-bits').textContent = s.bits;
      document.getElementById('sum-bonus').textContent = `+${s.bonus}`;
      document.getElementById('sum-time').textContent = s.timeStr;
      const gradeEl = document.getElementById('sum-time-grade');
      if (gradeEl) {
        gradeEl.textContent = s.speedGrade || '';
        gradeEl.className = `score-sub ${s.speedClass || ''}`;
      }
      document.getElementById('sum-stamp').textContent = s.stamp;
      document.getElementById('summary-learn-text').innerHTML = def.learnLines;
      document.getElementById('summary-learn-card').classList.remove('hidden');
    },

    renderFinal() {
      let totalScore = 0;
      let totalStars = 0;
      for (let i = 0; i < 6; i++) {
        totalScore += Math.max(App.sessionScores[i], Storage.data.bestScores[i]);
        totalStars += Math.max(App.sessionStars[i], Storage.data.bestStars[i]);
      }
      document.getElementById('final-score').textContent = totalScore;
      document.getElementById('final-stars').textContent = `★ ${totalStars}/18`;
      document.getElementById('final-stamps').innerHTML = global.PacketLevels.map((l) => `<span class="stamp-chip">${l.stampLabel}</span>`).join('');
      document.getElementById('final-learn-card').classList.remove('hidden');
    },

    updateHud(scene) {
      if (!scene || (App.mode !== 'PLAY' && App.mode !== 'PAUSE')) return;
      const def = scene.def;
      const baseLegTxt = `لِگ ${toFaDigits(scene.legIdx + 1)}: ${def.shortTitle}`;
      this.els.legName.textContent = def.goal && def.goal.requiresNodes
        ? `لِگ ۶ • سپر ${toFaDigits(scene.activatedNodes)} از ${toFaDigits(def.goal.requiresNodes)}`
        : baseLegTxt;
      this.els.envelope.innerHTML = scene.sealed ? SVG_ICONS.lockClosed : SVG_ICONS.lockOpen;
      this.els.envelope.classList.toggle('sealed', scene.sealed);
      this.els.envelope.classList.toggle('vpn', scene.vpnOn);

      this.els.stamps.forEach((dot, idx) => {
        const earned = App.sessionStars[idx] > 0 || Storage.data.bestStars[idx] > 0;
        dot.classList.toggle('earned', earned);
        dot.classList.toggle('current', idx === scene.legIdx && !earned);
      });

      const bitsCollected = scene.dataBits.filter((b) => b.collected).length;
      this.els.bitsVal.textContent = `${bitsCollected}/${scene.dataBits.length}`;

      this.els.leakWrap.classList.toggle('hidden', !def.hasLeak);
      if (def.hasLeak) {
        const pct = Math.round(scene.leak);
        this.els.leakFill.style.width = `${pct}%`;
        this.els.leakVal.textContent = `${pct}%`;
      }

      const showPkt = !!def.requireOneFollower && (def.followerCount || 0) > 0;
      this.els.packetsWrap.classList.toggle('hidden', !showPkt);
      if (showPkt) {
        const alive = scene.followers.filter((f) => f.alive).length;
        this.els.packetsVal.textContent = `${alive}/${scene.followers.length}`;
      }

      const showNet = scene.legIdx === 4;
      this.els.netWrap.classList.toggle('hidden', !showNet);
      if (showNet) {
        const spPct = Math.round(scene.currentMult * 100);
        this.els.speedVal.textContent = `سرعت: ${toFaDigits(spPct)}٪`;
        this.els.speedVal.style.color = spPct < 80 ? PALETTE.amber : PALETTE.emerald;
        this.els.pingVal.textContent = `Ping: ${scene.currentPing}ms`;
        this.els.pingVal.style.color = scene.currentPing > 100 ? PALETTE.rose : PALETTE.emerald;
      }

      this.els.timerVal.textContent = this.formatTime(scene.elapsed);

      const dashReady = scene.dashCooldown <= 0;
      this.els.btnDash.classList.toggle('ready', dashReady);
      this.els.btnDash.classList.toggle('cooling', !dashReady);

      if (this.els.btnGuide) {
        const activeGuide = scene.guideTimer > 0;
        this.els.btnGuide.classList.toggle('active', activeGuide);
        this.els.btnGuide.classList.toggle('onboarding-pulse', !activeGuide && scene.guideOnboardTimer > 0);
        this.els.btnGuide.firstElementChild.textContent = activeGuide
          ? `💡 راهنما (${toFaDigits(Math.ceil(scene.guideTimer))}s)`
          : '💡 راهنما';
      }

      this.els.btnVpn.classList.toggle('hidden', !def.hasVpn);
      if (def.hasVpn) {
        this.els.btnVpn.classList.toggle('active', scene.vpnOn);
        this.els.btnVpn.firstElementChild.innerHTML = scene.vpnOn
          ? `${SVG_ICONS.shield}<span>VPN عربی: روشن • ۸۰٪</span>`
          : `${SVG_ICONS.shield}<span>VPN: خاموش • ۱۰۰٪</span>`;
      }

      this.els.btnProto.classList.toggle('hidden', !def.hasProto);
      if (def.hasProto) {
        const isTcp = scene.protoMode === 'tcp';
        this.els.btnProto.classList.toggle('tcp', isTcp);
        this.els.btnProto.classList.toggle('udp', !isTcp);
        this.els.btnProto.firstElementChild.innerHTML = isTcp
          ? `${SVG_ICONS.packet}<span>TCP مطمئن • ۸۵٪</span>`
          : `${SVG_ICONS.bolt}<span>UDP سریع • ۱۱۵٪</span>`;
      }

      const cam = scene.cameras.main;
      const vw = cam.worldView;
      const scaleX = LOGICAL_W / (vw.width || LOGICAL_W);
      const scaleY = LOGICAL_H / (vw.height || LOGICAL_H);
      const bLayer = this.els.bubblesLayer;
      const activeIds = new Set(scene.bubbles.map((b) => b.id));
      for (const child of Array.from(bLayer.children)) {
        if (!activeIds.has(child.dataset.bid)) child.remove();
      }
      for (const b of scene.bubbles) {
        const sx = clamp((b.x - vw.x) * scaleX, 95, LOGICAL_W - 95);
        const sy = clamp((b.y - vw.y) * scaleY, 72, LOGICAL_H - 28);
        let div = bLayer.querySelector(`[data-bid="${b.id}"]`);
        if (!div) {
          div = document.createElement('div');
          div.dataset.bid = b.id;
          div.className = `speech-bubble ${b.tone}`;
          div.textContent = b.text;
          bLayer.appendChild(div);
        }
        div.style.left = `${sx}px`;
        div.style.top = `${sy}px`;
        div.style.opacity = Math.min(1, b.ttl * 2);
      }
    }
  };

  /* =====================================================================
     4-SECOND ENTRANCE SPLASH CONTROLLER
  ===================================================================== */
  const EntranceController = {
    DURATION_MS: 4000,
    started: false,
    fading: false,
    rafId: null,
    start() {
      if (this.started) return;
      this.started = true;
      const screen = document.getElementById('screen-entrance');
      const bar = document.getElementById('entrance-bar-fill');
      const pctEl = document.getElementById('entrance-pct');
      const statusEl = document.getElementById('entrance-status');
      if (!screen) {
        App.mode = 'TITLE';
        UI.syncScreens();
        return;
      }

      const steps = [
        { at: 0.00, text: 'در حال برقراری اتصال و مقداردهی بسته‌ها...' },
        { at: 0.25, text: 'دریافت نشانی سرورها از DNS...' },
        { at: 0.55, text: 'بررسی گواهی امنیتی پورت ۴۴۳ و تونل‌ها...' },
        { at: 0.85, text: 'مسیر شبکه آماده است — ورود به مأموریت!' }
      ];
      const t0 = performance.now();

      const tick = (now) => {
        if (App.mode !== 'ENTRANCE') return;
        const elapsed = now - t0;
        const linear = clamp(elapsed / (this.DURATION_MS - 180), 0, 1);
        // Subtle telemetry bursts so the progress bar feels alive
        const eased = clamp(linear + Math.sin(linear * Math.PI * 5) * 0.015 * (1 - linear), 0, 1);
        const pct = Math.round(eased * 100);
        if (bar) bar.style.width = `${pct}%`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (statusEl) {
          let label = steps[0].text;
          for (const st of steps) {
            if (eased >= st.at) label = st.text;
          }
          if (statusEl.textContent !== label) statusEl.textContent = label;
        }

        if (elapsed >= this.DURATION_MS) {
          this.complete();
          return;
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    complete() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const screen = document.getElementById('screen-entrance');
      this.fading = true;
      App.mode = 'TITLE';
      UI.syncScreens();
      if (screen) {
        screen.classList.add('fading-out');
        setTimeout(() => {
          this.fading = false;
          screen.classList.add('hidden');
          screen.classList.remove('fading-out');
        }, 430);
      } else {
        this.fading = false;
      }
    }
  };

  /* =====================================================================
     2-PHASE COMPLETION CINEMATIC: 5S ANIMATION -> GAME-FINISH.MP4 -> FINAL
  ===================================================================== */
  const VictoryCutscene = {
    ANIM_DURATION: 5.0,
    VIDEO_SRC: 'assets/game-finish.mp4',
    active: false,
    phase: 'anim',
    elapsed: 0,
    videoElapsed: 0,
    videoFailed: false,
    lastTs: 0,
    rafId: null,
    logoImg: null,
    logoReady: false,

    ensureLogoLoaded() {
      if (this.logoImg) return;
      const img = new Image();
      img.onload = () => { this.logoReady = true; };
      img.src = 'assets/logo.jpg';
      this.logoImg = img;
    },

    start() {
      this.cleanupMedia();
      this.ensureLogoLoaded();
      this.active = true;
      this.phase = 'anim';
      this.elapsed = 0;
      this.videoElapsed = 0;
      this.videoFailed = false;
      this.lastTs = performance.now();

      App.mode = 'VICTORY_VIDEO';
      UI.syncScreens();

      const videoEl = document.getElementById('victory-video-el');
      const canvasEl = document.getElementById('victory-canvas');
      const hudEl = document.querySelector('.victory-video-hud');
      if (hudEl) hudEl.classList.remove('phase-video');
      if (videoEl) {
        videoEl.classList.add('hidden');
        this.preloadVideo(videoEl);
      }
      if (canvasEl) canvasEl.classList.remove('hidden');

      const step = (now) => {
        if (!this.active || App.mode !== 'VICTORY_VIDEO') return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
        this.lastTs = now;

        if (this.phase === 'anim') {
          this.elapsed += dt;
          const progress = clamp(this.elapsed / this.ANIM_DURATION, 0, 1);
          this.updateAnimHud(progress);
          if (canvasEl) this.renderCanvas(canvasEl, this.elapsed, progress);

          if (this.elapsed >= this.ANIM_DURATION) {
            this.enterVideoPhase(videoEl, canvasEl);
          }
        } else if (this.phase === 'video') {
          this.videoElapsed += dt;
          const dur = (videoEl && videoEl.duration && isFinite(videoEl.duration) && videoEl.duration > 0) ? videoEl.duration : 10.08;
          const cur = videoEl ? (videoEl.currentTime || 0) : this.videoElapsed;
          this.updateVideoHud(cur, dur);
          if (this.videoElapsed > dur + 4.0) {
            this.finish();
            return;
          }
        }

        if (this.active) {
          this.rafId = requestAnimationFrame(step);
        }
      };
      this.rafId = requestAnimationFrame(step);
    },

    preloadVideo(videoEl) {
      videoEl.onerror = () => { this.videoFailed = true; };
      videoEl.preload = 'auto';
      videoEl.src = this.VIDEO_SRC;
      videoEl.load();
    },

    enterVideoPhase(videoEl, canvasEl) {
      if (!this.active) return;
      if (!videoEl || this.videoFailed) {
        this.finish();
        return;
      }
      this.phase = 'video';
      this.videoElapsed = 0;
      const hudEl = document.querySelector('.victory-video-hud');
      if (hudEl) hudEl.classList.add('phase-video');
      if (canvasEl) canvasEl.classList.add('hidden');
      videoEl.classList.remove('hidden');
      videoEl.currentTime = 0;
      videoEl.muted = !!global.PacketAudio.muted;
      videoEl.onended = () => {
        if (this.active && this.phase === 'video') this.finish();
      };
      videoEl.onerror = () => {
        if (this.active && this.phase === 'video') this.finish();
      };

      const p = videoEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          videoEl.muted = true;
          videoEl.play().catch(() => this.finish());
        });
      }
    },

    updateAnimHud(progress) {
      const bar = document.getElementById('victory-bar-fill');
      const timerEl = document.getElementById('victory-video-timer');
      const statusEl = document.getElementById('victory-video-status');
      if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
      if (timerEl) timerEl.textContent = `${Math.min(this.ANIM_DURATION, this.elapsed).toFixed(1)}s / 5.0s`;
      if (statusEl) {
        let msg = 'مرحلهٔ ۱ از ۲: در حال تحویل بسته به هستهٔ سرور...';
        if (progress >= 0.72) msg = 'قفل ۵۰۳ شکست! سرور مرکزی با وضعیت ۲۰۰ OK پایدار شد.';
        else if (progress >= 0.36) msg = 'تأیید شش لایهٔ شبکه (HTTPS • DNS • VPN • TCP/UDP • Ping • WAF)...';
        if (statusEl.textContent !== msg) statusEl.textContent = msg;
      }
    },

    updateVideoHud(cur, dur) {
      const bar = document.getElementById('victory-bar-fill');
      const timerEl = document.getElementById('victory-video-timer');
      const statusEl = document.getElementById('victory-video-status');
      const pct = clamp(cur / Math.max(0.1, dur), 0, 1);
      if (bar) bar.style.width = `${Math.round(pct * 100)}%`;
      if (timerEl) timerEl.textContent = `${Math.min(dur, cur).toFixed(1)}s / ${dur.toFixed(1)}s`;
      if (statusEl) {
        const msg = 'مرحلهٔ ۲ از ۲: گزارش پایانی عملیات و تحویل رسمی...';
        if (statusEl.textContent !== msg) statusEl.textContent = msg;
      }
    },

    renderCanvas(canvas, t, p) {
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;

      // Deep high-energy fiber background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0e081c');
      bg.addColorStop(0.55, '#19102d');
      bg.addColorStop(1, '#100a1e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Streaming cyber tunnel grid & high-speed data dashes
      ctx.save();
      const cx = W * 0.5;
      const cy = 236;
      for (let i = 0; i < 18; i++) {
        const z = ((i / 18) + t * 0.55) % 1;
        const rx = 60 + z * 540;
        const ry = 35 + z * 285;
        ctx.strokeStyle = p > 0.65
          ? `rgba(52, 211, 153, ${0.06 + (1 - z) * 0.14})`
          : `rgba(168, 85, 247, ${0.06 + (1 - z) * 0.14})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Flying data streaks
      for (let i = 0; i < 24; i++) {
        const y = 32 + ((i * 23) % 440);
        const speed = 420 + (i % 5) * 140;
        const x = W - (((t * speed) + i * 137) % (W + 160)) + 80;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(251, 191, 36, 0.5)' : (p > 0.65 ? 'rgba(52, 211, 153, 0.45)' : 'rgba(249, 115, 22, 0.42)');
        ctx.fillRect(x, y, 42 + (i % 4) * 18, 2.2);
      }

      // Central Server Core Tower
      const unlocked = p >= 0.65;
      const coreGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, unlocked ? 190 : 145);
      coreGlow.addColorStop(0, unlocked ? 'rgba(16, 185, 129, 0.52)' : 'rgba(244, 63, 94, 0.36)');
      coreGlow.addColorStop(0.55, unlocked ? 'rgba(251, 191, 36, 0.18)' : 'rgba(168, 85, 247, 0.18)');
      coreGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(cx - 210, cy - 210, 420, 420);

      // Server Core Chassis
      ctx.fillStyle = '#1b142c';
      ctx.strokeStyle = unlocked ? '#34d399' : '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - 66, cy - 86, 132, 172, 22);
      ctx.fill();
      ctx.stroke();

      // Server Rack Bars
      for (let r = 0; r < 3; r++) {
        const ry = cy - 64 + r * 48;
        ctx.fillStyle = '#120d20';
        ctx.beginPath();
        ctx.roundRect(cx - 48, ry, 96, 30, 8);
        ctx.fill();
        ctx.fillStyle = unlocked ? '#34d399' : (r === 1 ? '#fbbf24' : '#f43f5e');
        ctx.beginPath();
        ctx.arc(cx - 32, ry + 15, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stage 1 -> Stage 6 protocol seals orbiting and locking around the Server Core
      const ringColors = ['#f97316', '#a855f7', '#fbbf24', '#f43f5e', '#818cf8', '#ec4899'];
      const ringLabels = ['HTTPS 443', 'DNS 301', 'VPN', 'TCP/UDP', 'PING', 'WAF'];
      for (let i = 0; i < 6; i++) {
        const lockProgress = clamp((p - (0.14 + i * 0.075)) / 0.14, 0, 1);
        const angle = (i / 6) * Math.PI * 2 - Math.PI * 0.5 + t * (unlocked ? 0.45 : 1.15);
        const radius = 215 - lockProgress * 105;
        const sx = cx + Math.cos(angle) * radius;
        const sy = cy + Math.sin(angle) * (radius * 0.68);
        ctx.save();
        ctx.globalAlpha = 0.25 + lockProgress * 0.75;
        ctx.fillStyle = '#19122c';
        ctx.strokeStyle = unlocked ? '#34d399' : ringColors[i];
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(sx - 34, sy - 14, 68, 28, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#faf8ff';
        ctx.font = '800 11px Vazirmatn, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ringLabels[i], sx, sy + 1);
        ctx.restore();
      }

      // Rocket-speed Armored Packet surging in during 0.0 .. 0.42
      if (p < 0.66) {
        const fly = clamp(p / 0.42, 0, 1);
        const easeFly = 1 - Math.pow(1 - fly, 3);
        const px = 80 + (cx - 80) * easeFly;
        const py = 400 + (cy - 400) * easeFly - Math.sin(fly * Math.PI) * 75;
        // Trail
        const grad = ctx.createLinearGradient(px - 110, py + 24, px, py);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, '#fbbf24');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - 110 * easeFly, py + 28 * (1 - easeFly));
        ctx.lineTo(px, py);
        ctx.stroke();

        // Sealed Packet Envelope
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1 - Math.max(0, (p - 0.42) / 0.24) * 0.45, 1 - Math.max(0, (p - 0.42) / 0.24) * 0.45);
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-24, -16, 48, 32, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Expanding 200 OK Shockwave at p = 0.65
      if (unlocked) {
        const wave = clamp((p - 0.65) / 0.25, 0, 1);
        ctx.strokeStyle = `rgba(52, 211, 153, ${1 - wave})`;
        ctx.lineWidth = 6 * (1 - wave) + 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 45 + wave * 340, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp Logo Crest stamped into the restored Server Core!
        if (this.logoReady && this.logoImg) {
          const pop = clamp((p - 0.68) / 0.14, 0, 1);
          const s = 86 * pop;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(cx - s * 0.5, cy - s * 0.5, s, s, 18);
          ctx.clip();
          ctx.drawImage(this.logoImg, cx - s * 0.5, cy - s * 0.5, s, s);
          ctx.restore();
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(cx - s * 0.5, cy - s * 0.5, s, s, 18);
          ctx.stroke();
        }
      }

      // Top Cinematic Headline Banner
      ctx.fillStyle = unlocked ? '#34d399' : '#fbbf24';
      ctx.font = '900 22px Vazirmatn, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        unlocked ? '۲۰۰ OK — هستهٔ شبکه بازیابی و ایمن شد!' : 'تحویل بستهٔ بازیابی در حال انجام است...',
        cx,
        54
      );
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 13px Vazirmatn, sans-serif';
      ctx.fillText('ROOT-PATCH #443 • HTTPS • DNS/301 • VPN • TCP/UDP • PING • WAF', cx, 82);
      ctx.restore();
    },

    cleanupMedia() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const videoEl = document.getElementById('victory-video-el');
      if (videoEl) {
        videoEl.onended = null;
        videoEl.onerror = null;
        try { videoEl.pause(); } catch (_) {}
        videoEl.removeAttribute('src');
        videoEl.load();
        videoEl.classList.add('hidden');
      }
    },

    finish() {
      if (!this.active) return;
      this.active = false;
      this.cleanupMedia();
      global.PacketAudio.playWin();
      App.mode = 'FINAL';
      UI.renderFinal();
      UI.syncScreens();
    }
  };
  global.PacketVictoryCutscene = VictoryCutscene;

  /* =====================================================================
     LIFECYCLE, DIRECT KEYBOARD LISTENERS & PHASER BOOT
  ===================================================================== */
  function startLeg(legIdx) {
    App.legIdx = legIdx;
    App.mode = 'PLAY';
    InputState.clearAll();
    if (document.activeElement && typeof document.activeElement.blur === 'function') document.activeElement.blur();
    window.focus();
    const g = App.game;
    if (g.scene.isActive('MenuScene')) g.scene.stop('MenuScene');
    if (g.scene.isActive('PlayScene')) g.scene.stop('PlayScene');
    g.scene.start('PlayScene', { legIdx });
  }

  function showMenuDiorama() {
    const g = App.game;
    if (g.scene.isActive('PlayScene')) g.scene.stop('PlayScene');
    if (!g.scene.isActive('MenuScene')) g.scene.start('MenuScene');
    App.activePlayScene = null;
  }

  function handleResize() {
    const scale = Math.min(window.innerWidth / LOGICAL_W, window.innerHeight / LOGICAL_H);
    UI.els.shell.style.width = `${Math.floor(LOGICAL_W * scale)}px`;
    UI.els.shell.style.height = `${Math.floor(LOGICAL_H * scale)}px`;
    UI.els.uiLayer.style.setProperty('--stage-scale', scale);
    if (App.mode === 'PLAY') UI.syncScreens();
  }
  window.addEventListener('resize', handleResize);
  handleResize();

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    global.PacketAudio.unlock();

    if (!InputState.keys[e.code]) {
      InputState.keys[e.code] = true;
      InputState.justPressed[e.code] = true;

      if (e.code === 'KeyM') {
        global.PacketAudio.setMuted(!global.PacketAudio.muted);
        Storage.data.muted = global.PacketAudio.muted;
        Storage.save();
        const vid = document.getElementById('victory-video-el');
        if (vid) vid.muted = !!global.PacketAudio.muted;
        UI.updateTopButtons();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (e.code === 'Escape' && App.mode === 'VICTORY_VIDEO') {
          VictoryCutscene.finish();
          return;
        }
        if (e.code === 'Escape' && App.mode === 'CROP') {
          App.mode = 'TITLE';
          UI.syncScreens();
          return;
        }
        if (App.mode === 'PLAY' && App.activePlayScene) {
          App.mode = 'PAUSE';
          App.activePlayScene.physics.pause();
          UI.syncScreens();
        } else if (App.mode === 'PAUSE' && App.activePlayScene) {
          App.mode = 'PLAY';
          App.activePlayScene.physics.resume();
          UI.syncScreens();
        }
      } else if (e.code === 'KeyI') {
        if (App.mode === 'PLAY' && App.activePlayScene) {
          App.activePlayScene.showGuidesFor(5.0);
        }
      } else if (e.code === 'KeyR') {
        if (App.mode === 'PLAY' || App.mode === 'PAUSE' || App.mode === 'LOSE') startLeg(App.legIdx);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    InputState.keys[e.code] = false;
    InputState.justReleased[e.code] = true;
  });

  window.addEventListener('blur', () => {
    InputState.clearAll();
  });

  window.addEventListener('touchstart', () => {
    if (!App.isTouchDevice) {
      App.isTouchDevice = true;
      if (App.touchMode === 'auto') UI.syncScreens();
    }
  }, { passive: true, once: true });

  function bindTouch(el, field) {
    const dn = (e) => { e.preventDefault(); global.PacketAudio.unlock(); App.isTouchDevice = true; App.touch[field] = true; el.classList.add('pressed'); };
    const up = (e) => { e.preventDefault(); App.touch[field] = false; el.classList.remove('pressed'); };
    el.addEventListener('pointerdown', dn);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }
  bindTouch(document.getElementById('touch-left'), 'left');
  bindTouch(document.getElementById('touch-right'), 'right');
  bindTouch(document.getElementById('touch-jump'), 'jump');
  bindTouch(document.getElementById('touch-dash'), 'dash');

  /* =====================================================================
     LIGHTWEIGHT INTERACTIVE VERTICAL-OVAL FACE CROPPER
  ===================================================================== */
  const FaceCropper = {
    canvas: document.getElementById('crop-canvas'),
    zoomRange: document.getElementById('crop-zoom-range'),
    zoomVal: document.getElementById('crop-zoom-val'),
    img: null,
    baseScale: 1,
    zoom: 1.25,
    offX: 0,
    offY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    CROP_RX: 62,
    CROP_RY: 86,

    open(img) {
      this.img = img;
      this.baseScale = Math.max((this.CROP_RX * 2) / Math.max(1, img.width), (this.CROP_RY * 2) / Math.max(1, img.height));
      this.zoom = 1.25;
      this.offX = 0;
      this.offY = 0;
      if (this.zoomRange) this.zoomRange.value = '1.25';
      if (this.zoomVal) this.zoomVal.textContent = '1.25x';
      App.mode = 'CROP';
      UI.syncScreens();
      this.draw();
    },

    clampOffset() {
      if (!this.img) return;
      const scale = this.baseScale * this.zoom;
      const maxX = Math.max(24, this.img.width * scale * 0.5);
      const maxY = Math.max(24, this.img.height * scale * 0.5);
      this.offX = clamp(this.offX, -maxX, maxX);
      this.offY = clamp(this.offY, -maxY, maxY);
    },

    draw() {
      const c = this.canvas;
      if (!c || !this.img) return;
      const ctx = c.getContext('2d');
      const half = c.width * 0.5;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#120d1d';
      ctx.fillRect(0, 0, c.width, c.height);

      const scale = this.baseScale * this.zoom;
      const dw = this.img.width * scale;
      const dh = this.img.height * scale;
      ctx.drawImage(this.img, half + this.offX - dw * 0.5, half + this.offY - dh * 0.5, dw, dh);

      // Dark vignette outside vertical oval mask (major axis vertical)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, c.width, c.height);
      ctx.ellipse(half, half, this.CROP_RX, this.CROP_RY, 0, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(10, 7, 18, 0.72)';
      ctx.fill('evenodd');
      ctx.restore();

      // Subtle center guide + crisp vertical oval ring
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(half - 10, half); ctx.lineTo(half + 10, half);
      ctx.moveTo(half, half - 10); ctx.lineTo(half, half + 10);
      ctx.stroke();

      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(half, half, this.CROP_RX, this.CROP_RY, 0, 0, Math.PI * 2);
      ctx.stroke();
    },

    confirm() {
      if (!this.img) return;
      const out = document.createElement('canvas');
      out.width = this.CROP_RX * 2;
      out.height = this.CROP_RY * 2;
      const cx = out.getContext('2d');
      const scale = this.baseScale * this.zoom;
      const dw = this.img.width * scale;
      const dh = this.img.height * scale;
      cx.clearRect(0, 0, out.width, out.height);
      cx.save();
      cx.beginPath();
      cx.ellipse(this.CROP_RX, this.CROP_RY, this.CROP_RX - 1, this.CROP_RY - 1, 0, 0, Math.PI * 2);
      cx.clip();
      cx.drawImage(this.img, this.CROP_RX + this.offX - dw * 0.5, this.CROP_RY + this.offY - dh * 0.5, dw, dh);
      cx.restore();

      const dataUrl = out.toDataURL('image/webp', 0.90);
      Storage.data.customFaceUrl = dataUrl;
      Storage.data.selectedFace = 'custom';
      Storage.save();
      this.img = null;
      App.mode = 'TITLE';
      UI.syncScreens();

      global.PacketTextures.loadFaceImage('custom', dataUrl).then(() => {
        global.PacketAudio.playLock();
        refreshActiveCourierFace();
        UI.renderFacePicker();
      });
    },

    cancel() {
      this.img = null;
      App.mode = 'TITLE';
      UI.syncScreens();
    }
  };

  if (FaceCropper.canvas) {
    FaceCropper.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      FaceCropper.dragging = true;
      FaceCropper.lastX = e.clientX;
      FaceCropper.lastY = e.clientY;
      if (FaceCropper.canvas.setPointerCapture) FaceCropper.canvas.setPointerCapture(e.pointerId);
    });
    FaceCropper.canvas.addEventListener('pointermove', (e) => {
      if (!FaceCropper.dragging) return;
      const rect = FaceCropper.canvas.getBoundingClientRect();
      const ratio = rect.width > 0 ? FaceCropper.canvas.width / rect.width : 1;
      FaceCropper.offX += (e.clientX - FaceCropper.lastX) * ratio;
      FaceCropper.offY += (e.clientY - FaceCropper.lastY) * ratio;
      FaceCropper.lastX = e.clientX;
      FaceCropper.lastY = e.clientY;
      FaceCropper.clampOffset();
      FaceCropper.draw();
    });
    const endDrag = () => { FaceCropper.dragging = false; };
    FaceCropper.canvas.addEventListener('pointerup', endDrag);
    FaceCropper.canvas.addEventListener('pointercancel', endDrag);
    FaceCropper.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const next = clamp(FaceCropper.zoom + (e.deltaY < 0 ? 0.12 : -0.12), 1, 3.5);
      FaceCropper.zoom = next;
      if (FaceCropper.zoomRange) FaceCropper.zoomRange.value = String(next);
      if (FaceCropper.zoomVal) FaceCropper.zoomVal.textContent = `${next.toFixed(2)}x`;
      FaceCropper.clampOffset();
      FaceCropper.draw();
    }, { passive: false });
  }

  if (FaceCropper.zoomRange) {
    FaceCropper.zoomRange.addEventListener('input', (e) => {
      FaceCropper.zoom = parseFloat(e.target.value) || 1;
      if (FaceCropper.zoomVal) FaceCropper.zoomVal.textContent = `${FaceCropper.zoom.toFixed(2)}x`;
      FaceCropper.clampOffset();
      FaceCropper.draw();
    });
  }

  document.getElementById('btn-crop-confirm').addEventListener('click', () => {
    global.PacketAudio.unlock();
    FaceCropper.confirm();
  });
  document.getElementById('btn-crop-cancel').addEventListener('click', () => FaceCropper.cancel());

  const faceUploadInput = document.getElementById('face-upload-input');
  if (faceUploadInput) {
    faceUploadInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => FaceCropper.open(img);
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
  }

  document.getElementById('btn-start-game').addEventListener('click', () => { global.PacketAudio.unlock(); startLeg(0); });
  document.getElementById('btn-open-map').addEventListener('click', () => { global.PacketAudio.unlock(); App.mode = 'MAP'; UI.syncScreens(); });
  document.getElementById('btn-open-codex').addEventListener('click', () => { global.PacketAudio.unlock(); App.mode = 'CODEX'; UI.syncScreens(); });
  document.getElementById('btn-codex-back').addEventListener('click', () => { App.mode = 'TITLE'; UI.syncScreens(); });
  document.getElementById('btn-toggle-touch').addEventListener('click', (e) => {
    const order = ['auto', 'on', 'off'];
    const next = order[(order.indexOf(App.touchMode) + 1) % order.length];
    App.touchMode = next;
    const labels = { auto: 'خودکار', on: 'روشن', off: 'خاموش' };
    e.currentTarget.textContent = `لمسی: ${labels[next]}`;
    UI.syncScreens();
  });

  document.getElementById('btn-map-play-next').addEventListener('click', () => { global.PacketAudio.unlock(); startLeg(Storage.data.unlockedIdx); });
  document.getElementById('btn-unlock-all').addEventListener('click', () => { Storage.data.unlockedIdx = 5; Storage.save(); UI.renderMap(); });
  document.getElementById('btn-map-back').addEventListener('click', () => { App.mode = 'TITLE'; showMenuDiorama(); UI.syncScreens(); });

  document.getElementById('btn-mute').addEventListener('click', (e) => {
    global.PacketAudio.unlock();
    global.PacketAudio.setMuted(!global.PacketAudio.muted);
    Storage.data.muted = global.PacketAudio.muted;
    Storage.save();
    const vid = document.getElementById('victory-video-el');
    if (vid) vid.muted = !!global.PacketAudio.muted;
    UI.updateTopButtons();
    e.currentTarget.blur();
  });

  function bindMusicSlider(slider) {
    if (!slider) return;
    slider.addEventListener('input', (e) => {
      global.PacketAudio.unlock();
      const val = clamp((parseInt(e.target.value, 10) || 0) / 100, 0, 1);
      Storage.data.musicVolume = val;
      Storage.save();
      global.PacketAudio.setMusicVolume(val);
      UI.updateTopButtons();
    });
  }
  bindMusicSlider(UI.els.musicSlider);
  bindMusicSlider(UI.els.titleMusicSlider);

  document.getElementById('btn-difficulty').addEventListener('click', (e) => {
    App.difficulty = App.difficulty === 'normal' ? 'hard' : 'normal';
    Storage.data.difficulty = App.difficulty;
    Storage.save();
    UI.updateTopButtons();
    e.currentTarget.blur();
  });

  document.getElementById('btn-restart').addEventListener('click', (e) => { global.PacketAudio.unlock(); e.currentTarget.blur(); startLeg(App.legIdx); });
  document.getElementById('btn-pause').addEventListener('click', (e) => {
    if (App.mode === 'PLAY' && App.activePlayScene) {
      App.mode = 'PAUSE';
      App.activePlayScene.physics.pause();
      UI.syncScreens();
    } else if (App.mode === 'PAUSE' && App.activePlayScene) {
      App.mode = 'PLAY';
      App.activePlayScene.physics.resume();
      UI.syncScreens();
    }
    e.currentTarget.blur();
  });

  document.getElementById('btn-resume').addEventListener('click', () => {
    if (App.activePlayScene) { App.mode = 'PLAY'; App.activePlayScene.physics.resume(); UI.syncScreens(); }
  });
  document.getElementById('btn-pause-restart').addEventListener('click', () => startLeg(App.legIdx));
  document.getElementById('btn-pause-map').addEventListener('click', () => { App.mode = 'MAP'; showMenuDiorama(); UI.syncScreens(); });
  document.getElementById('btn-lose-retry').addEventListener('click', () => startLeg(App.legIdx));
  document.getElementById('btn-lose-map').addEventListener('click', () => { App.mode = 'MAP'; showMenuDiorama(); UI.syncScreens(); });
  document.getElementById('btn-next-leg').addEventListener('click', () => { if (App.legIdx < 5) startLeg(App.legIdx + 1); });
  document.getElementById('btn-replay-leg').addEventListener('click', () => startLeg(App.legIdx));
  document.getElementById('btn-summary-map').addEventListener('click', () => { App.mode = 'MAP'; showMenuDiorama(); UI.syncScreens(); });
  document.getElementById('btn-skip-learn').addEventListener('click', () => document.getElementById('summary-learn-card').classList.add('hidden'));
  document.getElementById('btn-skip-final-learn').addEventListener('click', () => document.getElementById('final-learn-card').classList.add('hidden'));
  document.getElementById('btn-skip-victory-video').addEventListener('click', () => VictoryCutscene.finish());
  document.getElementById('btn-replay-victory-video').addEventListener('click', () => VictoryCutscene.start());
  document.getElementById('btn-final-replay').addEventListener('click', () => startLeg(0));
  document.getElementById('btn-final-map').addEventListener('click', () => { App.mode = 'MAP'; showMenuDiorama(); UI.syncScreens(); });

  const btnGuideHint = document.getElementById('btn-guide-hint');
  if (btnGuideHint) {
    btnGuideHint.addEventListener('click', (e) => {
      global.PacketAudio.unlock();
      if (App.activePlayScene && App.mode === 'PLAY') App.activePlayScene.showGuidesFor(5.0);
      e.currentTarget.blur();
    });
  }
  document.getElementById('btn-dash-action').addEventListener('click', (e) => { global.PacketAudio.unlock(); if (App.activePlayScene) App.activePlayScene.triggerDash(); e.currentTarget.blur(); });
  document.getElementById('btn-vpn-toggle').addEventListener('click', (e) => { global.PacketAudio.unlock(); if (App.activePlayScene) App.activePlayScene.toggleVpn(); e.currentTarget.blur(); });
  document.getElementById('btn-proto-toggle').addEventListener('click', (e) => { global.PacketAudio.unlock(); if (App.activePlayScene) App.activePlayScene.toggleProto(); e.currentTarget.blur(); });

  function bootPhaser() {
    App.game = new Phaser.Game({
      type: Phaser.AUTO,
      width: LOGICAL_W * 2,
      height: LOGICAL_H * 2,
      parent: 'phaser-mount',
      backgroundColor: '#151021',
      render: { antialias: true, pixelArt: false, roundPixels: false },
      scale: { mode: Phaser.Scale.NONE },
      physics: {
        default: 'arcade',
        arcade: { gravity: { y: 2000 }, debug: false }
      },
      scene: [BootScene, MenuScene, PlayScene]
    });
    UI.syncScreens();
  }

  UI.syncScreens();
  EntranceController.start();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(bootPhaser);
  } else {
    bootPhaser();
  }
})(window);
