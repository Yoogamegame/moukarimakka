/* 盤面：マスのつながり・道のり計算・地図の描画 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* 地図データは1升54の座標。盤面は、マスのあいだをゆったり取るため1.5倍に広げて使う */
{const K=1.5,m=v=>Array.isArray(v)?v.map(m):typeof v==='number'?v*K:v;for(const k of['C','W','H'])GEO[k]*=K;GEO.riv=Object.fromEntries(Object.entries(GEO.riv).map(([k,v])=>[k,m(v)]));for(const n in GEO.muni)GEO.muni[n]=GEO.muni[n].replace(/-?\d+(\.\d+)?/g,q=>+(q*K).toFixed(1))}
const CELL=GEO.C,TILT=.82;
const rng=s=>()=>(s=(s*48271)%2147483647)/2147483647;
/* ---- マスをつくる ---- */
const NODE={},LINKS=[];
for(const id in ST)NODE[id]={id,t:'st',x:GEO.cell[id][0]*CELL,y:GEO.cell[id][1]*CELL,adj:{}};
{const r=rng(2025);let bag=[];const draw=()=>{if(!bag.length)bag='bbbbbbbbrrrrryyyyyyss'.split('').map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);return bag.pop()};
 for(const[id,x,y]of GEO.sq)NODE[id]={id,t:draw(),x:x*CELL,y:y*CELL,adj:{},sea:id[0]==='s'}}
/* 機関車の通り道。曲がり角は、線路の絵と同じ半升の円弧でまわる */
const bend=p=>{const o=[p[0]],R=CELL/2;for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[i-1],p[i],p[i+1]],u=[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])],v=[Math.sign(c[0]-b[0]),Math.sign(c[1]-b[1])];if(u[0]===v[0]&&u[1]===v[1])continue;for(let k=0;k<=6;k++){const t=k/6*Math.PI/2,s=1-Math.sin(t),e=1-Math.cos(t);o.push([b[0]-u[0]*R*s+v[0]*R*e,b[1]-u[1]*R*s+v[1]*R*e])}}o.push(p[p.length-1]);return o};
for(const[k,sea]of[['link',0],['sea',1]])for(const[a,b,q,y,z,k2]of GEO[k]){const p=q.map(c=>[c[0]*CELL,c[1]*CELL]);LINKS.push({p,sea,a,b,y:y||0,z:z||1e5,k:k2,q,r:sea?p:bend(p)})}
for(const id in NODE)NODE[id].t0=NODE[id].t;
const nm=id=>ST[id]?id:'',sign=id=>SHORT[id]||id;
/* 幅優先で全マスまでの距離 */
let dcache={},dn=0,LIVE=Object.keys(ST);const live=()=>LIVE,isLive=id=>!!NODE[id]&&NODE[id].t==='st'&&!NODE[id].off;
function dist(to){if(dcache[to])return dcache[to];if(++dn>40){dcache={};dn=0}const d={[to]:0},q=[to];for(let i=0;i<q.length;i++)for(const k in NODE[q[i]].adj)if(d[k]===undefined){d[k]=d[q[i]]+1;q.push(k)}return dcache[to]=d}
/* n歩で行けるマス。来た道へは引き返せない。行き止まりには、ちょうどの数でしか入れない。戻り値: Map(マス→道順) */
function reach(from,n,stop){let L=new Map([[from+'|',null]]);const lay=[L],out=new Map(),ends=new Map();
 const trace=(key,i)=>{const p=[];while(key){p.unshift(key.split('|')[0]);key=lay[i].get(key);i--}return p};
 for(let i=1;i<=n;i++){const M=new Map();for(const key of L.keys()){const[c,pv]=key.split('|'),ks=Object.keys(NODE[c].adj);if(pv&&ks.length<2){if(!ends.has(c))ends.set(c,[key,i-1]);continue}for(const k of ks){if(k===pv)continue;const nk=k+'|'+c;if(!M.has(nk))M.set(nk,key)}}lay.push(M);L=M;
  if(stop&&i<n)for(const key of M.keys())if(key.split('|')[0]===stop&&!out.has(stop))out.set(stop,trace(key,i))}
 for(const key of L.keys()){const c=key.split('|')[0];if(!out.has(c))out.set(c,trace(key,n))}
 // 数が余ったままでは、行き止まりに入れない。ほかに行き先がひとつもないときだけ、行き止まりで止まる
 if(!out.size)for(const[c,[key,i]]of ends)out.set(c,trace(key,i));return out}
