/* ゲームの進行。金額の単位は「万円」 */
const PR={};
/* 同じ名前の店や畑が、2〜3軒ある駅も。元祖・老舗・百貨店のような「その街に1つだけ」のものは増やさない。何軒あるかは駅ごとに決まっていて、毎回同じ */
const ONLY=/元祖|本店|老舗|名店|本家|本社|百貨店|会館|記念|名物|幻|公式|駅ビル|門前|参道|はちべえ|元気な|駅弁/,LIM={食:6000,農:12000,観:4000,工:30000,水:12000};
for(const id in ST){const r=rng([...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483646,7)+1);r();const B=ST[id][3].map(([n,c,y,k],i)=>({id:id+'.'+i,st:id,n,c,y,k,far:FARS.includes(id)&&i===ST[id][3].length-1})),
  E=B.filter(x=>!x.far&&!ONLY.test(x.n)&&x.c<=LIM[x.k]&&(x.k!=='観'||/[屋店宿]$/.test(x.n))&&(x.k!=='工'||/工場|工房|倉庫/.test(x.n))).sort((a,b)=>a.c-b.c),q=r();
  let m=q<.08?0:B.length<3?(q<.36?1:q<.8?2:3):B.length<6?(q<.42?1:q<.8?2:3):q<.4?2:3;const X={};for(let t=0;m>0&&E.length&&t<12;t++){const x=E[Math.floor(r()*r()*E.length)];if((X[x.id]||0)>1)continue;X[x.id]=(X[x.id]||0)+1;m--;B.push({...x,id:x.id+'bc'[X[x.id]-1]})}
  PR[id]=B.sort((a,b)=>a.c-b.c||(a.n<b.n?-1:a.n>b.n?1:0))}
const PM={};for(const id in PR)PR[id].forEach(p=>PM[p.id]=p);
const KC={食:['食','#e2592b'],観:['観','#2b8bd0'],工:['工','#6b7390'],農:['農','#4a9a35'],水:['水','#1c9a98']};
const KN={食:'食べもの',観:'観光',工:'工業',農:'農業',水:'水産'};
const R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fm(v){v=Math.round(v);const s=v<0?'−':'';v=Math.abs(v);const o=Math.floor(v/10000),m=v%10000;return s+(o?o.toLocaleString()+'億':'')+(m||!o?(m?m+'万':'0'):'')+'円'}
const KEY='moukarimakka.v2',NST=0;
let S=null,TOK=0,FAST=false,cur=null,saved=null;
const NEVER=new Promise(()=>{});
const guard=t=>t===TOK?undefined:NEVER;
/* 設定を開いている間は PAUSE が立ち、待ち時間・動き・表がすべて止まる */
let PAUSE=null,unpause=()=>{};
const pauseOn=()=>{if(!PAUSE)PAUSE=new Promise(r=>unpause=()=>{PAUSE=null;r()})};
async function wait(ms){const t=TOK;if(FAST)return;await pass(ms,()=>t!==TOK);while(PAUSE&&t===TOK)await PAUSE;return guard(t)}
const auto=()=>S&&(S.players.every(p=>p.cpu)||(INP||cur)&&(INP||cur).cpu);
const nameOf=p=>p.name+'社長';
/* ---------- セリフ窓 ---------- */
let adv=null,typing=null;
let MD='n';
function setWin(who,text,cls){$('#win').hidden=false;const w=$('#who'),f=$('#face'),t=$('#talk');let face=null,name='',col='';
 if(who&&typeof who==='object'){face=CH[who.ch].i;name=nameOf(who);col=CH[who.ch].c}else if(who){face=who;name={suka:'スッカラカン',dosuka:'ドスッカラカン',chibi:'ちびスッカラカン',maki:'ばらまキング',kaze:'とばしカン',oba:'飴ちゃんおばちゃん',news:'なにわ新聞'}[who]||'';col={suka:'#6f6689',dosuka:'#7c0f2a',chibi:'#6f6689',maki:'#b57a00',kaze:'#2a7fb4',oba:'#8a46c8',news:'#1c2b6b'}[who]||'#e23b2e'}
 t.classList.toggle('nof',!face);t.classList.toggle('pc',!!(who&&typeof who==='object'));t.style.setProperty('--c',col);w.hidden=!name;w.textContent=name;w.style.setProperty('--c',col);f.innerHTML=face?chara(face,MD==='n'&&face==='oba'?'j':MD):'';$('#next').hidden=true}
function type(text){return new Promise(res=>{const el=$('#txt');if(FAST){el.textContent=text;return res()}let i=0;clearInterval(typing&&typing.h);const all=[...text];const done=()=>{clearInterval(typing.h);el.textContent=text;typing=null;res()};if(HOLD||quickOn()){typing={done,h:0};return done()}let l=performance.now(),n=0,k=0;typing={done,h:setInterval(()=>{const w=performance.now();n+=(w-l)/(24*spd());l=w;i=Math.floor(n);el.textContent=all.slice(0,i).join('');if(k++%3===1)Snd.fx('type');if(i>=all.length)done()},22)}})}
const say=(who,text,ms)=>heed(typeof who==='object'&&who&&!who.cpu&&cur&&cur.cpu,()=>say1(who,text,ms));
async function say1(who,text,ms){const t=TOK;setWin(who,text);$('#opts').innerHTML='';await type(text);if(t!==TOK)return NEVER;if(FAST)return;
 await new Promise(r=>{let on=true;adv=()=>{if(!on)return;on=false;adv=null;$('#next').hidden=true;r()};const me=adv,go=async()=>{while(PAUSE)await PAUSE;if(on&&adv===me)me()};if(auto()||ms)pass(ms||(quickOn()?700+text.length*24:900+text.length*22),()=>!on).then(go);else{$('#next').hidden=false;const w=()=>{if(!on)return;if(HOLD)pass(1300,()=>!on||!HOLD).then(()=>HOLD?go():w());else setTimeout(w,80)};w()}});return guard(t)}
/* back をわたすと、いちばん下に「もどる」が付く。q.h は絵入りの中身、head は上の段 */
function ask(who,text,opts,back,cls='',head=''){const t=TOK;setWin(who,text);const o=$('#opts');o.innerHTML=head;o.className='box '+cls;type(text);return new Promise(r=>{const fin=v=>{if(t!==TOK)return;backFn=null;o.innerHTML='';r(v)};
 opts.forEach(q=>{const b=document.createElement('button');b.className='it';if(q.first)b.dataset.first='';b.innerHTML=q.h||`<span>${esc(q.t)}</span>`+(q.s?`<small>${esc(q.s)}</small>`:'');if(q.c)b.classList.add(...q.c.split(' '));b.disabled=!!q.off;b.onclick=()=>{Snd.fx('ok');fin(q.v)};if(q.d)b.onfocus=()=>{if(typing)typing.done();$('#txt').textContent=q.d};o.append(b)});backFn=back===undefined?null:()=>{Snd.fx('no');fin(back)};if(backFn){const b=document.createElement('button');b.className='it bk';b.innerHTML=BK;b.onclick=backFn;o.append(b)}focus1(o,1)})}
const hideWin=()=>{$('#win').hidden=true;$('#opts').innerHTML=''};
/* ---------- 大きな表 ---------- */
let backFn=null;
function sheet(html,wire,back,top){if(PAUSE&&!top){const t=TOK;return PAUSE.then(()=>t===TOK?sheet(html,wire,back):NEVER)}const t=TOK;const m=$('#modal'),s=$('#sheet'),ob=backFn;m.hidden=false;s.innerHTML=html;return new Promise(r=>{const fin=v=>{if(t!==TOK)return;m.hidden=true;s.innerHTML='';backFn=ob;r(v)};backFn=back===undefined?()=>{}:()=>{Snd.fx('no');fin(back)};wire(s,fin);focus1(s)})}
/* 品物の絵。x は物件 */
const pi=x=>{const i=IPOS[itemOf(x.n,x.k)],[n,m]=ISHEET;return`<span class="pi" style="background-size:${n*100}% ${m*100}%;background-position:${i%n/(n-1)*100}% ${Math.floor(i/n)/(m-1)*100}%"></span>`},GENRE={食:'食べもの',観:'観光',工:'工業',農:'農業',水:'水産'};
function focus1(root,quiet){const b=root.querySelector('[data-first]:not(:disabled)')||root.querySelector('button:not(:disabled)');if(b){const h=b.onfocus;if(quiet)b.onfocus=null;b.focus({preventScroll:true});if(quiet)setTimeout(()=>b.onfocus=h,0)}}
/* ---------- 演出 ---------- */
async function pop(text,cls='',ms=900){if(FAST)return;const p=$('#pop');p.hidden=true;p.offsetWidth;p.className='dela '+cls;p.innerHTML=fl(text);p.hidden=false;await wait(ms);p.hidden=true}
/* 縁取り文字。1文字ずつSVGにして、角の丸い線でふちを描く。wv=弾む見出し、fl=まっすぐ */
const MW={},mcx=document.createElement('canvas').getContext('2d'),chw=c=>{if(MW[c])return MW[c];mcx.font='100px '+FONT;const w=mcx.measureText(c).width/100;if(document.fonts.check('100px "Moukaru Kana","Mochiy Pop P One"',c))MW[c]=w;return w};
const glyphs=(t,flat)=>{const L=[...t].map((x,i)=>{const w=chw(x);return x===' '||x==='　'?`<svg style="width:${w*.8}em" viewBox="0 0 10 120"></svg>`:`<svg viewBox="0 0 ${(w*100).toFixed(1)} 120" style="width:${w.toFixed(3)}em${flat?'':`;--r:${[-5,4,-3,6,-4,3][i%6]}deg;--y:${[.02,-.06,.04,-.03,.05,-.05][i%6]}em;--i:${i}`}"><text y="96">${esc(x)}</text></svg>`}),n=Math.max(0,L.length-3),h=L.slice(0,n).join('')+'<u>'+L.slice(n).join('')+'</u>';return`<span class="wv${flat?' flat':''}" role="img" aria-label="${esc(t)}"><span class="o" aria-hidden="true">${h}</span><span class="f" aria-hidden="true">${h}</span></span>`},wv=t=>glyphs(t),fl=t=>glyphs(t,1);
/* 横長の画面の題字：ことばの切れ目で行をかえる（「社長の／勝ち！」） */
const wvp=t=>{if(!wide)return wv(t);const P=t.split(/(?<=[の、！])(?=[^！、]{2})|(?<=[ぁ-ゖ])(?=[一-龠ァ-ヺ][^！]{1,})/);return P.map(x=>[...x].length>7?wv(x):`<span class="ph">${wv(x)}</span>`).join('')};
async function scene(o){if(FAST)return;while(PAUSE)await PAUSE;const t=TOK,s=$('#scene');const i=await Promise.race([pic(o.img),new Promise(r=>setTimeout(()=>r(null),5000))]);if(t!==TOK)return NEVER;s.innerHTML=`${i?`<img class="bg ${o.fx||''}" alt="" src="${i.src}">`:''}<h2 class="dela">${o.s?`<small>${fl(o.s)}</small>`:''}${wvp(o.t)}</h2>`;s.className=('spl '+(o.fx||'')).trim();s.hidden=false;MD=o.md||'n';await say(o.who||null,o.x);MD='n';s.hidden=true;s.innerHTML='';s.className='';hideWin()}
/* ---------- 画面の数字 ---------- */
const spk=()=>S.sp.big?S.sp.k||'dosuka':'suka';
const tune=()=>{const n=seasonOf(S.m);return S.m%2?n:n+'2'},spTune=()=>!S.sp.big?'broke':S.sp.k==='dosuka'?'doom':'odd';
const asset=p=>S.players.indexOf(p)>=0?Object.entries(S.own).reduce((a,[k,v])=>a+(v===S.players.indexOf(p)?PM[k].c:0),0):0;
const total=p=>p.money+asset(p)+(p.dep?p.dep.v:0);
const idx=p=>S.players.indexOf(p);
/* いまの番の社長の色を、画面ぜんたいで見せる */
function turnCol(){const a=$('#app'),q=S&&cur?CH[cur.ch]:null;a.classList.toggle('tn',!!q);if(q){a.style.setProperty('--tc',q.c);a.style.setProperty('--td',q.d)}}
function turnBan(p){preSt();if(FAST)return;const e=$('#tb'),c=CH[p.ch];e.hidden=true;e.offsetWidth;e.style.setProperty('--c',c.c);e.style.setProperty('--d',c.d);e.className=p.cpu&&quickOn()?'q':'';e.innerHTML=chara(c.i,'j')+`<b>${esc(nameOf(p))}の番</b>`;e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,p.cpu&&quickOn()?620:1250)}
function hud(){if(!S)return;turnCol();$('#hud').hidden=$('#ps').hidden=$('#bmenu').hidden=$('#bmap').hidden=$('#bz').hidden=false;$('#date').innerHTML=S.era?`<small>${wareki(Math.floor(eraY()))}・${S.y}/${S.years}年目</small><b class="dela">${Math.floor(eraY())}年 ${S.m}月</b>`:`<small>${S.y}年目 / ${S.years}年</small><b class="dela">${S.m}月</b>`;
 const d=cur&&S.dest?dist(S.dest)[cur.node]:null;$('#dest').innerHTML=`<small>${d===null?'目的地':'目的地まで '+d+'マス'}</small><b class="dela">${nm(S.dest)||'抽選中'}</b>`;
 $('#date').classList.toggle('last',!!S.fin);if(S.fin)$('#date').querySelector('small').textContent=(S.era?wareki(Math.floor(eraY()))+'・':'')+`あと${monthsLeft()}か月`;const box=$('#ps');box.style.setProperty('--n',S.players.length);const rk=[...S.players].sort((a,b)=>total(b)-total(a));
 box.innerHTML=S.players.map((p,i)=>`<div class="p${p===cur?' on':''}" style="--c:${CH[p.ch].c}">${face(CH[p.ch].i,S.sp.p===i||p.money<0?'s':rk[0]===p&&(S.y>1||S.m!==4)?'j':'n')}<b${[...p.name].length>4&&S.players.length>3?' class="ln"':''}>${esc(p.name)}</b><i class="${p.money<0?'m':''}${fm(p.money).length>6?' lg':''}${fm(p.money).length>9?' xl':''}">${fm(p.money)}</i><em>${rk.indexOf(p)+1}位</em>${chips(p)}${S.sp.p===i?`<span class="s">${chara(spk())}</span>`:''}</div>`).join('')}
