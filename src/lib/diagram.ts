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
 * Cross-project lineage: sources -> projects -> core tech -> analytics.
 * Edges come from each project's sources and stack, so adding a project
 * to data/profile.ts updates the graph.
 */
export function portfolioLineage(projects: Project[], hrefFor: (slug: string) => string): Diagram {
  const TECH = ['Snowflake', 'dbt', 'Python', 'PySpark'];
  const W = 960;
  const rowH = 46;
  const gap = 12;
  const rows = Math.max(projects.length, TECH.length);
  const H = rows * rowH + (rows - 1) * gap + 16;
  const cy = H / 2;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  const streaming = projects.some((p) => p.pipeline.sources.some((s) => /kafka|stream/i.test(s.label + s.sub)));
  const sources = [
    ...(streaming ? [{ id: 'src-stream', label: 'External Events', sub: 'Kafka', icon: 'database' }] : []),
    { id: 'src-batch', label: 'Batch Data', sub: 'Files / DB', icon: 'file' },
  ];
  stack(sources.length, rowH + 6, 28, cy).forEach((y, i) =>
    nodes.push({ ...sources[i], x: 2, y, w: 176, h: rowH + 6, layer: 'bronze' })
  );

  stack(projects.length, rowH + 6, gap, cy).forEach((y, i) => {
    const p = projects[i];
    nodes.push({
      id: `p-${p.slug}`, x: 236, y, w: 252, h: rowH + 6, label: p.name, sub: p.specs[1]?.value,
      icon: p.pipeline.transform.icon, layer: 'gold', href: hrefFor(p.slug), selected: i === 0,
    });
    const isStream = p.pipeline.sources.some((s) => /kafka|stream/i.test(s.label + s.sub));
    if (isStream) edges.push(['src-stream', `p-${p.slug}`]);
    edges.push(['src-batch', `p-${p.slug}`]);
  });

  const usedTech = TECH.filter((t) => projects.some((p) => p.stack.includes(t)));
  const techIcon: Record<string, string> = { Snowflake: 'snowflake', dbt: 'layers', Python: 'code', PySpark: 'zap' };
  stack(usedTech.length, rowH - 6, gap, cy).forEach((y, i) => {
    const t = usedTech[i];
    nodes.push({ id: `t-${t}`, x: 548, y, w: 150, h: rowH - 6, label: t, icon: techIcon[t], layer: 'silver' });
    projects.filter((p) => p.stack.includes(t)).forEach((p) => edges.push([`p-${p.slug}`, `t-${t}`]));
    edges.push([`t-${t}`, 'out']);
  });

  nodes.push({ id: 'out', x: W - 228, y: cy - 28, w: 226, h: 56, label: 'Analytics & Reporting', sub: 'Power BI', icon: 'chart', layer: 'gold' });

  return { width: W, height: H, nodes, edges };
}
