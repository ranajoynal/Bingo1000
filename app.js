
const $=id=>document.getElementById(id);
const bn=n=>n.toLocaleString('bn-BD',{useGrouping:false});
const code=n=>'ক '+bn(10+n*7%90)+'-'+bn(1000+n*7919%9000);
const balls=[],KEY='lottery1000';
let sold={},pts={},timer=null,win=0,sure=false;
try{pts=JSON.parse(localStorage.getItem(KEY+'pts'))||{}}catch(e){}
const savePts=()=>{try{localStorage.setItem(KEY+'pts',JSON.stringify(pts))}catch(e){}};
for(let n=1;n<=1000;n++){
  const b=document.createElement('button');
  b.textContent=code(n);
  b.onclick=()=>sold[n]&&card(n);
  $('grid').append(b);balls[n]=b;
}
try{sold=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const count=()=>Object.keys(sold).length;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sold))}catch(e){}};
function paint(n){
  balls[n].className=sold[n]?'picked':'';
  balls[n].style.background=n===win?'#d62839':sold[n]?'#168a47':'';
}
function card(n){
  $('ticket').hidden=false;$('tno').textContent=code(n);
  $('towner').textContent=sold[n]+' · পয়েন্ট '+bn(pts[sold[n]]||0);
}
function fill(){
  const list=[new Option('রেনডম কোড',0)];
  for(let i=1;i<=1000;i++)if(!sold[i])list.push(new Option(code(i),i));
  $('code').replaceChildren(...list);
}
function status(){fill();$('say').textContent='দেওয়া হয়েছে '+bn(count())+'/১০০০ টিকিট'}
function give(n){
  if(timer)return;
  const name=$('who').value.trim();
  if(!name){$('say').textContent='আগে নাম লিখুন';$('who').focus();return}
  if(!n){
    const free=balls.map((b,i)=>i).filter(i=>i&&!sold[i]);
    n=free[Math.random()*free.length|0];
    if(!n){$('say').textContent='সব টিকিট শেষ';return}
  }
  if(!Number.isInteger(n)||n<1||n>1000){$('say').textContent='১ থেকে ১০০০ এর মধ্যে নম্বর দিন';return}
  if(sold[n]){$('say').textContent=code(n)+' নম্বর আগেই নেওয়া হয়েছে';return}
  sold[n]=name;save();paint(n);card(n);status();$('say').textContent=name+' পেলেন টিকিট '+code(n);
  $('who').value='';
}
$('choose').onclick=()=>give(Number($('code').value));
$('draw').onclick=()=>{
  const list=Object.keys(sold).map(Number);
  if(!list.length){$('say').textContent='আগে অন্তত একটা টিকিট দিন';return}
  if(timer)return;
  if(win){const old=win;win=0;paint(old)}
  $('big').className='spin';$('say').textContent='বল ঘুরছে…';
  let ticks=0;
  timer=setInterval(()=>{
    const n=list[Math.random()*list.length|0];$('big').textContent=code(n);
    if(++ticks<35)return;
    clearInterval(timer);timer=null;$('big').className='';
    win=n;paint(n);pts[sold[n]]=(pts[sold[n]]||0)+5000;savePts();card(n);
    $('say').textContent='বিজয়ী: '+sold[n]+' (টিকিট '+code(n)+') পেলেন '+bn(5000)+' পয়েন্ট';
    $('draw').textContent='আবার ড্র করুন';
  },80);
};
$('left').onclick=()=>{
  const on=$('grid').classList.toggle('free');
  $('left').setAttribute('aria-pressed',on);
  $('left').textContent=on?'সব টিকিট':'বাকি টিকিট';
  if(on){$('say').textContent='বাকি আছে '+bn(1000-count())+'টি টিকিট';scrollTo(0,0)}
};
$('again').onclick=()=>{
  if(!sure){sure=true;$('again').textContent='নিশ্চিত? আবার চাপুন';setTimeout(()=>{sure=false;$('again').textContent='সব মুছুন'},3000);return}
  clearInterval(timer);timer=null;sold={};pts={};win=0;sure=false;save();savePts();
  balls.forEach((b,i)=>paint(i));
  $('ticket').hidden=true;$('big').textContent='?';$('big').className='';
  $('draw').textContent='লটারি ড্র করুন';$('again').textContent='সব মুছুন';status();
};
balls.forEach((b,i)=>paint(i));status();
