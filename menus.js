/* ---------- メニュー：タイトル・はじめる前の質問・ルール・設定・あそびかた ----------
   どの画面も「もどる」はいちばん下、同じ形。コントローラーは B／キャンセルでも戻れる。 */
const BK='<svg class="ibk" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-4"/></svg>もどる';
const readSave=()=>{let st=null;try{st=localStorage.getItem(KEY)}catch(e){}st=st||saved;if(!st)return null;try{const o=JSON.parse(st);return o&&o.players?o:null}catch(e){return null}};
/* iPhone のブラウザは全画面ボタンが使えないので、ホーム画面に置くやり方を案内する */
const SOLO=(()=>{try{return navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches}catch(e){return false}})(),IPH=/iPhone|iPod/.test(navigator.userAgent)&&!SOLO&&!window.claude;
const fullHelp=()=>sheet(`<h2 class="mn">全画面で遊ぶ</h2><div id="list"><p>1. Safariで、このページの共有ボタン（四角から矢印が出ている印）を押す</p><p>2.「ホーム画面に追加」をえらんで、「追加」を押す</p><p>3. ホーム画面にできた、たこ山社長の絵から開く</p><p>途中の勝負は引きつがれないことがあります。先に追加してから、はじめるのがおすすめです。</p></div><div id="foot"><button class="btn bk" data-first>${BK}</button></div>`,(s,f)=>s.querySelector('.bk').onclick=()=>backFn(),0);
async function title(){atTitle=true;const st=readSave();
 const v=await ask('oba','ようこそ！ 大阪じゅうを走りまわる社長すごろくです。',[...(st?[{t:'つづきから',v:'c',first:1,s:`${st.y}年目 ${st.m}月`,d:`${st.players.map(p=>p.name).join('・')}の${st.years}年勝負。\n${st.y}年目の${st.m}月から、つづきを遊びます。`}]:[]),{t:'はじめから',v:'n',d:'新しい勝負をはじめます。'},{t:'あそびかた',v:'h',d:'はじめての人は、まずこちらから。'},{t:'オープニング',v:'o',d:'オープニングムービーを、もう一度見ます。'},{t:'リモコン',v:'k',d:'リモコンやコントローラーの、ボタンを調べたり覚えさせたりします。'},...(IPH?[{t:'全画面で遊ぶ',v:'f',d:'ホーム画面に置くと、枠なしの大きい画面で遊べます。'}]:[]),...(room?[{t:'スマホで操作',v:'p',d:'テレビ側とこのスマホで同じページを開いて使います。'}]:[])],undefined,'l t');
 atTitle=false;Snd.init();Snd.play('title');
 if(v==='c')return begin(st);if(v==='p')return padMode();if(v==='o')return opening();if(v==='h'){await help();return title()}if(v==='f'){await fullHelp();return title()}if(v==='k'){await remote();return title()}
 if(st){const y=await ask('oba','途中の勝負が残っています。\n新しくはじめると、そちらは消えます。いいですか？',[{t:'つづきを遊ぶ',v:'c',first:1,s:`${st.y}年目 ${st.m}月`},{t:'消して、はじめから',v:'n'}],0,'l');if(!y)return title();if(y==='c')return begin(st)}
 return setup()}

