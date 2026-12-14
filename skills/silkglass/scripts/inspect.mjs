// Run against trusted local prototypes. Screenshots and measurements stay in the chosen directory.
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'
import { parseArgs } from 'node:util'
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const {positionals,values:v}=parseArgs({allowPositionals:true,options:{
  out:{type:'string'},baseline:{type:'string'},dark:{type:'boolean'},
  widths:{type:'string',default:'390,1440'}, budget:{type:'string'},ready:{type:'string'}
}})
const widths=[...new Set(v.widths.split(',').map(Number))]
if (!v.out || positionals.length<1 || positionals.length>2 || widths.length>8 ||
    widths.some(w=>!Number.isInteger(w)||w<240||w>3840) || (v.baseline && positionals.length!==1))
  throw Error('node scripts/inspect.mjs <local HTML or localhost URL> [alternative] --out NEW_FOLDER [--dark] [--baseline PREVIOUS_FOLDER] [--widths 390,1440] [--budget file.json] [--ready selector]')
const targets=await Promise.all(positionals.map(async p=>{
  if (/^https?:/i.test(p)) {
    const u=new URL(p)
    if(!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password) throw Error('Use a local preview')
    return u.href
  }
  const fragment=p.indexOf('#'),hash=fragment<0?'':p.slice(fragment)
  if(fragment>=0)p=p.slice(0,fragment)
  if(!/\.html?$/i.test(p)||!(await stat(p)).isFile())throw Error('Expected a local HTML file')
  return pathToFileURL(resolve(p)).href+hash
}))
const limits={loadMs:3000,bytes:2000000,cls:.1,changedPercent:.25}
if(v.budget){
  const input=JSON.parse(await readFile(v.budget,'utf8'))
  if(!input || Array.isArray(input)||typeof input!=='object') throw Error('Expected a budget object')
  for(const [key,value] of Object.entries(input)){
    if(!Object.hasOwn(limits,key)||!Number.isFinite(value)||value<0)throw Error('Invalid budget '+key)
    limits[key]=value
  }
}
const out=resolve(v.out),theme=v.dark?'dark':'light'
const baseline=v.baseline && JSON.parse(await readFile(join(v.baseline,'report.json'),'utf8'))
if(baseline && (baseline.theme!==theme||baseline.directions!==1||baseline.format!==1))
  throw Error('Use a single-direction baseline in the same theme')
