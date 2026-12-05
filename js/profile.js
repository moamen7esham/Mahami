/* profile.js — user name, greeting, reset. Data stays in this browser (localStorage). */
Object.assign(D.ar,{profile:'معلوماتي',pTitle:'معلوماتي',pName:'اسمك',pNamePh:'اكتب اسمك',pSave:'حفظ',pSince:'تستخدم مهامي من',
  pNote:'بياناتك بتتحفظ في متصفحك على الجهاز ده فقط. استخدم زر التصدير لعمل نسخة احتياطية.',pReset:'حذف كل البيانات',
  pConfirm:'هيتم حذف كل المهام والسجل ومعلوماتك نهائيًا. متأكد؟',gm:'صباح الخير',ga:'نهارك سعيد',ge:'مساء الخير',close:'إغلاق'});
Object.assign(D.en,{profile:'My profile',pTitle:'My profile',pName:'Your name',pNamePh:'Enter your name',pSave:'Save',pSince:'Using Mahami since',
  pNote:'Your data is stored in this browser on this device only. Use Export to make a backup.',pReset:'Delete all data',
  pConfirm:'All tasks, history and your profile will be permanently deleted. Continue?',gm:'Good morning',ga:'Good afternoon',ge:'Good evening',close:'Close'});
(function(){
  const dlg=$('profDlg');
  if(!S.profile.since){S.profile.since=Date.now();save()}
  function paint(){const n=S.profile.name,h=new Date().getHours();
    if(!n)return;const g=h<12?t('gm'):h<18?t('ga'):t('ge');
    $('tagline').textContent=L==='ar'?`${g} يا ${n}`:`${g}, ${n}`}
  function open(){$('pName').value=S.profile.name||'';
    $('pSince').textContent=t('pSince')+' '+new Date(S.profile.since).toLocaleDateString(LOC(),{day:'numeric',month:'long',year:'numeric'});
    dlg.showModal();$('pName').focus()}
  function saveName(){S.profile.name=$('pName').value.trim().slice(0,40);save();render();dlg.close()}
  $('prof').onclick=open;$('pClose').onclick=()=>dlg.close();$('pSave').onclick=saveName;
  $('pName').onkeydown=e=>{if(e.key==='Enter')saveName()};
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  $('pReset').onclick=()=>{if(!confirm(t('pConfirm')))return;
    K.forEach(k=>S.tasks[k]=[]);S.profile={name:'',since:Date.now()};save();dlg.close();render();applyLang()};
  window.addEventListener('mahami:render',paint);
  applyLang();
  try{if(!S.profile.name&&!localStorage.getItem('mahami-asked')){localStorage.setItem('mahami-asked','1');setTimeout(open,600)}}catch(e){}
})();