/* ---- カメラ ---- */
const cv=$('#cv'),cx=cv.getContext('2d');
const Cam={x:3300,y:4050,z:1,tx:3300,ty:4050,tz:1,base:1,free:false,all:false};
const ZMIN=()=>Cam.base*.5,ZMAX=()=>Cam.base*1.7;
let VW=0,VH=0,DPR=1,wide=true;
function resize(){VW=cv.clientWidth;VH=cv.clientHeight;DPR=Math.min(devicePixelRatio||1,VW*VH>1.6e6?1.5:2.5);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);wide=VW>VH;Cam.base=wide?Math.max(.9,Math.min(3.6,VH/350))/* テレビで見ても、駅名と電車が読める大きさ */:Math.max(.95,Math.min(2.1,VW/370));Cam.tz=Cam.base;stat.key=''}
const rem=()=>parseFloat(getComputedStyle(document.documentElement).fontSize);
/* 下の枠の、本当の高さをはかって、見えている所のまん中に合わせる */
let wt_=[0,0];const winTop=()=>{const n=performance.now();if(n-wt_[0]>140){const b=$(picks&&$('#opts').childElementCount?'#win':'#talk').getBoundingClientRect();wt_=[n,b.height?b.top:VH*.7]}return wt_[1]};
function area(){const r=rem(),x=wide&&document.documentElement.classList.contains('f169')?Math.max(0,(VW-VH*16/9)/2):0;return wide&&Cam.all?{l:x,r:x,t:$('#hud').hidden?r:3.3*r,b:picks||$('#win').hidden?.5*r:Math.max(.5*r,VH-winTop())}:wide?{l:x,r:x,t:$('#hud').hidden?r:3.5*r,b:$('#win').hidden?r:Math.min(VH*.5,Math.max(4*r,VH-winTop()+(picks?r*.6:0)))}:{l:0,r:0,t:8.5*r,b:$('#win').hidden?2*r:12*r}}
let inset={l:0,r:0,t:0,b:0};
const mid=()=>[(inset.l+VW-inset.r)/2,(inset.t+VH-inset.b)/2];
/* Cam.all＝全体図。簡単な絵で一気に切りかえ、ふだんの盤面はそこまで引けないようにして軽くする */
function look(x,y,z){if(Cam.all){Cam.all=false;stat.key='';Cam.x=x;Cam.y=y;Cam.z=z||Cam.base}Cam.free=false;Cam.tx=x;Cam.ty=y;Cam.tz=z||Cam.base}
const follow=(x,y)=>{if(Cam.all)look(x,y);Cam.free=false;Cam.tx=x;Cam.ty=y};
const lookN=(id,z)=>look(NODE[id].x,NODE[id].y,z);
function fit(pts,max=Cam.base){const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);const w=VW-inset.l-inset.r-40,h=VH-inset.t-inset.b-40;look((a+b)/2,(c+d)/2,Math.max(ZMIN(),Math.min(max,w/(b-a+110),h/((d-c)*TILT+130))))}
function fitAll(l=0){Cam.all=true;$('#app').classList.toggle('allm',!!(wide&&picks));if(wide)inset=area();const w=VW-inset.l-inset.r-l-30,h=VH-inset.t-inset.b-20,W=GEO.W-1000,H=GEO.H-1000;Cam.z=Cam.tz=Math.min(w/(W+160),h/(H*TILT+260));Cam.x=Cam.tx=GEO.W/2-l/2/Cam.z;Cam.y=Cam.ty=GEO.H/2;Cam.all=true;Cam.free=false;stat.key=''}
function toggleAll(id){if(Cam.all){const o=NODE[id];look(o.x,o.y,Cam.pz)}else{Cam.pz=Math.max(ZMIN(),Cam.tz);fitAll()}}
const toS=(x,y)=>{const[m,n]=mid();return[(x-Cam.x)*Cam.z+m,(y-Cam.y)*Cam.z*TILT+n]};
const toW=(sx,sy)=>{const[m,n]=mid();return[(sx-m)/Cam.z+Cam.x,(sy-n)/Cam.z/TILT+Cam.y]};
/* ---- 四季の色 ---- */
const SEA={spring:{g:['#9ad86c','#8fd062','#a5de78'],sea:'#3fb4d8',tr:['#ffb7cf','#f595b7','#ffe3ec']},summer:{g:['#6cc64e','#60ba45','#78cf58'],sea:'#1f9ed2',tr:['#3f9e3c','#2a7d31','#8fd86a']},autumn:{g:['#c3c45a','#b7b84e','#d2d06c'],sea:'#3a9fc0',tr:['#e8622a','#c23f17','#ffc04a']},winter:{g:['#eef4fa','#e3ecf5','#f6fafd'],sea:'#5b9fc6',tr:['#b9cfdd','#8caabd','#ffffff']}};
const seasonOf=m=>m>=3&&m<=5?'spring':m<=8&&m>=6?'summer':m>=9&&m<=11?'autumn':'winter';
let season='spring';
/* ---- 地面 ---- */
const MUNI=Object.entries(GEO.muni).map(([n,d],i)=>({n,p:new Path2D(d),c:i%3}));
const LAND=new Path2D(Object.values(GEO.muni).join(''));
const curve=(p,close)=>{let d='M'+p[0];for(let i=1;i<p.length-1;i++)d+='Q'+p[i]+' '+[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];return new Path2D(d+'L'+p[p.length-1]+(close||''))};
const V=GEO.riv;V.yodo.unshift([5769,645]);V.yama.unshift([6840,5055]);V.yodo.push([2385,4249]);/* 川は、府のはしの海まで届かせる */const YODO=curve(V.yodo),YAMATO=curve(V.yama);
let TRACK=new Path2D(),FERRY=new Path2D();
const railMap=L=>{const M=new Map(),add=(x,y,b)=>{const k=x+','+y,o=M.get(k);if(o)o.m|=b;else M.set(k,{x:x*CELL,y:y*CELL,m:b})};for(const e of L){if(e.sea)continue;const q=e.q;for(let i=1;i<q.length;i++){const[a,b]=q[i-1],[c,d]=q[i];const dx=Math.sign(c-a),dy=Math.sign(d-b);let x=a,y=b;while(x!==c||y!==d){add(x,y,dx>0?2:dx<0?8:dy>0?4:1);x+=dx;y+=dy;add(x,y,dx>0?8:dx<0?2:dy>0?1:4)}}}return M};
const RAIL=railMap(LINKS);let RAILS=[...RAIL.values()].sort((a,b)=>a.y-b.y||a.x-b.x);
/* 何年の路線図にするか。null は現代。まだできていない駅は、線路が先にあればただのマス、なければ地図に出さない */
let ERA=undefined,TINT=null;const stat={c:document.createElement('canvas'),key:''},mapDirty=()=>stat.key='';
function setEra(y){if(ERA===y)return;ERA=y;const Y=y===null?2027:y;for(const id in NODE){const o=NODE[id];o.adj={};o.off=true;o.t=o.t0==='st'&&(GEO.open[id]||0)>Y?'byrb'[(id.length*7+id.charCodeAt(0))%4]:o.t0}
 const L=LINKS.filter(e=>e.y<=Y&&e.z>Y);for(const e of L){const A=NODE[e.a].adj,B=NODE[e.b].adj;if(A[e.b]&&A[e.b].length<=e.r.length)continue;A[e.b]=e.r;B[e.a]=[...e.r].reverse()}
 const Q=['梅田'];NODE['梅田'].off=false;for(const c of Q)for(const k in NODE[c].adj)if(NODE[k].off){NODE[k].off=false;Q.push(k)}
 const D=L.filter(e=>!NODE[e.a].off);TRACK=new Path2D();FERRY=new Path2D();for(const e of D){const q=e.sea?FERRY:TRACK;e.p.forEach((c,i)=>i?q.lineTo(...c):q.moveTo(...c))}
 RAILS=[...railMap(D).values()].sort((a,b)=>a.y-b.y||a.x-b.x);LIVE=Object.keys(ST).filter(isLive);dcache={};dn=0;mapDirty()}
