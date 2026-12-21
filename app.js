const defaultWeddingNeeds = [
  {slug:'hall-venue',name:'Hall / Venue',cost:700000,icon:'⌂',image:'venue',description:'A welcoming space for family and friends to gather and celebrate.'},
  {slug:'dj-sound',name:'DJ & Sound',cost:400000,icon:'♫',image:'dj',description:'Music and sound that bring warmth and energy to the celebration.'},
  {slug:'live-band',name:'Live Band',cost:400000,icon:'♪',image:'music',description:'Live music to make the special moments feel even more memorable.'},
  {slug:'small-chops',name:'Small Chops',cost:150000,icon:'❋',image:'food',description:'Thoughtful bites for guests to enjoy throughout the celebration.'},
  {slug:'bouncers',name:'Bouncers',cost:150000,icon:'◇',image:'security',description:'A welcoming, secure environment for everyone attending.'},
  {slug:'ushers',name:'Ushers',cost:150000,icon:'✧',image:'ushers',description:'Friendly guidance and care for guests on the day.'},
  {slug:'photography-cinematography',name:'Photography & Cinematography',cost:850000,icon:'◎',image:'photography',description:'Preserving the joy, emotions, and moments we will treasure forever.'},
  {slug:'decoration',name:'Decoration',cost:700000,icon:'❀',image:'decor',description:'Beautiful details to make the celebration feel like our own.'},
  {slug:'cake',name:'Cake',cost:200000,icon:'♧',image:'cake',description:'A joyful centrepiece to share with the people we love.'},
  {slug:'mc',name:'MC / Master of Ceremonies',cost:150000,icon:'✦',image:'mc',description:'A warm guiding presence through the celebration.'},
  {slug:'drinks',name:'Drinks',cost:300000,icon:'♢',image:'drinks',description:'Refreshments for our guests as we celebrate together.'},
  {slug:'wine',name:'Wine',cost:100000,icon:'⌑',image:'wine',description:'A celebratory toast to the beginning of our life together.'},
  {slug:'dance-floor-effects',name:'Dance Floor Effects',cost:100000,icon:'✴',image:'dance',description:'A little extra sparkle for the moments we share on the dance floor.'},
  {slug:'souvenirs',name:'Souvenirs',cost:550000,icon:'❦',image:'souvenirs',description:'A keepsake for guests to remember this day by.'}
];
const needImages={venue:'venue.jpg',dj:'dj.jpg',music:'music.jpg',food:'food.jpg',security:'security.jpg',ushers:'ushers.jpg',photography:'photography.jpg',decor:'decor.jpg',cake:'cake.jpg',mc:'mc.jpg',drinks:'drinks.jpg',wine:'wine.jpg',dance:'dance.jpg',souvenirs:'souvenirs.jpg'};
let weddingNeeds = [...defaultWeddingNeeds];
const nf=new Intl.NumberFormat('en-NG',{maximumFractionDigits:0});
const money=(value)=>`₦${nf.format(value)}`;
let activeNeed=null,activeAmount=0;
let confirmedByItem=new Map();
function escapeHtml(value=''){
  return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function renderNeeds(contributions=[]){
  const sponsoredByItem=new Map();
  let totalReceived=0;
  for(const gift of contributions){
    const amount=Math.max(0,Number(gift.amountNGN)||0);
    totalReceived+=amount;
    if(gift.itemSlug && gift.itemSlug!=='general')sponsoredByItem.set(gift.itemSlug,(sponsoredByItem.get(gift.itemSlug)||0)+amount);
  }
  confirmedByItem=sponsoredByItem;
  const totalBudget=weddingNeeds.reduce((sum,need)=>sum+need.cost,0);
  const fullySponsored=weddingNeeds.filter(need=>(sponsoredByItem.get(need.slug)||0)>=need.cost).length;
  document.querySelector('#budget-total').textContent=money(totalBudget);
  document.querySelector('#total-received').textContent=money(totalReceived);
  document.querySelector('#budget-remaining').textContent=money(Math.max(0,totalBudget-totalReceived));
  document.querySelector('#fully-sponsored').textContent=`${fullySponsored} fully sponsored`;
  document.querySelector('#budget-list').innerHTML=weddingNeeds.map(n=>`<div class="budget-row"><span>${escapeHtml(n.name)}</span><span>${money(n.cost)}</span></div>`).join('');
  document.querySelector('#needs-grid').innerHTML=weddingNeeds.map((n,i)=>{
    const funded=sponsoredByItem.get(n.slug)||0;
    const remaining=Math.max(0,n.cost-funded);
    const percentage=Math.min(100,Math.round(funded/n.cost*100));
    const status=percentage>=100?'Fully Sponsored — Thank You!':funded>0?'Partially Sponsored':'Available';
    const label=funded>0?`${money(funded)} sponsored · ${money(remaining)} remaining`:'Be the first to support this item';
    const image=needImages[n.image]||needImages.decor;
    return `<article class="need-card"><div class="need-image-wrap"><img class="need-image" src="assets/${image}" alt="${escapeHtml(n.name)} inspiration" loading="lazy"><span class="need-icon" aria-hidden="true">${escapeHtml(n.icon)}</span><span class="status ${funded>0?'partial':'available'}">${status}</span></div><div class="need-card-copy"><h3>${escapeHtml(n.name)}</h3><p>${escapeHtml(n.description)}</p><div class="need-cost"><span>Estimated cost</span><strong>${money(n.cost)}</strong></div><div class="progress-info"><span>${label}</span><span>${percentage}%</span></div><div class="progress-track" role="progressbar" aria-label="${escapeHtml(n.name)} sponsorship progress" aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percentage}%"></span></div><button class="need-button" data-need="${i}" ${percentage>=100?'disabled':''}>${percentage>=100?'Fully Sponsored':'Sponsor This Item'} <span>↗</span></button></div></article>`;
  }).join('');
  document.querySelectorAll('[data-need]').forEach(b=>b.addEventListener('click',()=>openContribution(weddingNeeds[Number(b.dataset.need)])));
}
renderNeeds();
window.pelsRenderSanityData=(data)=>{
  const current=data?.budget?.items;
  if(Array.isArray(current)&&current.length){
    const defaults=new Map(defaultWeddingNeeds.map(need=>[need.slug,need]));
    weddingNeeds=current.map(item=>{const fallback=defaults.get(item.slug)||{};return {name:item.name||item.slug,cost:Number(item.amountNGN)||0,slug:item.slug,description:item.description||'',icon:fallback.icon||'✧',image:fallback.image||'decor'}}).filter(item=>item.cost>0&&item.slug);
  }
  renderNeeds(Array.isArray(data?.contributions)?data.contributions:[]);
};
const dialog=document.querySelector('#contribution-dialog');
function showTransferDetails(amount){
  activeAmount=amount;
  document.querySelector('#dialog-amount').textContent=`${activeNeed?activeNeed.name:'General wedding contribution'} · ${money(amount)} NGN`;
  document.querySelector('#amount-step').hidden=true;
  document.querySelector('#transfer-step').hidden=false;
}
function openContribution(need=null,amount=null){
  activeNeed=need;
  document.querySelector('.transfer-note').textContent='After your transfer, keep your receipt. The couple verifies transfers in OPay and records confirmed gifts; the public progress then updates automatically.';
  document.querySelector('#dialog-title').textContent=need?'Sponsor a wedding need':'Thank you for your kindness';
  document.querySelector('#dialog-message').textContent=need?`Choose a full or partial amount for ${need.name}. Transfer the selected amount to the OPay account shown next.`:'Transfer your selected contribution to the OPay account below.';
  const input=document.querySelector('#item-amount');
  const remaining=need?Math.max(0,need.cost-(confirmedByItem.get(need.slug)||0)):0;
  input.value=amount||remaining||'';
  input.max=need?remaining:'';
  input.setAttribute('aria-label',need?`Amount to sponsor ${need.name}`:'Contribution amount in naira');
  document.querySelector('#amount-hint').textContent=need?`Item estimate: ${money(need.cost)}. Remaining to sponsor: ${money(remaining)}.`:'';
  document.querySelector('#amount-step').hidden=!need;
  document.querySelector('#transfer-step').hidden=!!need;
  if(!need&&amount)showTransferDetails(amount);
  if(typeof dialog.showModal==='function')dialog.showModal();else showToast('Your bank transfer details are ready.');
}
document.querySelectorAll('.dialog-close,.dialog-ok').forEach(b=>b.addEventListener('click',()=>dialog.close()));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.querySelector('#show-transfer').addEventListener('click',()=>{
  const amount=Number(document.querySelector('#item-amount').value);
  const need=activeNeed;
  if(!Number.isFinite(amount)||amount<1){showToast('Enter a contribution amount greater than zero.');return}
  const remaining=need?Math.max(0,need.cost-(confirmedByItem.get(need.slug)||0)):0;
  if(need&&amount>remaining){showToast(`Enter no more than the remaining ${money(remaining)}.`);return}
  showTransferDetails(amount);
});
document.querySelector('#copy-account').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText('8079747711');document.querySelector('#copy-account').textContent='Account number copied'}
  catch{showToast('Account number: 8079747711')}
});
let selectedAmount=null;
document.querySelectorAll('.amount-options button').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.amount-options button').forEach(b=>b.classList.toggle('selected',b===btn));
  selectedAmount=Number(btn.dataset.amount);document.querySelector('#custom-amount').value='';
}));
document.querySelector('#custom-amount').addEventListener('input',e=>{selectedAmount=Number(e.target.value)||null;document.querySelectorAll('.amount-options button').forEach(b=>b.classList.remove('selected'))});
document.querySelector('#contribute').addEventListener('click',()=>{
  const amount=selectedAmount;
  if(!amount||amount<=0){showToast('Choose an amount to continue.');document.querySelector('#custom-amount').focus();return}
  openContribution(null,amount);
});
function showToast(text){const t=document.querySelector('.toast');t.textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2800)}
const menuButton=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close menu':'Open menu')});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}));

