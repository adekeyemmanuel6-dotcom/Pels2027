/* PELS 2027 · wedding needs, sponsorship dialog, toast */
const defaultWeddingNeeds = [
  {slug:'hall-venue',name:'Hall / Venue',cost:800000,image:'venue',description:'A welcoming space for family and friends to gather and celebrate.'},
  {slug:'dj-sound',name:'DJ & Sound',cost:400000,image:'dj',description:'Music and sound for the celebration.'},
  {slug:'live-band',name:'Live Band',cost:400000,image:'music',description:'Live music for the special moments.'},
  {slug:'small-chops',name:'Small Chops',cost:150000,image:'food',description:'Thoughtful bites for guests to enjoy.'},
  {slug:'bouncers',name:'Bouncers',cost:150000,image:'security',description:'A welcoming, secure environment for guests.'},
  {slug:'ushers',name:'Ushers',cost:150000,image:'ushers',description:'Friendly guidance and care for guests.'},
  {slug:'photography-cinematography',name:'Photography & Cinematography',cost:900000,image:'photography',description:'Preserving the joy and moments we will treasure.'},
  {slug:'decoration',name:'Decoration',cost:700000,image:'decor',description:'Beautiful details to make the celebration feel like our own.'},
  {slug:'cake',name:'Cake',cost:250000,image:'cake',description:'A joyful centrepiece to share.'},
  {slug:'mc',name:'MC / Master of Ceremonies',cost:150000,image:'mc',description:'A warm guiding presence through the celebration.'},
  {slug:'drinks',name:'Drinks',cost:300000,image:'drinks',description:'Refreshments for our guests.'},
  {slug:'wine',name:'Wine',cost:100000,image:'wine',description:'A celebratory toast.'},
  {slug:'dance-floor-effects',name:'Dance Floor Effects',cost:100000,image:'dance',description:'A little extra sparkle for the dance floor.'},
  {slug:'souvenirs',name:'Souvenirs',cost:550000,image:'souvenirs',description:'Keepsakes for guests to remember the day.'}
];
/* Free stock photos (Unsplash License) saved in assets/needs/ */
const needImage=(key)=>`assets/needs/${key}.jpg`;
let weddingNeeds=[...defaultWeddingNeeds];
const nf=new Intl.NumberFormat('en-NG',{maximumFractionDigits:0});
const money=(v)=>`₦${nf.format(v)}`;
let activeNeed=null,confirmedByItem=new Map();
const $=(s)=>document.querySelector(s);
const escapeHtml=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function renderNeeds(contributions=[]){
  const byItem=new Map();let received=0;
  for(const g of contributions){
    const a=Math.max(0,Number(g.amountNGN)||0);received+=a;
    if(g.itemSlug&&g.itemSlug!=='general')byItem.set(g.itemSlug,(byItem.get(g.itemSlug)||0)+a);
  }
  confirmedByItem=byItem;
  const total=weddingNeeds.reduce((s,n)=>s+n.cost,0);
  const full=weddingNeeds.filter(n=>(byItem.get(n.slug)||0)>=n.cost).length;
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};
  set('#budget-total',money(total));set('#total-received',money(received));
  set('#budget-remaining',money(Math.max(0,total-received)));set('#fully-sponsored',`${full} of ${weddingNeeds.length}`);
  $('#needs-grid').innerHTML=weddingNeeds.map((n,i)=>{
    const funded=byItem.get(n.slug)||0,remaining=Math.max(0,n.cost-funded),pct=Math.min(100,Math.round(funded/n.cost*100));
    const done=pct>=100;
    const status=done?'Fully sponsored':funded>0?'Partially sponsored':'Available';
    const label=funded>0?`${money(funded)} sponsored · ${money(remaining)} remaining`:'Be the first to support this item';
    return `<article class="need-card"><div class="need-image-wrap"><img class="need-image" src="${n.imageUrl?n.imageUrl+'?w=1000&h=800&fit=crop&auto=format':needImage(n.image||'decor')}" alt="${escapeHtml(n.name)}" width="500" height="400" loading="lazy" decoding="async"><span class="status ${funded>0?'partial':'available'}">${status}</span></div><div class="need-card-copy"><h3>${escapeHtml(n.name)}</h3><p>${escapeHtml(n.description)}</p><div class="need-cost"><span>Estimated cost</span><strong>${money(n.cost)}</strong></div><div class="progress-info"><span>${label}</span><span>${pct}%</span></div><div class="progress-track" role="progressbar" aria-label="${escapeHtml(n.name)} sponsorship progress" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div><button class="need-button" type="button" data-need="${i}" ${done?'disabled':''}>${done?'Fully Sponsored':'Sponsor This Item'} <span aria-hidden="true">↗</span></button></div></article>`;
  }).join('');
  document.querySelectorAll('[data-need]').forEach(b=>b.addEventListener('click',()=>openContribution(weddingNeeds[Number(b.dataset.need)])));
}
renderNeeds();

