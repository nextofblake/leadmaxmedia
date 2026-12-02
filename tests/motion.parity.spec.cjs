const {test,expect,button,front,back,settled}=require('./fixture.cjs')
const fs=require('node:fs'), path=require('node:path')
// Sample rendered properties, not class names or framework transition events.
function observe(){
 const samples=[];const n=x=>Math.round(x*100)/100
 function step(t){
  const app=document.querySelector('#app'), profile=document.querySelector('img[alt="Front Image"],img[alt="LxM Logo Active"]')
  const home=document.querySelector('#footer')?.parentElement
  const measure=e=>{if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return [n(+s.opacity),n(r.width),n(r.height),s.transform==='none' ? 1 : n(new DOMMatrix(s.transform).m11),s.transform==='none'?0:n(new DOMMatrix(s.transform).m42)]}
  samples.push({t:n(t),views:app?.children.length||0,view:measure(profile?.closest('#app > *')),form:measure(document.querySelector('form')),home:measure(home),size:measure(profile?.parentElement?.parentElement)?.[1],front:measure(document.querySelector('img[alt="Front Image"]')?.parentElement),back:measure(document.querySelector('img[alt="LxM Logo Active"]')?.parentElement),text:document.querySelector('h2')?.textContent||''});window.frameHandle=requestAnimationFrame(step)
 }window.framesSeen=samples;requestAnimationFrame(step)
}
const directory=info=>path.join(__dirname,'evidence',info.project.name)
test('real-clock profile slice: fade, typing, rise, shrink and keyed flip',async({page:p},info)=>{
 await p.addInitScript(observe);await p.goto('/');await p.locator('#name').fill('Parity');await p.locator('#email').fill('qa@example.invalid');
 await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('form')).opacity)===1);await button(p,'Discover').click();await settled(p)
 const rows=await p.evaluate(()=>{cancelAnimationFrame(window.frameHandle);return window.framesSeen});
 // Normalize time to first rendered frame of each transition; matrix components are unitless.
 function series(key,prop,ends){
   const a=rows.findIndex(r=>r[key]!==null && r[key]!==undefined && (key!=='size'||r.home));expect(a,key+' appears').toBeGreaterThanOrEqual(0)
   const b=rows.findIndex((r,i)=>i>a && ends(r)); expect(b,key+' finishes').toBeGreaterThan(a)
   const seg=rows.slice(a,b+1),first=seg[0].t,duration=seg.at(-1).t-first
   const get=r=>key==='size'?r.size:r[key][prop];const at=f=>get(seg.reduce((a,r)=>Math.abs(r.t-first-duration*f)<Math.abs(a.t-first-duration*f)?r:a))
   return {duration:Math.round(duration),start:at(0),mid:at(.5),end:at(1)}
 }
 const metrics={fade:series('view',0,r=>r.view?.[0]===1),cta:series('form',0,r=>r.form?.[0]===1),rise:series('home',4,r=>r.home?.[4]===0),shrink:series('size',0,r=>r.size===120),flip:series('back',3,r=>r.back && !r.front)}
 expect(rows.some(r=>r.views===2 && r.view?.[0]>0 && r.view[0]<1)).toBeTruthy();expect(rows.some(r=>r.front && r.back && r.back[3]<0)).toBeTruthy();expect(rows.find(r=>r.form).text).toBe('Hello, I am Blake Alan');expect(rows.find(r=>r.back).text).toBe('Welcome to LeadMaxMedia');
 const texts=rows.map(r=>r.text);expect(texts).toContain('Hello, I');expect(texts).toContain('Welcome');expect(rows.find(r=>r.home).form).toBeNull()
 const evidence={metrics,samples:rows.filter((r,i)=>!i||i%4===0||i===rows.length-1)};const out=info.outputPath('motion.json');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(evidence));await info.attach('rendered-motion',{path:out,contentType:'application/json'})
 const dir=directory(info);const reference=path.join(dir,'motion-'+info.repeatEachIndex+'.json')
 if(process.env.PARITY_MODE==='baseline'){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(reference,JSON.stringify(evidence)+'\n')}
 else {
   const runs=fs.readdirSync(dir).filter(n=>/^motion-\d+\.json$/.test(n)).map(n=>JSON.parse(fs.readFileSync(path.join(dir,n))).metrics);expect(runs.length).toBeGreaterThanOrEqual(3)
   for(const [k,m] of Object.entries(metrics))for(const [field,v] of Object.entries(m)){
     const observed=runs.map(run=>run[k][field]);const extra=field==='duration'?34:field==='mid'?(k==='rise'?Math.abs(m.start)*.08:k==='shrink'?8:.12):.03;
     expect(v,k+'.'+field).toBeGreaterThanOrEqual(Math.min(...observed)-extra);expect(v,k+'.'+field).toBeLessThanOrEqual(Math.max(...observed)+extra)
   }
 }
})
test('rapid spin and resize settle without removing current face',async({page:p})=>{
 await p.goto('/');await button(p,'Discover').waitFor();await front(p).click();await back(p).waitFor({state:'attached'});await p.setViewportSize({width:p.viewportSize().width-25,height:p.viewportSize().height});
 // Dispatch on the shared image container during the first exit, not after Playwright auto-waits for stability.
 await back(p).evaluate(img=>img.parentElement.parentElement.click());await p.waitForFunction(()=>document.querySelectorAll('img[alt="LxM Logo Active"]').length===0 && !document.getAnimations().some(a=>a.effect?.target?.querySelector('img')));
 await expect(front(p)).toHaveCount(1);await front(p).click();await expect(back(p)).toHaveCount(1);await expect(back(p)).toHaveCount(0);await expect(front(p)).toHaveCount(1)
})
