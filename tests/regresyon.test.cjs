// Tarayıcı regresyon testleri. Çalıştırma: npm test (dist-test derlemesini sınar)
// Gerekli: Playwright + Chromium
// Safari motoruyla: TARAYICI=webkit npm test
// Başka bir derlemeyi sınamak için: UYGULAMA=/yol node --test tests/regresyon.test.cjs
const {test,before,after}=require('node:test'),assert=require('node:assert/strict');
const http=require('http'),fs=require('fs'),path=require('path');
const TARAYICI=process.env.TARAYICI||'chromium',motor=require('playwright')[TARAYICI];
const ROOT=path.resolve(process.env.UYGULAMA||path.join(__dirname,'../dist-test'));
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.css':'text/css','.svg':'image/svg+xml'};
const SEED={zm2:JSON.stringify({setupDone:true,welcome:false,themeV:2,ney:false,ts:1})};
let browser;
before(async()=>{browser=await motor.launch()});
after(async()=>{await browser.close()});

// Her test kendi sunucusunu ve tarayıcı profilini kullanır.
async function uygulama(fn,{seed=SEED,ctx={},hadis=false,yayin=false}={}){
  const kok=yayin?path.join(__dirname,'../dist'):hadis?path.join(__dirname,'../dist-test-hadis'):ROOT;
  const st={kapali:false,hata:false,sw:null},errs=[];
  const srv=http.createServer((q,r)=>{
    if(st.kapali)return q.socket.destroy();
    const p=q.url.split('?')[0];
    if(p==='/onceki'){r.writeHead(200,{'content-type':'text/html'});return r.end('önceki')}
    if(st.hata){r.writeHead(503,{'content-type':'text/html'});return r.end('SUNUCU HATASI')}
    const f=path.join(kok,p==='/'?'index.html':p);
    if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
    const ver=()=>{r.writeHead(200,{'content-type':MIME[path.extname(f)]||'text/plain','cache-control':'no-store'});r.end(p==='/sw.js'&&st.sw?st.sw:st.degis?.[p]?st.degis[p](fs.readFileSync(f,'utf8')):fs.readFileSync(f))};
    st.gecikme?setTimeout(ver,st.gecikme):ver();
  });
  await new Promise(r=>srv.listen(0,r));
  const c=await browser.newContext({viewport:{width:390,height:844},baseURL:'http://localhost:'+srv.address().port,...ctx});
  await c.addInitScript(s=>{if(location.pathname==='/'&&!localStorage.getItem('test_seed')){localStorage.setItem('test_seed','1');for(const k in s)localStorage.setItem(k,s[k])}},seed);
  const sayfa=async()=>{const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));return p};
  try{await fn({c,sayfa,st});assert.deepEqual(errs,[],'sayfada JS hatası')}
  finally{await c.close();srv.closeAllConnections();srv.close()}
}
// PARCA=1/3 gibi verilirse testlerin yalnızca o parçası çalışır (yerelde paralel koşmak için).
const [PN,PT]=(process.env.PARCA||'1/1').split('/').map(Number);let sira=0;
const T=(ad,fn,opt)=>{if(sira++%PT===PN-1)test(ad,()=>uygulama(fn,opt))};
// Playwright'ın WebKit'te setOffline'ı service worker'ı da devre dışı bırakır; orada yalnızca sunucu kapatılır.
const cevrimdisi=async(c,st,v)=>{st.kapali=v;if(TARAYICI!=='webkit')await c.setOffline(v)};
// waitForFunction, async koşulun sonucunu beklemez; bu yüzden elle yoklanır.
const bekle=async(p,fn,sure=5000)=>{const son=Date.now()+sure;for(;;){try{if(await p.evaluate(fn))return}catch(e){if(!/context was destroyed|is not defined|Can't find variable/.test(e.message))throw e}if(Date.now()>son)throw new Error('zaman aşımı: '+fn);await p.waitForTimeout(50)}};
const hazirSW=async p=>{await p.goto('/');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));await bekle(p,()=>!!navigator.serviceWorker.controller);await p.reload();await bekle(p,async()=>!!(await caches.match('./index.html')))};
// Kur’an ve Namaz, Zikir ekranının üstündeki satırlardan açılır.
const ekran=async(p,k)=>{if(k==='quran')return p.click('#tabbar button[data-k=quran]');await p.click('#tabbar button[data-k=more]');await p.locator('#more .mkare').filter({hasText:/Namaz ve kıble/}).click()};
const gorunur=(p,v)=>p.evaluate(v=>{Object.defineProperty(document,'visibilityState',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},v);

test.describe('uygulama',{concurrency:4},()=>{
T('tüm ekranlar, bölümler ve maddeler açılır',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  for(const k of['self','quran','lib','more','today']){await p.click(`#tabbar button[data-k=${k}]`);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,k+' yatay taşıyor')}
  for(const k of['quran','prayer','count','stats','set'])assert.equal(await p.evaluate(k=>{goTab(k);return document.documentElement.scrollWidth>innerWidth},k),false,k+' yatay taşıyor');
  const r=await p.evaluate(()=>{Object.keys(SUBS).forEach(k=>openSub(k));closeSub();ORDER.concat(['fav',...Object.keys(COLL).map(k=>'k:'+k)]).forEach(k=>openCat(k));const ids=I.map(x=>x.id);ids.forEach(id=>openItem(id,[id]));return{n:ids.length,u:new Set(ids).size}});
  assert.deepEqual(r,{n:251,u:251})});

T('sayma, geri alma ve hedef; yenilemede korunur',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  await p.evaluate(()=>{S.tg.b1=3;openItem('b1',['b1'])});for(let i=0;i<4;i++)await p.click('#rring');await p.click('#rminus');await p.reload();
  assert.deepEqual(await p.evaluate(()=>[S.today.b1,S.all.b1,S.hist[S.day],isDone(get('b1'))]),[3,3,3,true])});

T('yedek dışa/içe aktarma; bozuk yedek reddedilir',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  assert.deepEqual(await p.evaluate(()=>{setCount('b1',42);S.fav.b2=1;const id=customSave(null,{t:'deneme',n:5}),j=exportJSON();setCount('b1',0);S.fav={};customDelete(id);return[importData(j,'replace'),S.today.b1,!!S.fav.b2,S.custom.length,importData('{bozuk','merge'),S.today.b1]}),[true,42,true,1,false,42])});

T('bozuk kayıt aynadan kurtarılır',async({sayfa})=>{const p=await sayfa();await p.goto('/');assert.equal(await p.evaluate(()=>S.all.b1),7)},
  {seed:{zm2:'{bozuk',zm2_mirror:JSON.stringify({all:{b1:7},setupDone:true,welcome:false,ts:5})}});

T('çevrimdışı açılır; sunucu hatası önbelleği bozmaz',async({c,sayfa,st})=>{const p=await sayfa();await hazirSW(p);
  st.hata=true;await p.goto('/');assert.equal(await p.title(),'Kalp');
  await cevrimdisi(c,st,true);await p.goto('/');assert.equal(await p.title(),'Kalp')});

T('eski service worker’dan geçiş: veri durur, yalnızca kendi eski önbelleği silinir',async({sayfa,st})=>{
  st.sw="self.addEventListener('install',e=>e.waitUntil(caches.open('zikirmatik-4.0.0-a2').then(c=>c.add('./index.html')).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));";
  const p=await sayfa();await p.goto('/');await bekle(p,()=>!!navigator.serviceWorker.controller);
  await p.evaluate(()=>{setCount('b1',9);save();flush();return caches.open('baska-uygulama')});
  st.sw=null;await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1));
  await bekle(p,async()=>{const k=await caches.keys();return k.some(x=>x.startsWith('zikirmatik-'))&&!k.includes('zikirmatik-4.0.0-a2')});
  assert.ok((await p.evaluate(()=>caches.keys())).includes('baska-uygulama'));
  await p.reload();assert.equal(await p.evaluate(()=>S.today.b1),9)});

T('iki sekme: sıfırlama/silme yayılır, sayılar kaybolmaz, açık zikir değişmez',async({sayfa})=>{const a=await sayfa(),b=await sayfa();await a.goto('/');await b.goto('/');
  await a.evaluate(()=>{setCount('b1',50);S.fav.b1=1;customSave(null,{t:'silinecek'});flush()});await bekle(b,()=>S.today.b1===50&&S.custom.length===1);
  await b.evaluate(()=>openItem('b2',['b2']));await bekle(a,()=>S.recent[0]==='b2');
  await a.evaluate(()=>{openItem('b3',['b3']);setCount('b1',0);delete S.fav.b1;customDelete(S.custom[0].id);flush()});
  await bekle(b,()=>S.today.b1===0);
  assert.deepEqual(await b.evaluate(()=>[S.sel,!!S.fav.b1,S.custom.length]),['b2',false,0]);
  for(const[p,n]of[[a,3],[b,2],[a,1]]){for(let i=0;i<n;i++)await p.click('#rring');await p.evaluate(()=>flush());await p.waitForTimeout(150)}
  for(const p of[a,b])assert.deepEqual(await p.evaluate(()=>[S.today.b3,S.today.b2]),[4,2])});

T('iki sekme: tüm verileri silme öteki sekmeden geri yazılmaz',async({sayfa})=>{const a=await sayfa(),b=await sayfa();await a.goto('/');await b.goto('/');
  await a.evaluate(()=>{setCount('b1',50);save();flush()});await bekle(b,()=>S.today.b1===50);
  await a.evaluate(()=>{wipeAll()});await bekle(b,()=>!S.all.b1);await b.evaluate(()=>{save();flush()});
  assert.equal(await b.evaluate(()=>JSON.parse(localStorage.zm2).all.b1),undefined)});

T('arka planda geçen süre zikir süresine eklenmez',async({sayfa})=>{const p=await sayfa();await p.clock.install();await p.goto('/');
  await p.clock.runFor(10000);await gorunur(p,'hidden');await p.clock.fastForward(3*3600e3);await gorunur(p,'visible');await p.clock.runFor(10000);await gorunur(p,'hidden');
  const ms=await p.evaluate(()=>S.totalMs);assert.ok(ms>19000&&ms<25000,String(ms))});

T('uygulama açıkken gece yarısı yeni gün başlar',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-21T23:58:00+03:00')});await p.goto('/');
  await p.evaluate(()=>{setCount('b1',50);save();refresh()});await p.clock.runFor(200000);
  assert.deepEqual(await p.evaluate(()=>[S.day,todayTotal(),S.hist['2026-12-21'],S.all.b1,document.querySelector('#today .big').textContent]),['2026-12-22',0,50,50,'0'])},{ctx:{timezoneId:'Europe/Istanbul'}});

T('sayı elle girilince süreç günü işaretlenir, geri alınca kalkar',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  await p.evaluate(()=>{S.progs.push({id:'p1',item:'b1',days:7,start:S.day,done:{}});openItem('b1',['b1']);countSheet('b1')});
  await p.fill('#asheet input','100');await p.click('#asheet button.full');assert.equal(await p.evaluate(()=>S.progs[0].done[S.day]),1);
  await p.click('#toast .tundo');assert.deepEqual(await p.evaluate(()=>[S.progs[0].done,S.today.b1]),[{},0])});

T('geri tuşu: kökte basıldıktan sonra açılan katmanı kapatır, uygulamadan çıkmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/onceki');await p.goto('/');
  const geri=()=>p.evaluate(()=>{setTimeout(()=>history.back(),0)}).then(()=>p.waitForTimeout(400));
  await p.click('#tabbar button[data-k=lib]');await p.waitForTimeout(200);await geri();
  await p.click('.cc[data-k=b]');await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>topLayer()),'cat');
  await geri();assert.equal(new URL(p.url()).pathname,'/');assert.equal(await p.evaluate(()=>topLayer()),null);
  await geri();await geri();assert.equal(new URL(p.url()).pathname,'/onceki')});

T('anahtarlar ve kaydırıcılar ekran okuyucuya ad ve durum bildirir',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{goTab('set');openSub('sound')});
  const sw=p.getByRole('switch',{name:'Titreşim'});assert.equal(await sw.getAttribute('aria-checked'),'true');await sw.click();
  assert.equal(await sw.getAttribute('aria-checked'),'false');assert.equal(await p.evaluate(()=>S.vib),false);
  assert.equal(await p.getByRole('slider',{name:'Ses seviyesi'}).count(),1)});

T('alt menü 5 sekme; alt ekranlardan geri dönülür',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  assert.deepEqual(await p.locator('#tabbar button').allTextContents(),['Ana Sayfa','Kur’an','Zikir','Kendim','Menü']);
  await p.click('#tabbar button[data-k=more]');await p.getByRole('button',{name:/İstatistikler/}).click();
  assert.deepEqual(await p.evaluate(()=>[TAB,document.querySelector('#tabbar .on').dataset.k]),['stats','more']);
  await p.waitForTimeout(400);await p.click('#t-stats [data-ust]');assert.equal(await p.evaluate(()=>TAB),'more');
  await ekran(p,'quran');assert.equal(await p.evaluate(()=>document.querySelector('#tabbar .on').dataset.k),'quran');await ekran(p,'prayer');await p.waitForTimeout(400);await p.click('#t-prayer [data-ust]');assert.equal(await p.evaluate(()=>TAB),'more');
  await p.click('#tabbar button[data-k=self]');await p.locator('#self .seg').getByRole('button',{name:'Düşün'}).click();assert.deepEqual(await p.evaluate(()=>[TAB,document.querySelector('#tabbar .on').dataset.k]),['think','self']);
  await p.evaluate(()=>goTab('count'));await p.waitForTimeout(200);await p.evaluate(()=>{setTimeout(()=>history.back(),0)});await bekle(p,()=>TAB==='lib')});

T('Namaz sekmesi yer seçilmeden vakit göstermez, Kur’an sekmesi Arapça metnin olmadığını açıkça söyler',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  await ekran(p,'prayer');assert.match(await p.textContent('#prayer'),/şehrini seç/);assert.doesNotMatch(await p.textContent('#prayer'),/\d\d:\d\d/);
  await p.getByRole('button',{name:/Namaz sûre/}).click();assert.equal((await p.textContent('#cback')).trim(),'Namaz');
  await ekran(p,'quran');await p.getByText(/Arapça metin henüz eklenmedi/).waitFor()});

T('hızlı sayaç, favoriler ve açık/koyu tema',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  await p.evaluate(()=>{S.fav.b2=1;save();refresh()});assert.equal(await p.locator('#today .mini').count(),1);
  await p.getByRole('button',{name:'Serbest sayaç'}).click();await p.click('#cbig');await p.click('#cbig');assert.equal(await p.evaluate(()=>S.free),2);
  await p.click('#tabbar button[data-k=more]');await p.getByRole('button',{name:'Koyu',exact:true}).click();assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark');
  await p.reload();assert.equal(await p.evaluate(()=>S.theme),'dark')});

T('panel açılınca arka plan kapanır, kapanınca odak geri döner',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>openItem('b1',['b1']));await p.waitForTimeout(400);
  await p.focus('#rtg');await p.keyboard.press('Enter');assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,$('p-read').inert]),['asheet',true]);
  await p.keyboard.press('Escape');assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,$('p-read').inert]),['rtg',false])});

T('eski sürümün kaydı aynen açılır',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  assert.deepEqual(await p.evaluate(()=>[S.all.b1,S.hist['2026-01-05'],S.log['2026-01-05'].b1,S.fav.b2,S.custom[0].t,get('ctest1').n,S.folders[0].items,S.notes.b1,S.theme,S.goal,TAB]),[120,120,120,1,'özel',11,['b1','ctest1'],'niyet','cream',500,'stats'])},
  {seed:{zm2:JSON.stringify({schema:2,themeV:2,setupDone:true,welcome:false,ts:1700000000000,day:'2026-01-05',today:{b1:120},all:{b1:120},hist:{'2026-01-05':120},log:{'2026-01-05':{b1:120}},fav:{b2:1},custom:[{id:'ctest1',t:'özel',m:'',ar:'',n:11}],folders:[{id:'f1',name:'K',items:['b1','ctest1']}],notes:{b1:'niyet'},theme:'cream',goal:500,start:'last',lastTab:'stats'})}});

T('serbest sayaç hedefe, seriye ve istatistiğe girer; sıfırlama kaydı silmez',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  await p.evaluate(()=>{S.goal=50;S.free=10;S.guard='off';setCount('b1',47);goTab('count')});
  for(let i=0;i<4;i++)await p.click('#cbig');await p.click('#cminus');
  assert.deepEqual(await p.evaluate(()=>[S.free,S.today.serbest,todayTotal(),statsData().total,streak(),statsData().goalRate]),[13,3,50,50,1,{dolan:1,gun:1,yuzde:100}]);
  await p.click('#creset');await p.click('#asheet button.bad');assert.deepEqual(await p.evaluate(()=>[S.free,S.today.serbest]),[0,3]);
  await p.click('#cminus');assert.equal(await p.evaluate(()=>S.today.serbest),3)});

T('saatli kayıt: ara verince yeni satır, eksiltme sondan düşer, geri al özgün saati korur',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-21T09:00:00+03:00')});await p.goto('/');
  await p.evaluate(()=>{S.tg.b1=5;S.auto=false;openItem('b1',['b1'])});
  for(let i=0;i<3;i++)await p.click('#rring');await p.clock.fastForward(10*60e3);for(let i=0;i<2;i++)await p.click('#rring');
  const say=()=>p.evaluate(()=>S.ses.map(k=>[new Date(k.b).getHours()*60+new Date(k.b).getMinutes(),k.n,k.t||0]));
  assert.deepEqual(await say(),[[540,3,0],[550,2,1]]);
  await p.click('#rminus');assert.deepEqual(await say(),[[540,3,0],[550,1,0]]);
  await p.click('#rreset');await p.click('#asheet button.bad');assert.deepEqual(await say(),[]);
  await p.click('#toast .tundo');assert.deepEqual(await say(),[[540,3,0],[550,1,0]])},{ctx:{timezoneId:'Europe/Istanbul'}});

T('geçmiş gün veritabanına taşınır, gün sayfasında saatiyle görünür, yeniden açılışta kaybolmaz',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-21T23:50:00+03:00')});await p.goto('/');
  await p.evaluate(()=>{setCount('b1',50);save();flush()});await p.clock.runFor(20*60e3);await bekle(p,()=>S.day==='2026-12-22'&&S.ses.length===0);
  await p.evaluate(()=>flush());await p.reload();
  const d=await p.evaluate(()=>gunDetay('2026-12-21'));assert.deepEqual([d.sayilar.b1,d.kayitlar.length,d.kayitlar[0].n],[50,1,50]);
  assert.equal(await p.evaluate(()=>statsData().yesterday),50);
  await p.evaluate(()=>gunSayfasi('2026-12-21'));await p.getByText('23:50').waitFor({timeout:4000})},{ctx:{timezoneId:'Europe/Istanbul'}});