/* はじめる前の質問。1つずつ聞いて、もどるでひとつ前へ。上の線路で、いまどこまで来たか分かる */
const STEPS=['人数','相手','モード','年数','出発'];
const rail=i=>`<div class="rail" role="img" aria-label="${i+1}つめ、${STEPS[i]}">${STEPS.map((n,k)=>`<span class="${k<i?'dn':k===i?'on':''}">${k===i?face(CH[opt.ch[0]].i,'j'):'<i></i>'}<b>${n}</b></span>`).join('')}</div>`;
const heads=L=>`<span class="hds">${L.map(c=>face(CH[c].i)).join('')}</span>`;
const tile=(big,unit,sub,pic='')=>`${pic}<span class="bg">${big}${unit?`<i>${unit}</i>`:''}</span>${sub?`<small>${sub}</small>`:''}`;
async function setup(){let i=0;for(;;){
 if(i===0){const v=await ask('oba','いらっしゃい！ なん人で遊びますか？',[1,2,3,4].map(n=>({v:n,c:'tile',h:tile(n,'人','',heads(opt.ch.slice(0,n))),first:n===opt.hum,d:n===1?'ひとりで、コンピューターの社長と勝負します。':n+'人で勝負します。コントローラーは人数ぶんでも、1つを回しても遊べます。'})),0,'tl n4',rail(0));if(!v)return title();opt.hum=v;i++}
 else if(i===1){const mx=4-opt.hum,mn=opt.hum===1?1:0;if(!mx){opt.cpu=0;i++;continue}const L=[...Array(mx-mn+1)].map((_,k)=>mn+k);const v=await ask('oba','コンピューターの社長は、なん人よぶ？',L.map(n=>({v:n,c:'tile',h:n?tile(n,'人','',heads(opt.ch.slice(opt.hum,opt.hum+n))):tile('0','人','よばない'),first:n===Math.min(mx,Math.max(mn,opt.cpu)),d:n?`ぜんぶで${opt.hum+n}人の勝負になります。`:'人だけで勝負します。'})),-1,'tl n'+L.length,rail(1));if(v<0){i--;continue}opt.cpu=v;i++}
 else if(i===2){const m=(im,t,s)=>`<span class="pc" style="background-image:url(img/${im}_l.webp)"></span><span class="bg">${t}</span><small>${s}</small>`;const v=await ask('oba','どっちのモードで遊ぶ？',[{v:1,c:'tile md',h:m('s_e8','いまの大阪','419駅ぜんぶで勝負'),first:!opt.era,d:'419駅ぜんぶそろった、いまの路線図で勝負します。'},{v:2,c:'tile md',h:m('s_e1','時代めぐり','1901年から2040年への旅'),first:opt.era,d:'1901年の56駅から、いまの419駅、\nそして計画中の新線が走る2040年まで。9つの時代をめぐります！'}],0,'tl n2',rail(2));if(!v){i=opt.hum<4?1:0;continue}opt.era=v===2;i++}
 else if(i===3){const nm=opt.era?{1:'めまぐるしい',3:'ほどよい',5:'おすすめ',10:'じっくり',20:'まるごと'}:{1:'おためし',3:'ほどよい',5:'しっかり',10:'じっくり',20:'大勝負'};
  const v=await ask('oba',opt.era?'1901年から2040年までを、なん年勝負で進む？':'なん年間の勝負にする？',[1,3,5,10,20].map(n=>({v:n,c:'tile',h:tile(n,'年',nm[n]),first:n===opt.years,d:opt.era?{1:'1か月と少しで時代が変わる、目まぐるしい1年。',3:'4か月ごとに、つぎの時代へ。ほどよい長さです。',5:'6か月半ほどで、つぎの時代へ。いちばんのおすすめ！',10:'1年と少しで、つぎの時代へ。じっくり味わえます。',20:'2年と少しで、つぎの時代へ。大阪の歴史をまるごと！'}[n]:{1:'まずはおためし。さくっと1年勝負。',3:'ほどよい長さ。決算が3回あります。',5:'大きな物件にも手がとどく5年勝負。',10:'じっくり腰をすえた10年勝負。',20:'大阪をまるごと買いしめる20年勝負！'}[n]})),0,'tl n5',rail(3));if(!v){i=2;continue}opt.years=v;if(opt.hum>1&&await pair(seats())===false)continue;i++}
 else{const L=seats(),nc=Object.keys(CTL).length;const v=await ask('oba',`${L.map(p=>p.name).join('・')}の${L.length}人で、\n${opt.era?'時代めぐりの':''}${opt.years}年勝負です。これでいいですか？`,[{t:'出発進行！',v:'go',c:'gogo',first:1,d:'それでは、梅田から出発！'},{v:'nm',h:`<span>社長と名前</span>${heads(L.map(p=>p.ch))}`,d:'だれがどの社長を使うか、名前はどうするか決めます。'},{t:'ルール',v:'ru',s:`サイコロ${opt.dice}つ・${opt.loose?'通っても到着':'ぴったりで到着'}`,d:'サイコロの数、到着のしかた、はやさを変えられます。'},...(opt.hum>1?[{t:'コントローラー',v:'pd',s:nc?nc+'台':'1台を回して使う',d:'1人に1台、コントローラーを割り当てます。'}]:[])],0,'l cf',rail(4));
  if(!v){i=3;continue}if(v==='nm')await names();if(v==='ru')await rules();if(v==='pd')await pair(L);if(v==='go'){Snd.fx('horn');return begin(newGame({...opt,players:L}))}}}}

