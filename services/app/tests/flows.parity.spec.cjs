const {test,expect,button,title,front,back,welcome,hello,destinations,shot,discover,settled}=require('./fixture.cjs')

test('gate validates and truthy dev bypasses with posters; cards scroll and expand',async({page:p})=>{
  await p.goto('/?dev'); await expect(title(p,hello)).toBeVisible();await expect(button(p,'Discover')).toBeVisible();await shot(p,'gate-front')
  await button(p,'Discover').click(); expect(await p.locator('#name').evaluate(e=>e.validity.valueMissing)).toBe(true)
  await p.locator('#name').fill('Parity'); await p.locator('#email').fill('no-at'); await button(p,'Discover').click();expect(await p.locator('#email').evaluate(e=>e.validity.typeMismatch)).toBe(true)
  await p.goto('/?dev=0'); await settled(p); await expect(button(p,'Discover')).toHaveCount(0); await expect(p.locator('video')).toHaveCount(2)
  await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=2 && v.paused && v.currentTime===0))
  await shot(p,'home-back',{fullPage:true}); await p.getByText('TLG',{exact:true}).click()
  await p.waitForFunction(()=>Math.abs(document.documentElement.scrollHeight-innerHeight-scrollY)<=2)
  const details=p.getByText(/Detailed reporting for affiliate/); await expect(details).toBeInViewport(); await shot(p,'expanded',{fullPage:true})
  const links=await p.locator('#footer a').evaluateAll(a=>a.map(e=>e.getAttribute('href'))); expect(links).toEqual(['https://www.instagram.com/nextofblake',expect.stringMatching(/^sms:\+\d+$/),'mailto:blake@leadmaxmedia.com'])
})
test('normal discover previews same video through flip; click-away pauses',async({page:p})=>{
  await discover(p);const video=p.locator('video').first();const original=await video.elementHandle();await settled(p)
  await expect.poll(()=>video.evaluate(v=>!v.paused && !v.muted && v.currentTime>0.5)).toBe(true)
  expect(await video.evaluate((v,first)=>v===first,original)).toBe(true); await title(p,welcome).click(); await expect.poll(()=>video.evaluate(v=>v.paused)).toBe(true)
  await p.getByText('Are You Mobile First?',{exact:true}).locator('..').click();await expect.poll(()=>video.evaluate(v=>!v.paused)).toBe(true)
  await video.evaluate(v=>{v.currentTime=v.duration-0.2});await expect.poll(()=>video.evaluate(v=>v.paused && v.currentTime===0)).toBe(true)
})
test('intro greeting, paused decoded frame and native ended to home',async({page:p})=>{
  await discover(p,'/intro'); const v=p.locator('video[autoplay]');await expect(v).toHaveCount(1)
  await expect.poll(()=>v.evaluate(v=>v.readyState>=2)).toBe(true); await v.evaluate(async v=>{v.pause();await new Promise(resolve=>{v.addEventListener('seeked',resolve,{once:true});v.currentTime=1})})
  await expect(title(p,'Greetings, Parity User')).toBeVisible(); await p.evaluate(()=>window.scrollTo(0,0)); await shot(p,'intro',{fullPage:true});
  await v.evaluate(async v=>{v.currentTime=v.duration-0.2;await v.play()});await settled(p);await expect(v).toHaveCount(0)
})
for(const [cta,heading,url] of [['Free','Fill out Google Form','https://forms.gle/XqWpT4wn9US76GFh9'],['Book',"Okay, let's schedule",'https://calendly.com/leadmaxmedia/15min?name=Parity%20User&email=parity+case@example.invalid']]) {
 test(cta+' waits, types, flips and attempts exact blocked destination',async({page:p})=>{
  await discover(p);await settled(p); const b=button(p,cta);await b.click(); await expect(b).toHaveCount(0)
  if(cta==='Free')await expect(title(p,'Tailored analysis in 48hr')).toBeVisible();
  await expect(title(p,heading)).toBeVisible();await expect.poll(()=>destinations.get(p)).toEqual([url]);await expect(back(p)).toHaveCount(0);await shot(p,cta.toLowerCase()+'-before-navigation');
 })
}