T('yedek dosyası geçmişi taşır: sil, dosyadan geri yükle',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const j=await p.evaluate(async()=>{setCount('b1',9);S.hist['2025-01-05']=33;S.ses.push({g:'2025-01-05',i:'b1',b:1736060000000,s:1736060060000,n:33});await arsivle();save();flush();return exportJSON(await arsivOku())});
  await p.evaluate(()=>{wipeAll()});await bekle(p,()=>!S.all.b1&&!localStorage.zm2_prev);
  assert.equal(await p.evaluate(async()=>(await arsivOku()).kayitlar.length),0);
  await p.evaluate(()=>{S.setupDone=true;closeSheet();importDataSheet()});
  await p.setInputFiles('#asheet input[type=file]',{name:'bozuk.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});
  await p.getByText('Bu bir Kalp yedeği değil.').waitFor({timeout:4000});assert.equal(await p.locator('#asheet button.full:enabled').count(),1);
  await p.setInputFiles('#asheet input[type=file]',{name:'yedek.json',mimeType:'application/json',buffer:Buffer.from(j)});
  await p.getByText(/9 zikir · 2 gün/).waitFor({timeout:4000});await p.getByRole('button',{name:/Birleştir/}).click();
  await bekle(p,async()=>(await arsivOku()).kayitlar.length===1);
  assert.deepEqual(await p.evaluate(()=>[S.today.b1,S.hist['2025-01-05']]),[9,33])});

T('veritabanı yoksa uygulama çalışır, kayıt kaybolmaz',async({c,sayfa})=>{await c.addInitScript(()=>{IDBFactory.prototype.open=()=>{throw new Error('kapalı')}});const p=await sayfa();await p.goto('/');
  assert.deepEqual(await p.evaluate(async()=>{S.ses.push({g:'2026-01-05',i:'b1',b:1.7e12,s:1.7e12,n:4});await arsivle();setCount('b1',2);save();return[S.today.b1,S.ses.length,(await gunDetay('2026-01-05')).kayitlar[0].n]}),[2,2,4]);
  await p.evaluate(()=>exportSheet());await p.getByText(/Eski günlerin ayrıntısı okunamadı/).waitFor({timeout:4000})});

T('grafik toplamları: hafta pazartesi başlar, ay ve yıl sınırı; veri yoksa oran üretilmez',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  assert.deepEqual(await p.evaluate(()=>{const t=new Date(2027,0,3);S.hist={};const bos=hedefOrani(t);S.goal=10;S.hist={'2026-12-27':1,'2026-12-28':2,'2026-12-31':20,'2027-01-03':40};
    const h=dilimler('hafta',t),a=dilimler('ay',t);return[bos,h.slice(-2).map(x=>x.n),a.slice(-2).map(x=>x.n),dilimler('gun',t).at(-1).n,hedefOrani(t)]}),
    [null,[1,62],[23,40],40,{dolan:2,gun:8,yuzde:25}])});

T('günlük program: seçilen günde ana sayfada görünür ve kaydedilir',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-21T10:00:00+03:00')});await p.goto('/');
  await p.evaluate(()=>{S.folders=[{id:'f1',name:'Sabah virdim',items:['b1','b2']}];save();goTab('lib');openCat('f:f1')});
  await p.getByRole('switch',{name:/Günlük programıma/}).click();
  const kart=()=>p.evaluate(()=>{goTab('today');return document.querySelector('#today').textContent.includes('Bugünkü programım')});
  assert.equal(await kart(),true);await p.evaluate(()=>flush());await p.reload();assert.deepEqual(await p.evaluate(()=>S.folders[0].p),[0,1,2,3,4,5,6]);assert.equal(await kart(),true);
  await p.evaluate(()=>{goTab('lib');openCat('f:f1')});await p.getByRole('button',{name:'Pazartesi',exact:true}).click();assert.equal(await kart(),false)},{ctx:{timezoneId:'Europe/Istanbul'}});

T('grafikler dar ekran ve büyük yazıda karttan taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{setCount('b1',5);S.uiz=130;save();applyAll();goTab('stats')});
  for(const ad of['Gün','Hafta','Ay']){await p.getByRole('button',{name:ad,exact:true}).click();
    assert.equal(await p.evaluate(()=>{const k=document.querySelector('.grafik').getBoundingClientRect();return[...document.querySelectorAll('.grafik .bc')].every(e=>e.getBoundingClientRect().right<=k.right)}),true,ad)}},{ctx:{viewport:{width:320,height:568}}});

T('her maddenin kaynağı var; âyet numarası ve doğrulanmamış rivayet görünür',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(()=>{const g=id=>{openItem(id,[id]);const k=document.querySelector('.kaynak');return k&&k.textContent};
    const ozel=customSave(null,{t:'özel',n:3});return{eksik:I.filter(x=>x.c!=='u'&&!kaynakOf(x.id)).length,bozuk:I.filter(x=>(kaynakOf(x.id)?.ayet||[]).some(a=>!/^\d+:\d+(-\d+)?$/.test(a)||ayetAdi(a).includes('undefined'))).length,a2:g('a2'),x7:g('x7'),y1:g('y1'),s4:g('s4'),x1:g('x1'),kaynaksiz:I.filter(x=>{const m=kaynakOf(x.id);return m?.rivayet&&!m.hadis&&!m.hadisNot}).length,e5:g('e5'),d14:g('d14'),ozel:g(ozel),pay:[kaynakSatiri('a2'),kaynakSatiri(ozel)]}});
  assert.deepEqual([r.eksik,r.bozuk,r.ozel],[0,0,null]);assert.match(r.a2,/Bakara 2:255/);assert.match(r.x7,/Buhârî 6311, Müslim 2710 \(Abdülbâkî/);assert.match(r.y1,/Tirmizî 2887.*zayıf.*bulunamadı/);assert.match(r.s4,/bulunamadı/);assert.match(r.x1,/hadis olarak değil/);assert.equal(r.kaynaksiz,0);assert.match(r.e5,/kitapla karşılaştırıldı/);assert.doesNotMatch(r.e5,/Rivayet/);assert.match(r.d14,/birebir kendisi değildir/);
  assert.match(r.pay[0],/Ahmed Hulûsi.*Bakara 2:255/);assert.equal(r.pay[1],'')});

T('vakit ve konu bölümleri: maddeler gerçek, gerekçe maddenin notuyla uyumlu, sırayla açılır',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(()=>{const yok=[],uy=[];
    // Vakit bölümlerinde maddenin kendi notu o vakti anmalı. İstisna: a1 ve a2'nin namaz sonrası önerisi x1'in notunda geçer.
    const D={sabah:/sabah/i,aksam:/akşam|gece|yat/i,namaz:/namaz|farz|selâmdan/i,gunluk:/günde|her gün/i,cuma:/cuma/i},IST={namaz:['a1','a2']};
    for(const k in COLL)for(const[,L]of COLL[k].groups)for(const[id]of L){const x=get(id);if(!x)yok.push(k+id);else if(D[k]&&!(IST[k]||[]).includes(id)&&!D[k].test(x.note+x.t))uy.push(k+':'+id)}
    return{yok,uy,say:Object.keys(COLL).length}});
  assert.deepEqual(r,{yok:[],uy:[],say:8});
  await p.click('#tabbar button[data-k=lib]');await p.click('.cc[data-k=sabah]');await p.waitForTimeout(400);
  assert.equal(await p.textContent('#cnt2'),'Sabah');await p.locator('#catb .row').first().click();await p.waitForTimeout(400);
  assert.deepEqual(await p.evaluate(()=>[S.sel,CTX.length,new Set(CTX).size]),['h4',10,10]);
  assert.equal(await p.evaluate(()=>COLL.peygamber.groups[0][1].every(([id,w])=>w.endsWith(ayetAdi(kaynakOf(id).ayet[0])))),true)});

T('Kur’an metni tam: 114 sûre, 6236 âyet, boş ya da kod kalıntılı âyet yok; sayılar Kûfe sayımıyla aynı',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(async()=>{await kuranYukle();const say=n=>SURELER[n-1].ayet.length;return{s:SURELER.length,a:SURELER.reduce((a,s)=>a+s.ayet.length,0),no:SURELER.every((s,i)=>s.no===i+1),
    nuzul:new Set(SURELER.map(s=>s.nuzul)).size,bozuk:SURELER.flatMap(s=>s.ayet).filter(v=>v.length!==2||v.some(x=>!x.trim()||/[<>]|&\w+;/.test(x))).length,
    say:[1,2,9,36,55,112,114].map(say),besmelesiz:SURELER.filter(s=>!s.bas.length).map(s=>s.no),kursi:SURELER[1].ayet[254][0].slice(0,28),pay:ayetMetni(112,1)}});
  assert.deepEqual([r.s,r.a,r.no,r.nuzul,r.bozuk,r.say,r.besmelesiz],[114,6236,true,114,0,[7,286,129,83,78,4,6],[9]]);assert.equal(r.kursi,'Allâhu lâ ilâhe illâ HU* elH');
  assert.match(r.pay,/^Kul HUvAllâhu Ehad;\n\nDe ki.*\n\n— İhlâs Sûresi 112:1\nAhmed Hulûsi.*ahmedhulusi\.org$/s);assert.doesNotMatch(r.pay,/\|/)});

T('Kur’an ekranı: sıralama, arama, okuma, kaldığın yer yenilemede korunur',async({sayfa})=>{const p=await sayfa();await p.goto('/');await ekran(p,'quran');
  const ilk=()=>p.locator('#quran .row:has(.sno)').nth(1).locator('.rm > div').first().textContent();
  await p.getByText('Mushaf sırası').waitFor();assert.equal(await ilk(),'Bakara');await p.getByRole('button',{name:'Nüzûl sırası',exact:true}).click();assert.equal(await ilk(),'’Alak');
  const ara=async w=>{await p.fill('#quran input[type=search]',w);return p.evaluate(()=>[...document.querySelectorAll('#quran .row .rm > div:first-child')].map(e=>e.textContent))};
  for(const[w,ad]of[['yasin','Yâsiyn'],['Yâsiyn sûresi','Yâsiyn'],['fil','Fiyl'],['cuma','Cumu’a'],['ali imran','Âl-u İmran'],['36','Yâsiyn']])assert.ok((await ara(w)).includes(ad),w);assert.deepEqual(await ara('2:255'),['Bakara 2:255']);assert.deepEqual(await ara('115'),[]);assert.deepEqual(await ara('2:287'),[]);assert.ok((await ara('halekal’insane')).includes('’Alak 96:2'));
  await ara('2:255');await p.locator('#quran .row').first().click();await p.waitForTimeout(900);
  assert.equal(await p.evaluate(()=>{const e=document.querySelector('[data-a="255"]').getBoundingClientRect(),h=document.querySelector('#catb').getBoundingClientRect();return e.top>=h.top&&e.top<h.top+200}),true);
  assert.deepEqual(await p.evaluate(()=>[S.kSon.s,S.kSon.a]),[2,255]);await p.evaluate(()=>flush());await p.reload();await ekran(p,'quran');
  await p.getByRole('button',{name:/Kaldığın yerden devam et · Bakara 2:255/}).click();await p.waitForTimeout(900);assert.equal(await p.textContent('#catb h1'),'Bakara Sûresi');
  await p.evaluate(()=>{sureAc(114)});assert.equal(await p.locator('#catb .kalt .btn').count(),1);await p.goBack();await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>CATV),null)});

T('hatim: işaretleme bir kez sayılır, geri alınır, hedef ve favori yedekte taşınır; bozuk değerler ayıklanır',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(async()=>{await kuranYukle();const g=day(),d=()=>[okunan(2),hatimToplam(),S.kGun[g]||0];const o=[];okundu(2,10);okundu(2,10);okundu(2,5);o.push(d());const geri=okundu(2,999);o.push(d());geri();o.push(d());
    S.kFav['2:255']=1;S.kHed=20;const j=exportJSON();S.kFav={};S.kIl={};S.kHed=0;importData(j,'replace');o.push([S.kIl[2],S.kFav['2:255'],S.kHed]);
    for(const s of SURELER)okundu(s.no,s.ayet.length);o.push([hatimToplam(),bitenSure(),yuzde()]);yeniHatim();o.push([hatimToplam(),S.kBit.length,S.kHat]);
    const t=sanitize({kFav:{'2:255':1,'x':1,'__proto__':1},kIl:{0:5,115:3,2:9999,3:'a',4:7},kSon:{s:200,a:1},kGun:{bugun:3},kBit:['x','2026-01-01'],kSira:'zz'});
    const m=mergeState({kHat:2,kIl:{1:3},ts:1},{kHat:1,kIl:{1:7,2:9},ts:9}),n=mergeState({kHat:1,kIl:{1:3,5:2},ts:1},{kHat:1,kIl:{1:7},ts:9});
    return{o,t,m:m.kIl,n:n.kIl}});
  assert.deepEqual(r.o,[[10,10,10],[286,286,286],[10,10,10],[10,1,20],[6236,114,100],[0,1,1]]);
  assert.deepEqual(r.t,{kFav:{'2:255':1},kIl:{2:286,4:7},kSon:null,kGun:{},kBit:['2026-01-01']});assert.deepEqual([r.m,r.n],[{1:3},{1:7,5:2}])});

T('Kur’an okuma düğmeleri, gece görünümü ve görünen metin seçimi',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(async()=>{await kuranYukle();goTab('quran');sureAc(96)});await p.waitForTimeout(500);
  await p.getByRole('button',{name:'3. âyet, seçenekler',exact:true}).click();await p.getByRole('button',{name:'Buraya kadar okudum'}).click();assert.equal(await p.locator('.ayet.okundu').count(),3);
  await p.getByRole('button',{name:'Geri al'}).click();assert.equal(await p.locator('.ayet.okundu').count(),0);
  await p.getByRole('button',{name:'5. âyet, seçenekler',exact:true}).click();await p.getByRole('button',{name:'Favorilere ekle'}).click();assert.match(await p.textContent('[data-a="5"] .ano'),/★/);
  await p.getByRole('button',{name:'Okunuş',exact:true}).click();assert.deepEqual([await p.locator('.ayet .kan').count(),await p.locator('#catb .kok').count()],[0,19]);await p.getByRole('button',{name:'Okuma ayarları'}).click();
  await p.getByRole('switch',{name:/Gece okuma/}).first().click();assert.equal(await p.evaluate(()=>document.querySelector('#p-cat').classList.contains('gece')),true);await p.getByRole('button',{name:'Kapat'}).click();
  await p.getByRole('button',{name:'Sûreyi okudum'}).click();assert.equal(await p.evaluate(()=>S.kIl[96]),19);
  await p.evaluate(()=>openCat('q:fav'));assert.equal(await p.evaluate(()=>document.querySelector('#p-cat').classList.contains('gece')),false);await p.locator('#catb .row').first().waitFor();assert.match(await p.textContent('#catb'),/Alak 96:5/)});

T('Kur’an metni çevrimdışı açılır; yüklenemezse söyler ve yeniden dener',async({c,sayfa,st})=>{const p=await sayfa();await hazirSW(p);await cevrimdisi(c,st,true);await p.goto('/');await ekran(p,'quran');await p.getByText('Mushaf sırası').waitFor();
  await cevrimdisi(c,st,false);await p.evaluate(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)});
  await p.goto('/onceki');await p.goto('/');st.hata=true;await ekran(p,'quran');await p.getByText(/Metin yüklenemedi/).waitFor();st.hata=false;await p.getByRole('button',{name:'Yeniden dene'}).click();await p.getByText('Mushaf sırası').waitFor()});

T('hadisler: veri tam, arama, konu, favori, paylaşma metni; favori yedekte taşınır',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.click('#tabbar button[data-k=more]');await p.getByRole('button',{name:/Hadisler/}).click();await p.locator('.hkart').first().waitFor();
  const r=await p.evaluate(()=>({n:HADISLER.length,id:new Set(HADISLER.map(h=>h.id)).size,kotu:HADISLER.filter(h=>!h.metin||!h.ar||h.derece!=='Sahih Hadis'||!h.no.length||h.no.some(x=>!/^(Buhârî|Müslim|Ebû Dâvûd|Tirmizî|Nesâî|İbn Mâce) [1-9]\d*$/.test(x))).length,pay:hadisMetni(HADISLER.find(h=>h.id==='5516'))}));
  assert.deepEqual([r.n,r.id,r.kotu],[98,98,0]);assert.equal(await p.locator('.hkart').count(),98);assert.match(r.pay,/^Ebû Hureyre.*— Buhârî 6405 · Sahih Hadis\nKaynak: HadeethEnc\.com · sürüm 1\.71\.0\nhttps:\/\/hadeethenc\.com\/tr\/browse\/hadith\/5516$/s);
  await p.fill('#catb input[type=search]','buhari 6405');assert.equal(await p.locator('.hkart').count(),1);await p.getByRole('button',{name:'Favorilere ekle'}).click();
  await p.fill('#catb input[type=search]','zzzz');await p.getByText('Sonuç bulunamadı').waitFor();await p.fill('#catb input[type=search]','');await p.getByRole('button',{name:'Günlük hayat',exact:true}).click();assert.equal(await p.locator('.hkart').count(),9);
  await p.getByRole('button',{name:'★ Favoriler'}).click();assert.equal(await p.locator('.hkart').count(),1);await p.getByRole('button',{name:'Arapça ve paylaş'}).click();assert.equal(await p.locator('.har[dir=rtl][lang=ar]').count(),1);await p.getByRole('button',{name:'Kapat'}).click();
  assert.deepEqual(await p.evaluate(()=>{const j=exportJSON();S.hFav={};importData(j,'replace');return[S.hFav,sanitize({hFav:{'5516':1,'<x>':1,'5475':0}}).hFav,mergeState({hFav:{a:1},ts:1},{hFav:{b:1},ts:2}).hFav]}),[{'5516':1},{'5516':1},{a:1,b:1}]);
  await p.getByRole('button',{name:'Favorilerden çıkar'}).click();await p.getByText(/yıldızına dokunup/).waitFor();await p.goBack();await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>CATV),null)},{hadis:true});

T('hadis ekranı dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{S.uiz=130;S.fsMe=3;save();applyAll();goTab('more');openCat('hadis')});await p.waitForTimeout(500);
  assert.equal(await p.evaluate(()=>{const e=document.querySelector('#catb');return e.scrollWidth>e.clientWidth}),false)},{hadis:true,ctx:{viewport:{width:320,height:568}}});

T('namaz: şehir seçimi, altı vakit, kalan süre, 7 gün; yer yedeğe girmez, silinince gider',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.goto('/');await ekran(p,'prayer');
  assert.equal(await p.locator('.vkart').count(),0);await p.getByRole('button',{name:'Şehir seç',exact:true}).click();assert.equal(await p.locator('.yliste .row').count(),81);
  await p.getByLabel('Şehir veya ilçe ara').fill('istanbul');await p.locator('.yliste .row').first().click();
  assert.deepEqual(await p.locator('.vrow b').allTextContents(),['06:47','08:19','13:08','15:26','17:46','19:13']);assert.equal(await p.locator('.vrow.on .rm').textContent(),'Güneş');
  assert.equal(await p.locator('.vkart .vad').textContent(),'Öğle vaktine');assert.equal(await p.locator('.vkart .vkal').textContent(),'1 sa 8 dk');await p.getByText(/resmî Diyanet takvimi değildir/).waitFor();
  await p.clock.runFor(70*60*1000);assert.equal(await p.locator('.vkart .vad').textContent(),'İkindi vaktine');
  await p.getByRole('button',{name:/7 günlük vakitler/}).click();assert.equal(await p.locator('.vhafta tr').count(),8);await p.getByRole('button',{name:'Kapat'}).click();
  assert.equal(await p.evaluate(()=>/İstanbul|41\.014/.test(exportJSON())),false);await p.reload();await ekran(p,'prayer');assert.equal(await p.locator('.vrow').count(),6);
  await p.evaluate(()=>localStorage.setItem('zm2_yer','{"ad":"x","lat":"1","lng":900}'));assert.equal(await p.evaluate(()=>yerOku()),null)});

