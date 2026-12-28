const viewer = document.querySelector('.viewer');

if (viewer && typeof viewer.showModal === 'function') {
  const cards = Array.from(document.querySelectorAll('a[data-media]'));
  const stage = viewer.querySelector('.viewer-stage');
  const related = viewer.querySelector('.viewer-related');
  const original = viewer.querySelector('.viewer-original');
  const closeButton = viewer.querySelector('.viewer-close');
  let selected;
  let group;
  let companion;

  function clearStage() {
    const player = stage.querySelector('video');
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    stage.replaceChildren();
  }

  function show(card) {
    clearStage();
    selected = card;
    const { kind, title, caption, media, related: target } = card.dataset;
    const isVideo = kind === 'video';
    group = cards.filter(item => item.dataset.kind === kind);
    companion = cards.find(item => item.dataset.media === target || item.dataset.related === media);
    viewer.querySelector('#viewer-title').textContent = title;
    viewer.querySelector('#viewer-caption').textContent = caption;
    viewer.querySelector('.viewer-count').textContent = (group.indexOf(card) + 1) + ' / ' + group.length;
    original.href = card.href;
    original.textContent = isVideo ? 'Open video ↗' : 'Full size ↗';
    related.hidden = !companion;
    related.textContent = isVideo ? 'See in MotionLab' : 'Watch the move';
    if (related.hidden && document.activeElement === related) closeButton.focus();

    const thumb = card.querySelector('img');
    const content = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
      content.controls = true;
      content.playsInline = true;
      content.muted = true;
      content.poster = thumb.src;
      content.setAttribute('aria-labelledby', 'viewer-title');
      content.setAttribute('aria-describedby', 'viewer-caption');
    } else {
      content.alt = thumb.alt;
    }
    content.src = card.href;
    stage.append(content);
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
    // A browser may require a second tap. The native controls remain available.
    if (isVideo) content.play().catch(() => {});
  }

  function step(direction) {
    const index = (group.indexOf(selected) + direction + group.length) % group.length;
    show(group[index]);
  }

  for (const link of document.querySelectorAll('a[data-media], a[data-clip]')) {
    const card = link.dataset.clip ? cards.find(item => item.dataset.media === link.dataset.clip) : link;
    if (!card) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(card);
    });
  }

  closeButton.addEventListener('click', () => viewer.close());
  viewer.querySelector('.viewer-prev').addEventListener('click', () => step(-1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => step(1));
  related.addEventListener('click', () => show(companion));
  viewer.addEventListener('close', clearStage);
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    // Leave the native video seek shortcuts alone.
    if (event.target.tagName === 'VIDEO' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
}
