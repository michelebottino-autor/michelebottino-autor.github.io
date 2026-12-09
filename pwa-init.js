/* Inizializzazione PWA condivisa: nessun consenso richiesto per funzioni locali. */
(function(){
  'use strict';
  // Non collegare l'Archivio ADC alla PWA del sito personale.
  if(location.pathname.startsWith('/adc/')){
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
    const register=()=>navigator.serviceWorker.register('/sw.js').catch(err=>console.warn('PWA service worker:',err));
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
