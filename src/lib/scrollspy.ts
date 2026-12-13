/**
 * Calls onChange with the id of the section being read: the last heading above
 * `offset`, or the last heading of all once the page is scrolled to the end.
 */
export function scrollSpy(targets: HTMLElement[], onChange: (id: string) => void, offset = 140) {
  if (!targets.length) return;
  let active = '';
  let queued = false;

  const update = () => {
    queued = false;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let current = targets[0];
    if (atEnd) current = targets[targets.length - 1];
    else for (const t of targets) if (t.getBoundingClientRect().top <= offset) current = t;
    if (current.id !== active) {
      active = current.id;
      onChange(active);
    }
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}
