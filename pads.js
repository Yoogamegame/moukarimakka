/* ---------- リモコンとコントローラー ----------
   どの機械のどのボタンでも、覚えさせれば使える。覚えた内容は端末に残す。
   LRN.kb[キーの名前]=動き / LRN[機械の名前]['b0' か 'a1+']=動き */
const LKEY='moukarimakka.pads',ACT={up:'上',down:'下',left:'左',right:'右',ok:'決定',back:'もどる',next:'つぎへ',menu:'メニュー',map:'全体図',zi:'地図を大きく',zo:'地図を小さく',r1:'いける駅をさがす・地図を大きく',l1:'まえの駅・地図を小さく'};
let LRN={};try{LRN=JSON.parse(localStorage.getItem(LKEY))||{}}catch(e){}
const saveLrn=()=>{try{localStorage.setItem(LKEY,JSON.stringify(LRN))}catch(e){}};
/* はじめから効くキー。発表用リモコン、テレビのリモコン、音楽ボタンもふくむ */
const KM={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'ok',' ':'ok',Escape:'back',Backspace:'back',GoBack:'back',BrowserBack:'back',m:'menu',M:'menu',v:'map',V:'map',Tab:'map','+':'zi',';':'zi','=':'zi','-':'zo',w:'up',a:'left',s:'down',d:'right',z:'ok',x:'back',
Up:'up',Down:'down',Left:'left',Right:'right',Select:'ok',Accept:'ok',MediaPlayPause:'ok',MediaPlay:'ok',MediaTrackNext:'right',MediaTrackPrevious:'left',MediaFastForward:'right',MediaRewind:'left',AudioVolumeUp:'up',AudioVolumeDown:'down',ChannelUp:'up',ChannelDown:'down',PageDown:'ok',PageUp:'next',ContextMenu:'menu',F5:'ok',b:'back',B:'back','.':'back',W:'up',A:'left',S:'down',D:'right',Z:'ok',X:'back',e:'r1',E:'r1',q:'l1',Q:'l1'};
const KCODE={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'ok',NumpadEnter:'ok',Space:'ok',Escape:'back',Backspace:'back',Numpad8:'up',Numpad2:'down',Numpad4:'left',Numpad6:'right',Numpad5:'ok',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',KeyZ:'ok',KeyX:'back',KeyM:'menu',KeyV:'map'},KNUM={13:'ok',23:'ok',27:'back',32:'ok',37:'left',38:'up',39:'right',40:'down',4:'back',166:'back',461:'back',10009:'back',179:'ok',415:'ok'};
const MODK=['Shift','Control','Alt','Meta','CapsLock','Fn','Dead'];
/* 日本語入力がオンでも、ボタンの場所で見分ける */
const keyId=e=>e.code||(e.key&&!['Unidentified','Process'].includes(e.key)?e.key:'n'+e.keyCode);
const keyAct=e=>(LRN.kb||{})[keyId(e)]||KM[e.key]||KCODE[e.code]||(e.key==='Unidentified'||!e.key?KNUM[e.keyCode]:undefined);
/* 進む動きを1つずつ。ボタンが少ないリモコン用 */
function nextSel(){const modal=!$('#modal').hidden;if(picks&&!modal&&picks.map.size){if(picks.cyc)return picks.cyc(1);const K=[...picks.map.keys()],k=K[(K.indexOf(picks.cur)+1)%K.length],o=NODE[k];if(k!==picks.cur){picks.tap(o.x,o.y);if(picks)lookN(k,Cam.all?Cam.base*.75:Cam.tz)}return}
 const root=$(modal?'#modal':'#opts'),L=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled)')].filter(e=>e.offsetParent);if(!L.length)return;const b=L[(L.indexOf(document.activeElement)+1)%L.length];b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});Snd.fx('cur')}
/* ゲームパッドの状態を読む。標準の並びでない機械は、十字キーがレバー扱いになっていることが多い */
const padName=g=>(g.id||'ゲームパッド').replace(/\s*\((?:STANDARD GAMEPAD )?.*?(?:Vendor|vendor).*\)/,'').trim().slice(0,34)||'ゲームパッド';
const pbt=(g,i)=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.6));
const rawPad=(g,rest)=>{const L=[];g.buttons.forEach((b,i)=>pbt(g,i)&&L.push('b'+i));g.axes.forEach((v,i)=>{const r=rest&&rest[i]||0;if(Math.abs(r)<.5&&Math.abs(v)>.6&&Math.abs(v)<=1.01)L.push('a'+i+(v>0?'+':'-'))});return L};
/* 覚えさせたボタンは、もとの役目を外してから、覚えた役目だけにする */
/* プレステのコントローラー：マルが決定、バツがもどる、サンカクが全体図、シカクがメニュー */
const isPS=id=>/054c|dual ?shock|dual ?sense|playstation|\bps[3-5]\b|wireless controller/i.test(id)&&!/xbox|045e|nintendo|057e/i.test(id),PSB=['バツ','マル','シカク','サンカク','L1','R1','L2','R2','クリエイト（シェア）','オプション','L3','R3','十字キー上','十字キー下','十字キー左','十字キー右'];
const maskPad=(g,M)=>({id:g.id,mapping:g.mapping,buttons:g.buttons.map((b,i)=>M['b'+i]?{pressed:false,value:0}:b),axes:g.axes.map((v,i)=>M['a'+i+(v>0?'+':'-')]?0:v)});
function padOn(g0,rest){const M=LRN[g0.id],g=M?maskPad(g0,M):g0;const b=i=>pbt(g,i),x=g.axes[0]||0,y=g.axes[1]||0,nin=/057e|nintendo|joy-?con|pro controller/i.test(g.id),ps=isPS(g.id),std=g.mapping==='standard';const on={up:b(12)||y<-.55,down:b(13)||y>.55,left:b(14)||x<-.55,right:b(15)||x>.55,ok:ps?b(1):nin?b(1)||b(3):b(0)||b(3),back:ps?b(0):nin?b(0)||b(2):b(1)||b(2),menu:b(9)||ps&&b(2),map:b(8)||ps&&b(3),r1:b(5),l1:b(4),zi:b(7),zo:b(6)};
 if(!std){const h=g.axes[9];if(h!==undefined&&h>=-1.01&&h<=1.01&&rest&&Math.abs(rest[9]||0)>1){const k=Math.round((h+1)*3.5);if([7,0,1].includes(k))on.up=true;if([1,2,3].includes(k))on.right=true;if([3,4,5].includes(k))on.down=true;if([5,6,7].includes(k))on.left=true}
  if(g.axes.length>7){if(g.axes[6]<-.55)on.left=true;if(g.axes[6]>.55)on.right=true;if(g.axes[7]<-.55)on.up=true;if(g.axes[7]>.55)on.down=true}}
 if(M)for(const r of rawPad(g0,rest))if(M[r])on[M[r]]=true;return on}
