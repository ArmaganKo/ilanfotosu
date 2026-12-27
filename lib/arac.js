/* İlan fotoğrafı aracı. Ana sayfa ve konu sayfaları bu tek dosyayı kullanır.
   Sayfada <div id="arac"></div> olması yeter. Başlangıç ayarı için:
   data-oran (0, 1.3333 ...), data-kenar (800-1920), data-mod (kadraj, kutu, bulanik).
   Bu dosyayı değiştirince sayfalardaki arac.js?v= sayısını artırın. */
document.getElementById('arac').innerHTML = `<div class="adim">
  <div class="adim-bas"><div class="adim-no">1</div><h2>Fotoğrafları ekleyin</h2></div>
  <div id="birak">
    <p><b>Fotoğrafları buraya bırakın</b>ya da dokunup galeriden seçin. Aynı anda birden fazla seçebilirsiniz. iPhone'un HEIC dosyaları da açılır.</p>
  </div>
  <input type="file" id="dosya" accept="image/*,.heic,.heif" multiple class="gizli">
  <div id="hata" role="status"></div>
  <div class="serit" id="serit"></div>
  <div class="serit-arac gizli" id="serit-arac">
    <button id="b-one" class="sade">◀ Öne al</button>
    <button id="b-arkaya" class="sade">Arkaya al ▶</button>
    <button id="b-kapak" class="sade">Kapak yap</button>
    <button id="b-kaldir" class="sade">Bu fotoğrafı kaldır</button>
  </div>
</div>

<div class="adim" id="a-ayar">
  <div class="adim-bas"><div class="adim-no">2</div><h2>Çıktı ayarları</h2></div>
  <div class="kart">
    <div class="ikili">
      <div>
        <label for="oran">En-boy oranı</label>
        <select id="oran">
          <option value="1.3333">4:3 — önerilen</option>
          <option value="1.7778">16:9 — geniş</option>
          <option value="1.5">3:2</option>
          <option value="1">1:1 — kare</option>
          <option value="0">Orijinal oran</option>
        </select>
      </div>
      <div>
        <label for="kenar">Uzun kenar (piksel)</label>
        <select id="kenar">
          <option value="1600">1600 — önerilen</option>
          <option value="1200">1200</option>
          <option value="1920">1920</option>
          <option value="800">800</option>
        </select>
      </div>
    </div>
    <div class="ikili">
      <div>
        <label for="hedef">Hedef dosya boyutu (KB)</label>
        <input type="number" id="hedef" value="500" min="80" max="4000" step="50">
      </div>
      <div>
        <label for="onek">Dosya adı öneki</label>
        <input type="text" id="onek" value="ilan" placeholder="ilan">
      </div>
    </div>
    <div class="uyari">
      Fotoğraflar yeniden kodlanırken içindeki konum (GPS) ve cihaz bilgisi otomatik silinir.
      Böylece evin koordinatı fotoğrafın içinde portala gitmez.
    </div>
  </div>
</div>

<div class="adim gizli" id="a-duzen">
  <div class="adim-bas"><div class="adim-no">3</div><h2>Kadraj, aydınlık ve bulanıklaştırma</h2></div>
  <div class="kart">
    <canvas id="tuval"></canvas>

    <div class="kaydir">
      <span>Yakınlaştır</span>
      <input type="range" id="zoom" min="100" max="300" value="100">
    </div>
    <div class="kaydir">
      <span>Aydınlık</span>
      <input type="range" id="isik" min="100" max="150" value="100">
    </div>

    <div class="arac">
      <button id="b-isik" class="sade">Karanlık fotoğrafları aydınlat</button>
    </div>
    <div class="arac">
      <button id="m-kadraj" class="aktif">Kadrajı kaydır</button>
      <button id="m-bulanik">Fırçayla kapat</button>
      <button id="m-kutu">Kutuyla kapat</button>
      <button id="b-yuz" class="sade">Yüzleri bul</button>
      <button id="b-plaka" class="sade">Plakaları bul</button>
      <button id="b-geri" class="sade">Geri al</button>
      <button id="b-hepsi" class="sade">Ayarı hepsine uygula</button>
    </div>
    <p class="ipuc" id="ipuc">Çerçeveyi sürükleyerek kadrajı ayarlayın. Plaka ya da yüz kapatmak için "Kutuyla kapat"a basın.</p>
  </div>
</div>

<div class="adim gizli" id="a-indir">
  <div class="adim-bas"><div class="adim-no">4</div><h2>İndirin</h2></div>
  <button class="ana" id="b-telefon">Fotoğrafları indir</button>
  <button class="ana gizli" id="b-galeri">Galeriye kaydet</button>
  <button id="b-indir" class="sade" style="width:100%">Tek zip dosyası olarak indir</button>
  <div id="durum" role="status"></div>
  <div id="sonuc"></div>
  <div id="bitti" class="gizli">
    <b>Fotoğraflar hazır.</b>
    İlanı tamamlamak için kat planı da eklemek ister misiniz? Ölçüleri girin,
    <a href="https://3dkatplan.com">3dkatplan.com</a> ilana koyacağınız 3 boyutlu kat planını üretsin.
    Instagram paylaşımı için de <a href="/sunum/">portföy sunumu</a> hazırlayabilirsiniz.
  </div>
</div>`;
const $ = id => document.getElementById(id);
$('yil').textContent = new Date().getFullYear();
document.querySelector('#serit-ag .burada').scrollIntoView({inline:'center',block:'nearest'});
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const EN_BUYUK = 3200;   // telefon belleği dolmasın diye fotoğraf bu uzun kenara indirilerek tutulur
const foto = [];
let aktif = -1;
let mod = 'kadraj';
let dedektor = null;
let heicHazir = null;

