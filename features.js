/* PELS 2027 · invitation envelope, background song, gifts page */
(function(){
  const SONG_SRC='assets/song.m4a';            // <- drop your song here
  const S=sessionStorage;
  const $=(s,r=document)=>r.querySelector(s);

  /* ---------- Song ---------- */
  const audio=new Audio();audio.src=SONG_SRC;audio.loop=true;audio.preload='auto';
  let broken=false;
  const btn=document.createElement('button');
  btn.className='song-toggle';btn.type='button';btn.setAttribute('aria-label','Play our song');
  btn.innerHTML='<svg class="ic-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><svg class="ic-pause" viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg><span class="eq"><i></i><i></i><i></i></span><span class="lbl">Play our song</span>';
  document.body.appendChild(btn);
  const lbl=$('.lbl',btn);
  function sync(){const p=!audio.paused;btn.classList.toggle('is-playing',p);lbl.textContent=p?'Pause song':'Play our song';btn.setAttribute('aria-label',lbl.textContent);}
  function play(){if(broken)return Promise.resolve();return audio.play().then(()=>{S.setItem('pels-song','on');sync()}).catch(sync)}
  function pause(){audio.pause();S.setItem('pels-song','off');sync()}
  btn.addEventListener('click',()=>audio.paused?play():pause());
  audio.addEventListener('error',()=>{broken=true;btn.disabled=true;lbl.textContent='Song coming soon'});
  audio.addEventListener('play',sync);audio.addEventListener('pause',sync);
  const t=parseFloat(S.getItem('pels-song-time'));
  if(t)audio.addEventListener('loadedmetadata',()=>{try{audio.currentTime=t%audio.duration}catch(e){}},{once:true});
  addEventListener('pagehide',()=>S.setItem('pels-song-time',audio.currentTime||0));
  /* Start the song as soon as the visitor arrives. Browsers only allow sound after a
     first touch/click/key press, so if the immediate attempt is blocked we start on the first one. */
  if(S.getItem('pels-song')!=='off'){
    audio.play().then(()=>{S.setItem('pels-song','on');sync()}).catch(()=>{
      const evs=['pointerdown','touchstart','keydown','click'];
      const kick=(ev)=>{if(ev&&ev.target&&ev.target.closest&&ev.target.closest('.song-toggle'))return;evs.forEach(e=>removeEventListener(e,kick,true));if(audio.paused&&S.getItem('pels-song')!=='off')play()};
      evs.forEach(e=>addEventListener(e,kick,true));
    });
  }

  /* ---------- Invitation envelope (home page only) ---------- */
  const invite=$('#invite');
  if(invite){
    if(S.getItem('pels-opened')||location.hash){invite.remove()}
    else{
      document.body.classList.add('invite-lock');
      // floating hearts and stars
      const box=$('.invite-particles',invite);
      [[5,15,'✦'],[14,9,'♥'],[25,12,'♥'],[39,8,'✦'],[52,14,'♥'],[65,10,'♥'],[76,16,'✦'],[87,9,'♥'],[95,13,'♥']].forEach(([l,f,g],i)=>{
        const e=document.createElement('span');e.textContent=g;
        e.style.cssText=`left:${l}%;font-size:${f}px;--dx:${(i%2?-1:1)*(6+i*2)}px;--rot:${(i%2?-1:1)*(10+i*3)}deg;animation-duration:${14+i*2.3}s;animation-delay:${-i*3.1}s`;
        box.appendChild(e);
      });
      const seal=$('#seal',invite);
      const finish=()=>{S.setItem('pels-opened','1');invite.classList.add('is-gone');document.body.classList.remove('invite-lock');setTimeout(()=>invite.remove(),1000)};
      const open=()=>{
        if(invite.classList.contains('is-open'))return;
        invite.classList.add('is-open');play();
        setTimeout(finish,2600);
      };
      seal.addEventListener('click',(e)=>{e.stopPropagation();open()});
      $('#envelope',invite).addEventListener('click',open);        // click anywhere on the envelope
      addEventListener('keydown',(e)=>{                               // Enter / Space / arrow also opens
        if(!document.body.contains(invite)||invite.classList.contains('is-open'))return;
        if(['Enter',' ','ArrowDown'].includes(e.key)&&!(e.target.closest&&e.target.closest('.skip,.song-toggle'))){e.preventDefault();open()}
      });
      $('#seal-hint',invite).addEventListener('click',open);
      invite.focus({preventScroll:true});
    }
  }

  /* ---------- Mobile menu (both pages) ---------- */
  const menuBtn=$('.menu-toggle'),nav=$('.main-nav');
  if(menuBtn&&nav){
    const set=(open)=>{nav.classList.toggle('open',open);document.body.classList.toggle('menu-open',open);menuBtn.setAttribute('aria-expanded',String(open));menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu')};
    menuBtn.addEventListener('click',()=>set(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);menuBtn.focus()}});
    matchMedia('(min-width:1025px)').addEventListener('change',e=>{if(e.matches)set(false)});
  }

  /* ---------- Gifts page ---------- */
  document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
    const o=btn.innerHTML;
    try{await navigator.clipboard.writeText(btn.dataset.copy)}catch(e){const r=document.createRange();r.selectNodeContents(btn.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}
    btn.textContent='Copied ✓';setTimeout(()=>btn.innerHTML=o,1800);
  }));
  const copyBtn=$('#copy-acct');
  if(copyBtn)copyBtn.addEventListener('click',async()=>{
    const n=copyBtn.dataset.number,o=copyBtn.innerHTML;
    try{await navigator.clipboard.writeText(n)}catch(e){const r=document.createRange();r.selectNodeContents($('#acct-no'));getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}
    copyBtn.textContent='Copied ✓';setTimeout(()=>copyBtn.innerHTML=o,1800);
  });
})();

/* Gallery lightbox */
(()=>{const grid=document.getElementById('gallery-grid'),lb=document.getElementById('lightbox');if(!grid||!lb)return;
  const imgs=[...grid.querySelectorAll('img')],big=lb.querySelector('img');let i=0;
  const show=n=>{i=(n+imgs.length)%imgs.length;big.src=imgs[i].src;big.alt=imgs[i].alt};
  const open=n=>{show(n);lb.hidden=false;document.body.classList.add('lb-open');lb.querySelector('.lb-close').focus()};
  const close=()=>{lb.hidden=true;document.body.classList.remove('lb-open');imgs[i].parentElement.focus()};
  imgs.forEach((im,n)=>im.parentElement.addEventListener('click',()=>open(n)));
  lb.querySelector('.lb-close').addEventListener('click',close);
  lb.querySelector('.lb-prev').addEventListener('click',()=>show(i-1));
  lb.querySelector('.lb-next').addEventListener('click',()=>show(i+1));
  lb.addEventListener('click',e=>{if(e.target===lb)close()});
  addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
  let sx=0;lb.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
  lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(i+(d<0?1:-1))});
})();
