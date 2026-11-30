import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

await mkdir('.qa', {recursive:true});
const browser = await chromium.launch({channel:'msedge',headless:true,timeout:20000});
const context = await browser.newContext({viewport:{width:1440,height:1100},deviceScaleFactor:1});
const page = await context.newPage();
const errors=[];
page.on('pageerror', e=>errors.push(e.message));
page.on('console', e=>{if(e.type()==='error') errors.push(e.text());});
const results=[];
try {
  await page.goto(process.env.QA_URL ?? 'http://127.0.0.1:5173', {waitUntil:'networkidle'});
  const model=page.locator('#model');
  const slider=page.locator('#fold');
  assert.equal(await slider.inputValue(),'0');
  for (const shape of [
    {id:'cube',name:'정육면체',faces:6,edges:12,vertices:8},
    {id:'cuboid',name:'직육면체',faces:6,edges:12,vertices:8},
    {id:'prism',name:'삼각기둥',faces:5,edges:9,vertices:6},
    {id:'pyramid',name:'사각뿔',faces:5,edges:8,vertices:5},
  ]) {
    await page.locator(`[data-shape=${shape.id}]`).click();
    assert.equal(await slider.inputValue(),'0');
    assert.equal(await page.locator('#solid-name').textContent(),shape.name);
    assert.equal(await page.locator('#face-count').textContent(),String(shape.faces));
    assert.equal(await page.locator('#edge-count').textContent(),String(shape.edges));
    assert.equal(await page.locator('#vertex-count').textContent(),String(shape.vertices));
    const flat=await page.locator('#model-faces').innerHTML();
    await slider.fill('50');
    const half=await page.locator('#model-faces').innerHTML();
    assert.notEqual(flat,half);
    await page.screenshot({path:`.qa/${shape.id}-half.png`,fullPage:true});
    await page.locator('#close-fold').click();
    await page.waitForFunction(()=>document.querySelector('#fold').value==='100');
    assert.equal(await page.locator('#model-faces polygon').count(),shape.faces);
    await page.screenshot({path:`.qa/${shape.id}-closed.png`,fullPage:true});
    await page.locator('#unfold').click();
    await page.waitForFunction(()=>document.querySelector('#fold').value==='0');
    await page.locator('#close-fold').click();
    await page.locator('#unfold').click();
    await page.locator('#close-fold').click();
    await page.waitForFunction(()=>document.querySelector('#fold').value==='100');
    results.push(`${shape.name}: select, data, 0/50/100%, interrupted animation PASS`);
  }
  await model.focus();
  const yaw=await model.getAttribute('data-yaw');
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await model.getAttribute('data-yaw'),yaw);
  await page.keyboard.press('+');
  assert.notEqual(await model.getAttribute('data-zoom'),'1');
  await page.keyboard.press('Home');
  assert.equal(await model.getAttribute('data-zoom'),'1');
  await slider.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  assert.equal(await slider.inputValue(),'1');
  for(const layer of ['faces','edges','vertices']){
    const button=page.locator(`#layer-${layer}`);
    const previous=await button.getAttribute('aria-pressed');
    await button.click();
    assert.notEqual(await button.getAttribute('aria-pressed'),previous);
    await button.click();
  }
  await page.locator('#layer-vertices').click();
  assert.ok(await page.locator('#model-faces circle[r="5"]').count()>0);
  await page.locator('#layer-vertices').click();
  await page.locator('#help-open').click();
  assert.equal(await page.locator('#help').evaluate(e=>e.open),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#help').evaluate(e=>e.open),false);
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'help-open');
  const beforeDrag = await model.getAttribute('data-yaw');
  const box = await model.boundingBox();
  assert.ok(box);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 20, {steps:6});
  await page.mouse.up();
  assert.notEqual(await model.getAttribute('data-yaw'), beforeDrag);
  results.push('keyboard, pointer drag, zoom/reset, layer toggles, dialog/Esc/focus PASS');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#close-fold').click();
  assert.equal(await slider.inputValue(),'100');
  await page.locator('[data-shape=cube]').click();
  for(const width of [1440,768,360]){
    await page.setViewportSize({width,height:1000});
    await page.screenshot({path:`.qa/viewport-${width}.png`,fullPage:true});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    const metrics=await page.evaluate(()=>{
      const svg=document.querySelector('#model');const b=svg.viewBox.baseVal;
      const box=document.querySelector('#model-faces').getBBox();
      return {left:box.x>=b.x, right:box.x+box.width<=b.x+b.width, top:box.y>=b.y,bottom:box.y+box.height<=b.y+b.height};
    });
    assert.ok(Object.values(metrics).every(Boolean),`model clipping at ${width}`);
    await model.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.locator('#zoom-in').click();
    results.push(`${width}px: layout overflow and model bounds PASS`);
  }
  const offlineContext = await browser.newContext({javaScriptEnabled:false});
  const offlinePage = await offlineContext.newPage();
  await offlinePage.goto(process.env.QA_URL ?? 'http://127.0.0.1:5173');
  assert.ok(await offlinePage.locator('noscript img').isVisible());
  assert.equal(await offlinePage.locator('noscript img').evaluate(e=>e.complete && e.naturalWidth>0),true);
  await offlineContext.close();
  results.push('JavaScript disabled: static net/solid diagram and facts PASS');
  const accessibility=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  await writeFile('.qa/accessibility.json',JSON.stringify(accessibility.violations,null,2));
  results.push(`axe WCAG A/AA: ${accessibility.violations.length} violations`);
  assert.deepEqual(errors,[]);
  results.push('browser errors: 0');
  await writeFile('.qa/results.json',JSON.stringify({results,errors,accessibility:accessibility.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))},null,2));
  console.log(results.join('\n'));
  assert.equal(accessibility.violations.length,0);
} finally { await browser.close(); }