/* ---------- dosya alma ---------- */
$('birak').addEventListener('click', () => $('dosya').click());
$('dosya').addEventListener('change', e => { const l = [...e.target.files]; e.target.value = ''; ekle(l); });
['dragover','drop'].forEach(t => window.addEventListener(t, e => e.preventDefault()));
['dragenter','dragover'].forEach(t => $('birak').addEventListener(t, e => {
  e.preventDefault(); $('birak').classList.add('uzerinde');
}));
['dragleave','drop'].forEach(t => $('birak').addEventListener(t, e => {
  e.preventDefault(); $('birak').classList.remove('uzerinde');
}));
$('birak').addEventListener('drop', e => ekle(e.dataTransfer.files));

function heicMi(f){
  return /image\/(heic|heif)/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);
}
function betikYukle(src){
  return new Promise((ok, hata) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = hata;
    document.head.appendChild(s);
  });
}
async function heicCevir(f){
  if(!heicHazir){
    heicHazir = betikYukle('/lib/heic2any.min.js');
  }
  await heicHazir;
  const blob = await heic2any({ blob:f, toType:'image/jpeg', quality:0.92 });
  return Array.isArray(blob) ? blob[0] : blob;
}

async function oku(f){
  const ac = k => createImageBitmap(k, { imageOrientation:'from-image' });
  let bit;
  try{ bit = await ac(f); }                       // Safari HEIC dosyasını kendisi açar
  catch(e){ if(!heicMi(f)) throw e; bit = await ac(await heicCevir(f)); }
  const s = EN_BUYUK / Math.max(bit.width, bit.height);
  if(s >= 1) return bit;
  const c = document.createElement('canvas');
  c.width = Math.round(bit.width*s); c.height = Math.round(bit.height*s);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(bit, 0, 0, c.width, c.height);
  bit.close();
  return c;
}

async function ekle(list){
  if(window.fotoEklendi) window.fotoEklendi([...list]);   // konum denetleyicisi gibi sayfa ekleri
  const dizi = [...list], bas = $('birak').querySelector('b'), acilmayan = [];
  $('hata').textContent = '';
  for(let i=0; i<dizi.length; i++){
    const f = dizi[i];
    bas.textContent = (i+1) + ' / ' + dizi.length + ' açılıyor' + (heicMi(f) ? ' (HEIC biraz sürebilir)…' : '…');
    try{
      if(f.type && !f.type.startsWith('image/') && !heicMi(f)) throw new Error('görsel değil');
      const bit = await oku(f);
      foto.push({ ad:f.name, bit, cx:bit.width/2, cy:bit.height/2, zoom:1, isik:100, lekeler:[] });
    }catch(err){ console.warn('Okunamadı:', f.name, err); acilmayan.push(f.name); }
  }
  bas.textContent = 'Fotoğrafları buraya bırakın';
  if(acilmayan.length) $('hata').textContent = 'Açılamayan dosya: ' + acilmayan.join(', ');
  if(aktif < 0 && foto.length) aktif = 0;
  yenile();
}

/* Hazırlanan çıktılar eskidi: ayar ya da fotoğraf değişti. */
let hazir = null;
function eskidi(){
  if(!hazir) return;
  hazir.forEach(x => URL.revokeObjectURL(x.url)); hazir = null;
  $('sonuc').innerHTML = ''; $('durum').textContent = '';
  $('b-galeri').classList.add('gizli'); $('bitti').classList.add('gizli');
}
function yenile(){
  const bos = !foto.length;
  ['a-duzen','a-indir','serit-arac'].forEach(i => $(i).classList.toggle('gizli', bos));
  eskidi(); seritCiz(); ciz(); ayarlariYukle();
}
function tasi(yeni){
  if(aktif < 0 || yeni < 0 || yeni >= foto.length) return;
  foto.splice(yeni, 0, foto.splice(aktif, 1)[0]); aktif = yeni; yenile();
}
$('b-one').addEventListener('click', () => tasi(aktif-1));
$('b-arkaya').addEventListener('click', () => tasi(aktif+1));
$('b-kapak').addEventListener('click', () => tasi(0));
$('b-kaldir').addEventListener('click', () => {
  if(aktif < 0) return;
  foto.splice(aktif, 1); aktif = Math.min(aktif, foto.length-1); yenile();
});

/* ---------- şerit ---------- */
let surukle = null;

