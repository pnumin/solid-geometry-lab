import type { Vec } from "./math";
import { clamp } from "./math";

export type RevolutionId = "cylinder" | "cone" | "sphere";
export type Revolution = {
  readonly id: RevolutionId;
  readonly name: string;
  readonly plane: string;
  readonly axis: string;
  readonly bases: string;
  readonly property: string;
  readonly axial: string;
};
export const REVOLUTIONS: readonly Revolution[] = [
  {
    id: "cylinder",
    name: "원기둥",
    plane: "직사각형",
    axis: "직사각형의 한 변을 포함하는 직선",
    bases: "합동인 원 2개",
    property: "두 밑면은 서로 평행하고 합동인 원이며, 옆면은 곡면입니다.",
    axial: "직사각형",
  },
  {
    id: "cone",
    name: "원뿔",
    plane: "직각삼각형",
    axis: "직각을 이루는 한 변을 포함하는 직선",
    bases: "원 1개",
    property: "원인 밑면 하나와 곡면인 옆면이 있으며, 옆면은 한 꼭짓점에서 만납니다.",
    axial: "이등변삼각형",
  },
  {
    id: "sphere",
    name: "구",
    plane: "반원",
    axis: "반원의 지름을 포함하는 직선",
    bases: "없음",
    property: "경계가 하나의 곡면이고, 구의 중심에서 표면까지의 거리는 일정합니다.",
    axial: "원",
  },
];
export function profile(id: RevolutionId): readonly Vec[] {
  const profiles: Readonly<Record<RevolutionId, () => readonly Vec[]>> = {
    cylinder: () => [
      [1, 0, -1],
      [1, 0, 1],
    ],
    cone: () => [
      [1.2, 0, -1],
      [0, 0, 1],
    ],
    sphere: () =>
      Array.from({ length: 25 }, (_, i): Vec => {
        const t = -Math.PI / 2 + (i * Math.PI) / 24;
        return [Math.max(0, Math.cos(t)) * 1.2, 0, Math.sin(t) * 1.2];
      }),
  };
  return profiles[id]();
}
export type Surface = { readonly points: readonly Vec[]; readonly color: string };
export function sweep(solid: RevolutionId, degrees: number): readonly Surface[] {
  const angle = (clamp(degrees, 0, 360) * Math.PI) / 180;
  if (angle === 0) return [];
  const steps = Math.max(1, Math.ceil(angle / (Math.PI / 36)));
  const points = profile(solid);
  const result: Surface[] = [];
  const around = (p: Vec, t: number): Vec => [p[0] * Math.cos(t), p[0] * Math.sin(t), p[2]];
  for (let i = 0; i < steps; i++) {
    const a = (angle * i) / steps;
    const b = (angle * (i + 1)) / steps;
    for (let j = 0; j < points.length - 1; j++) {
      const p = points[j];
      const q = points[j + 1];
      if (!p || !q) throw new RangeError("Missing generating profile");
      const light = 62 + 10 * Math.cos((a + b) / 2 - 0.7) + 5 * Math.sin((j / points.length) * Math.PI);
      result.push({
        points: [around(p, a), around(p, b), around(q, b), around(q, a)],
        color: `hsl(153 31% ${light}%)`,
      });
    }
    if (solid !== "sphere") {
      const bottom = points[0];
      const top = points[points.length - 1];
      if (!bottom || !top) throw new RangeError("Missing endpoints");
      result.push({ points: [[0, 0, bottom[2]], around(bottom, b), around(bottom, a)], color: "#e2c97f" });
      if (solid === "cylinder")
        result.push({ points: [[0, 0, top[2]], around(top, a), around(top, b)], color: "#d1bfe6" });
    }
  }
  if (degrees < 360) {
    const start: readonly Vec[] = [
      [0, 0, points[0]?.[2] ?? -1],
      ...points,
      [0, 0, points[points.length - 1]?.[2] ?? 1],
    ];
    result.push(
      { points: start, color: "#efd1b3" },
      { points: start.map((p) => around(p, angle)), color: "#eedac2" },
    );
  }
  return result;
}
