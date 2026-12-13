// Client behaviour for PipelineDiagram.astro.
type Edge = [string, string];

function lineage(edges: Edge[], start: string) {
  const seen = new Set([start]);
  for (const dir of [0, 1] as const) {
    const queue = [start];
    while (queue.length) {
      const id = queue.shift()!;
      for (const e of edges) {
        if (e[dir] === id && !seen.has(e[1 - dir])) {
          seen.add(e[1 - dir]);
          queue.push(e[1 - dir]);
        }
      }
    }
  }
  return seen;
}

export function initDiagrams() {
  document.querySelectorAll<HTMLElement>('[data-pd]').forEach((fig) => {
    const edges: Edge[] = JSON.parse(fig.dataset.edges || '[]');
    const nodes = [...fig.querySelectorAll<SVGGElement>('.pd-canvas .pd-node')];
    const paths = [...fig.querySelectorAll<SVGPathElement>('.pd-canvas .pd-edge')];
    const tip = fig.querySelector<HTMLElement>('.pd-tip');
    const canvas = fig.querySelector<HTMLElement>('.pd-canvas');
    let activePath = 'all';

    const highlight = (ids: Set<string> | null) => {
      fig.classList.toggle('is-dim', ids !== null);
      nodes.forEach((n) => n.classList.toggle('on', !!ids?.has(n.dataset.id!)));
      paths.forEach((p) => p.classList.toggle('on', !!ids && ids.has(p.dataset.from!) && ids.has(p.dataset.to!)));
    };

    const pathSet = (path: string) =>
      path === 'all' ? null : new Set(nodes.filter((n) => (n.dataset.paths || '').split(' ').includes(path)).map((n) => n.dataset.id!));

    const restore = () => {
      const set = pathSet(activePath);
      if (!set) return highlight(null);
      highlight(set);
      // within a path, only edges tagged for it (or untagged edges between path nodes) stay lit
      paths.forEach((p) => {
        const tags = (p.dataset.paths || '').split(' ').filter(Boolean);
        if (tags.length && !tags.includes(activePath)) p.classList.remove('on');
      });
    };

    // Hover / focus: tooltip + lineage
    nodes.forEach((n) => {
      const show = () => {
        highlight(lineage(edges, n.dataset.id!));
        const text = n.dataset.tip;
        if (tip && canvas && text) {
          const nr = n.getBoundingClientRect();
          const cr = canvas.getBoundingClientRect();
          tip.textContent = text;
          tip.classList.remove('hidden');
          const left = Math.min(nr.left - cr.left, cr.width - tip.offsetWidth - 8);
          tip.style.left = `${Math.max(8, left)}px`;
          tip.style.top = `${nr.bottom - cr.top + 6}px`;
        }
      };
      const hide = () => {
        tip?.classList.add('hidden');
        restore();
      };
      n.addEventListener('mouseenter', show);
      n.addEventListener('focus', show);
      n.addEventListener('mouseleave', hide);
      n.addEventListener('blur', hide);
      // Click / Enter: scroll to the layer card and flash it
      const go = () => {
        const card = n.dataset.card && document.getElementById(`layer-${n.dataset.card}`);
        if (!card) return;
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        card.classList.remove('flash');
        void card.offsetWidth;
        card.classList.add('flash');
      };
      n.addEventListener('click', go);
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go();
        }
      });
    });

    // Path toggle
    fig.querySelectorAll<HTMLButtonElement>('.pd-path').forEach((b) =>
      b.addEventListener('click', () => {
        activePath = b.dataset.path!;
        fig.querySelectorAll('.pd-path').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        restore();
      })
    );

    // Elements elsewhere on the page (e.g. the "How it works" stepper) highlight nodes
    document.querySelectorAll<HTMLElement>('[data-highlight]').forEach((el) => {
      const ids = new Set(el.dataset.highlight!.split(' '));
      el.addEventListener('mouseenter', () => highlight(ids));
      el.addEventListener('focus', () => highlight(ids));
      el.addEventListener('mouseleave', restore);
      el.addEventListener('blur', restore);
    });

    // Full-screen view with zoom and drag-to-pan
    const dialog = fig.querySelector<HTMLDialogElement>('.pd-dialog');
    const stage = fig.querySelector<HTMLElement>('.pd-stage');
    const svg = fig.querySelector<SVGSVGElement>('.pd-svg');
    let zoom = 1;
    let clone: SVGSVGElement | null = null;
    const base = () => Math.max(1100, (stage?.clientWidth ?? 1100) - 48);
    const applyZoom = () => clone && (clone.style.width = `${base() * zoom}px`);

    fig.querySelectorAll('.pd-expand').forEach((b) =>
      b.addEventListener('click', () => {
        if (!dialog || !stage || !svg) return;
        stage.innerHTML = '';
        clone = svg.cloneNode(true) as SVGSVGElement;
        clone.classList.remove('w-full');
        clone.style.maxWidth = 'none';
        stage.appendChild(clone);
        zoom = 1;
        dialog.showModal();
        applyZoom();
      })
    );
    fig.querySelector('.pd-close')?.addEventListener('click', () => dialog?.close());
    fig.querySelectorAll<HTMLButtonElement>('.pd-zoom').forEach((b) =>
      b.addEventListener('click', () => {
        const z = Number(b.dataset.z);
        zoom = z === 0 ? 1 : Math.min(3, Math.max(0.5, zoom + z * 0.25));
        applyZoom();
      })
    );
    if (stage) {
      let drag: { x: number; y: number; l: number; t: number } | null = null;
      stage.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop };
      });
      window.addEventListener('pointermove', (e) => {
        if (!drag) return;
        stage.scrollLeft = drag.l - (e.clientX - drag.x);
        stage.scrollTop = drag.t - (e.clientY - drag.y);
      });
      window.addEventListener('pointerup', () => (drag = null));
    }
  });
}
