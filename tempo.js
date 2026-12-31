/* テンポ。コンピューターの番だけ「すばやく」進める。画面やボタンを押しつづけている間は、もっと速く送る */
let HOLD=false,HEED=0,heldAt=-1e9;
const quickOn=()=>S&&S.quick!==0&&cur&&cur.cpu&&S.players.some(p=>!p.cpu)&&!HEED;
/* いまの遅さ。1=ふつう、小さいほど速い */
const spd=()=>{if(!S)return 1;const b=S.speed||1;return HOLD&&!INP_open()?b*.2:quickOn()?Math.min(b,1)*.5:b};
/* 人がえらぶ場面では、早送りしない */
const INP_open=()=>$('#opts').childElementCount>0||!$('#modal').hidden;
/* t0から数えて、いまの速さで ms ぶん進むまで待つ。途中で速さが変わっても効く */
const pass=(ms,stop)=>new Promise(r=>{let left=ms,l=performance.now();const g=()=>{const n=performance.now();left-=(n-l)/spd();l=n;if(left<=0||stop&&stop())r();else setTimeout(g,Math.max(4,Math.min(45,left*spd())))};setTimeout(g,Math.max(0,Math.min(45,ms*spd())))});
/* 人に関わるできごとの間は、ふつうの速さに戻す */
async function heed(on,f){if(!on)return f();HEED++;try{return await f()}finally{HEED--}}
function hold(on){if(on===HOLD)return;HOLD=on;if(!on)heldAt=performance.now();const e=$('#ff');if(e)e.classList.toggle('on',on)}
const justHeld=()=>performance.now()-heldAt<120;
{let h=0,x=0,y=0;const end=()=>{clearTimeout(h);h=0;if(HOLD)hold(false)};
 addEventListener('pointerdown',e=>{if(!S||INP_open()||picks||e.target.closest&&e.target.closest('button,input,#modal,#pad,#op'))return;x=e.clientX;y=e.clientY;clearTimeout(h);h=setTimeout(()=>hold(true),320)},true);
 addEventListener('pointermove',e=>{if(h&&!HOLD&&Math.hypot(e.clientX-x,e.clientY-y)>12)end()},true);
 for(const k of['pointerup','pointercancel','blur'])addEventListener(k,end,true);
 // 早送りをやめた指はなしで、せりふが1つ進んでしまわないように
 addEventListener('click',e=>{if(justHeld()){e.stopPropagation();e.preventDefault()}},true);
 addEventListener('keydown',e=>{if(S&&e.repeat&&keyAct(e)==='ok')hold(true)},true);addEventListener('keyup',e=>{if(keyAct(e)==='ok')hold(false)},true)}
/* 早送りできるときだけ、右下に印を出す */
setInterval(()=>{const e=$('#ff');if(!e||typeof S==='undefined')return;const on=!!(S&&$('#title').hidden&&$('#op').hidden&&$('#pad').hidden&&(HOLD||cur&&cur.cpu&&S.players.some(p=>!p.cpu)&&!INP_open()));if(e.hidden===on)e.hidden=!on},160);
/* 長押しで、画像の保存メニューなどを出さない */
addEventListener('contextmenu',e=>{if(!e.target.closest('input'))e.preventDefault()});addEventListener('dragstart',e=>e.preventDefault());
/* 別のアプリやタブに行っている間は、音もゲームも止めて待つ */
{let mine=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){hold(false);Snd.sleep(true);if(S&&!FAST&&!PAUSE){pauseOn();mine=true}}else{Snd.sleep(false);if(mine){mine=false;unpause()}}})}
