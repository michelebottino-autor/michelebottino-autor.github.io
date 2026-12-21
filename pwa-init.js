/* Inizializzazione PWA condivisa: nessun consenso richiesto per funzioni locali. */
(function(){
  'use strict';
  // Non collegare l'Archivio ADC alla PWA del sito personale.
  if(/^\/adc(?:\/|$)/.test(location.pathname)){
    if(!document.querySelector('script[data-adc-app-init]')){
      const app=document.createElement('script');
      app.src='/adc/app-init.js';app.defer=true;app.dataset.adcAppInit='true';
      document.head.appendChild(app);
    }
    return;
  }
  const head=document.head;
  const ensureLink=(rel,href)=>{
    let link=head.querySelector('link[rel="'+rel+'"]');
    if(!link){link=document.createElement('link');link.rel=rel;head.appendChild(link)}
    link.href=href;
  };
  ensureLink('manifest','/manifest.webmanifest');
  ensureLink('icon','/icons/mb-192.png');
  ensureLink('apple-touch-icon','/icons/mb-192.png');
  if(!head.querySelector('meta[name="apple-mobile-web-app-capable"]')){const m=document.createElement('meta');m.name='apple-mobile-web-app-capable';m.content='yes';head.appendChild(m)}
  if(!head.querySelector('meta[name="apple-mobile-web-app-title"]')){const m=document.createElement('meta');m.name='apple-mobile-web-app-title';m.content='Michele Bottino';head.appendChild(m)}
  if(!head.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')){const m=document.createElement('meta');m.name='apple-mobile-web-app-status-bar-style';m.content='default';head.appendChild(m)}
  const css='/mobile-platform.css';
  if(!head.querySelector('link[href="'+css+'"]')){
    const link=document.createElement('link');
    link.rel='stylesheet';link.href=css;head.appendChild(link);
  }
  if(!head.querySelector('meta[name="theme-color"]')){
    const meta=document.createElement('meta');meta.name='theme-color';meta.content='#25302e';head.appendChild(meta);
  }
  // Interfaccia dedicata esclusivamente all'app installata del sito personale.
  if((window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)&&!location.pathname.startsWith('/adc/')){
    const shellCss=document.createElement('link');shellCss.rel='stylesheet';shellCss.href='/app-shell.css';head.appendChild(shellCss);
    const shellJs=document.createElement('script');shellJs.src='/app-shell.js';shellJs.defer=true;head.appendChild(shellJs);
  }
  const addInstallLink=()=>{
    if(location.pathname.startsWith('/installa/')||window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)return;
    const footer=document.querySelector('body>footer');
    if(!footer||footer.querySelector('a[href="/installa/"]'))return;
    const item=document.createElement('p');item.className='pwa-install-link';
    const a=document.createElement('a');a.href='/installa/';a.textContent='Installa il sito sul tuo dispositivo';
    item.append(a);footer.append(item);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addInstallLink,{once:true});
  else addInstallLink();
  if('serviceWorker' in navigator&&location.protocol==='https:'){
    const register=()=>{if(!window.__mbServiceWorkerRegistration){window.__mbServiceWorkerRegistration=navigator.serviceWorker.register('/sw.js').catch(err=>{delete window.__mbServiceWorkerRegistration;console.warn('PWA service worker:',err)})}return window.__mbServiceWorkerRegistration};
    if(document.readyState==='complete')register();
    else window.addEventListener('load',register,{once:true});
  }
})();

/* mb-mobile-disclosure: progressive enhancement of existing editorial navigation. */
(function(){
  'use strict';
  if(/^\/adc(?:\/|$)/.test(location.pathname))return;
  const init=()=>{
    if(document.getElementById('mb-mobile-disclosure-style'))return;
    const style=document.createElement('style');
    style.id='mb-mobile-disclosure-style';
    style.textContent=
      '.mb-mobile-disclosure{display:none!important}'+
      '@media(max-width:760px){'+
      'body .mb-mobile-disclosure{display:flex!important;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:8px 12px;border:1px solid #c8bfb2;border-radius:4px;background:transparent;color:inherit;font:600 .94rem/1.35 Georgia,serif;text-align:left;cursor:pointer;box-sizing:border-box}'+
      'body .mb-mobile-disclosure:focus-visible{outline:2px solid currentColor;outline-offset:3px}'+
      'body .mb-mobile-disclosure::after{content:"+";font:600 1.25rem/1 Arial,sans-serif}'+
      'body .mb-mobile-disclosure[aria-expanded="true"]::after{content:"−"}'+
      'body nav.mb-complete-menu.mb-mobile-collapsed:not(.mb-dropdown):not(.mb-desktop){display:none!important}'+
      'body footer.mb-final-footer .mb-final-grid>nav.mb-mobile-collapsed>a{display:none!important}'+
      'body footer.mb-final-footer .mb-final-grid>nav:has(.mb-mobile-disclosure)>h2{display:none!important}'+
      'body footer.mb-final-footer .mb-final-grid>nav>.mb-mobile-disclosure{grid-column:1/-1;color:#f4efe6!important;border-color:#827a70}'+
      'body footer.mb-final-footer .mb-final-grid>nav{min-width:0}'+
      'body footer.mb-final-footer .mb-final-grid{row-gap:8px!important}'+
      'html.mb-r17-root body.mb-r17 :is(header.mb-r17-header,header.mb-r17-home-header) nav.mb-r17-nav.mb-mobile-collapsed{display:none!important}'+
      'html.mb-r17-root body.mb-r17 :is(header.mb-r17-header,header.mb-r17-home-header) nav.mb-r17-nav:not(.mb-mobile-collapsed){display:flex!important;flex-direction:column}'+
      'body .mb-mobile-disclosure:has(+nav.mb-r17-nav)::after{content:"";width:24px;height:16px;background:repeating-linear-gradient(to bottom,currentColor 0 2px,transparent 2px 7px)}'+
      'body .mb-mobile-disclosure[aria-expanded="true"]:has(+nav.mb-r17-nav)::after{background:repeating-linear-gradient(to bottom,#a12c23 0 2px,transparent 2px 7px)}'+
      '}';
    document.head.append(style);
    const lang=(document.documentElement.lang||'it').split('-')[0];
    const label=({it:'Menu principale',en:'Main menu',de:'Hauptmenü',es:'Menú principal'})[lang]||'Menu';
    let index=0;
    const makeButton=(nav,title,inside)=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='mb-mobile-disclosure';
      button.textContent=title;
      if(!nav.id){
        do{nav.id='mb-mobile-nav-'+(++index)}while(document.querySelectorAll('#'+nav.id).length>1);
      }
      button.setAttribute('aria-controls',nav.id);
      const set=open=>{
        button.setAttribute('aria-expanded',String(open));
        nav.classList.toggle('mb-mobile-collapsed',!open);
      };
      button.addEventListener('click',()=>set(button.getAttribute('aria-expanded')!=='true'));
      nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&matchMedia(inside?'(max-width:900px)':'(max-width:760px)').matches&&button.getAttribute('aria-expanded')==='true'){e.preventDefault();set(false);button.focus()}});
      if(!inside)button.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&matchMedia('(max-width:760px)').matches){e.preventDefault();set(true);nav.querySelector('a')?.focus()}});
      if(inside)nav.prepend(button);else nav.before(button);
      set(false);
    };
    document.querySelectorAll('header nav.mb-complete-menu:not(.mb-dropdown):not(.mb-desktop)').forEach(nav=>{if(nav.querySelectorAll(':scope > a').length>5)makeButton(nav,label,false)});
    document.querySelectorAll(':is(header.mb-r17-header,header.mb-r17-home-header) nav.mb-r17-nav').forEach(nav=>{if(nav.querySelectorAll(':scope > a').length>5)makeButton(nav,label,false)});
    document.querySelectorAll('footer.mb-final-footer .mb-final-grid>nav').forEach(nav=>{const heading=nav.querySelector('h2');if(heading&&nav.querySelectorAll(':scope > a').length)makeButton(nav,heading.textContent.trim(),true)});
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* mb-tablet-footer-20261209 */
(function(){
  const init=()=>{
    if(!document.getElementById('mb-mobile-disclosure-style'))return;
    const style=document.createElement('style');
    style.textContent='@media(min-width:761px) and (max-width:900px){body footer.mb-final-footer .mb-final-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}body footer.mb-final-footer .mb-final-about{grid-column:1/-1}body footer.mb-final-footer .mb-final-grid>nav{display:grid!important;grid-column:1/-1;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 12px!important}body footer.mb-final-footer .mb-final-grid>nav:has(.mb-mobile-disclosure)>h2{display:none!important}body footer.mb-final-footer .mb-final-grid>nav>.mb-mobile-disclosure{display:flex!important;grid-column:1/-1;align-items:center;justify-content:space-between;min-height:44px;width:100%;padding:8px 12px;border:1px solid #827a70;border-radius:4px;background:transparent;color:#f4efe6!important;font:600 .94rem/1.35 Georgia,serif;text-align:left;cursor:pointer}body footer.mb-final-footer .mb-mobile-disclosure::after{content:"+"}body footer.mb-final-footer .mb-mobile-disclosure[aria-expanded="true"]::after{content:"−"}body footer.mb-final-footer .mb-mobile-disclosure:focus-visible{outline:2px solid currentColor;outline-offset:3px}body footer.mb-final-footer .mb-final-grid>nav.mb-mobile-collapsed>a{display:none!important}body footer.mb-final-footer .mb-final-grid>nav>a{min-height:44px;display:flex;align-items:center}}';
    document.head.append(style);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


/* mb-public-analytics-v2: aggregate, consent-limited GA4 snapshot; no tracking. */
(function(){
  'use strict';
  const isAdc=/^\/adc(?:\/|$)/.test(location.pathname);
  async function init(){
    const footer=isAdc?(document.querySelector('[data-adc-common-footer]')||document.querySelector('footer')):document.querySelector('footer.mb-final-footer');
    if(!footer||document.getElementById('mb-public-analytics'))return;
    try{
      const response=await fetch('/assets/data/mb-public-analytics.json',{cache:'no-cache'});
      if(!response.ok)return;
      const d=await response.json();
      if(d.schema!==1||!Number.isSafeInteger(d.views?.author)||!Number.isSafeInteger(d.views?.adc)||!Number.isSafeInteger(d.views?.total)||d.views.author+d.views.adc!==d.views.total||!/^\d{4}-\d{2}-\d{2}$/.test(d.through)||!/^\d{4}-\d{2}-\d{2}$/.test(d.start))return;
      const fmt=new Intl.NumberFormat('it-IT');
      const date=d.through.split('-').reverse().join('/');
      const section=document.createElement('section');
      section.id='mb-public-analytics';
      section.setAttribute('aria-label','Visualizzazioni registrate');
      section.style.cssText='max-width:1320px;margin:16px auto 0;padding:16px 0;border-top:1px solid #827a70;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 8px;text-align:center;font:400 .86rem/1.5 Arial,sans-serif;color:inherit';
      const metric=(label,value,total=false)=>{const box=document.createElement('div');box.style.cssText=total?'grid-column:1/-1;padding-bottom:12px;border-bottom:1px solid #827a70':'min-width:0';const title=document.createElement('span');title.style.cssText='display:block;font-size:.78rem;line-height:1.4';title.textContent=label;const number=document.createElement('strong');number.style.cssText='display:block;font-size:'+(total?'2rem':'1.35rem')+';line-height:1.25;font-variant-numeric:tabular-nums';number.textContent=String(value).replace(/\B(?=(\d{3})+(?!\d))/g,'.');box.append(title,number);return box};
      section.append(metric('Visualizzazioni complessive',d.views.total,true),metric('Sito autore',d.views.author),metric('Archivio ADC',d.views.adc));
      const note=document.createElement('small');note.style.cssText='grid-column:1/-1;font-size:.76rem;color:inherit;opacity:1';note.textContent='Dati Google Analytics dal '+d.start.split('-').reverse().join('/')+' al '+date+' · visualizzazioni registrate con consenso sui due domini ufficiali.';
      section.append(note);
      if(isAdc){footer.append(section)}else{const signature=footer.querySelector('.aegis-footer-signature');if(signature)signature.before(section);else footer.append(section)}
      const path=location.pathname.replace(/\/index\.html$/,'/');
      if(/^\/(?:articoli|pubblicazioni-ricerca|strutture-irrisolto)(?:\/|$)/.test(path)||/^\/(?:opere|media|poetica|ricerca|testi-musicali)\/$/.test(path)){
        if(!Number.isSafeInteger(d.pages?.[path])||d.pages[path]<0)return;
        const main=document.querySelector('main');const h=main?.querySelector('h1');
        if(h){const p=document.createElement('p');p.className='mb-public-page-views';p.style.cssText='font:400 .82rem/1.5 Arial,sans-serif;margin:8px 0;color:inherit';p.textContent='Visualizzazioni registrate con consenso: '+fmt.format(d.pages[path])+' · al '+date;h.after(p)}
      }
    }catch(_){/* Do not invent counts if the source cannot be read. */}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


/* mb-christmas-2026: temporary seasonal presentation, no tracking or external assets. */
(function(){
  'use strict';
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(date<'2026-12-09'||date>='2027-01-07'||/^\/adc(?:\/|$)/.test(location.pathname))return;
  function decorate(){
    if(document.getElementById('mb-christmas-2026'))return;
    const header=document.querySelector('header.shell,header');
    if(!header)return;
    const lang=(document.documentElement.lang||'it').toLowerCase().split('-')[0];
    const messages={
      it:['Buone feste','Un augurio di serenità e di pace a tutti i lettori.'],
      en:['Season’s greetings','Wishing all readers peace and serenity.'],
      de:['Frohe Festtage','Allen Leserinnen und Lesern wünsche ich Frieden und besinnliche Feiertage.'],
      es:['Felices fiestas','Un deseo de serenidad y paz para todos los lectores.']
    };
    const [title,body]=messages[lang]||messages.it;
    const banner=document.createElement('div');
    banner.id='mb-christmas-2026';
    banner.style.cssText='box-sizing:border-box;max-width:100%;margin:8px 0;padding:7px 10px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 10px;text-align:center;border-bottom:1px solid #bcae91;background:#f7f4ec;color:#65553d;font:400 .85rem/1.4 Georgia,serif';
    const ornament=document.createElement('span');ornament.setAttribute('aria-hidden','true');ornament.style.cssText='color:#92774b;letter-spacing:.12em;font-size:.85rem';ornament.textContent='✦';
    const greeting=document.createElement('strong');greeting.textContent=title;greeting.style.cssText='color:#65553d;font-size:.9rem;letter-spacing:.02em';
    banner.append(ornament,greeting);
    if(/^\/(?:(?:en|de|es)\/)?(?:index\.html)?$/.test(location.pathname)){
      const message=document.createElement('span');message.textContent=body;message.style.cssText='color:#65553d;font-style:italic';banner.append(message);
    }
    const nav=header.querySelector('nav.mb-complete-menu,nav');
    if(nav)nav.after(banner);else header.append(banner);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});else decorate();
})();


/* Seasonal book showcase. Uses only existing local covers and catalog destinations. */
(function(){
  'use strict';
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(date<'2026-12-09'||date>='2027-01-07'||/^\/adc(?:\/|$)/.test(location.pathname))return;
  const lang=(document.documentElement.lang||'it').toLowerCase().split('-')[0];
  const labels={
    it:['A Natale, regala una storia','Un libro è un dono che continua a vivere nel tempo.','Scopri il libro','Amazon · Cartaceo','Amazon · Kindle','Tutte le opere','Edizioni e disponibilità sul sito del venditore.'],
    en:['Give a story this Christmas','A book is a gift that lives on.','Discover the book','Amazon · Paperback','Amazon · Kindle','All books','See the retailer for editions and availability.'],
    de:['Zu Weihnachten eine Geschichte schenken','Ein Buch ist ein Geschenk, das weiterlebt.','Zum Buch','Amazon · Taschenbuch','Amazon · Kindle','Alle Werke','Ausgaben und Verfügbarkeit beim Händler.'],
    es:['Esta Navidad, regala una historia','Un libro es un regalo que perdura.','Descubre el libro','Amazon · Papel','Amazon · Kindle','Todas las obras','Ediciones y disponibilidad en la tienda.']
  }[lang]||['A Natale, regala una storia','Un libro è un dono che continua a vivere nel tempo.','Scopri il libro','Amazon · Cartaceo','Amazon · Kindle','Tutte le opere','Edizioni e disponibilità sul sito del venditore.'];
  const localCatalog=({en:'/en/books/',de:'/de/werke/',es:'/es/obras/'})[lang]||'/opere/';
  const books=[
    ['L’ultimo proprietario','l-ultimo-proprietario-k01.webp','l-ultimo-proprietario/','B0HW1H4JJ2',4,'B0HVYLS754'],
    ['Oniro','oniro-kindle-2026.jpg','oniro/','B0FCF8JFP6',4,'B0HW4HP5C7'],
    ['Stige','stige_copertina.jpg','stige/','B0G4PRRY69',3],
    ['Il deposito delle anime','ildepositodelleanime_copertina.jpg','deposito/','1729307965',3],
    ['Per tutta la mia vita','pertuttalamiavita_copertina.jpg','vita/','1729078532',3],
    ['Calatabiano Sacra','calatabianosacra_copertina.jpg','calatabiano-sacra/','B0FYXD5VNC',3],
  ];
  function el(tag,txt){const e=document.createElement(tag);if(txt)e.textContent=txt;return e}
  function link(label,url,external=false){const a=el('a',label);a.href=url;if(external){a.target='_blank';a.rel='noopener noreferrer'}return a}
  function init(){
    if(document.getElementById('mb-gift-books'))return;
    const main=document.querySelector('main');if(!main)return;
    const home=/^\/(?:(?:en|de|es)\/)?(?:index\.html)?$/.test(location.pathname);
    const catalog=/^\/opere\/(?:index\.html)?$/.test(location.pathname);
    const article=/^\/(?:articoli\/.+|pubblicazioni-ricerca\/.+\.html)$/.test(location.pathname);
    if(!home&&!catalog&&!article)return;
    const style=el('style');style.textContent='#mb-gift-books{box-sizing:border-box;max-width:1392px;margin:24px auto;padding:clamp(16px,3vw,30px);background:transparent;color:#252622;border:1px solid #d5cec0;border-top:2px solid #9a3029;text-align:center;overflow-wrap:anywhere}#mb-gift-books h2{color:#252622;font:500 clamp(1.5rem,3vw,2.4rem)/1.2 Georgia,serif;margin:8px 0}#mb-gift-books p{color:#55564e;margin:8px auto 16px;max-width:72ch}#mb-gift-books .mb-gift-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:20px 0}#mb-gift-books .mb-gift-card{min-width:0;padding:12px;background:transparent;border:0;border-bottom:1px solid #d5cec0;border-radius:0;display:flex;flex-direction:column;align-items:center;gap:8px}#mb-gift-books img{display:block;width:100%;height:clamp(120px,22vw,220px);object-fit:contain;filter:none}#mb-gift-books h3{color:#252622;font:600 1rem/1.35 Georgia,serif;margin:0}#mb-gift-books a{color:#34352e;text-decoration:underline;text-underline-offset:3px;display:inline-flex;align-items:center;justify-content:center;min-height:44px;font:600 .84rem/1.3 Arial,sans-serif;padding:6px;max-width:100%;box-sizing:border-box}#mb-gift-books a.mb-gift-buy,#mb-gift-books a.mb-gift-all{background:transparent;color:#872c25;border:1px solid #9a3029;border-radius:2px;text-decoration:none;padding:9px 12px}#mb-gift-books a:focus-visible{outline:3px solid #9a3029;outline-offset:3px}#mb-gift-books small{display:block;margin:10px auto;color:#55564e;font-size:.76rem}#mb-gift-books .mb-gift-card a.mb-gift-buy{margin-top:auto}@media(max-width:720px){#mb-gift-books .mb-gift-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#mb-gift-books .mb-gift-card{padding:9px}#mb-gift-books img{height:160px}}';
    document.head.append(style);
    const section=el('section');section.id='mb-gift-books';section.setAttribute('aria-labelledby','mb-gift-title');
    const title=el('h2',labels[0]);title.id='mb-gift-title';section.append(title,el('p',labels[1]));
    if(home){
      const grid=el('div');grid.className='mb-gift-grid';
      for(const [name,img,detail,asin,format,hard] of books){
        const card=el('div');card.className='mb-gift-card';
        const cover=el('img');cover.src='/images/opere/'+img;cover.alt=name;cover.loading='lazy';cover.decoding='async';
        const buy=link(labels[format],'https://www.amazon.it/dp/'+asin,true);buy.className='mb-gift-buy';
        const details=hard&&lang!=='it'?localCatalog+'#'+detail.slice(0,-1):'/opere/'+detail;
        card.append(cover,el('h3',name),link(labels[2],details),buy);
        if(hard){
          const label=({en:'Hardcover',de:'Gebundene Ausgabe',es:'Tapa dura'})[lang]||'Copertina rigida';
          const print=link('Amazon · '+label,'https://www.amazon.it/dp/'+hard,true);
          print.className='mb-gift-buy';print.style.marginTop='0';card.append(print);
        }
        grid.append(card);
      }
      section.append(grid);
    }
    const all=link(labels[5],localCatalog);all.className='mb-gift-all';section.append(all,el('small',labels[6]));
    if(home){const shelf=main.querySelector('#opere .shelf');if(shelf){shelf.replaceWith(section)}else{const shell=main.querySelector('.shell');(shell||main).prepend(section)}}else if(catalog){main.prepend(section)}else{main.append(section)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Saggi: accesso alla collana italiana nelle navigazioni esistenti, escluso ADC. */
(function(){'use strict';if(/^\/adc(?:\/|$)/.test(location.pathname))return;function addEssayNav(){const lang=(document.documentElement.lang||'it').split('-')[0];const label=({it:'Saggi',en:'Essays (IT)',de:'Essays (IT)',es:'Ensayos (IT)'})[lang]||'Saggi';const bookPaths=['/opere/','/en/books/','/de/werke/','/es/obras/'];document.querySelectorAll('nav.mb-complete-menu').forEach(nav=>{if(nav.querySelector('a[href="/saggi/"]'))return;const existing=[...nav.querySelectorAll('a[href]')].find(a=>{try{return bookPaths.includes(new URL(a.href,location.href).pathname)}catch(e){return false}});if(!existing)return;const a=document.createElement('a');a.href='/saggi/';a.hreflang='it';a.textContent=label;if(location.pathname.startsWith('/saggi/'))a.setAttribute('aria-current','page');existing.after(a)})}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addEssayNav,{once:true});else addEssayNav()})();
