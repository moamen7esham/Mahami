/* history.js — task history, completion stats and streak */
Object.assign(D.ar,{history:'السجل',hTitle:'سجل المهام',hDone:'منجزة',hRate:'نسبة الإنجاز',hStreak:'أيام متتالية',hEmpty:'لسه ما فيش سجل في الفترة دي.',hDoneOn:'أُنجزت',close:'إغلاق'});
Object.assign(D.en,{history:'History',hTitle:'Task history',hDone:'Completed',hRate:'Completion rate',hStreak:'Day streak',hEmpty:'No history for this period yet.',hDoneOn:'Done',close:'Close'});
(function(){
  const dlg=$('histDlg');let hk='daily';
  const doneDays=()=>{const s=new Set();K.forEach(k=>S.tasks[k].forEach(x=>{if(x.doneAt)s.add(ymd(new Date(x.doneAt)))}));return s};
  function streak(){const s=doneDays(),d=new Date();let n=0;if(!s.has(ymd(d)))d.setDate(d.getDate()-1);while(s.has(ymd(d))){n++;d.setDate(d.getDate()-1)}return n}
  function build(){
    let tot=0,dn=0;K.forEach(k=>S.tasks[k].forEach(x=>{tot++;if(x.done)dn++}));
    const g={};S.tasks[hk].forEach(x=>(g[x.key]=g[x.key]||[]).push(x));
    const keys=Object.keys(g).sort().reverse();
    $('hStats').innerHTML=[[nf(dn),t('hDone')],[pct(tot?dn/tot*100:0),t('hRate')],[nf(streak()),t('hStreak')]].map(a=>`<div class="hs"><b>${a[0]}</b><small>${a[1]}</small></div>`).join('');
    $('hTabs').innerHTML=K.map(k=>`<button data-k="${k}" aria-pressed="${k===hk}">${t(k).split(' (')[0]}</button>`).join('');
    $('hList').innerHTML=keys.length?keys.map((key,i)=>{
      const a=g[key],d=a.filter(x=>x.done).length;
      return `<details${i===0?' open':''}><summary><span>${label(hk,new Date(key+'T00:00'))}</span><span class="hc">${nf(d)}/${nf(a.length)}</span><span class="rbar"><i style="width:${d/a.length*100}%"></i></span></summary><ul>${a.map(x=>`<li class="${x.pri}${x.done?' done':''}"><div class="body"><div class="txt">${esc(x.text)}</div>${x.doneAt?`<div class="meta">${t('hDoneOn')} ${new Date(x.doneAt).toLocaleDateString(LOC(),{day:'numeric',month:'short'})}</div>`:''}</div></li>`).join('')}</ul></details>`}).join('')
      :`<div class="empty"><b>${t('hEmpty')}</b></div>`}
  $('hist').onclick=()=>{build();dlg.showModal()};
  $('hClose').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  $('hTabs').onclick=e=>{const b=e.target.closest('button');if(b){hk=b.dataset.k;build()}};
  window.addEventListener('mahami:render',()=>{if(dlg.open)build()});
  applyLang();
})();
