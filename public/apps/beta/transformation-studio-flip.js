// Presentation only: final content changes immediately; decorative flaps never own lesson state.
(function () {
  const active = new Map(), canonical = new WeakMap();
  function clear(panel) {
    const previous = active.get(panel);
    if (!previous) return;
    active.delete(panel);
    previous.animations.forEach(animation => animation.cancel());
    previous.overlay.remove();
    panel.classList.remove('panel-flipping');
  }
  function signature(panel) {
    if (panel.id === 'directions') return document.getElementById('prompt').textContent;
    return panel.textContent + Array.from(panel.querySelectorAll('math-field'), field => field.value).join('|');
  }
  function paper(panel) {
    const clone = panel.cloneNode(true), style = getComputedStyle(panel);
    for (const node of [clone, ...clone.querySelectorAll('*')]) {
      node.removeAttribute('id');
      node.removeAttribute('aria-live');
    }
    for (const property of ['font', 'color', 'background', 'padding', 'border', 'borderRadius', 'boxSizing', 'textAlign']) clone.style[property] = style[property];
    Object.assign(clone.style, {position:'absolute', inset:'0', width:'100%', height:'100%', margin:'0'});
    const originals = panel.querySelectorAll('math-field');
    clone.querySelectorAll('math-field').forEach((field, i) => {
      field.setAttribute('value', originals[i].value);
      field.readOnly = true;
      field.tabIndex = -1;
      field.style.fontSize = getComputedStyle(originals[i]).fontSize;
    });
    return clone;
  }
  window.StudioPanelFlips = {
    before(ids, quiet = false) {
      const snapshots = [];
      for (const id of ids) {
        const panel = document.getElementById(id);
        if (!panel) continue;
        clear(panel);
        const animate = !quiet && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches && panel.animate && panel.getBoundingClientRect().height;
        // Compare source content, not a later Spanish/tap-English DOM translation.
        snapshots.push({panel, signature:canonical.get(panel) ?? signature(panel), old:animate ? paper(panel) : null});
      }
      return snapshots;
    },
    after(snapshots, quiet = false) {
      for (const {panel, signature:oldSignature, old} of snapshots) {
        const nextSignature = signature(panel);
        canonical.set(panel, nextSignature);
        if (quiet || !old || nextSignature === oldSignature) continue;
        const overlay = document.createElement('div');
        overlay.className = 'split-flap-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.inert = true;
        const bottom = document.createElement('div'), top = document.createElement('div'), next = document.createElement('div');
        bottom.className = 'split-flap-leaf flap-bottom';
        top.className = 'split-flap-leaf flap-top';
        next.className = 'split-flap-leaf flap-bottom';
        const background = getComputedStyle(panel).backgroundColor;
        for (const leaf of [bottom, top, next]) leaf.style.backgroundColor = background === 'rgba(0, 0, 0, 0)' ? '#fffef8' : background;
        bottom.append(old.cloneNode(true));
        top.append(old);
        next.append(paper(panel));
        overlay.append(bottom, top, next);
        panel.classList.add('panel-flipping');
        panel.append(overlay);
        const animations = [
          bottom.animate([{opacity:1},{opacity:1,offset:.49},{opacity:0,offset:.5},{opacity:0}], {duration:640,fill:'both'}),
          top.animate([{transform:'rotateX(0deg)',filter:'brightness(1)'},{transform:'rotateX(-90deg)',filter:'brightness(.65)'}], {duration:320,fill:'both',easing:'ease-in'}),
          next.animate([{transform:'rotateX(90deg)',filter:'brightness(.65)'},{transform:'rotateX(0deg)',filter:'brightness(1)'}], {duration:320,delay:320,fill:'both',easing:'ease-out'}),
        ];
        active.set(panel, {overlay, animations});
        animations[2].onfinish = () => clear(panel);
      }
    },
    clear() { for (const panel of active.keys()) clear(panel); },
  };
})();
