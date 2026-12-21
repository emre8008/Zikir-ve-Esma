// src/content/kuran.json dosyasını Ahmed Hulûsi'nin resmî sitesindeki metinden üretir ve denetler.
// Kullanım: node tools/kuran-hazirla.cjs <site klasörü> <epub klasörü> <okunuş json>
//   site : https://www.ahmedhulusi.org/tr/kuran/NNN-… sayfaları, NNN.html adıyla (114 dosya)
//   epub : “Kur’ân-ı Kerîm Çözümü (Sûrelerin Nüzûl Sırasına Göre)” e-kitabının açılmış hâli
//   json : npm quran-json 3.1.2 dist/quran_transliteration.json (yalnızca numaraları karşılaştırmak için)
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const [,,SITE,EPUB,KARS]=process.argv;
// Hafs/Kûfe sayımı: sûre başına âyet sayıları
const SAY=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
// Site sayfasında eksik kalmış ya da araya sayfa kodu karışmış âyetler; bütün hâlinde kitaptan alınır.
const KITAPTAN=['2:34','3:155','5:76','7:75','11:73','22:24','65:12'];
const VARLIK={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—',hellip:'…'};
const duz=x=>x.replace(/<[^>]+>/g,'').replace(/&(#x?[0-9a-f]+|\w+);/gi,(m,k)=>{
  if(k[0]==='#')return String.fromCodePoint(/^#x/i.test(k)?parseInt(k.slice(2),16):+k.slice(1));
  assert.ok(k in VARLIK,'bilinmeyen karakter kodu '+m);return VARLIK[k]}).replace(/\s+/g,' ');
// Anlam: "ana|açıklama|ana|…" — tek sıradakiler yazarın parantez içi açıklamalarıdır
const birlestir=L=>{const o=[''];for(const[ek,s]of L){assert.ok(!s.includes('|'));if((o.length%2===0)===ek)o[o.length-1]+=s;else if(s)o.push(s)}
  const t=o.join('|').replace(/ +/g,' ').trim();return t.replace(/ ?\|$/,'')};
// İç içe <span> olabilir: açıklama, onu açan <span> kapanana kadar sürer (sitede fazladan </span> var; sayılmaz)
const parcala=x=>{const L=[];let der=0,ac=0,i=0;for(const m of x.matchAll(/<span([^>]*)>|<\/span>/g)){
  L.push([ac>0,duz(x.slice(i,m.index))]);i=m.index+m[0].length;
  if(m[1]!==undefined){der++;if(!ac&&m[1].includes('verse-comment'))ac=der}else if(der){if(ac===der)ac=0;der--}}
  L.push([false,duz(x.slice(i))]);return L};

const INCE=new Set(['text_13','text_27']); // e-kitapta ince yazı = yazarın açıklaması
const kitapAnlam=x=>{const L=[...x.matchAll(/<span class="(text_\d+)"[^>]*>([^<]*(?:<(?!\/?span)[^>]*>[^<]*)*)<\/span>/gs)].map(m=>[INCE.has(m[1]),duz(m[2])]);
  const t=birlestir(L);return t.replaceAll('|','').replace(/ /g,'')===duz(x).replace(/ /g,'')?t:duz(x).trim()};
function kitapOku(){const R={};
  for(const f of fs.readdirSync(EPUB).filter(f=>/^index_split_\d+\.html$/.test(f)&&+f.slice(12,15)>=17).sort()){
    const t=fs.readFileSync(path.join(EPUB,f),'utf8'),b=[...t.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)].map(m=>duz(m[1]).trim()).filter(Boolean).join(' ').match(/^(\d+) (\d+)\./);
    const V=[],on=[];
    for(const[,x]of t.matchAll(/<p class="[^"]*"[^>]*>(.*?)<\/p>/gs)){const s=duz(x).trim();if(!s)continue;
      const k=s.match(/^(\d+)\s*-\s*\)\s*(.*)$/);
      if(k){assert.equal(+k[1],V.length+1,f+' âyet sırası');V.push([k[2]])}
      else if(V.length)V.at(-1).push(kitapAnlam(x));
      else on.push(s)}
    R[+b[2]]={nuzul:+b[1],V,on}}
  return R}