/* 木と名所を、線路をよけて置く（線路は半マス刻みの格子で調べる） */
const TREES=[],MARKS=[],MISS=[];
{const r=rng(77),h=CELL/2,busy=new Set(),kk=(a,b)=>a*10000+b;for(const e of LINKS)if(!e.sea)for(let i=1;i<e.p.length;i++){const[a,b]=e.p[i-1],[c,d]=e.p[i];busy.add(kk(a/h,b/h));busy.add(kk(c/h,d/h));busy.add(kk((a+c)/2/h,(b+d)/2/h))}
 const sg=new Map();for(const id in ST){const o=NODE[id];const w=sign(id).length*11+12;for(let x=-w;x<=w;x+=h)sg.set(kk(Math.round((o.x+x)/h),Math.round((o.y-40)/h)),1)}
 const clear=(x,y,d)=>{for(let a=Math.ceil((x-d)/h);a<=(x+d)/h;a++)for(let b=Math.ceil((y-d)/h);b<=(y+d)/h;b++)if(busy.has(kk(a,b)))return false;return true},free=(x,y,d)=>{for(let a=Math.ceil((x-d)/h);a<=(x+d)/h;a++)for(let b=Math.ceil((y-d*.7)/h);b<=(y+d*.7)/h;b++)if(sg.has(kk(a,b)))return false;return true};
 const G=new Map(),hit=(x,y,d,own)=>{const a=Math.floor(x/90),b=Math.floor(y/90);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const m of G.get(kk(a+i+50,b+j+50))||[])if(Math.hypot(m.x-x,m.y-y)<d+(m.s>20?26:0))return true;return false},put=m=>{const k=kk(Math.floor(m.x/90)+50,Math.floor(m.y/90)+50);(G.get(k)||G.set(k,[]).get(k)).push(m)};
 const muni=(x,y)=>{for(const u of MUNI)if(cx.isPointInPath(u.p,x,y))return u.n},wet=(x,y,w=70)=>{cx.lineWidth=w;return cx.isPointInStroke(YODO,x,y)||cx.isPointInStroke(YAMATO,x,y)};
 // 名所：駅のそばの、線路にかからない空き地に
 for(const id in ST){for(const k of ST[id][1]?ST[id][1].split('+'):[]){const n=NODE[id];let best=null;for(let ox=-1.9;ox<=1.9;ox+=.25)for(let oy=-1.8;oy<=1.9;oy+=.25){const x=n.x+ox*CELL,y=n.y+oy*CELL,d=Math.hypot(ox,oy);if(best&&d>=best[0]||!clear(x,y,47)||hit(x,y,45))continue;best=[d,x,y]}if(best){const m={id,x:best[1],y:best[2],k,s:k==='kofunL'?104:82};MARKS.push(m);put(m)}else{for(let ox=-2.6;ox<=2.6;ox+=.25)for(let oy=-2.4;oy<=2.4;oy+=.25){const x=n.x+ox*CELL,y=n.y+oy*CELL,d=Math.hypot(ox,oy);if(best&&d>=best[0]||!clear(x,y,40)||hit(x,y,26))continue;best=[d,x,y]}if(best){const m={id,x:best[1],y:best[2],k,s:64};MARKS.push(m);put(m)}else MISS.push([id,k])}}}
 // 山：府の北・東・南のはし
 const HIL='能勢町 豊能町 箕面市 茨木市 高槻市 島本町 交野市 四條畷市 千早赤阪村 河南町 太子町 河内長野市 和泉市 岸和田市 貝塚市 泉佐野市 阪南市 岬町 泉南市 柏原市'.split(' ');
 for(let i=0,c=0;i<9000&&c<210;i++){const x=450+r()*(GEO.W-900),y=450+r()*(GEO.H-900);if(!clear(x,y,66)||hit(x,y,66)||!cx.isPointInPath(LAND,x,y)||!HIL.includes(muni(x,y)))continue;const t={x,y,s:122+r()*44,k:'h'};TREES.push(t);put({...t,s:60});c++}
 // 木と家：空いた升に、ところどころ。詰めこまず、草地を残す
 for(let j=1;j*CELL<GEO.H;j++)for(let i=1;i*CELL<GEO.W;i++){if(RAIL.has(i+','+j))continue;const x=i*CELL,y=j*CELL,q=r();if(q>.68||!cx.isPointInPath(LAND,x,y)||wet(x,y))continue;const c=muni(x,y)==='大阪市',n=q<.16?3:q<.38?2:1;
  if(r()<(c?.34:.1)){const X=x+(r()-.5)*24,Y=y+12;if(!hit(X,Y,30)){const t={x:X,y:Y,s:50+r()*6,k:'c'+Math.floor(c?1+r()*6:r()*4),f:1};TREES.push(t);put(t)}continue}
  const kind=r();for(let a=0;a<n;a++){const X=x+(r()-.5)*46,Y=y+(r()-.4)*40;if(hit(X,Y,20)||!clear(X,Y,30))continue;const t={x:X,y:Y,s:40+r()*12,k:'t'+(kind<.5?1:kind<.75?0:2),f:1};TREES.push(t);put(t)}}
 // 府の外はぜんぶ海。船やくじらを、ぽつぽつと
 const SK=['ship','whale','motorboat','boat','fish'];for(let i=0,c=0;i<4000&&c<34;i++){const x=(r()*1.5-.25)*GEO.W,y=(r()*1.3-.15)*GEO.H;cx.lineWidth=330;if(cx.isPointInPath(LAND,x,y)||cx.isPointInStroke(LAND,x,y)||!clear(x,y,120)||TREES.some(t=>t.w&&Math.hypot(t.x-x,t.y-y)<520))continue;TREES.push({x,y,s:c%5===1?92:74,k:SK[c%5],w:1});c++}}
/* 府の形からはみ出す駅と線路の下に敷く、小さな陸地 */
const ISLE=new Path2D();{const on=(x,y)=>cx.isPointInPath(LAND,x,y),dot=(x,y,q)=>{ISLE.moveTo(x+q,y);ISLE.arc(x,y,q,0,7)};for(const o of RAIL.values())if(!on(o.x,o.y))dot(o.x,o.y,58);for(const k in NODE)if(k[0]!=='s'&&!on(NODE[k].x,NODE[k].y))dot(NODE[k].x,NODE[k].y,80);for(const m of MARKS)if(!on(m.x,m.y))dot(m.x,m.y,62)}
/* 駅名の札：線路・マス・ほかの札にいちばんかぶらない場所を、駅ごとに選ぶ */
const LF=18.5;const SPOT={};{const T=TILT,ids=Object.keys(ST),W={},rects=new Map(),kk=(a,b)=>a+','+b,near=(x,y,f)=>{const a=Math.round(x/CELL),b=Math.round(y/CELL/T);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const L=rects.get(kk(a+i,b+j));if(L)for(const q of L)f(q)}};
 const add=(o,q)=>{const k=kk(Math.round(o.x/CELL),Math.round(o.y/CELL));(rects.get(k)||rects.set(k,[]).get(k)).push(q)};
 for(const o of RAILS){const x=o.x,y=o.y*T,h=CELL/2*T;if(o.m&1)add(o,[x-14,y-h,x+14,y,1]);if(o.m&4)add(o,[x-14,y,x+14,y+h,1]);if(o.m&2)add(o,[x,y-13,x+CELL/2,y+13,1]);if(o.m&8)add(o,[x-CELL/2,y-13,x,y+13,1])}
 for(const id in NODE){const o=NODE[id];add(o,[o.x-18,o.y*T-17,o.x+18,o.y*T+16,3.5])}
 for(const id of ids)W[id]=[...sign(id)].reduce((a,c)=>a+(/[ぁ-んァ-ヶー]/.test(c)?13:15.5)*LF/15,0)/2+7;
 const box=(id,p)=>{const o=NODE[id];return[o.x+p[0]-W[id],o.y*T+p[1]-LF*.8,o.x+p[0]+W[id],o.y*T+p[1]+LF*.8]},ov=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
 const cost=(id,p)=>{const b=box(id,p);let c=p[2]||0;near(NODE[id].x,NODE[id].y*T,q=>c+=ov(b,q)*q[4]);for(const j of ids)if(j!==id&&SPOT[j]&&Math.abs(NODE[j].x-NODE[id].x)<220&&Math.abs(NODE[j].y-NODE[id].y)<110)c+=ov(b,box(j,SPOT[j]))*7;return c};
 for(let t=0;t<4;t++)for(const id of ids){const w=W[id],L=[];for(const s of[1,-1]){for(const[e,y,k]of[[14,-27,0],[14,27,10],[20,0,60],[4,-31,20],[4,31,30],[22,-37,50],[22,37,60]])L.push([s*(e+w),y,k+(s<0?6:0)])}L.push([0,-31,40],[0,31,50]);let b=null;for(const p of L){const c=cost(id,p);if(!b||c<b[0])b=[c,p]}SPOT[id]=b[1]}}