T('vakit ve kıble hesabı: gece yarısı, saat dilimi, kutup, 366 gün, yer verisi',async({sayfa})=>{const p=await sayfa();await p.goto('/');const r=await p.evaluate(()=>{const y={ad:'İ',lat:41.014,lng:28.95,dilim:'Europe/Istanbul'},t=a=>siradaki(y,new Date(a));let bozuk=0;for(let i=0;i<366;i++)if(!vakitler(y,new Date('2026-01-01T09:00:00Z'),i))bozuk++;
  return{bozuk,gece:[t('2026-12-22T20:59:00Z').sonraki.an.toISOString(),t('2026-12-22T20:59:00Z').simdiki,t('2026-12-22T21:30:00Z').simdiki],kutup:vakitler({ad:'',lat:69.6,lng:18.9,dilim:'Europe/Oslo'},new Date('2026-12-22T09:00:00Z')),kible:Math.round(kible(y)),resmi:[['İstanbul',147],['Ankara',155],['Diyarbakır',176],['Trabzon',174]].every(([a,d])=>{const q=yerSec(YERLER.find(k=>k[0]===a&&!k[1]));return Math.abs(kible(q)-sapma(q)-d)<2}),disari:sapma({ad:'',lat:52,lng:13,dilim:'Europe/Berlin'}),kal:[kalan(1),kalan(3600000),kalan(3660000)],il:YERLER.filter(k=>!k[1]).length,n:YERLER.length,sinir:YERLER.every(k=>k[2]>35.8&&k[2]<42.2&&k[3]>25.6&&k[3]<44.9),bak:[bakis({webkitCompassHeading:90}),bakis({absolute:true,alpha:90}),bakis({alpha:90})]}});
  assert.deepEqual(r,{bozuk:0,gece:['2026-12-23T03:47:00.000Z',5,-1],kutup:null,kible:152,resmi:true,disari:null,kal:['1 dk','1 sa','1 sa 1 dk'],il:81,n:984,sinir:true,bak:[90,270,null]})},{ctx:{timezoneId:'America/Los_Angeles'}});

T('vakitler resmî takvim örneklerinden en çok 2 dakika sapar',async({sayfa})=>{const p=await sayfa();await p.goto('/');const O=[["İstanbul","2027-03-21","05:35 07:00 13:17 16:41 19:23 20:43"],["İstanbul","2027-06-21","03:24 05:25 13:11 17:11 20:47 22:38"],["İstanbul","2027-09-23","05:20 06:45 13:02 16:26 19:08 20:28"],["İstanbul","2026-12-22","06:47 08:19 13:07 15:26 17:46 19:13"],["Diyarbakır","2027-03-21","04:54 06:15 12:32 15:57 18:38 19:54"],["Diyarbakır","2027-06-21","03:01 04:50 12:26 16:19 19:52 21:32"],["Diyarbakır","2027-09-23","04:39 06:00 12:17 15:42 18:23 19:39"],["Diyarbakır","2026-12-22","05:57 07:25 12:22 14:50 17:10 18:33"],["Trabzon","2027-03-21","04:52 06:17 12:34 15:58 18:40 20:00"],["Trabzon","2027-06-21","02:41 04:42 12:28 16:28 20:04 21:55"],["Trabzon","2027-09-23","04:37 06:02 12:19 15:43 18:26 19:45"],["Trabzon","2026-12-22","06:04 07:36 12:25 14:43 17:03 18:30"]];
  const f=await p.evaluate(O=>{const dk=s=>+s.slice(0,2)*60+ +s.slice(3);return Math.max(...O.flatMap(([ad,g,L])=>vakitler(yerSec(YERLER.find(k=>k[0]===ad&&!k[1])),new Date(g+'T09:00:00Z')).map((v,i)=>Math.abs(dk(saat(v.an,'Europe/Istanbul'))-dk(L.split(' ')[i])))))},O);assert.ok(f<=2,'fark '+f)});

T('takvim: seçilen vakitler ve süre dosyaya girer, geçmiş vakit ve yer adı girmez, seçim kalıcı',async({sayfa})=>{const fs=require('fs'),p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.goto('/');await p.evaluate(()=>{yerYaz(yerSec(YERLER.find(k=>k[0]==='İstanbul'&&!k[1])));goTab('prayer')});
  const izin=await p.evaluate(()=>Notification.permission);await p.getByRole('button',{name:/Vakitleri takvime ekle/}).click();await p.getByText(/^149 hatırlatma, son gün 20 Ocak/).waitFor();
  await p.getByRole('switch',{name:'İkindi'}).click();await p.getByRole('button',{name:'15 dk',exact:true}).click();await p.getByText(/^119 hatırlatma/).waitFor();
  const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Takvim dosyasını indir'}).click()]);const m=fs.readFileSync(await d.path(),'utf8');if(process.env.ICS)fs.writeFileSync(process.env.ICS,m);
  assert.equal(d.suggestedFilename(),'namaz-vakitleri.ics');assert.equal(m.match(/BEGIN:VEVENT/g).length,120);assert.equal(new Set(m.match(/UID:.*/g)).size,120);assert.equal(m.match(/TRIGGER:-PT15M/g).length,119);
  assert.doesNotMatch(m,/İstanbul|İkindi|41\.|2026-12-22-fajr/);assert.match(m,/DTSTART:20261222T100800Z/);assert.match(m,/hatırlatmalarını yenile/);assert.ok(m.split('\r\n').every(x=>Buffer.byteLength(x)<=75));assert.doesNotMatch(m,/[^\r]\n/);assert.doesNotMatch(m,/(SUMMARY|DESCRIPTION):[^\r]*[;,]/);
  for(const v of['İmsak','Öğle','Akşam','Yatsı'])await p.getByRole('switch',{name:v}).click();await p.getByText('En az bir vakit seç.').waitFor();assert.equal(await p.getByRole('button',{name:'Takvim dosyasını indir'}).isDisabled(),true);await p.getByRole('switch',{name:'Akşam'}).click();
  assert.deepEqual(await p.evaluate(()=>[S.vHat,S.vOnce,sanitize({vOnce:7,vHat:{fajr:1,'<b>':1}}),Notification.permission]),[{maghrib:1},15,{vHat:{fajr:1}},izin]);
  await p.clock.runFor(2000);await p.reload();assert.deepEqual(await p.evaluate(()=>[S.vHat,S.vOnce]),[{maghrib:1},15])});

T('dini günler: 2027 listesi, hicrî tarih, gece adı, tahminî yıl, takvim dosyası',async({sayfa})=>{const fs=require('fs'),p=await sayfa();await p.clock.install({time:new Date('2026-12-31T20:30:00Z')});await p.goto('/');
  const r=await p.evaluate(()=>{const g=(a,n)=>diniGunler(new Date(a),n).map(x=>x.bas.toISOString().slice(0,10)+' '+x.ad+(x.gece?' '+geceMetni(x.bas):''));return{b:bugunHicri(),L:g('2027-01-01',365),t:diniGunler(new Date('2027-12-01'),60).map(x=>x.tahmini),reg:g('2026-12-05',10),orta:g('2027-03-11',1)}});
  assert.equal(r.b,'22 Recep 1448');assert.deepEqual(r.L,['2027-01-04 Miraç Kandili pazartesiyi salıya bağlayan gece','2027-01-22 Berat Kandili cumayı cumartesiye bağlayan gece','2027-02-08 Ramazan’ın başlangıcı','2027-03-05 Kadir Gecesi cumayı cumartesiye bağlayan gece','2027-03-08 Ramazan Bayramı arefesi','2027-03-09 Ramazan Bayramı','2027-05-15 Kurban Bayramı arefesi','2027-05-16 Kurban Bayramı','2027-06-06 Hicrî Yılbaşı','2027-06-15 Aşure Günü','2027-08-13 Mevlid Kandili cumayı cumartesiye bağlayan gece','2027-11-29 Üç ayların başlangıcı','2027-12-02 Regaib Kandili perşembeyi cumaya bağlayan gece','2027-12-24 Miraç Kandili cumayı cumartesiye bağlayan gece']);
  assert.equal(await p.evaluate(()=>new Set(diniGunTakvimi(diniGunler(new Date('2026-12-05'),10),new Date()).match(/UID:.*/g)).size),2);assert.deepEqual(r.t,[false,false,true,true]);assert.deepEqual(r.reg,['2026-12-10 Üç ayların başlangıcı','2026-12-10 Regaib Kandili perşembeyi cumaya bağlayan gece']);assert.deepEqual(r.orta,['2027-03-11 Ramazan Bayramı'].map(()=>'2027-03-09 Ramazan Bayramı'));
  assert.match(await p.textContent('#today .evtar'),/31 Aralık.*22 Recep 1448/);await p.getByRole('button',{name:/Miraç Kandili/}).click();await p.locator('.dgun').first().waitFor();assert.equal(await p.locator('.dgun b').first().textContent(),'4 gün');
  const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Bu günleri takvime ekle'}).click()]);const m=fs.readFileSync(await d.path(),'utf8');if(process.env.ICS)fs.writeFileSync(process.env.ICS+'.gun',m);const U=m.match(/UID:.*/g);assert.equal(new Set(U).size,U.length);assert.match(m,/DTSTART;VALUE=DATE:20270309\r\nDTEND;VALUE=DATE:20270312/)},{ctx:{timezoneId:'Europe/Istanbul'}});

T('dini günler ekranı dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{S.uiz=130;S.fsMe=3;save();applyAll();goTab('more');openCat('gunler')});await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>{const e=document.querySelector('#catb');return e.scrollWidth>e.clientWidth}),false)},{ctx:{viewport:{width:320,height:568}}});

T('ibadet takibi: kapalı gelir, işaretler kalıcı, geçmiş gün, özet, yargısız dil, hesaba gitmez',async({sayfa})=>{const p=await sayfa();await p.goto('/');assert.equal(await p.evaluate(()=>S.ibAc),false);assert.doesNotMatch(await p.textContent('#today'),/İbadet takibi/);
  await p.click('#tabbar button[data-k=more]');await p.getByRole('button',{name:/İbadet takibi/}).click();assert.equal(await p.locator('.ibcip').count(),0);await p.getByRole('button',{name:'Takibi aç'}).click();
  await p.getByRole('button',{name:'Öğle',exact:true}).click();await p.getByRole('button',{name:'Sabah',exact:true}).click();assert.equal(await p.getByRole('button',{name:'Sonraki gün'}).isDisabled(),true);
  await p.getByRole('switch',{name:'Oruç'}).click();await p.getByRole('button',{name:'Önceki gün'}).click();await p.getByRole('button',{name:'Oruç',exact:true}).click();await p.getByRole('button',{name:'Yatsı',exact:true}).click();
  const b=await p.evaluate(()=>{const g=day(),d=new Date();d.setDate(d.getDate()-1);return[S.ib[g],S.ib[dk(d)],ibadetOzeti(7),ibadetOzeti(1).oruc]});assert.deepEqual([b[0],b[1],b[2].vakit,b[2].oruc,b[3]],['io','yr',3,1,0]);
  const t=await p.textContent('#catb');assert.match(t,/3 vakit/);assert.doesNotMatch(t,/kaçır|eksik|başarısız|yapmadın|kılmadın/i);
  await p.getByRole('button',{name:'Yatsı',exact:true}).click();assert.equal(await p.evaluate(()=>ibadetOzeti(7).vakit),2);await p.waitForTimeout(300);await p.reload();assert.match(await p.textContent('#today'),/İbadet takibi2 vakit/);
  const r=await p.evaluate(()=>[temizIsaret({'2026-01-01':'xio<','kötü':'i','2026-01-02':5}),mergeState({ib:{'2026-01-01':'i'},ts:1},{ib:{'2026-01-01':'or'},ts:2}).ib,mergeState({ib:{'2026-01-01':'i'},ts:1},{ts:2}).ib]);assert.deepEqual(r,[{'2026-01-01':'io'},{'2026-01-01':'ior'},{'2026-01-01':'i'}])});

T('hesap kaydına ibadet işaretleri gönderilmez',async({sayfa})=>{const p=await sayfa();await p.addInitScript(()=>{window.__g=[];const doc={get:async()=>({exists:false}),set:async o=>{window.__g.push(o.d)}};window.claude={use:async k=>k==='db'?{collection:()=>({doc:()=>doc})}:{id:async()=>'u1'}}});await p.goto('/');await p.waitForFunction(()=>window.__g.length>0);await p.evaluate(()=>{S.ibAc=true;S.ib={[day()]:'ior'};S.goal=777;save();cloudSave()});await p.waitForFunction(()=>__g.some(x=>JSON.parse(x).goal===777));
  assert.equal(await p.evaluate(()=>__g.some(x=>{const o=JSON.parse(x);return'ib' in o||'kNot' in o})),false)});

T('yedek: dolu bir kaydın tamamı boş uygulamaya kayıpsız döner',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const [yedek,once,ars]=await p.evaluate(async()=>{const g=day(),A={};for(const[k,v]of Object.entries(DEF_S)){if(ENUM[k])A[k]=ENUM[k].find(x=>x!==v)??v;else if(RANGE[k]&&!['ts','schema','themeV'].includes(k))A[k]=v===RANGE[k][0]?RANGE[k][0]+1:RANGE[k][0];else if(typeof v==='boolean')A[k]=!v}
    Object.assign(S,sanitize({...A,day:g,today:{i1:5,t4:2},all:{i1:105,t4:9},hist:{[g]:7,'2026-01-05':100},log:{'2026-12-01':{i1:3}},fav:{i1:1},hFav:{'5516':1},kFav:{'2:255':1},kNot:{'2:255':{t:'notum',ts:3}},kYer:[{id:'y1',ad:'Hatim',s:2,a:9,ts:4}],hizS:['k:sabah','q:yer'],hizN:{'sabah|fav':3},kIl:{'2':40},kGun:{'2026-12-01':12},kBit:['2026-11-01'],kSon:{s:2,a:40,ts:5},vHat:{asr:1},hat:{cuma:1},hatS:{ayet:'06:15'},hatO:[{id:'h1',ad:'Deneme',s:'14:20',g:3}],ib:{'2026-12-01':'ior',[g]:'y'},ibSec:{oruc:1},tg:{i1:33},notes:{i1:'not'},rAm:'05:10',rPm:'19:20',folders:[{id:'f1',name:'Klasör',items:['i1','t4']}],recent:['i1']}));S.ibAc=true;save();flush();
    await arsivYaz({kayitlar:[],gunler:{'2025-03-03':{i1:44}}},false);const a=await arsivOku();return[exportJSON(a),sanitize(S),a.gunler]});
  await p.evaluate(async()=>{Object.keys(localStorage).forEach(k=>localStorage.removeItem(k));await arsivSil();assignNOSAVE(true)});await p.reload();assert.deepEqual(await p.evaluate(()=>S.ib),{});
  const [ok,sonra,ars2]=await p.evaluate(async y=>{const o=importData(y,'replace');await new Promise(r=>setTimeout(r,600));return[o,sanitize(S),(await arsivOku()).gunler]},yedek);assert.equal(ok,true);
  const fark=Object.keys(once).filter(k=>k!=='ts'&&JSON.stringify(once[k])!==JSON.stringify(sonra[k]));assert.deepEqual(fark,[]);assert.deepEqual(ars2['2025-03-03'],ars['2025-03-03'])});

T('ana sayfa: sıradaki namaz, günün hadisi, ayardan gizleme; 30 günlük vakit; dini gün paylaşma',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.addInitScript(()=>{navigator.share=async o=>{window.__p=o.text}});await p.goto('/');await p.getByText('Şehrini seçince burada görünür').waitFor();
  await p.evaluate(()=>{yerYaz(yerSec(YERLER.find(k=>k[0]==='İstanbul'&&!k[1])));goTab('more');goTab('today')});await p.getByText('Öğle 13:08').waitFor();await p.getByText('1 sa 8 dk kaldı · İstanbul').waitFor();
  const h=await p.evaluate(()=>{const x=gununHadisi(new Date());return[x.metin,x.no[0],HADISLER.some(y=>y.metin===x.metin)]});assert.equal(h[2],true);const k=await p.textContent('.ghadis');assert.ok(k.includes(h[0])&&k.includes(h[1])&&k.includes('HadeethEnc.com'));
  await p.getByRole('button',{name:'Hadislere git'}).click();assert.ok(await p.locator('.hkart').count()>=1);
  await p.evaluate(()=>{closeCat();goTab('set');openSub('ev')});await p.getByRole('switch',{name:'Günün hadisi'}).click();await p.getByRole('switch',{name:'Sıradaki namaz'}).click();await p.evaluate(()=>{closeSub();goTab('today')});assert.equal(await p.locator('.ghadis').count(),0);assert.doesNotMatch(await p.textContent('#today'),/kaldı · İstanbul/);
  await p.evaluate(()=>{goTab('set');openSub('ibadet')});await p.getByRole('button',{name:'Kayıtlı yeri sil'}).click();assert.equal(await p.evaluate(()=>yerOku()),null);await p.getByRole('button',{name:/^Yer/}).click();await p.getByLabel('Şehir veya ilçe ara').fill('ankara');await p.locator('.yliste .row').first().click();await p.locator('#t-set, #p-sub').getByText('Ankara',{exact:true}).first().waitFor();
  await p.evaluate(()=>{closeSub();goTab('prayer')});await p.getByRole('button',{name:/30 günlük/}).click();assert.equal(await p.locator('.vhafta tr').count(),31);await p.getByRole('button',{name:'Kapat'}).click();
  await p.evaluate(()=>{goTab('more');openCat('gunler')});await p.getByRole('button',{name:/Miraç Kandili/}).first().click();await p.getByRole('button',{name:'Paylaş'}).click();assert.equal(await p.evaluate(()=>__p),'Miraç Kandili\n4 Ocak 2027 Pazartesi · pazartesiyi salıya bağlayan gece\n26 Recep 1448')},{hadis:true});

T('ibadet, ana sayfa ve ayar ekranları dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{yerYaz(yerSec(YERLER.find(k=>k[0]==='Kahramanmaraş')));S.uiz=130;S.fsMe=3;S.ibAc=true;S.ibSec={namaz:1,kuran:1,zikir:1,dua:1,oruc:1};save();applyAll();goTab('today')});const tas=s=>p.evaluate(s=>{const e=document.querySelector(s);return e.scrollWidth>e.clientWidth},s);
  await p.waitForTimeout(300);assert.equal(await tas('#today'),false);await p.evaluate(()=>{goTab('more');openCat('ibadet')});await p.waitForTimeout(400);assert.equal(await tas('#catb'),false);await p.evaluate(()=>{closeCat();goTab('set');openSub('ibadet')});await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.body,#subb,#p-sub *')].some(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX==='auto')),false)},{ctx:{viewport:{width:320,height:568}}});

T('güvenlik ilkesi etkin: satır içi kod ve dış bağlantı engellenir, uygulama ihlal üretmez',async({sayfa})=>{const p=await sayfa();await p.addInitScript(()=>{window.__i=[];document.addEventListener('securitypolicyviolation',e=>window.__i.push(e.violatedDirective+' '+e.blockedURI))});await p.goto('/');
  for(const k of['lib','count','quran','prayer','more','stats','set','today']){await p.evaluate(k=>goTab(k),k);await p.waitForTimeout(60)}await p.evaluate(()=>kuranYukle());await p.evaluate(()=>{sureAc(1);tick()});await p.waitForTimeout(300);assert.deepEqual(await p.evaluate(()=>__i),[]);
  const r=await p.evaluate(async()=>{const s=document.createElement('script');s.textContent='window.__kotu=1';document.body.append(s);let dis='';try{await fetch('https://example.com/')}catch(e){dis='engel'}await new Promise(r=>setTimeout(r,200));return[window.__kotu,dis,__i.length>=2]});assert.deepEqual(r,[undefined,'engel',true])});

T('serbest sayaç klavyeyle sayar ve adı güncellenir',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>goTab('count'));await p.focus('#cbig');await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.keyboard.press(' ');assert.equal(await p.evaluate(()=>S.free),2);assert.equal(await p.getAttribute('#cbig','aria-label'),'2, say')});
T('sessiz zikir modu: karanlık ekranın her yeri sayar, hiç ses çıkmaz; −1, hedef ve kilit çalışır; geri tuşu ve ✕ ile çıkılır',async({sayfa})=>{const p=await sayfa();
  await p.addInitScript(()=>{window.__osc=0;const A=window.AudioContext||window.webkitAudioContext;if(A){const o=A.prototype.createOscillator;A.prototype.createOscillator=function(){__osc++;return o.call(this)}}});
  await p.goto('/');await p.evaluate(()=>{S.tg.b1=33;S.guard='off';S.sTick='wood';S.sEnd='chime';S.sMile='soft';S.sUi=true;openItem('b1',['b1'])});
  await p.click('#rsessiz');await p.locator('#sessiz.on').waitFor();assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,SESSIZ,$('p-read').inert]),['sbig',true,true]);
  const o0=await p.evaluate(()=>__osc);await p.mouse.click(40,300);await p.mouse.click(350,600);await p.mouse.click(200,120);await p.focus('#sbig');await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>S.today.b1),4);assert.equal(await p.textContent('#snum'),'4');assert.equal(await p.getAttribute('#sbig','aria-label'),'4 / 33 kalan 29. Say');
  await p.click('#sminus');assert.equal(await p.evaluate(()=>S.today.b1),3);
  await p.evaluate(()=>{setCount('b1',32);paint()});await p.mouse.click(200,400);await p.locator('#sessiz.done').waitFor();assert.equal(await p.evaluate(()=>S.today.b1),33);
  await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>__osc),o0,'sessiz modda ses çıktı');assert.equal(await p.locator('.cel').count(),0,'sessiz modda kutlama çizildi');
  await p.click('#slock');assert.equal(await p.getAttribute('#slock','aria-pressed'),'true');await p.mouse.click(200,400);assert.equal(await p.evaluate(()=>S.today.b1),33);await p.evaluate(()=>setLock(false));
  await p.evaluate(()=>history.back());await p.locator('#sessiz.on').waitFor({state:'detached'});assert.deepEqual(await p.evaluate(()=>[SESSIZ,$('p-read').classList.contains('on'),$('p-read').inert]),[false,true,false]);
  await p.click('#rsessiz');await p.locator('#sessiz.on').waitFor();await p.click('#sx');await p.locator('#sessiz.on').waitFor({state:'detached'});assert.equal(await p.evaluate(()=>document.activeElement.id),'rsessiz');
  await p.evaluate(o=>{window.__o0=o},o0);await p.click('#rring');await bekle(p,()=>__osc>__o0);assert.equal(await p.evaluate(()=>S.today.b1),34);
  await p.reload();assert.equal(await p.evaluate(()=>S.today.b1),34);
  await p.setViewportSize({width:320,height:640});await p.evaluate(()=>openItem('b1',['b1']));const r=await p.evaluate(()=>{const b=$('rsessiz').getBoundingClientRect();return[b.right<=innerWidth,b.width>=40,document.documentElement.scrollWidth>innerWidth]});assert.deepEqual(r,[true,true,false]);
  await p.click('#rsessiz');for(const i of['sx','sminus','slock']){const b=await p.locator('#'+i).boundingBox();assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=320&&b.y+b.height<=640,i+' ekran dışında')}});


