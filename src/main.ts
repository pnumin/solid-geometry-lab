import { mountExplanation } from "./explanation";
import { mountIcons } from "./icons";
import { clamp } from "./math";
import type { Layers, View } from "./render";
import { DEFAULT_VIEW, scene, thumbnail } from "./render";
import { mountRevolutionLab } from "./revolution-lab";
import type { Solid } from "./shapes";
import { FIRST_SOLID, SOLIDS } from "./shapes";

function element(id: string): HTMLElement {
  const node = document.getElementById(id);
  if (!(node instanceof HTMLElement)) throw new TypeError(`Missing element: ${id}`);
  return node;
}
const slider = document.getElementById("fold");
const svg = document.getElementById("model");
const faceGroup = document.getElementById("model-faces");
const dialog = document.getElementById("help");
if (
  !(slider instanceof HTMLInputElement) ||
  !(svg instanceof SVGSVGElement) ||
  !faceGroup ||
  !(dialog instanceof HTMLDialogElement)
) {
  throw new TypeError("Playground controls are unavailable");
}
const range = slider;
const model = svg;
const group = faceGroup;
const help = dialog;
const viewer = element("viewer");
const options = element("shape-options");
let solid: Solid = FIRST_SOLID;
let progress = 0;
let frame = 0;
let view: View = { ...DEFAULT_VIEW };
const layers: Layers = { faces: true, edges: false, vertices: false };
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

options.innerHTML = SOLIDS.map(
  (shape, i) =>
    `<button class="shape-option" data-shape="${shape.id}" type="button" aria-pressed="${i === 0}"><span class="option-art">${thumbnail(shape)}</span><span class="option-text"><strong>${shape.name}</strong><small>${shape.faces.length}개의 면으로 이루어져요</small></span><span class="option-check" aria-hidden="true">${i === 0 ? "✓" : ""}</span></button>`,
).join("");
mountIcons();

function draw(): void {
  group.innerHTML = scene(solid, progress / 100, view, layers);
  const width = viewer.clientWidth;
  model.setAttribute("viewBox", width < 500 ? "180 0 440 450" : "0 0 800 450");
  model.dataset["yaw"] = String(view.yaw);
  model.dataset["pitch"] = String(view.pitch);
  model.dataset["zoom"] = String(view.zoom);
}
function setProgress(value: number): void {
  progress = Math.round(clamp(value, 0, 100));
  const rounded = Math.round(progress);
  range.value = String(rounded);
  range.style.setProperty("--progress", `${rounded}%`);
  element("fold-value").innerHTML = `${rounded}<span>%</span>`;
  const state = progress === 0 ? "전개도 살펴보기" : progress === 100 ? "입체도형 완성!" : "입체로 변하는 중";
  element("view-state").textContent = state;
  range.setAttribute("aria-valuetext", `${rounded}퍼센트, ${state}`);
  document.getElementById("model-title")?.replaceChildren(`${solid.name}, 접힘 ${rounded}퍼센트`);
  draw();
}
function animate(target: number): void {
  cancelAnimationFrame(frame);
  if (reducedMotion.matches) {
    setProgress(target);
    return;
  }
  const start = progress;
  const time = performance.now();
  const tick = (now: number): void => {
    const t = clamp((now - time) / 700, 0, 1);
    setProgress(start + (target - start) * (1 - (1 - t) ** 3));
    if (t < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}
function select(next: Solid): void {
  cancelAnimationFrame(frame);
  solid = next;
  view = { ...DEFAULT_VIEW };
  for (const option of options.querySelectorAll<HTMLElement>("[data-shape]")) {
    const active = option.dataset["shape"] === solid.id;
    option.setAttribute("aria-pressed", String(active));
    const check = option.querySelector(".option-check");
    if (check) check.textContent = active ? "✓" : "";
  }
  element("solid-name").textContent = solid.name;
  element("solid-english").textContent = solid.english;
  element("solid-description").textContent = solid.description;
  element("observation").textContent = solid.observation;
  element("face-count").textContent = String(solid.faces.length);
  element("edge-count").textContent = String(solid.edges);
  element("vertex-count").textContent = String(solid.vertices);
  element("solid-mini").innerHTML = thumbnail(solid);
  element("shape-index").textContent = `0${SOLIDS.indexOf(solid) + 1} / 04`;
  element("announcement").textContent =
    `${solid.name} 선택. 면 ${solid.faces.length}개, 모서리 ${solid.edges}개, 꼭짓점 ${solid.vertices}개. 펼친 상태입니다.`;
  setProgress(0);
}
options.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLElement>("[data-shape]");
  const next = SOLIDS.find((s) => s.id === button?.dataset["shape"]);
  if (next) select(next);
});
range.addEventListener("input", () => {
  cancelAnimationFrame(frame);
  setProgress(range.valueAsNumber);
});
element("unfold").addEventListener("click", () => animate(0));
element("close-fold").addEventListener("click", () => animate(100));
function zoom(delta: number): void {
  view.zoom = clamp(view.zoom + delta, 0.65, 1.25);
  draw();
}
function turn(yaw: number, pitch: number): void {
  view.yaw += yaw;
  view.pitch += pitch;
  draw();
}
function reset(): void {
  view = { ...DEFAULT_VIEW };
  draw();
}
element("zoom-in").addEventListener("click", () => zoom(0.1));
element("zoom-out").addEventListener("click", () => zoom(-0.1));
element("view-reset").addEventListener("click", reset);
element("rotate-left").addEventListener("click", () => turn(-0.3, 0));
element("rotate-right").addEventListener("click", () => turn(0.3, 0));
element("rotate-up").addEventListener("click", () => turn(0, -0.3));
element("rotate-down").addEventListener("click", () => turn(0, 0.3));
for (const key of ["faces", "edges", "vertices"] as const) {
  element(`layer-${key}`).addEventListener("click", () => {
    layers[key] = !layers[key];
    element(`layer-${key}`).setAttribute("aria-pressed", String(layers[key]));
    draw();
  });
}
let pointer: { readonly id: number; x: number; y: number } | null = null;
model.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  model.setPointerCapture(event.pointerId);
  model.classList.add("dragging");
});
model.addEventListener("pointermove", (event) => {
  if (!pointer || pointer.id !== event.pointerId) return;
  turn((event.clientX - pointer.x) * 0.008, (event.clientY - pointer.y) * 0.008);
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});
function release(): void {
  pointer = null;
  model.classList.remove("dragging");
}
model.addEventListener("pointerup", release);
model.addEventListener("pointercancel", release);
model.addEventListener("lostpointercapture", release);
model.addEventListener("keydown", (event) => {
  const actions: Readonly<Record<string, () => void>> = {
    ArrowLeft: () => turn(-0.15, 0),
    ArrowRight: () => turn(0.15, 0),
    ArrowUp: () => turn(0, -0.15),
    ArrowDown: () => turn(0, 0.15),
    "+": () => zoom(0.1),
    "=": () => zoom(0.1),
    "-": () => zoom(-0.1),
    Home: reset,
  };
  const action = actions[event.key];
  if (action) {
    event.preventDefault();
    action();
  }
});
element("help-open").addEventListener("click", () => help.showModal());
element("help-close").addEventListener("click", () => help.close());
help.addEventListener("click", (event) => {
  if (event.target === help) help.close();
});
new ResizeObserver(draw).observe(viewer);
select(FIRST_SOLID);

mountRevolutionLab();
mountExplanation();

import "./curriculum.css";