/* 調べる画面が開いている間、届いた信号を横から見る。learn は覚えさせる途中だけ */
let tap_=null,learn=null;
const REST={};
addEventListener('gamepadconnected',e=>{if($('#rcs'))tap_&&tap_()});addEventListener('gamepaddisconnected',e=>{delete REST[e.gamepad.index];if($('#rcs'))tap_&&tap_()});
const keyJp=e=>({' ':'スペース',Unidentified:'番号'+e.keyCode,Process:e.code}[e.key]||e.key);
function hint(t){const p=$('#rchint')||Object.assign(document.createElement('div'),{id:'rchint'});p.textContent=t;$('#app').append(p);clearTimeout(p.t);p.t=setTimeout(()=>p.remove(),3200)}
addEventListener('keydown',e=>{const inp=e.target.tagName==='INPUT';if(MODK.includes(e.key)||e.metaKey||e.ctrlKey||e.altKey)return;if(inp&&!['ArrowUp','ArrowDown','Enter','Escape'].includes(e.key))return;if(inp&&e.isComposing)return;
 if(learn){e.preventDefault();if(!e.repeat)learn('kb',keyId(e),`キー「${keyJp(e)}」`);return}
 const k=keyAct(e);if(tap_&&!e.repeat)tap_(`キー「${keyJp(e)}」`,k);
 if(!k){if(e.repeat)return;if(!$('#op').hidden){Snd.init();if(opOn)opOn()}else if(!tap_)hint(`「${keyJp(e)}」は、まだ役目が決まっていません。設定の「リモコン」で覚えさせられます`);return}
 e.preventDefault();if(e.repeat&&(k==='ok'||k==='back'||k==='next'))return;if(DIRS[k]){if(!HELD.has(k))HELD.set(k,{d:k,t:performance.now()});if(e.repeat&&picks&&picks.free&&$('#modal').hidden)return}press(inp&&k==='ok'?'down':k)});