function seritCiz(){
  $('serit').innerHTML = '';
  foto.forEach((f, i) => {
    const d = document.createElement('div');
    d.className = 'kucuk' + (i===aktif ? ' secili' : '');
    d._f = f;
    const c = document.createElement('canvas');
    c.width = 78; c.height = 78;
    const x = c.getContext('2d');
    const s = Math.max(78/f.bit.width, 78/f.bit.height);
    const w = f.bit.width*s, h = f.bit.height*s;
    x.drawImage(f.bit, (78-w)/2, (78-h)/2, w, h);
    const im = document.createElement('img'); im.src = c.toDataURL('image/jpeg', .8); im.alt = (i+1) + '. fotoğraf'; im.draggable = false;
    d.appendChild(im);
    const n = document.createElement('span'); n.className='no'; n.textContent = i+1;
    d.appendChild(n);
    if(f.lekeler.length){
      const s2 = document.createElement('span'); s2.className='isaret'; s2.textContent='●';
      d.appendChild(s2);
    }
    d.addEventListener('pointerdown', e => {
      surukle = { el:d, x:e.clientX, tasindi:false };
      d.setPointerCapture(e.pointerId);
      d.classList.add('tasiniyor');
    });
    d.addEventListener('pointermove', e => {
      if(!surukle || surukle.el !== d) return;
      if(!surukle.tasindi && Math.abs(e.clientX - surukle.x) < 10) return;
      surukle.tasindi = true;
      const alt = document.elementFromPoint(e.clientX, e.clientY);
      const hedef = alt && alt.closest ? alt.closest('.kucuk') : null;
      if(hedef && hedef !== d && hedef.parentElement === d.parentElement){
        const once = hedef.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING;
        hedef.parentElement.insertBefore(d, once ? hedef : hedef.nextSibling);
      }
    });
    d.addEventListener('pointerup', () => {
      if(!surukle || surukle.el !== d) return;
      d.classList.remove('tasiniyor');
      if(surukle.tasindi){
        const eskiAktif = aktif >= 0 ? foto[aktif] : null;
        const yeni = [...$('serit').children].map(el => el._f);
        foto.length = 0; foto.push(...yeni);
        aktif = eskiAktif ? foto.indexOf(eskiAktif) : -1;
        eskidi(); seritCiz();
      } else {
        aktif = foto.indexOf(d._f);
        seritCiz(); ciz(); ayarlariYukle();
      }
      surukle = null;
    });
    d.addEventListener('pointercancel', () => {
      d.classList.remove('tasiniyor'); surukle = null; seritCiz();
    });
    $('serit').appendChild(d);
  });
}

function ayarlariYukle(){
  if(aktif < 0) return;
  $('zoom').value = Math.round(foto[aktif].zoom*100);
  $('isik').value = foto[aktif].isik;
}

/* ---------- kadraj hesabı ---------- */
function oranDeger(f){
  const v = parseFloat($('oran').value);
  return v > 0 ? v : f.bit.width / f.bit.height;
}
function kadraj(f){
  const ar = oranDeger(f), W = f.bit.width, H = f.bit.height;
  const mw = Math.min(W, H*ar), mh = mw/ar;
  const cw = mw/f.zoom, ch = mh/f.zoom;
  const x = Math.min(Math.max(f.cx - cw/2, 0), W - cw);
  const y = Math.min(Math.max(f.cy - ch/2, 0), H - ch);
  return { x, y, w:cw, h:ch };
}

/* ---------- aydınlatma ve kapatma ----------
   Safari (iPhone, iPad) canvas "filter" özelliğini desteklemez: filter ile yapılan
   bulanıklaştırma orada SESSİZCE hiç uygulanmaz. Bu yüzden ikisi de elle hesaplanır.
   ctx.filter KULLANMAYIN. */
function aydinlat(g, W, H, isik){
  if(isik <= 100) return;
  const us = 1/(1 + (isik-100)/50*0.9), tablo = new Uint8ClampedArray(256), oran = new Float32Array(256);
  for(let i=0; i<256; i++){ tablo[i] = 255*Math.pow(i/255, us); oran[i] = i ? tablo[i]/i : 1; }
  const d = g.getImageData(0, 0, W, H), p = d.data;
  for(let i=0; i<p.length; i+=4){          // gölgeler açılır, pencere gibi parlak yerler patlamaz
    const o = oran[(p[i]*0.299 + p[i+1]*0.587 + p[i+2]*0.114) | 0];
    p[i]   = (tablo[p[i]]   + Math.min(255, p[i]*o))/2;
    p[i+1] = (tablo[p[i+1]] + Math.min(255, p[i+1]*o))/2;
    p[i+2] = (tablo[p[i+2]] + Math.min(255, p[i+2]*o))/2;
  }
  g.putImageData(d, 0, 0);
}
function kutusu(l){
  return l.t === 'c' ? [l.x-l.r, l.y-l.r, l.x+l.r, l.y+l.r]
    : [Math.min(l.x,l.x+l.w), Math.min(l.y,l.y+l.h), Math.max(l.x,l.x+l.w), Math.max(l.y,l.y+l.h)];
}
/* Her kapatma grubunu birkaç renk lekesine indirir. Piksel bilgisi atıldığı için
   geri getirilemez; leke boyu kapatılan alana göre büyür, yakın plan plaka da okunmaz. */
