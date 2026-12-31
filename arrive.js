/* 目的地に着いたときの場面：景色を走りぬけ、ブレーキをかけて駅に止まり、社長が飛びおりる。
   長さの単位 u は、機関車の絵(幅2.9u)を基準にした大きさ */
/* 実在の駅に似せた場面：[絵の番号, まわりの景色, 駅名板の色]。時代めぐりでは、いまの姿に近い1988年から使う */
const STV={梅田:[0,'city','jr'],新大阪:[1,'city','jr'],難波:[2,'in','nankai'],天王寺:[3,'city','jr'],京橋:[4,'city','jr'],鶴橋:[5,'city','kintetsu'],心斎橋:[6,'in','metro'],淀屋橋:[7,'in','metro'],十三:[8,'city','hankyu'],新今宮:[9,'city','jr'],大阪城公園:[10,'city','jr'],ユニバーサルシティ:[11,'city','jr'],大阪港:[12,'sea','metro'],夢洲:[13,'in','metro'],関西空港:[14,'sea','jr'],住吉大社:[15,'hills','nankai'],浜寺公園:[16,'hills','nankai'],岸和田:[17,'city','nankai'],蛸地蔵:[18,'hills','nankai'],水間観音:[19,'hills','mizuma'],枚方市:[20,'city','keihan'],萱島:[21,'city','keihan'],高槻:[22,'city','jr'],千里中央:[23,'in','kitakyu'],万博記念公園:[24,'hills','mono'],大阪空港:[25,'city','mono'],池田:[26,'city','hankyu'],箕面:[27,'hills','hankyu'],石切:[28,'hills','kintetsu'],布施:[29,'city','kintetsu'],富田林:[30,'hills','kintetsu'],山中渓:[31,'hills','jr'],妙見口:[32,'hills','nose'],千里山:[33,'city','hankyu'],緑地公園:[34,'city','kitakyu'],関大前:[35,'city','hankyu']};
const stSrc=i=>'st_'+String(i).padStart(2,'0');
const stOf=()=>S&&(!S.era||yr()>=1988)&&STV[S.dest]||null;
const preSt=()=>{const v=!FAST&&stOf();if(v)new Image().src='img/'+stSrc(v[0])+'.webp'};
async function arriveScene(p){if(FAST)return;const t0=TOK,k=CH[p.ch].i,s=$('#scene'),need=['tp_'+k,'te_'+k,'co_'+k,'wh_'+k,'station','crowd','hills','city','track','koban',k+'_j'];let V=stOf();if(V)need.push(stSrc(V[0]));
 const got=await Promise.race([Promise.all(need.map(im)),new Promise(r=>setTimeout(r,5000))]);if(t0!==TOK)return NEVER;if(V&&!(got&&got[need.length-1]))V=null;const bg=V?V[1]:'city';
 const W=s.parentElement.clientWidth,H=s.parentElement.clientHeight,u=Math.min(H*.15,W*.235),port=W<H,base=Math.round(H*(port?.27:.235)),cx=W*(port?.41:.5),px=v=>(v*u).toFixed(1)+'px';
 const off=V&&port?.4*u:0,wheel=(x,r)=>{const z=2*r/.924;return`<img class="wh" alt="" data-r="${r}" src="img/wh_${k}.webp" style="width:${px(z)};left:${px(x-z/2)};bottom:${px(r+.02-z/2)}">`};
 const coach=x=>`<img alt="" src="img/co_${k}.webp" style="width:${px(2.9)};left:${px(x-1.45)};bottom:0">${wheel(x-.78,.2)}${wheel(x+.78,.2)}`;
 const SW=12.6,mark=(ST[S.dest][1]||'').split('+')[0],name=nm(S.dest),icon=mark&&ATLAS['lm_'+mark]?z=>{const[a,b,w]=ATLAS['lm_'+mark],q=z/w;return`<i class="lmk" style="width:${z}px;height:${z}px;background-size:${ATL.width*q}px auto;background-position:${-a*q}px ${-b*q}px"></i>`}:()=>'';
 const folk=(V?[-5.35,-4.45,-3.6,-2.7,-1.85,1.85,2.65,3.5,4.3,5.2]:[-5.3,-4.35,-3.5,-2.55,-1.75,1.15,2.0,2.95,3.75,4.9]).map((x,i)=>{const h=1.12+.1*((i*7)%3),c=(i*5+p.ch)%6;return`<div class="folk" style="left:${px(x+SW/2-h*.4)};bottom:${px(.86+.12*(i%2))};width:${px(h*.8)};height:${px(h)};--d:${(i*37%10)/22}s;background-size:600% 200%;background-position:${c*20}% 0;z-index:${i%2?1:2}"></div>`}).join('');
 s.className='arr'+(V?' rs bg-'+bg:'');s.style.setProperty('--u',u+'px');
 s.innerHTML=`<div class="sky ${season}"></div><div class="ly" data-v=".12" style="bottom:${base+u*.75}px;height:${px(1.9)};--w:${px(9.5)};background-image:url(img/hills.webp)"></div><div class="ly" data-v=".28" style="bottom:${base+u*.7}px;height:${px(2.35)};--w:${px(8.06)};background-image:${bg==='city'?'url(img/city.webp)':'none'}"></div>
 <div class="gr" data-v="1" style="height:${base+u*.95}px;--w:${px(3)};${bg==='in'||bg==='sea'?'':`background-image:url(img/g_${season}.webp)`}"></div>
 <div class="ly" data-v="1" style="bottom:${base-u*.42}px;height:${px(.9)};--w:${px(10.8)};background-image:url(img/track.webp)"></div>
 <div class="stn" style="width:${px(SW)};bottom:${base+u*.12}px"><img alt="" src="img/${V?stSrc(V[0]):'station'}.webp"><div class="board${V?' b-'+V[2]:''}"><b style="font-size:${px(Math.min(.44,2.0/Math.max(2,name.length)))}">${icon(u*.46)}${esc(name)}</b><u></u></div>${folk}</div>
 <div class="trn" style="bottom:${base-u*.06}px">${coach(-5.33)}${coach(-2.49)}<img class="lc" alt="" src="img/tp_${k}.webp" style="width:${px(2.9)};left:${px(-1.45)};bottom:${px(-.116)}">${wheel(.65,.17)}${wheel(.25,.17)}${wheel(-.35,.25)}${wheel(-.85,.2)}<i class="rod"></i></div><div class="fxs"></div>`;
 s.hidden=false;hideWin();$('#pop').hidden=true;
 const q=e=>s.querySelector(e),L=[...s.querySelectorAll('[data-v]')],wh=[...s.querySelectorAll('.wh')],tr=q('.trn'),stn=q('.stn'),rod=q('.rod'),fx=q('.fxs'),X=v=>v*u;
 const puff=(x,y,sz,dx,dy,ms,c='#fff')=>{const e=document.createElement('i');e.className='pf';e.style.cssText=`left:${x-sz/2}px;bottom:${y-sz/2}px;width:${sz}px;height:${sz}px;background:${c}`;fx.append(e);e.animate([{transform:'scale(.35)',opacity:.95},{transform:`translate(${dx}px,${-dy}px) scale(1.7)`,opacity:0}],{duration:ms,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove()};
 // 走る：最初は一定の速さ、そのあと一定の強さで減速して、ちょうど0で止まる
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,K=Math.max(.55,spd()),v=13,a=1.15*K,b=2.25*K,T=a+b,left=t=>t<a?v*(a-t)/K+v*b/2/K:v*((T-t)**2)/(2*b)/K;let skip=calm;const all=left(0);
 adv=()=>{skip=true};Snd.fx('horn');let np=0,nc=0,brake=false;
 await new Promise(done=>{const st=performance.now();const g=now=>{if(t0!==TOK)return;let t=(now-st)/1000;if(skip)t=T;t=Math.min(T,t);const d=left(t),run=all-d,sp=t<a?1:(T-t)/b,ease=1-(1-Math.min(1,t/(.75*K)))**3;
   for(const e of L){const w=parseFloat(e.style.getPropertyValue('--w'));e.style.transform=`translateX(${-((run*u*+e.dataset.v)%w).toFixed(1)}px)`}
   stn.style.transform=`translateX(${(W/2+off+X(d)-X(SW/2)).toFixed(1)}px)`;
   const jog=sp>.05?Math.sin(t*34)*.012*sp:0;tr.style.transform=`translate(${(cx-(1-ease)*W*.95).toFixed(1)}px,${(-X(Math.abs(jog))).toFixed(1)}px)`;
   for(const e of wh)e.style.transform=`rotate(${(run/+e.dataset.r).toFixed(3)}rad)`;const th=run/.25;rod.style.transform=`translate(${X(.085*Math.cos(th)).toFixed(1)}px,${X(.085*Math.sin(th)).toFixed(1)}px)`;
   const lx=cx-(1-ease)*W*.95;if(!skip&&t>np&&sp>.12){np=t+.085+.12*(1-sp);puff(lx+X(.68),base+X(1.42),u*.42,-X(1.1+1.6*sp),X(.9),900)}
   if(!skip&&t>nc&&sp>.1){nc=t+.17/Math.max(.25,sp);Snd.fx('step')}
   if(t>a+b*.35&&!brake){brake=true;Snd.fx('brake');s.classList.add('near')}
   if(brake&&!skip&&sp>.08&&Math.random()<.5)puff(lx+X([-.85,-.35,.25,.65][Math.floor(Math.random()*4)]),base+X(.05),u*.13,-X(.7),X(.16),260,Math.random()<.5?'#ffd042':'#ff8a2a');
   t<T?requestAnimationFrame(g):done()};requestAnimationFrame(g)});
 if(t0!==TOK)return NEVER;
 // 止まる：車体が前にのめって戻り、蒸気がふき出す
 s.classList.add('near','stop');tr.animate([{translate:'0'},{translate:X(.16)+'px'},{translate:-X(.05)+'px'},{translate:X(.02)+'px'},{translate:'0'}],{duration:620,easing:'ease-out'});Snd.fx('steam');for(let i=0;i<9;i++)puff(cx+X(-.95+.22*i),base+X(.12),u*.5,X((i-4)*.16),X(.35),1000);
 const sleep=ms=>new Promise(r=>{let h=setTimeout(r,ms*K);adv=()=>{clearTimeout(h);skip=true;r()};if(skip){clearTimeout(h);r()}});await sleep(480);if(t0!==TOK)return NEVER;
 // 社長が飛びおりる
 q('.lc').src=`img/te_${k}.webp`;const h=1.75*u,x1=cx+X(port?1.72:2.15),x0=cx-X(.48),y0=base+X(.95),y1=base-X(.42),pr=document.createElement('img');pr.alt='';pr.src=`img/${k}_j.webp`;pr.className='prs';pr.style.cssText=`height:${h}px;left:${-h/2}px;bottom:0`;fx.after(pr);Snd.fx('fly');
 const F=[];for(let i=0;i<=12;i++){const z=i/12,y=y0+(y1-y0)*z+X(1.5)*4*z*(1-z);F.push({transform:`translate(${(x0+(x1-x0)*z).toFixed(1)}px,${(-y).toFixed(1)}px) rotate(${(-14+14*z).toFixed(1)}deg) scale(${(.72+.28*z).toFixed(3)})`})}
 const end=F[12].transform;F.push({transform:end+' scale(1.14,.82)',offset:.93});F.push({transform:end});F.forEach((f,i)=>{if(i<=12)f.offset=i/12*.86});const an=pr.animate(F,{duration:skip?1:640*K,easing:'linear',fill:'forwards'});await Promise.race([an.finished.catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);if(t0!==TOK)return NEVER;
 Snd.fx('land');Snd.fx('fan');adv=null;
 const C=['#ffd042','#ff5f8c','#4fb7e8','#7ad060','#fff','#e23b2a'];if(!calm)for(let i=0;i<(port?44:70);i++){const e=document.createElement('i'),z=u*(.09+.05*Math.random());e.className='cf';e.style.cssText=`left:${Math.random()*100}%;width:${z}px;height:${z*.62}px;background:${C[i%6]}`;fx.append(e);e.animate([{transform:'translateY(-8vh)'},{transform:`translate(${(Math.random()-.5)*160}px,108vh) rotate(${Math.random()*1400-700}deg) rotateX(${900*Math.random()}deg)`}],{duration:2400+Math.random()*2200,delay:Math.random()*1500,iterations:3,fill:'backwards'})}
 s.insertAdjacentHTML('beforeend',`<h2 class="dela"><small>${fl(nameOf(p)+'が一番のり')}</small>${wv(name+'に到着！')}</h2>`)}
const arriveEnd=()=>{const s=$('#scene');s.hidden=true;s.innerHTML='';s.className='';hideWin()};
