/* Runs in <head> before anything is painted: apply the saved language and skip the loader on repeat visits.
   External on purpose: preview hosts may block inline scripts. */
(function(){
  var d=document.documentElement,en=false,seen=false;
  var q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}
  if(q==='en'||q==='ar')en=q==='en';
  else{try{en=localStorage.getItem('ag-lang')==='en'}catch(e){}}
  try{seen=!!sessionStorage.getItem('ag-loaded')}catch(e){}
  d.lang=en?'en':'ar'; d.dir=en?'ltr':'rtl';
  if(seen)d.classList.add('no-loader');
  /* arriving from another page of the site: keep the transition curtain closed from the very first paint */
  var fromNav=false;
  try{fromNav=sessionStorage.getItem('ag-nav')==='1'}catch(e){}
  if(!fromNav){try{var ne=performance.getEntriesByType('navigation')[0],r=document.referrer?new URL(document.referrer):null;
    fromNav=!!(ne&&ne.type==='navigate'&&r&&r.host===location.host&&r.pathname!==location.pathname)}catch(e){}}
  /* (old curtain transition removed) */
  if(en){
    d.classList.add('lang-pending');
    var t=document.querySelector('title');
    if(t&&t.getAttribute('data-en')){if(!t.hasAttribute('data-ar'))t.setAttribute('data-ar',t.textContent);t.textContent=t.getAttribute('data-en')}
    setTimeout(function(){d.classList.remove('lang-pending')},8000); /* safety net only */
  }
})();
