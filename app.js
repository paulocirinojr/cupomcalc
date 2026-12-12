const $=id=>document.getElementById(id);
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const num=id=>Math.max(0,Number($(id).value)||0);
let mode='percent', deferredPrompt=null, lastResult=null;
function calculate(){
  const d=num('discount'), cap=num('cap'), min=num('minimum'), price=num('price');
  const rate=mode==='percent'?d/100:0;
  const ideal=mode==='percent'?(rate>0?Math.max(min,cap/rate):min):Math.max(min,cap);
  const saving=mode==='percent'?Math.min(ideal*rate,cap):Math.min(cap,ideal);
  let shown=ideal, actualSaving=saving, hint='Considerando as condições informadas.';
  if(price>0){shown=price;actualSaving=price<min?0:(mode==='percent'?Math.min(price*rate,cap):Math.min(price,fixedValue));hint=price<min?'O preço informado não atinge a compra mínima.':'Simulação para o preço informado.'}
  $('ideal').textContent=money(shown);$('saving').textContent=money(actualSaving);$('total').textContent=money(Math.max(0,shown-actualSaving));$('resultHint').textContent=hint;
  if(mode==='percent'&&d<=0) $('resultHint').textContent='Informe um percentual maior que zero para calcular o gasto ideal.';
  if(mode==='fixed') $('resultHint').textContent=price>0?hint:'Para cupom fixo, o desconto é aplicado uma vez, respeitando o valor da compra e o limite.';
  lastResult={mode,discount:d,cap,minimum:min,ideal:shown,saving:actualSaving,total:Math.max(0,shown-actualSaving),price};
}
function setMode(next){mode=next;document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$('discountLabel').firstChild.textContent=mode==='percent'?'Desconto (%)':'Desconto fixo (R$)';$('discount').value=mode==='percent'?25:30;calculate()}
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
['discount','cap','minimum','price'].forEach(id=>$(id).addEventListener('input',calculate));
$('resetBtn').onclick=()=>{$('price').value='';calculate()};
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));['calculator','compare','history'].forEach(id=>$(id).classList.toggle('hidden',id!==b.dataset.tab));if(b.dataset.tab==='history')renderHistory()});
function couponDiscount(price,pct,cap,min,fixed){if(price<min)return 0;return Math.min(price,(fixed>0?Math.min(fixed,cap>0?cap:fixed):Math.min(price*pct/100,cap)))}
function compare(){const price=num('comparePrice');const a=couponDiscount(price,num('aPercent'),num('aCap'),num('aMin'),num('aFixed'));const b=couponDiscount(price,num('bPercent'),num('bCap'),num('bMin'),num('bFixed'));$('aSaving').textContent=money(a);$('bSaving').textContent=money(b);$('winner').textContent=a===b?'Empate':a>b?'Cupom A':'Cupom B';$('compareHint').textContent=a===b?'Os dois cupons dão o mesmo desconto.':`${a>b?'Cupom A':'Cupom B'} economiza ${money(Math.abs(a-b))} a mais.`}
['comparePrice','aPercent','aCap','aMin','aFixed','bPercent','bCap','bMin','bFixed'].forEach(id=>$(id).addEventListener('input',compare));
$('saveBtn').onclick=()=>{if(!lastResult)return;const items=JSON.parse(localStorage.getItem('cupomcalc-history')||'[]');items.unshift({...lastResult,date:new Date().toISOString()});localStorage.setItem('cupomcalc-history',JSON.stringify(items.slice(0,50)));$('saveBtn').textContent='Salvo!';setTimeout(()=>$('saveBtn').textContent='Salvar no histórico',1300)};
function renderHistory(){const items=JSON.parse(localStorage.getItem('cupomcalc-history')||'[]');$('historyList').innerHTML=items.length?items.map((x,i)=>`<div class="history-item"><div><strong>${x.mode==='percent'?x.discount+'% de desconto':'Cupom fixo '+money(x.discount)}</strong><small>${new Date(x.date).toLocaleString('pt-BR')} · Compra ${money(x.ideal)}</small></div><b>${money(x.saving)} off</b></div>`).join(''):'<p class="empty">Você ainda não salvou nenhum cupom.</p>'}
$('clearHistory').onclick=()=>{if(confirm('Apagar todo o histórico?')){localStorage.removeItem('cupomcalc-history');renderHistory()}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').classList.remove('hidden')});
$('installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').classList.add('hidden')};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error));
calculate();compare();