/* Live data from Sanity (sanity-live.js calls this) */
window.pelsRenderSanityData=(data)=>{
  const items=data?.budget?.items;
  if(Array.isArray(items)&&items.length){
    const defaults=new Map(defaultWeddingNeeds.map(n=>[n.slug,n]));
    weddingNeeds=items.map(it=>{const f=defaults.get(it.slug)||{};return {name:it.name||it.slug,cost:Number(it.amountNGN)||0,slug:it.slug,description:it.description||f.description||'',image:f.image||'decor',imageUrl:it.imageUrl||''}}).filter(n=>n.cost>0&&n.slug);
  }
  renderNeeds(Array.isArray(data?.contributions)?data.contributions:[]);
};

/* Sponsorship dialog */
const dialog=$('#contribution-dialog');
function showToast(text){const t=$('.toast');t.textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2800)}
function showTransferDetails(amount){
  $('#dialog-amount').textContent=`${activeNeed?activeNeed.name:'General wedding contribution'} · ${money(amount)} NGN`;
  $('#amount-step').hidden=true;$('#transfer-step').hidden=false;
}
function openContribution(need=null){
  activeNeed=need;
  $('#dialog-title').textContent=need?'Sponsor a wedding need':'Contribute any amount';
  $('#dialog-message').textContent=need?`Choose a full or partial amount for ${need.name}. Transfer the selected amount to the OPay account shown next.`:'Choose any amount, then transfer it to the OPay account shown next.';
  const remaining=need?Math.max(0,need.cost-(confirmedByItem.get(need.slug)||0)):0;
  const input=$('#item-amount');
  input.value=remaining||'';input.max=need?remaining:'';
  input.setAttribute('aria-label',need?`Amount to sponsor ${need.name}`:'Contribution amount in naira');
  $('#amount-hint').textContent=need?`Item estimate: ${money(need.cost)}. Remaining to sponsor: ${money(remaining)}.`:'Any amount is appreciated.';
  $('#amount-step').hidden=false;$('#transfer-step').hidden=true;
  if(typeof dialog.showModal==='function')dialog.showModal();else showToast('Please transfer to OPay 8079747711 (Peace Adeola Akinyemi).');
}
document.querySelectorAll('.dialog-close,.dialog-ok').forEach(b=>b.addEventListener('click',()=>dialog.close()));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
$('#show-transfer').addEventListener('click',()=>{
  const amount=Number($('#item-amount').value);
  if(!Number.isFinite(amount)||amount<1){showToast('Enter a contribution amount greater than zero.');return}
  const remaining=activeNeed?Math.max(0,activeNeed.cost-(confirmedByItem.get(activeNeed.slug)||0)):Infinity;
  if(amount>remaining){showToast(`Enter no more than the remaining ${money(remaining)}.`);return}
  showTransferDetails(amount);
});
$('#copy-account').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText('8079747711');$('#copy-account').textContent='Account number copied'}
  catch{showToast('Account number: 8079747711')}
});
$('#give-any').addEventListener('click',()=>openContribution(null));
