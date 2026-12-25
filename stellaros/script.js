/* Stellar — portal del ecosistema (sin dependencias) */
let apps = [], current = 0, lastFocus = null;
const $ = s => document.querySelector(s);
const carousel = $('#carousel'), overlay = $('#overlay'), body = $('#dialogBody');

/* ---------- utilidades ---------- */
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function link(url){ try{ const u = new URL(url); return ['https:','http:'].includes(u.protocol) ? u.href : null }catch{ return null } }

/* ---------- estrella de 4 puntas con facetas ---------- */
function starSVG(){
  // centro (50,53); brazos: arriba/abajo 53, izquierda/derecha 50
  const C='50,53', T='50,0', B='50,106', L='0,53', R='100,53',
        a='61,41', b='61,65', c='39,65', d='39,41';
  const f=(pts,cls)=>`<polygon class="${cls}" points="${pts}"/>`;
  return f(`${T} ${a} ${C}`,'star-f1')+f(`${a} ${R} ${C}`,'star-f3')+
         f(`${R} ${b} ${C}`,'star-f2')+f(`${b} ${B} ${C}`,'star-f4')+
         f(`${B} ${c} ${C}`,'star-f3')+f(`${c} ${L} ${C}`,'star-f4')+
         f(`${L} ${d} ${C}`,'star-f2')+f(`${d} ${T} ${C}`,'star-f3');
}
$('#heroStar').innerHTML = starSVG();
$('#brandStar').innerHTML = starSVG();

/* ---------- iconos de la interfaz ---------- */
const UI = {
  search:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5.6 5.6"/></svg>`,
  wifi:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 9.2a14 14 0 0 1 19 0M5.6 12.6a9.5 9.5 0 0 1 12.8 0M8.7 15.9a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19.3" r="1.2" fill="currentColor" stroke="none"/></svg>`,
  bell:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 17.5V11a6 6 0 1 1 12 0v6.5l1.8 1.8H4.2zM10 21.5h4"/><path d="M12 3.2V2"/></svg>`
};
$('#searchBtn').innerHTML = UI.search;
$('#wifiIcon').innerHTML = UI.wifi;
$('#notifyIcon').innerHTML = UI.bell;