await mkdir(out)
const report={format:1,theme,directions:targets.length,limits,results:[]}
const browser=await chromium.launch()
try{
  if(baseline && baseline.chromium!==browser.version())throw Error('Baseline uses another Chromium version')
  report.chromium=browser.version()
  for(const [i,url] of targets.entries())for(const width of widths){
    const direction=i?'B':'A',key=direction+'-'+width,height=width<600?844:900
    const context=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'})
    const page=await context.newPage(),flags=[]
    page.setDefaultTimeout(15000)
    page.on('pageerror',()=>flags.push('script error'))
    page.on('response',r=>{if(r.status()>=400)flags.push('HTTP '+r.status())})
    page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED') flags.push('failed '+r.resourceType())})
    await page.addInitScript(()=>{
      window.__sgShift=0
      new PerformanceObserver(list=>{
        for(const e of list.getEntries())if(!e.hadRecentInput)window.__sgShift+=e.value
      }).observe({type:'layout-shift',buffered:true})
    })
    await page.goto(url,{waitUntil:'load'})
    if(v.ready)await page.locator(v.ready).first().waitFor()
    await page.evaluate(()=>document.fonts.ready.then(()=>true))
    await page.waitForTimeout(300)
    const snap=async(fullPage,name)=>page.screenshot({path:join(out,key+name+'.png'),animations:'disabled',caret:'hide',fullPage})
    await snap(false,'')
    const screen=await snap(true,'-full')
    const data=await page.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0]
      const resources=[nav,...performance.getEntriesByType('resource')]
      const freq=items=>Object.fromEntries(Object.entries(items.reduce((counts,item)=>{
        counts[item]=(counts[item]||0)+1
        return counts
      },Object.create(null))).sort((a,b)=>b[1]-a[1]).slice(0,12))
      const els=Array.from(document.querySelectorAll('body,body *')).filter(e=>e.getClientRects().length && getComputedStyle(e).visibility==='visible').slice(0,3000)
      const styles=els.map(e=>getComputedStyle(e))
      const type=s=>({fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight})
      const sample=selector=>{
        const el=els.find(e=>e.matches(selector))
        if(!el)return null
        const s=getComputedStyle(el)
        return {...type(s),color:s.color,background:s.backgroundColor,padding:s.padding,radius:s.borderRadius}
      }
      return {overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
        loadMs:Math.round(nav.loadEventEnd),cls:+window.__sgShift.toFixed(4),
        bytes:resources.reduce((n,e)=>n+e.encodedBodySize,0),
        unmeasured:resources.filter(e=>!e.encodedBodySize).length,
        tokens:{colors:freq(styles.flatMap(s=>[s.color,s.backgroundColor]).filter(c=>c!=='rgba(0, 0, 0, 0)')),
          type:freq(styles.map(s=>s.fontSize+' '+s.fontWeight+' '+s.fontFamily)),
          spacing:freq(styles.flatMap(s=>[s.paddingLeft,s.paddingTop,s.rowGap,s.marginBottom]).filter(v=>v!=='0px'&&v!=='normal')),
          radii:freq(styles.map(s=>s.borderRadius)),
          samples:Object.fromEntries(['body','h1','h2','p','a','button','input','[role=dialog]'].map(n=>[n,sample(n)]).filter(x=>x[1]))}}
    })
    if(url.startsWith('file:')) data.bytes=Math.max(data.bytes,(await stat(new URL(url))).size)
    if(data.overflow>1)flags.push('horizontal overflow')
    for(const k of ['loadMs','bytes','cls']) if(data[k]>limits[k])flags.push(k+' budget')
    const ax=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
    const accessibility=ax.violations.map(r=>({rule:r.id,impact:r.impact,help:r.helpUrl,targets:r.nodes.map(n=>n.target)}))
    const manual=ax.incomplete.map(r=>r.id)
    if(accessibility.length)flags.push('axe violations')
    let diff
    if(baseline){
      if(!baseline.results.some(r=>r.key===key && r.height===height))throw Error('Missing matching viewport '+key)
      const a=PNG.sync.read(await readFile(join(v.baseline,key+'-full.png'))),b=PNG.sync.read(screen)
      if(a.width!==b.width||a.height!==b.height){flags.push('page dimensions changed');diff={sizeChanged:true}}
      else{
        const d=new PNG({width:a.width,height:a.height})
        const changed=pixelmatch(a.data,b.data,d.data,a.width,a.height,{threshold:.1})
        diff={changedPercent:100*changed/(a.width*a.height),pixels:changed}
        if(diff.changedPercent>limits.changedPercent)flags.push('visual change')
        await writeFile(join(out,key+'-diff.png'),PNG.sync.write(d))
      }
    }
    report.results.push({key,width,height,...data,accessibility,manual,diff,flags})
    console.log(key, flags.join(', ')||'no automated flags')
    await context.close()
  }
}finally{await browser.close()}
await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n')
const rows=report.results.map(r=>'<article><h2>'+r.key+' · '+r.flags.length+' flags</h2><p>'+r.loadMs+' ms load · '+r.bytes+' measured bytes · '+r.accessibility.length+' axe rules flagged</p><a href="'+r.key+'-full.png"><img src="'+r.key+'.png" alt="First viewport '+r.key+'"></a><p>'+r.flags.join(' · ')+'</p>'+(r.diff?.pixels!=null?'<a href="'+r.key+'-diff.png">View changes</a>':'')+'</article>')
await writeFile(join(out,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Silkglass review</title><style>body{font:16px system-ui;color:#242520;background:#f6f5ef;margin:4%}img{width:100%;max-height:80vh;object-fit:contain;object-position:left top}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:2rem}a{color:inherit}</style><h1>Silkglass review</h1><p>Open any image for the full page. <a href="report.json">Measurements and tokens</a></p><main>'+widths.map(w=>rows.filter((_,i)=>report.results[i].width===w).join('')).join('')+'</main></html>')
if(report.results.some(r=>r.flags.length))process.exitCode=1