const chips=p=>{const L=[['園',p.away,'#e2509a'],['強',p.power,'#2f7bf0'],['細',p.high,'#2f7bf0'],['遅',p.slow,'#7a5a9a'],['守',p.guard,'#1f9a5a'],['猫',p.neko,'#e09a00'],['電',p.tram,'#6a4fb0'],['青',p.sei,'#2f8fd0'],['遊',p.yu,'#c2550f'],['近',p.ktw,'#d2521e'],['貯',p.dep&&p.dep.m,'#e09a00'],['休',p.skip,'#c3203a']].filter(q=>q[1]>0);return L.length?`<span class="ch">${L.slice(0,4).map(q=>`<u style="background:${q[2]}">${q[0]}</u>`).join('')}</span>`:''};
flipped=()=>!!(S&&S.flip>0);marks=()=>S?[...Object.entries(S.trap||{}).map(([k,i])=>['trap',k,CH[S.players[i].ch].c]),...Object.entries(S.toll||{}).map(([k,v])=>['toll',k,CH[S.players[v[0]].ch].c])]:[];
owner=id=>{if(!S)return null;const o=PR[id].map(p=>S.own[p.id]);return o[0]!==undefined&&o.every(v=>v===o[0])?CH[S.players[o[0]].ch]:null};
actors=()=>{if(!S)return[];const c={};return S.players.map((p,i)=>{if(p.away>0)return null;const n=NODE[p.node],k=p.node;c[k]=(c[k]||0)+1;const w=c[k]-1;return{x:p.ax??n.x,y:p.ay??n.y,h:p.ah||0,ox:p.mv?0:[0,20,-20,0][w],oy:p.mv?0:[0,8,8,16][w],i:CH[p.ch].i,on:p===cur,mv:p.mv,n:p.node,dir:p.dir,sea:p.mv?p.sea:n.sea,sp:S.sp.p===i?(spk()):null}}).filter(Boolean)};
/* お金の増減 */
async function gain(p,v,text,who){MD=v>=0?'j':'s';await gain2(p,v,text,who);MD='n'}
async function gain2(p,v,text,who){v=Math.round(v);if(v<0&&p.guard>0){Snd.fx('land');await say(p,`お守りが守ってくれた！\n${fm(-v)}の損を防いだ。`);return}p.money+=v;if(v>0)for(const q of S.players)if(q!==p&&q.leech&&q.leech.i===idx(p))q.money+=Math.round(v*.3);hud();Snd.fx(v>=0?'coin':'lose');if(text)await Promise.all([pop((v>=0?'＋':'')+fm(v),v>=0?'g':'b',1000),say(who===undefined?p:who,text)]);if(p.money<0)await settle(p)}
const yf=()=>1+.6*(S.y-1);
/* 借金：物件を売って返す */
async function settle(p){const q=INP;INP=p;MD='s';await settle2(p);MD='n';INP=q}
async function settle2(p){const mine=()=>Object.keys(S.own).filter(k=>S.own[k]===idx(p)).map(k=>PM[k]);
 if(!mine().length){if(!FAST)await say(p,`借金 ${fm(p.money)}…。売る物件もありません。\nここからはい上がりましょう！`);return}
 await say(p,'お金が足りません！\n物件を売ってしのぐしかない…。');
 while(p.money<0&&mine().length){let q;const L=mine().sort((a,b)=>a.c*a.y-b.c*b.y);if(p.cpu||FAST)q=L.find(x=>x.c+p.money>=0)||L[L.length-1];else q=PM[await sheet(`<h2>どれを売る？<span>${fm(p.money)}</span></h2><div id="list">${L.map(x=>`<button class="row" data-v="${x.id}">${pi(x)}<span>${x.n}（${nm(x.st)}）</span><span class="n">${fm(x.c)}</span><span class="y">${x.y}%</span><span></span></button>`).join('')}</div>`,(s,f)=>s.querySelectorAll('.row').forEach(b=>b.onclick=()=>f(b.dataset.v)))];
  delete S.own[q.id];p.money+=q.c;mapDirty();hud();Snd.fx('coin');await say(p,`${nm(q.st)}の「${q.n}」を売って\n${fm(q.c)}つくった…。`)}}
/* ---------- カード ---------- */
const CKEYS=Object.keys(CDW);const drawCard=()=>{const Q=CKEYS.filter(cardOk);let t=Q.reduce((a,k)=>a+CDW[k],0)*R();for(const k of Q)if((t-=CDW[k])<0)return k;return'dice2'};
const kcard=k=>`<span class="k" style="background:${{進:'#2f7bf0',福:'#e09a00',攻:'#c3203a',変:'#8a46c8',鉄:CK[k],券:CK[k]}[CD[k][2]]}">${CD[k][2]}</span>`;
async function getCard(p,k,who){p.cards.push(k);Snd.fx('card');await Promise.all([pop(CD[k][0],'y',1200),say(who||p,`「${CD[k][0]}」を手に入れた！\n${CD[k][1]}。`)]);await trim(p)}
async function trim(p){while(p.cards.length>8){let d;if(p.cpu||FAST){d=p.cards.reduce((a,c,i)=>CD[c][3]<CD[p.cards[a]][3]?i:a,0)}else d=+await cardList(p,'カードは8枚まで。どれを捨てる？');p.cards.splice(d,1)}}
const zukan=()=>sheet(`<h2 class="mn">カード図鑑<span>${CKEYS.length}種類</span></h2><div id="list" tabindex="-1">${['進','福','攻','変','鉄','券'].map(t=>`<h3>${{進:'移動',福:'自分に得',攻:'相手に使う',変:'変わり種',鉄:'電鉄会社',券:'お得なきっぷ'}[t]}</h3>`+CKEYS.filter(k=>CD[k][2]===t).map(k=>`<div class="row card">${kcard(k)}<span>${CD[k][0]}<small>${CD[k][1]}</small></span><span class="n">${fm(CD[k][3])}</span></div>`).join('')).join('')}</div><div id="foot"><button class="btn bk" data-first>${BK}</button></div>`,(s,f)=>s.querySelector('#foot .btn').onclick=()=>f(),0,1);
const cardList=(p,title,back)=>sheet(`<h2>${title}<span>${p.cards.length}枚</span></h2><div id="list">${p.cards.map((k,i)=>`<button class="row card" data-v="${i}">${kcard(k)}<span>${CD[k][0]}<small>${CD[k][1]}</small></span><span class="cn${CN[k]&&!CN[k](p)?' ng':''}">${CN[k]?CN[k](p)?'いま使える':'ここでは×':''}</span></button>`).join('')||'<p>カードは1枚もありません。黄色いマスに止まるともらえます。</p>'}</div>${back!==undefined?`<div id="foot"><button class="btn bk" data-x>${BK}</button></div>`:''}`,(s,f)=>{s.querySelectorAll('.row').forEach(b=>b.onclick=()=>{Snd.fx('ok');f(b.dataset.v)});const x=s.querySelector('[data-x]');if(x)x.onclick=()=>f(back)},back);
async function whom0(p,text,o,by=total){if(p.cpu||FAST)return[...o].sort((a,b)=>by(b)-by(a))[0];if(o.length===1)return o[0];return S.players[await ask(p,text,o.map(q=>({t:nameOf(q),s:fm(q.money),v:idx(q)})))]}
/* ブロックカードを持っていたら、攻撃を1回防ぐ */
async function blocked(q){const i=q.cards.indexOf('shield');if(i<0)return false;q.cards.splice(i,1);hud();Snd.fx('land');await say(q,`${nameOf(q)}のブロックカード！\n攻撃を防いだ！`);return true}
async function whom(p,text,o=others(p),by=total){o=o.filter(q=>!(q.away>0));if(!o.length){await say(p,'いまは、相手がだれもいない…。');return null}const q=await whom0(p,text,o,by);return await blocked(q)?null:q}
/* カードを使う。戻り値 {dice:n}|{steps:n}|{land:true}|null */
async function useCard(p,i){const k=p.cards[i];p.used=(p.used||0)+1;const r=await heed(p.cpu&&(['攻','変'].includes(CD[k][2])||k==='cohalt'||k==='codia'),()=>useCard1(p,i));if(r&&r.keep)p.used--;return r}
async function useCard1(p,i){const k=p.cards.splice(i,1)[0];if(k.startsWith('dice')){Snd.rate(1);Snd.play('express')}if(k==='park')Snd.fx('fan');Snd.fx('card');await Promise.all([pop(CD[k][0],'y',1300),say(p,`「${CD[k][0]}」を使った！`)]);hud();
 const c=CF[k]?await CF[k](p):undefined;if(c!==undefined){if(c&&c.keep)p.cards.push(k);return c}
 switch(k){
 case'dice2':return{dice:2};case'dice3':return{dice:3};case'dice4':return{dice:4};
 case'aim':{let n;if(p.cpu||FAST)n=p.aim||ri(8,12);else n=await ask(p,'いくつ進む？ 好きな数を選んでください。',[1,2,3,4,5,6,7,8,9,10,11,12].map(v=>({t:''+v,v})),undefined,'g6');return{steps:n}}
 case'anyw':await fly(p,pick(live().filter(x=>x!==p.node)));return{land:true};
 case'osaka':await fly(p,'梅田');return{land:true};
 case'near':{const d=dist(S.dest);await fly(p,pick(Object.keys(d).filter(x=>d[x]>=2&&d[x]<=8)));return{land:true}}
 case'power':p.power=3;await say(p,'元気いっぱい！\n3か月のあいだ、サイコロが1つ増える。');break;
 case'half':p.half=true;await say(p,'この番に買う物件は、ぜんぶ半額！');break;
 case'candy':await gain(p,ri(3,12)*100*yf(),'おこづかいをもらった！','oba');break;
 case'sasa':p.sasa=true;await say(p,'次の3月の決算は、収益が1.5倍になる。');break;
 case'kanni':if(p.money<0){p.money=0;hud();await say(p,'借金がぜんぶ帳消しになった！')}else await gain(p,500*yf(),'借金がなかったので、\nかわりにお金をもらった。');break;
 case'shiran':if(R()<.5)await gain(p,ri(10,40)*100*yf(),'賭けに勝った！ 大もうけ！');else await gain(p,-ri(10,35)*100*yf(),'賭けに負けた… 大損だ。');break;
 case'nande':{const q=await whom(p,'だれを休みにする？');if(!q)break;q.skip=1;Snd.fx('bad');await say(p,`${nameOf(q)}は、次の番が1回休みになった。`);break}
 case'bochi':{const q=await whom(p,'だれをのろのろにする？');if(!q)break;q.slow=3;await say(q,'足が重い…。\n3か月のあいだ、サイコロの目は2までしか出ない。');break}
 case'osusowake':if(S.sp.p===idx(p)){const q=await whom(p,'だれに押しつける？');if(!q)break;S.sp.p=idx(q);hud();Snd.fx('bad');await say(spk(),`引っこしですぅ。\n${nameOf(q)}はん、よろしゅうに〜。`)}else await gain(p,300*yf(),'スッカラカンがついていなかったので、\nかわりにお金をもらった。');break;
 case'moukari':for(const q of S.players)if(q!==p&&q.money>0){const v=Math.round(q.money*.1);q.money-=v;p.money+=v}hud();Snd.fx('buy');await say(p,'全員から、所持金の1割を集めた！');break;
 case'swap':{const q=await whom(p,'だれと入れ替わる？');if(!q)break;const a=p.node;p.node=q.node;q.node=a;Snd.fx('fly');lookN(p.node);await say(p,`${nameOf(q)}と場所を入れ替わった！`);break}
 case'yose':for(const q of S.players)if(q!==p)q.node=p.node;Snd.fx('fly');await say(p,'全員が、ここに集まった！');break;
 case'urite':{const L=ST[p.node]?PR[p.node].filter(x=>S.own[x.id]!==undefined&&S.own[x.id]!==idx(p)&&x.c<=p.money):[];if(!L.length){p.cards.push(k);await say(p,'ここには、買い取れる相手の物件がない。\nカードは手もとに戻した。');return{keep:true}}let q;if(p.cpu||FAST)q=[...L].sort((a,b)=>b.c-a.c)[0];else q=PM[await sheet(`<h2>どれを買い取る？<span>${fm(p.money)}</span></h2><div id="list">${L.map(x=>`<button class="row" data-v="${x.id}">${pi(x)}<span>${x.n}</span><span class="n">${fm(x.c)}</span><span class="y">${x.y}%</span><span></span></button>`).join('')}</div>`,(s,f)=>s.querySelectorAll('.row').forEach(b=>b.onclick=()=>f(b.dataset.v)))];const o=S.players[S.own[q.id]];o.money+=q.c;p.money-=q.c;S.own[q.id]=idx(p);mapDirty();hud();Snd.fx('buy');await say(p,`「売ってぇな〜」とねばって、\n${nameOf(o)}の「${q.n}」を買い取った！`)}}
 return null}
/* ---------- 動く ---------- */
const anim=(ms,f)=>FAST?(f(1),Promise.resolve()):new Promise(r=>{const t=TOK;let l=performance.now(),el=0;const g=n=>{if(t!==TOK)return;if(PAUSE){l=n;return requestAnimationFrame(g)}el+=Math.max(0,n-l)/spd();l=n;const u=Math.min(1,el/ms);f(u);u<1?requestAnimationFrame(g):r()};requestAnimationFrame(g)});
async function fly(p,to){const a=NODE[p.node],b=NODE[to];hideWin();fit([a,b]);await wait(350);Snd.fx('fly');p.mv=true;p.dir=b.x<a.x?'w':'e';await anim(1100,u=>{const e=u*u*(3-2*u);p.ax=a.x+(b.x-a.x)*e;p.ay=a.y+(b.y-a.y)*e;p.ah=Math.sin(u*Math.PI)*170/Cam.z});p.node=to;p.mv=false;p.dir='s';p.ax=p.ay=undefined;p.ah=0;Snd.fx('land');lookN(to);if(nm(to))await pop(nm(to),'y',800);await touch(p)}
/* スッカラカンのうつし合い */
const touch=p=>heed(cur&&cur.cpu&&S.players.some(q=>!q.cpu&&!(q.away>0)&&q.node===p.node),()=>touch1(p));
async function touch1(p){const i=idx(p);if(S.sp.p<0)return;if(p.away>0)return;const at=S.players.filter(q=>q!==p&&!(q.away>0)&&q.node===p.node);if(!at.length)return;const key=spk();
 if(S.sp.p===i){const q=pick(at);S.sp.p=idx(q);hud();Snd.fx('bad');await say(key,`おっと、${nameOf(q)}はんのほうが\nええ匂いするわ。お引っこしや！`)}
 else if(at.some(q=>idx(q)===S.sp.p)){S.sp.p=i;hud();Snd.fx('bad');await say(key,`${nameOf(p)}はん、つかまえた！\nこれからよろしゅうに〜。`)}}
