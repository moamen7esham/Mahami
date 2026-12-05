/* app.js — core: periods, tasks, dashboard, i18n, storage */
const K=['daily','weekly','monthly','quarterly','half','yearly'],PRI=['hi','mid','lo'];
const KEY='mahami-v2',TKEY='mahami-theme',LKEY='mahami-lang';
const D={
ar:{app:'مهامي',tag:'تنظيم يومك وسنتك',daily:'يومية',weekly:'أسبوعية',monthly:'شهرية',quarterly:'ربع سنوية (٣ شهور)',half:'نصف سنوية (٦ شهور)',yearly:'سنوية',
more:'فترات أخرى',today:'تقدم اليوم',year:'تقدم السنة',elapsed:'الوقت',tasks:'المهام',all:'كل المراحل',qn:'الربع',hn:'النصف',
ph:'اكتب مهمة جديدة واضغط Enter',add:'إضافة مهمة',prio:'أولوية',p_hi:'عالية',p_mid:'متوسطة',p_lo:'منخفضة',search:'ابحث في المهام',
fAll:'الكل',fOpen:'المتبقية',fDone:'المكتملة',clear:'مسح المكتملة',left:'المتبقي',empty:'القائمة فاضية',emptyS:'اكتب أول مهمة في الأعلى وابدأ.',
nores:'لا توجد نتائج',noresS:'جرّب بحثًا أو فلترًا آخر.',late:'متأخرة: ',due:'الموعد: ',carried:'مرحّلة من فترة سابقة',
exp:'تصدير نسخة احتياطية',imp:'استيراد نسخة احتياطية',theme:'تبديل الوضع الفاتح والداكن',bad:'الملف غير صالح. اختر ملف نسخة احتياطية تم تصديره من هذا التطبيق.',
done:'تحديد كمكتملة',edit:'تعديل',del:'حذف',drag:'اسحب لإعادة الترتيب',other:'EN'},
en:{app:'Mahami',tag:'Plan your day and your year',daily:'Daily',weekly:'Weekly',monthly:'Monthly',quarterly:'Quarterly (3 months)',half:'Half-yearly (6 months)',yearly:'Yearly',
more:'Other periods',today:'Today’s progress',year:'This year’s progress',elapsed:'Time',tasks:'Tasks',all:'All periods',qn:'Quarter',hn:'Half',
ph:'Write a new task and press Enter',add:'Add task',prio:'Priority:',p_hi:'High',p_mid:'Medium',p_lo:'Low',search:'Search tasks',
fAll:'All',fOpen:'Open',fDone:'Done',clear:'Clear completed',left:'Remaining',empty:'Nothing here yet',emptyS:'Write your first task above to get started.',
nores:'No results',noresS:'Try a different search or filter.',late:'Overdue: ',due:'Due: ',carried:'Carried over',
exp:'Export backup',imp:'Import backup',theme:'Toggle light and dark mode',bad:'Invalid file. Choose a backup exported from this app.',
done:'Mark as done',edit:'Edit',del:'Delete',drag:'Drag to reorder',other:'ع'}};
let L='ar',S={tasks:{},profile:{name:''}},tab='daily',filter='all',query='',editing=null,dragId=null,lastDay='';
try{const l=localStorage.getItem(LKEY);if(l==='en'||l==='ar')L=l}catch(e){}
const t=k=>D[L][k],LOC=()=>L==='ar'?'ar-EG':'en-US',$=id=>document.getElementById(id);
const nf=n=>n.toLocaleString(LOC(),{useGrouping:false}),pct=x=>nf(Math.round(x))+(L==='ar'?'٪':'%');
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());

/* period math: week starts Saturday */
function range(k,base){const n=base||new Date(),y=n.getFullYear(),m=n.getMonth(),d=n.getDate();let s,e;
  if(k==='daily'){s=new Date(y,m,d);e=new Date(y,m,d+1)}
  else if(k==='weekly'){const o=(n.getDay()+1)%7;s=new Date(y,m,d-o);e=new Date(y,m,d-o+7)}
  else if(k==='monthly'){s=new Date(y,m,1);e=new Date(y,m+1,1)}
  else if(k==='quarterly'){const q=Math.floor(m/3)*3;s=new Date(y,q,1);e=new Date(y,q+3,1)}
  else if(k==='half'){const h=Math.floor(m/6)*6;s=new Date(y,h,1);e=new Date(y,h+6,1)}
  else{s=new Date(y,0,1);e=new Date(y+1,0,1)}
  return{s,e,key:ymd(s),pc:Math.min(100,(n-s)/(e-s)*100)}}
function label(k,base){const r=range(k,base),o=x=>r.s.toLocaleDateString(LOC(),x),y=r.s.getFullYear(),m=r.s.getMonth();
  if(k==='daily')return o({weekday:'long',day:'numeric',month:'long'});
  if(k==='weekly')return o({day:'numeric',month:'short'})+' – '+new Date(r.e-864e5).toLocaleDateString(LOC(),{day:'numeric',month:'short'});
  if(k==='monthly')return o({month:'long',year:'numeric'});
  if(k==='quarterly')return t('qn')+' '+nf(Math.floor(m/3)+1)+' – '+nf(y);
  if(k==='half')return t('hn')+' '+nf(Math.floor(m/6)+1)+' – '+nf(y);
  return nf(y)}