/* もどる＝変えたぶんを取り消す。これでええ＝決める */
const FT=`<div id="foot"><button class="btn bk">${BK}</button><button class="btn go" id="nok">決定</button></div>`;
const keepOpt=()=>{const o=JSON.stringify(opt);return()=>Object.assign(opt,JSON.parse(o))};
async function names(){const undo=keepOpt();let foc='';for(;;){const n=opt.hum+opt.cpu,L=seats();
 const v=await sheet(`<h2 class="mn">社長と名前</h2><div id="list"><div id="setup">${L.map((p,i)=>`<div class="slot" style="--c:${CH[p.ch].c}"><span>${p.cpu?'コンピューター':i+1+'人め'}</span><button class="pic" data-v="c${i}" aria-label="${i+1}人めの社長をえらぶ">${chara(CH[p.ch].i)}</button><b>${esc(p.name)}</b><button class="btn" data-v="c${i}">社長をかえる</button><button class="btn" data-v="n${i}">名前をかえる</button></div>`).join('')}</div></div>${FT}`,(s,f)=>{s.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{Snd.fx('ok');f(b.dataset.v)});s.querySelectorAll('.pic').forEach(b=>b.tabIndex=-1);const q=foc&&s.querySelector(`.btn[data-v="${foc}"]`)||s.querySelector('.btn[data-v]');q.dataset.first='';s.querySelector('#nok').onclick=()=>{Snd.fx('ok');f(1)};s.querySelector('.bk').onclick=()=>backFn()},0);
 if(v===1){saveNames();return}if(!v){undo();return}foc=v;const i=+v[1];if(v[0]==='c'){const c=await pickCh(i);if(c>=0){const k=opt.ch.indexOf(c);if(k>=0)opt.ch[k]=opt.ch[i];opt.ch[i]=c}}else{const t=await typeName(i);if(t!==null)opt.pn[i]=t}}}