async function walk(p,path){hideWin();p.mv=true;Snd.fx('horn');const L=$('#left');for(let s=1;s<path.length;s++){const via=NODE[path[s-1]].adj[path[s]],b=NODE[path[s]];p.sea=b.sea||NODE[path[s-1]].sea;if(!FAST){L.hidden=false;L.textContent='あと '+(path.length-s)}
  const D=[0];for(let i=1;i<via.length;i++)D.push(D[i-1]+Math.hypot(via[i][0]-via[i-1][0],via[i][1]-via[i-1][1]));const Z=D[D.length-1];let i=1;
  await anim((70+75*Math.min(4,Z/CELL))*(quickOn()?.72:1),u=>{const d=u*Z;while(i<via.length-1&&D[i]<d)i++;const[x0,y0]=via[i-1],[x1,y1]=via[i],q=Math.min(1,(d-D[i-1])/(D[i]-D[i-1]||1)),dx=x1-x0,dy=y1-y0;p.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'e':'w':dy>0?'s':'n';p.ax=x0+dx*q;p.ay=y0+dy*q;if(!FAST)follow(p.ax,p.ay)});
  Snd.fx('step');p.node=path[s];const tl=S.toll&&S.toll[p.node];if(tl&&tl[0]!==idx(p)&&!(p.guard>0)){const q=S.players[tl[0]],v=Math.round(300*yf());L.hidden=true;await say(p,`${nameOf(q)}の料金所です。\n通行料 ${fm(v)}をはらった。`,FAST?0:1100);await pay(p,q,v);hideWin()}if(S.sp.p>=0&&S.players.some(q=>q!==p&&!(q.away>0)&&q.node===p.node)&&(S.sp.p===idx(p)||S.players[S.sp.p].node===p.node)){L.hidden=true;await touch(p);hideWin()}}
 L.hidden=true;p.mv=false;p.ax=p.ay=undefined;p.dir='s';Snd.fx('land')}
/* ---- サイコロ：本当に転がる立方体。向きは四元数で持ち、止める合図で投げおろして2回はずませる ---- */
const PIPS={1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const Q={ax:(x,y,z,a)=>{const l=Math.hypot(x,y,z),s=Math.sin(a/2)/l;return[Math.cos(a/2),x*s,y*s,z*s]},mul:(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]],
 mix:(a,b,t)=>{let d=a.reduce((s,v,i)=>s+v*b[i],0);if(d<0){b=b.map(v=>-v);d=-d}const w=Math.acos(Math.min(1,d));if(w<1e-4)return b;const s=Math.sin(w),p=Math.sin((1-t)*w)/s,q=Math.sin(t*w)/s;return a.map((v,i)=>v*p+b[i]*q)},
 mat:([w,x,y,z])=>[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),0,2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),0,2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y),0,0,0,0,1]};
const FACE={1:['rotateY(0deg)',[0,0,1]],6:['rotateY(180deg)',[0,0,-1]],3:['rotateY(90deg)',[1,0,0]],4:['rotateY(-90deg)',[-1,0,0]],2:['rotateX(90deg)',[0,-1,0]],5:['rotateX(-90deg)',[0,1,0]]},HP=Math.PI/2;
const TOP={1:[1,0,0,0],6:Q.ax(0,1,0,Math.PI),3:Q.ax(0,1,0,-HP),4:Q.ax(0,1,0,HP),2:Q.ax(1,0,0,-HP),5:Q.ax(1,0,0,HP)};
function throwDice(el,n){el.className=n>2?'many':'';el.innerHTML=Array.from({length:n},()=>`<div class="dz"><div class="sh"></div><div class="cube">${Object.entries(FACE).map(([v,[t]])=>`<b style="transform:${t} translateZ(calc(var(--s)*.485))"></b><div class="o${v}" data-f="${v}" style="transform:${t} translateZ(calc(var(--s)*.5))">${[...Array(9)].map((_,i)=>PIPS[v].includes(i)?'<u></u>':'<s></s>').join('')}</div>`).join('')}</div></div>`).join('');el.hidden=false;
 const D=[...el.querySelectorAll('.dz')].map((z,i)=>({z,c:z.querySelector('.cube'),sh:z.querySelector('.sh'),f:[...z.querySelectorAll('[data-f]')],q:Q.mul(Q.ax(R()-.5,R()-.5,R(),R()*6),[1,0,0,0]),w:[.8+R()*.5,(i%2?-1:1)*(.7+R()*.6),.35*(R()-.5)],p:R()*6,i}));
 const t0=performance.now();let last=t0,fin=null,alive=true;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const put=(d,q,h,x)=>{const m=Q.mat(q);d.c.style.transform=`translate(${x*100}%,${-h*100}%) matrix3d(${m.map(v=>v.toFixed(5)).join()})`;for(const e of d.f){const v=FACE[e.dataset.f][1],nx=m[0]*v[0]+m[4]*v[1]+m[8]*v[2],ny=m[1]*v[0]+m[5]*v[1]+m[9]*v[2],nz=m[2]*v[0]+m[6]*v[1]+m[10]*v[2];e.style.setProperty('--d',Math.max(0,Math.min(.5,.5-Math.max(0,nz)*.5+ny*.12+nx*.05)).toFixed(3))}const k=Math.max(.35,1-h*.42);d.sh.style.transform=`translateX(${x*100}%) scale(${k})`;d.sh.style.opacity=k*k};
 // 高さ：落ちて、はずんで、もう一度小さくはずむ
 const fall=(u,H)=>u<.36?H*(1-(u/.36)**2):u<.68?.42*4*((u-.36)/.32)*(1-(u-.36)/.32):u<.88?.12*4*((u-.68)/.2)*(1-(u-.68)/.2):0;
 const tick=now=>{if(!alive)return;const dt=Math.min(.05,(now-last)/1000);last=now;const T=(now-t0)/1000;
  if(!fin)for(const d of D){const s=Math.min(1,T/.32),a=11.5;d.q=Q.mul(Q.ax(...d.w,a*dt),d.q);d.h=(.55+.1*Math.sin(T*6+d.p))*(1-(1-s)**3)-(1-s)*3;put(d,d.q,d.h,0)}
  else{let all=true;for(const d of D){const u=Math.min(1,(now-fin.t-d.i*70)/fin.ms),v=Math.max(0,u),e=1-(1-Math.min(1,v/.9))**2.6;if(u<1)all=false;const q=Q.mul(Q.ax(...d.w,-(1-e)*Math.PI*2),Q.mix(d.q0,d.q1,e))/* 回っていた向きのまま、1回転ぶん進みながら止まる */;put(d,q,fall(v,d.h0),(1-e)*d.x0);for(const[k,b]of[[0,.36],[1,.68]])if(v>=b&&!d.hit[k]){d.hit[k]=1;Snd.fx('clack')}}if(all){alive=false;fin.done()}}
  requestAnimationFrame(tick)};requestAnimationFrame(tick);
 return{kill(){alive=false;el.hidden=true},stop(v){return new Promise(r=>{D.forEach((d,i)=>{d.q0=d.q;d.h0=d.h||.5;d.x0=0;d.hit=[0,0];/* 机を上から見おろす画角。出目は上を向いた面 */d.q1=Q.mul(Q.ax(1,0,0,.62),Q.mul(Q.ax(0,0,1,(i%2?1:-1)*(.2+R()*.3)),TOP[v[i]]))});fin={t:performance.now(),ms:still?1:Math.max(260,980*Math.min(1,spd())),done:r}})}}}
/* 目的地に手が届くときだけ、ぴったりの目がほんの少し出やすい（はずれのうち、12回に1回を当たりに変える）。社長みんな同じ */
const NUDGE=1/12;
function nudge(p,v,min,max){const n=v.length;if(!S.dest||dist(S.dest)[p.node]>n*max||p.node===S.dest)return v;const ok={},hit=s=>ok[s]??(ok[s]=reach(p.node,s,S.loose?S.dest:null).has(S.dest)),sum=a=>a.reduce((x,y)=>x+y);if(hit(sum(v))||R()>=NUDGE)return v;for(let i=0;i<150;i++){const w=v.map(()=>ri(min,max));if(hit(sum(w)))return w}return v}
async function roll(p,n,unit=' マス！',aim,undo){const max=p.slow>0?2:6,min=p.high>0&&!(p.slow>0)?4:1;let v=[...Array(n)].map(()=>ri(min,max));if(aim)v=nudge(p,v,min,max);p.rv=v;if(FAST)return v.reduce((a,b)=>a+b);const el=$('#dice'),t=TOK,D=throwDice(el,n);Snd.fx('dice');
 if(p.cpu){hideWin();await wait(quickOn()?420:650)}else{setWin(p,'');$('#opts').innerHTML='';$('#txt').textContent='決定で、サイコロを止めます。\n上の面の数だけ進みます。';const no=await new Promise(r=>{const fin=v=>{adv=null;backFn=null;$('#opts').innerHTML='';$('#next').hidden=true;r(v)};adv=()=>fin(0);$('#next').hidden=false;
  if(undo){const o=$('#opts'),mk=(t,c,f)=>{const b=document.createElement('button');b.className='it '+c;b.innerHTML=t;b.onclick=f;o.append(b);return b};o.className='box one gh';const b=mk('サイコロを止める','',()=>adv&&adv());mk(BK.replace('もどる','メニューにもどる'),'bk',()=>backFn&&backFn());backFn=()=>{Snd.fx('no');fin(1)};b.focus({preventScroll:true})}});if(no&&t===TOK){D.kill();return null}}
 if(t!==TOK){D.kill();return NEVER}await D.stop(v);if(t!==TOK){D.kill();return NEVER}const s=v.reduce((a,b)=>a+b);await wait(quickOn()?60:260);Snd.fx('land');await pop(s+unit,'y hi',quickOn()?620:750);D.kill();return s}
/* CPUの行き先の好み */
const DM=['b','r'];const bM=[0,.6,.6,.8,1,1.2,1.6,2.2,2.6,1.6,1.2,1,.7],rM=[0,2.6,2.6,1.6,1,.8,.6,.5,.4,.8,1,1.4,2.2];
function value(p,id,path){const d=dist(S.dest)[id];if(id===S.dest)return 1000;let v=-d*(S.sp.p===idx(p)?1.1:.9);const o=NODE[id],t=sq(o.t);if(S.trap&&S.trap[id]!==undefined&&S.trap[id]!==idx(p))v-=6;if(t==='b')v+=.5+bM[S.m]*.4;if(t==='r')v-=1+rM[S.m]*.9;if(o.t==='y')v+=p.cards.length<8?1.6:.2;if(o.t==='s')v+=p.money>4000?1.2:.2;
 if(o.t==='st'){const a=PR[id].filter(x=>S.own[x.id]===undefined&&x.c<=p.money);if(a.length)v+=Math.min(3.2,1+a.reduce((s,x)=>s+x.c*x.y/100,0)/2500);if(!p.st.includes(id))v+=.7;if(a.length&&!PR[id].some(x=>S.own[x.id]===idx(p))&&rgCount(RGOF[id],idx(p)))v+=.8}
 if(S.sp.p>=0)for(const s of path.slice(1))for(const q of S.players)if(q!==p&&!(q.away>0)&&q.node===s){if(S.sp.p===idx(p)){v+=14}else if(S.sp.p===idx(q))v-=16}return v}