const cur=k=>S.tasks[k].filter(x=>x.key===range(k).key);

/* storage */
const norm=(x,k)=>({id:x.id||uid(),text:String(x.text||''),done:!!x.done,doneAt:x.doneAt||0,pri:PRI.includes(x.pri)?x.pri:'mid',due:x.due||'',key:x.key||range(k).key,carried:!!x.carried});
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('mahami-v1')||'null')}catch(e){}
  K.forEach(k=>{const a=d&&d.tasks&&Array.isArray(d.tasks[k])?d.tasks[k]:[];S.tasks[k]=a.map(x=>norm(x,k))});S.profile=Object.assign({name:''},d&&d.profile)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
/* unfinished tasks from a past period move to the current one automatically */
function rollover(){K.forEach(k=>{const c=range(k).key;S.tasks[k].forEach(x=>{if(x.key!==c&&!x.done){x.key=c;x.carried=true}})});save()}

/* theme + language */
try{const th=localStorage.getItem(TKEY);if(th)document.documentElement.dataset.theme=th}catch(e){}
$('theme').onclick=()=>{const c=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
  const n=c==='dark'?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem(TKEY,n)}catch(e){}};
$('lang').onclick=()=>{L=L==='ar'?'en':'ar';try{localStorage.setItem(LKEY,L)}catch(e){}applyLang()};
function applyLang(){
  const h=document.documentElement;h.lang=L;h.dir=L==='ar'?'rtl':'ltr';document.title=t('app');
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=t(e.dataset.ph));
  document.querySelectorAll('[data-t]').forEach(e=>{e.title=t(e.dataset.t);e.setAttribute('aria-label',t(e.dataset.t))});
  $('lang').textContent=t('other');
  const v=$('newPri').value||'mid';$('newPri').innerHTML=PRI.map(p=>`<option value="${p}">${t('prio')} ${t('p_'+p)}</option>`).join('');$('newPri').value=v;
  tick();render()}

/* render */
function render(){renderTabs();renderDash();renderList();window.dispatchEvent(new Event('mahami:render'))}
function renderTabs(){const lf=k=>cur(k).filter(x=>!x.done).length;
  $('dBtn').innerHTML=`${t('daily')}<em>${nf(lf('daily'))}</em>`;$('dBtn').setAttribute('aria-selected',tab==='daily');
  $('more').innerHTML=`<option value="">${t('more')}</option>`+K.slice(1).map(k=>`<option value="${k}"${tab===k?' selected':''}>${t(k)} (${nf(lf(k))})</option>`).join('');
  $('more').classList.toggle('on',tab!=='daily')}
function ring(p,lab,cls,sz){const r=44,c=2*Math.PI*r;return `<div class="ring ${sz||''}"><svg viewBox="0 0 100 100"><circle class="rt0" cx="50" cy="50" r="${r}"/><circle class="rv ${cls||''}" cx="50" cy="50" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p/100)}"/></svg><b>${pct(p)}</b></div>`}
function stat(k){const r=range(k),c=cur(k),d=c.filter(x=>x.done).length;return{r,c,d,tp:c.length?d/c.length*100:0}}
function renderDash(){
  const card=(k,ti)=>{const o=stat(k);return `<div class="card"><h3>${ti}</h3><div class="rings"><div class="rg">${ring(o.r.pc)}<small>${t('elapsed')}</small></div><div class="rg">${ring(o.tp,'','alt')}<small>${t('tasks')}: ${nf(o.d)} / ${nf(o.c.length)}</small></div></div></div>`};
  $('hero').innerHTML=card('daily',t('today'))+card('yearly',t('year'));
  $('rows').innerHTML=K.map(k=>{const o=stat(k);return `<button class="rw" data-k="${k}" aria-current="${k===tab}"><span>${t(k)}</span><span class="rbar"><i style="width:${o.tp}%"></i></span><span class="rc">${nf(o.d)}/${nf(o.c.length)}</span><span class="rt">${pct(o.r.pc)}</span></button>`}).join('')}