function kapat(g, f, k, s){
  const gruplar = new Map();
  f.lekeler.forEach(l => { if(!gruplar.has(l.g)) gruplar.set(l.g, []); gruplar.get(l.g).push(l); });
  gruplar.forEach(ls => {
    let [a,b,c,d] = [1e9,1e9,-1e9,-1e9];
    ls.forEach(l => { const q = kutusu(l); a=Math.min(a,q[0]); b=Math.min(b,q[1]); c=Math.max(c,q[2]); d=Math.max(d,q[3]); });
    a=Math.max(0,a); b=Math.max(0,b); c=Math.min(f.bit.width,c); d=Math.min(f.bit.height,d);
    const w=c-a, h=d-b; if(w < 1 || h < 1) return;
    const hucre = Math.max(Math.max(f.bit.width, f.bit.height)*0.025, Math.min(w,h)/3);
    const kw = Math.max(2, Math.round(w/hucre)), kh = Math.max(2, Math.round(h/hucre));
    let t = document.createElement('canvas'); t.width = kw*16; t.height = kh*16;
    t.getContext('2d').drawImage(f.bit, a, b, w, h, 0, 0, t.width, t.height);
    for(let i=0; i<4; i++){                 // yarı yarıya küçültme = gerçek ortalama
      const y = document.createElement('canvas'); y.width = t.width/2; y.height = t.height/2;
      y.getContext('2d').drawImage(t, 0, 0, y.width, y.height); t = y;
    }
    g.save(); g.beginPath();
    ls.forEach(l => {
      if(l.t === 'c'){ const x=(l.x-k.x)*s, y=(l.y-k.y)*s, r=l.r*s; g.moveTo(x+r, y); g.arc(x, y, r, 0, 7); }
      else { const q = kutusu(l); g.rect((q[0]-k.x)*s, (q[1]-k.y)*s, (q[2]-q[0])*s, (q[3]-q[1])*s); }
    });
    g.clip();
    [false, true].forEach(yumusak => {      // önce tam opak, sonra yumuşak geçişli
      g.imageSmoothingEnabled = yumusak;
      g.drawImage(t, (a-k.x)*s, (b-k.y)*s, w*s, h*s);
    });
    g.restore();
  });
}

/* ---------- önizleme ---------- */
let olcek = 1;
function ciz(){
  if(aktif < 0) return;
  const f = foto[aktif], c = $('tuval'), g = c.getContext('2d');
  const st = getComputedStyle(c.parentElement);
  const alan = c.parentElement.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
  const gor = Math.min(alan, window.innerHeight*0.7 * f.bit.width/f.bit.height);
  const en = Math.round(gor * Math.min(2, window.devicePixelRatio || 1));
  olcek = en / f.bit.width;
  c.width = en; c.height = Math.round(f.bit.height * olcek);
  c.style.width = gor + 'px';
  g.drawImage(f.bit, 0, 0, c.width, c.height);
  kapat(g, f, {x:0, y:0}, olcek);
  aydinlat(g, c.width, c.height, f.isik);

  const k = kadraj(f);
  g.fillStyle = 'rgba(34,48,44,.55)';
  g.fillRect(0, 0, c.width, k.y*olcek);
  g.fillRect(0, (k.y+k.h)*olcek, c.width, c.height);
  g.fillRect(0, k.y*olcek, k.x*olcek, k.h*olcek);
  g.fillRect((k.x+k.w)*olcek, k.y*olcek, c.width, k.h*olcek);
  g.strokeStyle = '#fff'; g.lineWidth = 3;
  g.strokeRect(k.x*olcek+1, k.y*olcek+1, k.w*olcek-2, k.h*olcek-2);
}
window.addEventListener('resize', ciz);
$('oran').addEventListener('change', () => { eskidi(); ciz(); });
['kenar','hedef','onek'].forEach(i => $(i).addEventListener('input', eskidi));
$('zoom').addEventListener('input', e => {
  if(aktif<0) return;
  foto[aktif].zoom = e.target.value/100; eskidi(); ciz();
});
$('isik').addEventListener('input', e => {
  if(aktif<0) return;
  foto[aktif].isik = parseInt(e.target.value); eskidi(); ciz();
});
$('b-isik').addEventListener('click', () => {
  let n = 0;
  foto.forEach(f => {
    const c = document.createElement('canvas'); c.width = c.height = 48;
    const g = c.getContext('2d'); g.drawImage(f.bit, 0, 0, 48, 48);
    const p = g.getImageData(0, 0, 48, 48).data; let t = 0;
    for(let i=0; i<p.length; i+=4) t += p[i]*0.299 + p[i+1]*0.587 + p[i+2]*0.114;
    const m = Math.max(.05, t/(48*48*255));
    if(m > .42) return;
    f.isik = Math.round(100 + Math.min(45, (Math.log(m)/Math.log(.5) - 1)/0.9*50)); n++;
  });
  eskidi(); ciz(); ayarlariYukle();
  const b = $('b-isik'); b.textContent = n ? n + ' fotoğraf aydınlatıldı' : 'Karanlık fotoğraf yok';
  setTimeout(() => { b.textContent = 'Karanlık fotoğrafları aydınlat'; }, 2500);
});

