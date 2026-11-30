import { fold } from "./folding";
import type { Vec } from "./math";
import { center, dot, length, normal, rotate, sub, unit } from "./math";
import type { Solid } from "./shapes";

export type View = { yaw: number; pitch: number; zoom: number };
export type Layers = { faces: boolean; edges: boolean; vertices: boolean };
export const DEFAULT_VIEW = { yaw: -0.36, pitch: 0.56, zoom: 1 } as const;
export function scene(solid: Solid, progress: number, view: View, layers: Layers): string {
  const faces = fold(solid, progress);
  const midpoint = center(faces.flatMap((f) => f.points));
  const transform = (p: Vec): Vec => {
    const v = sub(p, midpoint);
    const yawed = rotate(v, { origin: [0, 0, 0], axis: [0, 0, 1], angle: view.yaw });
    return rotate(yawed, { origin: [0, 0, 0], axis: [1, 0, 0], angle: view.pitch });
  };
  const radius = Math.max(...faces.flatMap((f) => f.points).map((p) => length(sub(p, midpoint))));
  const fitScale = Math.min(62, 160 / radius) * view.zoom;
  const project = (p: Vec): readonly [number, number] => [400 + p[0] * fitScale, 225 + p[1] * fitScale];
  const ordered = faces
    .map((f) => ({ ...f, transformed: f.points.map(transform) }))
    .sort((a, b) => center(a.transformed)[2] - center(b.transformed)[2]);
  return ordered
    .map((face) => {
      const points = face.transformed.map(project);
      const faceNormal = normal(face.points);
      const light = Math.abs(dot(faceNormal, unit([0.3, -0.4, 1])));
      const shade = 0.96 - light * 0.12;
      const color = layers.faces ? face.color : "#f8f7f4";
      const direction = rotate(rotate(faceNormal, { origin: [0, 0, 0], axis: [0, 0, 1], angle: view.yaw }), {
        origin: [0, 0, 0],
        axis: [1, 0, 0],
        angle: view.pitch,
      });
      const label = project(center(face.transformed));
      const verts = layers.vertices
        ? points
            .map(
              ([x, y]) =>
                `<circle cx="${x}" cy="${y}" r="5" fill="#c24c37" stroke="white" stroke-width="2"/>`,
            )
            .join("")
        : "";
      const edge = layers.edges ? "#4b5751" : "#80897d";
      return `<g data-face="${face.number}"><polygon points="${points.map((p) => p.join(",")).join(" ")}" fill="${color}" stroke="${edge}" stroke-width="${layers.edges ? 2.8 : 1.1}" stroke-linejoin="round" style="filter:brightness(${shade})"/>
      ${Math.abs(direction[2]) > 0.09 ? `<circle cx="${label[0]}" cy="${label[1]}" r="12" fill="white" fill-opacity=".75"/><text x="${label[0]}" y="${label[1] + 4}" text-anchor="middle" fill="#292c30" font-family="system-ui,sans-serif" font-size="12" font-weight="600">${face.number}</text>` : ""}${verts}</g>`;
    })
    .join("");
}
export function thumbnail(solid: Solid, progress = 1): string {
  return `<svg viewBox="220 70 360 310" aria-hidden="true">${scene(solid, progress, { yaw: -0.5, pitch: 0.85, zoom: 1 }, { faces: true, edges: false, vertices: false })}</svg>`;
}