async function choose(p,n){const map=reach(p.node,n,S.loose?S.dest:null);const L=[...map.keys()].sort((a,b)=>value(p,b,map.get(b))-value(p,a,map.get(a)));
 if(p.cpu||FAST){if(!FAST){if(!quickOn())fit([NODE[p.node],NODE[L[0]]]);await wait(quickOn()?60:420)}return map.get(L[0])}
 lookN(p.node,Cam.base*.86);const t=TOK;const KH=k=>`<i class="kh">${k}</i>`,see=()=>{const o=NODE[picks.path&&picks.at?picks.at:picks.cur];look(o.x,o.y,Cam.all?Cam.base*.86:Cam.free?Cam.z:Cam.tz)};
 return new Promise(r=>{const show=()=>{if(picks.mid){$('#txt').textContent=wide?`${W&&W.length>1?'あと':''}${picks.left}マス${W&&W.length>1?'':'進めます'}。目的地まで${dist(S.dest)[picks.at]}マス\n矢印をさわるか、十字キーで1マスずつ進めます。`:`${W&&W.length>1?'あと':''}${picks.left}マス${W&&W.length>1?'':'進めます'}。\n赤い矢印をさわると、1マスずつ進みます。`;return}const o=NODE[picks.cur],d=dist(S.dest)[picks.cur];const T={b:'青マス：お金がもらえる',r:'赤マス：お金をとられる',y:'黄マス：カードがもらえる',s:'紫マス：カードのお店'};let s=o.t==='st'?`${nm(o.id)}駅（${coTxt(o.id)||'鉄道のない町'}）\n物件の空き ${PR[o.id].filter(x=>S.own[x.id]===undefined).length}/${PR[o.id].length}`:T[sq(o.t)];const sh=(picks.path||map.get(picks.cur)).length-1<n&&picks.cur!==S.dest;$('#txt').textContent=`${W?'ここでいいですか？':wide?'ここへ行く？　十字キーで、ほかの所もえらべます。':'ここへ行く？'}\n${s}（目的地まで${d}マス）${sh?'\n行き止まりなので、ここで止まります。':''}`};
  const done=()=>{if(t!==TOK)return;if(picks.mid)return W.length>1?finish():cyc(1);const q=picks.path||map.get(picks.cur);picks=null;backFn=null;$('#opts').innerHTML='';Snd.fx('ok');r(q)};
  const ub=document.createElement('button');ub.className='it bk';ub.innerHTML=BK.replace('もどる','1マスもどる');ub.hidden=true;ub.onclick=()=>{back1();const f=$('#opts .it');f&&f.focus({preventScroll:true})};const nb=document.createElement('button');nb.className='it';nb.onclick=()=>{cyc(1);const f=$('#opts .it');f&&f.focus({preventScroll:true})};
  const back1=()=>{if(W&&W.length>1)go('<');else if(!W&&can('',p.node,n)){Snd.fx('no');W=[p.node];put()}};
  /* 十字キー：電車を、線路にそって1マスずつ進める。反対を押すと1マスもどる。曲がり角は、押しつづけていれば曲がる */
  const stop=S.loose?S.dest:null,ok={},can=(pv,c,m)=>{if(!m||c===stop&&pv)return true;const k=pv+'|'+c+'|'+m;return ok[k]??(ok[k]=Object.keys(NODE[c].adj).some(q=>q!==pv&&can(c,q,m-1)))};let W=null;
  const endd=()=>W&&W.length>1&&(W.length-1===n||W[W.length-1]===stop),left=()=>n-(W.length-1);
  const dirTo=(a,c,dx,dy)=>{const P=NODE[a].adj[c],q=P.find(z=>Math.hypot(z[0]-P[0][0],z[1]-P[0][1])>16)||P[P.length-1],x=q[0]-P[0][0],y=q[1]-P[0][1];return(x*dx+y*dy)/(Math.hypot(x,y)||1)};
  const fw=(c,pv,k)=>k<n&&!(c===stop&&pv)?Object.keys(NODE[c].adj).filter(q=>q!==pv&&can(c,q,n-k-1)):[],arrow=(a,c,u)=>{const P=NODE[a].adj[c];let L=40;for(let i=1;i<P.length;i++){const x=P[i][0]-P[i-1][0],y=P[i][1]-P[i-1][1],l=Math.hypot(x,y);if(l>=L||i===P.length-1)return{x:P[i-1][0]+x*Math.min(1,L/(l||1)),y:P[i-1][1]+y*Math.min(1,L/(l||1)),a:Math.atan2(y*TILT,x),to:c,u};L-=l}};
  const lab=()=>{const f=$('#opts .it');if(!f)return;const at0=W&&W.length<2;f.innerHTML=at0?'いける駅をさがす'+KH('R'):picks.mid?'おまかせ':'ここに行く';nb.hidden=!!at0;nb.innerHTML=(W?'さがす':'つぎの候補')+KH('R');ub.innerHTML=BK.replace('もどる',W?'1マスもどる':'やりなおす');if(!$('#opts').contains(document.activeElement))f.focus({preventScroll:true})};
  /* いまの位置から進める先（と、もどる先）の矢印 */
  const arrows=()=>{const V=W||[p.node],c=V[V.length-1],pv=V[V.length-2]||'';picks.st=c;picks.rest=n-(V.length-1);picks.ar=can('',p.node,n)?[...fw(c,pv,V.length-1).map(q=>arrow(c,q)),...(pv?[arrow(c,pv,1)]:[])]:[];ub.hidden=W?W.length<2:!can('',p.node,n)};
  const go=t=>{const V=W||[p.node];W=t==='<'?V.slice(0,-1):[...V,t];Snd.fx(endd()?'ok':'cur');put()};
  const put=()=>{picks.path=W;picks.mid=!!W&&!endd();picks.at=W?W[W.length-1]:null;picks.left=W?left():0;if(W&&!picks.mid)picks.cur=picks.at;show();arrows();lab();see()},plain=k=>{W=null;picks.path=undefined;picks.mid=false;picks.cur=k;picks.at=null;Snd.fx('cur');show();arrows();lab()};
  const near=()=>{const G=dist(S.dest);return[...map.keys()].sort((a,b)=>G[a]-G[b])};
  const mv=(dx,dy)=>{if(!W){const a=NODE[picks.cur];let b=null;for(const id of map.keys()){if(id===picks.cur)continue;const q=NODE[id],x=q.x-a.x,y=q.y-a.y,al=x*dx+y*dy;if(al<=4)continue;const s=al+(Math.abs(x*dy)+Math.abs(y*dx))*1.7;if(!b||s<b[0])b=[s,id]}if(b){plain(b[1]);see()}return}const V=W||[p.node],c=V[V.length-1],pv=V[V.length-2]||'';const F=fw(c,pv,V.length-1);
   let t=null,s=.5;for(const q of F){const v=dirTo(c,q,dx,dy);if(v>s){s=v;t=q}}const bk=pv?dirTo(c,pv,dx,dy):-1;if(pv&&bk>s)t='<';if(!t&&F.length===1&&dirTo(c,F[0],dx,dy)>-.35&&bk<.3)t=F[0];if(!t)return;
   go(t)};
  /* L・R：行ける所を、目的地に近い順に切りかえる */
  const cyc=d=>{const K=near(),i=K.indexOf(picks.cur);plain(K[W?0:(i+(d<0?-1:1)+K.length)%K.length]);see()};
  /* 途中で決定を押したら、そこから先のいちばんよい所まで、道をのばす */
  const finish=()=>{const go=(pv,c,m,t,bad)=>{if(c===t&&(!m||c===stop&&pv))return[c];if(!m||c===stop&&pv)return null;const k=pv+'|'+c+'|'+m;if(bad.has(k))return null;for(const q of Object.keys(NODE[c].adj))if(q!==pv){const z=go(c,q,m-1,t,bad);if(z)return[c,...z]}bad.add(k);return null};for(const t of L){const z=go(W[W.length-2]||'',W[W.length-1],left(),t,new Set);if(z){W=[...W.slice(0,-1),...z];Snd.fx('cur');return put()}}};
  picks={map,cur:L[0],mv,done,cyc,gd:dist(S.dest),ch:p.ch,tap(x,y){const R0=30/Math.min(1,Cam.z);let a=null;for(const q of picks.ar||[]){const o=NODE[q.to],d=Math.min(Math.hypot(q.x-x,q.y-y),Math.hypot(o.x-x,o.y-y)-6);if(d<R0&&(!a||d<a[0]))a=[d,q]}if(a&&!(a[1].to===picks.cur&&!picks.mid&&!W))return go(a[1].u?'<':a[1].to);
   let b=null;for(const id of map.keys()){const o=NODE[id],d=Math.hypot(o.x-x,o.y-y);if(d<46/Math.min(1,Cam.z)&&(!b||d<b[0]))b=[d,id]}if(!b)return;if(b[1]===picks.cur&&!picks.mid)return done();plain(b[1]);if(!$('#opts').contains(document.activeElement))$('#opts .it').focus({preventScroll:true})}};
  setWin(p,'');$('#opts').innerHTML='';const b=document.createElement('button');b.className='it';b.textContent='ここに行く';b.onclick=done;$('#opts').className='box one gh';$('#opts').append(b,nb,ub);backFn=back1;b.focus({preventScroll:true});if(can('',p.node,n)){W=[p.node];put()}else{show();arrows();lab();setTimeout(()=>picks&&see(),60)}})}
/* ---------- 物件 ---------- */
const pr1=(p,x)=>p.half?Math.round(x.c/2):p.sale>0?Math.round(x.c*p.sale/10)*10:x.c;
function rows(id,sel,p){return PR[id].map(x=>{const o=S.own[x.id],w=o===undefined?null:S.players[o],c=p?pr1(p,x):x.c,q=sel&&sel.has(x.id);return`<button class="row${w?' own':''}${q?' sel':''}" ${w?`style="--c:${CH[w.ch].d}"`:''} data-v="${x.id}" ${w?'data-own':''}>${pi(x)}<span>${x.n}<small>${x.far?'秘境の名物':GENRE[x.k]}</small></span><span class="n">${fm(c)}</span><span class="y">${x.y}%</span><span class="o">${w?esc(w.name):q?'✓ 買う':sel?'えらぶ':'空き'}</span></button>`}).join('')}
async function buy(p,id){const free=()=>PR[id].filter(x=>S.own[x.id]===undefined),cost=x=>pr1(p,x);if(!free().length){await say(p,`${nm(id)}の物件は、もうぜんぶ売り切れです。`);return}
 if(!free().some(x=>cost(x)<=p.money)){await say(p,`${nm(id)}の物件を買いたいけれど、\nお金が足りない…。`);return}
 let got=[];const take=x=>{p.money-=cost(x);S.own[x.id]=idx(p);got.push(x)};
 if(p.cpu||FAST){const keep=S.m>=2&&S.m<=3?0:Math.min(p.money*.15,3000*yf());for(const x of free().sort((a,b)=>b.y-a.y||a.c-b.c))if(cost(x)<=p.money-keep)take(x)}
 else{setWin(p,'');$('#opts').innerHTML='';const sel=new Set();await sheet(`<div id="mbar"><span>${esc(nameOf(p))}</span><span id="mon"></span></div><h2>${nm(id)}の物件<span>${rgLine(id,idx(p))}</span></h2><div id="list"></div><div id="foot"><button class="btn go" id="bbuy">買う</button><button class="btn" id="ball">買えるだけえらぶ</button><button class="btn" id="bno">やめとく</button></div>`,(s,f)=>{const draw=foc=>{s.querySelector('#list').innerHTML=rows(id,sel,p);const c=[...sel].reduce((a,k)=>a+cost(PM[k]),0);s.querySelector('#mon').textContent='持ち金　'+fm(p.money-c);const all=PR[id].every(x=>sel.has(x.id)||S.own[x.id]===idx(p));$('#txt').textContent=sel.size?`${sel.size}件で ${fm(c)}です。${all?'\nこれで独占！ 収益が2倍になります！':''}`:'どれを買う？ ％は、3月の決算でもらえる収益の割合です。\n駅の物件をぜんぶ持てば、独占で2倍！';s.querySelector('#bbuy').disabled=!sel.size;
   s.querySelectorAll('.row').forEach(b=>b.onclick=()=>{const x=PM[b.dataset.v];if('own'in b.dataset){Snd.fx('no');return}if(sel.has(x.id))sel.delete(x.id);else if(cost(x)<=p.money-c)sel.add(x.id);else{Snd.fx('no');return}Snd.fx('cur');draw(x.id)});if(foc){const e=s.querySelector(`[data-v="${foc}"]`);e&&e.focus({preventScroll:true})}};draw();
   s.querySelector('#bbuy').onclick=()=>{[...sel].forEach(k=>take(PM[k]));f(1)};s.querySelector('#ball').onclick=()=>{sel.clear();let m=p.money;for(const x of free().sort((a,b)=>b.y-a.y||a.c-b.c))if(cost(x)<=m){sel.add(x.id);m-=cost(x)}Snd.fx('cur');draw();const g=s.querySelector('#bbuy');if(!g.disabled)g.focus()};s.querySelector('#bno').onclick=()=>f(0)},0)}
 if(got.length){mapDirty();hud();Snd.fx('buy');const mono=PR[id].every(x=>S.own[x.id]===idx(p));await say(p,got.length===1?`「${got[0].n}」を買いました！`:`「${got[0].n}」など${got.length}件を買いました！`);if(mono){monoFx(id,p.ch);Snd.fx('fan');Snd.duck();await Promise.all([pop('独占！','y',1200),say(p,`${nm(id)}の物件をぜんぶ独占しました！\n収益が2倍になります！`)])}await regions()}}
/* ---------- 止まったマス ---------- */
const STAMP={5:1000,10:2500,20:6000,30:10000,40:15000,50:20000,75:40000,100:80000,150:150000,200:250000,300:500000,419:3000000};
async function land(p){const o=NODE[p.node],t=sq(o.t);if(o.id===S.dest)await arrive(p);
 if(S.trap&&S.trap[o.id]!==undefined&&S.trap[o.id]!==idx(p)){const q=S.players[S.trap[o.id]];delete S.trap[o.id];p.skip=1;Snd.fx('bad');const v=p.guard>0?0:Math.round(500*yf());await say(p,`うわっ、落とし穴！\n${nameOf(q)}のしわざだ。次の番は1回休み。${v?'落とした'+fm(v)+'も取られた。':''}`);if(v)await pay(p,q,v)}
 if(t==='b'){const v=ri(4,20)*50*bM[S.m]*yf();await slot(v,1);await gain(p,Math.max(50,Math.round(v/10)*10),pick(['道でお金をひろった！\nちゃんと届けたら、お礼をもらいました。','商店街の福引きで大当たり！','たこ焼きがよく売れました！','いい取引ができました！']))}
 else if(t==='r'){const v=ri(4,18)*50*rM[S.m]*yf();await slot(v,0);await gain(p,-Math.max(50,Math.round(v/10)*10),pick(['車両の修理代がかかりました…。','みんなにおごることになりました。とほほ。','暖房代が、たいへんなことに！','傘を忘れて買いなおし。これで何本目？']))}
 else if(o.t==='y')await getCard(p,drawCard());
 else if(o.t==='s')await shop(p);
 else{const id=o.id;if(!p.st.includes(id)){p.st.push(id);Snd.fx('stamp');const n=p.st.length;if(ST[id][2]&&!quickOn())await say(p,`${nm(id)}のスタンプをゲット！（${n}/${live().length}駅）\n${ST[id][2]}`);else await pop(`${nm(id)}　${n}駅め`,'y',750);const M=STAMP[n];if(M){Snd.fx('fan');Snd.duck();await gain(p,M*yf(),`スタンプが${n}駅ぶん集まった！\nごほうびです！`)}}await tickSt(p,id);await buy(p,id);if(id==='ユニバーサルシティ'&&p.pk!==S.y){p.pk=S.y;Snd.fx('fan');await say('oba','駅前で、いいものを配っていました！\n年に1回だけの、特別なきっぷです。');await getCard(p,'park','oba')}}
 p.half=false}
async function slot(v,up){if(FAST||auto()&&S.speed<1||quickOn())return;const e=$('#pop');e.className='dela '+(up?'g':'b');e.hidden=false;for(let i=0;i<9;i++){e.innerHTML=fl((up?'＋':'−')+fm(Math.max(10,Math.round(v*(.3+R()*1.6)/10)*10)));Snd.fx('slot');await wait(65)}e.hidden=true}
async function shop(p){if(!p.cpu&&!FAST)Snd.play('shop');await shop2(p);Snd.play(S.sp.p===idx(p)?spTune():tune())}
async function shop2(p){const L=[],c=k=>Math.round(CD[k][3]*(p.half?.5:1)*(.5+.5*yf())/10)*10;while(L.length<4){const k=drawCard();if(!L.includes(k))L.push(k)};if(p.cpu||FAST){const k=L.filter(k=>c(k)<p.money*.3&&p.cards.length<7).sort((a,b)=>c(b)-c(a))[0];if(k){p.money-=c(k);hud();await say('oba',`ありがとうございます！\n${nameOf(p)}に「${CD[k][0]}」が売れました。`);p.cards.push(k)}else await say('oba','今日は見るだけですね。\nまたどうぞ〜。');return}
 await scene({img:'shop',t:'カードのお店',who:'oba',x:'いらっしゃい！ カードのお店です。\n飴ちゃんもどうぞ！'});const v=await sheet(`<h2>カードのお店<span>持ち金 ${fm(p.money)}</span></h2><div id="list">${L.map((k,i)=>`<button class="row card" data-v="${i}" ${c(k)>p.money?'disabled':''}>${kcard(k)}<span>${CD[k][0]}<small>${CD[k][1]}</small></span><span class="n">${fm(c(k))}</span></button>`).join('')}</div><div id="foot"><button class="btn" data-x>買わない</button></div>`,(s,f)=>{s.querySelectorAll('.row').forEach(b=>b.onclick=()=>f(+b.dataset.v));s.querySelector('[data-x]').onclick=()=>f(-1)},-1);
 if(v>=0){p.money-=c(L[v]);hud();Snd.fx('buy');await getCard(p,L[v],'oba')}else await gain(p,100,'買わないの？ それなら飴ちゃんだけどうぞ。\n100万円も入っているけど、気にしないで。','oba')}
/* ---------- 目的地 ---------- */
async function arrive(p){const d=dist(S.dest),v=Math.round((ri(80,160)*100)*(1+.45*(S.y-1))*(S.dm||1)*(S.fin?1.5:1));p.goal++;Snd.rate(1);Snd.duck(.02,2.2);Snd.fx('fan');Snd.play('goal');await arriveScene(p);MD='j';await say(p,`やった！ 援助金 ${fm(v)}！\n${CH[p.ch].l}`);MD='n';if(!FAST)arriveEnd();await gain(p,v);
 const fq=others(p),far=(fq.length?fq:S.players.filter(q=>q!==p)).sort((a,b)=>d[b.node]-d[a.node]);const m=far.filter(q=>d[q.node]===d[far[0].node]);const q=pick(m);const was=S.sp.p;S.sp.p=idx(q);hud();Snd.fx('bad');lookN(q.node);
 await say(spk(),was===idx(q)?`また${nameOf(q)}はんでっか。\n気ぃ合いますなあ、離れまへんで〜。`:`いちばん遠いんは…${nameOf(q)}はん！\n今日からいっしょに、すっからかんや〜。`);Snd.play(tune());await newDest();lookN(p.node)}
