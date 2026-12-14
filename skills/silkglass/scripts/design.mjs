// Use DESIGN.md as a reviewable, project-local record. Never infer approval.
import {readFile,writeFile,appendFile} from 'node:fs/promises'
import {join} from 'node:path'
const [mode,project,source,key]=process.argv.slice(2)
const file=join(project||'.','DESIGN.md')
const quote=JSON.stringify
if(mode==='draft'&&source&&key){
  const data=JSON.parse(await readFile(source,'utf8')).results.find(r=>r.key===key)
  if(!data)throw Error('Choose a capture key such as A-390')
  const {colors,spacing,radii,samples}=data.tokens
  const lines=['---','name: "Observed styles"','colors:']
  const opaque=Object.keys(colors).filter(c=>/^rgb\(\d+, \d+, \d+\)$/.test(c))
  const hex=c=>'#'+c.match(/\d+/g).map(n=>Number(n).toString(16).padStart(2,'0')).join('')
  opaque.forEach((c,i)=>lines.push('  swatch-'+(i+1)+': '+quote(hex(c))))
  if(!opaque.length)lines.pop()
  if(Object.keys(samples).length)lines.push('typography:')
  for(const [k,s] of Object.entries(samples)){
    const label=k.replace(/\W/g,'')
    lines.push('  '+label+':','    fontFamily: '+quote(s.fontFamily.split(',')[0].replace(/["']/g,'').trim()),'    fontSize: '+quote(s.fontSize))
  }
  for(const [name,values] of Object.entries({spacing,rounded:radii})){
    const steps=Object.keys(values).filter(v=>/^\d+(\.\d+)?px$/.test(v)).sort((a,b)=>parseFloat(a)-parseFloat(b))
    if(steps.length)lines.push(name+':',...steps.map((n,i)=>'  step-'+(i+1)+': '+quote(n)))
  }
  lines.push('---','','## Overview','','Draft from '+key+'. Check roles against source tokens before adopting these values.','','## Decisions','')
  await writeFile(file,lines.join('\n'),{flag:'wx'})
}else if(['approved','rejected'].includes(mode)&&source&&key){
  const original=await readFile(file,'utf8')
  const clean=s=>s.replace(/\s+/g,' ').trim()
  const line='- '+mode+' • '+clean(source)+' • '+clean(key)
  if(!original.split('\n').includes(line))await appendFile(file,(original.endsWith('\n')?'':'\n')+line+'\n')
}else throw Error('design.mjs draft PROJECT report.json A-390 | approved|rejected PROJECT "decision" "reason"')
console.log(file)
