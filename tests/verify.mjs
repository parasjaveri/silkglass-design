import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdtemp,readFile,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {review,artwork} from '../skills/silkglass/scripts/studio.mjs'
const root=resolve('skills/silkglass')
const require=createRequire(join(root,'package.json'))
const {MockLanguageModelV3,MockImageModelV3}=await import(pathToFileURL(require.resolve('ai/test')))
const {chromium}=require('playwright')
const dir=await mkdtemp(join(tmpdir(),'silkglass-'))
console.log('Local test results',dir)
const path=n=>join(dir,n)
function run(code,script,...args){
  const p=spawnSync(process.execPath,[join(root,'scripts',script+'.mjs'),...args],{encoding:'utf8',env:{...process.env,AI_GATEWAY_API_KEY:''}})
  assert.equal(p.status,code,p.stdout+'\n'+p.stderr)
}
const json=async n=>JSON.parse(await readFile(path(n),'utf8'))
const pageFile=path('check.html')
const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>Store</title><main><h1>Tea</h1><button>Order</button></main></html>'
await writeFile(pageFile,html)
run(0,'inspect',pageFile,'--out',path('good'),'--widths','390')
run(0,'inspect',pageFile,'--out',path('same'),'--baseline',path('good'),'--widths','390')
assert.equal((await json('same/report.json')).results[0].diff.pixels,0)
run(0,'design','draft',dir,path('good/report.json'),'A-390')
run(1,'design','draft',dir,path('good/report.json'),'A-390')
for(let i=0;i<2;i++)run(0,'design','approved',dir,'Keep order button','Main action')
assert.equal((await readFile(path('DESIGN.md'),'utf8')).split('Keep order button').length,2)
await writeFile(pageFile,html.replace('<main>','<main style="background:tomato;width:990px">').replace('Order',''))
await writeFile(path('budget.json'),'{"bytes":10}')
run(1,'inspect',pageFile,'--out',path('bad'),'--baseline',path('good'),'--widths','390','--budget',path('budget.json'))
const result=(await json('bad/report.json')).results[0]
assert(result.flags.includes('bytes budget') && result.overflow>0 && result.diff.sizeChanged)
assert(result.accessibility.some(x=>x.rule==='button-name'))
await writeFile(pageFile,html.replace('<main>','<main style="background:orange">'))
run(1,'inspect',pageFile,'--out',path('different'),'--baseline',path('good'),'--widths','390')
assert((await json('different/report.json')).results[0].diff.pixels>0)
run(1,'inspect','https://example.org/','--out',path('remote'))
console.log('PASS visual regression, budgets, overflow, axe and project memory')
// A visually correct first frame can still quote the wrong price after a change.
const plans=path('plans.html')
const htmlPlans=(await readFile('benchmarks/plans.html','utf8'))
  .replace('<link href="style.css" rel="stylesheet">','<style>'+await readFile('benchmarks/style.css','utf8')+'</style>')
  .replace('../skills/silkglass/assets/mark.svg',pathToFileURL(join(root,'assets/mark.svg')).href)
  .replace('valid?due:',"valid?(year?due:'€480 per year'):")
