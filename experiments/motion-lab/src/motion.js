// Pure motion primitives. Units are seconds, cycles per second and logical pixels.
(() => {
  "use strict";
  const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const tau = Math.PI * 2;

  // Solve a damped oscillator for one fixed target. Retargeting preserves velocity.
  // For 0 < zeta <= 1 the closed form stays stable across display refresh rates.
  class Spring {
    constructor(x, hz = 3.4, zeta = 0.8, tolerance = 0.0005) {
      this.hz = hz;
      this.zeta = zeta;
      this.tolerance = tolerance;
      this.set(x);
    }
    set(x) {
      this.x = this.target = x;
      this.v = 0;
    }
    aim(x) { this.target = x; }
    finish() { this.set(this.target); }
    get active() { return this.x !== this.target || this.v !== 0; }
    step(dt) {
      if (!this.active || dt <= 0) return;
      const d = this.x - this.target;
      const w = tau * this.hz;
      const k = w * clamp(this.zeta, 0.01, 1);
      const u = Math.sqrt(Math.max(0, w * w - k * k));
      const e = Math.exp(-k * dt);
      const c = Math.cos(u * dt);
      const s = u > 1e-7 ? Math.sin(u * dt) / u : dt;
      this.x = this.target + e * (d * c + (this.v + k * d) * s);
      this.v = e * (this.v * c - (k * this.v + w * w * d) * s);
      if (Math.abs(this.x - this.target) < this.tolerance &&
          Math.abs(this.v) < w * this.tolerance) this.finish();
    }
  }

  function bank() {
    const all = [];
    return {
      spring(...args) {
        const component = new Spring(...args);
        all.push(component);
        return component;
      },
      advance(dt, reduced) {
        for (const component of all) {
          if (reduced) component.finish();
          else component.step(dt);
        }
        return all.some(component => component.active);
      }
    };
  }

  // Real time is bounded on a delayed frame. A resume never simulates time away.
  const elapsed = (last, now, speed) =>
    last === null ? 0 : clamp((now - last) / 1000, 0, 0.064) * speed;

  // A rational map on either side of a fixed focus. The ends never move.
  function lens(t, focus, strength) {
    const delta = t - focus;
    if (delta === 0) return focus;
    const length = delta < 0 ? focus : 1 - focus;
    return focus + delta * (1 + strength) / (1 + strength * Math.abs(delta) / length);
  }

  // Used for hit testing the already magnified ruler before the lens moves.
  function inverseLens(t, focus, strength) {
    const delta = t - focus;
    if (delta === 0) return focus;
    const length = delta < 0 ? focus : 1 - focus;
    return focus + delta / (1 + strength - strength * Math.abs(delta) / length);
  }

  function seeded(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function percentile(values, q) {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.ceil(sorted.length * q) - 1];
  }

  // A file:// entry needs no module server. Pure math and models also load in Node.
  globalThis.AriaMotion = { clamp, mix, smooth, tau, Spring, bank, elapsed, lens, inverseLens, seeded, percentile };
})();
