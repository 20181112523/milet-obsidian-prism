(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeOrbSim) return;

  const SKIN_IDS = ['classic', 'aurora', 'mint_sky', 'amber_gold'];
  const SKIN_STORAGE_KEY = 'ag.borealis.orbSkin.v1';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function quatMul(a, b) {
    const ax = a[0], ay = a[1], az = a[2], aw = a[3];
    const bx = b[0], by = b[1], bz = b[2], bw = b[3];
    return [
      aw * bx + ax * bw + ay * bz - az * by,
      aw * by - ax * bz + ay * bw + az * bx,
      aw * bz + ax * by - ay * bx + az * bw,
      aw * bw - ax * bx - ay * by - az * bz,
    ];
  }

  function quatAxisAngle(ax, ay, az, rad) {
    const len = Math.hypot(ax, ay, az);
    if (len < 1e-6) return [0, 0, 0, 1];
    const half = rad * 0.5;
    const s = Math.sin(half) / len;
    return [ax * s, ay * s, az * s, Math.cos(half)];
  }

  function quatNormalize(q) {
    const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    q[0] /= len;
    q[1] /= len;
    q[2] /= len;
    q[3] /= len;
    return q;
  }

  function quatSlerpIdentity(q, t) {
    const w = q[3] < 0 ? -q[3] : q[3];
    const sign = q[3] < 0 ? -1 : 1;
    const x = q[0] * sign;
    const y = q[1] * sign;
    const z = q[2] * sign;
    const out = [
      x * (1 - t),
      y * (1 - t),
      z * (1 - t),
      w * (1 - t) + t,
    ];
    return quatNormalize(out);
  }

  function readSavedSkin() {
    try {
      const saved = root.localStorage?.getItem?.(SKIN_STORAGE_KEY);
      if (saved && SKIN_IDS.includes(saved)) return saved;
    } catch {}
    return 'classic';
  }

  function createOrbSim() {
    const initialSkin = readSavedSkin();
    const initialIdx = Math.max(0, SKIN_IDS.indexOf(initialSkin));

    const sim = {
      time: 0,
      quat: [0, 0, 0, 1],
      angVel: [0, 0, 0],
      dragging: false,
      idleSec: 0,
      gazeX: 0,
      gazeY: 0,
      targetGazeX: 0,
      targetGazeY: 0,
      blink: 0,
      blinkTimer: 2.6,
      blinkPhase: -1,
      squash: 0,
      squashVel: 0,
      hitDir: [0, 0, 1],
      hitTime: -1,
      skinId: initialSkin,
      skinFromIdx: initialIdx,
      skinToIdx: initialIdx,
      skinProg: 1,
      whips: [],
    };

    function spawnWhip(angle, speed, strength) {
      if (sim.whips.length >= 6) sim.whips.shift();
      sim.whips.push({
        age: 0,
        dur: 0.72 + Math.random() * 0.26,
        angle,
        spin: (speed >= 0 ? 1 : -1) * (2.6 + Math.min(3.5, Math.abs(speed) * 0.35)),
        strength: clamp(strength, 0.35, 1.35),
      });
    }

    function setPointerLook(nx, ny) {
      sim.targetGazeX = clamp(nx, -1, 1);
      sim.targetGazeY = clamp(ny, -1, 1);
    }

    function beginDrag() {
      sim.dragging = true;
      sim.idleSec = 0;
    }

    function dragDelta(dx, dy, radiusPx) {
      const r = Math.max(48, radiusPx || 90);
      const ry = (dx / r) * 1.45;
      const rx = (dy / r) * 1.45;
      const qy = quatAxisAngle(0, 1, 0, ry);
      const qx = quatAxisAngle(1, 0, 0, rx);
      sim.quat = quatNormalize(quatMul(quatMul(qy, qx), sim.quat));
      sim.angVel[0] = clamp(rx * 28, -9, 9);
      sim.angVel[1] = clamp(ry * 28, -9, 9);
      sim.idleSec = 0;
      const speed = Math.hypot(dx, dy);
      if (speed > 9 && sim.whips.length < 3) {
        spawnWhip(Math.atan2(dy, dx), dx >= 0 ? speed : -speed, clamp(speed / 28, 0.45, 1.2));
      }
    }

    function endDrag() {
      sim.dragging = false;
    }

    function poke(nx, ny) {
      sim.idleSec = 0;
      sim.squashVel += 4.2;
      const len = Math.hypot(nx, ny, 0.85) || 1;
      sim.hitDir = [nx / len, ny / len, 0.85 / len];
      sim.hitTime = 0.001;
      sim.angVel[0] += clamp(-ny * 2.4, -3.5, 3.5);
      sim.angVel[1] += clamp(nx * 2.4, -3.5, 3.5);
      const baseAngle = Math.atan2(-ny, nx);
      spawnWhip(baseAngle, 4.2, 1.05);
      spawnWhip(baseAngle + 2.35, -3.4, 0.78);
    }

    function setSkin(id, opts) {
      const idx = SKIN_IDS.indexOf(id);
      if (idx < 0) return false;
      const persist = !opts || opts.persist !== false;
      if (persist) {
        try { root.localStorage?.setItem?.(SKIN_STORAGE_KEY, id); } catch {}
      }
      if (opts?.instant || idx === sim.skinToIdx) {
        sim.skinId = id;
        sim.skinFromIdx = idx;
        sim.skinToIdx = idx;
        sim.skinProg = 1;
        return true;
      }
      sim.skinFromIdx = sim.skinToIdx;
      sim.skinToIdx = idx;
      sim.skinId = id;
      sim.skinProg = 0;
      sim.squashVel += 2.2;
      spawnWhip(-0.6, 3.5, 0.92);
      return true;
    }

    function step(dt, reducedMotion) {
      const d = clamp(dt || 0.016, 0.001, 0.05);
      sim.time += reducedMotion ? d * 0.25 : d;

      if (sim.skinProg < 1) {
        sim.skinProg = reducedMotion ? 1 : clamp(sim.skinProg + d / 1.05, 0, 1);
        if (sim.skinProg >= 1) sim.skinFromIdx = sim.skinToIdx;
      }

      if (sim.hitTime >= 0) {
        sim.hitTime += d;
        if (sim.hitTime > 1.25) sim.hitTime = -1;
      }

      const kSquash = 110;
      const cSquash = 12.5;
      sim.squashVel += (-kSquash * sim.squash - cSquash * sim.squashVel) * d;
      sim.squash = clamp(sim.squash + sim.squashVel * d, -0.14, 0.14);

      if (!sim.dragging) {
        sim.idleSec += d;
        const speed = Math.hypot(sim.angVel[0], sim.angVel[1], sim.angVel[2]);
        if (speed > 0.005) {
          const dq = quatAxisAngle(sim.angVel[0], sim.angVel[1], sim.angVel[2], speed * d);
          sim.quat = quatNormalize(quatMul(dq, sim.quat));
          const damp = Math.exp(-3.4 * d);
          sim.angVel[0] *= damp;
          sim.angVel[1] *= damp;
          sim.angVel[2] *= damp;
        }
        if (sim.idleSec > 1.4) {
          const homeRate = 1 - Math.exp(-1.9 * d);
          sim.quat = quatSlerpIdentity(sim.quat, homeRate);
        }
      }

      const gazeRate = 1 - Math.exp(-7.5 * d);
      sim.gazeX += (sim.targetGazeX - sim.gazeX) * gazeRate;
      sim.gazeY += (sim.targetGazeY - sim.gazeY) * gazeRate;

      if (sim.blinkPhase >= 0) {
        sim.blinkPhase += d / 0.17;
        if (sim.blinkPhase >= 1) {
          sim.blinkPhase = -1;
          sim.blink = 0;
          sim.blinkTimer = 2.6 + Math.random() * 3.4;
        } else {
          sim.blink = Math.sin(sim.blinkPhase * Math.PI);
        }
      } else {
        sim.blinkTimer -= d;
        if (sim.blinkTimer <= 0) sim.blinkPhase = 0;
      }

      for (let i = sim.whips.length - 1; i >= 0; i -= 1) {
        sim.whips[i].age += d;
        if (sim.whips[i].age >= sim.whips[i].dur) sim.whips.splice(i, 1);
      }

      const breath = reducedMotion ? 0 : Math.sin(sim.time * 1.65) * 0.012;
      const sx = 1 + sim.squash * 0.65 + breath;
      const sy = 1 - sim.squash * 0.55 + breath;
      const sz = 1 + sim.squash * 0.25;

      return {
        time: sim.time,
        quat: sim.quat,
        scaleXYZ: [sx, sy, sz],
        gaze: [sim.gazeX, sim.gazeY],
        blink: sim.blink,
        hit: [sim.hitDir[0], sim.hitDir[1], sim.hitDir[2], sim.hitTime],
        skinFromIdx: sim.skinFromIdx,
        skinToIdx: sim.skinToIdx,
        skinProg: sim.skinProg,
        skinId: sim.skinId,
        whips: sim.whips,
      };
    }

    function drawWhips(ctx, w, h, whipRgb) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      if (!sim.whips.length) return;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.285;
      const cr = Math.round((whipRgb?.[0] ?? 0.95) * 255);
      const cg = Math.round((whipRgb?.[1] ?? 0.97) * 255);
      const cb = Math.round((whipRgb?.[2] ?? 1.0) * 255);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < sim.whips.length; i += 1) {
        const whip = sim.whips[i];
        const p = clamp(whip.age / whip.dur, 0, 1);
        const env = Math.sin(p * Math.PI) * (1 - p * 0.35);
        if (env <= 0.01) continue;
        const reach = baseR * (1.02 + 0.54 * Math.sin(p * Math.PI * 0.85) * whip.strength);
        const a0 = whip.angle + whip.spin * p * 0.72;
        const span = 1.15 + 0.75 * env;
        const steps = 16;

        ctx.beginPath();
        for (let s = 0; s <= steps; s += 1) {
          const u = s / steps;
          const ang = a0 + (u - 0.5) * span;
          const bulge = Math.sin(u * Math.PI);
          const rr = baseR * 0.96 + (reach - baseR * 0.96) * bulge + Math.sin(u * 9 + p * 8) * 3.5 * bulge;
          const x = cx + Math.cos(ang) * rr;
          const y = cy + Math.sin(ang) * rr;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(0.86 * env).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, baseR * 0.068 * env);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255,255,255,${(0.95 * env).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, baseR * 0.026 * env);
        ctx.stroke();
      }
      ctx.restore();
    }

    return {
      setPointerLook,
      beginDrag,
      dragDelta,
      endDrag,
      poke,
      setSkin,
      getSkinId: () => sim.skinId,
      step,
      drawWhips,
    };
  }

  mods.homeOrbSim = { createOrbSim, SKIN_IDS };
})(typeof window !== 'undefined' ? window : globalThis);
