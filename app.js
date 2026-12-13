const $=id=>document.getElementById(id);
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const num=id=>Math.max(0,Number($(id).value)||0);
const pct=n=>(Number(n)||0).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
const cents=n=>Math.round((Number(n)||0)*100)/100;
let mode='percent', deferredPrompt=null, lastResult=null;
// Núcleo do cálculo (função pura): compra mínima, teto do cupom percentual e desconto efetivo.
function computeCoupon({mode,discount,cap,minimum,price}){
  const isPct=mode==='percent', rate=isPct?discount/100:0, hasPrice=price>0;
  let purchase;
  if(hasPrice)purchase=price;
  else if(isPct)purchase=(rate>0&&cap>0)?Math.max(minimum,Math.ceil(cap/rate*100-1e-9)/100):minimum;
  else purchase=Math.max(minimum,discount);
  const belowMin=purchase<minimum;
  let saving=0,capped=false;
  if(!belowMin){
    saving=isPct?purchase*rate:Math.min(purchase,discount);
    if(isPct&&cap>0&&saving>cap){saving=cap;capped=true}
    saving=Math.min(cents(saving),purchase);
  }
  return {purchase,saving,total:cents(Math.max(0,purchase-saving)),effective:purchase>0?saving/purchase*100:0,belowMin,capped};
}
function calculate(){
  const isPct=mode==='percent';
  const d=num('discount'), cap=isPct?num('cap'):0, min=num('minimum'), price=num('price'), hasPrice=price>0;
  const r=computeCoupon({mode,discount:d,cap,minimum:min,price});
  let hint='Considerando as condições informadas.';
  if(hasPrice){
    hint='Simulação para o valor da compra informado.';
    if(r.belowMin)hint='A compra de '+money(price)+' não atingiu o valor mínimo de '+money(min)+'. Nenhum desconto foi aplicado.';
    else if(r.capped)hint='Simulação: '+pct(d)+' daria '+money(cents(price*d/100))+', mas o teto de '+money(cap)+' limitou o desconto.';
    else if(!isPct&&d>price)hint='O desconto fixo foi limitado ao valor da compra.';
  }else if(isPct){
    if(d<=0)hint='Informe um percentual maior que zero para calcular o gasto ideal.';
    else if(cap<=0)hint='Sem desconto máximo informado: o desconto não tem teto. Informe o valor da compra para simular.';
  }else hint='Para cupom fixo, o desconto é aplicado uma vez, respeitando o valor da compra.';
  $('resultLabel').textContent=hasPrice?'Valor da compra simulada':(isPct?'Gasto ideal para atingir o desconto máximo':'Gasto mínimo para aproveitar o cupom');
  $('ideal').textContent=money(r.purchase);$('saving').textContent=money(r.saving);$('total').textContent=money(r.total);$('effective').textContent=pct(r.effective);
  $('resultHint').textContent=hint;$('resultHint').classList.toggle('warn',hasPrice&&r.belowMin);
  lastResult={mode,discount:d,cap,minimum:min,price,purchase:r.purchase,ideal:r.purchase,saving:r.saving,total:r.total,effective:r.effective,belowMin:r.belowMin};
}
function setMode(next){mode=next;document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$('discountLabel').firstChild.textContent=mode==='percent'?'Desconto (%)':'Desconto fixo (R$)';$('discount').value=mode==='percent'?25:30;$('capLabel').classList.toggle('hidden',mode==='fixed');calculate()}
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
['discount','cap','minimum','price'].forEach(id=>$(id).addEventListener('input',calculate));
$('resetBtn').onclick=()=>{$('price').value='';calculate()};
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));['calculator','compare','history'].forEach(id=>$(id).classList.toggle('hidden',id!==b.dataset.tab));if(b.dataset.tab==='history')renderHistory()});
function couponDiscount(price,pct,cap,min,fixed){if(price<min)return 0;return Math.min(price,(fixed>0?Math.min(fixed,cap>0?cap:fixed):Math.min(price*pct/100,cap)))}
function compare(){const price=num('comparePrice');const a=couponDiscount(price,num('aPercent'),num('aCap'),num('aMin'),num('aFixed'));const b=couponDiscount(price,num('bPercent'),num('bCap'),num('bMin'),num('bFixed'));$('aSaving').textContent=money(a);$('bSaving').textContent=money(b);$('winner').textContent=a===b?'Empate':a>b?'Cupom A':'Cupom B';$('compareHint').textContent=a===b?'Os dois cupons dão o mesmo desconto.':`${a>b?'Cupom A':'Cupom B'} economiza ${money(Math.abs(a-b))} a mais.`}
['comparePrice','aPercent','aCap','aMin','aFixed','bPercent','bCap','bMin','bFixed'].forEach(id=>$(id).addEventListener('input',compare));
const readHistory=()=>{try{const v=JSON.parse(localStorage.getItem('cupomcalc-history')||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
$('saveBtn').onclick=()=>{if(!lastResult)return;const items=readHistory();items.unshift({...lastResult,date:new Date().toISOString()});localStorage.setItem('cupomcalc-history',JSON.stringify(items.slice(0,50)));$('saveBtn').textContent='Salvo!';setTimeout(()=>$('saveBtn').textContent='Salvar no histórico',1300)};
// Aceita registros antigos (sem 'purchase'/'effective'): completa o que faltar a partir dos dados disponíveis.
function normalizeEntry(x){
  x=x&&typeof x==='object'?x:{};
  const pick=(...a)=>{for(const v of a){if(v!==undefined&&v!==null&&v!==''&&Number.isFinite(Number(v)))return Number(v)}return null};
  const purchase=pick(x.purchase,x.ideal,x.price)||0, saving=pick(x.saving)||0;
  const total=pick(x.total), eff=pick(x.effective);
  return {mode:x.mode==='fixed'?'fixed':'percent',discount:pick(x.discount)||0,cap:pick(x.cap)||0,purchase,saving,
    total:total===null?Math.max(0,purchase-saving):total,effective:eff===null?(purchase>0?saving/purchase*100:0):eff,date:x.date};
}
function renderHistory(){const items=readHistory().map(normalizeEntry);$('historyList').innerHTML=items.length?items.map(x=>{const dt=new Date(x.date);const when=isNaN(dt)?'':dt.toLocaleString('pt-BR')+' · ';return `<div class="history-item"><div><strong>${x.mode==='percent'?'Cupom percentual · '+pct(x.discount)+(x.cap>0?' (teto '+money(x.cap)+')':''):'Cupom fixo · '+money(x.discount)}</strong><small>${when}Compra ${money(x.purchase)}</small><small>Total ${money(x.total)} · Desconto efetivo ${pct(x.effective)}</small></div><b>${money(x.saving)} off</b></div>`}).join(''):'<p class="empty">Você ainda não salvou nenhum cupom.</p>'}
$('clearHistory').onclick=()=>{if(confirm('Apagar todo o histórico?')){localStorage.removeItem('cupomcalc-history');renderHistory()}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').classList.remove('hidden')});
$('installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').classList.add('hidden')};
if('serviceWorker'in navigator){const hadController=!!navigator.serviceWorker.controller;let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadController||reloading)return;reloading=true;location.reload()});window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error))}
calculate();compare();