/* 10人の中から社長をえらぶ。ほかの人が使っている社長をえらぶと、入れかわる */
function pickCh(i){const n=opt.hum+opt.cpu,who=c=>{const k=opt.ch.indexOf(c);return k>=0&&k<n?k:-1};return sheet(`<h2 class="mn">${i<opt.hum?i+1+'人め':'コンピューター'}の社長<span id="pcn"></span></h2><div id="list"><div class="chs">${CH.map((c,k)=>{const w=who(k);return`<button data-v="${k}" style="--c:${c.c};--d:${c.d}" ${k===opt.ch[i]?'data-first':''}>${chara(c.i)}<b>${c.n}</b>${w>=0?`<em>${w===i?'いま':w<opt.hum?w+1+'人め':'CPU'}</em>`:''}</button>`}).join('')}</div></div><p id="pcl"></p><div id="foot"><button class="btn bk">${BK}</button></div>`,(s,f)=>{s.querySelectorAll('[data-v]').forEach(b=>{const c=CH[b.dataset.v];b.onclick=()=>{Snd.fx('ok');f(+b.dataset.v)};b.onfocus=()=>{$('#pcl').textContent=`${c.n}社長「${c.l}」`}});$('#pcl').textContent=`${CH[opt.ch[i]].n}社長「${CH[opt.ch[i]].l}」`;s.querySelector('.bk').onclick=()=>backFn()},-1)}
/* 名前の文字盤。コントローラーだけで打てる。スマホやキーボードは、上の欄に直接打ってもよい */
const KB={ひら:['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や　ゆ　よ','らりるれろ','わをんー・'],カタ:['アイウエオ','カキクケコ','サシスセソ','タチツテト','ナニヌネノ','ハヒフヘホ','マミムメモ','ヤ　ユ　ヨ','ラリルレロ','ワヲンー・'],英数:['ABCDE','FGHIJ','KLMNO','PQRST','UVWXY','Z-!?&','abcde','fghij','01234','56789']};
const DAK=['かがか','きぎき','くぐく','けげけ','こごこ','さざさ','しじし','すずす','せぜせ','そぞそ','ただた','ちぢち','つづっつ','てでて','とどと','はばぱは','ひびぴひ','ふぶぷふ','へべぺへ','ほぼぽほ','あぁあ','いぃい','うぅゔう','えぇえ','おぉお','やゃや','ゆゅゆ','よょよ','わゎわ'],toK=c=>c.replace(/[ぁ-ゖ]/g,x=>String.fromCharCode(x.charCodeAt(0)+96)),DK={};for(const s of DAK)for(const t of[s,toK(s)])for(let i=0;i<t.length-1;i++)DK[t[i]]=t[i+1];
function typeName(i){const c=CH[opt.ch[i]];let mode='ひら',v=(opt.pn[i]||'').trim();return sheet(`<h2 class="mn">${i<opt.hum?i+1+'人め':'コンピューター'}の名前<span>5文字まで</span></h2><div class="nmb" style="--c:${c.c}">${face(c.i,'j')}<input id="nmi" maxlength="5" autocomplete="off" enterkeyhint="done" aria-label="名前" placeholder="${c.n}"><i>社長</i></div><div id="list"><div class="kbd"></div></div><div id="foot"><button class="btn bk">${BK}</button><button class="btn go" id="nok">決定</button></div>`,(s,f)=>{const I=s.querySelector('#nmi'),K=s.querySelector('.kbd');I.value=v;I.oninput=e=>{v=[...I.value].slice(0,5).join('')};I.onchange=()=>{I.value=v};
 const put=t=>{v=t;I.value=v;Snd.fx('cur')},add=x=>[...v].length<5?put(v+x):Snd.fx('no'),del=()=>v?put([...v].slice(0,-1).join('')):Snd.fx('no');
 const draw=foc=>{const L=KB[mode],R=mode==='英数';K.innerHTML=[0,1,2,3,4].flatMap(y=>L.map((row,x)=>{const ch=[...row][y];return ch==='　'?'<span></span>':`<button data-c="${ch}">${esc(ch)}</button>`})).join('')+`<div class="ks">${Object.keys(KB).map(k=>`<button data-m="${k}" class="${k===mode?'on':''}">${k}</button>`).join('')}<button data-x="d" ${R?'disabled':''}>゛゜小</button><button data-x="b">1文字けす</button><button data-x="c">${esc(c.n)}にもどす</button></div>`;
  K.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>add(b.dataset.c));K.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;Snd.fx('ok');draw(`[data-m="${mode}"]`)});
  K.querySelector('[data-x=d]').onclick=()=>{const A=[...v],l=A.pop();DK[l]?put(A.join('')+DK[l]):Snd.fx('no')};K.querySelector('[data-x=b]').onclick=del;K.querySelector('[data-x=c]').onclick=()=>put('');if(foc)K.querySelector(foc).focus({preventScroll:true})};
 draw();K.querySelector('button').dataset.first='';s.querySelector('#nok').onclick=()=>{Snd.fx('ok');f(v.trim()===c.n?'':v.trim())};const quit=backFn;s.querySelector('.bk').onclick=()=>f(null);/* コントローラーの「もどる」は、文字があれば1文字けす */setTimeout(()=>{backFn=()=>v&&document.activeElement!==I?del():(Snd.fx('no'),f(null))},0);
 I.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();s.querySelector('#nok').focus()}}},null)}

/* 横にならんだ中から1つえらぶ行。押すか左右で変わり、選択の位置はそのまま */
const sgRow=(id,n,L)=>`<button class="it sg" data-sg="${id}"><span>${n}</span><span class="seg">${L.map((q,i)=>`<i data-i="${i}">${q[0]}</i>`).join('')}</span></button>`;
function sgWire(s,id,L,get,set,note){const b=s.querySelector(`[data-sg="${id}"]`),I=[...b.querySelectorAll('[data-i]')];const at=()=>Math.max(0,L.findIndex(q=>q[1]===get()));const tell=()=>{if(note)note.textContent=L[at()][2]};const draw=()=>{const k=at();I.forEach((e,i)=>e.classList.toggle('on',i===k));b.setAttribute('aria-label',b.firstChild.textContent+'、'+L[k][0])};const go=i=>{if(i<0||i>=L.length||i===at())return;set(L[i][1]);Snd.fx('cur');draw();tell()};
 b.onclick=e=>{const q=e.target.closest('[data-i]');go(e.detail&&q?+q.dataset.i:(at()+1)%L.length);tell()};b._lr=d=>go(at()+d);b.onfocus=tell;draw()}
