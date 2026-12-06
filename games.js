"use strict";

(() => {
  const WIDTH = 800;
  const HEIGHT = 600;
  const TAU = Math.PI * 2;
  const now = () => performance.now() / 1000;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function pointSegmentDistance(point, start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSq = dx * dx + dy * dy;
    if (!lengthSq) return distance(point, start);
    const t = clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq, 0, 1);
    return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
  }

  class ParticlePool {
    constructor(capacity = 180) {
      this.items = Array.from({ length: capacity }, () => ({ active: false }));
      this.cursor = 0;
    }
    burst(x, y, count, color, time, speed) {
      for (let i = 0; i < Math.min(count, this.items.length); i++) {
        const particle = this.items[this.cursor];
        this.cursor = (this.cursor + 1) % this.items.length;
        const angle = Math.random() * TAU;
        const velocity = speed * (.35 + Math.random() * .65);
        const life = .35 + Math.random() * .55;
        Object.assign(particle, {
          x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity,
          size: 1 + Math.random() * 2.5, life, remaining: life,
          color, created: time, active: true
        });
      }
    }

    update(dt) {
      for (const particle of this.items) {
        if (!particle.active) continue;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vx *= .97;
        particle.vy *= .97;
        particle.remaining -= dt;
        if (particle.remaining <= 0) particle.active = false;
      }
    }

    draw(ctx, camera) {
      for (const particle of this.items) {
        if (!particle.active) continue;
        ctx.globalAlpha = clamp(particle.remaining / particle.life, 0, 1);
        ctx.fillStyle = particle.color;
        ctx.fillRect(particle.x - camera.x, particle.y - camera.y, particle.size, particle.size);
      }
      ctx.globalAlpha = 1;
    }
  }

  const LEVELS = [
    {
      name: "The Collapsed Drift", short: "COLLAPSED DRIFT", palette: "stone", width: 154,
      start: { x: 120, y: 500 }, exit: { x: 1050, y: 150 },
      paths: [[{ x: 120, y: 500 }, { x: 330, y: 500 }, { x: 330, y: 330 }, { x: 560, y: 330 }, { x: 560, y: 150 }, { x: 1050, y: 150 }]],
      spikes: [{ x: 430, y: 330, r: 27 }, { x: 790, y: 150, r: 26 }],
      pits: [{ x: 895, y: 150, r: 34 }],
      switches: [], enemies: [], cells: [], damp: [], water: [], collapses: [], pulseCap: Infinity
    },
    {
      name: "The Sunken Switchyard", short: "SUNKEN SWITCHYARD", palette: "moss", width: 150,
      start: { x: 105, y: 480 }, exit: { x: 1330, y: 270 },
      paths: [
        [{ x: 105, y: 480 }, { x: 300, y: 480 }, { x: 300, y: 300 }, { x: 560, y: 300 }, { x: 560, y: 480 }, { x: 820, y: 480 }, { x: 820, y: 270 }, { x: 1330, y: 270 }],
        [{ x: 560, y: 300 }, { x: 680, y: 145 }],
        [{ x: 820, y: 480 }, { x: 960, y: 625 }]
      ],
      spikes: [{ x: 430, y: 300, r: 24 }], pits: [{ x: 1090, y: 270, r: 31 }],
      switches: [{ x: 680, y: 145, label: "NORTH RELAY" }, { x: 960, y: 625, label: "SOUTH RELAY" }],
      enemies: [{ x: 410, y: 480, type: "lurker" }, { x: 1050, y: 270, type: "lurker" }],
      cells: [], damp: [{ x: 470, y: 300, r: 75 }, { x: 710, y: 480, r: 66 }], water: [], collapses: [], pulseCap: 8
    },
    {
      name: "The Resonant Catacombs", short: "RESONANT CATACOMBS", palette: "violet", width: 174,
      start: { x: 100, y: 510 }, exit: { x: 1390, y: 220 },
      paths: [
        [{ x: 100, y: 510 }, { x: 320, y: 510 }, { x: 480, y: 360 }, { x: 690, y: 360 }, { x: 840, y: 510 }, { x: 1060, y: 510 }, { x: 1190, y: 370 }, { x: 1390, y: 220 }],
        [{ x: 480, y: 360 }, { x: 500, y: 160 }, { x: 760, y: 160 }, { x: 840, y: 360 }],
        [{ x: 690, y: 360 }, { x: 700, y: 590 }, { x: 950, y: 660 }, { x: 1060, y: 510 }]
      ],
      spikes: [{ x: 320, y: 510, r: 25 }, { x: 1190, y: 370, r: 25 }],
      pits: [{ x: 1060, y: 510, r: 33 }],
      switches: [], enemies: [{ x: 620, y: 160, type: "stalker" }, { x: 850, y: 600, type: "stalker" }],
      cells: [{ x: 500, y: 160, amount: 28 }, { x: 950, y: 660, amount: 25 }],
      damp: [], water: [], collapses: [{ x: 700, y: 360, r: 90 }, { x: 1060, y: 510, r: 88 }], pulseCap: 12
    },
    {
      name: "The Flooded Aqueduct", short: "FLOODED AQUEDUCT", palette: "blue", width: 142,
      start: { x: 100, y: 480 }, exit: { x: 1390, y: 300 },
      paths: [
        [{ x: 100, y: 480 }, { x: 340, y: 480 }, { x: 480, y: 300 }, { x: 700, y: 300 }, { x: 850, y: 470 }, { x: 1090, y: 470 }, { x: 1210, y: 300 }, { x: 1390, y: 300 }],
        [{ x: 700, y: 300 }, { x: 740, y: 120 }],
        [{ x: 1090, y: 470 }, { x: 1100, y: 650 }]
      ],
      spikes: [], pits: [{ x: 850, y: 470, r: 36 }],
      switches: [{ x: 740, y: 120, label: "UPPER LEVER" }, { x: 1100, y: 650, label: "LOWER LEVER" }],
      enemies: [{ x: 500, y: 300, type: "swarm" }, { x: 1210, y: 300, type: "swarm" }],
      cells: [], damp: [{ x: 470, y: 300, r: 70 }, { x: 850, y: 470, r: 66 }],
      water: [{ x: 340, y: 480, r: 120 }, { x: 1090, y: 470, r: 110 }],
      collapses: [], pulseCap: 10, switchWindow: 16
    },
    {
      name: "The Abyssal Core", short: "ABYSSAL CORE", palette: "red", width: 132,
      start: { x: 100, y: 510 }, exit: { x: 1450, y: 250 },
      paths: [
        [{ x: 100, y: 510 }, { x: 300, y: 510 }, { x: 420, y: 350 }, { x: 640, y: 350 }, { x: 760, y: 510 }, { x: 960, y: 510 }, { x: 1080, y: 350 }, { x: 1270, y: 350 }, { x: 1450, y: 250 }],
        [{ x: 420, y: 350 }, { x: 420, y: 165 }],
        [{ x: 760, y: 510 }, { x: 760, y: 690 }],
        [{ x: 1080, y: 350 }, { x: 1080, y: 145 }]
      ],
      spikes: [{ x: 300, y: 510, r: 24 }, { x: 960, y: 510, r: 25 }],
      pits: [{ x: 640, y: 350, r: 31 }, { x: 1270, y: 350, r: 30 }],
      switches: [{ x: 420, y: 165, label: "OUTER SEAL" }, { x: 760, y: 690, label: "CORE SEAL" }, { x: 1080, y: 145, label: "FINAL SEAL" }],
      enemies: [{ x: 570, y: 350, type: "stalker" }, { x: 960, y: 510, type: "lurker" }, { x: 1300, y: 350, type: "apex" }],
      cells: [{ x: 420, y: 165, amount: 22 }], damp: [{ x: 640, y: 350, r: 68 }],
      water: [], collapses: [], pulseCap: 12, switchWindow: 12
    }
  ];

  const PALETTES = {
    stone: { floor: "#24251f", wall: "#615c4c", accent: "#b69b6b", glow: "#e9c78e", water: "#344848" },
    moss: { floor: "#1c2822", wall: "#475c4a", accent: "#9db77b", glow: "#d5e0a1", water: "#24494a" },
    violet: { floor: "#22212b", wall: "#51495f", accent: "#a89bc5", glow: "#dfd2ff", water: "#33475a" },
    blue: { floor: "#17262b", wall: "#3d5d66", accent: "#74bbc1", glow: "#aff7ed", water: "#21616b" },
    red: { floor: "#281f1d", wall: "#66413b", accent: "#d08968", glow: "#ffb18e", water: "#3d4947" }
  };

  class AudioEngine {
    constructor() {
      this.context = null;
      this.master = null;
      this.wind = null;
      this.windGain = null;
      this.enabled = true;
    }

    start() {
      if (!this.enabled || this.context) {
        if (this.context && this.context.state === "suspended") this.context.resume();
        return;
      }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.2;
      this.master.connect(this.context.destination);
      this.startWind();
    }

    tone(frequency, duration, type, volume, endFrequency) {
      if (!this.enabled || !this.context || !this.master) return;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const time = this.context.currentTime;
      oscillator.type = type || "sine";
      oscillator.frequency.setValueAtTime(frequency, time);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), time + duration);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(time);
      oscillator.stop(time + duration);
    }

    startWind() {
      if (!this.context) return;
      const length = this.context.sampleRate * 2;
      const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * 0.2;
      this.wind = this.context.createBufferSource();
      this.wind.buffer = buffer;
      this.wind.loop = true;
      const filter = this.context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 155;
      this.windGain = this.context.createGain();
      this.windGain.gain.value = 0.035;
      this.wind.connect(filter);
      filter.connect(this.windGain);
      this.windGain.connect(this.master);
      this.wind.start();
    }

    pulse(muffled, frequency) {
      const high = frequency === "high";
      this.tone(muffled ? (high ? 310 : 145) : (high ? 430 : 220), 0.72, "sine", 0.24, muffled ? 70 : 42);
      this.tone(muffled ? (high ? 490 : 250) : (high ? 760 : 400), 0.34, "triangle", 0.08, 100);
    }

    toggle() { this.tone(620, 0.07, "square", 0.035, 390); }
    footstep() { this.tone(72 + Math.random() * 22, 0.08, "triangle", 0.035, 40); }
    switch() { this.tone(540, 0.18, "square", 0.07, 830); }
    impact() { this.tone(110, 0.28, "sawtooth", 0.1, 38); }

    setEnabled(enabled) {
      this.enabled = enabled;
      if (this.windGain && this.context) {
        this.windGain.gain.setTargetAtTime(enabled ? 0.035 : 0, this.context.currentTime, 0.08);
      }
    }
  }

  class Player {
    constructor(position) {
      this.x = position.x;
      this.y = position.y;
      this.radius = 11;
      this.speed = 205;
      this.battery = 100;
      this.health = 3;
      this.lantern = true;
      this.lastStep = 0;
      this.invulnerable = 0;
    }

    move(input, dt, game) {
      const x = Number(input.has("ArrowRight") || input.has("d")) - Number(input.has("ArrowLeft") || input.has("a"));
      const y = Number(input.has("ArrowDown") || input.has("s")) - Number(input.has("ArrowUp") || input.has("w"));
      const magnitude = Math.hypot(x, y);
      if (!magnitude) return false;
      const dampened = game.level.damp.some(zone => distance(this, zone) < zone.r);
      const speed = this.speed * (dampened ? 0.74 : 1);
      const dx = x / magnitude * speed * dt;
      const dy = y / magnitude * speed * dt;
      let moved = false;
      if (game.canStand(this.x + dx, this.y)) { this.x += dx; moved = true; }
      if (game.canStand(this.x, this.y + dy)) { this.y += dy; moved = true; }
      if (moved) {
        this.lastStep += dt;
        if (this.lastStep > 0.32) {
          game.audio.footstep();
          game.particles.burst(this.x, this.y + 5, 3, "#c8a56e", now(), 12);
          this.lastStep = 0;
        }
      }
      return moved;
    }
  }

  class PulseSystem {
    constructor() {
      this.waves = [];
      this.reveals = new Map();
      this.cooldown = 0;
      this.used = 0;
    }

    emit(player, level, audio, time, frequency) {
      if (this.cooldown > 0 || this.used >= level.pulseCap) return false;
      const wet = level.water.some(zone => distance(player, zone) < zone.r);
      const muffled = level.damp.some(zone => distance(player, zone) < zone.r);
      const range = (muffled ? 265 : 510) * (wet ? 1.55 : 1);
      const wave = { x: player.x, y: player.y, radius: 0, range, speed: wet ? 800 : 540, created: time, muffled, frequency };
      this.cooldown = 1.1;
      this.used++;
      audio.pulse(muffled);
      if (level.palette === "violet") {
        wave.pillars = [{ x: 580, y: 360 }, { x: 740, y: 160 }, { x: 900, y: 570 }];
        wave.reflections = 2;
      }
      this.waves.push(wave);
      for (const enemy of level.enemies) {
        if (distance(enemy, player) < range + 80) {
          enemy.awake = true;
          if (enemy.type === "swarm" && frequency === "high") {
            const dx = enemy.x - player.x;
            const dy = enemy.y - player.y;
            const length = Math.hypot(dx, dy) || 1;
            enemy.target = { x: enemy.x + dx / length * 135, y: enemy.y + dy / length * 135 };
          } else {
            enemy.target = { x: player.x, y: player.y };
          }
          enemy.alertUntil = time + 1.2;
        }
      }
      return true;
    }

    update(dt, level, time) {
      this.cooldown = Math.max(0, this.cooldown - dt);
      const reflected = [];
      this.waves = this.waves.filter(wave => {
        wave.radius += wave.speed * dt;
        if (wave.pillars && wave.reflections > 0) {
          const pillar = wave.pillars.find(point => {
            const travel = distance(point, wave);
            return travel > 45 && wave.radius >= travel && wave.radius - wave.speed * dt < travel;
          });
          if (pillar) {
            wave.reflections--;
            const remainingPillars = wave.pillars.filter(point => point !== pillar);
            reflected.push({
              x: pillar.x, y: pillar.y, radius: 0, range: 280, speed: wave.speed * .72,
              created: time, muffled: wave.muffled, pillars: remainingPillars, reflections: wave.reflections
            });
          }
        }
        for (let pathIndex = 0; pathIndex < level.paths.length; pathIndex++) {
          const path = level.paths[pathIndex];
          for (let i = 0; i < path.length - 1; i++) {
            const key = `${pathIndex}:${i}`;
            if (Math.abs(pointSegmentDistance({ x: wave.x, y: wave.y }, path[i], path[i + 1]) - wave.radius) < wave.speed * dt + 11) {
              this.reveals.set(key, time + 3.2);
            }
          }
        }
        for (const hazard of [...level.spikes, ...level.pits]) {
          if (Math.abs(distance(wave, hazard) - wave.radius) < wave.speed * dt + 10) hazard.revealUntil = time + 3.2;
        }
        for (const cell of level.cells) {
          if (Math.abs(distance(wave, cell) - wave.radius) < wave.speed * dt + 10) cell.visible = true;
        }
        return wave.radius < wave.range;
      });
      this.waves.push(...reflected);
      for (const [key, expires] of this.reveals) if (expires <= time) this.reveals.delete(key);
    }

    get ready() { return this.cooldown <= 0; }
  }

  class LevelManager {
    constructor() { this.index = 0; }
    get current() { return LEVELS[this.index]; }
    get name() { return `LEVEL ${this.index + 1}`; }
    load(index) {
      this.index = Math.floor(clamp(Number(index) || 0, 0, LEVELS.length - 1));
      return this.current;
    }
    get final() { return this.index === LEVELS.length - 1; }
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = true;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.noise = Array.from({ length: 42 }, (_, i) => ({
        x: (i * 197 + 31) % 1800, y: (i * 127 + 83) % 1100, r: 1 + (i % 3)
      }));
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      this.canvas.width = Math.round(WIDTH * this.dpr);
      this.canvas.height = Math.round(HEIGHT * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    render(game, time) {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = "#090d0d";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      if (!game.level || !game.player) {
        this.drawTitleAtmosphere(ctx, time);
        return;
      }
      const camera = {
        x: clamp(game.player.x - WIDTH / 2, 0, Math.max(0, game.worldBounds.width - WIDTH)),
        y: clamp(game.player.y - HEIGHT / 2, 0, Math.max(0, game.worldBounds.height - HEIGHT))
      };
      if (game.shake > 0) {
        ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
      }
      this.drawWorld(ctx, game, camera, time);
      this.drawDarkness(ctx, game, camera, time);
      this.drawLightAndPlayer(ctx, game, camera, time);
      this.drawHud(ctx, game, time);
      if (game.flash > 0) {
        ctx.fillStyle = `rgba(255,230,200,${game.flash * 0.27})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }
      if (game.messageUntil > time) {
        ctx.textAlign = "center";
        ctx.font = "500 12px 'DM Mono', monospace";
        ctx.fillStyle = "#f4d28e";
        ctx.fillText(game.message, WIDTH / 2, HEIGHT - 25);
      }
    }

    drawTitleAtmosphere(ctx, time) {
      const cx = WIDTH * .5;
      const cy = HEIGHT * .58;
      ctx.strokeStyle = "rgba(110,211,209,.15)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const radius = ((time * 58 + i * 120) % 530);
        ctx.globalAlpha = clamp(1 - radius / 550, 0, .45);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (const dot of this.noise) {
        ctx.fillStyle = `rgba(187,188,153,${.04 + (dot.r % 2) * .025})`;
        ctx.fillRect(dot.x % WIDTH, dot.y % HEIGHT, dot.r, dot.r);
      }
    }

    drawWorld(ctx, game, camera, time) {
      const level = game.level;
      const color = PALETTES[level.palette];
      ctx.save();
      ctx.translate(-camera.x, -camera.y);
      const bg = ctx.createLinearGradient(0, 0, 1500, 800);
      bg.addColorStop(0, "#111514");
      bg.addColorStop(1, color.floor);
      ctx.fillStyle = bg;
      ctx.fillRect(camera.x, camera.y, WIDTH, HEIGHT);
      for (const dot of this.noise) {
        ctx.fillStyle = `rgba(210,205,172,${.07 + (dot.r % 2) * .04})`;
        ctx.fillRect((dot.x * 2.1) % game.worldBounds.width, (dot.y * 1.9) % game.worldBounds.height, dot.r, dot.r);
      }
      for (const zone of level.water) {
        ctx.fillStyle = "rgba(55,151,164,.17)";
        ctx.beginPath();
        ctx.ellipse(zone.x, zone.y, zone.r * 1.8, zone.r * .46, .2, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(135,214,208,.18)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(zone.x, zone.y, zone.r * 1.95, zone.r * .52, .2, 0, TAU);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          ctx.strokeStyle = `rgba(105,220,221,${.1 + .08 * Math.sin(time * 2 + i)})`;
          ctx.beginPath();
          ctx.ellipse(zone.x, zone.y, zone.r * (.55 + i * .17), zone.r * (.16 + i * .055), .2, 0, TAU);
          ctx.stroke();
        }
      }
      for (const zone of level.damp) {
        ctx.fillStyle = "rgba(45,99,63,.15)";
        ctx.beginPath();
        ctx.arc(zone.x, zone.y, zone.r, 0, TAU);
        ctx.fill();
      }
      for (const path of level.paths) {
        ctx.beginPath();
        path.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(4,7,7,.9)";
        ctx.lineWidth = level.width + 22;
        ctx.stroke();
        ctx.strokeStyle = color.wall;
        ctx.lineWidth = level.width;
        ctx.stroke();
        ctx.strokeStyle = color.floor;
        ctx.lineWidth = level.width - 18;
        ctx.stroke();
        ctx.setLineDash([3, 14]);
        ctx.strokeStyle = "rgba(224,207,162,.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 0; i < path.length - 1; i++) {
          const a = path[i];
          const b = path[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const px = dy / len * level.width * .48;
          const py = -dx / len * level.width * .48;
          ctx.strokeStyle = "rgba(205,190,154,.16)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(a.x + px, a.y + py);
          ctx.lineTo(b.x + px, b.y + py);
          ctx.moveTo(a.x - px, a.y - py);
          ctx.lineTo(b.x - px, b.y - py);
          ctx.stroke();
        }
      }
      this.drawExit(ctx, level, color, time);
      this.drawConduits(ctx, game, color);
      this.drawSwitches(ctx, game, color, time);
      this.drawHazards(ctx, level, time);
      this.drawEnemies(ctx, game, time);
      this.drawCells(ctx, level, time);
      this.drawCollapseZones(ctx, game, time);
      this.drawPillars(ctx, level, color, time);
      this.drawPulseAndWallReveals(ctx, game, camera, color, time);
      game.particles.draw(ctx, camera);
      ctx.restore();
    }

    drawExit(ctx, level, color, time) {
      const door = level.exit;
      const unlocked = gameDoorOpen(level);
      ctx.save();
      ctx.translate(door.x, door.y);
      ctx.fillStyle = unlocked ? "rgba(101,235,203,.2)" : "rgba(180,79,59,.16)";
      ctx.strokeStyle = unlocked ? "#70e5c4" : "#b86850";
      ctx.lineWidth = 3;
      ctx.shadowBlur = 16;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.fillRect(-18, -39, 36, 78);
      ctx.strokeRect(-18, -39, 36, 78);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = color.accent;
      ctx.lineWidth = 1;
      for (let i = -10; i <= 10; i += 5) {
        ctx.beginPath();
        ctx.moveTo(i, -33);
        ctx.lineTo(i, 33);
        ctx.stroke();
      }
      ctx.fillStyle = "#e9e4d7";
      ctx.beginPath();
      ctx.arc(door.x < 800 ? 10 : -10, 0, 2, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    drawSwitches(ctx, game, color, time) {
      for (const item of game.level.switches) {
        const lit = item.active || game.pulses.reveals.has(`switch:${item.x}`);
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.fillStyle = item.active ? "#77e4ba" : lit ? color.accent : "#242a27";
        ctx.strokeStyle = item.active ? "#aaffd5" : lit ? color.glow : "#59605a";
        ctx.lineWidth = 2;
        ctx.shadowBlur = item.active ? 18 : lit ? 9 : 0;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.beginPath();
        ctx.roundRect(-13, -13, 26, 26, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#111";
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }
    }

    drawConduits(ctx, game, color) {
      for (const item of game.level.switches) {
        if (!item.active && !game.pulses.reveals.has(`switch:${item.x}`)) continue;
        ctx.save();
        ctx.strokeStyle = item.active ? "rgba(102,229,187,.68)" : "rgba(101,228,237,.6)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.setLineDash([6, 8]);
        ctx.shadowColor = item.active ? "#70e5c4" : "#64e8f3";
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.moveTo(item.x, item.y);
        ctx.lineTo(game.level.exit.x, game.level.exit.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawHazards(ctx, level, time) {
      for (const hazard of [...level.spikes, ...level.pits]) {
        const pit = level.pits.includes(hazard);
        const visible = hazard.revealUntil > time;
        if (!visible) continue;
        ctx.save();
        ctx.translate(hazard.x, hazard.y);
        ctx.strokeStyle = pit ? "rgba(101,218,220,.9)" : "rgba(245,135,102,.94)";
        ctx.fillStyle = pit ? "rgba(10,25,26,.8)" : "rgba(122,59,43,.55)";
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = ctx.strokeStyle;
        if (pit) {
          ctx.beginPath();
          ctx.ellipse(0, 0, hazard.r, hazard.r * .65, .12, 0, TAU);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.ellipse(0, 0, hazard.r * .7, hazard.r * .42, .12, 0, TAU);
          ctx.stroke();
        } else {
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const angle = -Math.PI / 2 + i / 7 * Math.PI;
            const radius = i % 2 ? hazard.r * .55 : hazard.r;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.lineTo(hazard.r, 7);
          ctx.lineTo(-hazard.r, 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    drawEnemies(ctx, game, time) {
      for (const enemy of game.level.enemies) {
        if (!enemy.awake && enemy.type === "lurker" && !game.isLit(enemy)) continue;
        const color = enemy.type === "apex" ? "#ff6559" : enemy.type === "swarm" ? "#b1f0bc" : "#c5a6ff";
        ctx.save();
        ctx.translate(enemy.x, enemy.y);
        if (enemy.type === "stalker") {
          const heading = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
          ctx.fillStyle = "rgba(197,166,255,.07)";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, 82, heading - .42, heading + .42);
          ctx.closePath();
          ctx.fill();
        }
        ctx.rotate(Math.sin(time * 2 + enemy.x) * .1);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = enemy.alertUntil > time ? 22 : enemy.awake ? 14 : 5;
        const count = enemy.type === "swarm" ? 3 : 1;
        for (let i = 0; i < count; i++) {
          const offset = count === 1 ? 0 : (i - 1) * 9;
          ctx.beginPath();
          ctx.ellipse(offset, Math.sin(time * 4 + i) * 2, enemy.type === "apex" ? 11 : 7, enemy.type === "apex" ? 8 : 5, 0, 0, TAU);
          ctx.fill();
          ctx.fillStyle = "#0b1110";
          ctx.fillRect(offset + 1, -2, 2, 2);
          ctx.fillStyle = color;
        }
        ctx.restore();
      }
    }

    drawCells(ctx, level, time) {
      for (const cell of level.cells) {
        if (cell.collected || !cell.visible) continue;
        ctx.save();
        ctx.translate(cell.x, cell.y);
        ctx.rotate(time * .65);
        ctx.strokeStyle = "#f6d582";
        ctx.fillStyle = "rgba(246,213,130,.18)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#e8c26e";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.rect(-9, -9, 18, 18);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    drawCollapseZones(ctx, game, time) {
      for (const zone of game.level.collapses) {
        if (!zone.triggered) continue;
        ctx.strokeStyle = `rgba(255,172,108,${.25 + .3 * Math.sin(time * 10)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(zone.x, zone.y, zone.r * (.6 + .4 * Math.sin(time * 5)), 0, TAU);
        ctx.stroke();
        if (zone.dropped) {
          ctx.fillStyle = "rgba(195,153,107,.8)";
          for (let i = 0; i < 9; i++) {
            ctx.beginPath();
            ctx.arc(zone.x + Math.sin(i * 2.3) * zone.r * .55, zone.y + Math.cos(i * 4.1) * zone.r * .45, 4 + i % 4, 0, TAU);
            ctx.fill();
          }
        }
      }
    }

    drawPillars(ctx, level, color, time) {
      if (level.palette !== "violet") return;
      for (const p of [{ x: 580, y: 360 }, { x: 740, y: 160 }, { x: 900, y: 570 }]) {
        ctx.fillStyle = "rgba(137,123,164,.55)";
        ctx.strokeStyle = color.glow;
        ctx.lineWidth = 2;
        ctx.shadowColor = color.glow;
        ctx.shadowBlur = 8 + Math.sin(time * 2) * 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 26, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(229,219,255,.4)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 37, 0, TAU);
        ctx.stroke();
      }
    }

    drawPulseAndWallReveals(ctx, game, camera, color, time) {
      for (const wave of game.pulses.waves) {
        const alpha = clamp(1 - wave.radius / wave.range, 0, 1);
        const tint = wave.frequency === "high" ? "151,239,181" : "97,231,236";
        ctx.strokeStyle = `rgba(${tint},${alpha * .75})`;
        ctx.lineWidth = 2;
        ctx.shadowColor = "#68e5ee";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, TAU);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "lighter";
      for (const [key, expires] of game.pulses.reveals) {
        const [pathIndex, pointIndex] = key.split(":").map(Number);
        const path = game.level.paths[pathIndex];
        if (!path || !path[pointIndex + 1]) continue;
        const alpha = clamp((expires - time) / 3.2, 0, 1) * .85;
        ctx.strokeStyle = `rgba(92,232,238,${alpha})`;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = "#64e8f3";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(path[pointIndex].x, path[pointIndex].y);
        ctx.lineTo(path[pointIndex + 1].x, path[pointIndex + 1].y);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
      for (const item of game.level.switches) {
        const revealed = game.pulses.reveals.has(`switch:${item.x}`);
        if (revealed && !item.active) {
          ctx.fillStyle = `rgba(97,231,236,${.55 + .2 * Math.sin(time * 5)})`;
          ctx.font = "10px 'DM Mono', monospace";
          ctx.fillText(item.label, item.x + 19, item.y - 15);
        }
      }
    }

    drawDarkness(ctx, game, camera, time) {
      const player = game.player;
      const x = player.x - camera.x;
      const y = player.y - camera.y;
      const inMoisture = game.level.damp.some(zone => distance(player, zone) < zone.r);
      let radius = player.lantern && player.battery > 0 ? 190 : 48;
      if (inMoisture || player.battery < 15) radius *= .76 + .16 * Math.sin(time * 17);
      const gradient = ctx.createRadialGradient(x, y, 4, x, y, radius);
      gradient.addColorStop(0, "rgba(2,4,4,0)");
      gradient.addColorStop(.4, "rgba(2,4,4,.34)");
      gradient.addColorStop(.72, "rgba(2,4,4,.78)");
      gradient.addColorStop(1, "rgba(2,4,4,.97)");
      ctx.fillStyle = "rgba(2,4,4,.97)";
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * .85);
      glow.addColorStop(0, "rgba(242,190,112,.25)");
      glow.addColorStop(.42, "rgba(226,167,94,.12)");
      glow.addColorStop(1, "rgba(226,167,94,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      for (const hazard of [...game.level.spikes, ...game.level.pits]) {
        if (distance(player, hazard) < radius * .88) hazard.revealUntil = Math.max(hazard.revealUntil || 0, time + .1);
      }
      for (const item of game.level.switches) {
        if (distance(player, item) < radius * .86) game.pulses.reveals.set(`switch:${item.x}`, time + .15);
      }
      for (const cell of game.level.cells) {
        if (distance(player, cell) < radius * .86) cell.visible = true;
      }
    }

    drawLightAndPlayer(ctx, game, camera, time) {
      const x = game.player.x - camera.x;
      const y = game.player.y - camera.y;
      if (game.player.lantern && game.player.battery > 0) {
        ctx.fillStyle = "#f4d69a";
        ctx.shadowColor = "#f3c477";
        ctx.shadowBlur = 16;
      } else {
        ctx.fillStyle = "#b8c7c0";
        ctx.shadowColor = "#c1d9d4";
        ctx.shadowBlur = 8;
      }
      if (game.player.invulnerable > 0 && Math.floor(time * 12) % 2) ctx.globalAlpha = .3;
      ctx.beginPath();
      ctx.arc(x, y, game.player.radius, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, game.player.radius + 3 + Math.sin(time * 6) * 1.5, 0, TAU);
      ctx.stroke();
    }

    drawHud(ctx, game, time) {
      const level = game.level;
      const player = game.player;
      ctx.fillStyle = "rgba(6,10,10,.82)";
      ctx.fillRect(0, 0, WIDTH, 56);
      ctx.strokeStyle = "rgba(179,185,159,.16)";
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.lineTo(WIDTH, 56);
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = "#ede9da";
      ctx.font = "600 12px 'Space Grotesk', sans-serif";
      ctx.fillText(`0${game.levels.index + 1}  /  ${level.name.toUpperCase()}`, 18, 23);
      ctx.font = "10px 'DM Mono', monospace";
      ctx.fillStyle = "#84908a";
      ctx.fillText(game.objective, 18, 42);
      ctx.fillStyle = "#87918a";
      ctx.fillText("LANTERN", 430, 20);
      if (player.battery < 15) {
        ctx.fillStyle = time % 1 < .5 ? "#ff8c70" : "#b85e4f";
        ctx.fillText("LOW", 492, 20);
      }
      ctx.fillStyle = "#27302b";
      ctx.fillRect(430, 28, 120, 7);
      ctx.fillStyle = player.battery < 25 ? "#ee7e64" : "#e4bd76";
      ctx.fillRect(430, 28, 120 * player.battery / 100, 7);
      ctx.fillStyle = "#d8d8ca";
      ctx.fillText(`${Math.ceil(player.battery)}%`, 557, 35);
      const pulseReady = game.pulses.ready && game.pulses.used < level.pulseCap;
      ctx.fillStyle = pulseReady ? "#74d8d1" : "#75827c";
      ctx.fillText(`PING ${game.pulseTone.toUpperCase()} ${pulseReady ? "READY" : game.pulses.ready ? "EMPTY" : "CHARGING"}`, 616, 20);
      ctx.fillStyle = "#c7d0c8";
      ctx.fillText(game.level.pulseCap === Infinity ? "∞" : `${Math.max(0, level.pulseCap - game.pulses.used)} LEFT`, 616, 38);
      if (level.switches.length) {
        const active = level.switches.filter(item => item.active).length;
        ctx.textAlign = "right";
        ctx.fillStyle = "#e8d18c";
        ctx.fillText(`SWITCHES: ${active}/${level.switches.length}`, WIDTH - 18, 50);
        if (game.levels.index === 4) {
          ctx.fillStyle = "#cd9c83";
          ctx.fillText(`CORE STAGE ${Math.min(active + 1, level.switches.length)}/${level.switches.length}`, WIDTH - 18, 64);
        }
      }
      if (level.enemies.some(enemy => enemy.type === "lurker" && enemy.awake && distance(enemy, player) < 190)) {
        ctx.textAlign = "right";
        ctx.fillStyle = time % .6 < .3 ? "#ff8c70" : "#c15f4f";
        ctx.fillText("LURKER NEAR", WIDTH - 18, 67);
      }
      if (level.switchDeadline && level.switchDeadline > time) {
        const left = level.switchDeadline - time;
        const x = 18, y = 69, width = 145;
        ctx.fillStyle = "rgba(5,9,10,.7)";
        ctx.fillRect(x, y, width, 16);
        ctx.fillStyle = left < 5 ? "#f17b68" : "#e4bd76";
        ctx.fillRect(x, y, width * left / level.switchWindow, 3);
        ctx.textAlign = "left";
        ctx.fillStyle = "#e3d8bd";
        ctx.fillText(`GATE WINDOW  ${left.toFixed(1)}s`, x + 7, y + 12);
      }
      if (level.exitOpenUntil > time) {
        const left = level.exitOpenUntil - time;
        const width = 145;
        ctx.fillStyle = "rgba(5,9,10,.7)";
        ctx.fillRect(18, 88, width, 16);
        ctx.fillStyle = left < 3 ? "#f17b68" : "#71dfbd";
        ctx.fillRect(18, 88, width * left / 8, 3);
        ctx.textAlign = "left";
        ctx.fillStyle = "#e3d8bd";
        ctx.fillText(`EXIT OPEN  ${left.toFixed(1)}s`, 25, 101);
      }
      if (game.levels.index === 3) {
        const wet = level.water.some(zone => distance(player, zone) < zone.r);
        ctx.textAlign = "left";
        ctx.fillStyle = wet ? "#75dce1" : "#7f8a84";
        ctx.fillText(`MOISTURE  ${wet ? "HIGH · RIPPLE ACTIVE" : "LOW"}`, 18, 105);
      }
      if (game.levels.index === 4) {
        const alert = clamp(game.noise / 100, 0, 1);
        ctx.textAlign = "right";
        ctx.fillStyle = "#e0806b";
        ctx.fillText("ALERT", WIDTH - 18, 78);
        ctx.fillStyle = "#402522";
        ctx.fillRect(WIDTH - 120, 84, 100, 5);
        ctx.fillStyle = "#ee755e";
        ctx.fillRect(WIDTH - 120, 84, 100 * alert, 5);
        ctx.fillStyle = "#c98f82";
        ctx.fillText(alert > .7 ? "HUNTING" : alert > .3 ? "ALERT" : "QUIET", WIDTH - 18, 101);
      }
      ctx.textAlign = "left";
      ctx.fillStyle = "#f0e9ce";
      ctx.font = "10px 'DM Mono', monospace";
      ctx.fillText("♥".repeat(player.health), 18, 79);
      ctx.fillStyle = "#818c85";
      ctx.fillText("E  INTERACT", WIDTH - 108, HEIGHT - 18);
    }
  }

  function gameDoorOpen(level) {
    if (!level.switches.length) return true;
    if (level.switches.some(item => !item.active)) return false;
    if (level.switchWindow && level.switchDeadline && now() > level.switchDeadline) return false;
    if (level.exitOpenUntil && now() > level.exitOpenUntil) return false;
    return true;
  }

  class Game {
    constructor() {
      this.canvas = document.getElementById("game");
      this.screen = document.getElementById("screen");
      this.renderer = new Renderer(this.canvas);
      this.audio = new AudioEngine();
      this.levels = new LevelManager();
      this.pulses = new PulseSystem();
      this.particles = new ParticlePool();
      this.state = "MENU";
      this.level = null;
      this.player = null;
      this.inputs = new Set();
      this.pressed = new Set();
      this.lastTime = now();
      this.levelTime = 0;
      this.totalTime = 0;
      this.runPulses = 0;
      this.levelTimes = [];
      this.noise = 0;
      this.lastKnownSound = null;
      this.shake = 0;
      this.flash = 0;
      this.message = "";
      this.messageUntil = 0;
      this.objective = "";
      this.worldBounds = { width: 800, height: 600 };
      this.bindEvents();
      this.showMenu();
      requestAnimationFrame(timestamp => this.frame(timestamp));
    }

    bindEvents() {
      window.addEventListener("keydown", event => {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
        if (!this.inputs.has(event.key)) this.pressed.add(event.key);
        this.inputs.add(event.key);
        if (!event.repeat && event.key === " " && this.state === "PLAYING") this.emitPulse();
        if (!event.repeat && event.key.toLowerCase() === "f" && this.state === "PLAYING") this.toggleLantern();
        if (!event.repeat && event.key.toLowerCase() === "e" && this.state === "PLAYING") this.interact();
        if (!event.repeat && event.key.toLowerCase() === "q" && this.state === "PLAYING") {
          this.pulseTone = this.pulseTone === "low" ? "high" : "low";
          this.say(`High pings scatter swarms. Current tone: ${this.pulseTone}.`);
        }
        if (!event.repeat && this.state === "MENU" && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
          const direction = event.key === "ArrowRight" ? 1 : -1;
          this.selectedLevel = (this.selectedLevel + direction + LEVELS.length) % LEVELS.length;
          this.renderMenu();
        }
        if (event.key === "Escape" && this.state === "PLAYING") this.showPause();
        if (event.key === "Enter" && this.state === "MENU") this.startLevel(this.selectedLevel || 0);
      });
      window.addEventListener("keyup", event => this.inputs.delete(event.key));
      window.addEventListener("blur", () => this.inputs.clear());
      this.canvas.addEventListener("pointerdown", event => {
        if (this.state !== "PLAYING") return;
        this.audio.start();
        this.emitPulse();
      });
      this.screen.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;
        const action = button.dataset.action;
        if (action === "start") this.startLevel(this.selectedLevel || 0);
        if (action === "select") {
          this.selectedLevel = Number(button.dataset.level);
          this.renderMenu();
        }
        if (action === "resume") this.state = "PLAYING";
        if (action === "menu") this.showMenu();
        if (action === "next") this.startLevel(Math.min(this.levels.index + 1, LEVELS.length - 1));
        if (action === "retry") this.startLevel(this.levels.index);
        if (action === "sound") {
          this.audio.setEnabled(!this.audio.enabled);
          if (this.audio.enabled) this.audio.start();
          button.textContent = `SOUND ${this.audio.enabled ? "ON" : "OFF"}`;
        }
      });
    }

    frame(timestamp) {
      const time = timestamp / 1000;
      const dt = clamp(time - this.lastTime, 0, 1 / 30);
      this.lastTime = time;
      if (this.state === "PLAYING") this.update(dt, time);
      this.renderer.render(this, time);
      this.pressed.clear();
      requestAnimationFrame(next => this.frame(next));
    }

    startLevel(index) {
      this.audio.start();
      if (this.state === "MENU" || this.state === "GAME_OVER") {
        this.totalTime = 0;
        this.runPulses = 0;
        this.levelTimes = [];
      }
      this.level = this.levels.load(index);
      this.level.spikes.forEach(item => { item.hitAt = 0; item.revealUntil = 0; });
      this.level.pits.forEach(item => { item.hitAt = 0; item.revealUntil = 0; });
      this.level.switches.forEach(item => { item.active = false; });
      this.level.cells.forEach(item => { item.collected = false; item.visible = false; });
      this.level.enemies.forEach(item => {
        if (!item.spawn) item.spawn = { x: item.x, y: item.y };
        item.x = item.spawn.x;
        item.y = item.spawn.y;
        item.home = { x: item.spawn.x, y: item.spawn.y };
        item.awake = item.type === "stalker";
        item.target = null;
        item.phase = Math.random() * TAU;
        item.radius = item.type === "apex" ? 15 : item.type === "swarm" ? 10 : 12;
      });
      this.level.collapses.forEach(item => { item.triggered = false; item.dropped = false; item.due = 0; });
      this.level.switchDeadline = 0;
      this.level.exitOpenUntil = 0;
      this.lastEmber = 0;
      this.player = new Player(this.level.start);
      this.pulses = new PulseSystem();
      this.particles = new ParticlePool();
      this.pulseTone = "low";
      const points = this.level.paths.flat();
      this.worldBounds = {
        width: Math.max(WIDTH, ...points.map(point => point.x)) + 70,
        height: Math.max(HEIGHT, ...points.map(point => point.y)) + 70
      };
      this.levelTime = 0;
      this.noise = 0;
      this.lastKnownSound = null;
      this.shake = 0;
      this.flash = 0;
      this.objective = this.level.switches.length ? "Find the relays. E near a switch to engage." : "Follow the drift. Reach the exit bulkhead.";
      this.state = "PLAYING";
      this.screen.classList.add("is-hidden");
    }

    update(dt, time) {
      this.levelTime += dt;
      this.totalTime += dt;
      this.player.invulnerable = Math.max(0, this.player.invulnerable - dt);
      this.shake = Math.max(0, this.shake - dt * 18);
      this.flash = Math.max(0, this.flash - dt * 3);
      if (this.player.lantern && this.player.battery > 0) {
        const dampened = this.level.damp.some(zone => distance(this.player, zone) < zone.r);
        this.player.battery = Math.max(0, this.player.battery - dt * (dampened ? 3.1 : 2.15));
        if (!this.player.battery) this.player.lantern = false;
      }
      this.player.move(this.inputs, dt, this);
      this.pulses.update(dt, this.level, time);
      this.particles.update(dt);
      if (this.player.lantern && this.player.battery > 0 && time - (this.lastEmber || 0) > .16) {
        this.particles.burst(this.player.x, this.player.y - 7, 1, "#e9c47d", time, 9);
        this.lastEmber = time;
      }
      this.updateEnemies(dt, time);
      this.updateInteractions(time);
      this.updateHazards(time);
      this.updateCollapses(time);
      if (this.level.switchDeadline && time > this.level.switchDeadline &&
          this.level.switches.some(item => !item.active)) {
        this.level.switches.forEach(item => { item.active = false; });
        this.level.switchDeadline = 0;
        this.flash = .2;
        this.shake = 3;
        this.say("The pressure sequence reset. Relays went dark.");
      }
      if (this.level.exitOpenUntil && time > this.level.exitOpenUntil && distance(this.player, this.level.exit) > 50) {
        this.level.exitOpenUntil = 0;
        this.level.switches[this.level.switches.length - 1].active = false;
      }
      if (this.levels.index === 4) this.noise = Math.max(0, this.noise - dt * 3);
      if (distance(this.player, this.level.exit) < 33) {
        if (gameDoorOpen(this.level)) this.completeLevel();
        else if (time > this.messageUntil) this.say(this.levels.index === 4 && this.level.switches.every(item => item.active) ? "The exit window is closing!" : "Bulkhead locked — activate every switch.");
      }
      if (this.player.health <= 0) this.gameOver();
    }

    canStand(x, y) {
      if (x < 0 || y < 0 || x > this.worldBounds.width || y > this.worldBounds.height) return false;
      let inside = false;
      const clearance = this.level.width / 2 - this.player.radius;
      for (const path of this.level.paths) {
        for (let i = 0; i < path.length - 1; i++) {
          if (pointSegmentDistance({ x, y }, path[i], path[i + 1]) <= clearance) inside = true;
        }
      }
      if (!inside) return false;
      if (distance({ x, y }, this.level.exit) < 28 && !gameDoorOpen(this.level)) return false;
      return true;
    }

    emitPulse() {
      if (!this.level || this.state !== "PLAYING") return;
      const sleepingLurkers = this.level.enemies.some(enemy => enemy.type === "lurker" && !enemy.awake);
      const used = this.pulses.emit(this.player, this.level, this.audio, now(), this.pulseTone);
      if (!used) {
        if (this.pulses.used >= this.level.pulseCap) this.say("No pulses left. Move quietly.");
        return;
      }
      this.runPulses++;
      if (this.levels.index === 4) {
        this.noise = clamp(this.noise + 25, 0, 100);
        this.lastKnownSound = { x: this.player.x, y: this.player.y, at: now() };
        const apex = this.level.enemies.find(enemy => enemy.type === "apex");
        if (apex) {
          apex.awake = true;
          apex.target = { x: this.player.x, y: this.player.y };
        }
      }
      for (const item of this.level.switches) {
        if (distance(item, this.player) < 180) this.pulses.reveals.set(`switch:${item.x}`, now() + 3);
      }
      this.particles.burst(this.player.x, this.player.y, 18, "#75e9ef", now(), 72);
      if (sleepingLurkers && this.level.enemies.some(enemy => enemy.type === "lurker" && enemy.awake)) {
        this.shake = 5;
        this.flash = .45;
        this.say("Something stirs in the dark. Move!");
      }
      for (const zone of this.level.collapses) {
        if (distance(zone, this.player) < 155 && !zone.triggered) {
          zone.triggered = true;
          zone.due = now() + 3.4;
          this.say("A deep rumble answers your pulse. Move!");
        }
      }
      this.flash = .3;
    }

    toggleLantern() {
      if (!this.player) return;
      if (!this.player.lantern && this.player.battery <= 0) {
        this.say("Battery empty. Find a lantern cell.");
        return;
      }
      this.player.lantern = !this.player.lantern;
      this.audio.start();
      this.audio.toggle();
    }

    interact() {
      if (!this.player || !this.level) return;
      const item = this.level.switches.find(candidate => !candidate.active && distance(candidate, this.player) < 43);
      if (!item) {
        const cell = this.level.cells.find(candidate => !candidate.collected && distance(candidate, this.player) < 32);
        if (cell) this.collectCell(cell);
        return;
      }
      const time = now();
      if (this.level.switchWindow && this.level.switches.some(candidate => candidate.active) &&
          this.level.switchDeadline < time) {
        this.level.switches.forEach(candidate => { candidate.active = false; });
      }
      item.active = true;
      this.audio.switch();
      this.particles.burst(item.x, item.y, 14, "#f5d477", time, 58);
      this.flash = .22;
      const count = this.level.switches.filter(candidate => candidate.active).length;
      if (this.level.switchWindow && count < this.level.switches.length) {
        this.level.switchDeadline = time + this.level.switchWindow;
        this.say(`Pressure sequence ${count}/${this.level.switches.length} — move!`);
      } else if (this.levels.index === 4 && count === this.level.switches.length) {
        this.level.switchDeadline = 0;
        this.level.exitOpenUntil = time + 8;
        this.say("FINAL SEAL RELEASED — RUN FOR THE BULKHEAD!");
        for (const enemy of this.level.enemies) {
          enemy.awake = true;
          enemy.target = { x: this.level.exit.x, y: this.level.exit.y };
        }
        this.shake = 7;
      } else if (count === this.level.switches.length) {
        this.level.switchDeadline = 0;
        this.say("All relays aligned. The bulkhead is open.");
      } else {
        this.say(`${item.label} engaged. ${this.level.switches.length - count} remaining.`);
      }
    }

    updateInteractions(time) {
      const cell = this.level.cells.find(candidate => !candidate.collected && distance(candidate, this.player) < 27);
      if (cell) this.collectCell(cell);
      const switchItem = this.level.switches.find(candidate => !candidate.active && distance(candidate, this.player) < 48);
      if (switchItem && time > this.messageUntil) this.objective = `E — ENGAGE ${switchItem.label}`;
      else if (this.level.switches.length && this.level.switches.some(item => !item.active)) this.objective = `Find the relays. E near a switch to engage.`;
      else if (this.level.switches.length) this.objective = "Relays aligned. Reach the exit bulkhead.";
      else this.objective = "Follow the drift. Reach the exit bulkhead.";
    }

    collectCell(cell) {
      cell.collected = true;
      this.player.battery = Math.min(100, this.player.battery + cell.amount);
      this.audio.tone(760, .3, "sine", .08, 1080);
      this.particles.burst(cell.x, cell.y, 12, "#f6d582", now(), 46);
      this.say(`Lantern cell +${cell.amount}%`);
    }

    updateHazards(time) {
      for (const hazard of [...this.level.spikes, ...this.level.pits]) {
        if (distance(this.player, hazard) < hazard.r + this.player.radius * .45 && time - (hazard.hitAt || 0) > 1.5) {
          hazard.hitAt = time;
          this.damage(hazard);
        }
      }
    }

    updateEnemies(dt, time) {
      for (const enemy of this.level.enemies) {
        if (enemy.type === "stalker" && this.isLit(enemy)) {
          enemy.awake = true;
          enemy.target = { x: this.player.x, y: this.player.y };
        }
        if (!enemy.awake && enemy.type !== "stalker") continue;
        if (enemy.type === "stalker") {
          const phase = time * .65 + enemy.phase;
          const patrol = { x: enemy.home.x + Math.cos(phase) * 38, y: enemy.home.y + Math.sin(phase * 1.4) * 23 };
          if (!enemy.target || distance(enemy, this.player) > 300) enemy.target = patrol;
          if (distance(enemy, this.player) < 240) enemy.target = { x: this.player.x, y: this.player.y };
        }
        if (enemy.type === "swarm" && !enemy.target) enemy.target = { x: enemy.home.x, y: enemy.home.y };
        if (!enemy.target) continue;
        const speed = enemy.type === "apex" ? 95 + this.noise * .8 : enemy.type === "swarm" ? 70 : enemy.type === "lurker" ? 75 : 58;
        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        const d = Math.hypot(dx, dy) || 1;
        if (enemy.type !== "stalker" || distance(enemy, this.player) < 230) {
          const tx = enemy.target.x;
          const ty = enemy.target.y;
          const targetDistance = Math.hypot(tx - enemy.x, ty - enemy.y) || 1;
          if (enemy.type === "lurker" && targetDistance < 25) enemy.target = { x: this.player.x, y: this.player.y };
          if (targetDistance > 30) {
            const nx = enemy.x + (tx - enemy.x) / targetDistance * speed * dt;
            const ny = enemy.y + (ty - enemy.y) / targetDistance * speed * dt;
            if (this.canStand(nx, ny)) { enemy.x = nx; enemy.y = ny; }
          }
        } else {
          enemy.x += Math.cos(time + enemy.phase) * dt * 20;
        }
        if (d < enemy.radius + this.player.radius + 8) this.damage(enemy);
      }
    }

    isLit(entity) {
      return this.player.lantern && this.player.battery > 0 && distance(entity, this.player) < 120;
    }

    damage(source) {
      if (this.player.invulnerable > 0) return;
      this.player.health--;
      this.player.invulnerable = 1.5;
      this.shake = 9;
      this.flash = .75;
      this.audio.impact();
      this.particles.burst(this.player.x, this.player.y, 16, "#ff977d", now(), 72);
      this.say(source.type ? "Something is on your heels. Keep moving!" : "You hit something in the dark.");
      const origin = source.home || source;
      const dx = this.player.x - origin.x;
      const dy = this.player.y - origin.y;
      const length = Math.hypot(dx, dy) || 1;
      const pushed = { x: this.player.x + dx / length * 25, y: this.player.y + dy / length * 25 };
      if (this.canStand(pushed.x, pushed.y)) { this.player.x = pushed.x; this.player.y = pushed.y; }
    }

    updateCollapses(time) {
      for (const zone of this.level.collapses) {
        if (!zone.triggered || zone.dropped || time < zone.due) continue;
        zone.dropped = true;
        this.shake = 12;
        this.flash = .55;
        this.audio.impact();
        this.particles.burst(zone.x, zone.y, 30, "#b79b7c", time, 115);
        if (distance(zone, this.player) < zone.r) this.damage(zone);
        this.say("Rockfall! The chamber is coming down.");
      }
    }

    completeLevel() {
      this.levelTimes.push(this.levelTime);
      this.state = "LEVEL_COMPLETE";
      this.audio.tone(420, .3, "triangle", .08, 720);
      this.audio.tone(720, .55, "sine", .1, 1060);
      this.renderComplete();
    }

    gameOver() {
      this.state = "GAME_OVER";
      this.renderGameOver();
    }

    showPause() {
      this.state = "PAUSED";
      this.screen.classList.remove("is-hidden");
      this.screen.innerHTML = `<section class="panel"><p class="eyebrow">TAKE A BREATH</p><h2>Paused in the dark.</h2><p class="panel-copy">The tunnel will wait.</p><div class="button-row"><button class="action" data-action="resume">RESUME</button><button class="action secondary" data-action="menu">TITLE SCREEN</button></div></section>`;
    }

    showMenu() {
      this.state = "MENU";
      this.level = null;
      this.player = null;
      this.selectedLevel = this.selectedLevel || 0;
      this.renderMenu();
      this.screen.classList.remove("is-hidden");
    }

    renderMenu() {
      const selected = this.selectedLevel || 0;
      const cards = LEVELS.map((level, index) => `
        <button class="level-button ${index === selected ? "selected" : ""}" data-action="select" data-level="${index}" aria-pressed="${index === selected}">
          <span class="level-number">LEVEL 0${index + 1}</span><span class="level-short">${level.short}</span>
        </button>`).join("");
      this.screen.innerHTML = `
        <section class="panel">
          <p class="eyebrow">AN UNDERGROUND EXPLORATION GAME</p>
          <h1>DARK<br><span>TUNNEL</span></h1>
          <p class="panel-copy">Five forgotten places. One failing lantern. Make your own map with sound — and listen for what answers.</p>
          <div class="level-grid">${cards}</div>
          <div class="button-row"><button class="action" data-action="start">ENTER THE DARK <span aria-hidden="true">→</span></button><button class="action secondary" data-action="sound">SOUND ${this.audio.enabled ? "ON" : "OFF"}</button></div>
          <p class="eyebrow" style="margin:22px 0 0;color:#7e8981">WASD MOVE · F LANTERN · SPACE PULSE · Q PING TONE · E INTERACT</p>
        </section>`;
    }

    renderComplete() {
      const final = this.levels.final;
      const nextName = final ? "VICTORY" : LEVELS[this.levels.index + 1].name;
      const batteryEfficiency = Math.round(this.player.battery);
      const timeTaken = final ? this.totalTime : this.levelTime;
      const pulsesUsed = final ? this.runPulses : this.pulses.used;
      this.screen.innerHTML = `
        <section class="panel">
          <p class="eyebrow">${final ? "THE DARKNESS HAS A WAY OUT" : "BULKHEAD BREACHED"}</p>
          <h2>${final ? "You found daylight." : "A breath of air."}</h2>
          <p class="panel-copy">${final ? "The deep is quiet again. You made it through all five levels." : `The next passage leads to ${nextName}.`}</p>
          <div class="summary">
            <div class="summary-card"><span class="stat-label">${final ? "RUN TIME" : "TIME"}</span><span class="stat-value">${timeTaken.toFixed(1)}s</span></div>
            <div class="summary-card"><span class="stat-label">${final ? "RUN PULSES" : "PULSES"}</span><span class="stat-value">${pulsesUsed}</span></div>
            <div class="summary-card"><span class="stat-label">BATTERY LEFT</span><span class="stat-value">${batteryEfficiency}%</span></div>
          </div>
          <div class="button-row"><button class="action" data-action="${final ? "menu" : "next"}">${final ? "BACK TO TITLE" : "DESCEND DEEPER"} →</button><button class="action secondary" data-action="menu">TITLE SCREEN</button></div>
        </section>`;
      this.screen.classList.remove("is-hidden");
    }

    renderGameOver() {
      this.screen.innerHTML = `
        <section class="panel">
          <p class="eyebrow">THE TUNNEL WINS THIS ROUND</p>
          <h2>Lost in the dark.</h2>
          <p class="panel-copy">The lantern remembers the way in. Take another run, and spend your pulses carefully.</p>
          <div class="summary">
            <div class="summary-card"><span class="stat-label">TIME</span><span class="stat-value">${this.levelTime.toFixed(1)}s</span></div>
            <div class="summary-card"><span class="stat-label">PULSES</span><span class="stat-value">${this.pulses.used}</span></div>
            <div class="summary-card"><span class="stat-label">LEVEL</span><span class="stat-value">0${this.levels.index + 1}</span></div>
          </div>
          <div class="button-row"><button class="action" data-action="retry">TRY AGAIN</button><button class="action secondary" data-action="menu">TITLE SCREEN</button></div>
        </section>`;
      this.screen.classList.remove("is-hidden");
    }

    say(message) {
      this.message = message;
      this.messageUntil = now() + 2.1;
    }
  }

  window.addEventListener("DOMContentLoaded", () => { window.darkTunnel = new Game(); });
})();
