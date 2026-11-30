import type { Vec } from "./math";
import { center, rotate } from "./math";
import type { View } from "./render";
import type { RevolutionId } from "./revolution-geometry";
import { profile, sweep } from "./revolution-geometry";

export function revolutionScene(id: RevolutionId, angle: number, view: View): string {
  const transform = (p: Vec): Vec =>
    rotate(rotate(p, { origin: [0, 0, 0], axis: [0, 0, 1], angle: view.yaw }), {
      origin: [0, 0, 0],
      axis: [1, 0, 0],
      angle: view.pitch,
    });
  const project = (p: Vec): readonly [number, number] => [
    250 + p[0] * 94 * view.zoom,
    190 + p[1] * 94 * view.zoom,
  ];
  const coordinates = (points: readonly Vec[]): string => points.map((p) => project(p).join(",")).join(" ");
  const surfaces = sweep(id, angle)
    .map((f) => ({ ...f, points: f.points.map(transform) }))
    .sort((a, b) => center(a.points)[2] - center(b.points)[2]);
  const mesh = surfaces
    .map(
      (f) =>
        `<polygon points="${coordinates(f.points)}" fill="${f.color}" stroke="${f.color}" stroke-width="0.4"/>`,
    )
    .join("");
  const points = profile(id);
  const generating: readonly Vec[] = [
    [0, 0, points[0]?.[2] ?? -1],
    ...points,
    [0, 0, points[points.length - 1]?.[2] ?? 1],
  ];
  const plane =
    angle === 0
      ? `<polygon points="${coordinates(generating.map(transform))}" fill="#efb4a1" fill-opacity=".75" stroke="#b94733" stroke-width="2"/>`
      : "";
  const start = project(transform([0, 0, -1.65]));
  const end = project(transform([0, 0, 1.65]));
  return `${mesh}${plane}<line x1="${start[0]}" y1="${start[1]}" x2="${end[0]}" y2="${end[1]}" stroke="#b94733" stroke-width="1.8" stroke-dasharray="6 5"/><text x="${end[0] + 10}" y="${end[1]}" fill="#b94733" font-size="13">회전축</text>`;
}
export function sectionDiagram(shape: string): string {
  const forms: Readonly<Record<string, string>> = {
    원: '<circle cx="110" cy="70" r="48"/>',
    직사각형: '<rect x="58" y="20" width="104" height="100"/>',
    이등변삼각형: '<path d="M110 16 48 120H172Z"/>',
  };
  return `<svg viewBox="0 0 220 140" role="img" aria-label="${shape}인 단면 도식"><g fill="#acd0e2" fill-opacity=".5" stroke="#27664f" stroke-width="2">${forms[shape] ?? ""}</g></svg>`;
}