const RSET={dice:['サイコロ',[['1つ',1,'いちどに進むのは、1から6マス。のんびり勝負。'],['2つ',2,'いちどに進むのは、2から12マス。おすすめ。']]],loose:['目的地',[['通っても到着',true,'出た数が余っても、目的地に着けます。'],['ぴったり',false,'出た数がちょうどのときだけ、到着になります。']]],speed:['はやさ',[['ゆっくり',1.4,'動きや文字が、ゆっくり進みます。'],['ふつう',1,'ふつうの速さで進みます。'],['はやい',.45,'動きや文字が、ふつうの2倍くらい速く進みます。']]],quick:['相手の番',[['すばやく',1,'コンピューターの番を、短く見せます。'],['じっくり',0,'コンピューターの番も、ぜんぶ見せます。']]]};
function rules(){const undo=keepOpt();return sheet(`<h2 class="mn">ルール</h2><div id="list">${Object.keys(RSET).map(k=>sgRow(k,...RSET[k])).join('')}</div><p class="nt" id="nt"></p>${FT}`,(s,f)=>{for(const k in RSET)sgWire(s,k,RSET[k][1],()=>opt[k],v=>opt[k]=v,s.querySelector('#nt'));s.querySelector('#nok').onclick=()=>{Snd.fx('ok');f(1)};s.querySelector('.bk').onclick=()=>backFn()},0).then(v=>{if(v!==1)undo()})}

/* コントローラーの割り当て。もどるを押すと、前の割り当てのまま false を返す。
   番の途中に開いても、下のメニューや待っている処理は、終わったらそのまま元にもどす */
async function holdWin(){if(typing){typing.done();await new Promise(r=>setTimeout(r,0))}/* 台詞を出し切ると adv が入るので、それを待ってから預かる */const o=$('#opts'),n=[...o.childNodes],c=o.className,t=$('#talk'),h=t.innerHTML,tc=t.className,w=$('#win').hidden,k=[backFn,adv,picks,document.activeElement];adv=picks=backFn=null;o.replaceChildren();
 return()=>{if(typing)typing.done();o.replaceChildren(...n);o.className=c;t.innerHTML=h;t.className=tc;$('#win').hidden=w;[backFn,adv,picks]=k;if(k[3]&&k[3].isConnected)k[3].focus({preventScroll:true})}}
async function pair(L){const old=CTL;CTL={};const H=L.map((p,i)=>[p,i]).filter(([p])=>!p.cpu);for(const[p,i]of H){for(;;){const msg=`${nameOf(p)}のコントローラーで、決定ボタンを押してください。\n${room?'ゲームパッド、キーボード、スマホ':'ゲームパッドかキーボード'}が使えます。`;const got=await new Promise(res=>{capture=(k,d)=>{if(k!=='ok'&&k!=='back')return;capture=null;res(k==='back'&&!d.startsWith('g')?false:d)};ask(p,msg,[{t:'1台を回して使う',v:0,d:msg}],-1,'l').then(v=>{capture=null;res(v===-1?false:null)})});
  $('#opts').innerHTML='';backFn=null;if(got===false){CTL=old;return false}if(got===null){CTL={};return}if(CTL[got]!==undefined){Snd.fx('no');await notice(p,`${devName(got)}は、もう${nameOf(L[CTL[got]])}が使っています。\n別のコントローラーを使ってください。`);continue}CTL[got]=i;Snd.fx('fan');rumble(got,200);await notice(p,`${devName(got)}は${nameOf(p)}のコントローラーになりました！`);break}}}