/* ---------- fare / parmak ---------- */
let basili = false, sonX = 0, sonY = 0;
const tuval = $('tuval');
tuval.addEventListener('pointerdown', e => {
  if(aktif<0) return;
  basili = true; tuval.setPointerCapture(e.pointerId);
  const p = nokta(e); sonX = p.x; sonY = p.y;
  eskidi();
  if(mod === 'bulanik'){ yeniGrup(foto[aktif]); leke(p); ciz(); }
  if(mod === 'kutu') foto[aktif].lekeler.push({ t:'r', g:yeniGrup(foto[aktif]), x:p.x, y:p.y, w:0, h:0 });
});
tuval.addEventListener('pointermove', e => {
  if(!basili || aktif<0) return;
  const p = nokta(e), f = foto[aktif];
  if(mod === 'bulanik'){ leke(p); }
  else if(mod === 'kutu'){ const l = f.lekeler[f.lekeler.length-1]; l.w = p.x-l.x; l.h = p.y-l.y; }
  else {
    f.cx += (p.x - sonX); f.cy += (p.y - sonY);
    const k = kadraj(f);
    f.cx = k.x + k.w/2; f.cy = k.y + k.h/2;
  }
  sonX = p.x; sonY = p.y;
  ciz();
});
tuval.addEventListener('pointerup', () => {
  if(basili && mod === 'kutu'){            // yanlışlıkla dokunma: ufacık kutuyu at
    const f = foto[aktif], l = f.lekeler[f.lekeler.length-1];
    if(l && Math.min(Math.abs(l.w), Math.abs(l.h)) < f.bit.width*0.008) f.lekeler.pop();
  }
  basili = false; ciz(); seritCiz();
});
tuval.addEventListener('pointercancel', () => { basili = false; });

function nokta(e){
  const r = tuval.getBoundingClientRect();
  return { x:(e.clientX-r.left)/olcek * (tuval.width/r.width), y:(e.clientY-r.top)/olcek * (tuval.height/r.height) };
}
function yeniGrup(f){
  f.sonGrup = (f.sonGrup || 0) + 1;
  return f.sonGrup;
}
function leke(p){
  const f = foto[aktif];
  const r = Math.max(f.bit.width, f.bit.height)*0.035;
  const s = f.lekeler[f.lekeler.length-1];
  if(s && s.t === 'c' && s.g === f.sonGrup){
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if(d < r*0.4) return;
  }
  f.lekeler.push({ t:'c', g:f.sonGrup, x:p.x, y:p.y, r });
}

['kadraj','bulanik','kutu'].forEach(m => $('m-'+m).addEventListener('click', () => setMod(m)));
const IPUC = {
  kadraj:'Çerçeveyi sürükleyerek kadrajı ayarlayın. Plaka ya da yüz kapatmak için "Kutuyla kapat"a basın.',
  bulanik:'Kapatmak istediğiniz yerin üstünden geçin. Kadraja dönmek için "Kadrajı kaydır"a basın.',
  kutu:'Plakanın ya da yüzün bir köşesinden çapraz köşesine sürükleyip kutu çizin.'
};
function setMod(m){
  mod = m;
  ['kadraj','bulanik','kutu'].forEach(x => $('m-'+x).classList.toggle('aktif', x===m));
  $('ipuc').textContent = IPUC[m];
}
$('b-geri').addEventListener('click', () => {
  if(aktif<0) return;
  const f = foto[aktif];
  if(!f.lekeler.length) return;
  const son = f.lekeler[f.lekeler.length-1].g;
  while(f.lekeler.length && f.lekeler[f.lekeler.length-1].g === son) f.lekeler.pop();
  eskidi(); ciz(); seritCiz();
});

/* ---------- ayarı hepsine uygula ---------- */
$('b-hepsi').addEventListener('click', () => {
  if(aktif < 0 || foto.length < 2) return;
  const k = foto[aktif];
  const ox = k.cx / k.bit.width, oy = k.cy / k.bit.height, z = k.zoom, isik = k.isik;
  foto.forEach((f, i) => {
    if(i === aktif) return;
    f.cx = ox * f.bit.width; f.cy = oy * f.bit.height; f.zoom = z; f.isik = isik;
    const kk = kadraj(f);
    f.cx = kk.x + kk.w/2; f.cy = kk.y + kk.h/2;
  });
  eskidi();
  const b = $('b-hepsi');
  b.textContent = (foto.length-1) + ' fotoğrafa uygulandı';
  setTimeout(() => { b.textContent = 'Ayarı hepsine uygula'; }, 2200);
});

/* ---------- otomatik yüz ---------- */
/* Model yalnızca karede büyük duran yüzü görür. Uzaktaki yüzler için fotoğraf üst üste
   binen parçalara bölünüp her parça ayrıca taranır, aynı yüz bir kez sayılır. */