/* 目的地までの遠さは、近い・中くらい・遠いをまぜる。遠いほど、着いたときの援助金が大きい */
const BAND=[[7,16,3,1],[16,28,4,1.2],[28,55,3,1.7]];
async function newDest(){const ds=S.players.map(p=>({...dist(p.node)})),k=S.dice>1?1:.65,avg=i=>ds.reduce((a,d)=>a+d[i],0)/ds.length,F=live().filter(i=>i!==S.dest&&ds.every(d=>d[i]>=5)),L=BAND.map(([a,b])=>F.filter(i=>{const v=avg(i)/k;return v>=a&&v<b})),w=BAND.map((q,i)=>L[i].length?q[2]*(i===S.db?.4:1):0);
 let u=R()*w.reduce((a,b)=>a+b,0),n=w.findIndex(v=>(u-=v)<0);if(n<0)n=0;const to=pick(L[n].length?L[n]:F.length?F:live().filter(i=>i!==S.dest));S.db=n;S.dm=BAND[n][3];
 if(!FAST){hideWin();S.dest=null;goal=null;hud();fitAll();const e=$('#pop');e.className='dela y';e.hidden=false;for(let i=0;i<15;i++){e.innerHTML=fl(nm(pick(live())));Snd.fx('slot');await wait(50+i*9)}e.hidden=true}
 S.dest=goal=to;hud();Snd.fx('horn');lookN(to);await say(null,`次の目的地は「${nm(to)}」！${ST[to][2]?'\n'+ST[to][2]:''}`);if(n===2)await say(null,`今回は、平均${Math.round(avg(to))}マスの遠出です。\nそのぶん、援助金は${S.dm}倍！`)}
/* ---------- スッカラカンのしわざ ---------- */
async function calm(p){S.sp.big=0;S.sp.k=null;S.sp.mo=0;hud();Snd.play('broke');await say('suka','…あれ？ ワイ、何してましたん？\nすんまへんなあ、おほほ。')}
async function morph(p){const s=S.sp;s.mo=0;const sc_=$('#scene');const k=s.k=(()=>{let t=R();for(const[n,w]of[['dosuka',.42],['maki',.2],['kaze',.2],['chibi',.18]])if((t-=w)<0)return n;return'dosuka'})();s.big=k==='dosuka'?ri(3,4):ri(2,3);hud();Snd.play(spTune());Snd.fx('bad');buzz(p,600);sc_.style.removeProperty('--g');
  await scene({img:'t_'+k,fx:k==='dosuka'?'quake':'',s:'へ、変身した！',who:k,...{dosuka:{t:'ドスッカラカン',a:'dosuka',x:'財布も口座も、ぜぇんぶ空にしたる！\n覚悟しいやああ！'},maki:{t:'ばらまキング',a:'maki',x:'金は天下の回りもの！\n社長はんの金、みなさんに配りまっせ〜！'},kaze:{t:'とばしカン',a:'kaze',x:'旅はええでっせ〜。\n毎月、知らん町までふっとばしたる！'},chibi:{t:'ちびスッカラカン',a:'chibi',x:'ちっちゃくなってもうた。\n小銭しか食べられまへん…。'}}[k]});}
async function curse(p){const s=S.sp;s.mo++;p.spm++;const mine=Object.keys(S.own).filter(k=>S.own[k]===idx(p)).map(k=>PM[k]);
 // 変身は、とりつき月数（到着しても戻らない）がたまるほど起きやすい
 if(!s.big&&s.mo>=3){const c=Math.min(.6,(s.mo-2)*.06);if(R()<c){await brew(p,true);await morph(p);return}/* 変身しない月にも、きざしだけ出ることがある */if(R()<c*1.1){await brew(p,false);Snd.play(spTune())}}
 if(s.big&&s.k&&s.k!=='dosuka'){const o=S.players.filter(q=>q!==p);
  if(s.k==='maki'){const v=Math.round(Math.max(600*yf(),p.money*.15)/o.length/10)*10;if(!(p.guard>0))await gobble('maki','share',p,[],-v*o.length);o.forEach(q=>q.money+=v);await gain(p,-v*o.length,`そーれ、福のおすそわけや〜！\nほかの社長に${fm(v)}ずつ配りました！`,'maki')}
  else if(s.k==='kaze'){await say('kaze','ほな今月も行きまっせ。\nびゅううううん！');const d=dist(S.dest);await fly(p,pick(live().filter(k=>d[k]>=18&&d[k]<=40))||far_(p.node))}
  else{const v=-Math.round(ri(5,20)*10*yf());if(!(p.guard>0))await gobble('chibi','eat',p,[],v);await gain(p,v,'ぽりぽり…。\n小銭だけもろときますわ。','chibi')}
  if(--s.big<=0)await calm(p);return}
 if(s.big){const r=R();if(r<.42){const n=ri(8,30)*(p.money>30000?1:.6);const v=-Math.round(Math.max(1500*yf()*n/10,p.money*.3)/10)*10;if(!(p.guard>0))await gobble('dosuka','eat',p,[],v);await gain(p,v,'空っぽがいちばん美しいんや！\n持ち金をごっそり吸いこんだるで！','dosuka')}
  else if(r<.7&&mine.length){const L=[...mine].sort(()=>R()-.5).slice(0,ri(1,Math.min(3,mine.length)));await gobble('dosuka','eat',p,L);L.forEach(x=>delete S.own[x.id]);mapDirty();hud();Snd.fx('bad');await say('dosuka',`「${L[0].n}」${L.length>1?`など${L.length}件`:''}の権利書、\nのみこんでもうた！ もう戻らへんで！`)}
  else if(r<.85&&p.cards.length){await gobble('dosuka','eat',p,p.cards.slice(0,8));p.cards=[];hud();Snd.fx('bad');await say('dosuka','カードをぜぇんぶ食べたった！\nうまい！ 次や次！')}
  else{await say('dosuka','はしっこまで飛んでけええ！');await gobble('dosuka','kick',p);await fly(p,pick(['能勢','多奈川','千早赤阪','島本','夢洲','天見','山中渓'].filter(k=>k!==S.dest&&isLive(k)))||far_(p.node))}
  if(--s.big<=0)await calm(p);return}
 const r=R();if(r<.36){const v=-Math.max(100,Math.round((R()*.13+.05)*Math.max(p.money,2000*yf())/10)*10);if(!(p.guard>0))await gobble('suka','spill',p,[],v);await gain(p,v,pick(['社長はんの小銭、\n飲みこんでしまいましたわ。','口が閉まらへんもんで、\nお金がぽろぽろ落ちますねん。','自販機の下に、\nようけ落としてしもた〜。']),'suka')}
 else if(r<.58){const it=pick([['金ぴかの信楽焼たぬき',1200],['1分の1たこ焼き模型',600],['しゃべる巨大まねき猫',1500],['片方だけのくつ下100足',400],['関空まで届く、のびるマジックハンド',900]]);const v=Math.round(it[1]*yf());await gain(p,-v,`社長はんのために\n「${it[0]}」を${fm(v)}で買うときました！`,'suka')}
 else if(r<.74&&p.cards.length){const k=p.cards.splice(ri(0,p.cards.length-1),1)[0];await gobble('suka','nose',p,[k]);hud();await say('suka',`「${CD[k][0]}」で鼻かんで\n捨ててしまいましたわ〜。`)}
 else if(r<.88&&mine.length){const x=pick(mine);delete S.own[x.id];p.money+=Math.round(x.c/2);mapDirty();hud();Snd.fx('lose');await say('suka',`${nm(x.st)}の「${x.n}」、\n半額で売っときましたで。ええことしたわ〜。`)}
 else if(r<.95)await say('suka','今日はなんもしまへん。\n口がからっから、すっからかんや〜。');
 else await gain(p,300*yf(),'あっ、口の奥からお金が出てきた。\n…あげますわ。ないしょやで。','suka')}
/* ---------- できごと ---------- */
async function news(must){const own=k=>{const r=S.players.map(()=>0);for(const id in S.own)if(PM[id].k===k)r[S.own[id]]+=PM[id].c;return r};const L=[
 ['食','takoyaki','粉もんブーム到来！','食べもの物件を持つ社長に、\n価格の1割の臨時収入！',.1],['観','ferris','観光客が押しよせています！','観光物件を持つ社長に、\n価格の5分の臨時収入！',.05],['工','brick','町工場の技術が世界で大評判！','工業物件を持つ社長に、\n価格の5分の臨時収入！',.05],['農','grape','豊作です！ 野菜も果物もぴかぴか！','農業物件を持つ社長に、\n価格の2割の臨時収入！',.2],['農','mountain','大きな台風が通りすぎた…','農業物件を持つ社長に、\n価格の2割の損害です。',-.2],['観','ship','大雨で観光地がガラガラ…','観光物件を持つ社長に、\n価格の3分の損害です。',-.03]];
 const r=R();if(r<.22){const v=Math.round(500*yf());S.players.forEach(p=>p.money+=v);hud();Snd.fx('fan');await scene({img:'n_baseball',t:'地元球団が優勝！',s:'号外！ 号外！',a:'baseball',side:['beer','beer'],who:'news',x:`大阪じゅうがお祭りさわぎ！\n全員に${fm(v)}のご祝儀が出ました！`});return}
 if(r<.36){const p=[...S.players].sort((a,b)=>total(a)-total(b))[0];await scene({img:'n_oba',t:'おばちゃん登場',s:'ちょっとそこの社長！',a:'oba',side:['cards','cards'],who:'oba',x:`${nameOf(p)}、いま最下位ね。\nこれを使って！ 遠慮しないで！`});await getCard(p,pick(['dice3','dice4','near','moukari','power','sasa']),'oba');return}
 const O=L.filter(e=>own(e[0]).some(v=>v>0));if(!O.length)return must?news(1):0;const e=pick(O),a=own(e[0]);await scene({img:'n_'+e[1],t:e[2],s:'なにわ新聞',a:e[1],side:['news','news'],who:'news',x:e[3]});for(const[i,v]of a.entries())if(v){const p=S.players[i];await gain(p,Math.round(v*e[4]),e[4]>0?'これはうれしい臨時収入！':'大きな損をしました…。')}}
/* 会場の駅がまだない年は、近くの駅でひらく */
const venue=()=>{const v=fe()[0],o=NODE[v];return isLive(v)?v:live().reduce((a,k)=>Math.hypot(NODE[k].x-o.x,NODE[k].y-o.y)<Math.hypot(NODE[a].x-o.x,NODE[a].y-o.y)?k:a)};
async function festa(){cur=null;const nm1=S.m%12+1;S.fe={m:S.m,i:S.fn&&S.fn.m===S.m?S.fn.i:fePick(S.m)};S.fn={m:nm1,i:fePick(nm1)};const f=fe(),id=venue();season=seasonOf(S.m);Snd.rate(1);if(!FAST){pic(f[2]);pic(FEST[nm1][S.fn.i][2])}Snd.play(f[2]);mapDirty();Snd.duck(.1,1);Snd.fx('festa');
 await scene({img:f[2],t:f[1],s:S.m+'月・'+nm(id),fx:'fs k'+(1+(S.fe.i+S.m+S.y)%4),who:null,x:f[3]});
 Snd.play(tune());const dd={...dist(id)},near=live().filter(k=>dd[k]<=6);const own=S.players.map((p,i)=>near.reduce((q,k)=>q+PR[k].reduce((a,x)=>a+(S.own[x.id]===i?x.c*x.y/100:0),0)*(k===id?1:.5),0));for(const[i,v]of own.entries())if(v)await gain(S.players[i],Math.round(v*.6),`${f[1]}で、${nm(id)}のまわりの\n物件が大繁盛！`);
 for(const p of S.players)if(!(p.away>0)&&p.node===id)await gain(p,Math.round(1000*yf()),`${f[1]}にちょうど居合わせた！\nご祝儀をもらいました。`)}
/* ---------- 決算 ---------- */
const income=i=>{let s=0;for(const id in PR){const m=PR[id].filter(x=>S.own[x.id]===i);if(m.length)s+=m.reduce((a,x)=>a+x.c*x.y/100,0)*(m.length===PR[id].length?2:1)*(S.reg&&S.reg[RGOF[id]]===i?1.5:1)}return s};
async function ledger(){SHARE=true;await ledger2();SHARE=false}
async function ledger2(){Snd.rate(1);Snd.play('ledger');const inc=S.players.map((p,i)=>{let s=income(i);if(p.sasa)s*=1.5;p.sasa=false;return Math.round(s)});
 await scene({img:'ledger',t:S.y+'年目の決算',s:'3月',a:'trophy',side:['house','takoyaki'],who:'news',x:'さあ、みなさんの1年の収益発表です！\nもうかりまっか？'});const mx=Math.max(...inc,1);
 S.players.forEach((p,i)=>{p.money+=inc[i]});S.players.forEach(p=>p.hist.push(total(p)));hud();Snd.fx('buy');await board('収益の発表',S.players.map((p,i)=>[p,inc[i],inc[i]/mx]));if(S.y>=S.years)return;Snd.fx('fan');await board('総資産の順位',[...S.players].sort((a,b)=>total(b)-total(a)).map(p=>[p,total(p),Math.max(0,total(p))/Math.max(1,...S.players.map(total))]),1)}
