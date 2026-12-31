/* 絵の読み込み。絵はすべて、このゲームのために3Dで作って描き出したもの（img/） */
const TEX={},CHI={};let ATL=null,ATL2=null;
const im=n=>new Promise(r=>{const i=new Image();i.decoding='async';i.onload=()=>r(i);i.onerror=()=>r(null);i.src='img/'+n+'.webp'});
const MOOD=['n','j','s'];
const face=(k,m='n')=>`<img class="hd" alt="" src="img/hd_${k}_${m}.webp">`;
/* 立ち絵。社長は表情つき、ほかは1枚 */
const chara=(k,m='n')=>`<img alt="" src="img/${CH.some(c=>c.i===k)?k+'_'+m:k==='oba'&&m==='s'?'oba_s':k}.webp">`;
let artN=0;
async function loadArt(prog){const names=[...new Set(Object.keys(ST).join('')+Object.values(SHORT).join('')+'兵庫京都奈良和歌山大阪湾ちぬの海ここから先は府外です目的地0123456789億万円')].join('');document.fonts.load('17px "Moukaru Kana"','あ！').catch(()=>{});const ft=Promise.race([document.fonts.load('400 17px "Moukaru Kana","Mochiy Pop P One"',names).catch(()=>{}),new Promise(r=>setTimeout(r,5000))]);document.fonts.addEventListener('loadingdone',()=>mapDirty());const jobs=[['atlas',i=>ATL=i],['atlas2',i=>ATL2=i],...['g_spring','g_summer','g_autumn','g_winter','sea'].map(k=>[k,i=>TEX[k]=i]),...['suka','dosuka','maki','kaze','chibi'].map(k=>[k,i=>CHI[k]=i]),['logo',()=>{}],...CH.slice(0,4).flatMap(c=>MOOD.flatMap(m=>[[c.i+'_'+m,()=>{}],['hd_'+c.i+'_'+m,()=>{}]])),['oba',()=>{}],['news',()=>{}]];await Promise.all(jobs.map(async([n,f])=>{const i=await im(n);if(i)f(i);prog&&prog(++artN/jobs.length)}));await ft;/* あとの6人の絵は、始まってからゆっくり読む */setTimeout(()=>CH.slice(4).forEach(c=>MOOD.forEach(m=>{im(c.i+'_'+m);im('hd_'+c.i+'_'+m)})),1200)}
/* 一枚絵。横長(l)と縦長(p)があり、画面の向きで選ぶ。使う前に読んでおく */
const PIC={};/* w は、左に景色を描き足した横長の絵。主役が右よりになり、題字が重ならない */
const picName=k=>'s_'+k+'_'+(innerHeight>innerWidth?'p':k!=='title'&&innerWidth>innerHeight*1.5?'w':'l');
const pic=k=>{const n=picName(k);return PIC[n]||(PIC[n]=im(n).then(i=>i||(n.endsWith('_w')?im(n.replace(/w$/,'l')):null)))};
