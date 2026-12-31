/* ---------- 変身するか、せえへんか ----------
   とりつき3か月めから、毎月「きざし」が出ることがある。変身ゲージが上がったり下がったりして、
   最後にふり切れたら変身、しぼんだら空さわぎ。どっちになるかは、最後の一瞬まで同じ動き */
const BREW=[[0,0],[.1,.3],[.17,.16],[.3,.52],[.38,.36],[.52,.74],[.59,.58],[.72,.9],[.78,.8],[.88,.985],[1,.985]];
const brewAt=u=>{for(let i=1;i<BREW.length;i++)if(u<=BREW[i][0]){const[a,x]=BREW[i-1],[b,y]=BREW[i],q=(u-a)/(b-a);return x+(y-x)*q*q*(3-2*q)}return .985};
async function brew(p,hit_){if(FAST)return;while(PAUSE)await PAUSE;const t0=TOK,s=$('#scene'),mine=!p.cpu;hideWin();const forms=['dosuka','maki','kaze','chibi'];await Promise.race([Promise.all(['suka',...forms].map(im)),new Promise(r=>setTimeout(r,2500))]);if(t0!==TOK)return NEVER;
 const T=(mine||!quickOn()?6400:4300)*Math.max(.6,Math.min(1,S.speed||1)),smoke=Array.from({length:9},(_,i)=>`<i style="--x:${8+i*10.5}%;--d:-${(i*.71%2.6).toFixed(2)}s;--z:${(14+i*7%13)}vmin"></i>`).join('');
 s.className='mor';s.innerHTML=`<div class="bgd"></div><div class="sm">${smoke}</div><h2 class="dela"><small>${fl(nameOf(p)+'にとりついたスッカラカンが…')}</small><span class="ln">${wv('ようすが変だ…')}</span></h2><div class="who"><div class="gl"></div><img class="nr" alt="" src="img/suka.webp"><img class="sil" alt="" src="img/dosuka.webp"></div><div class="ga"><b>変身ゲージ</b><div class="tr"><u></u><em></em></div></div><div class="vg"></div><div class="wh"></div>`;s.hidden=false;Snd.duck(.1,T/1000+1.2);
 const q=k=>s.querySelector(k),W=q('.who'),U=q('.tr u'),E=q('.tr'),V=q('.vg'),L=q('.ln'),sil=q('.sil'),nr=q('.nr'),lines=[[.3,'ふくらんできた！'],[.56,'もしかして…？'],[.8,'くるか…！？']];let li=0,beat=0,top=0,fl_=-1;
 const T0=performance.now();let gone=0;await new Promise(done=>{const go=n=>{if(t0!==TOK)return;if(PAUSE){const a=performance.now();PAUSE.then(()=>{gone+=performance.now()-a;requestAnimationFrame(go)});return}const u=Math.min(1,(n-T0-gone)/T*(HOLD?1.6:1)),g=brewAt(u);U.style.width=g*100+'%';E.classList.toggle('hot',g>.7);
   const sh=g*g*2.6,a=n/1000;W.style.transform=`translate(${(Math.sin(a*61)*sh).toFixed(2)}vmin,${(Math.cos(a*53)*sh*.6).toFixed(2)}vmin) scale(${(1+g*.34+.03*Math.sin(a*9)).toFixed(3)},${(1+g*.26-.04*Math.sin(a*9)).toFixed(3)})`;V.style.opacity=.25+.75*g;s.style.setProperty('--g',g.toFixed(3));
   if(li<lines.length&&u>=lines[li][0]){L.innerHTML=wv(lines[li][1]);L.style.animation='none';L.offsetWidth;L.style.animation='';li++}
   /* 胸の音。だんだん速く */
   if(u<.9&&n-beat>620-430*u){beat=n;Snd.fx('heart',.5+g*.6);V.classList.remove('b');V.offsetWidth;V.classList.add('b')}
   if(g>top+.06){top=g;Snd.fx('gauge',g)}
   /* 影が、ちらちらとほかの姿に見える */
   const k=u>.34&&u<.9&&Math.sin(a*(7+u*16))>1.15-u*1.05?Math.floor(a*(5+u*9))%4:-1;if(k!==fl_){fl_=k;sil.style.opacity=k<0?0:1;nr.style.opacity=k<0?1:0;if(k>=0)sil.src=`img/${forms[k]}.webp`}
   if(u>=1)return done();requestAnimationFrame(go)};requestAnimationFrame(go)});
 if(t0!==TOK)return NEVER;/* 息をのむ間 */sil.style.opacity=0;nr.style.opacity=1;s.classList.add('hush');await wait(mine?620:420);if(t0!==TOK)return NEVER;
 if(hit_){U.style.width='100%';s.classList.add('boom');Snd.fx('burst');buzz(p,700);await wait(520);if(t0!==TOK)return NEVER;return}
 s.classList.add('fizz');U.style.width='0%';W.style.transform='';Snd.fx('pshu');L.innerHTML=wv('ぷしゅう〜…');await wait(900);if(t0!==TOK)return NEVER;MD='j';await say('suka',pick(['へっ… へっくしょん！\nなんや、くしゃみやったわ。おどかしてすんまへん。','…げふっ。\n空気を食べすぎただけですわ。おほほ。','あと、ひと息やったんやけどなあ。\nまた来月、がんばりますわ。']));MD='n';s.hidden=true;s.className='';s.innerHTML='';s.style.removeProperty('--g');hideWin()}
