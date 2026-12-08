/* Runs right after the page body is parsed, before the heavier scripts download:
   swaps the text to English (when chosen) and reveals the page. main.js keeps handling later switches. */
(function(){
  var d=document.documentElement;
  if(d.lang==='en'){
    document.querySelectorAll('[data-en]').forEach(function(el){
      if(el.dataset.ar===undefined)el.dataset.ar=el.innerHTML;
      el.innerHTML=el.dataset.en;
    });
    document.querySelectorAll('[data-en-ph]').forEach(function(el){
      if(el.dataset.arPh===undefined)el.dataset.arPh=el.placeholder;
      el.placeholder=el.dataset.enPh;
    });
    document.querySelectorAll('[data-wa-en]').forEach(function(el){el.href=el.dataset.waEn});
    document.querySelectorAll('.lang').forEach(function(b){b.textContent='ع'});
  }
  d.classList.remove('lang-pending');
})();