const STAND=[...TREES,...MARKS].sort((a,b)=>a.y-b.y);
const FONT='"Moukaru Kana","Mochiy Pop P One","Hiragino Maru Gothic ProN","Noto Sans CJK JP",sans-serif';
// 絵の置き方: [大きさ, 足もとまでのずれ]
const OFF={t:.186,h:.105,c:.196,m:.205};
const put1=(c,k,w,dy,h=w)=>{const a=ATLAS[k],T=a&&a[4]?ATL2:ATL;if(!a||!T)return;c.drawImage(T,a[0],a[1],a[2],a[3],-w/2,-h/2+dy,w,h)};
const PAT={};const pat=(c,k)=>PAT[k]||(TEX[k]?(PAT[k]=c.createPattern(TEX[k],'repeat')):null);
let washes=()=>[],owner=()=>null,flipped=()=>false,marks=()=>[];const sq=t=>flipped()?t==='b'?'r':t==='r'?'b':t:t;
const worth=id=>ST[id][3].reduce((a,s)=>a+s[1],0),SIGNS=Object.keys(ST).sort((a,b)=>worth(b)-worth(a));
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fill()};
/* 駅名の札。c は駅の中心に合わせた座標 */
function plate(c,id,x,y,f=LF,bg='#fff'){c.font='400 '+f+'px '+FONT;const t=sign(id),w=c.measureText(t).width/2+6,h=f*.72;c.fillStyle='rgba(20,20,45,.28)';rr(c,x-w-1,y-h+3,w*2+4,h*2+1,4);c.fillStyle='#1a1020';rr(c,x-w-2,y-h-2,w*2+4,h*2+4,5);const u=owner(id),own=u&&bg==='#fff';c.fillStyle=own?u.c:bg;rr(c,x-w,y-h,w*2,h*2,3.500);c.fillStyle=u?own?u.d:u.c:'#e2472e';c.fillRect(x-w,y+h-3,w*2,3);if(own){c.lineJoin='round';c.lineWidth=f*.2;c.strokeStyle=u.d;c.strokeText(t,x,y-.5)}c.fillStyle=own?'#fff':'#1d2340';c.fillText(t,x,y-.5)}
/* 独占した駅は、駅まるごとを社長の色に染めて、旗を立てる */
const DYE={},dye=w=>{if(DYE[w.i])return DYE[w.i];const a=ATLAS['st_'+w.i],T=a&&a[4]?ATL2:ATL;if(!a||!T)return null;const k=document.createElement('canvas');k.width=a[2];k.height=a[3];const g=k.getContext('2d'),im=()=>g.drawImage(T,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);im();g.globalCompositeOperation='multiply';g.fillStyle=w.c;g.fillRect(0,0,a[2],a[3]);g.globalCompositeOperation='destination-in';im();g.globalCompositeOperation='source-over';return DYE[w.i]=k};
function stPut(c,id){const w=owner(id),k=w&&dye(w);if(!k)return put1(c,'st_'+(w?w.i:'n'),56,-2);c.drawImage(k,-28,-30,56,56);
 c.lineJoin=c.lineCap='round';c.strokeStyle='#1a1020';c.lineWidth=4.4;c.beginPath();c.moveTo(0,-20);c.lineTo(0,-45);c.stroke();c.beginPath();c.moveTo(0,-45);c.lineTo(20,-38.500);c.lineTo(0,-31.500);c.closePath();c.lineWidth=4;c.stroke();c.fillStyle=w.c;c.fill();c.strokeStyle='#ffe07a';c.lineWidth=1.9;c.beginPath();c.moveTo(0,-20);c.lineTo(0,-45);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(6.2,-38.300,2.7,0,7);c.fill()}
let mono_=null;const monoFx=(id,ch)=>{mono_={id,c:CH[ch],t:clock}};
function world(c){const[m,n]=mid(),z=Cam.z*DPR;c.setTransform(z,0,0,z*TILT,(m-Cam.x*Cam.z)*DPR,(n-Cam.y*Cam.z*TILT)*DPR)}
function upright(c,x,y,s=1){const[a,b]=toS(x,y),z=Cam.z*DPR*s;c.setTransform(z,0,0,z,a*DPR,b*DPR)}
function drawStatic(c){const P=SEA[season],[x0,y0]=toW(-70,-70),[x1,y1]=toW(VW+70,VH+110);const vis=(x,y,r=60)=>x>x0-r&&x<x1+r&&y>y0-r&&y<y1+r*1.6;
 const fillP=(k,col,path)=>{c.fillStyle=pat(c,k)||col;path?c.fill(path):c.fillRect(x0-50,y0-50,x1-x0+100,y1-y0+100)};
 c.setTransform(1,0,0,1,0,0);c.fillStyle=P.sea;c.fillRect(0,0,c.canvas.width,c.canvas.height);world(c);c.lineJoin=c.lineCap='round';c.imageSmoothingQuality='high';
 // 海：浅瀬・波うちぎわ・砂浜。大阪を、ひとつの大きな島として描く
 fillP('sea',P.sea);const each=f=>{f(LAND);f(ISLE)},shore=(col,w,al)=>{c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=al;each(q=>c.stroke(q))};
 shore('#8fdcea',130,.35);shore('#8fdcea',78,.55);c.setLineDash([46,16]);shore('#f4fdff',46,1);c.setLineDash([]);shore('#f3dfa6',32,1);
 c.save();c.translate(0,7);c.fillStyle='rgba(90,70,40,.5)';each(q=>c.fill(q));c.restore();
 each(q=>fillP('g_'+season,P.g[0],q));for(const u of MUNI)if(u.c){c.fillStyle=u.c===1?'rgba(255,255,230,.10)':'rgba(20,70,20,.07)';c.fill(u.p)}
 if(season!=='winter'){c.fillStyle='rgba(232,218,184,.55)';c.fill(MUNI.find(u=>u.n==='大阪市').p)}
 c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2.5;c.setLineDash([2,9]);for(const u of MUNI)c.stroke(u.p);c.setLineDash([]);
 c.save();c.clip(LAND);for(const[w,q]of[[50,YODO],[32,YAMATO]]){c.strokeStyle='#b89a62';c.lineWidth=w+9;c.stroke(q);c.strokeStyle='#eaf8fb';c.lineWidth=w+2;c.stroke(q);c.strokeStyle=pat(c,'sea')||P.sea;c.lineWidth=w-2;c.stroke(q)}c.restore();
 c.strokeStyle='#fff';c.lineWidth=6;c.setLineDash([3,15]);c.stroke(FERRY);c.setLineDash([]);
 // 制覇した地域を、社長の色に染める
 for(const[L,col]of washes()){c.fillStyle=col;c.globalAlpha=Cam.all?.5:.18;c.beginPath();for(const o of L){c.moveTo(o.x+190,o.y);c.arc(o.x,o.y,190,0,7)}c.fill();c.globalAlpha=1}
 if(Cam.all){// 全体図：線・点・山・名札だけ
  const u=1/Cam.z,tw=Math.max(34,3.6*u);for(const[w,q]of[[tw,'#2a2440'],[tw*.55,'#fffdf6']]){c.strokeStyle=q;c.lineWidth=w;c.stroke(TRACK)}
  const C={b:'#2f7df0',r:'#ec3324',y:'#ffc21a',s:'#9a48dc'};for(const id in NODE){const o=NODE[id];if(o.off||o.t!=='st'&&u>9)continue;const w=o.t==='st'&&owner(id),r=o.t==='st'?Math.max(25,2.5*u)*(w?1.6:1):19;c.beginPath();c.arc(o.x,o.y,r,0,7);c.fillStyle='#2a2440';c.fill();c.beginPath();c.arc(o.x,o.y,r*.7,0,7);c.fillStyle=o.t==='st'?w?w.c:u>9?'#ff6a4a':'#fff':C[sq(o.t)];c.fill()}
  for(const t of STAND)if(t.k==='h'){upright(c,t.x,t.y);put1(c,'h_'+season,t.s,-t.s*OFF.h)}else if(t.w){upright(c,t.x,t.y);put1(c,'lm_'+t.k,t.s*3.4,0)}}
 else{
 // 線路
 const rw=CELL+.8,rh=CELL*TILT+.8;for(const o of RAILS){if(!vis(o.x,o.y,CELL))continue;upright(c,o.x,o.y);put1(c,'rail'+o.m,rw,0,rh)}
 // マス・駅・木・名所を、奥から順に
 const L=[];for(const id in NODE){const o=NODE[id];if(!o.off&&vis(o.x,o.y))L.push(o)}for(const t of STAND)if(vis(t.x,t.y,90)&&(!t.id||isLive(t.id)))L.push(t);L.sort((a,b)=>a.y-b.y);
 for(const o of L){upright(c,o.x,o.y);if(o.t==='st')stPut(c,o.id);else if(o.t)put1(c,'sq_'+sq(o.t),54,-2);else if(/^[th]$|^t\d$/.test(o.k))put1(c,o.k+'_'+season,o.s,-o.s*OFF[o.k[0]]);else if(/^c\d$/.test(o.k))put1(c,o.k,o.s,-o.s*OFF.c);else put1(c,'lm_'+o.k,o.s,-o.s*OFF.m)}}
 // 駅名の看板
 const big=Cam.all?Math.max(1.16,.7/Cam.z):1,put=[];c.textAlign='center';c.textBaseline='middle';
 for(const id of(big>1.15?SIGNS:LIVE)){const o=NODE[id];if(!vis(o.x,o.y,90)||!isLive(id))continue;if(big>1.15){const[a,b]=toS(o.x,o.y),w=(sign(id).length*10.5+17)*big*Cam.z,h=23*big*Cam.z;if(id!==goal&&put.some(q=>Math.abs(q[0]-a)<q[2]+w&&Math.abs(q[1]-b)<h*2))continue;put.push([a,b,w])}upright(c,o.x,o.y,big);big>1.15?plate(c,id,0,-29,18.5):plate(c,id,SPOT[id][0],SPOT[id][1])}
 // 時代の色あい
 if(TINT){c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.fillStyle=TINT;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.globalCompositeOperation='source-over'}
 // 海の名前
 c.font='400 60px '+FONT;for(const[t,x,y]of[['大阪湾',...V.lab[4]]]){upright(c,x,y);c.fillStyle='rgba(255,255,255,.55)';c.fillText(t,0,0);c.font='400 18px '+FONT;c.fillText('ちぬの海',0,44);c.font='400 60px '+FONT}}
