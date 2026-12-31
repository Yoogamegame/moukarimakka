/* ---------- 電鉄会社と、会社ごとのカード ----------
   沿線 = その会社の駅か、同じ会社の駅にはさまれたマス。時代めぐりでは、当時の会社と名前にする */
const yr=()=>S&&S.era?eraY():2026;
/* 線の持ち主。いまの会社になる前は、当時の会社に分ける */
const coG=(c,y)=>c==='sk'?y>=1949?'hk':y>=1930?'kh':'sk':c==='hw'?y>=1944?'jr':'hw':c==='ky'?y>=1922?'nk':'ky':c==='sb'?y>=2025?'nk':'sb':c;
const CNAME={hk:'阪急',hs:'阪神',kh:'京阪',nk:'南海',mr:'大阪モノレール',ks:'北大阪急行',mz:'水間鉄道',ns:'能勢電鉄',sk:'新京阪',hw:'阪和電鉄',ky:'高野鉄道',sb:'泉北高速'};
const coN=(g,y=yr())=>g==='jr'?y<1907?'国鉄の前身':y<1987?'国鉄':'JR':g==='kt'?y<1944?'近鉄の前身':'近鉄':g==='mt'?y<2018?'市営地下鉄':'大阪メトロ':g==='hd'?y<1980?'路面電車':'阪堺電車':CNAME[g];
const coSt=(id,y=yr())=>[...new Set((CO[id]||[]).filter(c=>c[1]<=y).map(c=>coG(c[0],y)))];
const coTxt=id=>coSt(id).map(g=>coN(g)).join('・');
const coAll=g=>live().filter(k=>coSt(k).includes(g));
function coAt(id){if(NODE[id].t==='st')return coSt(id);const seen=new Set([id]),q=[id],n={};while(q.length){const a=q.pop();for(const b in NODE[a].adj){if(seen.has(b)||!NODE[b]||NODE[b].off)continue;seen.add(b);if(NODE[b].t==='st')coSt(b).forEach(g=>n[g]=(n[g]||0)+1);else q.push(b)}}return Object.keys(n).filter(g=>n[g]>1)}
const onCo=(p,g)=>coAt(p.node).includes(g);

/* 地図から駅をえらぶ。やめたら null */
function pickSt(p,L,text){const g=dist(S.dest),best=L.reduce((a,k)=>g[k]<g[a]?k:a);if(p.cpu||FAST)return Promise.resolve(best);const t=TOK;
 return new Promise(r=>{const show=()=>{$('#txt').textContent=`${text}\n${nm(picks.cur)}駅（目的地まで${g[picks.cur]}マス）`},see=()=>lookN(picks.cur,Cam.all?Cam.base*.75:Cam.free?Cam.z:Cam.tz);
  const fin=v=>{if(t!==TOK)return;picks=null;backFn=null;$('#opts').innerHTML='';Snd.fx(v?'ok':'no');r(v)};
  const mv=(dx,dy)=>{const c=NODE[picks.cur];let b=null;for(const id of L){if(id===picks.cur)continue;const o=NODE[id],x=o.x-c.x,y=o.y-c.y,al=x*dx+y*dy,off=Math.abs(x*dy)+Math.abs(y*dx);if(al<=4)continue;const s=al+off*2.2;if(!b||s<b[0])b=[s,id]}if(b){picks.cur=b[1];Snd.fx('cur');show();see()}};
  setWin(p,'');picks={map:new Map(L.map(k=>[k,null])),cur:best,mv,gd:g,ch:p.ch,cyc(d){const K=[...L].sort((a,b)=>g[a]-g[b]);picks.cur=K[(K.indexOf(picks.cur)+d+K.length)%K.length];Snd.fx('cur');show();see()},done:()=>fin(picks.cur),tap(x,y){let b=null;for(const id of L){const o=NODE[id],d=Math.hypot(o.x-x,o.y-y);if(d<46/Math.min(1,Cam.z)&&(!b||d<b[0]))b=[d,id]}if(!b)return;if(b[1]===picks.cur)return fin(picks.cur);picks.cur=b[1];Snd.fx('cur');show()}};
  const o=$('#opts');o.innerHTML='';o.className='box pk2';for(const[n,f,c]of[['ここに行く',()=>fin(picks.cur),'it'],[BK,()=>fin(null),'it bk']]){const b=document.createElement('button');b.className=c;b.innerHTML=n;b.onclick=f;o.append(b)}backFn=()=>fin(null);o.firstChild.focus({preventScroll:true});Cam.tz=Math.max(Cam.tz,Cam.base*.66);show();see()})}