T('günün âyeti: metin kaynakla aynı, büyük Kur’an dosyası açılışta inmez, sûrede açılır',async({sayfa})=>{const p=await sayfa(),ist=[];p.on('request',r=>{if(/kuran-.*json/.test(r.url())&&!r.serviceWorker())ist.push(r.url())});await p.goto('/');await p.getByRole('button',{name:'Daha fazla göster'}).click();await p.locator('.gayet').waitFor();assert.equal(ist.length,0);
  await p.evaluate(()=>kuranYukle());assert.deepEqual(await p.evaluate(()=>GUN_AYETLERI.filter(([s,a,ad,o,m])=>{const y=sure(s);return y.ad!==ad||y.ayet[a-1][0]!==o||y.ayet[a-1][1]!==m})),[]);
  const g=await p.evaluate(()=>gununAyeti(new Date()));assert.ok((await p.textContent('.gayet')).includes(g[2]+' '+g[0]+':'+g[1]+' · Ahmed Hulûsi'));await p.getByRole('button',{name:'Sûrede aç'}).click();await p.locator('#catb [data-a="'+g[1]+'"]').waitFor();
  await p.evaluate(()=>{closeCat();S.evAyet=false;renderToday()});assert.equal(await p.locator('.gayet').count(),0)});

T('istatistik: en aktif günler yeterli kayıtla görünür, Kur’an okuma doğru toplanır',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.goto('/');
  assert.equal(await p.evaluate(()=>{S.hist={'2026-12-18':50};return enAktifGunler()}),null);
  assert.deepEqual(await p.evaluate(()=>{S.hist={'2026-12-04':100,'2026-12-11':200,'2026-12-18':300,'2026-12-14':30};return enAktifGunler()}),[{ad:'Cuma',ort:200},{ad:'Pazartesi',ort:10}]);
  await p.evaluate(()=>{S.kIl={1:7,2:50};S.kGun={'2026-12-22':7,'2026-12-01':50,'2026-10-01':99};goTab('set');openSub('stats')});const t=await p.textContent('#p-sub, #subb').catch(()=>p.textContent('body'));assert.match(t,/57 \/ 6\.236 âyet/);assert.match(t,/Son 30 gün57 âyet/)});

T('kutlama mesajı “Geri al” düğmesinin üstüne yazmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{window.__g=0;toastUndo('Silindi',()=>{__g=1});toastSonra('🏅 Rozet')});await p.waitForTimeout(600);await p.click('#toast .tundo');assert.equal(await p.evaluate(()=>__g),1);await p.locator('#toast',{hasText:'🏅 Rozet'}).waitFor()});

T('hadis bölümü kapalıyken: metinler çıktıda yok, ekranlarda izi yok, eski favoriler korunur',async({sayfa})=>{
  const V=require('../src/content/hadis.json').hadisler.map(h=>h.metin.slice(0,40)),J=fs.readdirSync(path.join(ROOT,'assets')).map(f=>fs.readFileSync(path.join(ROOT,'assets',f),'utf8')).join('');assert.equal(V.filter(m=>J.includes(m)).length,0);
  const p=await sayfa();await p.goto('/');await p.getByRole('button',{name:'Daha fazla göster'}).click();await p.locator('.gayet').waitFor();assert.equal(await p.locator('.ghadis').count(),0);
  const t=await p.evaluate(()=>{S.hFav={'5516':1};save();const o=[];goTab('more');o.push($('more').textContent);goTab('set');for(const k of['ibadet','about','hist']){openSub(k);o.push(document.body.innerText)}closeSub();goTab('more');openCat('gunler');o.push(document.body.innerText);return o.join(' ')});assert.doesNotMatch(t,/Hadisler|Günün hadisi|HadeethEnc/);
  await p.reload();assert.deepEqual(await p.evaluate(()=>S.hFav),{'5516':1})});

T('hatırlatmalar: tek tek seçilir, kişisel eklenir ve silinir, takvim dosyası doğrudur, bozuk kayıt ayıklanır',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00+03:00')});await p.goto('/');await p.evaluate(()=>{goTab('set');openSub('remind')});
  await p.getByRole('button',{name:/Hatırlatmaları seç/}).click();await p.getByText('2 hatırlatma seçili').waitFor();await p.getByRole('switch',{name:'Akşam zikri'}).click();await p.getByRole('switch',{name:'Hayırlı cumalar'}).click();await p.getByLabel('Hayırlı cumalar saati').fill('11:15');
  await p.getByLabel('Yeni hatırlatmanın adı').fill('Virdim; akşam, uzun');await p.getByLabel('Yeni hatırlatmanın günü').selectOption('2');await p.getByLabel('Yeni hatırlatma saati').fill('18:40');await p.getByRole('button',{name:'Ekle',exact:true}).click();await p.getByText('3 hatırlatma seçili').waitFor();
  const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:/Takvim dosyasını indir/}).click()]),m=fs.readFileSync(await d.path(),'utf8');if(process.env.ICS)fs.writeFileSync(process.env.ICS,m);
  assert.equal(m.match(/BEGIN:VEVENT/g).length,3);assert.match(m,/DTSTART:20261222T073000\r\nDURATION:PT15M\r\nRRULE:FREQ=DAILY/);assert.match(m,/DTSTART:20261225T111500\r\nDURATION:PT15M\r\nRRULE:FREQ=WEEKLY;BYDAY=FR/);assert.match(m,/DTSTART:20261222T184000\r\nDURATION:PT15M\r\nRRULE:FREQ=WEEKLY;BYDAY=TU/);assert.ok(m.includes('SUMMARY:Virdim\\; akşam\\, uzun'));assert.ok(!m.includes('Akşam zikri'));
  await p.reload();assert.deepEqual(await p.evaluate(()=>[S.hat,S.hatS.cuma,S.hatO.length]),[{sabah:1,cuma:1},'11:15',1]);await p.evaluate(()=>remindSheet());await p.getByRole('button',{name:/Virdim.*sil/}).click();assert.equal(await p.evaluate(()=>S.hatO.length),0);
  assert.deepEqual(await p.evaluate(()=>{const r=sanitize({hatS:{ayet:'kötü',dua:'10:00'},hatO:[{id:'<x>',ad:'a',s:'10:00'},{id:'h2',ad:'b',s:'10:00',g:99},{id:'h3',ad:'',s:'10:00'}]});return[r.hatS.ayet,r.hatS.dua,r.hatO]}),['09:00','10:00',[{id:'h2',ad:'b',s:'10:00',g:7}]])},{ctx:{timezoneId:'Europe/Istanbul'}});

T('şifa âyetleri: liste eksiksiz, metin kaynakla aynı, favori ve sûrede açma çalışır, dar ekranda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.click('#tabbar button[data-k=more]');await p.getByRole('button',{name:/Şifa âyetleri/}).click();await p.locator('#catb .gkart').nth(7).waitFor();
  const r=await p.evaluate(()=>{const L=[];SURELER.forEach(s=>s.ayet.forEach((v,i)=>{if(/(^|[^\p{L}])(şif[aâ]|yeşfi)/iu.test(v[0]))L.push(s.no+':'+(i+1))}));const e=document.querySelector('#catb');return[L,SIFA.concat(NIYAZ).map(x=>x[0]+':'+x[1]),SIFA.concat(NIYAZ).every(([s,a])=>e.textContent.includes(sure(s).ayet[a-1][0])&&e.textContent.includes(duzAnlam(sure(s).ayet[a-1]))),e.scrollWidth>e.clientWidth]});
  assert.equal(r[0].length,6);assert.deepEqual(r[0].filter(k=>!r[1].includes(k)),[]);assert.deepEqual(r[1].filter(k=>!r[0].includes(k)),['21:83','21:84']);assert.deepEqual(r.slice(2),[true,false]);
  await p.getByRole('button',{name:/26:80, seçenekler/}).click();await p.getByRole('button',{name:'Favorilere ekle'}).click();assert.equal(await p.evaluate(()=>S.kFav['26:80']),1);await p.getByRole('button',{name:'Sûrede aç'}).first().click();await p.locator('#catb [data-a="80"]').waitFor()},{ctx:{viewport:{width:320,height:640}}});

T('konum: yalnızca düğmeyle istenir, yaklaşık saklanır; izin yoksa açıklar; pusula yoksa kapanır',async({sayfa})=>{const p=await sayfa();await p.addInitScript(()=>{const g=navigator.geolocation;window.__k=0;g.watchPosition=()=>{throw new Error('takip')};g.getCurrentPosition=(ok,hata)=>{window.__k++;window.__red?hata({code:1}):ok({coords:{latitude:39.92077,longitude:32.85411}})}});
  await p.goto('/');await ekran(p,'prayer');assert.equal(await p.evaluate(()=>__k),0);await p.evaluate(()=>{window.__red=1});await p.getByRole('button',{name:'Konumumu bir kez kullan'}).click();await p.getByText(/Konum izni verilmedi/).waitFor();
  await p.evaluate(()=>{window.__red=0});await p.getByRole('button',{name:'Konumumu bir kez kullan'}).click();await p.locator('.vkart').waitFor();const y=await p.evaluate(()=>JSON.parse(localStorage.zm2_yer));assert.deepEqual([y.lat,y.lng],[39.92,32.85]);assert.match(y.ad,/Ankara/);assert.equal(await p.evaluate(()=>__k),2);
  const pus=()=>p.getByRole('button',{name:'Canlı pusulayı aç'}).click(),izin=v=>p.evaluate(v=>{DeviceOrientationEvent.requestPermission=async()=>v},v);await izin('denied');await pus();await p.getByText(/Pusula izni verilmedi/).waitFor();
  await izin('granted');await pus();await p.getByText('Pusula bekleniyor…').waitFor();await p.evaluate(()=>dispatchEvent(Object.assign(new Event('deviceorientationabsolute'),{absolute:true,alpha:206,beta:0,gamma:0})));assert.deepEqual(await p.evaluate(()=>{const d=document.querySelector('.kdaire');return[/^rotate\(-160\.\d+deg\)$/.test(d.style.transform),d.classList.contains('tam')]}),[true,true]);
  await p.getByRole('button',{name:'Pusulayı kapat'}).click();await pus();await p.getByText(/Pusula verisi gelmedi/).waitFor({timeout:8000})});

T('namaz ekranı dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{yerYaz(yerSec(YERLER.find(k=>k[0]==='Kahramanmaraş')));S.uiz=130;S.fsMe=3;save();applyAll();goTab('prayer')});await p.waitForTimeout(400);
  const tas=s=>p.evaluate(s=>{const e=document.querySelector(s);return e.scrollWidth>e.clientWidth},s);assert.equal(await tas('#prayer'),false);await p.getByRole('button',{name:/Vakitleri takvime/}).click();await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.seg button')].some(b=>b.offsetParent&&b.scrollWidth>b.clientWidth+1)),false);await p.getByRole('button',{name:'Kapat'}).click();await p.waitForTimeout(400);await p.getByRole('button',{name:/7 günlük/}).click();await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>{const t=document.querySelector('.vhafta');const k=t.parentElement;return k.getBoundingClientRect().right>innerWidth||(k.scrollWidth>k.clientWidth&&getComputedStyle(k).overflowX!=='auto')}),false)},{ctx:{viewport:{width:320,height:568}}});

T('uzun âyetler dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(async()=>{await kuranYukle();S.uiz=130;S.fsTr=3;S.fsMe=3;save();applyAll();goTab('quran')});
  const tasma=()=>p.evaluate(()=>['#quran','#catb'].map(q=>{const e=document.querySelector(q);return e.scrollWidth>e.clientWidth}));
  for(const n of[2,20,73,114]){await p.evaluate(n=>sureAc(n),n);await p.waitForTimeout(500);assert.deepEqual(await tasma(),[false,false],'sûre '+n)}},{ctx:{viewport:{width:320,height:568}}});

T('ilk kullanım: şehir adımı isteğe bağlı, konumu kendiliğinden istemez, seçim ana sayfada görünür',async({sayfa})=>{const p=await sayfa();
  await p.addInitScript(()=>{window.__k=0;navigator.geolocation.getCurrentPosition=ok=>{window.__k++;ok({coords:{latitude:39.92077,longitude:32.85411}})}});
  await p.goto('/');const o=p.locator('#onb'),ileri=()=>o.getByRole('button',{name:'Devam',exact:true}).click();await o.waitFor();
  for(let i=0;i<3;i++)await ileri();
  await o.getByRole('heading',{name:'Namaz vakitleri'}).waitFor();
  await o.getByRole('button',{name:'Şehir seç'}).click();await p.locator('#asheet').getByRole('button',{name:'Kapat'}).click();
  await ileri();await o.getByRole('heading',{name:'Hatırlatma'}).waitFor();await o.getByRole('button',{name:'Geri'}).click();
  await o.getByRole('button',{name:'Şehir seç'}).click();await p.fill('#asheet input','Alanya');await p.locator('#asheet').getByRole('button',{name:/Alanya/}).click();
  await o.getByRole('button',{name:/Alanya.*değiştir/}).waitFor();
  await ileri();await o.getByRole('button',{name:'Bitir'}).click();await o.waitFor({state:'hidden'});
  assert.match(await p.textContent('#today'),/\d\d:\d\d/);assert.equal(await p.evaluate(()=>window.__k),0)},
  {seed:{zm2:JSON.stringify({setupDone:false,welcome:false,themeV:2,ts:1})}});

T('şehir penceresinden vazgeçilince Namaz sekmesindeki konum düğmesi yine çalışır',async({sayfa})=>{const p=await sayfa();
  await p.addInitScript(()=>{navigator.geolocation.getCurrentPosition=ok=>ok({coords:{latitude:39.92077,longitude:32.85411}})});
  await p.goto('/');const o=p.locator('#onb');await o.waitFor();for(let i=0;i<3;i++)await o.getByRole('button',{name:'Devam',exact:true}).click();
  await o.getByRole('button',{name:'Şehir seç'}).click();await p.locator('#asheet').getByRole('button',{name:'Kapat'}).click();
  await o.getByRole('button',{name:'Atla'}).click();await o.waitFor({state:'hidden'});
  await ekran(p,'prayer');await p.locator('#prayer').getByRole('button',{name:'Konumumu bir kez kullan'}).click();
  await p.locator('#prayer .vkal').first().waitFor({timeout:5000})},
  {seed:{zm2:JSON.stringify({setupDone:false,welcome:false,themeV:2,ts:1})}});