await writeFile(plans,htmlPlans)
run(0,'inspect',plans,'--out',path('stale-start'),'--widths','390')
run(1,'inspect',plans,'--out',path('stale'),'--widths','390','--journey',resolve('tests/journeys.mjs'))
const stale=await json('stale/report.json')
assert.equal(stale.results.at(-1).key,'A-390-annual')
assert(stale.results.at(-1).flags.includes('journey failed'))
assert((await readFile(path('stale/A-390-failure.png'))).length>0)
console.log('PASS caught stale monthly price after a clean first frame')
const png=await readFile(path('good/A-390.png'))
const choice={choice:'tie',reason:'Same layout',observations:[],nextChange:'None',manualCheck:'Try checkout'}
const model=new MockLanguageModelV3({doGenerate:async args=>{
  assert.equal(args.prompt.find(m=>m.role==='user').content.filter(part=>part.type==='file'||part.type==='image').length,2)
  return {content:[{type:'text',text:JSON.stringify(choice)}],finishReason:{unified:'stop'},usage:{inputTokens:{total:1},outputTokens:{total:1}},warnings:[]}
}})
assert.deepEqual(await review(model,'Check this pair',[png,png]),choice)
const imageModel=new MockImageModelV3({doGenerate:async ({prompt})=>{
  assert.equal(prompt,'test cover')
  return {images:[png],warnings:[],response:{timestamp:new Date(),modelId:'test',headers:{}}}
}})
assert(Buffer.from(await artwork(imageModel,'test cover')).equals(png))
run(1,'studio','review','test','brief.txt','out.json','A.png','B.png')
run(1,'studio','art','test','brief.txt','image','--send')
console.log('PASS Vercel AI SDK structured review and art with mock providers, missing consent and missing key')
const browser=await chromium.launch()
try{
  const page=await browser.newPage({viewport:{width:390,height:844},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  for(const target of ['index.html','skills/silkglass/assets/directions.html']){
    await page.goto(pathToFileURL(resolve(target)).href)
    const field=page.locator('#task-text')
    await field.fill('Retain this brief')
    await page.locator('[data-style=lake]').press('Enter')
    assert.equal(await field.inputValue(),'Retain this brief')
    assert.equal(await page.locator('.direction').getAttribute('data-design'),'lake')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.locator('[data-style=blueprint]').press('Space')
    assert.equal(await field.inputValue(),'Retain this brief')
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await page.locator('#copy-task').click()
    assert(await field.evaluate(el=>el.selectionEnd-el.selectionStart===el.value.length))
    await field.fill('  ')
    assert(await page.locator('#copy-task').isDisabled())
  }
  await page.goto(pathToFileURL(resolve('demo/index.html')).href)
  const count=()=>page.locator('.track').evaluateAll(rows=>rows.filter(r=>r.getBoundingClientRect().bottom<=innerHeight && r.getBoundingClientRect().top>=0).length)
  const first=await count()
  await page.focus('a[href="#queue"]')
  await page.keyboard.press('Enter')
  await page.waitForSelector('body.queue')
  assert.equal(await count(),3)
  assert(first<3)
  console.log('Visible tracks at 390 × 844',first,'and',await count())
  await page.locator('.track').nth(2).click()
  await page.waitForFunction(()=>Number(document.querySelector('#seek').value)>.2)
  await page.locator('#play').click()
  await page.locator('#seek').press('ArrowRight')
  assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play')
  await page.locator('a[href="#sleeve"]').click()
  assert.equal(await page.locator('h1').innerText(),'Sundial')
  await page.addScriptTag({path:join(root,'node_modules/motion/dist/motion.js')})
  const motion=await readFile(join(root,'scripts/motion.mjs'),'utf8')
  await page.addScriptTag({content:'{'+motion.replace("from 'motion'","=window.Motion").replace("import ","const ").replaceAll('export ','')+
   ';window.recipes={enter,moveIndicator,revealText,tilt,scene,rippleGLSL}}'})
  await page.evaluate(()=>{
    const r=window.recipes,el=document.querySelector('h1')
    const stop=[r.enter([el]),r.revealText(el),r.moveIndicator(el,10),r.tilt(el),r.scene(document.querySelector('canvas'),()=>{})]
    stop.forEach(fn=>fn())
    const gl=document.createElement('canvas').getContext('webgl2')
    if(gl){
      const sh=gl.createShader(gl.VERTEX_SHADER)
      gl.shaderSource(sh,'#version 300 es\n'+r.rippleGLSL+'void main(){gl_Position=vec4(ripple(vec3(0.),vec3(1.),0.,.2),1.);}')
      gl.compileShader(sh)
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    }
  })
  assert.deepEqual(errors,[])
  console.log('PASS track selection and seeking, keyboard layout switch and motion helpers')
}finally{await browser.close()}
