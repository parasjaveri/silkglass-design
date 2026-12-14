// Copy into an app with Motion installed. All recipes return a cancellation function.
import {animate,stagger} from 'motion'
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const noop=()=>{}
export function enter(elements){
  const items=Array.from(elements)
  if(!items.length||still())return noop
  const anim=animate(items,{opacity:[0,1],y:[8,0]},{duration:.22,delay:stagger(Math.min(.045,.2/items.length)),ease:'easeOut'})
  return ()=>anim.cancel()
}
export function revealText(el){
  if(still())return noop
  const anim=animate(el,{clipPath:['inset(0 100% 0 0)','inset(0 0% 0 0)']},{duration:.32,ease:'easeOut'})
  return ()=>anim.cancel()
}
export function moveIndicator(el,x){
  const anim=animate(el,{x},still()?{duration:0}:{type:'spring',stiffness:410,damping:36})
  return ()=>anim.stop()
}
export function tilt(el){
  if(still()||!matchMedia('(hover:hover)').matches)return noop
  let anim
  const move=(x,y)=>{
    anim?.stop()
    anim=animate(el,{rotateX:x,rotateY:y},{type:'spring',stiffness:245,damping:28})
  }
  const track=e=>{
    const r=el.getBoundingClientRect()
    if(r.width&&r.height)move((.5-(e.clientY-r.top)/r.height)*9,((e.clientX-r.left)/r.width-.5)*9)
  }
  const reset=()=>move(0,0)
  const original=el.style.transform
  el.addEventListener('pointermove',track)
  el.addEventListener('pointerleave',reset)
  return ()=>{el.removeEventListener('pointermove',track);el.removeEventListener('pointerleave',reset);anim?.cancel();el.style.transform=original}
}
// Attach to an existing 3D renderer with an absolute seconds uniform.
export function scene(canvas,render){
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  let frame, visible=false
  const tick=ms=>{render(ms/1000);frame=requestAnimationFrame(tick)}
  function update(){
    cancelAnimationFrame(frame)
    if(!visible||document.hidden)return
    if(media.matches)render(0)
    else frame=requestAnimationFrame(tick)
  }
  const obs=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()})
  obs.observe(canvas)
  media.addEventListener('change',update)
  document.addEventListener('visibilitychange',update)
  return ()=>{obs.disconnect();cancelAnimationFrame(frame);media.removeEventListener('change',update);document.removeEventListener('visibilitychange',update)}
}
// GLSL helper for the vertex stage of an existing dense mesh. Start with a low amplitude.
export const rippleGLSL='vec3 ripple(vec3 p, vec3 n, float t, float strength){ return p + n * (sin(p.x*5.0+t)*cos(p.y*4.0-t*0.7)*strength); }'
