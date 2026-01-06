// src/utils/generateTOC.ts
export function generateTOC(headings: { depth: number; slug: string; text: string }[]) {
  return headings.filter(h => h.depth <= 3);
}