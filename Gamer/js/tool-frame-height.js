'use strict';

// The parent reserves this intrinsic height in its zoomed layout. Measuring
// the iframe viewport itself would feed the assigned height into the next report.
function installToolFrameHeight(shell, sendHeight) {
  let lastHeight = 0;
  function report() {
    if (parent === window || !shell.offsetHeight) return;
    const endMargin = parseFloat(getComputedStyle(shell).marginBottom) || 0;
    const bodyPadding = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
    const height = Math.ceil(shell.offsetTop + shell.offsetHeight + endMargin + bodyPadding);
    if (height === lastHeight) return;
    lastHeight = height;
    sendHeight(height);
  }
  if (window.ResizeObserver) new ResizeObserver(report).observe(shell);
  window.addEventListener('load', report);
  return report;
}
