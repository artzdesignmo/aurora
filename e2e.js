const { chromium } = require('playwright-core');
const path = require('path');
(async()=>{
  const dir=__dirname, url='file://'+path.join(dir,'index.html');
  const browser=await chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',args:['--no-sandbox']});
  let pass=0,fail=0; const ok=(n,c)=>{ c?pass++:fail++; console.log((c?'PASS':'FAIL')+' '+n); };
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url); await page.waitForTimeout(1600);
  ok('title', (await page.title()).includes('Aurora'));
  const m1=await page.evaluate(()=>window.__aurora.model());
  ok('model chance in range', m1.chance>=0&&m1.chance<=98);
  ok('oval edge sane', m1.ovalEdge>40&&m1.ovalEdge<70);
  // green pixels present
  const green=await page.evaluate(()=>{const c=document.getElementById('sky'),x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height).data;let g=0;for(let i=0;i<d.length;i+=16){if(d[i+1]>120&&d[i+1]>d[i]+40&&d[i+1]>d[i+2]+10)g++;}return g;});
  console.log('green px sample',green); ok('aurora green rendered',green>800);
  await page.screenshot({path:path.join(dir,'preview-main.png')});
  // Kp up -> chance/intensity up (Tromso)
  await page.evaluate(()=>{window.__aurora.loadState({loc:'tromso',kp:1,speed:350,density:4,bz:-2,moon:10});});
  const low=await page.evaluate(()=>window.__aurora.model());
  await page.evaluate(()=>{window.__aurora.loadState({loc:'tromso',kp:6,speed:350,density:4,bz:-2,moon:10});});
  const high=await page.evaluate(()=>window.__aurora.model());
  ok('higher Kp brighter', high.intensity>low.intensity);
  ok('oval moves equatorward', high.ovalEdge<low.ovalEdge);
  // south Bz couples more
  await page.evaluate(()=>window.__aurora.loadState({loc:'tromso',kp:4,speed:450,density:6,bz:8,moon:10}));
  const north=await page.evaluate(()=>window.__aurora.model());
  await page.evaluate(()=>window.__aurora.loadState({loc:'tromso',kp:4,speed:450,density:6,bz:-15,moon:10}));
  const south=await page.evaluate(()=>window.__aurora.model());
  ok('south Bz couples more', south.coupling>north.coupling*1.5);
  // moon dims chance
  await page.evaluate(()=>window.__aurora.loadState({loc:'tromso',kp:5,speed:450,density:6,bz:-6,moon:0}));
  const dark=await page.evaluate(()=>window.__aurora.model());
  await page.evaluate(()=>window.__aurora.loadState({loc:'tromso',kp:5,speed:450,density:6,bz:-6,moon:100}));
  const moonlit=await page.evaluate(()=>window.__aurora.model());
  ok('full moon lowers chance', moonlit.chance<dark.chance);
  // drawer + pro gate on locked location
  await page.evaluate(()=>window.__aurora.loadState({loc:'tromso',kp:4.7,speed:480,density:7,bz:-7,moon:15}));
  await page.click('#menuBtn'); await page.waitForTimeout(450);
  ok('drawer opens', await page.evaluate(()=>document.getElementById('drawer').classList.contains('show')));
  await page.screenshot({path:path.join(dir,'preview-drawer.png')});
  const chips=await page.$$('#locChips .chip');
  await chips[3].click(); await page.waitForTimeout(350);
  ok('pro location gated', await page.evaluate(()=>document.getElementById('mglProOverlay').classList.contains('open')&&window.__aurora.state.loc==='tromso'));
  await page.click('#mglProClose');
  // solar slider gated
  await page.evaluate(()=>{const el=document.getElementById('speedRange');el.value=700;el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForTimeout(250);
  ok('solar wind gated', await page.evaluate(()=>window.__aurora.state.speed===480&&document.getElementById('mglProOverlay').classList.contains('open')));
  await page.click('#mglProClose'); await page.click('#drawerClose');
  // mock pro via localStorage validated timestamp then reload
  await page.evaluate(()=>{localStorage.setItem('mgl-pro-key','OX1-TEST');localStorage.setItem('mgl-pro-validated-at',String(Date.now()));});
  await page.reload(); await page.waitForTimeout(900);
  ok('mock pro unlocked', await page.evaluate(()=>window.MGLPro.isPro()));
  await page.click('#menuBtn'); await page.waitForTimeout(400);
  const chips2=await page.$$('#locChips .chip'); await chips2[7].click(); await page.waitForTimeout(300);
  ok('pro location queenstown', await page.evaluate(()=>window.__aurora.state.loc==='queenstown'));
  const presets=await page.$$('#presetChips .chip'); await presets[3].click(); await page.waitForTimeout(300);
  ok('corona preset', await page.evaluate(()=>window.__aurora.state.corona===true));
  await page.evaluate(()=>window.__aurora.loadState({loc:'tromso',kp:6,speed:560,density:9,bz:-11,moon:0,corona:true})); await page.click('#drawerClose'); await page.waitForTimeout(900);
  await page.screenshot({path:path.join(dir,'preview-corona.png')});
  // PNG download
  const dl=page.waitForEvent('download',{timeout:5000}).catch(()=>null);
  await page.click('#pngBtn'); const download=await dl;
  ok('PNG download', !!download);
  if(download){ const p=path.join(dir,'screenshot.png'); await download.saveAs(p); }
  // zh + theme
  await page.click('#langBtn'); await page.waitForTimeout(250);
  ok('zh toggle', await page.evaluate(()=>document.getElementById('brandSub').textContent.includes('追逐')));
  await page.click('#langBtn');
  await page.click('#themeBtn');
  ok('theme cycles', await page.evaluate(()=>document.documentElement.getAttribute('data-theme')==='white'));
  // substorm
  await page.click('#substormBtn');
  ok('substorm fires', await page.evaluate(()=>window.__aurora.state.substorm>0.9));
  // share hash roundtrip (pro)
  await page.evaluate(()=>window.__aurora.loadState({loc:'reykjavik',kp:3.3,speed:400,density:5,bz:-4,moon:20,corona:false}));
  await page.click('#menuBtn'); await page.waitForTimeout(350);
  await page.evaluate(()=>{navigator.clipboard.writeText=async t=>{window.__copied=t;};});
  await page.click('#shareBtn'); await page.waitForTimeout(300);
  const copied=await page.evaluate(()=>window.__copied||'');
  ok('share link copied', copied.includes('#aurora='));
  await page.goto(copied.replace('file://','file://')); await page.waitForTimeout(700);
  ok('share hash loads', await page.evaluate(()=>window.__aurora.state.loc==='reykjavik'&&Math.abs(window.__aurora.state.kp-3.3)<0.01));
  // mobile
  const mp=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const merr=[]; mp.on('pageerror',e=>merr.push(e.message));
  await mp.goto(url); await mp.waitForTimeout(1300);
  const overflow=await mp.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
  ok('mobile no overflow', !overflow);
  await mp.screenshot({path:path.join(dir,'preview-mobile.png')});
  ok('zero pageerror desktop', errors.length===0); if(errors.length)console.log(errors);
  ok('zero pageerror mobile', merr.length===0); if(merr.length)console.log(merr);
  console.log(`\n${pass}/${pass+fail} passed`);
  await browser.close(); process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
