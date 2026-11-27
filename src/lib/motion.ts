export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const TRANSITION_SHEET = {
  duration: 0.24,
  ease: EASE_OUT,
};

export const TRANSITION_MODAL = {
  duration: 0.2,
  ease: EASE_OUT,
};

export function projectMomentum(
  initialVelocityPxPerSec: number,
  decelerationRate = 0.998,
): number {
  return (
    ((initialVelocityPxPerSec / 1000) * decelerationRate) /
    (1 - decelerationRate)
  );
}

export function rubberband(
  overshoot: number,
  dimension: number,
  constant = 0.45,
): number {
  if (overshoot === 0 || dimension <= 0) return 0;
  return (
    (overshoot * dimension * constant) /
    (dimension + constant * Math.abs(overshoot))
  );
}

export interface PointerSample {
  x: number;
  y: number;
  t: number;
}

export class PointerVelocityTracker {
  private samples: PointerSample[] = [];

  reset(x: number, y: number, t = performance.now()): void {
    this.samples = [{ x, y, t }];
  }

  push(x: number, y: number, t = performance.now()): void {
    this.samples.push({ x, y, t });
    const cutoff = t - 110;
    while (this.samples.length > 2 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
  }

  getVelocity(): { vx: number; vy: number } {
    if (this.samples.length < 2) return { vx: 0, vy: 0 };
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt <= 0.002) return { vx: 0, vy: 0 };
    return {
      vx: (last.x - first.x) / dt,
      vy: (last.y - first.y) / dt,
    };
  }
}
