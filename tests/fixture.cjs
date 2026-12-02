const { test, expect } = require('@playwright/test')
const button = (p,name)=>p.getByRole('button',{name,exact:true})
const title = (p,text)=>p.getByRole('heading',{name:text,exact:true})
const front = p=>p.getByAltText('Front Image')
const back = p=>p.getByAltText('LxM Logo Active')
const welcome = 'Welcome to LeadMaxMedia'
const hello = 'Hello, I am Blake Alan'
const destinations = new WeakMap()
test.beforeEach(async ({context,page,baseURL})=>{
  const nav=[]; destinations.set(page,nav)
  await context.routeWebSocket('**/*',ws=>ws.close())
  await context.route('**/*',route=>{
    const r=route.request(), url=new URL(r.url())
    if(url.origin!==baseURL || !['GET','HEAD'].includes(r.method())) {
      if(r.isNavigationRequest()) nav.push(r.url())
      // A synthetic HTTP 204 cancels a top-level navigation without replacing the document.
      return r.isNavigationRequest()?route.fulfill({status:204}):route.abort()
    }
    if(['/gtag.js','/gtag-script.js'].includes(url.pathname)) return route.fulfill({status:200,contentType:'text/javascript',body:''})
    return route.continue()
  })
})
async function shot(page,name,options={}) {
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getAttribute('src') && new URL(i.src).origin===location.origin).map(i=>i.decode()))})
  await expect(page).toHaveScreenshot(name+'.png',options)
}
async function discover(p,path='/') {
  await p.goto(path); await expect(title(p,hello)).toBeVisible()
  await p.locator('#name').fill('Parity User');await p.locator('#email').fill('parity+case@example.invalid'); await button(p,'Discover').click()
}
async function settled(p){await expect(title(p,welcome)).toBeVisible(); await expect(back(p)).toHaveCount(1); await expect(front(p)).toHaveCount(0)}
module.exports={test,expect,button,title,front,back,welcome,hello,destinations,shot,discover,settled}