T('ayar alt ekranlarında açıklamalar yarıda kesilmez, yatay taşma olmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  assert.deepEqual(await p.evaluate(()=>{goTab('set');const k=[];for(const s of Object.keys(SUBS)){openSub(s);const h=document.getElementById('subb');if(h.scrollWidth>h.clientWidth)k.push(s+' taşma');h.querySelectorAll('.rsub').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)k.push(s+': '+e.textContent.slice(0,40))})}return k}),[])},{ctx:{viewport:{width:320,height:568}}});

T('okuma defteri: not yazılır, sûrede ayrı görünür, aranır, silinip geri alınır; paylaşımda kitap metni yok',async({sayfa})=>{const p=await sayfa();
  await p.addInitScript(()=>{navigator.share=async o=>{window.__p=o.text}});await p.goto('/');await p.evaluate(async()=>{await kuranYukle();goTab('quran');sureAc(1)});
  const not=async(a,t)=>{await p.getByRole('button',{name:new RegExp('^'+a+'\\. âyet.*seçenekler')}).click();await p.getByRole('button',{name:/^(Not yaz|Notumu düzenle)$/}).click();await p.getByRole('textbox',{name:'Notum'}).fill(t);await p.getByRole('button',{name:'Kaydet'}).click()};
  await not(2,'<b>şükür</b> üzerine');await p.locator('.ayet[data-a="2"] .notum').getByText('<b>şükür</b> üzerine').waitFor();await p.locator('.notum').getByText('Benim notum').waitFor();
  for(const a of[3,4,5,6])await not(a,'not '+a);await p.evaluate(()=>flush());await p.reload();await p.evaluate(()=>goTab('quran'));
  await p.getByRole('button',{name:/Okuma defterim/}).click();assert.equal(await p.locator('#catb .gkart').count(),5);
  await p.getByLabel('Notlarımda ara').fill('ŞÜKÜR');assert.equal(await p.locator('#catb .gkart').count(),1);
  await p.getByRole('button',{name:/notunu düzenle/}).click();await p.getByRole('button',{name:'Notu sil'}).click();assert.equal(await p.evaluate(()=>'1:2' in S.kNot),false);
  await p.getByRole('button',{name:'Geri al'}).click();assert.equal(await p.evaluate(()=>S.kNot['1:2'].t),'<b>şükür</b> üzerine');
  await p.getByRole('button',{name:'Defteri metin olarak paylaş'}).click();const r=await p.evaluate(()=>[window.__p,duzAnlam(sure(1).ayet[1]),ayetMetni(1,2)]);assert.ok(r[0].includes('şükür')&&r[0].includes('1:2')&&!r[0].includes(r[1]));assert.ok(!r[2].includes('şükür'));
  await p.getByRole('button',{name:/1:2, sûrede aç/}).click();await p.locator('.ayet[data-a="2"]').waitFor();await p.click('#cback');await p.getByRole('heading',{name:'Okuma defterim'}).waitFor()});

T('yer imleri: birden çok, taşınır, adı değişir, silinip geri alınır; kaldığın yerden bağımsız',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const koy=async(s,a)=>{await p.evaluate(async([s,a])=>{await kuranYukle();goTab('quran');sureAc(s,a)},[s,a]);await p.getByRole('button',{name:new RegExp('^'+a+'\\. âyet.*seçenekler')}).click();await p.getByRole('button',{name:'Yer imi koy'}).click()};
  const yeni=async ad=>{await p.getByLabel('Yer imi adı').fill(ad);await p.locator('#asheet .full').getByText('Yer imi koy').click()};
  await koy(2,20);await yeni('Hatim');await koy(36,5);await yeni('Ailece');await p.getByRole('button',{name:/^5\. âyet, yer imi: Ailece, seçenekler/}).waitFor();
  await koy(3,10);await p.locator('#asheet').getByRole('button',{name:/Hatim/}).click();const al=()=>p.evaluate(()=>S.kYer.map(y=>y.ad+' '+y.s+':'+y.a).sort());
  assert.deepEqual(await al(),['Ailece 36:5','Hatim 3:10']);await p.getByRole('button',{name:'Geri al'}).click();assert.deepEqual(await al(),['Ailece 36:5','Hatim 2:20']);
  await p.evaluate(()=>{flush()});await p.reload();await p.evaluate(()=>goTab('quran'));await p.getByRole('button',{name:/^Yer imleri/}).click();assert.equal(await p.locator('#catb .gkart').count(),2);
  await p.getByRole('button',{name:'Ailece, düzenle'}).click();await p.getByLabel('Yer imi adı').fill('Akşam');await p.getByRole('button',{name:'Adı kaydet'}).click();
  await p.getByRole('button',{name:'Akşam, düzenle'}).click();await p.getByRole('button',{name:'Yer imini sil'}).click();assert.deepEqual(await al(),['Hatim 2:20']);await p.getByRole('button',{name:'Geri al'}).click();assert.equal((await al()).length,2);
  await p.getByRole('button',{name:'Hatim, buradan oku'}).click();await p.waitForTimeout(700);const y=await p.evaluate(()=>[S.kSon.s,S.kSon.a,document.querySelector('.ayet[data-a="20"]').getBoundingClientRect().top]);assert.deepEqual(y.slice(0,2),[2,20]);assert.ok(y[2]>0&&y[2]<300);
  const m=await p.evaluate(()=>{const y=(id,ad,ts)=>({id,ad,s:1,a:1,ts});const M=mergeState({ts:1,kNot:{'1:1':{t:'yeni',ts:9}},kYer:[y('y1','yeni',9)]},{ts:2,kNot:{'1:1':{t:'eski',ts:3},'1:2':{t:'b',ts:1}},kYer:[y('y1','eski',3),y('y2','iki',1)]});
    return[M.kNot['1:1'].t,Object.keys(M.kNot).length,M.kYer.map(x=>x.ad),sanitize({kNot:{'115:1':{t:'a'},'1:1':{t:' '},'1:3':'x','__proto__':{t:'a'}},kYer:[{id:'x',ad:'a',s:1,a:1},{id:'y1',ad:'',s:1,a:1},{id:'y2',ad:'b',s:0,a:1}],hizS:['a','<x>',5,'a'],hizN:{'öğle|x':3,'gece|fav':2}})]});
  assert.deepEqual(m,['yeni',2,['yeni','iki'],{kNot:{},kYer:[],hizS:['a'],hizN:{'gece|fav':2}}])});

T('hızlı erişim: saate ve kullanıma göre dizilir, elle seçilir, gizlenir; her kısayol açılır',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const ad=d=>p.evaluate(d=>hizliListe(d).map(x=>x.id),d);
  assert.ok((await ad('sabah')).includes('k:sabah'));assert.ok((await ad('gece')).includes('k:aksam'));assert.ok(!(await ad('sabah')).includes('k:aksam'));assert.equal(await p.locator('.hizb').count(),4);
  await p.evaluate(()=>{for(let i=0;i<6;i++){openCat('gunler');closeCat(true)}});assert.ok((await ad(await p.evaluate(()=>dilim()))).includes('gunler'));
  await p.evaluate(()=>{for(let i=0;i<200;i++)kullan('fav')});assert.ok(await p.evaluate(()=>Object.values(S.hizN).every(n=>n<=40)));
  const b=await p.evaluate(()=>{S.kYer=[{id:'y1',ad:'a',s:1,a:1,ts:1}];S.kNot={'1:1':{t:'a',ts:1}};const E=[];for(const x of['kuran','k:sabah','k:aksam','k:namaz','k:gunluk','fav','q:yer','q:defter','q:fav','k:kor','k:huzur','k:peygamber','sifa','gunler','prayer','stats','ibadet','d:soru','d:gunluk','d:hafta']){S.hizS=[x];const L=hizliListe();if(L.length!==1){E.push(x);continue}goTab('today');L[0].ac();if(!document.querySelector('.page.on, .tab.on h1'))E.push(x);closeCat(true)}S.hizS=[];goTab('today');return E});assert.deepEqual(b,[]);
  await p.getByRole('button',{name:'Hızlı erişimi düzenle'}).click();for(const n of['Dini günler','Şifa âyetleri','Favori âyetler','İstatistikler','Korunma duaları'])await p.locator('#asheet').getByRole('button',{name:new RegExp(n)}).click();
  await p.getByText('En fazla 4 kısayol seçilebilir').waitFor();await p.locator('#asheet .full').getByText('Tamam').click();assert.deepEqual((await p.locator('.hizb span:last-child').allTextContents()),['Dini günler','Şifa âyetleri','Favori âyetler','İstatistikler']);
  await p.evaluate(()=>{goTab('set');openSub('ev')});await p.getByRole('switch',{name:'Hızlı erişim'}).click();await p.evaluate(()=>goTab('today'));assert.equal(await p.locator('.hizli').count(),0)});

T('hızlı erişim, defter ve yer imleri dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(async()=>{await kuranYukle();S.uiz=130;S.fsTr=3;S.fsMe=3;S.kSon={s:2,a:286,ts:1};S.kNot={'2:282':{t:'uzunkelime'.repeat(30),ts:1}};S.kYer=[{id:'y1',ad:'ÇokUzunBoşluksuzYerİmiAdıDenemesiKırkHane',s:2,a:282,ts:1}];save();applyAll();goTab('today');const K=[],b=q=>{const e=document.querySelector(q);if(e.scrollWidth>e.clientWidth)K.push(q+CATV)};b('#today');goTab('quran');b('#quran');for(const k of['q:defter','q:yer']){openCat(k);b('#catb')}sureAc(2,282);b('#catb');return K});assert.deepEqual(r,[])},{ctx:{viewport:{width:320,height:568}}});

T('Kendini Tanı ve Düşün: istenen 26 konu ve 11 yazı tam; kaynaklar ve sözler eksiksiz',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(()=>({k:KONULAR.map(x=>x.ad),y:YAZILAR.map(x=>x.ad),
    bos:KONULAR.filter(x=>!(x.nedir.length>1&&x.onem&&x.bakis.length>1&&x.ornek.length>1&&x.soru.length>3&&x.adim&&x.ozet)).map(x=>x.id),
    ybos:YAZILAR.filter(x=>!(x.metin.length>2&&x.ornek&&x.bakis&&x.soru.length>2&&x.oneri&&KONULAR.some(k=>k.id===x.konu))).map(x=>x.id),
    kay:[...KONULAR,...YAZILAR].flatMap(x=>x.kaynak||[]).filter(k=>!KAYNAK[k]),
    soz:SOZLER.filter(x=>!(x.kim&&x.eser&&x.acik&&x.soru)).length,ozg:OZGUN.filter(x=>x.kim||x.eser).length,
    tek:[SORULAR,DUSUNCELER.map(x=>x.id),KONULAR.map(x=>x.id),YAZILAR.map(x=>x.id)].every(L=>new Set(L).size===L.length),gir:SOZLER.every(x=>DUSUNCELER.includes(x))}));
  assert.deepEqual(r.k.slice().sort(),['Kendini tanıma','Düşüncelerini anlama','Duygularını anlama','Davranışlarını sorgulama','Öfke kontrolü','Sabır','Şükür','Merhamet','Empati','Vicdan','Özgüven','Öz disiplin','Alışkanlıklar','Erteleme','Motivasyon','Hedefler','Hayatın anlamı','Zaman yönetimi','İlişkiler','İletişim','Affetmek','Sorumluluk','Karar verme','Hatalardan öğrenme','İç huzur','Değerler ve karakter'].sort());
  assert.equal(r.y.length,11);assert.deepEqual([r.bos,r.ybos,r.kay,r.soz,r.ozg,r.tek,r.gir],[[],[],[],0,0,true,true]);
  // Konulardaki âyet bağlantıları gerçekten o âyeti açar
  await p.evaluate(()=>{goTab('self');openCat('d:konu:sabir')});await p.getByRole('button',{name:/İlgili âyet/}).click();await p.waitForTimeout(700);assert.equal(await p.locator('#catb [data-a="153"]').count(),1);
  await p.evaluate(()=>closeCat());assert.equal(await p.evaluate(()=>CATV),'d:konu:sabir')});

T('yeni ekranların hepsi dar ekranda ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.setViewportSize({width:320,height:640});await p.goto('/');
  const r=await p.evaluate(()=>{S.uiz=130;S.fsMe=3;applyAll();const u='çokuzunbirkelime'.repeat(12);ekle({tur:'hedef',t:u});ekle({tur:'hafta',k:donem('hafta').k,b:'x',c:[{q:'Soru',a:u}]});ekle({tur:'mektup',t:'m',ac:'2099-01-01'});
    const k=[],bak=(ad,h)=>{const e=document.querySelector(h);if(e.scrollWidth>e.clientWidth+1||document.documentElement.scrollWidth>innerWidth)k.push(ad)};
    for(const t of['today','self','think','lib','more']){goTab(t);bak(t,'#'+t)}
    const L=['gunluk','soru','soz','hafta','ay','yaz:mektup','yaz:degerlendirme','yaz:hedef',...KONULAR.map(x=>'konu:'+x.id),...YAZILAR.map(x=>'yazi:'+x.id),...DUSUNCELER.map(x=>'dusun:'+x.id)];
    for(const v of L){openCat('d:'+v);if(CATV!=='d:'+v)k.push('açılmadı '+v);bak(v,'#catb')}
    const d=[...document.querySelectorAll('#tabbar button')].filter(b=>b.scrollWidth>b.clientWidth+1).length;return[k,d]});
  assert.deepEqual(r,[[],0])},{ctx:{viewport:{width:320,height:640}}});

T('günün sorusu: cevap yazılır, yenilemede durur, düzenlenir, silinir, geri alınır',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.goto('/');
  await p.locator('#today').getByRole('button',{name:'Cevap yaz'}).click();const q=await p.textContent('#catb .dq');assert.equal(q,await p.evaluate(()=>gununSorusu()));
  await p.getByRole('button',{name:'Kaydet',exact:true}).click();assert.equal(await p.evaluate(()=>defter().length),0);
  await p.fill('#catb textarea','İlk <b>cevap</b>');await p.getByRole('button',{name:'Kaydet',exact:true}).click();await p.getByRole('button',{name:'Değişikliği kaydet'}).waitFor();
  await p.reload();await p.getByText('✓ Bugün yazdın').waitFor();await p.getByRole('button',{name:'Cevabımı gör'}).click();assert.equal(await p.inputValue('#catb textarea'),'İlk <b>cevap</b>');
  await p.fill('#catb textarea','Son cevap');await p.getByRole('button',{name:'Değişikliği kaydet'}).click();
  assert.deepEqual(await p.evaluate(()=>defter().map(y=>[y.tur,y.g,y.t,!!y.gt])),[['soru','2026-12-22','Son cevap',true]]);
  await p.evaluate(()=>openCat('d:gunluk'));await p.locator('.yazi').getByRole('button',{name:/^Sil/}).click();assert.equal(await p.evaluate(()=>defter().length),0);
  await p.locator('#toast button').click();assert.equal(await p.textContent('.yazi .defnot'),'Son cevap');
  // Ertesi gün soru değişir, eskisi geçmişte görünür
  await p.clock.setFixedTime(new Date('2026-12-23T09:00:00Z'));await p.evaluate(()=>{closeCat(true);goTab('today');openCat('d:soru')});assert.notEqual(await p.textContent('#catb .dq'),q);await p.getByText('Önceki cevapların (1)').waitFor()});

T('taslak: kaydetmeden çıkınca yazı kaybolmaz; yer yoksa metin ekranda kalır ve söylenir',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  await p.evaluate(()=>{goTab('self');openCat('d:yaz:gunluk')});await p.fill('#catb textarea','yarım kalan');await p.reload();await p.evaluate(()=>{goTab('self');openCat('d:yaz:gunluk')});
  assert.equal(await p.inputValue('#catb textarea'),'yarım kalan');await p.getByText('Yarım kalan yazın geri geldi.').waitFor();
  await p.evaluate(()=>{const o=Storage.prototype.setItem;window.__o=o;Storage.prototype.setItem=function(k,v){if(k==='zm2_defter')throw new DOMException('dolu','QuotaExceededError');return o.call(this,k,v)}});
  await p.getByRole('button',{name:'Kaydet',exact:true}).click();await p.getByText(/Kaydedilemedi/).waitFor();assert.equal(await p.inputValue('#catb textarea'),'yarım kalan');assert.deepEqual(await p.evaluate(()=>[defter().length,taslak('yaz:gunluk')[0]]),[0,'yarım kalan']);
  await p.evaluate(()=>{Storage.prototype.setItem=__o});await p.getByRole('button',{name:'Kaydet',exact:true}).click();assert.deepEqual(await p.evaluate(()=>[defter().map(y=>y.t),taslak('yaz:gunluk'),CATV]),[['yarım kalan'],[],null])});

T('günlük: tür seçme, hedef tamamlama, süzme, arama; mektup günü gelince açılır',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.goto('/');await p.click('#tabbar button[data-k=self]');await p.getByRole('button',{name:/Günlüğüm/}).click();
  await p.getByRole('button',{name:'＋ Yeni yazı'}).click();await p.locator('#asheet').getByRole('button',{name:/Hedef/}).click();await p.fill('#catb textarea','Her pazar yürüyüş');await p.getByRole('button',{name:'Kaydet',exact:true}).click();
  await p.getByRole('button',{name:/^Tamamlandı/}).click();await p.getByText(/✓ tamamlandı/).waitFor();assert.equal(await p.evaluate(()=>yaziSayilari().biten),1);
  await p.evaluate(()=>openCat('d:yaz:mektup'));await p.getByRole('button',{name:'1 ay sonra'}).click();await p.fill('#catb textarea','Merhaba ileri ben');await p.getByRole('button',{name:'Kaydet',exact:true}).click();
  assert.match(await p.textContent('#catb'),/22 Ocak 2027 Cuma günü açılacak/);assert.doesNotMatch(await p.textContent('#catb'),/Merhaba ileri/);
  await p.evaluate(()=>{for(const t of['Şükür bir','Şükür iki','Işık'])ekle({tur:'sukur',t});openCat('d:gunluk')});await p.getByLabel('Yazılarımda ara').fill('sukur');assert.equal(await p.locator('.yazi').count(),2);
  await p.getByLabel('Yazılarımda ara').fill('merhaba');assert.equal(await p.locator('.yazi').count(),0);await p.getByLabel('Yazılarımda ara').fill('');await p.getByLabel('Yazı türü').selectOption('hedef');assert.equal(await p.locator('.yazi').count(),1);
  await p.clock.setFixedTime(new Date('2027-01-23T09:00:00Z'));await p.evaluate(()=>{closeCat(true);goTab('today')});await p.getByRole('button',{name:/mektup açıldı/}).click();await p.getByText('Merhaba ileri ben').waitFor()});

T('haftalık ve aylık değerlendirme: istenen sorular, aynı hafta düzenlenir, geçmiş görünür',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.goto('/');await p.evaluate(()=>{goTab('self');openCat('d:hafta')});
  assert.deepEqual(await p.locator('#catb .dform .dq').allTextContents(),['Bu hafta kendim hakkında ne öğrendim?','Hangi davranışımı değiştirdim?','Hangi konuda zorlandım?','Hangi konuda gelişme gösterdim?','Bu hafta hangi hatamdan ders çıkardım?','Gelecek hafta neye odaklanacağım?']);
  await p.locator('#catb textarea').nth(2).fill('Sabır');await p.getByRole('button',{name:'Kaydet',exact:true}).click();await p.getByRole('button',{name:'Değişikliği kaydet'}).waitFor();
  await p.locator('#catb textarea').nth(5).fill('Uyku');await p.getByRole('button',{name:'Değişikliği kaydet'}).click();
  assert.deepEqual(await p.evaluate(()=>defter().map(y=>[y.tur,y.k,y.c.map(x=>x.a)])),[['hafta','2026-12-21',['Sabır','Uyku']]]);
  await p.getByRole('button',{name:'Geçen hafta'}).click();assert.equal(await p.locator('#catb textarea').nth(2).inputValue(),'');await p.getByText('Önceki değerlendirmelerin').waitFor();
  await p.evaluate(()=>openCat('d:ay'));assert.equal(await p.locator('#catb .dform textarea').count(),6);
  assert.deepEqual(await p.evaluate(()=>[donem('hafta',0,new Date(2027,0,3)),donem('hafta',1,new Date(2027,0,4)),donem('ay',1,new Date(2027,0,31))].map(x=>x.k+' '+x.bas+' '+x.bit)),['2026-12-28 2026-12-28 2027-01-03','2026-12-28 2026-12-28 2027-01-03','2026-12 2026-12-01 2026-12-31'])});

