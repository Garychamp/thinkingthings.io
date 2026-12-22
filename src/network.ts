// Sweep a circular mesh along a trefoil. Store geometry once, then rotate its projection.
const canvas = document.querySelector("canvas")!;
const ctx = canvas.getContext("2d");
const button = document.querySelector<HTMLButtonElement>("#pause")!;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const save = (navigator as Navigator & { connection?: { saveData: boolean } })
  .connection?.saveData;
if (ctx && !save) {
  const tau = 2 * Math.PI,
    { sin, cos } = Math;
  function centre(t: number) {
    const r = 2 + 0.94 * cos(3 * t);
    return [r * cos(2 * t), r * sin(2 * t), 1.25 * sin(3 * t)];
  }
  let n = 0,
    m = 0,
    size = 0,
    points: number[][] = [],
    screen: number[][] = [];
  function init() {
    const width = canvas.clientWidth;
    size =
      canvas.width =
      canvas.height =
        Math.round(width * Math.min(devicePixelRatio, 1.65));
    n = width < 480 ? 120 : width < 600 ? 150 : 192;
    m = width < 480 ? 18 : width < 600 ? 22 : 28;
    points = [];
    screen = [];
    for (let i = 0; i < n; i++) {
      const t = (i * tau) / n,
        [x, y, z] = centre(t),
        next = centre(t + 0.001);
      const dx = next[0] - x,
        dy = next[1] - y,
        dz = next[2] - z;
      const a = Math.atan2(dy, dx),
        b = Math.atan2(dz, Math.hypot(dx, dy));
      for (let j = 0; j < m; j++) {
        const u = (j * tau) / m,
          r = 0.72 + 0.08 * sin(t * 6);
        points.push([
          x - r * (sin(a) * cos(u) + cos(a) * sin(b) * sin(u)),
          y + r * (cos(a) * cos(u) - sin(a) * sin(b) * sin(u)),
          z + r * cos(b) * sin(u),
        ]);
        screen.push([0, 0, 0]);
      }
    }
    draw();
  }
  let time = 0,
    tx = 0,
    ty = 0,
    rx = 0,
    ry = 0;
  function draw() {
    const dark = getComputedStyle(canvas).colorScheme === "dark";
    const a = 0.43 + time * 0.12 + rx,
      b = 0.42 + 0.17 * sin(time * 0.3) + ry;
    const scale = size * 0.126;
    const gradient = ctx!.createLinearGradient(
      size * 0.22,
      size * 0.15,
      size * 0.77,
      size * 0.82,
    );
    gradient.addColorStop(0, dark ? "#31f500" : "#0c6291");
    gradient.addColorStop(0.34, dark ? "#76ff61" : "#0c6291");
    gradient.addColorStop(0.59, dark ? "#7670ff" : "#6742cc");
    gradient.addColorStop(0.85, dark ? "#cf38ff" : "#be00ee");
    ctx!.clearRect(0, 0, size, size);
    ctx!.strokeStyle = ctx!.fillStyle = gradient;
    ctx!.lineWidth = Math.max(0.65, size * 0.00092);
    for (let k = 0; k < points.length; k++) {
      const [x, y, z] = points[k],
        p = screen[k],
        v = x * sin(a) + y * cos(a);
      p[0] = size / 2 + scale * (x * cos(a) - y * sin(a));
      p[1] = size / 2 + scale * (v * cos(b) - z * sin(b));
      p[2] = (v * sin(b) + z * cos(b) + 4) / 8;
    }
    for (let k = 0; k < points.length; k++) {
      const [x, y, d] = screen[k],
        p = screen[(k + m) % points.length],
        q = screen[(k + 1) % m ? k + 1 : k + 1 - m];
      ctx!.globalAlpha = 0.1 + d * d * 0.7;
      ctx!.beginPath();
      ctx!.moveTo(p[0], p[1]);
      ctx!.lineTo(x, y);
      ctx!.lineTo(q[0], q[1]);
      ctx!.stroke();
      ctx!.globalAlpha = 0.25 + 0.75 * d;
      const r = size * (0.0007 + d * 0.0016) * (k % 37 === 0 ? 2 : 1);
      ctx!.beginPath();
      ctx!.arc(x, y, r, 0, tau);
      ctx!.fill();
    }
  }
  let visible = false,
    paused = false,
    frame = 0,
    last = 0,
    interval = 32,
    slowFrames = 0;
  function tick(now: number) {
    if (now - last >= interval) {
      // Reduce frame rate after sustained slow rendering on low-power devices.
      if (now - last > 48) slowFrames++;
      else slowFrames = 0;
      if (slowFrames > 8) interval = 64;
      time += Math.min(0.06, (now - last) / 1000);
      last = now;
      rx += (tx - rx) * 0.08;
      ry += (ty - ry) * 0.08;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    button.hidden = reduce.matches;
    if (visible && !paused && !document.hidden && !reduce.matches)
      frame = requestAnimationFrame(tick);
  }
  canvas.onpointermove = (e) => {
    tx = (e.offsetX / canvas.clientWidth - 0.5) * 1.3;
    ty = (e.offsetY / canvas.clientHeight - 0.5) * 1.3;
  };
  canvas.onpointerleave = () => {
    tx = ty = 0;
  };
  button.onclick = () => {
    paused = !paused;
    button.textContent = paused ? "▶" : "Ⅱ";
    button.setAttribute(
      "aria-label",
      paused ? "Resume animation" : "Pause animation",
    );
    update();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  new ResizeObserver(init).observe(canvas);
  document.addEventListener("visibilitychange", update);
  reduce.addEventListener("change", update);
  window.addEventListener("palette", draw);
  init();
  canvas.previousElementSibling?.remove();
}
