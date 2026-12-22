const board = document.querySelector<HTMLElement>("#network")!;
const chip = board.querySelector("svg")!;
const button = document.querySelector<HTMLButtonElement>("#pause")!;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const save = (navigator as Navigator & { connection?: { saveData: boolean } })
  .connection?.saveData;
if (!save) {
  const pulses = Array.from(chip.querySelectorAll(".pulse"), (path, i) => {
    const start = Number(path.getAttribute("stroke-dashoffset"));
    return path.animate(
      { strokeDashoffset: [start, start + (i % 3 === 0 ? 120 : -120)] },
      { duration: 1900 + (i % 7) * 340, iterations: Infinity },
    );
  });
  let visible = false,
    paused = false;
  function reset() {
    chip.style.transform = "";
  }
  function update() {
    button.hidden = reduce.matches;
    const active = visible && !paused && !document.hidden && !reduce.matches;
    if (!active) reset();
    for (const pulse of pulses) active ? pulse.play() : pulse.pause();
  }
  board.onpointermove = (e) => {
    if (paused || reduce.matches) return;
    const box = board.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    chip.style.transform =
      "perspective(900px) rotateX(" +
      -y * 24 +
      "deg) rotateY(" +
      x * 24 +
      "deg)";
  };
  board.onpointerleave = board.onpointercancel = reset;
  button.onclick = () => {
    paused = !paused;
    button.classList.toggle("paused", paused);
    button.setAttribute(
      "aria-label",
      paused ? "Resume animation" : "Pause animation",
    );
    update();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(board);
  document.addEventListener("visibilitychange", update);
  reduce.addEventListener("change", update);
  update();
}