function yuzTara(bit){
  const W = bit.width, H = bit.height, k = Math.min(W, H), hepsi = [];
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently:true });
  const tara = (x, y, w, h, esik) => {
    const s = Math.min(1, 512/Math.max(w, h));
    c.width = Math.round(w*s); c.height = Math.round(h*s);
    g.drawImage(bit, x, y, w, h, 0, 0, c.width, c.height);
    (dedektor.detect(c).detections || []).forEach(d => {
      const b = d.boundingBox, puan = d.categories[0].score;
      if(puan >= esik) hepsi.push({ x:x+b.originX/s, y:y+b.originY/s, w:b.width/s, h:b.height/s, puan });
    });
  };
  tara(0, 0, W, H, .5);
  [k, k/2, k/3].forEach(p => {
    const nx = Math.ceil((W-p)/(p*.6)), ny = Math.ceil((H-p)/(p*.6));
    for(let i=0; i<=nx; i++) for(let j=0; j<=ny; j++)
      tara(nx ? (W-p)*i/nx : 0, ny ? (H-p)*j/ny : 0, p, p, .7);
  });
  hepsi.sort((a, b) => b.puan - a.puan);
  return hepsi.filter((a, i) => !hepsi.slice(0, i).some(b => {
    const gx = Math.min(a.x+a.w, b.x+b.w) - Math.max(a.x, b.x), gy = Math.min(a.y+a.h, b.y+b.h) - Math.max(a.y, b.y);
    return gx > 0 && gy > 0 && gx*gy > .3*Math.min(a.w*a.h, b.w*b.h);
  }));
}

$('b-yuz').addEventListener('click', async () => {
  if(aktif<0) return;
  const b = $('b-yuz'); b.disabled = true; b.textContent = 'Aranıyor…';
  try{
    if(!dedektor){
      const m = await import('/lib/yuz/vision_bundle.js');
      const fs = await m.FilesetResolver.forVisionTasks('/lib/yuz');
      dedektor = await m.FaceDetector.createFromOptions(fs, {
        baseOptions:{ modelAssetPath:'/lib/yuz/yuz-modeli.tflite' },
        runningMode:'IMAGE', minDetectionConfidence:0.5
      });
    }
    const f = foto[aktif];
    const bulunan = yuzTara(f.bit);
    f.lekeler = f.lekeler.filter(l => l.oto !== 'yuz'); eskidi();   // ikinci basışta üst üste binmesin
    bulunan.forEach(d => {
      const pay = Math.max(d.w, d.h) * 0.25;
      f.lekeler.push({ t:'r', oto:'yuz', g:yeniGrup(f), x:d.x-pay, y:d.y-pay, w:d.w+pay*2, h:d.h+pay*2 });
    });
    ciz(); seritCiz();
    b.textContent = bulunan.length ? bulunan.length + ' yüz bulundu' : 'Yüz bulunamadı';
  }catch(err){
    console.warn(err);
    b.textContent = 'Otomatik arama açılmadı';
    $('ipuc').textContent = 'Otomatik yüz araması bu cihazda çalışmadı. "Kutuyla kapat" ile elle kapatabilirsiniz.';
  }
  setTimeout(()=>{ b.textContent='Yüzleri bul'; b.disabled=false; }, 2500);
});

