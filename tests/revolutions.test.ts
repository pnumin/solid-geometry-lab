import { describe, expect, test } from "bun:test";
import { profile, REVOLUTIONS, sweep } from "../src/revolution-geometry";

for (const solid of REVOLUTIONS)
  describe(solid.name, () => {
    test("starts with the generating plane and builds finite surfaces", () => {
      expect(sweep(solid.id, 0)).toHaveLength(0);
      for (const point of profile(solid.id)) expect(point[1]).toBe(0);
      for (const angle of [90, 180, 360]) {
        const mesh = sweep(solid.id, angle);
        expect(mesh.length).toBeGreaterThan(0);
        for (const surface of mesh)
          for (const point of surface.points) expect(point.every(Number.isFinite)).toBe(true);
      }
    });
    test("generated points obey the defining radius and height", () => {
      for (const surface of sweep(solid.id, 360))
        for (const [x, y, z] of surface.points) {
          const r = Math.hypot(x, y);
          if (solid.id === "sphere") expect(Math.hypot(x, y, z)).toBeCloseTo(1.2, 6);
          if (solid.id === "cylinder" && r > 0.00001) expect(r).toBeCloseTo(1, 6);
          if (solid.id === "cone" && r > 0.00001) expect(r).toBeCloseTo(0.6 * (1 - z), 6);
          expect(Math.abs(z)).toBeLessThanOrEqual(1.200001);
        }
    });
  });