function board(t,L,rank){if(FAST)return;const a=auto();return sheet(`<h2 class="dela">${t}<span>${S.y}年目</span></h2><div id="list">${L.map(([p,v,w],i)=>`<div class="row bar" style="--c:${CH[p.ch].c}">${face(CH[p.ch].i,i===0&&rank?'j':'n')}<span>${rank?i+1+'位　':''}${esc(nameOf(p))}<div class="t" style="width:0" data-w="${Math.round(w*100)}%"></div></span><span class="n">${fm(v)}</span></div>`).join('')}</div><div id="foot"><button class="btn go">つぎへ</button></div>`,(s,f)=>{requestAnimationFrame(()=>requestAnimationFrame(()=>s.querySelectorAll('.t').forEach(e=>e.style.width=e.dataset.w)));s.querySelector('.btn').onclick=()=>f();if(a)pass(3000).then(()=>f())})}
/* ---------- 1人の番 ---------- */
async function turn(p){if(p.away>0){cur=p;INP=null;hud();if(!p.cpu)buzz(p,220);await parkDay(p);return after(p)}cur=p;INP=null;p.dir='s';hud();turnBan(p);if(!p.cpu)buzz(p,220);lookN(p.node);Snd.play(S.sp.p===idx(p)?spTune():tune());Snd.rate((dist(S.dest)[p.node]<=6?1.12:1)*(S.fin&&monthsLeft()<=3?1.1:1));
 if(p.skip){p.skip--;await say(p,'動けない…。\n今月は1回休みです。');return after(p)}
 let act=null,n=0;const go1=async undo=>{const k=dN(p)+(act&&act.dice?act.dice-1:0),w=p.ktw>0&&onCo(p,'kt'),v=await roll(p,k,w?'の2倍！':undefined,!w,undo);return v&&(w?v*2:v)};
 if(p.cpu||FAST){if(!FAST){setWin(p,'');$('#txt').textContent=`${nameOf(p)}の番です。`;await wait(quickOn()?360:500)}const i=think(p);if(i>=0)act=await useCard(p,i);if(act&&act.keep)act=null;if(act&&act.done)return after(p)}
 else{Snd.fx('horn');let used=false;for(;;){n=0;lookN(p.node);const d=dist(S.dest)[p.node];const a=await ask(p,`${S.m}月、${nameOf(p)}の番です！\n目的地「${nm(S.dest)}」まで、あと${d}マス。`,[{t:'サイコロをふる',v:'d',d:`サイコロ${dN(p)}つで進みます。${p.ktw>0&&onCo(p,'kt')?'近鉄の沿線なので、目は2倍！':''}${p.high>0&&!(p.slow>0)?'\n細工してあるので、4から6しか出ません。':''}${p.slow>0?'\nのろのろなので、目は2までです…。':''}`},{t:'カードを使う',s:p.cards.length+'枚',v:'c',off:used||!p.cards.length,d:'サイコロの前に、カードを1枚使えます。'},{t:'地図を見る',v:'m',d:'大阪じゅうの駅と物件を見てまわれます。'},{t:'物件と成績',v:'b',d:'自分やライバルの物件、資産、スタンプを見ます。'},{t:'設定',v:'s',d:'音、はやさ、コントローラー、中断はこちら。'}],undefined,'t');
   if(a==='d'){if(act&&act.steps)break;n=await go1(true);if(n)break;continue}if(a==='m')await viewMap(p);if(a==='b')await book(p);if(a==='s'){const t=TOK;await menu();if(t!==TOK)return NEVER}if(a==='c'){const i=await cardList(p,'どのカードを使う？',-1);if(+i>=0){act=await useCard(p,+i);if(act&&act.keep){act=null;continue}if(act&&act.done)return after(p);used=true;if(act){if(act.land||act.steps)break;n=await go1(true);if(n)break}}}}}
 if(!(act&&act.land)){if(!n)n=act&&act.steps?act.steps:await go1();const path=await choose(p,n);lookN(p.node);await walk(p,path);if(act&&act.dice)Snd.play(S.sp.p===idx(p)?spTune():tune())}
 const dst0=S.dest;lookN(p.node);await land(p);if(act&&act.round)await goBack(p,act.round,dst0);if(act&&act.again){await say(p,'もう1回動ける！');const path=await choose(p,await roll(p,dN(p),undefined,true));lookN(p.node);await walk(p,path);lookN(p.node);await land(p)}return after(p)}
async function after(p){await tickMonth(p);for(const k of['power','slow','high'])if(p[k]>0)p[k]--;if(p.neko>0){p.neko--;await gain(p,ri(3,7)*100*yf(),'まねき猫が、お金を呼びこんだ！')}if(p.tram>0){p.tram--;await gain(p,ri(5,8)*200*yf(),'ちんちん電車に、お客さんがいっぱい！')}
 if(p.dep&&--p.dep.m<=0){const v=p.dep.v;p.dep=null;await gain(p,v,'定期預金が満期になった！\n1.5倍になって戻ってきた。')}if(p.leech&&--p.leech.m<0)p.leech=null;if(S.sp.p===idx(p)&&!(p.away>0)){lookN(p.node);await curse(p)}if(p.guard>0)p.guard--;hud();await regions()}
function think(p){const c=p.cards,has=k=>c.indexOf(k),d=dist(S.dest)[p.node],sp=S.sp.p===idx(p),lead=[...S.players].sort((a,b)=>total(b)-total(a))[0]!==p;const u=(k,ok)=>has(k)>=0&&ok?has(k):-1;let i;
 for(let n=1;n<=12;n++)if(has('aim')>=0&&reach(p.node,n,null).has(S.dest)){p.aim=n;return has('aim')}
 for(const[k,ok]of[['kanni',p.money<0],['osusowake',sp],['near',d>16],['urite',ST[p.node]&&PR[p.node].some(x=>S.own[x.id]!==undefined&&S.own[x.id]!==idx(p)&&x.c<=p.money&&x.c>5000)],['sasa',S.m<=3&&S.m>=1],['dice4',d>S.dice*3.5+9],['dice3',d>S.dice*3.5+5],['dice2',d>S.dice*3.5+1&&R()<.8],['power',d>12],['anyw',d>34||sp&&d>22],['osaka',d-dist(S.dest)['梅田']>9],['moukari',R()<.6],['nande',lead&&R()<.5],['bochi',lead&&R()<.5],['half',p.money>8000&&R()<.4],['swap',S.players.length===2&&d-dist(S.dest)[S.players.find(q=>q!==p).node]>9],['candy',R()<.4],['shiran',R()<.3&&p.money>4000],['yose',sp&&R()<.5]])if((i=u(k,ok))>=0)return i;const C={d,sp,lead,avg:S.dice*3.5};for(const k of new Set(c))if(CT[k]&&CT[k](p,C))return has(k);return-1}
/* 地図をながめる */
/* カーソルで自由に動かす。まん中にいちばん近い駅の中身が、下に出る。「いける駅」は、いまのサイコロで止まれる駅を近い順に */
function viewMap(p){const t=TOK,Z=live(),d0=dist(p.node),o=$('#opts');hideWin();setWin(null,'');lookN(p.node,Cam.base*.86);
 const nearest=(x,y)=>{let b=null;for(const id of Z){const q=NODE[id],d=Math.hypot(q.x-x,(q.y-y)*1.05);if(!b||d<b[0])b=[d,id]}return b};
 let can=null;const calc=()=>{if(can)return can;const m=new Map(),N=dN(p),hi=Math.min(24,N*(p.slow>0?2:6)),lo=N*(p.high>0&&!(p.slow>0)?4:1),two=p.ktw>0&&onCo(p,'kt')?2:1;for(let k=lo;k<=hi;k++)for(const id of reach(p.node,k*two,S.loose?S.dest:null).keys())if(NODE[id].t==='st'&&id!==p.node&&!m.has(id))m.set(id,k);return can=new Map([...m].sort((a,b)=>d0[a[0]]-d0[b[0]]||a[1]-b[1]))};
 return new Promise(r=>{const end=()=>{if(t!==TOK)return;picks=null;backFn=null;o.innerHTML='';Cam.free=false;r()};let last='';
  const show=()=>{const k=picks.cur,L=PR[k],c=can&&can.get(k),s=`${nm(k)}　空き ${L.filter(x=>S.own[x.id]===undefined).length}/${L.length}件　ここから${d0[k]}マス${c?`\nサイコロで${c}が出たら着けます。`:''}\n${coTxt(k)?coTxt(k)+'。':''}${ST[k][2]}`;if(s!==last)$('#txt').textContent=last=s};
  const zoom=()=>Cam.all?Cam.base*.86:Cam.free?Cam.z:Cam.tz,to=k=>{picks.cur=k;Snd.fx('cur');lookN(k,zoom());show()};
  const open=async()=>{const k=picks.cur,q=picks;picks=null;const v=await sheet(`<h2 class="dela">${nm(k)}<span>ぜんぶで ${fm(PR[k].reduce((a,x)=>a+x.c,0))}</span></h2><div id="list">${rows(k)}</div><div id="foot"><button class="btn bk" data-first>${BK}</button><button class="btn" id="bcan">いける駅をさがす</button></div>`,(s,f)=>{s.querySelector('#foot .btn').onclick=()=>f();s.querySelector('#bcan').onclick=()=>f(1)},null);if(t!==TOK)return;picks=q;focus1(o);if(v===1)picks.cyc(1)};
  const cyc=d=>{const K=[...calc().keys()];if(!K.length){Snd.fx('no');$('#txt').textContent=last='いまのサイコロで、ちょうど止まれる駅はありません。';return}picks.can=can;const i=picks.sr===picks.cur?K.indexOf(picks.cur):-1;to(K[i<0?0:(i+(d<0?-1:1)+K.length)%K.length]);picks.sr=picks.cur};
  picks={free:true,map:new Map(),cur:nearest(NODE[p.node].x,NODE[p.node].y)[1],done:open,cyc,settle(){lookN(picks.cur,Cam.z)},aimed(){const b=nearest(Cam.x,Cam.y);if(b[1]!==picks.cur){picks.cur=b[1];Snd.fx('step')}show()},
   mv(dx,dy){const a=NODE[picks.cur];let b=null;for(const id of Z){if(id===picks.cur)continue;const q=NODE[id],x=q.x-a.x,y=q.y-a.y,al=x*dx+y*dy,off=Math.abs(x*dy)+Math.abs(y*dx);if(al<=4)continue;const s=al+off*2.2;if(!b||s<b[0])b=[s,id]}if(b)to(b[1])},
   tap(x,y){const b=nearest(x,y+14);if(b[0]<80/Math.min(1,Cam.z)){const same=picks.cur===b[1];to(b[1]);if(same)open()}}};
  o.innerHTML='';o.className='box'+(wide?' one gh':'');[['物件を見る',open],['いける駅<i class="kh">R</i>',()=>cyc(1)],['全体図',()=>toggleAll(picks.cur)],[BK,end]].forEach(([n,f])=>{const b=document.createElement('button');b.className='it'+(n===BK?' bk':'');b.innerHTML=n;b.onclick=()=>{Snd.fx('ok');f()};o.append(b)});backFn=end;show();$('#txt').textContent=wide?'十字キーを押しつづけると、地図が自由に動きます。\n決定で、まん中の駅の物件が見られます。':'指で、地図を自由に動かせます。\n「物件を見る」で、まん中の駅の中身が見られます。';last='';focus1(o)})}
/* 持っている物件の一覧 */
async function book(p){let i=idx(p);for(;;){const q=S.players[i],L=Object.keys(S.own).filter(k=>S.own[k]===i).map(k=>PM[k]);const v=await sheet(`<h2 class="mn">${esc(nameOf(q))}の物件<span>総資産 ${fm(total(q))}</span></h2><div class="tabs">${S.players.map((r,j)=>`<button class="${j===i?'on':''}" style="--c:${CH[r.ch].c}" ${j===i?'data-first':''} data-j="${j}">${face(CH[r.ch].i)}<span>${esc(r.name)}</span></button>`).join('')}</div><p>スタンプ ${q.st.length}/${live().length}駅　一番のり ${q.goal}回　カード ${q.cards.length}枚　制覇 ${rgMine(i).length}地域</p><div id="list">${L.map(x=>`<button class="row">${pi(x)}<span>${nm(x.st)}　${x.n}</span><span class="n">${fm(x.c)}</span><span class="y">${x.y}%</span><span></span></button>`).join('')||'<p>まだ何も持っていません。赤い屋根の駅に止まると買えます。</p>'}${rgBook(i)}</div><div id="foot"><button class="btn bk" data-j="-1">${BK}</button></div>`,(s,f)=>s.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{Snd.fx('cur');f(+b.dataset.j)}),-1);if(v<0)return;i=v}}
/* ---------- 全体の流れ ---------- */
const snapshot=()=>JSON.stringify(S,(k,v)=>['ax','ay','ah','mv','dir','sea','aim'].includes(k)?undefined:v);
function save(){if(FAST)return;saved=snapshot();try{localStorage.setItem(KEY,saved)}catch(e){}}
function newGame(o){return{y:1,m:4,era:!!o.era,quick:o.quick===undefined?1:+o.quick,years:o.years,loose:o.loose,speed:o.speed,dice:o.dice||2,turn:0,fest:0,own:{},dest:null,sp:{p:-1,big:0,mo:0,k:null},players:o.players.map(p=>({ch:p.ch,name:p.name,cpu:p.cpu,money:10000,cards:['dice2'],node:'梅田',st:['梅田'],goal:0,spm:0,skip:0,slow:0,power:0,hist:[10000]}))}}
/* ---------- 時代めぐり ----------
   えらんだ年数を9つに分け、時代ごとに実際の路線図へ切りかえる。駅の数は 56 → 198 → 249 → 301 → 333 → 368 → 398 → 419 → 424 くらい */
const STAGE=[[1901.3],[1929.1],[1935.2],[1965],[1975.3],[1988.1],[1998.9],[2025.1],[2040.1]],SN=STAGE.length;
const eraPos=()=>{const e=((S.y-1)*12+(S.m+8)%12)/(S.years*12)*SN,k=Math.min(SN-1,Math.floor(e+1e-6));return[k,e-k]},eraY=()=>STAGE[eraPos()[0]][0],histY=()=>{const[k,f]=eraPos(),a=STAGE[k][0],b=k<SN-1?STAGE[k+1][0]:2042;return a+(b-a)*Math.min(1,f+SN/(S.years*12))};
const wareki=y=>y<=1912?'明治'+(y-1867)+'年':y<=1926?'大正'+(y-1911)+'年':y>=2019?'令和'+(y===2019?'元':y-2018)+'年':y>=1989?'平成'+(y===1989?'元':y-1988)+'年':'昭和'+(y-1925)+'年';
const HIST=[[1903.2,'内国勧業博覧会が開幕','天王寺に、全国から人が押しよせています！','観',.1,'ferris'],[1912.5,'初代の通天閣が完成','新世界に、東洋一の高さの塔！','観',.08,'ferris'],[1925.3,'「大大阪」の時代へ','市が広がって、人口は東京市をぬいて日本一！',null,300,'baseball'],[1931.85,'大阪城の天守閣がよみがえる','市民の寄付で、天守閣が建て直されました！','観',.08,'ferris'],[1933.4,'大阪に地下鉄が走る','梅田から心斎橋まで、地面の下を電車が走ります！',null,300,'brick'],[1956.8,'新しい通天閣が完成','新世界に、二代目の通天閣がそびえ立ちました！','観',.05,'ferris'],[1964.75,'東海道新幹線が開業','新大阪から東京まで、夢の超特急！',null,500,'ferris'],[1970.2,'大阪万博が開幕','千里の丘に、世界じゅうが集まりました！','観',.15,'ferris'],[1973.8,'オイルショック','石油が足りない！ 工場が悲鳴をあげています…。','工',-.08,'brick'],[1983.75,'大阪築城400年まつり','お城のまわりが、たいへんな人出！','観',.05,'ferris'],[1990.25,'花の万博が開幕','鶴見緑地が、花でいっぱい！','農',.2,'grape'],[1994.7,'関西空港が開港','海の上の空港に、世界の飛行機がやって来る！','観',.08,'ship'],[2001.25,'映画の遊園地が開業','此花の海辺に、大行列！','観',.08,'ferris'],[2014.2,'日本一高いビルが全面開業','阿倍野の空に、300メートルのビル！','観',.05,'ferris'],[2025.3,'大阪・関西万博が開幕','夢洲に、もういちど万博がやって来た！','観',.15,'ferris'],[2030.8,'夢洲に、大きなリゾート','海の上の新しい街に、世界じゅうから人が集まります！\n（2030年秋ごろの開業予定）','観',.08,'ferris'],[2040.5,'新線めぐりが大ブーム','なにわ筋線に、モノレールに、夢洲への線。\n乗りに来た人で、街じゅうが大にぎわいです！','観',.12,'ferris'],[2041.3,'ロボットの町工場が大当たり','東大阪のロボットが、世界で引っぱりだこ！','工',.12,'brick']];
const tint=k=>{const c=ERATINT[k];if(TINT!==c){TINT=c;mapDirty()}};
async function eraTick(){if(!S.era){TINT=null;return setEra(null)}const was=S.ey||0,now=Math.max(was,eraY())/* 前の区切りで始めたセーブは、時代をもどさない */,hy=S.hy||STAGE[0][0],hn=histY();S.hy=hn;season=seasonOf(S.m);
 const k=Math.max(0,STAGE.findIndex(s=>s[0]===now));if(was!==now){let n0=0;if(was&&!FAST&&k>0)n0=await eraShow(k,was,now);setEra(now);S.ey=now;for(const p of S.players)if(NODE[p.node].off)p.node='梅田';tint(k);if(!FAST){await eraPlate(k,n0);Snd.play(tune())}lookN(S.players[0].node);hud()}else tint(k);
 for(const[y,t,x,k,v,img]of HIST.filter(q=>q[0]>hy&&q[0]<=hn).slice(0,1)){const Y=Math.floor(y);await scene({img:'n_'+img,t,s:`${Y}年 ${wareki(Y)}`,who:'news',x:x+(k?`\n${GENRE[k]}の物件に、${v>0?'臨時収入':'損害'}です！`:`\n全員に${fm(Math.round(v*yf()))}のご祝儀！`)});if(!k){S.players.forEach(p=>p.money+=Math.round(v*yf()));hud()}else for(const[i,p]of S.players.entries()){const c=Object.keys(S.own).reduce((a,id)=>a+(S.own[id]===i&&PM[id].k===k?PM[id].c:0),0);if(c)await gain(p,Math.round(c*v),v>0?'これはうれしい臨時収入！':'大きな損をしました…。')}hideWin()}}
