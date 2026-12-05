/* pwa.js — service worker registration and install button */
Object.assign(D.ar,{install:'تثبيت التطبيق'});
Object.assign(D.en,{install:'Install app'});
(function(){
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))
    window.addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(()=>{}));
  let ev=null;const b=$('install');
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.hidden=false});
  b.onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;b.hidden=true};
  window.addEventListener('appinstalled',()=>{b.hidden=true});
  applyLang();
})();
