export const revolutionMarkup = `
<section id="revolutions" class="curriculum-section" aria-labelledby="revolution-heading">
  <div class="section-heading"><h2 id="revolution-heading"><span class="step-number">03</span> 평면을 돌리면 어떤 입체가 될까요?</h2><span class="small-note">회전체 생성과 성질</span></div>
  <p class="section-intro">먼저 결과를 예상하고, 회전각을 바꾸며 확인하세요. 입체를 보는 방향과 평면을 돌리는 각도는 서로 다른 조작입니다.</p>
  <fieldset class="revolution-options" id="revolution-options" aria-label="회전체 선택">
    <button class="button secondary" type="button" data-revolution="cylinder" aria-pressed="true">직사각형 → 원기둥</button>
    <button class="button secondary" type="button" data-revolution="cone" aria-pressed="false">직각삼각형 → 원뿔</button>
    <button class="button secondary" type="button" data-revolution="sphere" aria-pressed="false">반원 → 구</button>
  </fieldset>
  <div class="revolution-layout">
    <div class="revolution-workbench">
      <div class="revolution-viewer"><span id="revolution-state" class="revolution-state">원기둥 · 생성 평면</span>
      <!-- biome-ignore lint/a11y/noNoninteractiveTabindex: The 3D viewer handles arrow keys and Home. -->
      <svg id="revolution-model" viewBox="0 0 500 380" tabindex="0" role="img" aria-labelledby="revolution-title"><title id="revolution-title">원기둥 생성 평면, 방향키로 시점 회전</title><g id="revolution-mesh"></g></svg></div>
      <div class="revolution-controls"><label for="sweep-angle">회전축 둘레로 평면 돌리기 <output id="sweep-value" aria-live="off">0°</output></label><input id="sweep-angle" type="range" min="0" max="360" step="1" value="0" aria-label="생성 평면의 회전각" />
      <fieldset id="angle-presets" class="angle-presets" aria-label="회전각 바로 선택"><button type="button" class="button secondary" data-angle="0">0°</button><button type="button" class="button secondary" data-angle="90">90°</button><button type="button" class="button secondary" data-angle="180">180°</button><button type="button" class="button primary" data-angle="360" aria-label="360도 회전하여 완성">360°</button></fieldset>
      <fieldset class="angle-presets" id="revolution-view-actions" aria-label="회전체 관찰 시점"><button type="button" class="button secondary" data-turn="left">왼쪽 보기</button><button type="button" class="button secondary" data-turn="right">오른쪽 보기</button><button type="button" class="button secondary" data-turn="reset">시점 초기화</button></fieldset>
      <p class="micro-copy">도형을 드래그하거나, 화면에 초점을 두고 방향키로 시점을 바꿉니다. Home: 시점 초기화.</p></div>
    </div>
    <aside class="revolution-facts" aria-label="회전체 성질과 단면"><h3 id="revolution-name">원기둥</h3><dl><dt>돌리는 평면</dt><dd id="generating-plane"></dd><dt>회전축</dt><dd id="generating-axis"></dd><dt>평면인 밑면</dt><dd id="revolution-bases"></dd></dl><p id="revolution-property"></p>
      <div class="section-preview"><label for="section-direction">단면을 예상하고 비교하기</label><select id="section-direction"><option value="perpendicular">회전축에 수직 · 중간 높이</option><option value="axial">회전축을 포함 · 중앙</option></select><div id="section-diagram"></div><p id="section-description"></p><small>완성된 입체의 단면을 나타낸 2D 도식입니다. 부분 회전의 임시 경계면과 구분하세요.</small></div>
    </aside>
  </div>
  <p class="workbench-caption">화면의 작은 곡면 조각은 표현을 위한 분할입니다. 실제 다면체의 면·모서리가 아닙니다.</p>
</section>`;