/* 設定。変えてもその場で切りかわる。中の画面からは、設定にもどってくる */
/* 画面の形：16:9 は、スマホを映したテレビで「拡大」を使うとき用。地図と絵は画面いっぱいのまま、文字とボタンだけ内側へ寄せるので、大事なものが切れない */
function scrForm(v){try{if(v)localStorage.setItem('moukarimakka.frame',v)}catch(e){}let f=v;if(!f)try{f=localStorage.getItem('moukarimakka.frame')}catch(e){}f=f==='b'?'b':'a';document.documentElement.classList.toggle('f169',f==='b');resize();mapDirty();return f}
scrForm();
async function menu(){if(!S||!$('#modal').hidden||!$('#scene').hidden)return;const f=document.activeElement,keep=$('#txt').textContent;pauseOn();const t=TOK;let foc='';
 const go=(v,n,q)=>`<button class="it nx" data-v="${v}"><span>${n}</span><small>${q}</small></button>`;
 for(;;){const nc=Object.keys(CTL).length;
  const v=await sheet(`<h2 class="mn">設定</h2><div id="list">${sgRow('snd','音',[['あり'],['なし']])}${sgRow('speed',...RSET.speed)}${sgRow('quick',...RSET.quick)}${wide?sgRow('frame','画面の形',[['ぴったり'],['16:9']]):''}<hr>${go('h','あそびかた','')}${go('z','カード図鑑',CKEYS.length+'種類')}${S.players.some(p=>!p.cpu)?go('p','だれが使うか',nc?nc+'台':'1台を回して使う'):''}${go('k','リモコンのボタン','調べる・覚えさせる')}${go('q','中断してタイトルへ','')}</div><div id="foot"><button class="btn bk" data-first>${BK}</button></div>`,(s,f)=>{
   sgWire(s,'snd',[['あり',true],['なし',false]],()=>Snd.on,()=>$('#bsnd').onclick());sgWire(s,'speed',RSET.speed[1],()=>S.speed>1?1.4:S.speed<1?.45:1,v=>S.speed=v);sgWire(s,'quick',RSET.quick[1],()=>S.quick===0?0:1,v=>S.quick=v);if(wide)sgWire(s,'frame',[['ぴったり','a'],['16:9','b']],()=>scrForm(),v=>scrForm(v));
   s.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{Snd.fx('ok');f(b.dataset.v)});s.querySelector('.bk').onclick=()=>backFn();if(foc){s.querySelector('[data-first]').removeAttribute('data-first');s.querySelector(`[data-v="${foc}"]`).dataset.first=''}},'0',1);
  if(t!==TOK)return;foc=v;
  if(v==='h')await help(1);else if(v==='k')await remote(1);else if(v==='z')await zukan();
  else if(v==='q'){const y=await sheet('<h2 class="mn">中断する？</h2><p>いまの番のはじめまで、この端末に記録してあります。タイトルの「つづきから」で、そこから再開できます。</p><div id="foot"><button class="btn bk" data-first>'+BK+'</button><button class="btn go" id="nok">中断する</button></div>',(s,f)=>{s.querySelector('.bk').onclick=()=>backFn();s.querySelector('#nok').onclick=()=>{Snd.fx('ok');f(1)}},0,1);if(y===1){unpause();return toTitle()}}
  else if(v==='p'){const back=await holdWin();await pair(S.players);if(t!==TOK)return;back()}
  else break}
 unpause();if($('#opts').contains(f)){$('#txt').textContent=keep;f.focus({preventScroll:true})}else if($('#opts').childElementCount)focus1($('#opts'),1);else if(f&&f.isConnected)f.focus({preventScroll:true})}

