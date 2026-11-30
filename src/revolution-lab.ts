import { clamp } from "./math";
import type { View } from "./render";
import { REVOLUTIONS } from "./revolution-geometry";
import { revolutionScene, sectionDiagram } from "./revolution-render";
import { revolutionMarkup } from "./revolution-ui";

export function mountRevolutionLab(): void {
  const guide = document.getElementById("guide");
  if (!guide) throw new TypeError("Missing learning guide");
  guide.insertAdjacentHTML("beforebegin", revolutionMarkup);
  const root = document.getElementById("revolutions");
  if (!root) throw new TypeError("Missing revolution lab");
  function node(id: string): HTMLElement {
    const e = document.getElementById(id);
    if (!(e instanceof HTMLElement)) throw new TypeError(`Missing revolution control: ${id}`);
    return e;
  }
  const range = document.getElementById("sweep-angle");
  const svg = document.getElementById("revolution-model");
  const mesh = document.getElementById("revolution-mesh");
  const direction = document.getElementById("section-direction");
  if (
    !(range instanceof HTMLInputElement) ||
    !(svg instanceof SVGSVGElement) ||
    !mesh ||
    !(direction instanceof HTMLSelectElement)
  )
    throw new TypeError("Invalid revolution controls");
  const slider = range;
  const model = svg;
  const group = mesh;
  const sectionSelect = direction;
  const initial = REVOLUTIONS[0];
  if (!initial) throw new RangeError("Missing revolution definition");
  let current = initial;
  let angle = 0;
  const baseView = { yaw: -0.5, pitch: 1.1, zoom: 1 } as const;
  let view: View = { ...baseView };
  function draw(): void {
    group.innerHTML = revolutionScene(current.id, angle, view);
    node("sweep-value").textContent = `${angle}°`;
    slider.value = String(angle);
    slider.style.setProperty("--progress", `${(angle / 360) * 100}%`);
    const koreanState = angle === 0 ? "생성 평면" : angle === 360 ? "완성된 회전체" : `${angle}°만큼 회전 중`;
    node("revolution-state").textContent = `${current.name} · ${koreanState}`;
    document
      .getElementById("revolution-title")
      ?.replaceChildren(`${current.name}, 생성 회전각 ${angle}도. 방향키로 시점을 바꿀 수 있습니다.`);
    model.dataset["yaw"] = String(view.yaw);
  }
  function updateSection(): void {
    const shape = sectionSelect.value === "axial" ? current.axial : "원";
    node("section-diagram").innerHTML = sectionDiagram(shape);
    node("section-description").textContent =
      sectionSelect.value === "axial"
        ? `회전축을 포함하는 중앙 단면은 ${shape}입니다.`
        : `중간 높이에서 회전축에 수직으로 자른 단면은 원입니다.${current.id === "cone" ? " 이 원은 밑면보다 작습니다." : ""}`;
  }
  function facts(): void {
    node("revolution-name").textContent = current.name;
    node("generating-plane").textContent = current.plane;
    node("generating-axis").textContent = current.axis;
    node("revolution-bases").textContent = current.bases;
    node("revolution-property").textContent = current.property;
    for (const button of root?.querySelectorAll<HTMLElement>("[data-revolution]") ?? [])
      button.setAttribute("aria-pressed", String(button.dataset["revolution"] === current.id));
    updateSection();
    draw();
  }
  node("revolution-options").addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const id = e.target.closest<HTMLElement>("[data-revolution]")?.dataset["revolution"];
    const next = REVOLUTIONS.find((s) => s.id === id);
    if (next) {
      current = next;
      angle = 0;
      view = { ...baseView };
      facts();
    }
  });
  slider.addEventListener("input", () => {
    angle = clamp(slider.valueAsNumber, 0, 360);
    draw();
  });
  node("angle-presets").addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const button = e.target.closest<HTMLElement>("[data-angle]");
    if (button) {
      const next = Number(button.dataset["angle"]);
      if ([0, 90, 180, 360].includes(next)) {
        angle = next;
        draw();
      }
    }
  });
  node("revolution-view-actions").addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const action = e.target.closest<HTMLElement>("[data-turn]")?.dataset["turn"];
    if (action === "reset") view = { ...baseView };
    if (action === "left") view.yaw -= 0.3;
    if (action === "right") view.yaw += 0.3;
    draw();
  });
  sectionSelect.addEventListener("change", updateSection);
  model.addEventListener("keydown", (e) => {
    const keys: Readonly<Record<string, () => void>> = {
      ArrowLeft: () => {
        view.yaw -= 0.15;
      },
      ArrowRight: () => {
        view.yaw += 0.15;
      },
      ArrowUp: () => {
        view.pitch -= 0.15;
      },
      ArrowDown: () => {
        view.pitch += 0.15;
      },
      Home: () => {
        view = { ...baseView };
      },
    };
    const action = keys[e.key];
    if (action) {
      e.preventDefault();
      action();
      draw();
    }
  });
  let pointer: { readonly id: number; x: number; y: number } | null = null;
  model.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    model.setPointerCapture(e.pointerId);
  });
  model.addEventListener("pointermove", (e) => {
    if (!pointer || pointer.id !== e.pointerId) return;
    view.yaw += (e.clientX - pointer.x) * 0.008;
    view.pitch += (e.clientY - pointer.y) * 0.008;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    draw();
  });
  const release = (): void => {
    pointer = null;
  };
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    model.addEventListener(event, release);
  facts();
}