/* ---------- otomatik plaka ---------- */
function plakaAday(bit){
  const en = 800;
  const s = Math.min(1, en / bit.width);
  const W = Math.round(bit.width*s), H = Math.round(bit.height*s);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently:true });
  g.drawImage(bit, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;

  const N = W*H;
  const gri = new Uint8Array(N), doygunluk = new Uint8Array(N), mavi = new Uint8Array(N);
  for(let i=0, p=0; p<N; i+=4, p++){
    const r=d[i], y2=d[i+1], b=d[i+2];
    gri[p] = (r*0.299 + y2*0.587 + b*0.114) | 0;
    const mx = Math.max(r,y2,b), mn = Math.min(r,y2,b);
    doygunluk[p] = mx - mn;
    mavi[p] = (b > 60 && b-r > 30 && b-y2 > 15) ? 1 : 0;
  }

  const etiket = new Int32Array(N);
  const yigin = new Int32Array(N);
  const parlak = new Uint8Array(N);
  const hepsi = [];

  // Farkli parlaklik esikleriyle birden fazla tarama: golgeli ve acili plakalar
  // tek esikte kaciyor, bu yuzden dort gecis yapip sonuclari birlestiriyoruz.
  const esikler = [205, 178, 152, 128];
  for(let e=0; e<esikler.length; e++){
    const esik = esikler[e];
    const dogSiniri = esik < 160 ? 85 : 70;
    for(let p=0; p<N; p++) parlak[p] = (gri[p] > esik && doygunluk[p] < dogSiniri) ? 1 : 0;
    etiket.fill(-1);
    let id = 0;
    for(let p0=0; p0<N; p0++){
      if(!parlak[p0] || etiket[p0] >= 0) continue;
      let n = 0; yigin[n++] = p0; etiket[p0] = id;
      let x0 = p0%W, x1 = x0, y0 = (p0/W)|0, y1 = y0, adet = 0;
      while(n > 0){
        const q = yigin[--n]; adet++;
        const qx = q%W, qy = (q/W)|0;
        if(qx<x0) x0=qx; if(qx>x1) x1=qx;
        if(qy<y0) y0=qy; if(qy>y1) y1=qy;
        if(qx>0   && parlak[q-1] && etiket[q-1]<0){ etiket[q-1]=id; yigin[n++]=q-1; }
        if(qx<W-1 && parlak[q+1] && etiket[q+1]<0){ etiket[q+1]=id; yigin[n++]=q+1; }
        if(qy>0   && parlak[q-W] && etiket[q-W]<0){ etiket[q-W]=id; yigin[n++]=q-W; }
        if(qy<H-1 && parlak[q+W] && etiket[q+W]<0){ etiket[q+W]=id; yigin[n++]=q+W; }
      }
      id++;

      const w = x1-x0+1, h = y1-y0+1;
      if(h < 7 || w < 18 || w > W*0.62) continue;
      const ar = w/h;
      if(ar < 1.7 || ar > 8) continue;
      if(adet/(w*h) < 0.2) continue;

      let kenar = 0, say = 0;
      for(let y=y0+1; y<y1; y++){
        for(let x=x0+1; x<x1; x++){
          const p = y*W+x;
          if(Math.abs(gri[p]-gri[p-1]) > 32) kenar++;
          say++;
        }
      }
      if(!say) continue;
      const yogunluk = kenar/say;
      if(yogunluk < 0.045) continue;

      let m = 0, mt = 0;
      const bant = Math.max(1, Math.round(w*0.16));
      for(let y=y0; y<=y1; y++)
        for(let x=x0; x<x0+bant; x++){ m += mavi[y*W+x]; mt++; }
      const maviOran = mt ? m/mt : 0;

      // 4.5:1 civari Turk plakasi oranina yakinlik puani
      const oranPuani = 1 - Math.min(1, Math.abs(ar-4.5)/3.5);

      hepsi.push({
        x:x0/s, y:y0/s, w:w/s, h:h/s,
        puan: yogunluk*2 + oranPuani*0.6 + (maviOran > 0.12 ? 0.8 : 0)
      });
    }
  }

  // Ayni plakayi farkli esiklerde birden fazla bulduysak tekini birak
  hepsi.sort((a,b) => b.puan - a.puan);
  const secilen = [];
  for(const k of hepsi){
    const cakisiyor = secilen.some(v => {
      const gx = Math.max(0, Math.min(k.x+k.w, v.x+v.w) - Math.max(k.x, v.x));
      const gy = Math.max(0, Math.min(k.y+k.h, v.y+v.h) - Math.max(k.y, v.y));
      const kesisim = gx*gy;
      return kesisim > 0.25 * Math.min(k.w*k.h, v.w*v.h);
    });
    if(!cakisiyor) secilen.push(k);
    if(secilen.length >= 6) break;
  }
  return secilen;
}

$('b-plaka').addEventListener('click', () => {
  if(aktif < 0) return;
  const b = $('b-plaka'); b.disabled = true; b.textContent = 'Aranıyor…';
  setTimeout(() => {
    const f = foto[aktif];
    let bulunan = [];
    try{ bulunan = plakaAday(f.bit); }catch(err){ console.warn(err); }
    f.lekeler = f.lekeler.filter(l => l.oto !== 'plaka'); eskidi();
    bulunan.forEach(p => {
      const pay = p.h * 0.35;
      f.lekeler.push({ t:'r', oto:'plaka', g:yeniGrup(f), x:p.x-pay, y:p.y-pay, w:p.w+pay*2, h:p.h+pay*2 });
    });
    ciz(); seritCiz();
    b.textContent = bulunan.length ? bulunan.length + ' aday işaretlendi' : 'Plaka bulunamadı';
    if(bulunan.length) $('ipuc').textContent = 'Kapatılan yerleri kontrol edin. Gereksizse "Geri al", atladıysa "Kutuyla kapat".';
    if(!bulunan.length) $('ipuc').textContent = 'Plaka bulunamadı. "Kutuyla kapat" ile elle kapatabilirsiniz.';
    setTimeout(() => { b.textContent = 'Plakaları bul'; b.disabled = false; }, 2500);
  }, 30);
});

