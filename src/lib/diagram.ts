// Layout helpers for the lineage diagrams (design.md §9).
import type { Project } from '../data/profile';

export type NodeLayer = 'bronze' | 'silver' | 'gold' | 'neutral';

export interface DiagramNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  icon?: string;
  layer: NodeLayer;
  href?: string;
  selected?: boolean;
}

export type DiagramEdge = [from: string, to: string];

export interface Diagram {
  width: number;
  height: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

/** Stack `count` boxes of height `h` with `gap`, centred on `cy`. Returns each box's top y. */
function stack(count: number, h: number, gap: number, cy: number) {
  const total = count * h + (count - 1) * gap;
  return Array.from({ length: count }, (_, i) => cy - total / 2 + i * (h + gap));
}

/** Three-column mini pipeline for a project card: sources -> transform -> outputs. */
export function projectPipeline(p: Project['pipeline']): Diagram {
  const W = 560;
  const nodeW = 150;
  const midW = 172;
  const nodeH = 46;
  const gap = 14;
  const rows = Math.max(p.sources.length, p.outputs.length, 1);
  const H = rows * nodeH + (rows - 1) * gap + 24;
  const cy = H / 2;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  stack(p.sources.length, nodeH, gap, cy).forEach((y, i) => {
    const s = p.sources[i];
    nodes.push({ id: `s${i}`, x: 2, y, w: nodeW, h: nodeH, label: s.label, sub: s.sub, icon: s.icon, layer: 'bronze' });
    edges.push([`s${i}`, 't']);
  });

  nodes.push({
    id: 't', x: (W - midW) / 2, y: cy - nodeH / 2, w: midW, h: nodeH,
    label: p.transform.label, sub: p.transform.sub, icon: p.transform.icon, layer: 'silver',
  });

  stack(p.outputs.length, nodeH, gap, cy).forEach((y, i) => {
    const o = p.outputs[i];
    nodes.push({ id: `o${i}`, x: W - nodeW - 2, y, w: nodeW, h: nodeH, label: o.label, sub: o.sub, icon: o.icon, layer: 'gold' });
    edges.push(['t', `o${i}`]);
  });

  return { width: W, height: H, nodes, edges };
}

/**
 * Cross-project lineage: sources -> projects -> outputs, built from each project's
 * `pipeline`, so adding a project to data/profile.ts updates the graph.
 */
export function portfolioLineage(projects: Project[], hrefFor: (slug: string) => string): Diagram {
  const W = 900;
  const h = 52;
  const gap = 22;

  // Same label + sub in two projects = one shared node
  const uniq = (key: 'sources' | 'outputs') => {
    const found = new Map<string, Project['pipeline']['sources'][number]>();
    projects.forEach((p) => p.pipeline[key].forEach((n) => found.set(`${n.label}|${n.sub}`, n)));
    return [...found];
  };
  const sources = uniq('sources');
  const outputs = uniq('outputs');
  const rows = Math.max(sources.length, projects.length, outputs.length);
  const H = rows * h + (rows - 1) * gap + 16;
  const cy = H / 2;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  stack(sources.length, h, gap, cy).forEach((y, i) => {
    const [id, n] = sources[i];
    nodes.push({ id: `s-${id}`, x: 2, y, w: 190, h, label: n.label, sub: n.sub, icon: n.icon, layer: 'bronze' });
  });
  stack(projects.length, h, gap * 2, cy).forEach((y, i) => {
    const p = projects[i];
    nodes.push({
      id: `p-${p.slug}`, x: 310, y, w: 280, h, label: p.name, sub: p.tagline,
      icon: p.pipeline.transform.icon, layer: 'silver', href: hrefFor(p.slug),
    });
    p.pipeline.sources.forEach((n) => edges.push([`s-${n.label}|${n.sub}`, `p-${p.slug}`]));
    p.pipeline.outputs.forEach((n) => edges.push([`p-${p.slug}`, `o-${n.label}|${n.sub}`]));
  });
  stack(outputs.length, h, gap, cy).forEach((y, i) => {
    const [id, n] = outputs[i];
    nodes.push({ id: `o-${id}`, x: W - 192, y, w: 190, h, label: n.label, sub: n.sub, icon: n.icon, layer: 'gold' });
  });

  return { width: W, height: H, nodes, edges };
}