/* カード。CS=使えるようになる年  CN=使える場所の条件  CK=札の色 */
const RC={
hkpass:['阪急全線きっぷ','阪急の沿線で使える。阪急の好きな駅へ飛ぶ（目的地はのぞく）',2500,3,1921,'hk'],
hkdev:['沿線開発カード','阪急の3つの駅から1つ選び、行かずに半額で買える',2500,3,1921,'hk',1],
hscheer:['阪神応援カード','試合に勝てばお金。阪神の沿線に物件があるほど増える',1000,4,1924,'hs',1],
khagain:['京阪複々線カード','京阪の沿線で使える。サイコロが1つ増え、2回つづけて動ける',2200,3,1910,'kh'],
ktexp:['近鉄ロング特急きっぷ','近鉄の沿線で使える。出た目の3倍進む',1500,3,1944,'kt'],
nkair:['南海空港特急きっぷ','難波か関西空港へ飛ぶ。旅のおみやげ代つき',1200,3,1994.6,'nk',1],
mtpass:['地下鉄1日乗車券','地下鉄の沿線で使える。地下鉄の好きな駅へ飛ぶ（目的地はのぞく）',3000,3,1961,'mt'],
jrloop:['環状線ぐるぐるきっぷ','大阪環状線の好きな駅へ、どこからでも飛ぶ（目的地はのぞく）',3500,2,1964,'jr',1],
jrshin:['新幹線出張きっぷ','新大阪へ飛んで、そこからサイコロをふる',1500,3,1964.9,'jr',1],
mrsky:['モノレール空中散歩カード','近くのモノレールの駅へ飛び、沿線のスタンプをぜんぶ押す',4500,2,1990.5,'mr',1],
hdtram:['ちんちん電車カード','3か月ゆっくりしか進めない。かわりに毎月、多めのお金',800,3,1911,'hd',1],
ksext:['北急線路延長カード','線路をのばして、目的地に10マス近い駅まで進む',3500,2,1970.2,'ks',1],
mzpray:['水間観音おまいりカード','水間観音へ飛ぶ。スッカラカンが離れ、3か月お守りが効く',1200,3,1926,'mz',1],
nssato:['のせでん里山カード','妙見口へ飛ぶ。山のみやげに、カードを3枚もらえる',1000,3,1924,'ns',1],
cohalt:['運転見合わせカード','会社を1つ選ぶ。その沿線にいる、ほかの社長は1回休み',3000,2,0,''],
codia:['ダイヤ改正カード','全員が、いまいる沿線の、別の駅へ飛んでいく',1200,2,0,''],
coearn:['沿線決算カード','会社を1つ選び、沿線にある自分の物件の収益をいますぐもらう',3500,2,0,''],
coride:['乗り鉄カード','これまでに乗った会社の数だけ、お金がもらえる',1000,3,0,'']};
const CS={},CN={},CK={},COCOL={hk:'#8a2733',hs:'#c98a00',kh:'#1c7f4d',kt:'#d2521e',nk:'#1f7f9e',mt:'#2756c4',jr:'#1573c9',mr:'#4a7f2c',hd:'#6a4fb0',ks:'#b0392f',mz:'#a14d7a',ns:'#7a6a1e'};
for(const k in RC){const[n,d,c,w,y,g,any]=RC[k];CD[k]=[n,d,'鉄',c];CDW[k]=w;CS[k]=y;CK[k]=COCOL[g]||'#0f7a72';if(g&&!any)CN[k]=p=>onCo(p,g)}
const cardOk=k=>!S||!(CS[k]>yr());
const noCo=(p,g)=>keepBack(p,`${coN(g)}の沿線にいるときだけ使える。`);
async function flySt(p,L,text){const k=await pickSt(p,L.filter(k=>k!==p.node&&k!==S.dest),text);if(!k)return{keep:true};await fly(p,k);return{land:true}}
const coInc=(p,g)=>propsOf(p).filter(x=>coSt(x.st).includes(g)).reduce((a,x)=>a+x.c*x.y/100,0);
const coList=()=>[...new Set(live().flatMap(k=>coSt(k)))];
Object.assign(CF,{
hkpass:p=>onCo(p,'hk')?flySt(p,coAll('hk'),'阪急の、好きな駅へ行ける。'):noCo(p,'hk'),
mtpass:p=>onCo(p,'mt')?flySt(p,coAll('mt'),'地下鉄の、好きな駅へ行ける。'):noCo(p,'mt'),
jrloop:p=>flySt(p,LOOP.filter(isLive),'環状線の、好きな駅へ行ける。'),
async hkdev(p){const c=x=>x.c/2,free=k=>PR[k].filter(x=>S.own[x.id]===undefined&&c(x)<=p.money),L=coAll('hk').filter(k=>free(k).length).sort(()=>R()-.5).slice(0,3);if(!L.length)return keepBack(p,'阪急の沿線に、買える物件がない。');const w=k=>free(k).reduce((a,x)=>a+x.c*x.y,0);
 const id=p.cpu||FAST?L.sort((a,b)=>w(b)-w(a))[0]:await ask(p,'どの駅の開発に乗りだす？ 物件は半額。',L.map(k=>({t:nm(k),s:`空き${free(k).length}件`,v:k})),undefined,'l');const h=p.half;p.half=true;lookN(id);await buy(p,id);p.half=h;lookN(p.node);return null},
async hscheer(p){Snd.fx('slot');await say(p,'今夜は大一番。\n阪神電車で応援に行こう！');if(R()<.55){Snd.fx('fan');await gain(p,Math.round((1500*yf()+coInc(p,'hs')*.5)/10)*10,'逆転勝ち！ 沿線は大にぎわい！')}else await say(p,'おしくも負け…。\nまた明日、応援しよう。');return null},
khagain:p=>onCo(p,'kh')?{dice:2,again:true}:noCo(p,'kh'),
async ktexp(p){if(!onCo(p,'kt'))return noCo(p,'kt');const n=await roll(p,S.dice,'の3倍！');Snd.fx('horn');await say(p,`特急は止まらない！\n3倍の${n*3}マス進む！`);return{steps:n*3}},
async nkair(p){const g=dist(S.dest),L=['難波','関西空港'].filter(k=>isLive(k)&&k!==p.node);const k=p.cpu||FAST||L.length<2?L.sort((a,b)=>g[a]-g[b])[0]:await ask(p,'どっち行きに乗る？',L.map(k=>({t:nm(k),s:`目的地まで${g[k]}マス`,v:k})),undefined,'l');await fly(p,k);await gain(p,700*yf(),'旅のおみやげが、よく売れた！');return{land:true}},
async jrshin(p){if(p.node==='新大阪')return keepBack(p,'もう新大阪にいる。');await fly(p,'新大阪');if(p.node===S.dest)return{land:true};await say(p,'新大阪に着いた！\nここから、サイコロをふって進む。');return null},
async mrsky(p){const d=dist(p.node),M=coAll('mr');if(!onCo(p,'mr')||NODE[p.node].t!=='st')await fly(p,M.reduce((a,k)=>d[k]<d[a]?k:a));const L=M.filter(k=>!p.st.includes(k));let b=0;for(const k of L){p.st.push(k);b+=STAMP[p.st.length]||0}Snd.fx('stamp');await say(p,L.length?`空からの眺めは最高！\n沿線の${L.length}駅のスタンプを押した。`:'空からの眺めは最高！\nスタンプは、もうぜんぶ押してある。');if(b){Snd.fx('fan');await gain(p,b*yf(),'スタンプのごほうびをもらった！')}return{land:true}},
async hdtram(p){p.slow=3;p.tram=3;hud();Snd.fx('horn');await say(p,'ちんちん電車で、のんびり旅。\n3か月、サイコロの目は2まで。毎月お金が入る。');return null},
async ksext(p){const g=dist(S.dest),d=dist(p.node),now=g[p.node];if(now<6)return keepBack(p,'もう目的地は、すぐそこ。');const w=Math.max(1,now-10),L=live().filter(k=>k!==S.dest&&k!==p.node&&g[k]<now),k=L.reduce((a,k)=>Math.abs(g[k]-w)*100+d[k]<Math.abs(g[a]-w)*100+d[a]?k:a);Snd.fx('horn');await say(p,'線路が、ぐんぐんのびていく…！');await fly(p,k);return{land:true}},
async mzpray(p){if(p.node!=='水間観音')await fly(p,'水間観音');if(S.sp.p===idx(p)){const w=spk();S.sp={p:-1,big:0,mo:0,k:null};hud();Snd.fx('fan');Snd.play(tune());await say(w,'観音さまには、かなわん…。\nおいとましますわ。')}p.guard=3;hud();await say(p,'厄よけのお守りをもらった。\n3か月、できごとでお金が減らない。');return{land:true}},
async nssato(p){if(p.node!=='妙見口')await fly(p,'妙見口');const L=[drawCard(),drawCard(),drawCard()];p.cards.push(...L);Snd.fx('card');await say(p,'山のみやげは…\n'+L.map(k=>CD[k][0]).join('、')+'！');await trim(p);return{land:true}},
async cohalt(p){const O=others(p),L=coList().map(g=>[g,O.filter(q=>onCo(q,g))]).filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length);if(!L.length)return keepBack(p,'どの沿線にも、相手がいない。');const i=p.cpu||FAST?0:await ask(p,'どの会社を止める？',L.slice(0,6).map(([g,q],v)=>({t:coN(g),s:q.map(x=>x.name).join('・'),v})),undefined,'l');const[g,Q]=L[i];Snd.fx('bad');await say(p,`${coN(g)}は、点検のため\n運転を見合わせます。`);for(const q of Q)if(!await blocked(q)){q.skip=1;await say(q,'電車が動かない…。\n1回休みです。')}hud();return null},
async codia(p){for(const q of S.players){if(q.away>0)continue;const M=coAt(q.node),L=M.length?coAll(pick(M)).filter(k=>k!==q.node&&k!==S.dest):[];q.node=L.length?pick(L):lost_(q.node,4,14)}Snd.fx('fly');hud();lookN(p.node);await say(p,`ダイヤ改正！ 全員の行き先が変わった。\n${nameOf(p)}は${nm(p.node)}に着いた。`);return null},
async coearn(p){const L=coList().map(g=>[g,Math.round(coInc(p,g)/10)*10]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(!L.length)return keepBack(p,'沿線に、まだ物件を持っていない。');const i=p.cpu||FAST?0:await ask(p,'どの会社の沿線で決算する？',L.slice(0,6).map(([g,v],n)=>({t:coN(g),s:fm(v),v:n})),undefined,'l');await gain(p,L[i][1],`${coN(L[i][0])}の沿線から、\n収益が入った！`);return null},
async coride(p){const G=new Set(p.st.flatMap(k=>coSt(k)));await gain(p,G.size*300*yf(),`これまでに乗ったのは${G.size}社！\n乗り鉄として表彰された！`);return null}});
{const best=(p,L)=>{const g=dist(S.dest);return Math.min(...L.filter(k=>k!==S.dest&&k!==p.node).map(k=>g[k]))},far=(p,c,L)=>c.d-best(p,L)>c.avg+3||c.sp&&R()<.3;
Object.assign(CT,{hkpass:(p,c)=>onCo(p,'hk')&&far(p,c,coAll('hk')),mtpass:(p,c)=>onCo(p,'mt')&&far(p,c,coAll('mt')),jrloop:(p,c)=>far(p,c,LOOP.filter(isLive)),hkdev:p=>p.money>3000&&R()<.6,hscheer:()=>R()<.6,khagain:(p,c)=>onCo(p,'kh')&&c.d>c.avg+3,ktexp:(p,c)=>onCo(p,'kt')&&c.d>c.avg*2,
nkair:(p,c)=>c.d-Math.min(...['難波','関西空港'].filter(isLive).map(k=>dist(S.dest)[k]))>c.avg+2,jrshin:(p,c)=>p.node!=='新大阪'&&c.d-dist(S.dest)['新大阪']>4,mrsky:(p,c)=>c.d>12&&R()<.4,hdtram:(p,c)=>c.d>25&&!c.sp&&R()<.5,ksext:(p,c)=>c.d>12,mzpray:(p,c)=>c.sp&&R()<.7,nssato:(p,c)=>p.cards.length<5&&dist(S.dest)['妙見口']<c.d+4&&R()<.5,
cohalt:p=>others(p).some(q=>coAt(q.node).length)&&R()<.5,codia:(p,c)=>c.d>20&&R()<.4,coearn:p=>Math.max(0,...coList().map(g=>coInc(p,g)))>2500,coride:p=>R()<.4})}
