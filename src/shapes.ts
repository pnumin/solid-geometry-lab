import type { Polygon, Vec } from "./math";
import { center, dot, normal, polygon, sub } from "./math";

export type ShapeId = "cube" | "cuboid" | "prism" | "pyramid";
export type Face = { readonly points: Polygon; readonly parent: number | null; readonly color: string };
export type Solid = {
  readonly id: ShapeId;
  readonly name: string;
  readonly english: string;
  readonly description: string;
  readonly observation: string;
  readonly edges: number;
  readonly vertices: number;
  readonly faces: readonly Face[];
};
export const FACE_COLORS = ["#a5d8be", "#f1d77f", "#c5b8e4", "#efb4a1", "#acd0e2", "#e4bad1"] as const;

type Topology = {
  readonly vertices: readonly Vec[];
  readonly faces: readonly (readonly number[])[];
  readonly parents: readonly (number | null)[];
};
function makeFaces(topology: Topology): readonly Face[] {
  const midpoint = center(topology.vertices);
  return topology.faces.map((indices, index) => {
    const points = polygon(
      indices.map((i) => {
        const point = topology.vertices[i];
        if (!point) throw new RangeError("Missing solid vertex");
        return point;
      }),
    );
    const outward = dot(normal(points), sub(center(points), midpoint)) > 0;
    return {
      points: outward ? points : polygon([...points].reverse()),
      parent: topology.parents[index] ?? null,
      color: FACE_COLORS[index % FACE_COLORS.length] ?? FACE_COLORS[0],
    };
  });
}
function box(a: number, b: number, h: number): readonly Face[] {
  return makeFaces({
    vertices: [
      [-a, -b, 0],
      [a, -b, 0],
      [a, b, 0],
      [-a, b, 0],
      [-a, -b, h],
      [a, -b, h],
      [a, b, h],
      [-a, b, h],
    ],
    faces: [
      [0, 3, 2, 1],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
      [4, 5, 6, 7],
    ],
    parents: [null, 0, 0, 0, 0, 3],
  });
}
export const SOLIDS: readonly Solid[] = [
  {
    id: "cube",
    name: "정육면체",
    english: "CUBE",
    edges: 12,
    vertices: 8,
    description: "똑같은 정사각형 여섯 개가 만나 만들어져요.",
    observation: "마주 보는 두 면은 서로 만나지 않아요. 같은 색의 면이 어디로 가는지 따라가 보세요.",
    faces: box(0.8, 0.8, 1.6),
  },
  {
    id: "cuboid",
    name: "직육면체",
    english: "RECTANGULAR PRISM",
    edges: 12,
    vertices: 8,
    description: "마주 보는 면의 모양과 크기가 같아요.",
    observation: "길쭉한 면과 짧은 면을 비교해 보세요. 마주 보는 면끼리 크기가 같다는 것을 발견할 수 있어요.",
    faces: box(1.1, 0.65, 1.4),
  },
  {
    id: "prism",
    name: "삼각기둥",
    english: "TRIANGULAR PRISM",
    edges: 9,
    vertices: 6,
    description: "삼각형 두 개와 직사각형 세 개가 만나요.",
    observation: "두 삼각형이 어느 쪽에 놓이는지 살펴보세요. 옆을 둘러싼 면은 모두 직사각형이에요.",
    faces: makeFaces({
      vertices: [
        [-1, -0.8, 0],
        [1, -0.8, 0],
        [0, -0.8, 1.65],
        [-1, 0.8, 0],
        [1, 0.8, 0],
        [0, 0.8, 1.65],
      ],
      faces: [
        [0, 3, 4, 1],
        [0, 2, 5, 3],
        [1, 4, 5, 2],
        [0, 1, 2],
        [3, 5, 4],
      ],
      parents: [null, 0, 0, 0, 0],
    }),
  },
  {
    id: "pyramid",
    name: "사각뿔",
    english: "SQUARE PYRAMID",
    edges: 8,
    vertices: 5,
    description: "네 개의 삼각형이 하나의 꼭짓점에서 만나요.",
    observation: "가운데 정사각형은 밑면이에요. 옆면을 접으면 네 삼각형의 끝이 한곳에 모여요.",
    faces: makeFaces({
      vertices: [
        [-0.9, -0.9, 0],
        [0.9, -0.9, 0],
        [0.9, 0.9, 0],
        [-0.9, 0.9, 0],
        [0, 0, 1.7],
      ],
      faces: [
        [0, 3, 2, 1],
        [0, 1, 4],
        [1, 2, 4],
        [2, 3, 4],
        [3, 0, 4],
      ],
      parents: [null, 0, 0, 0, 0],
    }),
  },
];
export const FIRST_SOLID: Solid =
  SOLIDS[0] ??
  (() => {
    throw new RangeError("A solid is required");
  })();