function renderList(){
  const arr=cur(tab),done=arr.filter(x=>x.done).length,pc=arr.length?done/arr.length*100:0;
  $('ptitle').textContent=t(tab);$('psub').textContent=label(tab);$('pring').innerHTML=ring(pc,'','','sm');$('pbar').style.width=pc+'%';
  $('left').textContent=`${t('left')}: ${nf(arr.length-done)}`;$('clear').disabled=!done;
  const q=query.trim().toLowerCase(),today=ymd(new Date());
  const rows=arr.filter(x=>(filter==='all'||(filter==='done')===x.done)&&(!q||x.text.toLowerCase().includes(q)));
  $('list').innerHTML=rows.length?rows.map(x=>{
    const late=x.due&&!x.done&&x.due<today;
    const body=editing===x.id?`<input class="field edit" id="editF" value="${esc(x.text)}" maxlength="200">`
      :`<div class="txt">${esc(x.text)}</div><div class="meta"><span>${t('prio')} ${t('p_'+x.pri)}</span>${x.due?`<span class="${late?'late':''}">${late?t('late'):t('due')}${new Date(x.due+'T00:00').toLocaleDateString(LOC(),{day:'numeric',month:'long'})}</span>`:''}${x.carried&&!x.done?`<span class="carry">${t('carried')}</span>`:''}</div>`;
    return `<li class="${x.pri}${x.done?' done':''}" draggable="${!editing}" data-id="${x.id}">
      <span class="grip" title="${t('drag')}"><svg viewBox="0 0 24 24"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg></span>
      <button class="chk" data-a="toggle" aria-label="${t('done')}"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></button>
      <div class="body">${body}</div>
      <div class="acts"><button data-a="edit" aria-label="${t('edit')}"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg></button>
      <button data-a="del" aria-label="${t('del')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div></li>`}).join('')
    :`<div class="empty"><b>${arr.length?t('nores'):t('empty')}</b>${arr.length?t('noresS'):t('emptyS')}</div>`;
  if(editing){const f=$('editF');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}}}

/* clock + auto date */
function tick(){const n=new Date();
  $('time').textContent=n.toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  $('date').textContent=n.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const dk=ymd(n);if(dk!==lastDay){const first=!lastDay;lastDay=dk;if(!first){rollover();render()}}
  else if(n.getSeconds()%30===0)renderDash()}

/* actions */
function add(){const v=$('newText').value.trim();if(!v){$('newText').focus();return}
  S.tasks[tab].unshift({id:uid(),text:v,done:false,pri:$('newPri').value,due:$('newDue').value||'',key:range(tab).key,carried:false});
  $('newText').value='';$('newDue').value='';save();render();$('newText').focus()}
$('addBtn').onclick=add;$('newText').onkeydown=e=>{if(e.key==='Enter')add()};
$('q').oninput=e=>{query=e.target.value;renderList()};
$('seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;filter=b.dataset.f;[...$('seg').children].forEach(x=>x.setAttribute('aria-pressed',x===b));renderList()};
$('dBtn').onclick=()=>{tab='daily';editing=null;render()};
$('more').onchange=e=>{if(e.target.value){tab=e.target.value;editing=null}render()};
$('rows').onclick=e=>{const b=e.target.closest('.rw');if(!b)return;tab=b.dataset.k;editing=null;render();$('panel').scrollIntoView({behavior:'smooth',block:'start'})};
$('clear').onclick=()=>{const c=range(tab).key;S.tasks[tab]=S.tasks[tab].filter(x=>!(x.key===c&&x.done));save();render()};
function commitEdit(){if(!editing)return;const f=$('editF'),x=S.tasks[tab].find(y=>y.id===editing);
  if(f&&x&&f.value.trim())x.text=f.value.trim();editing=null;save();render()}
$('list').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;
  const id=b.closest('li').dataset.id,x=S.tasks[tab].find(y=>y.id===id),a=b.dataset.a;
  if(a==='toggle'){x.done=!x.done;x.doneAt=x.done?Date.now():0}
  else if(a==='del')S.tasks[tab]=S.tasks[tab].filter(y=>y.id!==id);
  else if(a==='edit'){if(editing===id){commitEdit();return}editing=id}
  save();render()};
$('list').onkeydown=e=>{if(e.target.id!=='editF')return;if(e.key==='Enter')commitEdit();if(e.key==='Escape'){editing=null;renderList()}};
$('list').addEventListener('focusout',e=>{if(e.target.id==='editF'&&!(e.relatedTarget&&e.relatedTarget.closest('.acts')))setTimeout(commitEdit,0)});

/* drag and drop */
$('list').addEventListener('dragstart',e=>{const li=e.target.closest('li');if(!li)return;dragId=li.dataset.id;li.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragId)});
$('list').addEventListener('dragover',e=>{e.preventDefault();const li=e.target.closest('li');[...$('list').children].forEach(x=>x.classList.remove('over'));if(li&&li.dataset.id!==dragId)li.classList.add('over')});
$('list').addEventListener('drop',e=>{e.preventDefault();const li=e.target.closest('li');if(!li||!dragId||li.dataset.id===dragId)return;
  const a=S.tasks[tab],f=a.findIndex(x=>x.id===dragId),to=a.findIndex(x=>x.id===li.dataset.id);
  const [m]=a.splice(f,1);a.splice(to,0,m);dragId=null;save();renderList()});
$('list').addEventListener('dragend',()=>{dragId=null;renderList()});

/* backup */
$('exp').onclick=()=>{const b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download='mahami-backup.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('imp').onclick=()=>$('file').click();
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!d.tasks)throw 0;
    K.forEach(k=>{S.tasks[k]=Array.isArray(d.tasks[k])?d.tasks[k].map(x=>norm(x,k)):[]});S.profile=Object.assign({name:''},d.profile);rollover();render()}catch(err){alert(t('bad'))}};
  r.readAsText(f);e.target.value=''};

/* start: always open on today's daily tasks */
load();tick();rollover();applyLang();setInterval(tick,1000);
