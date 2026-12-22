/* Her Side / His Side tabs: mouse, keyboard (arrows/Home/End) and #her / #his links */
(()=>{
  const tabs=[...document.querySelectorAll('.tabs [role=tab]')];
  if(!tabs.length)return;
  const panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
  const keys=['her','his'];
  function select(i,{focus=false,hash=true,scroll=false}={}){
    tabs.forEach((t,n)=>{const on=n===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;panels[n].hidden=!on});
    if(focus)tabs[i].focus();
    if(hash&&history.replaceState)history.replaceState(null,'','#'+keys[i]);
    if(scroll)document.getElementById('read').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  }
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>select(i));
    t.addEventListener('keydown',e=>{
      let n=null;
      if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%tabs.length;
      else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i-1+tabs.length)%tabs.length;
      else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;
      if(n!==null){e.preventDefault();select(n,{focus:true})}
    });
  });
  const fromHash=(scroll)=>{const i=keys.indexOf(location.hash.slice(1));if(i>-1)select(i,{hash:false,scroll})};
  addEventListener('hashchange',()=>fromHash(true));
  select(0,{hash:false});fromHash(location.hash==='#his'||location.hash==='#her');
})();
