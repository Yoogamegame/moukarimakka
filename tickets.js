/* ---------- お得なきっぷ ----------
   実在するきっぷをもとにした10種類。効き目はゲーム用に考えたもの。
   sei=青春きっぷの残り月  yu=周遊パスの残り月  ktw=近鉄フリーの残り月  sale=この番の割引 */
const TK={
seishun:['青春18きっぷ','5か月、鈍行の旅。サイコロは1つだけ。かわりに旅の日記代が、月ごとに増えていく',800,4,1982],
eco:['エンジョイエコカード','地下鉄の沿線で使える。地下鉄の好きな駅へ飛び、そこからもう1回動ける',4500,2,2000,'mt'],
shuyu:['大阪周遊パス','6か月のあいだ、駅に止まるたび、観光物件の数だけおもてなし金がもらえる',1800,4,2001],
hiru:['昼間特割きっぷ','この番に買う物件が、ぜんぶ3割引き',1300,4,1983],
kaisu:['回数券つづり','急行きっぷが、3枚つづりになっている',1500,3,0],
round:['往復割引きっぷ','進んだ先で用事をすませて、もとの駅へ帰ってくる。両方の駅で買い物できる',900,4,0],
ktw:['近鉄週末フリーパス','3か月のあいだ、近鉄の沿線にいれば2倍進む',2500,3,2000,'kt',1],
omote:['堺おもてなしチケット','堺へ飛ぶ。ほかの社長みんなから、おもてなし代をもらう',1800,3,2011,'hd',1],
kan1:['関西1デイパス','会社を1つ選んで、その会社の好きな駅へ飛ぶ（目的地はのぞく）',7000,1,2000],
nyujo:['記念入場券','動かずに、いまいる駅の物件を買える',500,4,0]};
const YUV=()=>250*yf();
for(const k in TK){const[n,d,c,w,y,g,any]=TK[k];CD[k]=[n,d,'券',c];CDW[k]=w;CS[k]=y;CK[k]=COCOL[g]||'#c2550f';if(g&&!any)CN[k]=p=>onCo(p,g)}
CN.nyujo=p=>NODE[p.node].t==='st'&&PR[p.node].some(x=>S.own[x.id]===undefined);
CD.nkair[0]='関空トク割ラピート';CD.hdtram[0]='てくてくきっぷ';
/* ふつうに振るときのサイコロの数 */
const dN=p=>(p.sei>0?1:S.dice)+(p.power>0?1:0);
Object.assign(CF,{
async seishun(p){p.sei=5;p.sei0=0;hud();Snd.fx('horn');await say(p,'鈍行にゆられて、気ままな旅へ。\n5か月、サイコロは1つだけ。毎月お金が増えていく。');return null},
async eco(p){if(!onCo(p,'mt'))return noCo(p,'mt');const r=await flySt(p,coAll('mt'),'地下鉄の、好きな駅へ行ける。');return r.keep?r:{land:true,again:true}},
async shuyu(p){p.yu=6;hud();Snd.fx('fan');await say(p,'大阪じゅうが遊び放題！\n6か月、観光物件のある駅でおもてなしを受けられる。');return null},
async hiru(p){p.sale=.7;await say(p,'昼間はお得！\nこの番に買う物件は、ぜんぶ3割引き！');return null},
async kaisu(p){p.cards.push('dice2','dice2','dice2');Snd.fx('card');hud();await say(p,'つづりをちぎって…\n急行きっぷが3枚になった！');await trim(p);return null},
round:p=>({dice:1,round:p.node}),
async ktw(p){p.ktw=3;hud();Snd.fx('horn');await say(p,'近鉄が、3か月乗り放題！\n近鉄の沿線にいれば、2倍進む。');return null},
async omote(p){if(p.node!=='堺')await fly(p,'堺');const Q=others(p),v=Math.round(400*yf()/10)*10;await say(p,'堺の町が、お茶でもてなしてくれた。\nおもてなし代は、ほかの社長もち！');for(const q of Q)await pay(q,p,v);await say(p,`みんなから ${fm(v*Q.length)}をもらった！`);return{land:true}},
async kan1(p){const g=dist(S.dest),L=coList().map(c=>[c,coAll(c).filter(k=>k!==p.node&&k!==S.dest)]).filter(x=>x[1].length>1).map(([c,K])=>[c,K,Math.min(...K.map(k=>g[k]))]).sort((a,b)=>a[2]-b[2]);
 const i=p.cpu||FAST?0:await ask(p,'どの会社に乗る？\n数字は、目的地にいちばん近い駅から目的地まで。',L.map(([c,K,d],v)=>({t:coN(c),s:`あと${d}マス`,v})).slice(0,9),undefined,'l');return flySt(p,L[i][1],`${coN(L[i][0])}の、好きな駅へ行ける。`)},
async nyujo(p){if(!CN.nyujo(p))return keepBack(p,NODE[p.node].t==='st'?'この駅には、もう買える物件がない。':'駅に止まっているときだけ使える。');await say(p,'入場券で、駅の中をぶらぶら。\n今月は動かずに、この駅で買い物。');return{land:true}}});
{const near=(p,L)=>{const g=dist(S.dest);return Math.min(...L.filter(k=>k!==S.dest&&k!==p.node).map(k=>g[k]))},can=(p,id,r)=>NODE[id].t==='st'?PR[id].filter(x=>S.own[x.id]===undefined&&x.c*r<=p.money).reduce((a,x)=>a+x.c*x.y/100,0):0;
Object.assign(CT,{seishun:(p,c)=>c.d>22&&!c.sp&&!(p.power>0)&&R()<.5,eco:(p,c)=>onCo(p,'mt')&&c.d-near(p,coAll('mt'))>c.avg,shuyu:()=>R()<.6,hiru:p=>p.money>6000&&R()<.5,kaisu:p=>p.cards.length<=6,round:p=>p.money>5000&&can(p,p.node,1)>400&&R()<.5,ktw:(p,c)=>!(p.ktw>0)&&onCo(p,'kt')&&c.d>12,omote:(p,c)=>p.node!=='堺'&&dist(S.dest)['堺']<c.d+3,kan1:(p,c)=>c.d-near(p,live())>c.avg+4,nyujo:(p,c)=>p.money>6000&&can(p,p.node,1)>900&&c.d>3&&R()<.5})}
/* 月の終わり：青春きっぷの日記代 */
async function tickMonth(p){if(p.sei>0){p.sei--;p.sei0=(p.sei0||0)+1;await gain(p,p.sei0*400*yf(),p.sei?`旅の日記が、評判になった！\nあと${p.sei}か月つづく。`:'旅の日記が、本になった！\n青春の旅は、これでおしまい。')}for(const k of['yu','ktw'])if(p[k]>0)p[k]--;p.sale=0}
/* 駅に止まったとき：周遊パスのおもてなし */
async function tickSt(p,id){if(!(p.yu>0))return;const n=PR[id].filter(x=>x.k==='観').length;if(n){Snd.fx('fan');await gain(p,n*YUV(),`周遊パスで、遊び放題！\n観光物件${n}件ぶんの、おもてなしを受けた。`)}}
/* 往復きっぷの帰り道 */
async function goBack(p,to,dest){if(p.skip||p.away>0||p.node===to||S.dest!==dest||!isLive(to)&&NODE[to].t==='st'||NODE[to].off)return;Snd.fx('horn');await say(p,'往復きっぷで、もとの場所へ帰ろう。');await fly(p,to);lookN(p.node);await land(p)}