let installmentPlan=null;
const pledgeTotal=document.querySelector('#pledge-total');
const pledgeParts=document.querySelector('#pledge-parts');
const installmentPreview=document.querySelector('#installment-preview');
const installmentMoney=(amount)=>money(Math.floor(amount));
function updateInstallmentPreview(){
  if(!pledgeTotal||!pledgeParts||!installmentPreview)return;
  const total=Math.round(Number(pledgeTotal.value));
  const parts=Math.round(Number(pledgeParts.value));
  if(!Number.isFinite(total)||total<10000||total>1000000||!Number.isFinite(parts)||parts<2||parts>100||Math.floor(total/parts)<10000){
    installmentPreview.innerHTML='<p class="planner-error">Choose ₦10,000–₦1,000,000 and 2–100 transfers of at least ₦10,000 each.</p>';
    installmentPlan=null;return;
  }
  const base=Math.floor(total/parts),remainder=total-base*parts;
  const first=base+(remainder>0?1:0);
  installmentPlan={total,parts,first,ref:`PELS-${Math.random().toString(36).slice(2,7).toUpperCase()}`};
  installmentPreview.innerHTML=`<div><span>Your planned gift</span><strong>${money(total)}</strong></div><div><span>First transfer (${remainder?'slightly adjusted to match total':'equal part'})</span><strong>${money(first)}</strong></div><div><span>Then</span><strong>${parts-1} × ${money(base)}</strong></div><small>${parts} transfers · Only completed transfers are included in public progress.</small>`;
}
if(pledgeTotal&&pledgeParts){
  pledgeTotal.addEventListener('input',updateInstallmentPreview);
  pledgeParts.addEventListener('input',updateInstallmentPreview);
  updateInstallmentPreview();
  document.querySelector('#start-installment').addEventListener('click',()=>{
    updateInstallmentPreview();if(!installmentPlan){showToast('Please adjust your gift or number of transfers.');return;}
    openContribution(null,installmentPlan.first);
    document.querySelector('#dialog-title').textContent='Your first transfer';
    document.querySelector('#dialog-message').textContent=`Part 1 of ${installmentPlan.parts} toward your ${money(installmentPlan.total)} gift. Keep your reference ${installmentPlan.ref} for each transfer.`;
    document.querySelector('#dialog-amount').textContent=`Part 1 of ${installmentPlan.parts} · ${money(installmentPlan.first)} · ${installmentPlan.ref}`;
    document.querySelector('.transfer-note').textContent=`Use reference ${installmentPlan.ref} with every transfer so the installments are easier to match. After this first part, send ${installmentPlan.parts-1} more transfers of ${money(Math.floor(installmentPlan.total/installmentPlan.parts))} each. The couple confirms each payment in OPay before it appears in the live progress.`;
  });
}

const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
if(!motionPreference.matches&&'IntersectionObserver'in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}}),{threshold:.12});
  document.querySelectorAll('.section,.closing-inner,.need-card,.vision-card').forEach((element,index)=>{element.classList.add('motion-reveal');if(element.classList.contains('need-card')||element.classList.contains('vision-card'))element.style.setProperty('--reveal-delay',`${Math.min(index%6,5)*65}ms`);revealObserver.observe(element)});
}