/* ---------- üretim ---------- */
async function uret(f){
  const k = kadraj(f), ham = Math.max(k.w, k.h);
  const uzun = Math.min(parseInt($('kenar').value), Math.round(ham));   // küçük fotoğraf şişirilmez
  const s = uzun / ham;
  let c = document.createElement('canvas');
  c.width = Math.round(k.w*s); c.height = Math.round(k.h*s);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(f.bit, k.x, k.y, k.w, k.h, 0, 0, c.width, c.height);
  kapat(g, f, k, s);
  aydinlat(g, c.width, c.height, f.isik);

  const hedef = Math.max(50, parseInt($('hedef').value) || 500) * 1024;
  const kaydet = q => new Promise(res => c.toBlob(res, 'image/jpeg', q));
  for(let tur=0; ; tur++){
    let blob = await kaydet(.92);
    if(blob.size <= hedef) return blob;
    let alt = .5, ust = .92, iyi = null;
    for(let i=0; i<6; i++){
      const q = (alt+ust)/2; blob = await kaydet(q);
      if(blob.size > hedef) ust = q; else { iyi = blob; alt = q; }
    }
    if(iyi || tur >= 8) return iyi || blob;
    const y = document.createElement('canvas');    // kalite yetmedi: ölçüyü de küçült
    y.width = Math.round(c.width*.85); y.height = Math.round(c.height*.85);
    const yg = y.getContext('2d'); yg.imageSmoothingQuality = 'high';
    yg.drawImage(c, 0, 0, y.width, y.height); c = y;
  }
}

const sadeAd = m => m.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, h => "cgiosuaiu"["çğıöşüâîû".indexOf(h)]);
function onekAl(){
  return sadeAd(($('onek').value || 'ilan').trim()).replace(/[^\w-]+/g,'-');
}
async function hepsiniUret(){
  if(hazir) return hazir;
  const onek = onekAl(), cikti = [];
  for(let i=0;i<foto.length;i++){
    $('durum').textContent = (i+1) + ' / ' + foto.length + ' hazırlanıyor…';
    const blob = await uret(foto[i]);
    cikti.push({ ad: onek + '-' + String(i+1).padStart(2,'0') + '.jpg', blob, url: URL.createObjectURL(blob) });
  }
  hazir = cikti;
  $('sonuc').innerHTML = '';
  cikti.forEach(x => {
    const a = document.createElement('a'); a.href = x.url; a.download = x.ad;
    const im = document.createElement('img'); im.src = x.url; im.alt = x.ad;
    const y = document.createElement('span'); y.textContent = x.ad + ' · ' + Math.round(x.blob.size/1024) + ' KB';
    a.append(im, y); $('sonuc').appendChild(a);
  });
  return cikti;
}
function indir(url, ad){
  const a = document.createElement('a'); a.href = url; a.download = ad;
  document.body.appendChild(a); a.click(); a.remove();
}
async function calistir(dugme, is){
  if(!foto.length) return;
  dugme.disabled = true;
  try{ await is(); }
  catch(err){ console.warn(err); $('durum').textContent = 'Bir sorun oldu. Daha az fotoğrafla tekrar deneyin.'; }
  dugme.disabled = false;
}
const dosyalar = l => l.map(x => new File([x.blob], x.ad, { type:'image/jpeg' }));

/* iPhone çoklu indirmeyi engeller; orada paylaşım menüsündeki "Görselleri Kaydet" galeriye yazar.
   Safari bu menüyü yalnızca yeni bir dokunuşla açtığı için önce hazırlanır, sonra düğme çıkar. */
if(IOS){ $('b-telefon').textContent = 'Fotoğrafları hazırla'; $('b-indir').classList.add('gizli'); }
$('b-telefon').addEventListener('click', () => calistir($('b-telefon'), async () => {
  const cikti = await hepsiniUret();
  if(IOS && navigator.canShare && navigator.canShare({ files:dosyalar(cikti) })){
    $('b-galeri').classList.remove('gizli');
    $('durum').textContent = cikti.length + ' fotoğraf hazır. "Galeriye kaydet"e basıp açılan menüden "Görselleri Kaydet"i seçin.';
    return;
  }
  for(const x of cikti){ indir(x.url, x.ad); await new Promise(r => setTimeout(r, 400)); }
  $('durum').textContent = cikti.length + ' fotoğraf indirildi. İnmeyen olursa aşağıdan tek tek dokunun.';
  $('bitti').classList.remove('gizli');
}));
$('b-galeri').addEventListener('click', async () => {
  if(!hazir) return;
  try{ await navigator.share({ files:dosyalar(hazir) }); $('bitti').classList.remove('gizli'); }
  catch(err){ if(err.name !== 'AbortError') $('durum').textContent = 'Menü açılmadı. Aşağıdaki fotoğraflara basılı tutup kaydedebilirsiniz.'; }
});
$('b-indir').addEventListener('click', () => calistir($('b-indir'), async () => {
  const cikti = await hepsiniUret();
  if(!window.JSZip) await betikYukle('/lib/jszip.min.js');
  const zip = new JSZip();
  cikti.forEach(x => zip.file(x.ad, x.blob));
  const url = URL.createObjectURL(await zip.generateAsync({type:'blob'}));
  indir(url, onekAl() + '-fotograflar.zip'); setTimeout(() => URL.revokeObjectURL(url), 10000);
  $('durum').textContent = cikti.length + ' fotoğraf zip olarak indirildi.';
  $('bitti').classList.remove('gizli');
}));

/* sayfaya özel başlangıç ayarları */
{
  const a = $('arac').dataset;
  if(a.oran) $('oran').value = a.oran;
  if(a.kenar) $('kenar').value = a.kenar;
  if(a.mod) setMod(a.mod);
}
