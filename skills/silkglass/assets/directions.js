const hero=document.querySelector('.direction')
const views=hero.querySelectorAll('[data-style]')
function selectDesign(name){
  hero.dataset.design=name
  for(const view of views)view.setAttribute('aria-pressed',String(view.dataset.style===name))
}
for(const view of views)view.onclick=()=>selectDesign(view.dataset.style)
if(location.hash==='#lake')selectDesign('lake')
const brief=hero.querySelector('#task-text')
const copyTask=hero.querySelector('#copy-task')
const note=hero.querySelector('#task-status')
brief.oninput=()=>{
  copyTask.disabled=!brief.value.trim()
  if(!note.querySelector('a'))note.textContent=copyTask.disabled?'Enter a design brief.':'Paste into Codex with Silkglass installed.'
}
copyTask.onclick=async()=>{
  const value=brief.value.trim()
  if(!value)return
  try{
    await navigator.clipboard.writeText(value)
    if(value===brief.value.trim())note.textContent='Copied. Paste into Codex.'
  }catch{
    brief.focus()
    brief.select()
    note.textContent='Copy the selected text manually.'
  }
}
