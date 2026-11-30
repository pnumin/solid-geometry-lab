import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
await mkdir('.qa',{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1100}});
const page=await context.newPage();const errors=[];const results=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto(process.env.QA_URL??'http://127.0.0.1:5173',{waitUntil:'networkidle'});
 for(const [id,name,axial] of [['cylinder','원기둥','직사각형'],['cone','원뿔','이등변삼각형'],['sphere','구','원']]){
  await page.locator(`[data-revolution=${id}]`).click();
  assert.equal(await page.locator('#sweep-angle').inputValue(),'0');
  assert.equal(await page.locator('#revolution-name').textContent(),name);
  for(const angle of [0,90,180,360]){
   await page.locator(`[data-angle="${angle}"]`).click();
   assert.equal(await page.locator('#sweep-angle').inputValue(),String(angle));
   assert.equal(await page.locator('#sweep-value').textContent(),`${angle}°`);
   assert.ok(!(await page.locator('#revolution-mesh').innerHTML()).includes('NaN'));
  }
  await page.locator('#section-direction').selectOption('axial');
  assert.ok((await page.locator('#section-description').textContent()).includes(axial));
  await page.locator('#section-direction').selectOption('perpendicular');
  assert.ok((await page.locator('#section-description').textContent()).includes('원'));
  await page.locator('#revolutions').screenshot({path:`.qa/revolution-${id}.png`});
  results.push(`${name}: 0/90/180/360 degrees, profile, cross sections PASS`);
 }
 const model=page.locator('#revolution-model');await model.focus();
 const yaw=await model.getAttribute('data-yaw');await page.keyboard.press('ArrowRight');
 assert.notEqual(await model.getAttribute('data-yaw'),yaw);
 assert.equal(await page.locator('#sweep-angle').inputValue(),'360');
 await page.locator('#sweep-angle').fill('123');assert.equal(await page.locator('#sweep-value').textContent(),'123°');
 await page.locator('[data-revolution=cone]').click();assert.equal(await page.locator('#sweep-angle').inputValue(),'0');
 const submit=page.getByRole('button',{name:'설명 정리하고 점검하기'});
 await submit.click();assert.equal(await page.locator('#explanation-form').evaluate(e=>e.checkValidity()),false);
 const fields=['#poly-explanation','#revolution-explanation','#comparison-explanation'];
 for(const field of fields)await page.locator(field).fill('   ');
 await submit.click();assert.equal(await page.locator('#explanation-form').evaluate(e=>e.checkValidity()),false);
 const responses=['정육면체의 면은 정사각형 6개입니다. 접어 보니 같은 번호의 면이 유지되었습니다.','직사각형을 한 변 둘레로 360도 돌리면 원기둥입니다. 중앙 단면은 직사각형입니다.','정육면체는 평면만으로, 원기둥은 곡면도 포함합니다. <img src=x onerror=alert(1)>'];
 for(let i=0;i<fields.length;i++)await page.locator(fields[i]).fill(responses[i]);
 await submit.click();assert.ok(await page.locator('#explanation-summary').isVisible());
 assert.equal(await page.locator('#explanation-summary img').count(),0);
 const event=page.waitForEvent('download');await page.locator('#download-explanation').click();
 const download=await event;await download.saveAs('.qa/explanation-download.txt');
 const text=await readFile('.qa/explanation-download.txt','utf8');
 for(const response of responses)assert.ok(text.includes(response));
 await page.locator(fields[0]).fill('새로운 관찰');assert.ok(await page.locator('#download-explanation').isDisabled());
 assert.equal(await page.locator('#explanation-summary').isVisible(),false);
 await page.locator('summary').click();assert.ok(await page.locator('.reference-explanation').getAttribute('open')!==null);
 for(const box of await page.locator('.self-check input').all())await box.check();
 results.push('writing: empty/whitespace validation, safe text, edit invalidation, actual download and self-check PASS');
 const violations=[];
 for(const width of [1440,768,360]){
  await page.setViewportSize({width,height:1000});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('#revolutions').screenshot({path:`.qa/curriculum-${width}.png`});
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  violations.push(...audit.violations.map(v=>({width,id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));
 }
 await writeFile('.qa/curriculum-results.json',JSON.stringify({results,errors,violations},null,2));
 console.log(JSON.stringify({results,errors,violations},null,2));
 assert.deepEqual(errors,[]);assert.deepEqual(violations,[]);
}finally{await browser.close();}
