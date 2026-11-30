import type { Hinge, Polygon, Vec } from "./math";
import { center, cross, dot, normal, polygon, rotate, same, scale, sub, unit } from "./math";
import type { Solid } from "./shapes";

export type FoldedFace = { readonly points: Polygon; readonly color: string; readonly number: number };
export function fold(solid: Solid, progress: number): readonly FoldedFace[] {
  const chains: Hinge[][] = [];
  return solid.faces.map((face, index) => {
    const chain: Hinge[] = [];
    if (face.parent !== null) {
      const parent = solid.faces[face.parent];
      if (!parent || face.parent >= index) throw new RangeError("Parents must precede children");
      const shared = face.points.filter((p) => parent.points.some((q) => same(p, q)));
      const [a, b] = shared;
      if (!a || !b || shared.length !== 2) throw new RangeError("A hinge needs one shared edge");
      const axis = unit(sub(b, a));
      const from = normal(face.points);
      const to = normal(parent.points);
      const angle = Math.atan2(dot(axis, cross(from, to)), dot(from, to));
      chain.push({ origin: a, axis, angle: angle * (1 - progress) }, ...(chains[face.parent] ?? []));
    }
    chains.push(chain);
    return {
      points: polygon(face.points.map((p) => chain.reduce(rotate, p))),
      color: face.color,
      number: index + 1,
    };
  });
}
export function modelCenter(solid: Solid): Vec {
  const flat = fold(solid, 0).flatMap((f) => f.points);
  const closed = fold(solid, 1).flatMap((f) => f.points);
  return scale(center([...flat, ...closed]), 1);
}
export function distinctVertices(faces: readonly FoldedFace[]): readonly Vec[] {
  const result: Vec[] = [];
  for (const face of faces)
    for (const point of face.points) {
      if (!result.some((p) => same(p, point))) result.push(point);
    }
  return result;
}