T('konu değerlendirmesi soruya bağlanır, geçmişi görünür; küçük adım söz olarak eklenir',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.click('#tabbar button[data-k=self]');await p.locator('summary').filter({hasText:'Davranış'}).click();await p.getByRole('button',{name:/Öfke kontrolü/}).click();
  await p.getByRole('button',{name:/Altında hangi duygu vardı/}).click();await p.fill('#catb textarea','Kırgınlık');await p.getByRole('button',{name:'Kaydet',exact:true}).click();await p.getByText('Önceki yazıların (1)').waitFor();
  assert.deepEqual(await p.evaluate(()=>defter().map(y=>[y.tur,y.k,y.b])),[['konu','ofke','Beni en çok ne öfkelendirdi? Altında hangi duygu vardı?']]);assert.equal(await p.inputValue('#catb textarea'),'');
  await p.getByRole('button',{name:'Kendime söz olarak ekle'}).click();assert.equal(await p.evaluate(()=>defter()[0].tur),'soz');
  await p.evaluate(()=>{closeCat(true);goTab('today')});await p.getByRole('button',{name:/Öfke kontrolü.*Son baktığın konu/}).waitFor();
  await p.evaluate(()=>{goTab('stats')});await p.getByText('Yazılarım ve programlarım').waitFor()});

T('yazılar yedeğe girer; birleştirme eskisini ezmez, eski yedek yazılara dokunmaz, bozuk yazı ayıklanır',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(()=>{const a=ekle({tur:'gunluk',t:'bir'}),j=exportJSON();guncelle(a.id,{t:'bir yeni',gt:Date.now()+5});const b=ekle({tur:'gunluk',t:'iki'});
    const s=()=>defter().map(y=>y.t).sort(),o=[];importData(j,'merge');o.push(s());
    const e=JSON.parse(j);delete e.defter;importData(JSON.stringify(e),'replace');o.push(s());
    importData(j,'replace');o.push(s());
    const x=JSON.parse(j);x.defter=[{id:'x',tur:'gunluk',t:'k'},null,{id:'dabcd1',ts:5,g:'2026-01-01',tur:'yok',t:'k'},{id:'dabcd2',ts:5,g:'2026-01-01',tur:'ders',t:'iyi',kotu:'<img>',k:9}];importData(JSON.stringify(x),'replace');o.push(defter());
    o.push(JSON.stringify(S).includes('iyi'));return o});
  assert.deepEqual(r,[['bir yeni','iki'],['bir yeni','iki'],['bir'],[{id:'dabcd2',ts:5,g:'2026-01-01',tur:'ders',t:'iyi'}],false]);
  // Yazılar sığmazsa yedekten yükleme hiçbir şeyi değiştirmez
  assert.deepEqual(await p.evaluate(()=>{setCount('b1',4);const j=JSON.parse(exportJSON());j.data.today={b1:99};const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='zm2_defter')throw new Error('dolu');return o.call(this,k,v)};j.defter=[{id:'dyeni1',ts:9,g:'2026-01-02',tur:'ders',t:'y'}];const s=importData(JSON.stringify(j),'replace');Storage.prototype.setItem=o;return[s,S.today.b1,defter()[0].t]}),[false,4,'iyi'])});

T('günlük iki sekmede birbirini ezmez; bozulursa ikinci kopyadan döner; her şeyi silince gider',async({sayfa})=>{const a=await sayfa(),b=await sayfa();await a.goto('/');await b.goto('/');
  // Safari bir sekmenin yazdığını ötekine kısa gecikmeyle gösterir; her yazıdan sonra görünmesi beklenir
  await a.evaluate(()=>ekle({tur:'gunluk',t:'a'}));await bekle(b,()=>defter().length===1);await b.evaluate(()=>ekle({tur:'gunluk',t:'b'}));await bekle(a,()=>defter().length===2);await a.evaluate(()=>ekle({tur:'gunluk',t:'c'}));await bekle(b,()=>defter().length===3);assert.deepEqual(await b.evaluate(()=>defter().map(y=>y.t).sort()),['a','b','c']);
  assert.deepEqual(await a.evaluate(()=>{localStorage.setItem('zm2_defter','{boz');return[defter().map(y=>y.t).sort(),localStorage.getItem('zm2_defter_bozuk')]}),[['a','b'],'{boz']);
  await a.evaluate(()=>{wipeAll()});await bekle(a,()=>!localStorage.zm2_defter&&!localStorage.zm2_defter_yedek&&!localStorage.zm2_defter_bozuk&&defter().length===0)});

T('zikir seansı: ekle, sırala, bitince sıradakine geç, kaldığın yerden sürdür (ertesi gün de)',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-22T09:00:00Z')});await p.goto('/');await p.click('#tabbar button[data-k=lib]');
  await p.getByRole('button',{name:'＋ Yeni seans'}).click();await p.locator('#asheet input').fill('Akşamım');await p.getByRole('button',{name:'Oluştur'}).click();await p.clock.runFor(600);
  await p.evaluate(()=>{const f=S.folders[0];f.items=['b1','b2','b3'];S.tg.b1=S.tg.b2=S.tg.b3=2;save();refresh()});await p.getByText(/0 \/ 3 tamamlandı/).waitFor();
  await p.getByRole('button',{name:/Sırayı değiştir/}).click();await p.locator('#asheet .row').nth(2).getByRole('button',{name:/yukarı/}).click();await p.getByRole('button',{name:'Tamam',exact:true}).click();assert.deepEqual(await p.evaluate(()=>S.folders[0].items),['b1','b3','b2']);
  await p.getByRole('button',{name:/Zikir ekle/}).click();await p.getByLabel('Zikir ara').fill('yok boyle bir sey');await p.getByText('Sonuç bulunamadı').waitFor();await p.getByRole('button',{name:'Tamam',exact:true}).click();
  await p.getByRole('button',{name:'Sırayla başlat'}).click();await p.click('#rring');await p.click('#rring');await p.clock.runFor(1200);assert.equal(await p.evaluate(()=>S.sel),'b3');await p.click('#rring');await p.evaluate(()=>flush());await p.reload();
  await p.evaluate(()=>{goTab('lib');openCat('f:'+S.folders[0].id)});await p.getByText(/1 \/ 3 tamamlandı/).waitFor();await p.getByRole('button',{name:'Devam et',exact:true}).click();assert.deepEqual(await p.evaluate(()=>[S.sel,S.today.b3]),['b3',1]);await p.evaluate(()=>flush());
  await p.clock.setFixedTime(new Date('2026-12-23T09:00:00Z'));await p.reload();await p.evaluate(()=>{goTab('lib');openCat('f:'+S.folders[0].id)});await p.getByRole('button',{name:/^Kaldığın yerden/}).click();assert.equal(await p.evaluate(()=>S.sel),'b3')});

T('açılış ekranı kısa ve geçilebilir, kapatılabilir; ana sayfa bölümleri seçilebilir',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.locator('#welcome').waitFor();
  assert.equal(await p.locator('#welcome .kalp').count(),1);assert.match(await p.textContent('#welcome'),/Bismillâhirrahmânirrahîm/);assert.ok((await p.textContent('#wdus')).length>15);
  await p.click('#wgo');await bekle(p,()=>!document.querySelector('#welcome').classList.contains('on'));
  await p.evaluate(()=>{goTab('set');openSub('ev')});for(const n of['Günün sorusu','Günün düşüncesi','Zikir hedefi ve sayaç'])await p.getByRole('switch',{name:n}).click();await p.evaluate(()=>{S.welcome=false;save();flush()});
  await p.reload();await bekle(p,()=>TAB==='today');const t=await p.textContent('#today');assert.doesNotMatch(t,/Günün sorusu|Günün düşüncesi|günlük hedef/);assert.match(t,/Kendin için/);assert.equal(await p.evaluate(()=>document.querySelector('#welcome').classList.contains('on')),false)},{seed:{zm2:JSON.stringify({setupDone:true,themeV:2,ts:1})}});

T('kimlik: ad, kalp simgeleri ve yeni hatırlatmalar; eski kayıt anahtarı ve kapsam değişmedi',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(async()=>{const m=await(await fetch('manifest.json')).json(),d=[];for(const i of[...m.icons.map(x=>x.src),'icon.svg','icon-32.png','icon-180.png'])if(!(await fetch(i)).ok)d.push(i);S.hat={soru:1,deger:1,hafta:1};return{ad:m.name,s:m.start_url+m.scope,d,ics:hatirlatmaTakvimi(secilenler(),new Date(2026,11,22)),yedek:JSON.parse(exportJSON()).app,kabe:document.documentElement.innerHTML.includes('🕋')}});
  assert.deepEqual([r.ad,r.s,r.d,r.yedek,r.kabe],['Kalp','././',[],'zikirmatik',false]);
  assert.match(r.ics,/SUMMARY:Günün sorusu/);assert.match(r.ics,/SUMMARY:Haftalık değerlendirme/);assert.match(r.ics,/BYDAY=SU/)});

T('yayın derlemesi (test derlemesi değil): bütün menüler, konular ve eylemler hatasız açılır',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.locator('#tabbar button').first().waitFor();assert.equal(await p.evaluate(()=>typeof S),'undefined');
  for(const[k,d]of[['self',25],['quran',10],['lib',5],['more',18],['today',2]]){await p.click(`#tabbar button[data-k=${k}]`);await p.locator(`#${k} button`).nth(d-1).waitFor({state:'attached'})}
  for(const y of['false','true']){await p.locator('.neyd').click();assert.equal(await p.locator('.neyd').getAttribute('aria-pressed'),y==='true'?'false':'true')}
  await p.click('#tabbar button[data-k=self]');assert.equal(await p.locator('#self details').count(),5);for(const n of[/Günlüğüm/,/Günlük değerlendirme/,/Haftalık değerlendirme/,/Aylık değerlendirme/,/Kendini tanıma/]){await p.locator('#self .row').filter({hasText:n}).first().click();await p.locator('#catb h1').waitFor();await p.click('#cback')}
  await p.locator('#self').getByRole('button',{name:'Cevap yaz'}).click();await p.fill('#catb textarea','yayın');await p.getByRole('button',{name:'Kaydet',exact:true}).click();await p.getByRole('button',{name:'Değişikliği kaydet'}).waitFor();
  await p.click('#tabbar button[data-k=self]');await p.locator('#self .seg button').nth(1).click();await p.locator('#think .row').first().click();await p.locator('#catb h1').waitFor();
  await p.click('#tabbar button[data-k=lib]');await p.getByRole('button',{name:'＋ Yeni seans'}).click();await p.locator('#asheet input').fill('A');await p.getByRole('button',{name:'Oluştur'}).click();await p.getByRole('button',{name:/Zikir ekle/}).click();await p.locator('#asheet .row').nth(0).click();await p.locator('#asheet .row').nth(1).click();await p.locator('#asheet .full').click();
  await p.getByRole('button',{name:/Sırayı değiştir/}).click();await p.locator('#asheet .full').click();await p.getByRole('button',{name:'Sırayla başlat'}).click();await p.locator('#rring').waitFor();await p.evaluate(()=>history.back());await p.waitForTimeout(500);
  await p.click('#tabbar button[data-k=lib]');await p.click('#tabbar button[data-k=quran]');await p.getByText('Mushaf sırası').waitFor();await ekran(p,'prayer');await p.getByText(/şehrini seç/).first().waitFor();
  await p.click('#tabbar button[data-k=more]');const n=await p.locator('#more .row,#more .mkare').count();for(let i=0;i<n;i++){await p.click('#tabbar button[data-k=more]');await p.locator('#more .row,#more .mkare').nth(i).click();await p.waitForTimeout(60);if(await p.locator('#asheet.on').count())await p.locator('#scrim').click({position:{x:5,y:5}})}
  await p.click('#tabbar button[data-k=more]');await p.locator('#more .row').filter({hasText:/Ayarlar/}).first().click();const m=await p.locator('#set .row').count();assert.ok(m>8)},{yayin:true});

T('ney: dokunuştan önce susar, sonra çalar; Kur’an’da ve arka planda susar, kapatılır ve kapalı kalır',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.locator('.neyd').waitFor();await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>neyCaliyor()),false);
  await p.click('#tabbar button[data-k=self]');/* ilk çalışta kayıt hazırlanır; yavaş sunucuda uzun sürer */await bekle(p,()=>neyCaliyor(),20000);await ekran(p,'quran');assert.equal(await p.evaluate(()=>neyCaliyor()),false);
  await p.click('#tabbar button[data-k=lib]');await bekle(p,()=>neyCaliyor());await p.evaluate(()=>openCat('sifa'));assert.equal(await p.evaluate(()=>neyCaliyor()),false);await p.evaluate(()=>closeCat());await bekle(p,()=>neyCaliyor());
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});assert.equal(await p.evaluate(()=>neyCaliyor()),false);await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});await bekle(p,()=>neyCaliyor());
  await p.click('#tabbar button[data-k=today]');await p.getByRole('button',{name:'Arka planda ney'}).click();assert.equal(await p.evaluate(()=>neyCaliyor()),false);await p.evaluate(()=>flush());await p.reload();await p.click('#tabbar button[data-k=self]');await p.waitForTimeout(500);assert.deepEqual(await p.evaluate(()=>[S.ney,neyCaliyor()]),[false,false])},{seed:{zm2:JSON.stringify({setupDone:true,welcome:false,themeV:2,ts:1})}});

T('ney sesi: patlamaz, sessiz değildir, döngü başı ve sonu sessizdir',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(async()=>{const b=await neyHazirla(),d=b.getChannelData(0),u=(a,z)=>{let m=0;for(let i=a|0;i<z;i++)m=Math.max(m,Math.abs(d[i]));return m};return[b.duration,u(0,d.length),u(0,240),u(d.length-240,d.length),d.every(Number.isFinite)]});
  assert.ok(r[0]>60&&r[1]>.1&&r[1]<.95&&r[2]<.01&&r[3]<.01&&r[4],JSON.stringify(r))});

T('modlar: hazır modlar tasavvufî; eskilerden yalnızca hiç değiştirilmemiş olanlar kalkar',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(()=>{const e=ESKI.map(([id,name,icon,o])=>({id,name,icon,s:{...DEF,...o},auto:null}));e[1].name='Benim gecem';e[2].s.fs=3;e[3].auto={from:'21:00',to:'05:00'};S.modes=[...e,{id:'u1',name:'Benim',icon:'🌿',s:snap(),auto:null}];S.modeId=e[4].id;S.bootMode=e[5].id;S.seeded=e.map(m=>m.id);seedModes();const a=S.modes.map(m=>m.name);S.modes=S.modes.filter(m=>m.id!=='t_sema');seedModes();return[a,S.modes.some(m=>m.id==='t_sema')]});
  assert.deepEqual(r[0].slice(0,12),['Sükûn','Seher','Dergâh','Semâ','Gülistan','Muhabbet','Murâkabe','Halvet','Mütâlaa','Firuze','Kandil','Erguvan']);assert.deepEqual(r[0].slice(12).sort(),['Benim','Benim gecem','Şafak','Odak','Açık gün','AMOLED'].sort());assert.equal(r[1],false);
  await p.evaluate(()=>{goTab('set');openSub('modes')});await p.getByRole('button',{name:/Halvet/}).click();assert.deepEqual(await p.evaluate(()=>[S.theme,S.sUi,S.vib]),['amoled',false,false])});


const wav=sn=>{const n=8000*sn,w=Buffer.alloc(44+n*2);w.write('RIFF',0);w.writeUInt32LE(36+n*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(8000,24);w.writeUInt32LE(16000,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)w.writeInt16LE(Math.sin(i/4)*8000|0,44+i*2);return w};
T('açılış ağı beklemez: sunucu çok yavaşken de hemen açılır; yeni sürüm arkada iner, yenileyince gelir',async({sayfa,st})=>{const p=await sayfa();await hazirSW(p);
  st.gecikme=6000;const t=Date.now();await p.goto('/',{waitUntil:'commit'});await p.locator('#today .evtar').waitFor();assert.ok(Date.now()-t<4000,'açılış '+(Date.now()-t)+' ms');st.gecikme=0;
  const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');st.degis={'/index.html':h=>h.replace('<title>Kalp','<title>Yeni Kalp'),'/':h=>h.replace('<title>Kalp','<title>Yeni Kalp')};
  st.sw=sw.replace(/PREFIX \+ "[0-9a-f]+"/,'PREFIX + "yenisurum"');assert.notEqual(st.sw,sw);
  await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1));await p.getByRole('button',{name:'Yenile'}).click();await bekle(p,()=>document.title==='Yeni Kalp');
  assert.deepEqual(await p.evaluate(()=>caches.keys()),['zikirmatik-yenisurum'])});

T('yarım yayın: sayfa ile sürüm uyuşmazsa yeni sürüm kurulmaz, eskisi çalışmayı sürdürür',async({c,sayfa,st})=>{const p=await sayfa();await hazirSW(p);const eski=await p.evaluate(()=>caches.keys());
  st.sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8').replace(/PREFIX \+ "[0-9a-f]+"/,'PREFIX + "yarim"');const bos=h=>h.replace(/assets\/index-[^"]+\.js/g,'assets/baska.js');st.degis={'/index.html':bos,'/':bos};
  await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>1).then(()=>1));await p.waitForTimeout(1200);assert.deepEqual(await p.evaluate(()=>caches.keys()),eski);
  await cevrimdisi(c,st,true);await p.goto('/');await p.locator('#today .evtar').waitFor()});

T('hatim planı: günlük pay kalan âyetlerden çıkar, okudukça değişmez, geçen gün suçlamaz, yedekte taşınır, geri alınır',async({sayfa})=>{const p=await sayfa();await p.clock.install({time:new Date('2026-12-23T09:00:00Z')});await p.goto('/');await p.evaluate(async()=>{await kuranYukle();goTab('quran')});
  await p.getByRole('button',{name:/^Hatim/}).click();await p.getByRole('button',{name:'30 gün içinde hatim'}).click();await p.getByText(/Bugünün payı 208 âyet/).waitFor();assert.deepEqual(await p.evaluate(()=>[S.kPlan,planGun(),gunlukPay()]),['2027-01-21',30,208]);
  assert.deepEqual(await p.evaluate(()=>{okundu(2,200);const a=gunlukPay();const j=exportJSON();S.kPlan='';importData(j,'replace');return[a,S.kPlan,sanitize({kPlan:'2027-99-99'}).kPlan,sanitize({kPlan:5}).kPlan]}),[208,'2027-01-21','','']);
  await p.evaluate(()=>hatimSheet());await p.getByLabel('Bitirmek istediğin gün').fill('2026-12-23');await bekle(p,()=>planGun()===1);assert.equal(await p.evaluate(()=>gunlukPay()),6236);
  await p.evaluate(()=>flush());await p.clock.setFixedTime(new Date('2026-12-25T09:00:00Z'));await p.reload();await p.evaluate(async()=>{await kuranYukle();goTab('quran');hatimSheet()});await p.getByText(/Seçtiğin gün geçti. İstersen yeni bir gün seç/).waitFor();assert.equal(await p.evaluate(()=>gunlukPay()),0);
  await p.evaluate(()=>{S.kPlan=planTarihi(60);hatimSheet()});await p.getByRole('button',{name:/yeni hatme başla/}).click();assert.equal(await p.evaluate(()=>S.kPlan),'');await p.getByRole('button',{name:'Geri al'}).click();assert.equal(await p.evaluate(()=>S.kPlan===planTarihi(60)&&S.kIl[2]===200),true)});

