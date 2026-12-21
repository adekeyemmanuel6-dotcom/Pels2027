/* PELS 2027 · invitation envelope, background song, gifts page */
(function(){
  const SONG_SRC='assets/song.mp3';            // <- drop your song here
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
  if(S.getItem('pels-song')==='on')play();   // resume after navigating between pages

  /* ---------- Invitation envelope (home page only) ---------- */
  const invite=$('#invite');
  if(invite){
    if(S.getItem('pels-opened')||location.hash){invite.remove()}
    else{
      document.body.classList.add('invite-lock');
      const finish=()=>{S.setItem('pels-opened','1');invite.classList.add('is-gone');document.body.classList.remove('invite-lock');setTimeout(()=>invite.remove(),1000)};
      $('.seal',invite).addEventListener('click',()=>{
        if(invite.classList.contains('is-open'))return;
        invite.classList.add('is-open');play();        // click = user gesture, so music may start
        setTimeout(finish,1700);
      });
      $('.skip-invite',invite).addEventListener('click',finish);
    }
  }

  /* ---------- Gifts page ---------- */
  const copyBtn=$('#copy-acct');
  if(copyBtn)copyBtn.addEventListener('click',async()=>{
    const n=copyBtn.dataset.number,o=copyBtn.innerHTML;
    try{await navigator.clipboard.writeText(n)}catch(e){const r=document.createRange();r.selectNodeContents($('#acct-no'));getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}
    copyBtn.textContent='Copied ✓';setTimeout(()=>copyBtn.innerHTML=o,1800);
  });
})();
