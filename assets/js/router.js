/* Page transition v2 — in-place navigation.
   The browser never unloads the page, so no blank frame can appear between two pages (the "flicker").
   Only the site's own blocks are swapped (header, main, footer); anything else on the page is left alone.
   Any problem -> falls back to a normal page load. */
(function(){
  if(!window.fetch||!window.DOMParser||!history.pushState||location.protocol==='file:')return;
  var d=document.documentElement;
  var oW=window.addEventListener.bind(window),oD=document.addEventListener.bind(document);
  var reg=[];
  /* listeners added by page code (not by the animation libraries) are removed before the next page runs */
  function fromLib(){try{return /vendor\//.test(new Error().stack||'')}catch(e){return false}}
  window.addEventListener=function(t,f,o){if(!fromLib())reg.push([window,t,f,o]);return oW(t,f,o)};
  document.addEventListener=function(t,f,o){if(!fromLib())reg.push([document,t,f,o]);return oD(t,f,o)};

  var INTERNAL=/^[\w-]+\.html(\?lang=(en|ar))?(#[\w-]+)?$/;
  var BLOCKS=['header.nav','#main','footer.foot','a.wa'];
  var busy=false,bar=null;
  function file(u){return (u.split(/[?#]/)[0].split('/').pop())||'index.html'}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function run(src){return new Promise(function(res){var s=document.createElement('script');s.src=src;s.onload=s.onerror=function(){res()};document.body.appendChild(s)})}
  function progress(on){
    if(!bar){bar=document.createElement('div');bar.className='route-bar';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar)}
    if(on){bar.className='route-bar';void bar.offsetWidth;bar.className='route-bar run'}
    else bar.className='route-bar done';
  }
  function hard(url){location.href=url}

  function go(url,push,y){
    if(busy)return; busy=true;
    var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try{if(push)history.replaceState({agr:1,y:Math.round(scrollY)},'',location.href)}catch(e){}
    progress(true);
    if(!reduce)d.classList.add('route-out');
    var req=fetch(url,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()});
    Promise.all([req,wait(reduce?0:300)]).then(function(v){
      var doc=new DOMParser().parseFromString(v[0],'text/html');
      var fresh=BLOCKS.map(function(sel){return doc.querySelector(sel)});
      if(fresh.some(function(n,i){return !n&&BLOCKS[i]!=='a.wa'}))throw new Error('page structure');
      var scripts=[].slice.call(doc.querySelectorAll('script[src]')).map(function(s){return s.getAttribute('src')})
        .filter(function(s){return /assets\/js\/(lang|main|motion)\.js/.test(s)});
      if(scripts.length<3)throw new Error('scripts');
      /* tear down the old page */
      try{if(window.ScrollTrigger)ScrollTrigger.getAll().forEach(function(t){t.kill()});if(window.gsap)gsap.globalTimeline.clear()}catch(e){}
      reg.forEach(function(x){try{x[0].removeEventListener(x[1],x[2],x[3])}catch(e){}}); reg=[];
      /* swap the site's blocks */
      BLOCKS.forEach(function(sel,i){
        var old=document.querySelector(sel),nw=fresh[i];
        if(old&&nw)old.replaceWith(document.importNode(nw,true));
      });
      var nt=doc.querySelector('title'),t=document.querySelector('title');
      if(nt&&t){t.textContent=nt.textContent;t.removeAttribute('data-ar');var en=nt.getAttribute('data-en');if(en)t.setAttribute('data-en',en);else t.removeAttribute('data-en')}
      if(d.lang==='en'&&t&&t.getAttribute('data-en')){t.setAttribute('data-ar',t.textContent);t.textContent=t.getAttribute('data-en')}
      d.classList.add('no-loader'); d.classList.remove('hero-in','nav-enter');
      if(d.lang==='en')d.classList.add('lang-pending');
      d.classList.remove('route-out'); if(!reduce)d.classList.add('route-in');
      if(push)history.pushState({agr:1},'',url);
      window.scrollTo(0,0);
      /* run the page scripts again, in order */
      return scripts.reduce(function(p,src){return p.then(function(){return run(src)})},Promise.resolve());
    }).then(function(){
      busy=false; progress(false);
      /* measure the new page while it is still invisible, so nothing re-positions after it fades in */
      try{ScrollTrigger.refresh()}catch(e){}
      if(typeof y==='number')window.scrollTo(0,y);
      else{var hs=url.split('#')[1],he=hs&&document.getElementById(hs);if(he)setTimeout(function(){he.scrollIntoView({behavior:'smooth'})},450)}
      var pend=[].slice.call(document.querySelectorAll('#main img')).filter(function(im){return !im.complete}),rt=0;
      pend.forEach(function(im){im.addEventListener('load',function(){clearTimeout(rt);rt=setTimeout(function(){try{ScrollTrigger.refresh()}catch(e){}},150)},{once:true})});
      requestAnimationFrame(function(){requestAnimationFrame(function(){
        d.classList.add('route-in-go'); d.classList.remove('route-in');
        setTimeout(function(){d.classList.remove('route-in-go')},650);
      })});
    }).catch(function(){hard(url)});
  }

  oD('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||a.target)return;
    var h=a.getAttribute('href');
    if(!INTERNAL.test(h))return;
    e.preventDefault();
    if(file(h)===file(location.pathname)){
      var hash=h.split('#')[1],el=hash&&document.getElementById(hash);
      if(el)el.scrollIntoView({behavior:'smooth'});else window.scrollTo({top:0,behavior:'smooth'});
      return;
    }
    go(h,true);
  });

  oW('popstate',function(e){
    if(!e.state||!e.state.agr)return;
    go(file(location.pathname)+location.search+location.hash,false,typeof e.state.y==='number'?e.state.y:0);
  });
  try{history.replaceState({agr:1,y:0},'',location.href)}catch(e){}
})();