T('Kur’an: üstteki düğme okunuş ve anlamı değiştirir, ekrandaki âyet yerinde kalır; açılış sayfası olabilir',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(async()=>{await kuranYukle();sureAc(36,40)});await p.locator('[data-a="40"]').waitFor();await p.waitForTimeout(700);
  const ust=()=>p.evaluate(()=>{const h=document.querySelector('#catb');return+[...h.querySelectorAll('.ayet')].find(x=>x.offsetTop+x.offsetHeight>h.scrollTop+80).dataset.a});const b=p.locator('#kgec'),i=await ust();assert.ok(Math.abs(i-40)<=1);
  for(const g of['okunus','anlam','ikisi']){await b.click();await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>S.kGor),g);assert.ok(Math.abs(await ust()-40)<=1,g+' '+await ust());assert.equal(await p.evaluate(()=>S.kSon.a),40)}
  await p.evaluate(()=>openCat('fav'));assert.equal(await b.isVisible(),false);
  await p.evaluate(()=>{S.start='quran';save();flush()});await p.reload();await bekle(p,()=>TAB==='quran')});

T('ana sayfa sırası: değişir, kalıcıdır, yeni bölüm sona gelir, ilk sıraya dönülür',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{goTab('set');openSub('ev')});
  await p.getByRole('button',{name:'Bölümlerin sırasını değiştir…'}).click();await p.getByRole('button',{name:'Hızlı erişim, yukarı'}).click();await p.getByRole('button',{name:'Tamam',exact:true}).click();assert.deepEqual(await p.evaluate(()=>S.evSira.slice(0,2)),['hiz','soz']);await p.evaluate(()=>flush());await p.reload();await p.locator('#today .evtar').waitFor();
  const once=()=>p.evaluate(()=>{const t=document.querySelector('#today').textContent;return t.indexOf('Hızlı erişim')<t.indexOf('Gönül Sözleri')});assert.equal(await once(),true);
  assert.deepEqual(await p.evaluate(()=>{S.evSira=['soru','yok','hiz'];const a=evSirasi();return[a.slice(0,3),a.length===new Set(a).size,sanitize({evSira:['hiz','hiz',3,'<b>']}).evSira]}),[['soru','hiz','soz'],true,['hiz']]);
  await p.evaluate(()=>evSiraSheet(renderToday));await p.getByRole('button',{name:'İlk sıraya dön'}).click();await p.getByRole('button',{name:'Tamam',exact:true}).click();assert.equal(await once(),false)});

T('pusula: sapma bildirilirse uyarır, ayarsızken yön göstermez, düzelince yönlendirir',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>{yerYaz(yerSec(YERLER.find(k=>k[0]==='Ankara')));goTab('prayer');DeviceOrientationEvent.requestPermission=async()=>'granted'});
  await p.getByRole('button',{name:'Canlı pusulayı aç'}).click();const olay=(h,a)=>p.evaluate(([h,a])=>dispatchEvent(Object.assign(new Event('deviceorientation'),{webkitCompassHeading:h,webkitCompassAccuracy:a})),[h,a]),tam=()=>p.evaluate(()=>document.querySelector('.kdaire').classList.contains('tam')),d=p.locator('.kible [role=status]');
  await olay(154,10);assert.match(await d.textContent(),/Telefonu yatay tut/);assert.equal(await tam(),true);
  await olay(154,45);assert.match(await d.textContent(),/45° kadar şaşabilir.*8 çizer/);assert.equal(await tam(),false);
  await olay(154,-1);assert.match(await d.textContent(),/Pusula ayar istiyor/);await olay(154,8);assert.equal(await tam(),true)});

T('sesli zikir: dosya seçilir, sayıyı artırmadan tekrarlar, silinip geri alınır; yedeğe girmez; başka zikirde susar',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>openItem('b1',['b1','b2']));await p.getByText('Sesli zikir',{exact:true}).click();
  const d=p.locator('.sesli input[type=file]');await d.setInputFiles({name:'bozuk.mp3',mimeType:'audio/mpeg',buffer:Buffer.from('ses değil')});await p.getByText('Bu dosya ses olarak açılamadı').waitFor();assert.equal(await p.evaluate(()=>ZSES.say()),0);
  await d.setInputFiles({name:'zikrim.wav',mimeType:'audio/wav',buffer:wav(1)});await p.getByRole('button',{name:'3 kez çal',exact:true}).click();await p.getByRole('button',{name:/Dinle/}).click();await bekle(p,()=>zikirSesi().tur===3,8000);await bekle(p,()=>!zikirSesiCaliyor()&&zikirSesi().tur===1,8000);
  assert.equal(await p.evaluate(()=>S.today.b1||0),0);assert.ok(!(await p.evaluate(()=>exportJSON())).includes('zikrim'));
  await p.getByRole('button',{name:'Durdurana kadar çal'}).click();await p.getByRole('button',{name:/Dinle/}).click();await bekle(p,()=>zikirSesiCaliyor());await p.click('#rring');assert.equal(await p.evaluate(()=>zikirSesiCaliyor()&&S.today.b1===1),true);
  await p.click('#rnext');assert.equal(await p.evaluate(()=>zikirSesiCaliyor()),false);await p.click('#rprev');await p.getByRole('button',{name:'Sesi sil'}).click();await p.getByRole('button',{name:'Telefonumdan ses seç'}).waitFor();await p.getByRole('button',{name:'Geri al'}).click();await p.getByRole('button',{name:/Dinle/}).waitFor();
  await p.click('#rclose');await p.evaluate(()=>{goTab('set');openSub('sound')});await p.getByText('1 kayıt').waitFor();await p.getByRole('button',{name:'Hepsini sil…'}).click();await p.getByRole('button',{name:'Sil',exact:true}).click();await bekle(p,async()=>await ZSES.say()===0)});

// GitHub'daki WebKit'te MediaRecorder yok. Orada aynı akış, süresi kadar WAV üreten bu benzetimle sınanır; gerçek kaydediciyi yalnızca Chromium sınar.
const sahteKaydedici=()=>{if(typeof MediaRecorder!=='undefined')return;window.MediaRecorder=class{constructor(a){this.a=a;this.state='inactive';this.mimeType='audio/wav'}start(){this.state='recording';this.t=Date.now()}
  stop(){this.state='inactive';const n=Math.round((Date.now()-this.t)*8),b=new DataView(new ArrayBuffer(44+n*2)),y=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));y(0,'RIFF');b.setUint32(4,36+n*2,true);y(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,16000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);y(36,'data');b.setUint32(40,n*2,true);for(let i=0;i<n;i++)b.setInt16(44+i*2,Math.sin(i/4)*8000,true);
    setTimeout(()=>{this.ondataavailable({data:new Blob([b.buffer],{type:'audio/wav'})});this.onstop()})}}};
T('sesli zikir: tarayıcı ses kaydedemiyorsa kayıt düğmesi çıkmaz, dosya seçme kalır',async({sayfa})=>{const p=await sayfa();await p.addInitScript(()=>{delete window.MediaRecorder});await p.goto('/');await p.evaluate(()=>openItem('b1',['b1']));await p.getByText('Sesli zikir',{exact:true}).click();
  await p.getByRole('button',{name:'Telefonumdan ses seç'}).waitFor();assert.equal(await p.getByRole('button',{name:'Kendi sesimle kaydet'}).count(),0);assert.doesNotMatch(await p.textContent('.sesli'),/Mikrofon/)});

T('sesli zikir: mikrofon yalnızca düğmeyle açılır, kayıt bitince kapanır; izin yoksa söyler; ekrandan çıkınca kayıt saklanır',async({sayfa})=>{const p=await sayfa();await p.addInitScript(sahteKaydedici);
  await p.addInitScript(()=>{window.__m=0;window.__iz=[];Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{window.__m++;if(window.__red)throw new DOMException('x','NotAllowedError');const c=new AudioContext(),o=c.createOscillator(),d=c.createMediaStreamDestination();o.connect(d);o.start();window.__iz.push(...d.stream.getTracks());return d.stream}}})});
  await p.goto('/');await p.evaluate(()=>openItem('b1',['b1']));await p.getByText('Sesli zikir',{exact:true}).click();const k=p.getByRole('button',{name:'Kendi sesimle kaydet'});await k.waitFor();assert.equal(await p.evaluate(()=>__m),0);
  await p.evaluate(()=>{window.__red=1});await k.click();await p.getByText('Mikrofon izni verilmedi').waitFor();await p.evaluate(()=>{window.__red=0});
  await k.click();await p.getByText(/Kaydediliyor/).waitFor();await p.waitForTimeout(1500);await p.getByRole('button',{name:/Kaydı bitir/}).click();await p.getByRole('button',{name:/Dinle/}).waitFor();assert.equal(await p.evaluate(()=>__iz.every(t=>t.readyState==='ended')),true);
  await p.getByRole('button',{name:/Dinle/}).click();await bekle(p,()=>zikirSesiCaliyor()&&zikirSesi().sn>0);
  await p.getByRole('button',{name:'Yeniden kaydet'}).click();await p.getByText(/Kaydediliyor/).waitFor();await p.waitForTimeout(1300);const once=await p.evaluate(async()=>(await ZSES.oku('b1')).veri.byteLength);await p.click('#rclose');await bekle(p,()=>__iz.length===2&&__iz.every(t=>t.readyState==='ended'));await p.waitForTimeout(500);assert.notEqual(await p.evaluate(async()=>(await ZSES.oku('b1')).veri.byteLength),once)});

T('simge kısayolları: her biri kendi ekranını açar, bilinmeyen Ana Sayfa’yı açar, çevrimdışı da çalışır',async({c,sayfa,st})=>{const p=await sayfa();await hazirSW(p);const L=await p.evaluate(async()=>(await(await fetch('manifest.json')).json()).shortcuts.map(x=>x.url));assert.equal(L.length,4);await cevrimdisi(c,st,true);
  for(const u of[...L,'./?ac=yok']){await p.goto('/'+u.slice(2));const k=u.split('=')[1];await bekle(p,k==='yok'?()=>TAB==='today':()=>TAB!=='today');if(k!=='yok')assert.equal(await p.evaluate(()=>TAB),k);assert.equal(await p.evaluate(()=>location.search),'')}});

T('5.0.0-b7 ekranları dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(async()=>{await kuranYukle();S.uiz=130;S.fsTr=3;S.fsMe=3;S.kPlan=planTarihi(60);applyAll();const K=[],w=ms=>new Promise(r=>setTimeout(r,ms)),durdu=async()=>{let o='',k=0;for(let i=0;i<60&&k<4;i++){await new Promise(r=>setTimeout(r,50));const y=['cback','cnt2','coku'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.left+','+r.right}).join();k=y===o?k+1:0;o=y}},bak=(q,ad)=>{for(const e of document.querySelectorAll(q))if(e.scrollWidth>e.clientWidth+1)K.push(ad)};goTab('quran');hatimSheet();await w(400);bak('#asheet,#asheet .gunsec button','hatim');closeSheet();evSiraSheet(()=>{});await w(400);bak('#asheet','sıra');closeSheet();sureAc(3);await w(300);await durdu();bak('#catb,.kgor button','sûre');const a=document.querySelector('#cnt2').getBoundingClientRect(),b=document.querySelector('#kgec').getBoundingClientRect(),g=document.querySelector('#cback').getBoundingClientRect();if(a.right>b.left+1||a.left<g.right-1||b.right>innerWidth)K.push('üst çubuk '+[g.right,a.left,a.right,b.left,b.right].map(Math.round));closeCat(true);openItem('b1',['b1']);document.querySelector('.sesli').open=true;await w(400);bak('#rbody','sesli');return K});assert.deepEqual(r,[])},{ctx:{viewport:{width:320,height:568}}});

T('âyet tekrarı: sayar, kalıcıdır, aralık ve hedef değişir, metin gizlenir, hatmi değiştirmez, yedekte taşınır',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(async()=>{await kuranYukle();goTab('quran');sureAc(112)});
  await p.getByRole('button',{name:'1. âyet, seçenekler',exact:true}).click();await p.getByRole('button',{name:'Tekrar ederek oku…'}).click();await p.getByRole('button',{name:'3× tekrar',exact:true}).click();await p.getByRole('button',{name:'2. âyeti de ekle'}).click();assert.equal(await p.locator('.tekm .ayet').count(),2);
  assert.equal(await p.evaluate(()=>document.querySelector('.tekm .kok').textContent==='1. '+sure(112).ayet[0][0]),true);
  await p.getByRole('button',{name:/^Okudum/}).click();await p.getByRole('button',{name:/^Okudum · 1/}).click();await p.getByRole('button',{name:/Metni gizle/}).click();assert.equal(await p.locator('.tekm').isVisible(),false);await p.getByRole('button',{name:'Metni göster'}).click();assert.equal(await p.locator('.tekm').isVisible(),true);
  await p.evaluate(()=>flush());await p.reload();await p.evaluate(async()=>{await kuranYukle();goTab('quran')});await p.getByRole('button',{name:/Âyet tekrarı.*112:1-2 · 2 \/ 3/}).click();await p.getByRole('button',{name:/^Okudum · 2/}).click();await p.getByText('Tekrar tamamlandı ✓').waitFor();
  assert.deepEqual(await p.evaluate(()=>{const j=exportJSON(),h=hatimToplam();S.kTek=null;importData(j,'replace');return[h,S.kTek,sanitize({kTek:{s:2,a:9,b:3}}).kTek,sanitize({kTek:{s:2,a:1,b:50}}).kTek]}),[0,{s:112,a:1,b:2,n:3,h:3},null,null]);
  await p.evaluate(()=>tekrarSheet());await p.getByRole('button',{name:'Tekrarı bitir ve kaldır'}).click();assert.equal(await p.evaluate(()=>S.kTek),null)});

T('sûreye kendi sesi: bölüm tekrarı işaretlenen yerde döner; sûreden çıkınca susar; zikir sesiyle karışmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(async()=>{await kuranYukle();goTab('quran');sureAc(112)});await p.getByText('Sesli dinle',{exact:true}).click();
  await p.locator('.sesli input[type=file]').setInputFiles({name:'ihlas.wav',mimeType:'audio/wav',buffer:wav(8)});await p.getByRole('button',{name:/Bölüm tekrarı/}).waitFor();await p.getByRole('button',{name:/Bölüm tekrarı/}).click();await p.getByText('Önce sesi başlat').waitFor();
  await p.getByRole('button',{name:'Durdurana kadar çal'}).click();await p.getByRole('button',{name:/Dinle/}).click();await bekle(p,()=>zikirSesi().sn>.5);await p.getByRole('button',{name:/Bölüm tekrarı/}).click();await p.waitForTimeout(1300);await p.getByRole('button',{name:/bitişi işaretle/}).click();
  await bekle(p,()=>zikirSesi().tur>=2,6000);assert.ok(await p.evaluate(()=>{const z=zikirSesi();return z.sn<=z.aralik.s+.5&&z.aralik.s<4}));await p.getByRole('button',{name:/tamamını çal/}).click();assert.equal(await p.evaluate(()=>zikirSesi().aralik),null);
  await p.click('#cback');await bekle(p,()=>!zikirSesiCaliyor());assert.deepEqual(await p.evaluate(async()=>[!!(await ZSES.oku('q:112')),await ZSES.say()]),[true,1]);
  await p.evaluate(()=>{sureAc(112)});await p.getByRole('button',{name:/Dinle/}).click();await bekle(p,()=>zikirSesiCaliyor());await p.evaluate(()=>sureAc(113));assert.equal(await p.evaluate(()=>zikirSesiCaliyor()),false)});

T('âyet tekrarı ve sûre sesi dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');assert.deepEqual(await p.evaluate(async()=>{await kuranYukle();S.uiz=130;S.fsTr=3;S.fsMe=3;applyAll();const K=[],w=ms=>new Promise(r=>setTimeout(r,ms)),bak=(q,ad)=>{for(const e of document.querySelectorAll(q))if(e.scrollWidth>e.clientWidth+1)K.push(ad)};await ZSES.koy('q:2',{ad:'x',tur:'audio/wav',veri:new ArrayBuffer(9)});goTab('quran');sureAc(2);document.querySelector('.sesli').open=true;await w(400);bak('#catb,.sesli .gunsec button','ses');tekrarBaslat(2,282);await w(400);bak('#asheet,.tekm,#asheet .gunsec button','tekrar');return K}),[])},{ctx:{viewport:{width:320,height:568}}});

T('ilk açılış: dosyalar inerken kalp görünür, uygulama hazır olunca kalkar',async({sayfa,st})=>{const p=await sayfa();const js=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').match(/assets\/[^"]+\.js/)[0];await p.route('**/'+js,async r=>{await new Promise(x=>setTimeout(x,2500));await r.continue()});
  await p.goto('/',{waitUntil:'commit'});await bekle(p,()=>{const e=document.querySelector('#yukle');return e&&+getComputedStyle(e).opacity===1&&e.querySelector('img').naturalWidth>0},2400);await p.locator('#today .evtar').waitFor();await bekle(p,()=>!document.querySelector('#yukle'))},{ctx:{serviceWorkers:'block'}});
});

T('gönül sözleri: arşiv kuralları, son 30 yinelenmez, günün sözü sabit',async({sayfa})=>{
  const V=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/content/sozler/sozler.json'),'utf8')),d=s=>V.kaynaklar[s[1]].d;
  assert.ok(V.sozler.filter(s=>d(s)!=='d').length>=300);assert.equal(new Set(V.sozler.map(s=>s[0])).size,V.sozler.length);assert.equal(new Set(V.sozler.map(s=>s[2])).size,19);
  for(const s of V.sozler){assert.equal(s.length,7);assert.ok(s.every(x=>x!==''),s[0]);assert.match(d(s),/^[erd]$/);assert.doesNotMatch(s.slice(3).join(' '),/[\u0600-\u06ff\ufffd|]/)}
  for(const k of V.kaynaklar)assert.equal(/atfedilir$/.test(k.kim),k.d==='d',k.kim);
  const p=await sayfa();await p.goto('/');
  const L=await p.evaluate(()=>Array.from({length:120},()=>{const x=yeniSoz();return[x.id,x.d]}));
  L.forEach(([id,du],i)=>{assert.notEqual(du,'d');assert.ok(!L.slice(Math.max(0,i-30),i).some(x=>x[0]===id),'yinelendi '+i)});
  const g=await p.evaluate(()=>{const f=(a,s)=>gununSozu(new Date(2026,11,a,s)).id;return{ayni:f(23,0)===f(23,23),fark:Array.from({length:GONUL.length},(_,i)=>f(1+i,9)),n:GONUL.length}});
  assert.ok(g.ayni);assert.equal(new Set(g.fark).size,g.n)});

T('gönül sözleri: her açılışta ve Ana Sayfa’ya dönünce yeni söz, çevrimdışı da çalışır',async({sayfa,st})=>{
  const p=await sayfa();await p.goto('/');await p.evaluate(()=>{S.welcome=true;save();flush()});
  const gor=new Set();for(let i=0;i<4;i++){await p.reload();await p.locator('#welcome.on').waitFor();const t=await p.textContent('#wdus p');assert.equal(await p.locator('#today .gsoz .gmetin').textContent(),t);gor.add(t)}
  assert.equal(gor.size,4);await p.click('#wgo');await bekle(p,()=>!document.querySelector('#welcome').classList.contains('on'));
  const oku=()=>p.locator('#today .gsoz .gmetin').textContent(),a=await oku();
  await p.evaluate(()=>{goTab('self');goTab('today')});assert.equal(await oku(),a);
  await p.evaluate(()=>{const n=Date.now;goTab('self');Date.now=()=>n()+180000;goTab('today');Date.now=n});assert.notEqual(await oku(),a);
  const b=await oku();await p.locator('#today').getByRole('button',{name:'Yeni söz'}).click();assert.notEqual(await oku(),b);
  await p.evaluate(()=>{S.evSoz=false;refresh()});assert.equal(await p.locator('#today .gsoz').count(),0)});

