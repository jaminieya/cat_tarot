interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  drift: number;
}

/** Twinkling, slowly rising stars drawn behind the page. */
export function startStarfield(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars: Star[] = [];
  let w = 0;
  let h = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round((w * h) / 4500) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.3 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.6,
      drift: reduceMotion ? 0 : 0.02 + Math.random() * 0.08,
    }));
  }

  function frame(time: number) {
    ctx!.clearRect(0, 0, w, h);
    ctx!.fillStyle = '#fff4d6';
    for (const s of stars) {
      s.y -= s.drift;
      if (s.y < -2) s.y = h + 2;
      ctx!.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.phase + (time / 1000) * s.speed));
      ctx!.beginPath();
      ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx!.fill();
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}