addEventListener('keyup',e=>HELD.delete(keyAct(e)));addEventListener('blur',()=>HELD.clear());
{const st={},was={};setInterval(()=>{let gs=[],sx=0,sy=0;try{gs=navigator.getGamepads?[...navigator.getGamepads()]:[]}catch(e){}for(const g of gs){if(!g)continue;if(!REST[g.index])REST[g.index]=[...g.axes];const rest=REST[g.index],raw=rawPad(g,rest),old=was[g.index]||[],fresh=raw.filter(r=>!old.includes(r));was[g.index]=raw;
 const rn=r=>r[0]==='b'?isPS(g.id)&&g.mapping==='standard'&&PSB[+r.slice(1)]||`ボタン${+r.slice(1)+1}`:`レバー${+r.slice(1,-1)+1}の${r.slice(-1)==='+'?'プラス':'マイナス'}側`;
 if(learn){if(fresh[0])learn(g.id,fresh[0],rn(fresh[0]));for(const k in ACT)st[g.index+k]=performance.now()+9e9;continue}
 const on=padOn(g,rest);if(tap_&&fresh[0])tap_(`${padName(g)}の${rn(fresh[0])}`,Object.keys(on).find(k=>on[k]));
 if(fresh[0]&&!Object.values(on).some(Boolean)&&!$('#op').hidden){Snd.init();if(opOn)opOn()}
 for(const k in{...on,next:0}){const id=g.index+k,t=performance.now();if(k==='ok'){if(on[k]&&st[id]&&t>st[id]&&!HOLD){hold(true);st.h=id}if(!on[k]&&st.h===id){st.h=0;hold(false)}}if(on[k]){if(!st[id]){$('#app').classList.add('pad_');st[id]=t+380;press(k,'g'+g.index)}else if(t>st[id]&&!['ok','back','menu','next','l1','r1'].includes(k)&&!(DIRS[k]&&picks&&picks.free&&$('#modal').hidden)){st[id]=t+130;press(k,'g'+g.index)}}else st[id]=0;
  if(DIRS[k]){if(on[k]){if(!HELD.has(id))HELD.set(id,{d:k,t})}else HELD.delete(id)}}
 if(g.mapping==='standard'&&g.axes.length>3){const f=v=>Math.abs(v)>.24?v:0;sx=f(g.axes[2])||sx;sy=f(g.axes[3])||sy}}STK[0]=sx;STK[1]=sy},33)}
/* 調べる・覚えさせる画面 */
const gpads=()=>{try{return[...navigator.getGamepads()].filter(Boolean)}catch(e){return[]}};
async function remote(top){const h0=$('#rchint');if(h0)h0.remove();for(;;){const v=await sheet(`<h2 class="mn">リモコン・コントローラー</h2><div id="list" tabindex="-1"><div id="rcs"><b>ボタンを押してみてください</b><span>届いた信号が、ここに出ます</span></div><p id="rcg"></p><button class="it nx" data-v="a"><span>ボタンを覚えさせる</span><small>十字キーがあるとき</small></button><button class="it nx" data-v="b"><span>ボタンを覚えさせる</span><small>ボタンが2〜3個だけ</small></button>${Object.keys(LRN).length?'<button class="it nx" data-v="x"><span>覚えたボタンを消す</span><small></small></button>':''}<p>押しても何も出ないときは、つないだ機械の信号が、このブラウザまで届いていません。カメラのシャッター用や音量だけのリモコン、マウスとして動くものは、ボタンとしては使えません。</p></div><div id="foot"><button class="btn bk" data-first>${BK}</button></div>`,(s,f)=>{
  const list=()=>{const G=gpads();$('#rcg').textContent=G.length?'つながっている機械：'+G.map(padName).join('、'):'ゲームパッドは、まだ見つかっていません。つないでから、どれかボタンを押すと出てきます。'};
  tap_=(n,k)=>{list();if(n)$('#rcs').innerHTML=`<b>${esc(n)}</b><span>${k?'→ '+ACT[k]:'→ まだ役目が決まっていません'}</span>`};list();
  s.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{Snd.fx('ok');f(b.dataset.v)});s.querySelector('.bk').onclick=()=>backFn()},0,top);tap_=null;
 if(!v)return;if(v==='x'){LRN={};saveLrn();continue}
 const Q=v==='a'?['up','down','left','right','ok','back']:['ok','next','back'];const got=[];
 await sheet(`<h2 class="mn">ボタンを覚えさせる</h2><div id="rcs" class="big"><b></b><span></span></div><p id="rcl"></p><div id="foot"><button class="btn bk">やめる</button><button class="btn" id="nok">このボタンはとばす</button></div>`,(s,f)=>{let i=0,lock=0;const fin=()=>{learn=null;f(1)},show=t=>{if(i>=Q.length){if(got.length){/* 同じ機械の前の役目は消して、新しくそろえる */for(const d of new Set(got.map(q=>q[0])))LRN[d]={};for(const[d,r,a]of got)LRN[d][r]=a;saveLrn();Snd.fx('fan')}return fin()}
   $('#rcs').innerHTML=`<b>「${ACT[Q[i]]}」にするボタンを押してください</b><span>${t||(Q[i]==='next'?'えらぶ所を、1つずつ先へ進めるボタンです':`${i+1}／${Q.length}`)}</span>`;$('#rcl').textContent=got.map(q=>`${ACT[q[2]]}＝${q[3]}`).join('、')};
   learn=(d,r,n)=>{if(performance.now()<lock)return;if(got.some(q=>q[0]===d&&q[1]===r)){Snd.fx('no');return show(`${n}は、もう使っています`)}lock=performance.now()+260;got.push([d,r,Q[i],n]);Snd.fx('ok');i++;show()};
   s.querySelector('#nok').onclick=()=>{Snd.fx('cur');i++;show()};s.querySelector('.bk').onclick=()=>{got.length=0;fin()};document.activeElement&&document.activeElement.blur();show()},1,top);learn=null;/* 一時停止中でも進むよう、ゲームの待ち時間は使わない */await new Promise(r=>setTimeout(r,350))}}
