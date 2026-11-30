import { explanationMarkup } from "./explanation-ui";

export function mountExplanation(): void {
  const guide = document.getElementById("guide");
  if (!guide) throw new TypeError("Missing guide");
  guide.insertAdjacentHTML("beforebegin", explanationMarkup);
  const form = document.getElementById("explanation-form");
  const download = document.getElementById("download-explanation");
  const summary = document.getElementById("explanation-summary");
  const feedback = document.getElementById("explanation-feedback");
  if (!(form instanceof HTMLFormElement) || !(download instanceof HTMLButtonElement) || !summary || !feedback)
    throw new TypeError("Missing explanation controls");
  const fields = ["poly-explanation", "revolution-explanation", "comparison-explanation"].map((id) => {
    const field = document.getElementById(id);
    if (!(field instanceof HTMLTextAreaElement)) throw new TypeError("Missing writing field");
    return field;
  });
  const button = download;
  const result = summary;
  const status = feedback;
  let report = "";
  for (const field of fields)
    field.addEventListener("input", () => {
      field.setCustomValidity("");
      report = "";
      button.disabled = true;
      result.hidden = true;
      status.textContent = "내용을 수정했습니다. 다시 정리한 후 내려받으세요.";
    });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    for (const field of fields)
      field.setCustomValidity(
        field.value.trim() ? "" : "공백만 입력할 수 없습니다. 관찰한 내용을 적어 주세요.",
      );
    if (!form.reportValidity()) return;
    report = [
      "[9수03-07] 다면체와 회전체 탐구 기록",
      ...fields.map((field, i) => `${i + 1}. ${field.labels?.[0]?.textContent ?? ""}\n${field.value.trim()}`),
    ].join("\n\n");
    result.textContent = report;
    result.hidden = false;
    button.disabled = false;
    status.textContent =
      "설명을 정리했습니다. 참고 설명 및 자기 점검 항목과 비교하세요. 입력 여부만 확인했으며 정답이나 성취 수준을 자동 판정하지 않습니다.";
  });
  button.addEventListener("click", () => {
    if (!report) return;
    const url = URL.createObjectURL(new Blob(["\uFEFF", report], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "다면체와_회전체_탐구기록.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