/* ---- 動かない絵はためておき、カメラが動いたときだけ描き直す ---- */

let flakes=[],actors=()=>[],picks=null,goal=null,clock=0,last=0,frame=0;

/* 矢印が、えらんでいる駅に重ならないように横へずらす */
function clr(X,Y,l,r,R){const o=picks&&picks.map.size?NODE[picks.path&&picks.at||picks.cur]:null;if(!o)return X;const[x,y]=toS(o.x,o.y);if(Math.abs(Y-y)>4.6*R||Math.abs(X-x)>5*R)return X;const L=x-5.4*R,Q=x+5.4*R;return X<=x&&L>=l||Q>r?Math.max(l,L):Q}
/* 電車の上の、残りマス数 */
function left(cx,o,n,col,y){upright(cx,o.x,o.y,Cam.all?.62/Cam.z:1);y+=2*Math.sin(clock*5);cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#141a3c';rr(cx,-31,y-15,62,30,15);cx.fillStyle=col;rr(cx,-28.5,y-12.5,57,25,12.5);cx.fillStyle='#fff';cx.font='400 17px '+FONT;cx.fillText('あと'+n,0,y+.5)}
function render(t){const dt=Math.min(.05,(t-last)/1000||.016);last=t;clock+=dt;
 if(!$('#title').hidden||!$('#op').hidden||!$('#pad').hidden||!$('#scene').hidden)return;
 roam(dt);$('#app').classList.toggle('allm',!!(Cam.all&&wide&&picks));const g=area(),k=Math.min(1,dt*7);for(const e in g)inset[e]+=(g[e]-inset[e])*k;
 if(!Cam.free){Cam.x+=(Cam.tx-Cam.x)*k;Cam.y+=(Cam.ty-Cam.y)*k;Cam.z*=(Cam.tz/Cam.z)**k;if(Math.abs(Cam.tx-Cam.x)+Math.abs(Cam.ty-Cam.y)<.3&&Math.abs(Cam.tz-Cam.z)<.001){Cam.x=Cam.tx;Cam.y=Cam.ty;Cam.z=Cam.tz}}
 // 背景は画面より広めに描いてためておき、動いている間はずらして使う。はみ出すか、拡大率が変わって止まったら描き直す
 const[m,n]=mid(),pos=[Cam.x.toFixed(1),Cam.y.toFixed(1),Cam.z.toFixed(4),m.toFixed(1),n.toFixed(1)].join(),moved=pos!==stat.pos;if(moved)stat.mt=t;stat.pos=pos;const still=!moved&&(t-stat.mt>160||!Cam.free);
 const place=()=>{const s=stat.v,q=Cam.z/s.z,[a,b]=toS(s.x,s.y);return[a-(s.m+s.M)*q,b-(s.n+s.M)*q,(VW+2*s.M)*q,(VH+2*s.M)*q,q]};
 const key=[season,VW,VH,DPR].join();let p=stat.key===key?place():null;
 if(!p||p[0]>0||p[1]>0||p[0]+p[2]<VW||p[1]+p[3]<VH||p[4]>2.6||(still&&Math.abs(p[4]-1)>.0005)){const M=Math.round(Math.max(VW,VH)*.17),w=Math.round((VW+2*M)*DPR),h=Math.round((VH+2*M)*DPR),o=[VW,VH];if(stat.c.width!==w||stat.c.height!==h){stat.c.width=w;stat.c.height=h}const z0=Cam.z;if(Cam.free&&!still&&!Cam.all&&stat.v)Cam.z=Math.max(ZMIN()*.8,Math.min(z0,z0*(z0<stat.v.z*.999?.72:1)));stat.v={x:Cam.x,y:Cam.y,z:Cam.z,m,n,M};VW+=2*M;VH+=2*M;try{drawStatic(stat.c.getContext('2d'))}finally{[VW,VH]=o;Cam.z=z0}stat.key=key;p=place()}
 cx.setTransform(1,0,0,1,0,0);if(Math.abs(p[4]-1)<.0005)cx.drawImage(stat.c,Math.round(p[0]*DPR),Math.round(p[1]*DPR));else cx.drawImage(stat.c,p[0]*DPR,p[1]*DPR,p[2]*DPR,p[3]*DPR);
 // 独占した瞬間：駅がはずんで、社長の色の輪が広がる
 if(mono_){const v=clock-mono_.t,o=NODE[mono_.id];if(v>1.5||!o||Cam.all)mono_=null;else{world(cx);for(const d of[0,.16,.32]){const q=(v-d)/.8;if(q<=0||q>=1)continue;cx.beginPath();cx.arc(o.x,o.y,28+150*(1-(1-q)**2),0,7);cx.globalAlpha=1-q;cx.strokeStyle=d===.16?'#fff':mono_.c.c;cx.lineWidth=15*(1-q)+2;cx.stroke()}cx.globalAlpha=1;upright(cx,o.x,o.y,1+1.1*Math.exp(-3.4*v)*Math.abs(Math.cos(v*8)));stPut(cx,o.id)}}
 // 行き先をえらぶ間は、行けないところを暗くする
 const pk=picks&&picks.map.size?picks:null;if(pk){pk.t0??=clock;cx.fillStyle=`rgba(8,12,48,${.3*Math.min(1,(clock-pk.t0)*4)})`;cx.fillRect(0,0,cv.width,cv.height)}
 // 目的地
 if(goal){const o=NODE[goal],b=Cam.all?Math.max(1,.6/Cam.z):1.15;world(cx);cx.strokeStyle='#e23b2e';cx.lineWidth=6;cx.beginPath();cx.arc(o.x,o.y,30+5*Math.sin(clock*5),0,7);cx.stroke();cx.strokeStyle='#ffd42e';cx.lineWidth=3;cx.beginPath();cx.arc(o.x,o.y,35+5*Math.sin(clock*5),0,7);cx.stroke();
  upright(cx,o.x,o.y,b);const y=(Cam.all?-60:-44)+4*Math.sin(clock*4);cx.fillStyle='#1d2340';cx.beginPath();cx.moveTo(-11,y+12);cx.lineTo(11,y+12);cx.lineTo(0,y+24);cx.fill();cx.fillRect(-39,y-16,78,30);cx.fillStyle='#e23b2e';cx.fillRect(-36,y-13,72,24);cx.fillStyle='#fff';cx.font='400 17px '+FONT;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('目的地',0,y)}
 // 行けるマス：明るく光らせて、近い順に波のようにはずませる。駅は大きめにして、名札を黄色に
 if(pk){const dim=Math.min(1,(clock-pk.t0)*4),path=pk.path||pk.map.get(pk.cur),sel=pk.mid?null:pk.cur;
  // 道順：線路の上を、小さな点がゆっくり流れる
  if(path){world(cx);cx.lineJoin=cx.lineCap='round';cx.setLineDash([.1,17]);cx.lineDashOffset=-(clock*26)%17.1;cx.beginPath();let f=1;for(let i=1;i<path.length;i++)NODE[path[i-1]].adj[path[i]].forEach((q,j)=>{if(i===1||j){f?cx.moveTo(...q):cx.lineTo(...q);f=0}});cx.globalAlpha=dim;cx.strokeStyle='rgba(20,26,60,.7)';cx.lineWidth=11.5;cx.stroke();cx.strokeStyle='#ffe680';cx.lineWidth=7.5;cx.stroke();cx.setLineDash([])}
  const L=[...pk.map.keys()].map(id=>NODE[id]).sort((a,b)=>a.y-b.y);cx.globalAlpha=dim;
  // 行ける所は細い光の輪だけ。えらんでいる所は、少し大きくて、だいだいの輪
  const glow=(o,sel)=>{const g=sel?1.16:1.03,u=.5+.5*Math.sin(clock*2.6);upright(cx,o.x,o.y,g);const e=sel?3.8:3+.8*u;cx.fillStyle=sel?'#ff8a1e':`rgba(255,240,150,${.75+.25*u})`;rr(cx,-18-e,-19-e,36+e*2,35+e*2,8+e*.5);if(o.t==='st')stPut(cx,o.id);else put1(cx,'sq_'+sq(o.t),54,-2)};
  if(Cam.all){for(const o of L){upright(cx,o.x,o.y);const q=(o.t==='st'?6.5:5)/Cam.z;cx.beginPath();cx.arc(0,0,q,0,7);cx.fillStyle='#ffe23c';cx.fill();cx.lineWidth=1.5/Cam.z;cx.strokeStyle='#fff';cx.stroke()}}else for(const o of L)if(o.id!==sel)glow(o);
  cx.textAlign='center';cx.textBaseline='middle';for(const o of L)if(o.t==='st'&&o.id!==sel&&!Cam.all){upright(cx,o.x,o.y);plate(cx,o.id,SPOT[o.id][0],SPOT[o.id][1],LF,'#fff3b4')}
  /* 1マスずつ進めている電車・残りのマス・つぎに行ける向きの矢印 */
  if(pk.ch!==undefined&&pk.st&&!Cam.all){const c=CH[pk.ch],o=NODE[pk.st],mv=pk.path&&pk.path.length>1,k=1+.07*Math.sin(clock*6);
   for(const q of pk.ar||[]){cx.setTransform(1,0,0,1,0,0);const[X,Y]=toS(q.x,q.y),z=Math.max(.8,Math.min(1.5,Cam.z))*DPR*(q.u?.82:k);cx.setTransform(z,0,0,z,X*DPR,Y*DPR);cx.rotate(q.a);cx.lineJoin='round';cx.beginPath();cx.moveTo(13,0);cx.lineTo(-7,-11);cx.lineTo(-3,0);cx.lineTo(-7,11);cx.closePath();cx.strokeStyle='#141a3c';cx.lineWidth=8;cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=4;cx.stroke();cx.fillStyle=q.u?'#9aa4cc':c.c;cx.fill()}
   if(mv&&pk.mid){upright(cx,o.x,o.y);cx.globalAlpha=dim*.92;put1(cx,(o.sea?'bo_'+c.i+'_e':'lo_'+c.i+'_s'),66,-16);cx.globalAlpha=dim}
   if(pk.mid||!mv)left(cx,o,pk.rest,c.c,mv?-66:-84)}
  const o=NODE[sel];if(o){if(!Cam.all)glow(o,1);if(o.t==='st'){upright(cx,o.x,o.y,Cam.all?.95/Cam.z:1.1);plate(cx,o.id,SPOT[o.id][0]/(Cam.all?1:1.1),SPOT[o.id][1]/(Cam.all?1:1.1),LF+(Cam.all?0:1),'#fff')}
   upright(cx,o.x,o.y,Cam.all?.7/Cam.z:1);const y=-38+2.5*Math.sin(clock*4);cx.lineJoin='round';cx.beginPath();cx.moveTo(-9,y-10);cx.lineTo(9,y-10);cx.lineTo(0,y+2);cx.closePath();cx.strokeStyle='#141a3c';cx.lineWidth=6;cx.stroke();cx.fillStyle='#ff8a1e';cx.fill();cx.strokeStyle='#ff8a1e';cx.lineWidth=1.5;cx.stroke()}
  /* 札の数字は、そこから目的地までのマス。いちばん近い所だけ赤 */
  if(pk.gd&&!Cam.all){const lo=Math.min(...L.map(o=>pk.gd[o.id]));for(const o of L){const v=pk.gd[o.id],w=v>9?13:11;upright(cx,o.x,o.y);cx.translate(-22,-26);cx.fillStyle='#141a3c';rr(cx,-w-2,-12,w*2+4,24,12);cx.fillStyle=v===lo?'#e23b2e':'#fffdf6';rr(cx,-w,-10,w*2,20,10);cx.fillStyle=v===lo?'#fff':'#1d2340';cx.font='400 14px '+FONT;cx.fillText(v||'着',0,.5)}}
  cx.globalAlpha=1}
 // 地図を見る：止まれる駅に黄色い輪。まん中の照準と、えらんでいる駅
 if(picks&&picks.free&&!Cam.all){if(picks.can)for(const id of picks.can.keys()){const o=NODE[id],[X,Y]=toS(o.x,o.y);if(X<-60||Y<-60||X>VW+60||Y>VH+60)continue;upright(cx,o.x,o.y);cx.strokeStyle='#141a3c';cx.lineWidth=7;cx.beginPath();cx.ellipse(0,-4,31,26,0,0,7);cx.stroke();cx.strokeStyle='#ffe23c';cx.lineWidth=3.6;cx.stroke()}
  const o=NODE[picks.cur];upright(cx,o.x,o.y,1.14);stPut(cx,o.id);plate(cx,o.id,SPOT[o.id][0]/1.14,SPOT[o.id][1]/1.14,LF+1);
  const[X,Y]=toS(Cam.x,Cam.y),z=Math.max(.9,Math.min(2.4,Cam.z)),u=30+2*Math.sin(clock*4);cx.setTransform(z*DPR,0,0,z*DPR,X*DPR,Y*DPR);cx.lineCap='round';for(const[c,w]of[['#141a3c',8],['#ff8a1e',4]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){cx.moveTo(a*u,b*(u-13));cx.lineTo(a*u,b*u);cx.lineTo(a*(u-13),b*u)}cx.stroke()}}
 // 制覇した瞬間：色がわっと広がる
 if(typeof flood!=='undefined'&&flood){const u=Math.min(1,(performance.now()-flood.t)/900);world(cx);cx.fillStyle=CH[S.players[flood.k].ch].c;cx.globalAlpha=.5*(1-u*.75);cx.beginPath();for(const o of rgStations(flood.i).map(n=>NODE[n])){const r=60+260*(1-(1-u)**3);cx.moveTo(o.x+r,o.y);cx.arc(o.x,o.y,r,0,7)}cx.fill();cx.globalAlpha=1}
 // 目的地が画面の外にあるときは、画面のはしの矢印で方向を示す
 if(goal&&S&&!Cam.all){const o=NODE[goal],R=rem();if(t-(stat.wt||0)>150){stat.wt=t;stat.wy=$('#win').hidden?VH:$('#win').getBoundingClientRect().top}const[x,y]=toS(o.x,o.y),l=2.4*R,r=VW-(wide?2.6:5)*R,u=(wide?5.2:10.6)*R,d=Math.max(u+3*R,stat.wy-2.6*R);
  if(x<l-R||x>r+R||y<u-2*R||y>d+R){const mx=(l+r)/2,my=(u+d)/2,vx=x-mx,vy=y-my,q=Math.min(vx?((vx>0?r:l)-mx)/vx:9e9,vy?((vy>0?d:u)-my)/vy:9e9),Y=my+vy*q,a=Math.atan2(vy,vx),X=clr(mx+vx*q,Y,l,r,R),B=.22*R*Math.sin(clock*5);
   const at=picks&&picks.map.size?(picks.path&&picks.at||picks.cur):cur&&cur.node,v=at?dist(goal)[at]:null,T=sign(goal)+(v===null?'':v?' '+v+'マス':' 到着');cx.setTransform(DPR,0,0,DPR,0,0);cx.save();cx.translate(X+Math.cos(a)*B,Y+Math.sin(a)*B);cx.rotate(a);cx.lineJoin='round';cx.beginPath();cx.moveTo(1.75*R,0);cx.lineTo(.5*R,-1.15*R);cx.lineTo(.5*R,-.5*R);cx.lineTo(-1.1*R,-.5*R);cx.lineTo(-1.1*R,.5*R);cx.lineTo(.5*R,.5*R);cx.lineTo(.5*R,1.15*R);cx.closePath();cx.strokeStyle='#141a3c';cx.lineWidth=.62*R;cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=.34*R;cx.stroke();cx.fillStyle='#e23b2e';cx.fill();cx.restore();
   cx.font='400 '+.98*R+'px '+FONT;cx.textAlign='center';cx.textBaseline='middle';const w=cx.measureText(T).width/2+.5*R,ty=Y+(Math.sin(a)>.35?-1.95:1.95)*R,tx=Math.max(w+.4*R,Math.min(r+2.1*R-w,X));cx.fillStyle='#141a3c';rr(cx,tx-w-2,ty-.8*R-2,w*2+4,1.6*R+4,.5*R);cx.fillStyle='#e23b2e';rr(cx,tx-w,ty-.8*R,w*2,1.6*R,.4*R);cx.fillStyle='#fff';cx.fillText(T,tx,ty+1)}}
 // 落とし穴と料金所
 for(const[k,id,col]of marks()){const o=NODE[id];upright(cx,o.x,o.y,Cam.all?.6/Cam.z:1);cx.lineWidth=2.5;cx.strokeStyle='#1a1020';if(k==='trap'){cx.fillStyle='#8a5a34';cx.beginPath();cx.ellipse(0,9,17,8,0,0,7);cx.fill();cx.stroke();cx.fillStyle='#1c1420';cx.beginPath();cx.ellipse(0,10,12,5,0,0,7);cx.fill();cx.fillStyle=col;cx.beginPath();cx.arc(13,3,4.5,0,7);cx.fill();cx.stroke()}
  else{cx.fillStyle='#fffdf6';cx.strokeRect(-20,-34,5,36);cx.fillRect(-20,-34,5,36);cx.strokeRect(15,-34,5,36);cx.fillRect(15,-34,5,36);cx.fillStyle=col;cx.strokeRect(-25,-46,50,16);cx.fillRect(-25,-46,50,16);cx.fillStyle='#fff';cx.font='400 11px '+FONT;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('料金所',0,-37.5)}}
 // 社長たち
 const as=actors().slice().sort((a,b)=>a.y-b.y||(a.on?1:-1));for(const a of as){const b=Cam.all?Math.max(1,.62/Cam.z):1,bob=a.on?Math.abs(Math.sin(clock*(a.mv?14:4)))*(a.mv?3:2.500):0;upright(cx,a.x+a.ox,a.y+a.oy,b);if(a.on&&!a.mv&&!Cam.all){const q=CH.find(q=>q.i===a.i).c,s=1+.12*Math.sin(clock*4);cx.fillStyle=q;cx.globalAlpha=.38;cx.beginPath();cx.ellipse(0,8,38*s,17*s,0,0,7);cx.fill();cx.globalAlpha=1;cx.strokeStyle='#fff';cx.lineWidth=3;cx.stroke();cx.strokeStyle=q;cx.lineWidth=2;cx.stroke()}cx.translate(0,-(a.h||0)-bob);put1(cx,(a.sea?'bo_'+a.i+'_'+(a.dir==='w'?'w':'e'):'lo_'+a.i+'_'+(a.dir||'s')),76,a.sea?-16:-18);cx.translate(0,bob);if(a.sp&&CHI[a.sp]){const z=a.sp==='dosuka'?54:a.sp==='chibi'?28:38;cx.drawImage(CHI[a.sp],13,-66+3*Math.sin(clock*3),z,z)}
  if(a.on){cx.fillStyle=CH.find(q=>q.i===a.i).c;cx.strokeStyle='#1d2340';cx.lineWidth=2;const y=-68-Math.abs(Math.sin(clock*4))*5;if(!a.sp){cx.beginPath();cx.moveTo(-8,y);cx.lineTo(8,y);cx.lineTo(0,y+10);cx.closePath();cx.fill();cx.stroke()}}}
 // 花びら・雪など
 if(!flakes.length)flakes=[...Array(26)].map(()=>[Math.random(),Math.random(),.5+Math.random()*.8,Math.random()*6]);
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&season!=='summer'){cx.setTransform(DPR,0,0,DPR,0,0);const u=Math.max(3.5,Math.min(VW,VH)/150);cx.fillStyle=season==='spring'?'#ffd0e0':season==='autumn'?'#e8622a':'#fff';for(const f of flakes){f[1]+=dt*.07*f[2];f[0]+=dt*.03*Math.sin(clock+f[3]);if(f[1]>1.05){f[1]=-.05;f[0]=Math.random()}cx.save();cx.translate(((f[0]%1)+1)%1*VW,f[1]*VH);cx.rotate(clock*f[2]+f[3]);cx.beginPath();season==='winter'?cx.arc(0,0,u*f[2]*.6,0,7):cx.ellipse(0,0,u*f[2],u*f[2]*.55,0,0,7);cx.fill();cx.restore()}}}
const loop=t=>{requestAnimationFrame(loop);try{render(t)}catch(e){if(!loop.e){loop.e=1;console.error(e)}}};
/* ---- 指・マウス ---- */
setEra(null);
let onTap=()=>{};const ex=e=>e.clientX-cv.getBoundingClientRect().left,ey=e=>e.clientY-cv.getBoundingClientRect().top;
/* 画面の (sx,sy) を動かさずに拡大・縮小する */
function zoomAt(sx,sy,z,px=sx,py=sy){const[u,v]=toW(px,py);Cam.free=true;Cam.z=Math.max(ZMIN(),Math.min(ZMAX(),z));const[a,b]=toW(sx,sy);Cam.x+=u-a;Cam.y+=v-b;Cam.x=Math.max(0,Math.min(GEO.W,Cam.x));Cam.y=Math.max(0,Math.min(GEO.H,Cam.y));Cam.tx=Cam.x;Cam.ty=Cam.y;Cam.tz=Cam.z}
/* ボタン・キー用：なめらかに一段ずつ */
/* カーソル：押しっぱなしのあいだ、地図がなめらかに動く。右スティックは、いつでも地図を動かせる */
const HELD=new Map(),STK=[0,0],DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};let roaming=0;
function roam(dt){const ok=picks&&$('#modal').hidden&&$('#scene').hidden;let x=ok?STK[0]:0,y=ok?STK[1]:0;if(ok&&picks.free){const n=performance.now();for(const h of HELD.values())if(n-h.t>210){x+=DIRS[h.d][0];y+=DIRS[h.d][1]}}
 const l=Math.hypot(x,y);if(l<.05){if(roaming){roaming=0;if(ok&&picks.settle)picks.settle()}return}
 if(Cam.all){const o=NODE[picks.at||picks.cur]||NODE[cur.node];look(o.x,o.y,Cam.base*.75)}roaming=Math.min(1,roaming+dt*3.2);const v=(330+640*roaming)*Math.min(1,l)/l/Math.sqrt(Cam.z/Cam.base)/Cam.base*dt;
 Cam.free=true;Cam.x=Math.max(0,Math.min(GEO.W,Cam.x+x*v));Cam.y=Math.max(0,Math.min(GEO.H,Cam.y+y*v/TILT));Cam.tx=Cam.x;Cam.ty=Cam.y;Cam.tz=Cam.z;if(picks.aimed)picks.aimed()}
