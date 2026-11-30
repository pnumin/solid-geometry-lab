export type Vec = readonly [number, number, number];
export type Polygon = readonly [Vec, Vec, Vec, ...Vec[]];
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec): number => Math.hypot(...a);
export const unit = (a: Vec): Vec => scale(a, 1 / length(a));
export const center = (points: readonly Vec[]): Vec =>
  scale(points.reduce(add, [0, 0, 0]), 1 / points.length);
export const normal = (p: Polygon): Vec => unit(cross(sub(p[1], p[0]), sub(p[2], p[0])));
export const same = (a: Vec, b: Vec): boolean => length(sub(a, b)) < 0.00001;
export const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

export type Hinge = { readonly origin: Vec; readonly axis: Vec; readonly angle: number };
export function rotate(point: Vec, hinge: Hinge): Vec {
  const v = sub(point, hinge.origin);
  const c = Math.cos(hinge.angle);
  const s = Math.sin(hinge.angle);
  return add(
    hinge.origin,
    add(add(scale(v, c), scale(cross(hinge.axis, v), s)), scale(hinge.axis, dot(hinge.axis, v) * (1 - c))),
  );
}
export function polygon(points: readonly Vec[]): Polygon {
  const [a, b, c, ...rest] = points;
  if (!a || !b || !c) throw new RangeError("A face requires at least three vertices");
  return [a, b, c, ...rest];
}
