/* Estimated requestAnimationFrame rate, not GPU hardware FPS. */
(() => {
  const badge = document.getElementById('sb-fps');
  const container = document.getElementById('mini-status-badge');
  if (!badge || !container) return;
  let frames = 0, start = 0, pending = 0;
  function tick(now) {
    pending = 0;
    if (document.hidden || container.classList.contains('hidden-badge')) {
      frames = 0; start = 0; return;
    }
    if (!start) start = now;
    frames++;
    const elapsed = now - start;
    if (elapsed >= 1000) {
      badge.textContent = 'FPS: ' + Math.round(frames * 1000 / elapsed);
      frames = 0; start = now;
    }
    pending = requestAnimationFrame(tick);
  }
  function resume() {
    if (!document.hidden && !container.classList.contains('hidden-badge') && !pending) {
      frames = 0; start = 0; pending = requestAnimationFrame(tick);
    }
  }
  document.addEventListener('visibilitychange', resume);
  new MutationObserver(resume).observe(container, {attributes:true, attributeFilter:['class']});
  resume();
})();