function zoomStep(d){if(Cam.all){if(d>0){look(Cam.x,Cam.y,ZMIN());Cam.free=false}return}if(Cam.free){Cam.tx=Cam.x;Cam.ty=Cam.y;Cam.tz=Cam.z}Cam.free=false;Cam.tz=Math.max(ZMIN(),Math.min(ZMAX(),Cam.tz*(d>0?1.3:1/1.3)))}
{const pt=new Map();let mv=0,two=false,last2=null;const pair=()=>{const[a,b]=[...pt.values()];return[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]};
 cv.addEventListener('pointerdown',e=>{if(!pt.size){mv=0;two=false}pt.set(e.pointerId,[ex(e),ey(e)]);if(pt.size>=2){two=true;last2=pair()}try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=ex(e)-p[0],dy=ey(e)-p[1];mv+=Math.abs(dx)+Math.abs(dy);if(pt.size<2&&mv<9)return;p[0]=ex(e);p[1]=ey(e);
  if(pt.size>=2){const[x,y,d]=pair(),[u,v,q]=last2;if(Cam.all){if(d>q*1.04){look(...toW(x,y),ZMIN());Cam.free=true;last2=[x,y,d]}return}zoomAt(x,y,Cam.z*d/Math.max(20,q),u,v);last2=[x,y,d];return}
  Cam.free=true;Cam.x=Math.max(0,Math.min(GEO.W,Cam.x-dx/Cam.z));Cam.y=Math.max(0,Math.min(GEO.H,Cam.y-dy/Cam.z/TILT));Cam.tx=Cam.x;Cam.ty=Cam.y;Cam.tz=Cam.z;if(picks&&picks.free)picks.aimed()});
 const up=e=>{if(!pt.delete(e.pointerId))return;if(pt.size>=2)last2=pair();if(!pt.size&&!two&&mv<9&&e.type==='pointerup')onTap(...toW(ex(e),ey(e)))};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 // iPhone で、ページ全体の拡大に指を取られないようにする
 for(const k of['gesturestart','gesturechange','touchmove'])cv.addEventListener(k,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 cv.addEventListener('wheel',e=>{e.preventDefault();if(Cam.all){if(e.deltaY<0){look(...toW(ex(e),ey(e)),ZMIN());Cam.free=true}return}zoomAt(ex(e),ey(e),Cam.z*Math.exp(-e.deltaY*.0012))},{passive:false})}