T('gönül sözleri: okuma, gezinme, arama, favori, kopyalama, not ve yedek',async({sayfa,c})=>{
  const p=await sayfa();await p.goto('/');await p.evaluate(()=>{window.__k='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__k=t}},configurable:true});Object.defineProperty(navigator,'share',{value:undefined,configurable:true});goTab('think')});
  await p.getByRole('button',{name:/^Gönül Sözleri/}).click();await p.getByRole('button',{name:/^Söz ara/}).click();
  const h=p.locator('#catb');await h.getByLabel('Söz ara').fill('kovanım yağma');await h.getByText('1 söz',{exact:true}).waitFor();
  await h.getByLabel('Söz ara').fill('');await h.getByLabel('Kişi',{exact:true}).selectOption('Yunus Emre');await h.getByLabel('Konu',{exact:true}).selectOption('ilim');
  await h.locator('.group button').first().click();
  assert.equal(await h.locator('.gkim').textContent(),'Yunus Emre');assert.match(await h.locator('.gkay').textContent(),/Dîvânı · Eserden/);
  for(const x of['Bugün kendine sor','Bugünün tefekkürü','Bugünün adımı'])await h.getByText(x,{exact:true}).waitFor();
  const ilk=await h.locator('.gmetin').textContent();assert.ok(await h.getByRole('button',{name:'‹ Önceki'}).isDisabled());
  await h.getByRole('button',{name:'Sonraki ›'}).click();assert.notEqual(await h.locator('.gmetin').textContent(),ilk);await h.getByRole('button',{name:'‹ Önceki'}).click();assert.equal(await h.locator('.gmetin').textContent(),ilk);
  await h.getByRole('button',{name:'Kopyala'}).click();assert.equal(await p.evaluate(()=>__k),ilk+'\n\n— Yunus Emre\nKaynak: Yunus Emre Dîvânı');
  await h.getByRole('button',{name:'Favori söz'}).click();await h.locator('textarea').fill('Çok güzel: ğüşıöç İ');await h.getByRole('button',{name:'Kaydet',exact:true}).click();
  await h.getByText('Çok güzel: ğüşıöç İ').waitFor();await p.evaluate(()=>flush());await p.reload();
  await p.evaluate(()=>{goTab('think');openCat('d:sozfav')});await h.getByText('Yunus Emre',{exact:true}).waitFor();await p.evaluate(()=>openCat('d:soznot'));await h.locator('.group button').first().click();
  await h.getByText('Çok güzel: ğüşıöç İ').waitFor();assert.equal(await h.getByRole('button',{name:'Favori söz'}).getAttribute('aria-pressed'),'true');
  const y=await p.evaluate(()=>{const d=sanitize(JSON.parse(JSON.stringify(S)));return[Object.keys(d.szFav).length,defter().length,defter()[0].k]});assert.equal(y[0],1);assert.equal(y[1],1);assert.match(y[2],/^gonul:[0-9a-f]{8}$/);
  await p.evaluate(()=>openCat('d:sozatif'));await h.locator('.group button').first().click();assert.match(await h.locator('.gkim').textContent(),/atfedilir$/);assert.match(await h.locator('.gkay').textContent(),/Doğrulanamadı/)});

T('modlar 5.0.0-b6: dokunulmamış hazır modlar yenilenir, kişinin değiştirdiği aynen kalır; italik bir kez kapanır',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const r=await p.evaluate(()=>{S.modes=ONCEKI.map(([id,name,icon,o])=>({id,name,icon,s:{...DEF,ital:true,...o},auto:null}));S.modes[2].s.fsTr=3;S.modes[3].name='Benim';const d=JSON.stringify([S.modes[2],S.modes[3]]);S.modes[0].auto={from:'05:00',to:'08:00'};S.seeded=ONCEKI.map(m=>m[0]);S.ital=true;seedModes();
    const m=i=>S.modes.find(x=>x.id===i),a=[m('t_gulistan').s.theme,m('t_sukun').s.ital,m('t_sukun').auto.from,JSON.stringify([m('t_dergah'),m('t_sema')])===d,S.modes.length,S.ital];S.ital=true;seedModes();return[...a,S.ital]});
  assert.deepEqual(r,['gul',false,'05:00',true,12,false,true])});

T('alt pencere kapalıyken hiçbir yerinden görünmez; ana sayfada uygulama adı yazmaz',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.waitForTimeout(500);
  const v=()=>p.evaluate(()=>getComputedStyle(document.querySelector('#asheet')).visibility);assert.equal(await v(),'hidden');
  await p.click('#tabbar button[data-k=more]');await p.locator('#more .row').filter({hasText:/^Tema/}).click();assert.equal(await v(),'visible');await p.waitForTimeout(500);await p.locator('#asheet').getByRole('button',{name:/^Firuze/}).click();await bekle(p,()=>getComputedStyle(document.querySelector('#asheet')).visibility==='hidden');assert.equal(await p.evaluate(()=>S.theme),'firuze');
  await p.click('#tabbar button[data-k=today]');assert.doesNotMatch(await p.textContent('#today .evbas'),/Kalp/);assert.equal(await p.locator('#today h1').count(),1)});

T('okunuş ve anlam her temada ayrı renkte ve okunaklı',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(()=>kuranYukle());
  const r=await p.evaluate(async()=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return[...cv.getImageData(0,0,1,1).data]},l=c=>{const a=rgb(c).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]},
    k=(a,b)=>{const[x,y]=[l(a),l(b)].sort((m,n)=>n-m);return(x+.05)/(y+.05)},R=[],g=(q,o='color')=>getComputedStyle(document.querySelector(q))[o];
    document.documentElement.dataset.anim='off';S.anim='off';
    const bak=(ad,ok,an,zemin)=>{const a=g(ok),b=g(an),z=g(zemin,'backgroundColor'),fark=rgb(a).slice(0,3).reduce((t,v,i)=>t+Math.abs(v-rgb(b)[i]),0);if(rgb(z)[3]!==255)R.push([ad,'zemin saydam',z]);if(fark<60||k(a,z)<4.5||k(b,z)<7)R.push([ad,a,b,z,fark,k(a,z).toFixed(1),k(b,z).toFixed(1)])};
    for(const t of THEMES.map(x=>x[0])){S.theme=t;applyAll();openItem('b1',['b1']);bak(t+' zikir','.paper .ok','.paper .an','.paper');closeReader();for(const n of[false,true]){S.kGece=n;sureAc(112);geceUygula();bak(t+' kuran'+(n?' gece':''),'.kok','.kan','.kitap')}closeCat(true)}return[THEMES.length,R]});
  assert.deepEqual(r,[14,[]])});

T('Kur’an kitap gibi: metin değişmeden akar, numara metnin içindedir, yer başlıkta görünür',async({sayfa})=>{const p=await sayfa();await p.goto('/');await p.evaluate(async()=>{await kuranYukle();goTab('quran');sureAc(36)});await p.locator('.kitap .ayet').first().waitFor();
  const oku=()=>p.evaluate(()=>{const s=sure(36),temiz=e=>{const k=e.cloneNode(true);k.querySelectorAll('.ano,.knot b').forEach(x=>x.remove());return k.textContent.trim()};return[...document.querySelectorAll('.ayet')].map((d,i)=>{const o=d.querySelector('.kok'),a=d.querySelector('.kan');return(!o||temiz(o)===s.ayet[i][0].trim())&&(!a||temiz(a).replace(/\s/g,'')===s.ayet[i][1].replace(/[|\s]/g,''))}).filter(Boolean).length});
  assert.equal(await oku(),83);await p.evaluate(()=>{S.kGor='anlam';renderCat()});assert.equal(await oku(),83);
  assert.deepEqual(await p.evaluate(()=>[getComputedStyle(document.querySelector('.ayet')).display,document.querySelectorAll('.ayet p .ano').length]),['inline',83]);
  await p.evaluate(()=>{const h=document.querySelector('#catb');h.scrollTop=document.querySelector('[data-a="40"]').offsetTop-70});await bekle(p,()=>/· (39|40) \/ 83/.test(document.querySelector('#cnt2').textContent));assert.ok(await p.evaluate(()=>S.kSon.s===36&&S.kSon.a>=39&&S.kSon.a<=40))});

T('kendi ney kaydı: seçilir, çalar, yenilemede kalır, yedeğe girmez; bozuk dosya alınmaz; hazır kayda dönülür',async({sayfa})=>{const p=await sayfa();await p.goto('/');
  const n=8000*3,w=Buffer.alloc(44+n*2);w.write('RIFF',0);w.writeUInt32LE(36+n*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(8000,24);w.writeUInt32LE(16000,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)w.writeInt16LE(Math.sin(i/4)*8000|0,44+i*2);
  await p.evaluate(()=>{window.__c=0;const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__c++;return o.call(this)};goTab('set');openSub('sound')});
  const d=p.locator('#subb input[type=file]');await p.getByText('Hazır ney kaydı',{exact:true}).waitFor();
  await d.setInputFiles({name:'bozuk.mp3',mimeType:'audio/mpeg',buffer:Buffer.from('ses değil')});await p.getByText('Bu dosya ses olarak açılamadı').waitFor();assert.equal(await p.evaluate(()=>window.__c),0);
  await d.setInputFiles({name:'neyim.wav',mimeType:'audio/wav',buffer:w});await p.getByText('neyim.wav').waitFor();await p.locator('#subb .sec').first().click();await bekle(p,()=>neyCaliyor()&&window.__c>0,20000);
  assert.ok(!(await p.evaluate(()=>exportJSON())).includes('neyim'));await p.evaluate(()=>flush());
  await p.reload();await p.evaluate(()=>{goTab('set');openSub('sound')});await p.getByText('neyim.wav').waitFor();await p.getByRole('button',{name:'Hazır ney kaydına dön'}).click();await p.getByText('Hazır ney kaydı',{exact:true}).waitFor();assert.equal(await p.evaluate(async()=>!!(await neyDosyaOku())),false)});

/* Sesli okuma: gerçek ses yerine, okunan metni ve sırasını kaydeden bir motor kullanılır. */
const sahteSes=(p,L=[{name:'Yelda',lang:'tr-TR',localService:true}],ms=60)=>p.addInitScript(([L,ms])=>{window.__o=[];window.__ms=ms;let z=0;const V=L.map(v=>({voiceURI:v.name,default:false,...v}));
  window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
  const m={speaking:false,getVoices:()=>V,addEventListener(){},cancel(){clearTimeout(z);m.speaking=false},speak(u){__o.push([u.text,u.voice?.name,u.rate,u.pitch]);m.speaking=true;z=setTimeout(()=>{u.onstart?.();z=setTimeout(()=>{m.speaking=false;u.onend?.()},window.__ms)})}};
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:m})},[L,ms]);
const okunan=p=>p.evaluate(()=>__o.map(x=>x[0]).join(' '));

T('sesli okuma: söz ekranını sırayla okur, okunanı işaretler, duraklar, sürer, bitince kapanır',async({sayfa})=>{const p=await sayfa();await sahteSes(p,undefined,250);await p.goto('/');await p.locator('#today .gsoz').getByRole('button',{name:'Sözü aç'}).click();const t=(await p.locator('#catb .gmetin').textContent()).trim();
  await p.click('#coku');await p.locator('.okubar').waitFor();await p.locator('#catb .gmetin.okunuyor').waitFor();await p.getByRole('button',{name:'Okumayı duraklat'}).click();const n=await p.evaluate(()=>__o.length);await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>__o.length),n);
  await p.evaluate(()=>{__ms=20});await p.getByRole('button',{name:'Okumayı sürdür'}).click();await p.locator('.okubar').waitFor({state:'detached'});const hf=x=>x.replace(/[^\p{L}\p{N}]/gu,''),o=await okunan(p);assert.ok(hf(o).includes(hf(t)),o.slice(0,200));for(const x of await p.locator('#catb > .dpar').allTextContents())assert.ok(hf(o).includes(hf(x)),x);assert.doesNotMatch(o,/Paylaş|Kopyala|Kaynak/);assert.equal(await p.locator('.okunuyor').count(),0)});

T('sesli okuma: Kur’an’da yalnız anlam okunur, okunuş okunmaz; âyetten başlar; sûreden çıkınca susar',async({sayfa})=>{const p=await sayfa();await sahteSes(p,undefined,400);await p.goto('/');await p.evaluate(()=>sureAc(1));await p.locator('.ayet').nth(6).waitFor();
  await p.getByRole('button',{name:/^3\. âyet, seçenekler/}).click();await p.getByRole('button',{name:'Anlamı buradan sesli oku'}).click();await p.locator('.ayet[data-a="3"] .okunuyor').waitFor();const [ok,an]=await p.evaluate(()=>SURELER[0].ayet[2]);const o=await okunan(p);const hf=x=>x.replace(/[^\p{L}]/gu,'');assert.ok(hf(an).startsWith(hf(o).slice(0,20)),o);assert.doesNotMatch(o,/[.!?;:],/);assert.ok(!o.includes(ok.slice(0,12)));
  await p.click('#cback');await p.locator('.okubar').waitFor({state:'detached'});const n=await p.evaluate(()=>__o.length);await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>__o.length),n)});

T('sesli okuma: ekran yeniden çizilince yerinden sürer',async({sayfa})=>{const p=await sayfa();await sahteSes(p,undefined,5000);await p.goto('/');await p.evaluate(()=>sureAc(36,5));await p.locator('.ayet').nth(80).waitFor();await p.waitForTimeout(500);await p.click('#coku');await p.locator('.okunuyor').waitFor();const a=await p.evaluate(()=>document.querySelector('.okunuyor').closest('.ayet').dataset.a);await p.evaluate(()=>renderCat());await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>document.querySelector('.okunuyor').closest('.ayet').dataset.a),a);assert.equal(await p.evaluate(()=>__o.length),1)});

T('sesli okuma: zikrin anlamı okunur, hız kalıcı; ekran kapanınca susar',async({sayfa})=>{const p=await sayfa();await sahteSes(p,undefined,3000);await p.goto('/');await p.evaluate(()=>openItem('b1',['b1']));await p.getByRole('button',{name:'Anlamı sesli oku'}).click();await p.locator('.paper .an.okunuyor').waitFor();const o=await okunan(p);assert.match(o,/^Allâh'ım, seni hatırlamayı/);
  await p.getByRole('button',{name:/^Okuma hızı/}).click();assert.equal(await p.evaluate(()=>__o.at(-1)[2].toFixed(2)),'1.08');await bekle(p,()=>JSON.parse(localStorage.zm2).okHiz==='1.2');await p.click('#rclose');await p.locator('.okubar').waitFor({state:'detached'})});

T('sesli okuma: Türkçe ses yoksa ya da yalnız internetteyse okumaz, nasıl ekleneceğini söyler',async({sayfa})=>{const p=await sayfa();await sahteSes(p,[{name:'İnternet',lang:'tr-TR',localService:false},{name:'English',lang:'en-US',localService:true}]);await p.goto('/');await p.locator('#today .gsoz').getByRole('button',{name:'Sesli oku'}).click();await p.getByText('Türkçe ses bulunamadı').waitFor();assert.equal(await p.evaluate(()=>__o.length),0)});

T('sesli okuma: metin bölme hiçbir harfi düşürmez',async({sayfa})=>{const p=await sayfa();await p.goto('/');const r=await p.evaluate(async()=>{await kuranYukle();const s=x=>x.replace(/[^\p{L}\p{N}]/gu,'');let k=0,u=0;const L=[...SURELER.flatMap(x=>x.ayet.map(a=>duzAnlam(a))),...GONUL.map(x=>x.t)];const e=document.createElement('p');for(const t of L){e.textContent=t;const m=okunacakMetin(e),b=bol(m);if(s(b.join(''))!==s(t.replace(/\(s\.?a\.?v\.?\)/gi,'sallallâhu aleyhi ve sellem').replace(/\(a\.?s\.?\)/gi,'aleyhisselâm')))k++;u=Math.max(u,...b.map(x=>x.length))}return[L.length,k,u]});assert.ok(r[0]>6700);assert.equal(r[1],0);assert.ok(r[2]<=200,'en uzun '+r[2])});

T('sesli okuma düğmesi ve çubuğu dar ekran ve büyük yazıda taşmaz',async({sayfa})=>{const p=await sayfa();await sahteSes(p,undefined,9000);await p.setViewportSize({width:320,height:640});await p.goto('/');for(const v of ['d:gonul','d:yazi:ofke','d:konu:ofke','d:soru','hadis','sifa','q:2']){await p.evaluate(v=>openCat(v),v);const b=p.locator('#coku');await b.waitFor();await b.click();await p.locator('.okubar').waitFor();await p.evaluate(async()=>{/* sayfa açılış kayması bitsin */let o='',k=0;for(let i=0;i<60&&k<4;i++){await new Promise(r=>setTimeout(r,50));const y=['cback','cnt2','coku'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.left+','+r.right}).join();k=y===o?k+1:0;o=y}});const r=await p.evaluate(()=>{const c=document.querySelector('.okubar').getBoundingClientRect(),h=document.querySelector('#catb'),n=document.querySelector('#coku').getBoundingClientRect(),t=document.querySelector('#cnt2').getBoundingClientRect();return[c.left>=0&&c.right<=320,h.scrollWidth<=h.clientWidth,t.right<=n.left+1]});assert.deepEqual(r,[true,true,true],v);await b.click();await p.locator('.okubar').waitFor({state:'detached'})}},{hadis:true});

T('sesli okuma: ton toktur, kaliteli ses kendiliğinden seçilir; ses ve ton ayarda dinlenir ve saklanır',async({sayfa})=>{const p=await sayfa();await sahteSes(p,[{name:'Yelda',lang:'tr-TR',localService:true,default:true},{name:'Cem (Enhanced)',lang:'tr-TR',localService:true}],50);await p.goto('/');await p.evaluate(()=>{goTab('set');openSub('sound')});
  await p.getByRole('button',{name:'▶ Sesi dene'}).click();const o=await p.evaluate(()=>__o.at(-1));assert.equal(o[1],'Cem (Enhanced)');assert.equal(o[3],.8);await p.getByRole('button',{name:'Çok tok'}).click();await bekle(p,()=>__o.at(-1)[3]===.65);
  await p.getByText('Okuyan ses',{exact:true}).click();await p.getByRole('button',{name:/1\. Cem/}).waitFor();await p.getByRole('button',{name:/2\. Yelda/}).click();await bekle(p,()=>__o.at(-1)[1]==='Yelda');await p.getByRole('button',{name:'✓ 2. Yelda'}).waitFor();await p.getByRole('button',{name:'Tamam',exact:true}).click();await bekle(p,()=>{const s=JSON.parse(localStorage.zm2);return s.okSes==='Yelda'&&s.okTon==='0.65'});
  assert.equal(await p.evaluate(()=>{const e=document.createElement('p');e.textContent='“İhsan” (iyilik), Allâh’ı görür gibi (olmaktır).';return okunacakMetin(e)}),"İhsan, iyilik, Allâh'ı görür gibi, olmaktır.")});