/* ---------- iconos de aplicaciones ---------- */
const GRAD = {os:'g-os',purple:'g-purple',cyan:'g-cyan',orange:'g-orange',violet:'g-violet',green:'g-green',blue:'g-blue',pink:'g-pink',dark:'g-dark',slate:'g-slate'};
const ART = {
  stellar:`<g transform="translate(7.5 6.2) scale(.41)" style="filter:drop-shadow(0 0 3px #b9a2ff)">${starSVG()}</g>`,
  navia:`<path d="M39 15.5A16 16 0 1 0 39 40.5" fill="none" stroke="#fff" stroke-width="6.4" stroke-linecap="round"/><path d="M34 22.5a8.4 8.4 0 1 0 0 11" fill="none" stroke="#bfeaff" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="28" r="2.4" fill="#fff"/>`,
  fennex:`<path d="M15.5 41 20 17.5h21.5L40 24H27.5l-1 5H37l-1.6 6.4H25L22.8 41z" fill="#fff"/><path d="M41.5 17.5 46 14l-1.5 5.5z" fill="#ffe2c0"/>`,
  apps:`<path d="m28 13 15 8.2-15 8.2-15-8.2z" fill="#fff"/><path d="m13 28 15 8.2L43 28" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="m13 34.5 15 8.2 15-8.2" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`,
  projects:`<path d="m21 19-9 9 9 9m14-18 9 9-9 9M31.5 15.5l-7 25" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
};
const ICONBG = {stellar:'os'};
const sparkle = `<path fill="white" d="M0-12Q2-2 11 0Q2 2 0 12Q-2 2-11 0Q-2-2 0-12Z"/>`;
const carouselArt = {
  'Gravity Classic': `
    <g transform="rotate(-28 28 28)">
      <circle cx="28" cy="28" r="13" fill="#09367c" stroke="#befaff" stroke-width="2"/>
      <path d="M16 24A13 13 0 0 1 40 24Q28 17 16 24" fill="#fff"/>
      <ellipse cx="28" cy="28" rx="23" ry="6" fill="none" stroke="white" stroke-width="3"/>
    </g>
    <circle cx="15" cy="12" r="2.5" fill="white"/>`,
  'Stellar Gravity': `
    <g transform="translate(28 28)">
      <g fill="none" stroke="#fff4cc" stroke-width="2">
        <ellipse rx="22" ry="10" transform="rotate(-40)"/>
        <ellipse rx="22" ry="10" transform="rotate(40)"/>
      </g>
      ${sparkle}
      <circle cx="16" cy="-14" r="3.5" fill="white"/>
    </g>`,
  'Stellar Desktop': `
    <rect x="8" y="10" width="40" height="29" rx="5" fill="#281178" stroke="white" stroke-width="3"/>
    <path d="M25 40h6l1 4h6v3H18v-3h6Z" fill="white"/>
    <g transform="translate(28 24.5) scale(.94)">${sparkle}</g>`,
  'Stellar LX': `
    <path fill="white" d="M10 13h6v24h10l-4 6H10ZM20 21h7l5 7 5-7h7l-8.5 11L44 43h-7l-5-7-5 7h-7l8.5-11Z"/>
    <g transform="translate(44 13) scale(.6)">${sparkle}</g>`,
  'Stellar DroiDesk': `
    <g stroke="white" stroke-width="3" stroke-linecap="round">
      <rect x="7" y="12" width="34" height="25" rx="4" fill="#075b49"/>
      <path d="M23 38v6m-7 0h13"/>
      <rect x="33" y="21" width="16" height="26" rx="3" fill="#075b49"/>
    </g>
    <circle cx="41" cy="42" r="1.6" fill="white"/>
    <g transform="translate(21 24) scale(.75)">${sparkle}</g>`
};
function icon(a){
  const g = GRAD[ICONBG[a.id] || a.gradient] || 'g-purple';
  const art = a.carouselArt || ART[a.id] || `<text class="glyph" x="28" y="37" text-anchor="middle" ${String(a.icon).length>1?'font-size="22"':''}>${safe(a.icon)}</text>`;
  return `<svg class="app-icon" viewBox="0 0 56 56" role="img" aria-label="${safe(a.name)}">
    <rect width="56" height="56" rx="15" fill="url(#${g})"/>
    <rect width="56" height="56" rx="15" fill="url(#g-shine)" opacity="${a.id==='stellar'?.12:1}"/>
    <rect x=".6" y=".6" width="54.8" height="54.8" rx="14.4" fill="none" stroke="#fff" stroke-opacity="${a.id==='stellar'?.14:.28}"/>
    ${art}</svg>`;
}

/* ---------- carrusel ---------- */
const TINT = {cyan:'t-cyan',orange:'t-orange',violet:'t-violet',green:'t-green',purple:'t-purple'};
function render(dir){
  if(!apps.length) return;
  const n = apps.length;
  const ids = [-2,-1,0,1,2].map(o => (current + o + n*3) % n);
  carousel.className = 'carousel' + (dir ? (dir>0 ? ' to-left' : ' to-right') : '');
  carousel.innerHTML = ids.map((id,pos)=>{
    const a = apps[id], side = pos<2 ? 'l' : pos>2 ? 'r' : 'c';
    return `<button class="card ${TINT[a.gradient]||''} ${pos===2?'active':''}" data-index="${id}" data-side="${side}"
      style="--d:${Math.abs(pos-2)*.025}s" aria-label="${safe(a.name)}${pos===2?' (abrir detalles)':''}" aria-current="${pos===2}"
      title="${pos===2?'Abrir detalles':safe(a.name)}">${icon(a)}<span class="app-label">${safe(a.short)}</span></button>`;
  }).join('');
  $('#dots').innerHTML = apps.map((a,i)=>`<button class="${current===i?'on':''}" data-dot="${i}" aria-label="Ir a ${safe(a.name)}"></button>`).join('');
  $('#live').textContent = apps[current].name;
}
function move(d){ current = (current + d + apps.length) % apps.length; render(d) }

/* ---------- ventanas ---------- */
function show(html){ lastFocus = document.activeElement; body.innerHTML = html; overlay.classList.remove('hidden'); $('#closeDialog').focus() }
function close(){ overlay.classList.add('hidden'); body.innerHTML=''; lastFocus?.focus?.() }
function details(a){
  const downloads = [0,1,2].map(i => link(a.downloads?.[i] ?? (i === 0 ? a.download : '')));
  const action = (url,i) => url
    ? `<a href="${safe(url)}" download aria-label="Descargar opción ${i+1}">Descargar</a>`
    : `<button disabled title="Descarga no disponible">Descargar</button>`;
  show(`<div class="detail-head">${icon(a)}<div><span class="tag">${safe(a.category)}</span><h2 id="dialogTitle">${safe(a.name)}</h2><p>Ecosistema Stellar</p></div></div>
  ${a.screenshot
    ? `<button class="screenshot" aria-label="Ampliar captura de ${safe(a.name)}"><img src="${safe(a.screenshot)}" alt="Captura de ${safe(a.name)}"></button>`
    : `<div class="preview">${icon(a)}<span>${safe(a.name)}</span></div>`}
  <h3>Acerca de ${safe(a.name)}</h3><p class="description">${safe(a.description)}</p>
  <p class="description"><strong>Sistema gráfico:</strong> ${safe(a.display)}<br>
  <strong>Gestor de ventanas:</strong> ${safe(a.wm)}</p>
  <div class="detail-actions">${downloads.map(action).join('')}</div>
  ${downloads.some(Boolean) ? '' : '<p class="empty">Descargas aún no disponibles.</p>'}`);
}
function search(){
  show(`<h2 id="dialogTitle">Explorar aplicaciones</h2><input class="searchbox" id="searchInput" placeholder="Buscar por nombre..." aria-label="Buscar aplicaciones"><div id="results" class="results"></div>`);
  const input = $('#searchInput');
  const update = () => {
    const q = input.value.trim().toLocaleLowerCase('es');
    const m = apps.filter(a => a.name.toLocaleLowerCase('es').includes(q));
    $('#results').innerHTML = m.length ? m.map(a=>`<button class="result" data-app="${safe(a.id)}">${icon(a)}<span>${safe(a.name)}</span></button>`).join('') : '<p class="empty">No se encontraron aplicaciones.</p>';
  };
  input.addEventListener('input',update); update(); input.focus();
}
function simple(title,txt){ show(`<h2 id="dialogTitle">${safe(title)}</h2><p class="description">${safe(txt)}</p>`) }

/* ---------- eventos ---------- */
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#searchBtn').onclick = search;
$('#closeDialog').onclick = close;
overlay.addEventListener('click', e => { if(e.target===overlay) close() });
carousel.addEventListener('click', e => {
  const card = e.target.closest('[data-index]'); if(!card) return;
  const i = Number(card.dataset.index);
  if(i===current) details(apps[i]);
  else { const n=apps.length; const fwd=(i-current+n)%n; const d = fwd<=n/2 ? 1 : -1; current=i; render(d) }
});
$('#dots').addEventListener('click', e => { const d = e.target.closest('[data-dot]'); if(d){ const t=Number(d.dataset.dot); const dir=t>current?1:-1; current=t; render(dir) } });
body.addEventListener('click', e => { const r = e.target.closest('[data-app]'); if(r){ const a = apps.find(x=>x.id===r.dataset.app); if(a) details(a) } });

const zoom = $('#zoom');
const enlarged = zoom.querySelector('img');
body.addEventListener('click', e => {
  const image = e.target.closest('.screenshot')?.querySelector('img');
  if (!image) return;
  enlarged.src = image.src;
  enlarged.alt = image.alt;
  zoom.showModal();
  zoom.scrollLeft = (zoom.scrollWidth - zoom.clientWidth) / 2;
  zoom.scrollTop = (zoom.scrollHeight - zoom.clientHeight) / 2;
});
zoom.addEventListener('click', () => zoom.close());

document.addEventListener('keydown', e => {
  if (zoom.open) return;
  if(!overlay.classList.contains('hidden')){
    if(e.key==='Escape'){ close(); return }
    if(e.key==='Tab'){
      const nodes = [...overlay.querySelectorAll('button:not([disabled]),a[href],input')].filter(x=>x.getClientRects().length);
      if(nodes.length){ const f=nodes[0], l=nodes.at(-1);
        if(e.shiftKey && document.activeElement===f){ e.preventDefault(); l.focus() }
        else if(!e.shiftKey && document.activeElement===l){ e.preventDefault(); f.focus() } }
    }
    return;
  }
  if(e.key==='ArrowLeft'){ e.preventDefault(); move(-1) }
  if(e.key==='ArrowRight'){ e.preventDefault(); move(1) }
  if(e.key==='Enter' && !['BUTTON','A','INPUT'].includes(document.activeElement.tagName) && apps.length) details(apps[current]);
  if(e.key==='/'){ e.preventDefault(); search() }
});

/* gesto de deslizar (táctil) */
let tx = null;
carousel.addEventListener('touchstart', e => { tx = e.touches[0].clientX }, {passive:true});
carousel.addEventListener('touchend', e => {
  if(tx===null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
  if(Math.abs(dx) > 40) move(dx<0 ? 1 : -1);
});

/* reloj 24 h */
function clock(){ $('#clock').textContent = new Date().toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit',hour12:false}) }
clock(); setInterval(clock, 15000);

/* datos: usa stellaros/data/apps.js (funciona con doble clic) y, si no existe, stellaros/data/apps.json */
function start(data){
  const editions = [
    {
      name: 'Gravity Classic', display: 'Wayland', wm: 'Stellar WiM',
      screenshot: 'stellaros/assets/gravityclassic.png',
      description: 'Gravity Classic busca ofrecer una alternativa moderna a LXQt con un escritorio ligero y de bajo consumo de recursos.'
    },
    {
      name: 'Stellar Gravity', display: 'Wayland', wm: 'Stellar WiM',
      screenshot: 'stellaros/assets/stellargravity.png',
      description: 'Stellar Gravity reinterpreta el estilo de Windows XP con una interfaz sencilla que conserva la familiaridad del escritorio clásico y le da un aspecto actual.'
    },
    {
      name: 'Stellar Desktop', display: 'X11', wm: 'XFWM',
      screenshot: 'stellaros/assets/stellardesktop.png',
      description: 'Stellar Desktop combina elementos visuales de GNOME y macOS en un escritorio sencillo y ligero.'
    },
    {
      name: 'Stellar LX', display: 'X11', wm: 'XFWM',
      screenshot: 'stellaros/assets/stellarlx.png',
      description: 'Stellar LX renueva el aspecto de LXDE y mantiene dos de sus rasgos más característicos: la sencillez y la ligereza.'
    },
    {
      name: 'Stellar DroiDesk', display: 'Wayland', wm: 'Stella WiM',
      screenshot: 'stellaros/assets/stellardroidesk.png',
      description: 'Stellar DroiDesk imagina cómo se vería Android en un escritorio para PC. Su diseño futurista es el más llamativo de las cinco ediciones.'
    }
  ];
  apps = editions.map((edition, i) => ({
    ...data[i], ...edition, category: 'ISO de Linux', short: edition.name,
    carouselArt: carouselArt[edition.name]
  }));
  current = Math.max(0, apps.findIndex(a=>a.id==='stellar'));
  render();
}
if(Array.isArray(window.STELLAR_APPS)) start(window.STELLAR_APPS);
else fetch('stellaros/data/apps.json').then(r=>{ if(!r.ok) throw Error('No se pudo cargar apps.json'); return r.json() })
  .then(start)
  .catch(() => simple('Error al cargar aplicaciones','Inicia un servidor local con python3 -m http.server 8000 desde la carpeta del proyecto.'));
