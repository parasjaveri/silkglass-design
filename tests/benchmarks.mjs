// Fixed tasks against the real fixtures. With no arguments run Chromium at three widths.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import {tasks} from './journeys.mjs'
const require=createRequire(resolve('skills/silkglass/package.json'))
const engines=require('playwright')
const {expect}=require('playwright/test')
const args=process.argv.slice(2)
const base=process.env.SILKGLASS_TEST_URL || pathToFileURL(resolve('.')+'/').href
const out=resolve(process.env.SILKGLASS_RESULTS||'test-results',String(Date.now()))
await mkdir(out,{recursive:true})
console.log('Evidence:',out)
const results=[]
for(const engine of args.length?args:['chromium']){
 const browser=await engines[engine].launch()
 try{
  for(const width of [320,390,1440]){
   for(const [name,run] of Object.entries(tasks)){
    const viewport={width,height:width===1440?900:844}
    const context=await browser.newContext({viewport,hasTouch:width<=390,reducedMotion:width===390?'reduce':'no-preference'})
    const page=await context.newPage()
    const errors=[]
    page.setDefaultTimeout(6500)
    page.on('pageerror',e=>errors.push(e.message))
    const prefix=engine+'-'+width+'-'+name
    const row={engine,width,name,states:[],status:'fail'}
    const capture=async state=>{
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      if(overflow>1)throw Error(state+' overflows by '+overflow+'px')
      await page.screenshot({path:join(out,prefix+'-'+state+'.png'),caret:'hide'})
      row.states.push(state)
    }
    try{
      await page.goto(new URL(name==='player'?'demo/index.html':'benchmarks/'+name+'.html',base).href,{timeout:45000})
      await capture('start')
      await run({page,expect,capture,width})
      if(errors.length)throw Error(errors.join(', '))
      row.status=row.states.includes('wav-fallback')?'fallback':'pass'
    }catch(err){
      row.error=err.message.slice(0,480)
      await page.screenshot({path:join(out,prefix+'-failure.png')}).catch(()=>{})
      console.error(prefix,row.error)
      process.exitCode=1
    }finally{await context.close()}
    results.push(row)
    await writeFile(join(out,'results.json'),JSON.stringify(results,null,2)+'\n')
   }
   console.log(engine,width,results.slice(-6).map(r=>r.name+' '+r.status).join(', '))
  }
 }finally{await browser.close()}
}
