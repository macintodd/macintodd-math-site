// Coalesce continuous interactions without postponing every update until a drag ends.
// The caller supplies its existing guarded, complete-state capture (no schema changes).
window.createMathBoardLiveCapture = function (capture, delay = 50) {
  let timer = null;
  function cancel() {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  }
  function flush() {
    if (timer === null) return;
    cancel();
    capture();
  }
  return {
    request() {
      if (timer === null) timer = window.setTimeout(flush, delay);
    },
    flush,
    cancel,
  };
};
