(()=>{'use strict';const $=id=>document.getElementById(id);const apps=stellarApps;const launcherApps=apps.filter(a=>a.showInLauncher!==false);let category='Todas',lastFocus=null;const launcher=$('launcher'),detail=$('detail'),shade=$('shade'),search=$('search');const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const validUrl=u=>{try{let v=new URL(u);return ['https:','http:'].includes(v.protocol)?v.href:''}catch{return ''}};function icon(a){const el=document.createElement('span');el.className='app-icon '+(a.color||'blue');el.textContent=a.icon||'✦';if(a.iconImage){const img=document.createElement('img');const thumb=a.iconImage.replace(/^gbonache\/picture\//,'gbonache/picture/thumbs/');let retried=false;img.loading='lazy';img.decoding='async';img.src=thumb;img.alt='';img.onerror=()=>{if(!retried&&thumb!==a.iconImage){retried=true;img.src=a.iconImage;return}el.textContent=a.icon||'✦';el.classList.remove('image-icon')};el.classList.add('image-icon');el.replaceChildren(img)}return el}function toggleLauncher(open){if(detail.classList.contains('open'))closeDetail();launcher.classList.toggle('open',open);launcher.setAttribute('aria-hidden',String(!open));launcher.inert=!open;$('start').setAttribute('aria-expanded',String(open));if(open){lastFocus=document.activeElement;search.value='';category='Todas';renderCategories();renderApps();setTimeout(()=>search.focus(),70)}else{(lastFocus||$('start')).focus()}}function renderCategories(){const cats=['Todas',...new Set(launcherApps.map(a=>a.category))];$('categories').replaceChildren(...cats.map(c=>{const b=document.createElement('button');b.className='category'+(category===c?' active':'');b.textContent=c;b.onclick=()=>{category=c;renderCategories();renderApps()};return b}))}function renderApps(){const q=search.value.trim().toLocaleLowerCase();const shown=launcherApps.filter(a=>(category==='Todas'||a.category===category)&&[a.name,a.description,a.category].join(' ').toLocaleLowerCase().includes(q));$('apps').replaceChildren(...shown.map(a=>{const b=document.createElement('button');b.className='app-tile';b.append(icon(a));const title=document.createElement('strong');title.textContent=a.name;const sub=document.createElement('small');sub.textContent=a.description;b.append(title,sub);b.onclick=()=>openDetail(a);return b}));$('empty').hidden=shown.length>0}function renderDock(){const pinned=apps.filter(a=>a.pinned).slice(0,10);$('dockApps').replaceChildren(...pinned.map(a=>{const b=document.createElement('button');b.className='dock-app';b.title=a.name+' · Abrir sitio';b.setAttribute('aria-label','Abrir sitio de '+a.name);b.append(icon(a));b.onclick=()=>{const url=validUrl(a.siteUrl||a.url);if(url){window.location.assign(url)}else{openDetail(a)}};return b}))}function setLink(el,url){const safe=validUrl(url);el.classList.toggle('disabled',!safe);if(safe){el.href=safe;el.removeAttribute('aria-disabled');el.removeAttribute('tabindex')}else{el.removeAttribute('href');el.setAttribute('aria-disabled','true');el.setAttribute('tabindex','-1')}}function openFormats(app){
  const options=[...(app.downloads||[])];
  if(validUrl(app.downloadUrl))options.push({format:'Descarga principal',url:app.downloadUrl});
  if(!options.length)options.push(...['DEB','RPM','AppImage'].map(format=>({format})));
  $('formatsTitle').textContent='Descargar '+app.name;
  $('formatList').replaceChildren(...options.map(({format,url})=>{
    const row=document.createElement('li'),href=url&&validUrl(url);
    if(href){const link=document.createElement('a');link.href=href;link.rel='noopener noreferrer';link.textContent=format;row.append(link)}
    else row.textContent=format+' · No disponible';
    return row;
  }));
  $('formats').showModal();
}
function openDetail(a){lastFocus=document.activeElement;launcher.classList.remove('open');launcher.setAttribute('aria-hidden','true');launcher.inert=true;$('start').setAttribute('aria-expanded','false');$('windowTitle').textContent=a.name;$('detailName').textContent=a.name;$('detailSubtitle').textContent=a.description;$('detailDescription').textContent=a.longDescription||a.description;$('detailIcon').replaceChildren(icon(a));const preview=$('preview');preview.replaceChildren();const source = /^(?:gbonache\/(?:picture|assets)\/)/.test(a.screenshot) || validUrl(a.screenshot) ? a.screenshot : a.iconImage;
if(source){const img=document.createElement('img');img.src=source;img.alt=(source===a.iconImage?'Icono de ':'Captura de ')+a.name;img.title='Haz clic para ampliar';img.className='zoomable';img.onerror=()=>{if(!preview.contains(img))return;if(a.iconImage && img.getAttribute('src')!==a.iconImage){img.src=a.iconImage;img.alt='Icono de '+a.name}else preview.replaceChildren(makePlaceholder(a))};img.tabIndex=0;img.setAttribute('role','button');img.onclick=img.onkeydown=e=>{if(e.type==='click'||e.key==='Enter'||e.key===' '){e.preventDefault();$('lightboxImage').src=img.src;$('lightboxImage').alt=img.alt;$('lightbox').showModal()}};preview.append(img)}else preview.append(makePlaceholder(a));$('download').onclick=()=>openFormats(a);setLink($('source'),a.sourceUrl||a.url);$('detailHint').textContent=(!validUrl(a.sourceUrl||a.url)?'Repositorio pendiente de configurar.':'');shade.hidden=false;detail.classList.add('open');detail.inert=false;detail.setAttribute('aria-hidden','false');$('closeDetail').focus()}function makePlaceholder(a){const outer=document.createElement('div');outer.className='preview-window';const bar=document.createElement('div');bar.className='preview-bar';const dots=document.createElement('span');dots.textContent='● ● ●';const title=document.createElement('span');title.textContent=a.name;bar.append(dots,title);const content=document.createElement('div');content.className='preview-content';const sym=document.createElement('div');sym.className='preview-symbol';sym.append(icon(a));const name=document.createElement('strong');name.textContent=a.name;const note=document.createElement('small');note.textContent='Vista previa ilustrativa · configura screenshot en apps.js';content.append(sym,name,note);outer.append(bar,content);return outer}function closeDetail(){detail.classList.remove('open');detail.inert=true;detail.setAttribute('aria-hidden','true');shade.hidden=true;$('start').focus()}$('start').onclick=()=>toggleLauncher(!launcher.classList.contains('open'));$('closeLauncher').onclick=()=>toggleLauncher(false);$('closeDetail').onclick=closeDetail;$('closeLightbox').onclick=()=>$('lightbox').close();$('lightboxImage').onclick=()=>$('lightbox').close();shade.onclick=closeDetail;search.oninput=renderApps;document.addEventListener('keydown',e=>{if($('formats').open)return;if(e.key==='Escape'){if(detail.classList.contains('open'))closeDetail();else if(launcher.classList.contains('open'))toggleLauncher(false)}if(e.key==='Tab'&&detail.classList.contains('open')){const els=[...detail.querySelectorAll('button:not([disabled]),a[href]')];if(els.length){if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}}}});function updateConnection(){
  const el=$('connection'),online=navigator.onLine;
  el.title=online?'En línea':'Sin conexión';
  el.setAttribute('aria-label',el.title);
  el.classList.toggle('offline',!online);
}
window.addEventListener('online',updateConnection);
window.addEventListener('offline',updateConnection);
updateConnection();
const outline=[];
for(let i=0;i<360;i++){const t=i*Math.PI/180,r=92+2.8*Math.cos(12*t);outline.push(`${i?'L':'M'}${(100+r*Math.cos(t)).toFixed(2)} ${(100+r*Math.sin(t)).toFixed(2)}`)}
$('clockFace').setAttribute('d',outline.join(' ')+'Z');
let calendarDay='';
function renderMonth(now){
  const y=now.getFullYear(),m=now.getMonth(),d=now.getDate(),key=[y,m,d].join('-');
  if(key===calendarDay)return;
  calendarDay=key;
  $('clockDate').textContent=now.toLocaleDateString('es',{weekday:'short',day:'numeric'});
  $('monthTitle').textContent=now.toLocaleDateString('es',{month:'long',year:'numeric'});
  const grid=$('monthGrid');grid.replaceChildren();
  for(const label of ['L','M','X','J','V','S','D']){
    const el=document.createElement('b');el.textContent=label;grid.append(el);
  }
  for(let n=1;n<=new Date(y,m+1,0).getDate();n++){
    const el=document.createElement('span');el.textContent=n;
    if(n===1)el.style.gridColumnStart=(new Date(y,m,1).getDay()+6)%7+1;
    if(n===d)el.setAttribute('aria-current','date');
    grid.append(el);
  }
}
function clock(){const now=new Date();
  const hour=String(now.getHours()).padStart(2,'0'),minute=String(now.getMinutes()).padStart(2,'0');
  $('widgetHour').setAttribute('transform',`rotate(${(now.getHours()%12)*30+now.getMinutes()/2} 100 100)`);
  $('widgetMinute').setAttribute('transform',`rotate(${now.getMinutes()*6} 100 100)`);
  $('widgetClock').dateTime=hour+':'+minute;$('widgetClock').setAttribute('aria-label',hour+':'+minute);
  renderMonth(now);$('clock').textContent=hour+':'+minute}clock();setInterval(clock,1000);renderCategories();renderApps();renderDock();const phoneMq=matchMedia('(max-width:540px)'),fullPlaceholder=search.placeholder;const setPlaceholder=()=>{search.placeholder=phoneMq.matches?'Buscar aplicaciones...':fullPlaceholder};setPlaceholder();phoneMq.addEventListener('change',setPlaceholder)})();