async function run(){const t=TOK;await eraTick();season=seasonOf(S.m);goal=S.dest;hud();mapDirty();lookN(S.players[S.turn].node);Snd.play(tune());
 if(!S.dest){await say('oba',`ようこそ大阪へ！\n${S.years}年間で、総資産が\nいちばん多い社長の勝ちです！`);if(t!==TOK)return;await newDest()}
 for(;;){if(!S.fest){await eraTick();await finalYear();if(t!==TOK)return NEVER;await countdown();save();await festa();S.fest=1;if(!(S.y===1&&S.m===4)&&R()<.24)await news();hideWin()}
  while(S.turn<S.players.length){save();await turn(S.players[S.turn]);if(t!==TOK)return NEVER;S.turn++}
  cur=null;S.turn=0;S.fest=0;if(S.flip>0&&!--S.flip)mapDirty();for(const k in S.toll||{})if(--S.toll[k][1]<=0)delete S.toll[k];hud();
  if(S.m===3){hideWin();await ledger();if(S.y>=S.years){const W=await awards();if(t!==TOK)return NEVER;if(!FAST){await raceShow();if(t!==TOK)return NEVER}return ending(W)}S.y++}S.m=S.m%12+1}}
async function ending(W=[]){SHARE=true;const L=[...S.players].sort((a,b)=>total(b)-total(a)),w=L[0];try{localStorage.removeItem(KEY)}catch(e){}saved=null;if(FAST)return;Snd.rate(1);Snd.play('goal');Snd.fx('fan');await scene({img:'win_'+CH[w.ch].i,md:'j',t:nameOf(w)+'の勝ち！',s:S.years+'年間の大勝負',a:CH[w.ch].i,side:['trophy','trophy'],who:w,x:`総資産 ${fm(total(w))}！\n大阪一の社長になりました！`});
 const N=S.players[0].hist.length,mx=Math.max(1,...S.players.flatMap(p=>p.hist)),mn=Math.min(0,...S.players.flatMap(p=>p.hist)),X=i=>44+i*(600/(N-1||1)),Y=v=>190-(v-mn)/(mx-mn)*165;
 const r=await sheet(`<h2 class="dela">最終結果<span>${S.years}年勝負</span></h2><div id="list">${L.map((p,i)=>`<div class="row bar" style="--c:${CH[p.ch].c}">${face(CH[p.ch].i,i?i===L.length-1?'s':'n':'j')}<span>${i+1}位　${esc(nameOf(p))}</span><span class="n">${fm(total(p))}</span></div>`).join('')}<svg viewBox="0 0 690 215" style="background:#fffdf6;border-radius:.6rem;width:100%"><path d="M44 ${Y(0)}H650" stroke="#b8bfd6" stroke-width="2"/>${S.players.map(p=>`<path d="M${p.hist.map((v,i)=>X(i)+' '+Y(v)).join('L')}" fill="none" stroke="${CH[p.ch].c}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}${[...Array(N)].map((_,i)=>`<text x="${X(i)}" y="210" font-size="15" text-anchor="middle" fill="#1d2340">${i?(N>12&&i%5?'':i+'年目'):'開始'}</text>`).join('')}</svg></div><p class="aw">${W.map(([n,w,v])=>`${n}　${w.length?w.map(p=>esc(p.name)).join('・')+`（${v}）`:'なし'}`).join('<br>')}<br>制覇した地域　${S.players.map((p,i)=>`${esc(p.name)} ${rgMine(i).length}`).join('・')}</p><div id="foot"><button class="btn go">タイトルへ</button></div>`,(s,f)=>{const b=s.querySelector('#foot .btn');b.disabled=true;/* 連打で結果を見のがさないように */setTimeout(()=>{b.disabled=false;b.focus({preventScroll:true})},1600);b.onclick=()=>f()});toTitle()}
/* ---------- タイトルと設定 ---------- */
function poster(){const e=$('#poster'),n='img/'+picName('title')+'.webp';if(!e.src.endsWith(n))e.src=n}
const opt={quick:1,era:false,years:3,loose:true,speed:1,dice:2,hum:1,cpu:2,ch:[0,1,2,3],pn:['','','','']};
/* えらんだ社長と名前は、つぎに遊ぶときのために覚えておく */
const OKEY='moukarimakka.names';try{const o=JSON.parse(localStorage.getItem(OKEY));if(o&&o.ch.length===4&&new Set(o.ch).size===4&&o.ch.every(c=>CH[c])){opt.ch=o.ch;opt.pn=o.pn.map(n=>String(n||'').slice(0,5))}}catch(e){}
const saveNames=()=>{try{localStorage.setItem(OKEY,JSON.stringify({ch:opt.ch,pn:opt.pn}))}catch(e){}};
const seats=()=>opt.ch.slice(0,opt.hum+opt.cpu).map((c,i)=>({ch:c,name:(opt.pn[i]||'').trim()||CH[c].n,cpu:i>=opt.hum}));
function toTitle(){TOK++;TINT=null;$('#scene').className='';unpause();$('#op').hidden=true;S=null;cur=null;INP=null;SHARE=false;picks=null;goal=null;adv=null;backFn=null;capture=null;for(const k of['win','scene','modal','hud','ps','dice','left','pop','bmenu','bmap','bz','pad'])$('#'+k).hidden=true;$('#title').hidden=false;title()}
let atTitle=false;
function begin(st){$('#op').hidden=true;opOn=null;Snd.init();TOK++;S=st;S.dice=S.dice||2;for(const p of S.players)if(!NODE[p.node])p.node='梅田';for(const k of['trap','toll'])for(const i in S[k]||{})if(!NODE[i])delete S[k][i];if(S.dest&&!ST[S.dest])S.dest=null;setEra(S.era?S.ey||eraY():null);TINT=S.era?ERATINT[eraPos()[0]]:null;$('#title').hidden=true;hud();resize();Cam.z=Cam.base*.7;Cam.all=false;run()}
/* コントローラーの割り当て。決定ボタンを押した機械を、その社長のものにする */
let CTL={},capture=null,INP=null,SHARE=false;
const devName=d=>d==='kb'?'キーボード':d[0]==='g'?`ゲームパッド${+d.slice(1)+1}`:'スマホ';
const notice=(p,t)=>{setWin(p,t);$('#txt').textContent=t;return new Promise(r=>setTimeout(r,FAST?0:1100))};
/* ---------- 入力：キー・リモコン・ゲームパッド・スマホのコントローラー ---------- */
const YAJI=['なんでやねん！','はよしてや〜','ええぞええぞ！','あかんて！','知らんけど','ほんまかいな','まいど！','えげつな！','やるやん！','かなわんわ〜'];
const rumble=(d,ms)=>{if(!d||d[0]!=='g')return;try{const g=navigator.getGamepads()[+d.slice(1)];g&&g.vibrationActuator&&g.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:.6,weakMagnitude:.6}).catch(()=>{})}catch(e){}};
const buzz=(p,ms=160)=>{for(const d in CTL)if(CTL[d]===idx(p))rumble(d,ms)};
let yt=0;function yaji(i){const n=performance.now();if(n-yt<260||!S)return;yt=n;const c=$$('#ps .p')[i];if(!c)return;const b=c.getBoundingClientRect(),e=document.createElement('div');e.className='yaji';e.style.setProperty('--c',CH[S.players[i].ch].c);e.textContent=pick(YAJI);$('#app').append(e);const w=e.offsetWidth;if(wide){const z=$('#app').getBoundingClientRect();e.style.left=Math.max(6,Math.min(z.width-w-6,b.left-z.left))+'px';e.style.top=b.bottom+8+'px'}else{e.style.left=Math.max(6,Math.min(innerWidth-w-6,b.left))+'px';e.style.top=b.bottom+6+'px'}Snd.fx('yaji');setTimeout(()=>e.remove(),1300)}
function press(k,dev='kb'){Snd.init();if(!$('#pad').hidden)return;if(!$('#op').hidden){if(opOn&&['ok','back','menu'].includes(k))opOn();return}if(capture)return capture(k,dev);
 // 割り当てがあるとき、ほかの社長の番はやじになる
 const who=INP||cur,own=CTL[dev];if(S&&who&&own!==undefined&&own!==idx(who)&&!SHARE&&$('#scene').hidden&&!['menu','map','zi','zo','l1','r1'].includes(k)){if(!who.cpu||k==='back')return['ok','back'].includes(k)?yaji(own):undefined;if(k!=='ok')return}
 if(k==='next')return nextSel();if(k==='l1'||k==='r1'){if(picks&&picks.cyc&&$('#modal').hidden)return picks.cyc(k==='l1'?-1:1);k=k==='r1'?'zi':'zo'}if(k==='map')return $('#bmap').onclick();if(k==='zi'||k==='zo')return $(k==='zi'?'#bzi':'#bzo').onclick();if(k==='menu')return S?menu():0;const D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[k];const lr=document.activeElement&&document.activeElement._lr;if(lr&&D&&D[0]){/* 横に別のボタンが並んでいるときは、そちらへ動く。値は決定で切りかわる */const f=document.activeElement,b=f.getBoundingClientRect();if(![...f.parentElement.children].some(e=>e!==f&&e.matches('button:not(:disabled)')&&e.offsetParent&&Math.abs(e.getBoundingClientRect().top-b.top)<b.height*.5))return lr(D[0])}const modal=!$('#modal').hidden;
 if(picks&&!modal){if(D){const f=document.activeElement;if(!picks.free&&picks.map.size===0&&f&&f.closest&&f.closest('#opts')&&!f.hasAttribute('data-map')&&(k==='up'||k==='down'))return move(D,$('#opts'));return picks.mv(...D)}if(k==='ok'){const f=document.activeElement;if(f&&f.closest&&f.closest('#opts'))return f.click();return picks.done()}if(k==='back'&&backFn)return backFn()}
 if(k==='back')return backFn?backFn():undefined;
 const root=modal?$('#modal'):$('#opts');const L=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled)')].filter(e=>e.offsetParent);
 if(k==='ok'){if(typing&&!L.length)return typing.done();if(adv&&!modal)return adv();const f=document.activeElement;if(f&&L.includes(f)&&f.tagName==='BUTTON')return f.click();if(L[0])L[0].focus();return}
 move(D,root)}
/* カーソル：左右は同じ行の中だけ、上下は1行ずつ。端まで行くと、反対の端へ回る。navX は、上下に動くあいだ覚えておく横の位置 */
let navX=null;
function move(D,root){const vis=e=>{const l=e.closest('#list');if(!l||l.contains(document.activeElement))return true;const a=e.getBoundingClientRect(),b=l.getBoundingClientRect();return Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>a.height*.45};
 const L=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled)')].filter(e=>e.offsetParent&&vis(e));if(!L.length)return;const c=document.activeElement;if(!L.includes(c)){navX=null;focus1(root);return}
 const Q=new Map(L.map(e=>{const b=e.getBoundingClientRect();return[e,{l:b.left,r:b.right,t:b.top,b:b.bottom,x:(b.left+b.right)/2,y:(b.top+b.bottom)/2,h:b.height}]})),a=Q.get(c),lst=c.closest('#list'),same=(p,q)=>Math.min(p.b,q.b)-Math.max(p.t,q.t)>Math.min(p.h,q.h)*.4,O=L.filter(e=>e!==c&&(!lst||!!e.closest('#list')||D[1]));let to=null;
 if(D[0]){const R=O.filter(e=>same(a,Q.get(e))),d=e=>(Q.get(e).x-a.x)*D[0],F=R.filter(e=>d(e)>2).sort((p,q)=>d(p)-d(q));to=F[0]||(R.length?R.sort((p,q)=>d(p)-d(q))[0]:null);navX=null}
 else{const x=navX??a.x,s=D[1],inL=e=>lst&&e.closest('#list'),row=E=>{if(!E.length)return null;const y=e=>s>0?Q.get(e).t:-Q.get(e).b,m=E.reduce((p,e)=>y(e)<y(p)?e:p),W=E.filter(e=>e===m||same(Q.get(m),Q.get(e))),g=e=>{const q=Q.get(e);return x>=q.l&&x<=q.r?0:Math.min(Math.abs(x-q.l),Math.abs(x-q.r))};return W.sort((p,q)=>g(p)-g(q)||Math.abs(Q.get(p).x-x)-Math.abs(Q.get(q).x-x))[0]},beyond=e=>{const q=Q.get(e);return(q.y-a.y)*s>Math.min(a.h,q.h)*.5&&!same(a,q)};
  to=row(O.filter(e=>inL(e)&&beyond(e)))||row(O.filter(e=>!inL(e)&&beyond(e)))||row(O.filter(e=>!same(a,Q.get(e))));navX=x}
 if(to){to.focus({preventScroll:true});to.scrollIntoView({block:'nearest'});Snd.fx('cur')}}