function siteOku(n){const t=fs.readFileSync(path.join(SITE,String(n).padStart(3,'0')+'.html'),'utf8');
  const ad=duz(t.match(/<h1 class="title">(.*?)<\/h1>/)[1]).trim().match(/^(\d+) - (.+?) Sûresi$/);assert.equal(+ad[1],n);
  const s=t.slice(t.indexOf('<ol class="verses">')),V=[];
  for(const[,no,x]of s.slice(0,s.indexOf('</article>')).matchAll(/<li id="_ayet-(\d+)" class="verse">(.*?)<\/li>/gs)){
    assert.equal(+no,V.length+1,n+' âyet sırası');
    const P=[...x.matchAll(/<p( class="([^"]*)")?[^>]*>(.*?)<\/p>/gs)];
    assert.match(P[0][2],/^verse-literation/);assert.match(P[1][2],/^verse-description/);assert.ok(P.length<=3);
    V.push([duz(P[0][3]).trim(),birlestir(parcala(P[1][3])),...P.slice(2).map(p=>birlestir([[true,duz(p[3])]]))])}
  return{ad:ad[2].replace(/'/g,'’'),V}}

const kitap=kitapOku(),harf=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const say={ayni:0,farkli:0},sureler=[];
for(let n=1;n<=114;n++){const s=siteOku(n),k=kitap[n];
  assert.equal(s.V.length,SAY[n-1],n+' âyet sayısı (site)');assert.equal(k.V.length,SAY[n-1],n+' âyet sayısı (kitap)');
  const ayet=s.V.map((v,i)=>{const kv=k.V[i],ay=n+':'+(i+1);
    if(harf(v.join(''))===harf(kv.join('')))say.ayni++;else say.farkli++;
    if(KITAPTAN.includes(ay)){assert.ok(kv.length===2||kv.length===3&&/^\|?\(?Not:/.test(kv[2]),ay);v=kv}
    const r=[v[0],v.slice(1).join('\n')];
    for(const x of r)assert.ok(x&&!/[<>]|&\w+;|\]\(/.test(x),ay+' sayfa kalıntısı: '+x);
    return r});
  sureler.push({no:n,ad:s.ad,nuzul:k.nuzul,bas:k.on.map(x=>x),ayet})}
assert.deepEqual(sureler.map(s=>s.nuzul).sort((a,b)=>a-b),Array.from({length:114},(_,i)=>i+1));
assert.equal(sureler.reduce((a,s)=>a+s.ayet.length,0),6236);

// Numara kayması denetimi: okunuşun ünsüzleri, bağımsız bir okunuş verisinin aynı âyetine komşularından daha çok benzemeli
if(KARS){const K=JSON.parse(fs.readFileSync(KARS,'utf8')),bul=(n,i)=>K[n-1].verses[i]?.transliteration;
  const iskelet=s=>s.normalize('NFD').toLowerCase().replace(/sh|ş/g,'s').replace(/kh|gh|h|ğ/g,'').replace(/th|z|dh|ḍ/g,'z').replace(/ç|j|c/g,'c').replace(/q/g,'k').replace(/w/g,'v').replace(/[^bcdfgklmnprstvyz]/g,'').replace(/(.)\1+/g,'$1');
  const ikili=s=>{const o=new Set;for(let i=0;i<s.length-1;i++)o.add(s.slice(i,i+2));return o},benzer=(a,b)=>{const A=ikili(a),B=ikili(b);let c=0;for(const x of A)if(B.has(x))c++;return A.size+B.size?2*c/(A.size+B.size):0};
  const supheli=[];for(const s of sureler)s.ayet.forEach((v,i)=>{const a=iskelet(v[0]),p=benzer(a,iskelet(bul(s.no,i)));
    if([i-1,i+1].some(j=>bul(s.no,j)&&benzer(a,iskelet(bul(s.no,j)))>p))supheli.push(s.no+':'+(i+1)+' '+p.toFixed(2))});
  console.log('Komşu âyete daha çok benzeyen:',supheli.length,supheli.join(', '))}
const cikti={kaynak:{ad:'Kur’ân-ı Kerîm Çözümü',yazar:'Ahmed Hulûsi',adres:'https://www.ahmedhulusi.org/tr/kuran',kitaptan:KITAPTAN},sureler};
fs.writeFileSync(path.join(__dirname,'../src/content/kuran.json'),JSON.stringify(cikti)+'\n');
console.log('114 sûre, 6236 âyet. Kitapla aynı:',say.ayni,'· farklı:',say.farkli);
