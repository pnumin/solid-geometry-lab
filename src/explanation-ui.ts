export const explanationMarkup = `
<section id="explain" class="curriculum-section" aria-labelledby="explain-heading">
<div class="section-heading"><h2 id="explain-heading"><span class="step-number">04</span> 관찰한 성질을 근거와 함께 설명해요</h2><span class="small-note">[9수03-07] 탐구하고 설명하기</span></div>
<div class="comparison-scroll" tabindex="0" role="region" aria-label="다면체와 회전체 성질 비교표"><table class="comparison-table"><caption>모양을 만드는 방법과 경계면을 비교하세요</caption><thead><tr><th scope="col">비교 기준</th><th scope="col">다면체</th><th scope="col">회전체</th></tr></thead><tbody><tr><th scope="row">경계면</th><td>다각형인 평면들로 둘러싸입니다.</td><td>이 실험의 원기둥·원뿔·구는 곡면을 포함합니다.</td></tr><tr><th scope="row">만들기</th><td>전개도를 접어 면들을 연결할 수 있습니다.</td><td>평면도형을 한 직선 둘레로 한 바퀴 회전시킵니다.</td></tr><tr><th scope="row">관찰 예시</th><td>정육면체·직육면체·삼각기둥·사각뿔</td><td>원기둥·원뿔·구</td></tr><tr><th scope="row">설명할 때</th><td>면·모서리·꼭짓점, 밑면과 옆면의 관계를 근거로 듭니다.</td><td>생성 평면·회전축·곡면·밑면·단면의 모양을 근거로 듭니다.</td></tr></tbody></table></div>
<p class="section-intro">입체 전체를 보는 방향을 바꾸는 것은 관찰이고, 평면을 회전축 둘레로 돌리는 것은 회전체를 만드는 과정입니다.</p>
<form id="explanation-form" class="explanation-form">
<label for="poly-explanation">1. 다면체 하나를 골라 구성 요소나 성질을 설명하세요.<span>도형 이름과 직접 접거나 돌려 확인한 근거를 함께 써 보세요.</span></label><textarea id="poly-explanation" name="polyhedron" rows="3" maxlength="2000" required placeholder="예: 정육면체의 면은 … 직접 접어 보니 …"></textarea>
<label for="revolution-explanation">2. 회전체 하나가 만들어지는 과정과 성질을 설명하세요.<span>생성 평면, 회전축, 360° 회전 결과, 밑면 또는 단면을 포함하세요.</span></label><textarea id="revolution-explanation" name="revolution" rows="3" maxlength="2000" required placeholder="예: 직사각형을 … 둘레로 돌리면 … 단면을 살펴보니 …"></textarea>
<label for="comparison-explanation">3. 다면체와 회전체의 차이를 관찰 근거와 함께 설명하세요.<span>실제로 살펴본 도형을 하나씩 예로 들어 비교하세요.</span></label><textarea id="comparison-explanation" name="comparison" rows="3" maxlength="2000" required placeholder="다면체인 … 와 회전체인 … 를 비교하면 …"></textarea>
<div class="explanation-actions"><button class="button primary" type="submit">설명 정리하고 점검하기</button><button class="button secondary" id="download-explanation" type="button" disabled>내 설명 내려받기 (.txt)</button></div>
<p class="micro-copy">작성 내용은 서버로 전송하거나 자동 저장하지 않습니다. 새로고침 전에 내려받으세요. 자동 채점 기능은 없습니다.</p>
</form>
<p id="explanation-feedback" class="feedback" role="status"></p><pre id="explanation-summary" class="explanation-summary" hidden></pre>
<details class="reference-explanation"><summary>참고 설명과 비교하기</summary><p>정육면체는 정사각형인 면 6개로 둘러싸이며, 모서리 12개와 꼭짓점 8개를 갖습니다. 전개도를 접으면 각 면의 길이는 유지되면서 면들이 만납니다.</p><p>직사각형을 한 변을 포함하는 직선 둘레로 360° 돌리면 원기둥이 됩니다. 합동인 원 두 개가 평행한 밑면을 이루며, 옆면은 곡면입니다. 회전축에 수직인 단면은 원이고, 축을 포함하는 중앙 단면은 직사각형입니다.</p><p>정육면체는 다각형인 평면들만으로 둘러싸인 다면체입니다. 원기둥은 곡면을 포함하며 평면도형을 회전시켜 만드는 회전체입니다. 다른 도형을 골랐다면 자신이 관찰한 성질을 근거로 설명해도 됩니다.</p></details>
<fieldset class="self-check"><legend>내 설명 자기 점검</legend><label><input type="checkbox" /> 도형 이름과 수학 용어를 알맞게 썼나요?</label><label><input type="checkbox" /> 실제 조작·관찰에서 얻은 근거를 제시했나요?</label><label><input type="checkbox" /> 다면체와 회전체를 모두 설명하고 차이를 비교했나요?</label></fieldset>
</section>`;
