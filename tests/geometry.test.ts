import { describe, expect, test } from "bun:test";
import { distinctVertices, fold } from "../src/folding";
import { length, normal, same, sub } from "../src/math";
import { SOLIDS } from "../src/shapes";

for (const solid of SOLIDS)
  describe(solid.name, () => {
    test("unfolded faces are coplanar with matching normals", () => {
      const faces = fold(solid, 0);
      for (const face of faces) {
        for (const p of face.points) expect(Math.abs(p[2])).toBeLessThan(0.00001);
        expect(normal(face.points)[2]).toBeCloseTo(-1, 6);
      }
    });
    test("closed solid has correct vertices and edges", () => {
      const faces = fold(solid, 1);
      expect(distinctVertices(faces)).toHaveLength(solid.vertices);
      expect(faces.reduce((n, f) => n + f.points.length, 0) / 2).toBe(solid.edges);
      expect(faces.length - solid.edges + solid.vertices).toBe(2);
    });
    test("all hinge edges stay connected and all edge lengths stay constant", () => {
      for (const progress of [0, 0.1, 0.5, 0.9, 1]) {
        const faces = fold(solid, progress);
        for (const [i, original] of solid.faces.entries()) {
          const current = faces[i];
          if (!current) throw new RangeError("Missing folded face");
          original.points.forEach((p, j) => {
            const q = original.points[(j + 1) % original.points.length];
            const a = current.points[j];
            const b = current.points[(j + 1) % current.points.length];
            if (!q || !a || !b) throw new RangeError("Missing polygon point");
            expect(length(sub(a, b))).toBeCloseTo(length(sub(p, q)), 6);
          });
          if (original.parent !== null) {
            const parent = faces[original.parent];
            if (!parent) throw new RangeError("Missing parent");
            expect(
              current.points.filter((p) => parent.points.some((q) => same(p, q))).length,
            ).toBeGreaterThanOrEqual(2);
          }
        }
      }
    });
  });