$('#win').addEventListener('click',e=>{if(e.target.closest('button'))return;if(typing)return typing.done();if(adv)adv()});
$('#scene').addEventListener('click',()=>{if(typing)typing.done();else if(adv)adv()});
onTap=(x,y)=>{if(justHeld())return;Snd.init();if(Cam.all&&$('#scene').hidden){const z=Cam.pz;if(picks){picks.tap(x,y);if(picks)lookN(picks.cur,z)}else look(x,y,z);return}if(picks)return picks.tap(x,y);if(typing)return typing.done();if(adv)adv()};
const IC={zi:'<path d="M12 5v14M5 12h14"/>',zo:'<path d="M5 12h14"/>',map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',on:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9q2 3 0 6M19 6q4 6 0 12"/>',off:'<path d="M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',back:'<path d="M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-4"/>',menu:'<path d="M5 7h14M5 12h14M5 17h14"/>'},ic=k=>`<svg viewBox="0 0 24 24">${IC[k]}</svg>`;
$('#bsnd').innerHTML=ic('on');$('#bfull').innerHTML=ic('full');$('#bmenu').innerHTML=ic('menu');
$('#bsnd').onclick=()=>{Snd.init();$('#bsnd').innerHTML=ic(Snd.toggle()?'on':'off')};$('#bmenu').onclick=menu;$('#bmap').innerHTML=ic('map');$('#bmap').onclick=()=>S&&$('#modal').hidden&&$('#scene').hidden&&(Snd.init(),Snd.fx('cur'),toggleAll(picks?picks.cur:(cur||S.players[S.turn]).node),$('#bmap').blur(),$('#opts').children.length&&focus1($('#opts')));
$('#bzi').innerHTML=ic('zi');$('#bzo').innerHTML=ic('zo');for(const[q,d]of[['#bzi',1],['#bzo',-1]])$(q).onclick=()=>{if(!S||!$('#modal').hidden||!$('#scene').hidden)return;Snd.init();zoomStep(d);$(q).blur();$('#opts').children.length&&focus1($('#opts'))};
$('#bfull').onclick=()=>{const d=document;try{if(d.fullscreenElement)d.exitFullscreen();else{const q=d.documentElement.requestFullscreen&&d.documentElement.requestFullscreen();q&&q.catch&&q.catch(()=>{})}}catch(e){}};if(!document.documentElement.requestFullscreen||SOLO)$('#bfull').hidden=true;
/* スマホをコントローラーにする。同じページを開いた端末どうしを room でつなぐ。何台でも使える */
let room=null;const KEYS=['up','down','left','right','ok','back','menu','map','zi','zo'];
(async()=>{try{if(!window.claude||!claude.use)return;room=await claude.use('room');if(!room)return;const seen={};
 const recv=(peer,d)=>{if(!$('#pad').hidden||!d||!KEYS.includes(d.k)||typeof d.n!=='number')return;const q=seen[peer]||(seen[peer]={n:0});if(d.n<=q.n)return;q.n=d.n;const dev='p'+peer;if(S&&Number.isInteger(d.me)&&S.players[d.me]&&!S.players[d.me].cpu&&CTL[dev]!==d.me)CTL[dev]=d.me;press(d.k,dev)};
 room.on('pad',m=>{if(!m.sameTab)recv(m.peer,m.data)},()=>{});
 // 権限で送れない人のぶんは、presence に入った最後のボタンで受けとる
 room.onPeers(({updated,left})=>{for(const p of updated)if(!p.sameTab&&p.presence&&p.presence.pad)recv(p.peer,p.presence.pad);for(const p of left)delete CTL['p'+p.peer]},()=>{});
 setInterval(()=>{if($('#pad').hidden)room.presence({host:S?2:1,t:S?S.players.indexOf(INP||cur):-1,pl:S?S.players.map(p=>[p.name,p.ch,p.cpu?1:0]):[]}).catch(()=>{})},600);if(atTitle)toTitle()}catch(e){}})();
function padMode(){const p=$('#pad');let me=null,n=Date.now()%1e6,via=0;p.hidden=false;$('#title').hidden=true;hideWin();p.innerHTML=`<header><span id="pst">テレビ側で同じページを開いてください</span><button class="btn" id="pbk">やめる</button></header><div id="pme"></div><div id="pads"><div id="dpad"><i></i><button class="k" data-k="up" aria-label="上">▲</button><i></i><button class="k" data-k="left" aria-label="左">◀</button><i></i><button class="k" data-k="right" aria-label="右">▶</button><i></i><button class="k" data-k="down" aria-label="下">▼</button><i></i></div><div class="sm"><button class="k" data-k="zo" aria-label="地図を小さく">−</button><button class="k" data-k="map">地図</button><button class="k" data-k="zi" aria-label="地図を大きく">＋</button><button class="k" data-k="menu">設定</button></div><div class="ab"><button class="k b" data-k="back">もどる</button><button class="k a dela" data-k="ok">決定</button></div></div>`;
 const send=k=>{const d={k,n:++n,me};if(via)return room.presence({pad:d}).catch(()=>{});room.emit('pad',d).catch(e=>{if(e&&e.code==='not_permitted'){via=1;room.presence({pad:d}).catch(()=>{})}else $('#pst').textContent='いまは送れません。少し待ってからどうぞ'})};
 p.querySelectorAll('.k').forEach(b=>{let h;b.onpointerdown=e=>{e.preventDefault();b.classList.add('dn');send(b.dataset.k);try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}if(['up','down','left','right'].includes(b.dataset.k))h=setInterval(()=>send(b.dataset.k),190)};const up=()=>{b.classList.remove('dn');clearInterval(h)};b.onpointerup=up;b.onpointercancel=up;b.onpointerleave=up});
 let key='';const show=()=>{const h=room.peers().map(q=>q.presence).find(q=>q&&q.host),e=$('#pst');if(!e)return;const pl=h&&Array.isArray(h.pl)?h.pl.slice(0,4).filter(Array.isArray):[];const nk=JSON.stringify([pl,me]);if(nk!==key){key=nk;const box=$('#pme');box.innerHTML='';if(pl.length){pl.forEach((q,i)=>{if(q[2])return;const c=CH[q[1]]||CH[0],b=document.createElement('button');b.style.cssText=`--c:${c.c}`;b.className=me===i?'on':'';b.innerHTML=face(c.i);const s=document.createElement('span');s.textContent=String(q[0]).slice(0,6);b.append(s);b.onclick=()=>{me=i;show()};box.append(b)})}}
  e.textContent=!h?'テレビ側で同じページを開いてください':!pl.length?'つながりました！ テレビのメニューを操作できます':me===null?'自分の社長をえらんでください':h.t===me?'あなたの番です！':'ほかの社長の番（ボタンでやじ）'};
 const off=room.onPeers(show,()=>{});const iv=setInterval(show,500);$('#pbk').onclick=()=>{off();clearInterval(iv);room.presence({pad:null}).catch(()=>{});toTitle()};show()}
/* ---------- オープニング（曲の小節に合わせて切りかわる。どのボタンでも飛ばせる） ---------- */
let opOn=null;
function gate(){$('#title').hidden=true;const o=$('#op');o.hidden=false;o.innerHTML='<div class="gate"><div class="tr"><img alt="" src="img/loco_tako.webp"></div><p>ボタンを押すか、画面にさわってください</p></div>';opOn=()=>{Snd.init();opening()}}
async function opening(){$('#title').hidden=true;hideWin();const o=$('#op'),T=++TOK;o.hidden=false;o.innerHTML='<div class="blk"></div>';opOn=null;
 const need=['koban',...LOGO.p.map(q=>'lg_'+q[0]+'_'+q[1]),'city','trees','hills','track',...CH.slice(0,4).map(c=>'loco_'+c.i)];await Promise.race([Promise.all([...need.map(im),...['m7','m9','m11','m12','t_dosuka','title'].map(pic)]),new Promise(r=>setTimeout(r,7000))]);if(T!==TOK)return;
 let done=false;const end=()=>{if(done)return;done=true;opOn=null;Snd.play('title');toTitle()};Snd.stop();Snd.play('op');const B=1600;let t0=performance.now()+80,part2=false,pt=0;const at2=async(b,p)=>{const w=t0+b*B-performance.now();if(w>0)await new Promise(r=>setTimeout(r,w));return!done&&T===TOK&&part2===p},at=b=>at2(b,false);
 // 飛ばしたときは、曲ごと題字の組み立てまで進める。その最中にもう一度押すと、すぐメニューへ
 opOn=()=>{if(part2){if(performance.now()-pt>450)end();return}Snd.seek(12.875);t0=performance.now()+50-12.875*B;logo()};
 const lay=(n,h,b,sp,cls='')=>`<div class="lay ${cls}" style="background-image:url(img/${n}.webp);height:${h}vh;bottom:${b}vh;--w:${n==='city'?h*3.43:n==='trees'?h*5.71:n==='hills'?h*5:h*12}vh;animation-duration:${sp}s"></div>`;
 const loco=(k,x,h,d=0)=>`<img class="run" alt="" src="img/loco_${k}.webp" style="left:${x};height:${h}vh;animation-delay:-${d}s">`;
 const land=c=>`<div class="land ${c}"><div class="sun"></div><i></i>${lay('hills',30,30,60)}${lay('city',44,23,34)}${lay('trees',26,17,12)}${lay('track',13,10,3.2)}</div>`;
 o.innerHTML=land('dawn')+'<div class="cap" style="--d:.5s">'+fl('大阪府、夜明け。')+'</div><div class="blk out"></div>';
 if(!await at(1.1))return;o.querySelector('.cap').innerHTML=fl('419の駅が、目をさます。');
 if(!await at(2))return;o.innerHTML=land('day')+`<div class="enter">${loco('tako','30vw',34)}</div><div class="cap" style="--d:.1s">${fl('社長たちの、もうけ話が走りだす。')}</div>`;Snd.fx('horn');
 const line=['たこ焼きひとすじ、熱血社長','笑いと金と、中折れ帽','毒舌メガネの頭脳派社長','着物でにっこり、買い占め女将'];
 for(let i=0;i<4;i++){if(!await at(4+i))return;const c=CH[i];o.innerHTML=`<div class="cut ${i%2?'rev':''}" style="--c:${c.c};--d:${c.d}"><div class="lines"></div><img alt="" src="img/${c.i}_j.webp"><div class="nm"><small>${line[i]}</small><b>${wv(c.n+"社長")}</b></div></div>`}
 const F=[['m7','天神祭'],['m9','だんじり祭'],['m11','箕面の紅葉'],['m12','花園ラグビー']];for(let i=0;i<4;i++){if(!await at(8+i*.5))return;const g=await pic(F[i][0]);o.innerHTML=`<div class="fes ${i%2?'b':''}">${g?`<img alt="" src="${g.src}">`:''}<b>${wv(F[i][1])}</b></div>`}
 if(!await at(10))return;{const g=await pic('t_dosuka');o.innerHTML=`<div class="fes quake dk">${g?`<img alt="" src="${g.src}">`:''}<b>${wv("スッカラカン")}<br>${wv("襲来！")}</b></div><div class="fl"></div>`;Snd.fx('bad',.2)}
 if(!await at(11.5))return;o.innerHTML=land('day fast')+`<div class="race">${CH.map((c,i)=>loco(c.i,`calc(${i*23}vw - 4vw)`,wide?30:19,i*.13)).join('')}</div><div class="cap" style="--d:0s">${fl('もうけるのは、だれだ！')}</div>`;Snd.fx('horn');
 // 題字：曲の拍に合わせて一文字ずつ落ち、線路が伸び、機関車が走ってくる
 if(await at(12.875))logo();
 async function logo(){part2=true;pt=performance.now();const g=await pic('title'),T0=[.0,.2,.4,.6,.8,1.0,1.2,1.62,2.02,2.42,2.4],F2={};LOGO.p.forEach(q=>{if(q[1]==='f')F2[q[0]]=q});const ks=Object.keys(F2);
 const part=q=>{const f=F2[q[0]],i=ks.indexOf(q[0]),ox=(f[2]+f[4]/2-q[2])/q[4]*100,oy=(f[3]+f[5]*.9-q[3])/q[5]*100;return`<img alt="" class="q ${i===7||i===8?'big':q[0]}" src="img/lg_${q[0]}_${q[1]}.webp" style="left:${q[2]}%;top:${q[3]}%;width:${q[4]}%;height:${q[5]}%;--t:${T0[i]}s;transform-origin:${ox}% ${oy}%">`};
 o.innerHTML=`<div class="ttl"><div class="rays"></div><div class="vig"></div>${g?`<img class="bg" alt="" src="${g.src}">`:''}<div class="stage"><div class="lgw">${LOGO.p.filter(q=>q[1]==='p').map(part).join('')}${LOGO.p.filter(q=>q[1]==='f').map(part).join('')}<img class="st" alt="もうかりまっか鉄道" src="img/logo.webp"><i class="shine"></i></div></div></div>`;
 const tt=o.firstChild,lw=tt.querySelector('.lgw'),w=lw.offsetWidth,h=lw.offsetHeight,k=Math.min(innerWidth*.96/w,innerHeight*.94/h);lw.style.setProperty('--k',k);lw.style.setProperty('--dy',(innerHeight-h)/2-lw.offsetTop+'px');
 const hit=()=>{tt.classList.remove('hit');tt.offsetWidth;tt.classList.add('hit')};
 for(let i=0;i<7;i++){if(!await at2(13+i*.125,true))return;Snd.fx('land',349)}
 for(const b of[14,14.25]){if(!await at2(b,true))return;hit();Snd.fx('slam')}
 if(!await at2(14.5,true))return;Snd.fx('horn');
 if(!await at2(15,true))return;tt.classList.add('go');o.insertAdjacentHTML('beforeend','<div class="fl"></div>');tt.insertAdjacentHTML('beforeend',Array.from({length:22},(_,i)=>`<img class="koban" alt="" src="img/koban.webp" style="left:${(i*37+11)%100}%;--t:${(i*7%22)*.045}s;--s:${1.1+(i*5%7)*.13}s;--r:${(i%2?1:-1)*(300+i*40)}deg">`).join(''));Snd.fx('fin');
 if(!await at2(16.05,true))return;end()}}
$('#op').addEventListener('click',()=>opOn&&opOn());
/* ---------- 起動 ---------- */
addEventListener('resize',()=>{resize();poster()});new ResizeObserver(resize).observe(cv);
async function boot(d){poster();resize();requestAnimationFrame(loop);const ld=$('#load');await loadArt(q=>ld.querySelector('i').style.width=q*100+'%');ld.hidden=true;mapDirty();if(d&&d.s){saved=d.s;try{return begin(JSON.parse(d.s))}catch(e){}}gate()}
const hot=window.claude&&claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({s:S?saved:null}));
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data||{});