/* あそびかた。見出しを押すと中身がひらく */
const HELP=[['まずはこれだけ',[
 ['勝ち方','決めた年数が終わったとき、総資産（持ち金＋物件の値段）がいちばん多い社長の勝ち。'],
 ['マスの色','青はお金がもらえる（夏が多い）。赤はとられる（冬が多い）。黄はカード。紫はカードのお店。赤い屋根の家は駅で、物件が買えます。'],
 ['目的地とスッカラカン','目的地に一番のりすると援助金。遠い目的地ほど、たくさんもらえます。サイコロで手が届く近さになると、ぴったりの目がほんの少しだけ出やすくなります。そのとき、いちばん遠くにいた社長には、がま口おばけの「スッカラカン」がとりつきます。ほかの社長とすれちがうと、うつせます。長くとりつくほど変身しやすく、全財産をねらう「ドスッカラカン」など4種類に化けます。'],
 ['進み方','来た道へは引き返せません。行き止まりの駅には、ちょうどの数のときだけ入れます。つぎの番は、そこからふつうに出られます。ただし目的地なら、数が余っても到着です（ルールで「ぴったり」にしたときは、ちょうどの数だけ）。']]],
 ['もっと勝つには',[
 ['決算と独占','毎年3月に、物件の収益が入ります。駅の物件をぜんぶ持つと、独占で収益が2倍。独占した駅は、駅と名札がその社長の色に変わって、旗が立ちます。'],
 ['地域制覇','大阪を26の地域に分けています。地域の中の、決まった数（2〜5駅）の駅に物件を持ち、ほかの社長よりいちばん多ければ制覇。一時金が入り、決算の収益が1.5倍になって、地図が自分の色に染まります。抜かれると失います。進みぐあいは「物件と成績」で見られます。'],
 ['お得なきっぷのカード','実在するお得なきっぷから名前をとったカードです。効き目は、もとのきっぷの特徴に合わせてあります。青春18きっぷは鈍行の旅、大阪周遊パスは観光めぐり、往復割引きっぷは行って帰ってくる、といった具合です。'],
 ['電鉄会社のカード','「阪急の沿線で使える」のように、場所が決まっているカードがあります。沿線は、その会社の駅と、同じ会社の駅にはさまれたマスのこと。駅を通る会社は、行き先をえらぶときや「地図を見る」で分かります。時代めぐりでは、その会社ができるまでカードも出てきません。'],
 ['スタンプ','はじめて止まった駅のスタンプが集まり、5・10・20・30・40・50・75・100駅…と、たまるごとにごほうび。'],
 ['都会と田舎','大阪市内は駅が近く、いろんな道で行けます。南のほうは、南北には走れますが、東西の移動は大回り。山あいは行き止まりもたくさん。そのかわり、値段のわりにもうかる「秘境の名物」があります。'],
 ['最終年と表彰式','最後の1年は、目的地の援助金が1.5倍。終わったあとの表彰式で、5つの賞の賞金が総資産に加わります。'],
 ['時代めぐり','1901年から2040年まで、9つの時代を進むモード。えらんだ年数を9等分して、時代ごとに実際の路線図（56駅→419駅）へ切りかわります。最後の2040年は、計画中の新線がぜんぶ開通した「もしも」の路線図です。2028年の森之宮の新駅、2031年のなにわ筋線、2033年度のモノレール延伸は、工事中の線の開業目標。夢洲・九条・新大阪への線は、まだ検討中です。']]],
 ['操作',[
 ['地図の見方','右上の地図ボタン（キーボードはV、コントローラーはセレクト／−）で大阪府の全体図。もう一度押すか、行きたい所をさわると元の大きさにもどります。大きさは、2本の指か＋−ボタン（キーボードも＋−、コントローラーはL2・R2）で変えられます。'],
 ['行き先のえらび方','十字キー（矢印キー）で、線路にそって1マスずつ進めます。反対を押すと1マスもどります。曲がり角は、押しつづけると曲がります。スマホは、電車のとなりに出る矢印をさわると1マスずつ進みます。LとRで、行ける所を目的地に近い順に切りかえられます。行きたい所を直接えらぶときは、そこを2回さわります。マスの丸い数字は、そこから目的地までのマス。目的地が画面の外にあるときは、赤い矢印が方向を示します。'],
 ['プレステのコントローラー','マルが決定、バツがもどる、サンカクが全体図、シカクがメニュー。L2とR2で地図の大きさが変わります。変えたいときは「リモコン」で覚えさせられます。'],
 ['早送り','画面か決定ボタンを押しつづけている間、早送りになります。'],
 ['やじ','コントローラーを1人1台つなぐと、ほかの社長の番にボタンを押してやじを飛ばせます。'],
 ['地図データと音について','地図：国土数値情報（行政区域）国土交通省のデータを加工して作成。駅と路線：station_database（Seo-4d696b75、CC BY 4.0）を加工して作成。近い駅はまとめ、線路はゲーム用にアレンジしています。開業年は、まとめた駅のうちいちばん古いもの。楽器の音：FluidR3 GM（Frank Wen、CC BY 3.0）と、midi-js-soundfonts（gleitz、paulrosen）を切り出して使用。']]]];
const help=top=>sheet(`<h2 class="mn">あそびかた</h2><div id="list">${HELP.map(([h,L])=>`<h3>${h}</h3>${L.map(([t,x])=>`<button class="it ac" aria-expanded="false"><span>${t}</span></button><p hidden>${x}</p>`).join('')}`).join('')}</div><div id="foot"><button class="btn bk">${BK}</button></div>`,(s,f)=>{const A=[...s.querySelectorAll('.ac')],set=(b,v)=>{b.setAttribute('aria-expanded',v);b.nextElementSibling.hidden=!v};A.forEach(b=>b.onclick=()=>{const v=b.getAttribute('aria-expanded')!=='true';A.forEach(q=>set(q,false));set(b,v);Snd.fx('cur');const l=s.querySelector('#list'),r=b.getBoundingClientRect(),q=(v?b.nextElementSibling:b).getBoundingClientRect(),m=l.getBoundingClientRect();if(q.bottom>m.bottom)l.scrollTop+=Math.min(q.bottom-m.bottom+8,r.top-m.top);else if(r.top<m.top)l.scrollTop+=r.top-m.top});set(A[0],true);s.querySelector('.bk').onclick=()=>backFn()},0,top);
