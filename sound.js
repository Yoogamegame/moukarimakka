/* 音。曲はオリジナル。楽器は FluidR3 GM（Frank Wen、CC BY 3.0）の録音を snd/ に小さくまとめたもの。
   録音がまだ読めていない間と、読めなかったときは、その場で合成した音で鳴らす。
   メロディの書き方: 1つ=八分音符。 "-"=のばす "."=休み。 "a4_c5"=十六分ふたつ */
const Snd=(()=>{
let bed,send,duckT=0,held=null,stopT=0,rate=1,ac,master,mus,sfx,echo,noise,lead,reed,cla,timer,cur=null,pos=0,next=0,on=true,vol=.8;
const N={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const fr=s=>{const m=/^([a-g])(#|b)?(\d)$/.exec(s);if(!m)return 0;return 440*2**((N[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(+m[3]+1)*12-69)/12)};
const CH={C:'c e g',D:'d f# a',Dm:'d f a',D7:'d f# c',E:'e g# b',E7:'e g# d',Em:'e g b',F:'f a c',Cm:'c eb g',Fm:'f ab c',G:'g b d',G7:'g b f',Gm:'g bb d',A:'a c# e',Am:'a c e',A7:'a c# g',Bb:'bb d f',B7:'b d# a',Bm:'b d f#',C7:'c e bb',F7:'f a eb',Eb:'eb g bb',Ab:'ab c eb','F#m':'f# a c#'};
const S={
 // オープニング（16小節・ひとまわり25.6秒）。はじめの4小節で顔を出す「タン・タタ・タン・タン」の形を、最後までくり返して育てる
 op:{bpm:150,sw:0,dr:'march',drs:['soft','soft','march','march','rock','rock','rock','rock','rock','rock','low','march','rock','four','rock','march'],in:'brass',ins:['koto','koto','fue','fue','brass','brass','brass','brass','fue','fue','cla','brass','brass','brass','brass','brass'],ch:'Am F C G C Am F G C Am Dm Dm/G7 C/Am F Dm/G7 C'.split(' '),m:`a4 - - - c5 - e5 -|f5 - e5 f5 c5 - a4 -|e5 - d5 e5 g5 - c6 -|b5 - a5 b5 g5 - . .|c6 - b5 c6 g5 - e5 -|a5 - g5 a5 e5 - c5 -|f5 g5 a5 - c6 - a5 g5|g5 - b5 - d6 - . .|e6 - d6 e6 c6 - g5 -|a5 - c6 - b5 a5 e5 -|f5 - e5 f5 d5 - a4 -|f5 - a5 - g5 a5 b5 d6|e6 - d6 e6 c6 - a5 -|f5 g5 a5 f5 g5 a5 c6 -|d6 - f6 - d6 c6 b5 -|c6 - c6_c6 c6 c6 - . .`},
 // メインテーマ（タイトル画面）。BPM85・シャッフル・コード進行はこのゲームの作者の指定。旋律3まわりぶんで24小節
 title:{bpm:85,sw:.333,dr:'shuf',drs:[...Array(23).fill('shuf'),'shufx'],in:'cla',ins:[...Array(8).fill('cla'),...Array(8).fill('brass'),'koto','koto','fue','fue','koto','koto','fue','fue'],ch:'Am Em F D7/G7 C Am F G'.split(' '),m:`e5 - a5 g5 a5 - e5 d5|e5 - g5 - b4 - . d5_e5|f5 - a5 g5 f5 e5 c5 -|d5 - f#5 a5 g5 - f5 d5|e5 - g5 c6 b5 c6 g5 -|a5 - e5 c5 a4 - . c5|a4 c5 f5 - e5 f5 a5 -|g5 - - d5 g5 - . .|a5 c6 e6 - d6 c6 a5 -|b5 - g5 e5 g5 - . b5|c6 - a5 f5 a5 c6 d6 c6|a5 - f#5 d5 b5 - d6 -|e6 - d6 c6 g5 - c6 -|c6 b5 a5 e5 a5 - . g5|f5 a5 c6 - d6 c6 a5 f5|g5 - b5 - d6 - . .|e5 - - a5 - g5 e5 -|g5 - - e5 - d5 b4 -|c5 - f5 - a5 - g5 f5|f#5 - a5 c6 b5 - g5 -|g5 - e5 g5 c6 - b5 a5|a5 - c6 a5 e5 - . e5|f5 g5 a5 f5 c6 - a5 -|b5 - a5 g5 a5 b5 d6 g5`},
 // 春：にぎやかな出発の曲
 spring:{bpm:138,in:'cla',sw:.1,dr:'pop',ch:'C C F G Am Em F/G C F C Dm G Am D7 G7 C F G Em Am Dm G7 C C'.split(' '),m:`g4 a4 c5 d5 e5 - d5 c5|e5 - g5 - e5 d5 c5 -|a4 c5 d5 f5 a5 - g5 f5|d5 - g5 - d5 - . g4|a4 c5 e5 - a5 g5 e5 -|g5 - e5 - d5 e5 b4 -|c5 d5 f5 a4 d5 e5 g5 b4|c5 - g4 - c5 - . .|a5 - a5 g5 a5 - c6 -|g5 - e5 - g5 - . e5|d5 e5 f5 - a5 - f5 d5|g5 - f5 e5 d5 - b4 -|e5 - a5 - g5 e5 d5 c5|d5 - f#5 - a5 - f#5 d5|g5 f5 e5 d5 b4 - d5 -|c5 - e5_g5 - c6 - . .|a5 g5 f5 e5 f5 - c5 -|b4 d5 g5 - f5 - d5 -|e5 g5 b5 - g5 - e5 -|a5 - a5_b5 c6 a5 - e5 -|f5 - a5 f5 d5 - f5 a5|g5 - f5 d5 b4 - g4 -|c5 c5 e5 g5 c6 - g5 -|c6 - - . g4 - . .`},
 // 夏：祭りばやしふう
 summer:{bpm:150,in:'fue',sw:.16,dr:'mat',ch:'G G C G Em Em D7 G C G C D7 Em C D7 G Em D C G Am D7 G G'.split(' '),m:`d5 - d5_e5 d5 b4 d5 g5 -|e5_g5 e5 d5 b4 d5 - . .|e5 - e5_g5 e5 d5 e5 a5 -|g5_a5 g5 e5 d5 b4 - . .|b4 d5 e5 g5 e5 - e5 -|g5_a5 b5 a5 g5 e5 - d5 -|a4 b4 d5 e5 d5 b4 a4 -|g4 - g4_a4 b4 g4 - . .|g5 - e5 g5 a5 - g5 e5|d5 - b4 d5 g5 - . d5|e5_e5 e5 g5 e5 a5_a5 a5 b5 a5|a5 - g5 e5 d5 - . .|b5 - b5_a5 g5 e5 - g5 -|a5 - a5_g5 e5 d5 - e5 -|d5 e5 g5 a5 b5 a5 g5 a5|g5 - g5 . g5 - . .|e5 e5_g5 e5 d5 b4 - d5 e5|a5 - a5_g5 e5 d5 - . .|g5 - e5 c5 e5 - g5 -|b5 - a5 g5 d5 - . .|c5 e5 a5 - g5 - e5 -|f#5 - a5 - d6 - a5 -|g5_a5 g5 e5 d5 b4 - d5 e5|g5 - g5_a5 g5 d5 - . .`},
 // 秋：夕焼けの帰り道
 autumn:{bpm:112,in:'koto',sw:.22,dr:'soft',ch:'Am Dm G C F Dm E7 Am F G Em Am Dm Am E7 Am F G C Am Dm E7 Am Am'.split(' '),m:`e5 - - d5 c5 - a4 -|d5 - f5 - e5 d5 c5 -|b4 - d5 - g5 - f5 d5|e5 - - - g4 - c5 -|a5 - g5 a5 f5 - c5 -|f5 - e5 f5 d5 - a4 -|b4 - e5 - g#5 - b5 -|a5 - e5 - a4 - . .|a5 - a5 b5 c6 - a5 -|b5 - g5 - d5 - g5 -|g5 - f#5 g5 b5 - e5 -|a5 - g5 e5 c5 - . .|f5 - e5 d5 a5 - f5 -|e5 - c5 - a4 - c5 -|b4 c5 d5 e5 g#5 - e5 -|a5 - - - - - . .|a4 c5 f5 - e5 - c5 -|b4 d5 g5 - f5 - d5 -|e5 - g5 - c6 - b5 g5|a5 - - - e5 - . .|f5 e5 d5 - a4 - d5 -|e5 - d5 b4 g#4 - b4 -|c5 b4 a4 - e4 - a4 -|a4 - - - . . . .`},
 // 冬：雪と鈴
 winter:{bpm:120,in:'bell',sw:.14,dr:'bell',ch:'F C Dm Am Bb F Gm C F C Dm Am Bb C F F Bb C Am Dm Gm C F F'.split(' '),m:`c5 f5 a5 - g5 f5 a5 -|g5 - e5 - c5 - . c5|d5 f5 a5 - c6 a5 f5 -|e5 - - - c5 - . .|bb4 d5 f5 - bb5 - a5 g5|a5 - f5 - c5 - f5 -|g5 - a5 bb5 a5 g5 f5 d5|e5 - g5 - c5 - . .|a5 - a5_bb5 a5 f5 - c5 -|g5 - g5_a5 g5 e5 - c5 -|f5 - e5 f5 a5 - d5 -|c5 - e5 - a5 - . .|bb5 - a5 g5 f5 - d5 -|e5 - g5 - bb5 - g5 -|f5 a5 c6 a5 f5 - c5 -|f5 - - - - - . .|d5 - f5 bb5 a5 - f5 -|e5 - g5 c6 bb5 - g5 -|a5 - e5 - c5 - e5 -|f5 - a5 - d5 - . .|g5 a5 bb5 - d6 - bb5 -|c6 - bb5 g5 e5 - c5 -|a5_bb5 a5 g5 f5 c5 - f5 -|f5 - - - . . . .`},
 // すごろく中のもう1曲ずつ
 spring2:{bpm:132,sw:.12,dr:'march',in:'reed',ch:'F Dm Gm C7 F Dm Gm/C7 F Bb F G7 C F A7 Dm/Gm C7/F'.split(' '),m:`f5 - a5_bb5 c6 - a5 f5 a5|d5 - f5 a5 - f5 d5 -|g5 - bb5 - a5 g5 d5 g5|e5 - c5 d5 e5 g5 bb5 -|a5 - a5_bb5 c6 - f5 - a5|d6 - c6 a5 f5 - d5 -|g5 a5 bb5 g5 e5 g5 c5 e5|f5 - a5 - f5 - . c5|d5 f5 bb5 - a5 g5 f5 d5|c5 f5 a5 - g5 - f5 -|b4 d5 g5 - f5 - d5 -|e5 - f5 - g5 - . .|a5 a5 c6 a5 f5 - c5 -|e5 - a5 g5 e5 - c#5 -|d5 f5 a5 f5 g5 bb5 d6 bb5|c6 - bb5_a5 g5 f5 - . .`},
 summer2:{bpm:144,sw:.2,dr:'mat',in:'koto',ch:'D D G D Bm Em A D G D G A D Bm A D'.split(' '),m:`d5_e5 f#5 a5 - f#5 e5 d5 -|b4 d5 e5 - d5 - . .|g5 - g5_a5 b5 - a5 g5 d5|f#5 - e5 d5 - - . .|b5 - b5_a5 f#5 - e5 d5 -|e5 g5 b5 - a5 g5 e5 -|a5 a5_b5 a5 f#5 e5 - a4 -|d5 - d5_e5 d5 a4 - . .|b5 - d6 - b5 a5 g5 -|a5 - f#5 - d5 - f#5 -|g5_g5 g5 b5 g5 a5 - b5 -|a5 - - - e5 - . .|d6 - b5 a5 f#5 - a5 -|b5 a5 f#5 e5 d5 - b4 -|e5 - a5 g5 e5 - c#5 -|d5 d5_e5 d5 . d5 - . .`},
 autumn2:{bpm:122,sw:.26,dr:'pop',in:'cla',ch:'C E7 Am C7 F Fm C/A7 D7/G7 C E7 Am C7 F Fm C/G7 C'.split(' '),m:`e5 - d#5 e5 g5 - e5 -|d5 - c#5 d5 g#5 - e5 -|c5 - e5 a5 - g5 e5 c5|bb4 - c5 e5 g5 - - -|a5 - g#5 a5 c6 - a5 f5|g#5 - f5 - c5 - f5 -|e5 g5 c6 g5 a5 g5 e5 c#5|d5 f#5 a5 - g5 - . .|e5 e5 d#5 e5 g5 - c6 -|b5 - g#5 - e5 - b4 -|c5 e5 a5 b5 c6 - a5 -|g5 - e5 - bb4 - c5 -|f5 a5 c6 - a5 f5 c5 -|f5 - g#5 - c6 - g#5 -|g5 - e5 c5 d5 f5 b4 d5|c5 - g5 - c5 - . .`},
 winter2:{bpm:132,sw:.14,dr:'bell',in:'cla',ch:'G D Em Bm C G Am D7 G D Em B7 C/D G/Em Am/D7 G'.split(' '),m:`b5 - a5_b5 d6 - b5 g5 -|a5 - f#5 - d5 - . d5|e5 - g5 b5 - g5 e5 -|f#5 - d5 - b4 - . .|c5 e5 g5 c6 b5 - g5 -|d5 - g5 - b5 - g5 -|a5 - c6 b5 a5 - e5 -|f#5 - a5 - d5 - . .|d6 - b5 d6 g5 - b5 -|a5 - d6 - a5 f#5 d5 -|b5 - g5 - e5 - g5 b5|a5 - f#5 - d#5 - b4 -|e5 g5 c6 - d6 c6 a5 -|b5 d6 b5 g5 e5 g5 b5 -|c6 - a5 e5 f#5 a5 c6 a5|g5 - d5 - g5 - . .`},
 // 急行・特急・新快速きっぷ。1〜12小節の旋律とコードはこのゲームの作者の作曲（BPM145、四つ打ち、キーC）。13小節からはつづき
 express:{bpm:145,sw:0,dr:'four',in:'brass',ch:'C C D7 G7 C C D7 G7 F F7 C C D7 G7 F F7 C A7 D7/G7 C'.split(' '),m:`c5 - g5 - e5 f5 g5 a5|b5 a5 g5 - - - . .|d5 - a5 - a5 d6 c6 b5|c6 . d6 - - - . .|c5 - g5 - e5 f5 g5 a5|b5 a5 g5 - - - . .|d5 - a5 - a5 d6 c6 b5|c6 . d6 - - - . .|a5 - c6 - d6 a5 c6 d6|a5 c6 d6 eb6 d6 c6 d6 c6|g5 - a5 - g5 a5 c6 bb5|a5 . g5 - - - . .|f#5 - a5 - c6 a5 f#5 a5|b5 . d6 - f6 d6 b5 g5|a5 - c6 - d6 a5 c6 d6|f6 eb6 d6 c6 d6 c6 a5 c6|g5 - c6 - e6 d6 c6 a5|g5 - e5 - c#6 - a5 -|d6 c6 a5 f#5 g5 a5 b5 d6|c6 . g5 . c6 - . .`},
 // 最終年・結果発表
 final:{bpm:156,sw:0,dr:'rock',in:'brass',ins:['lead','lead','brass','brass','lead','lead','brass','brass'],ch:'Am F G E7 Am F Dm/E7 Am'.split(' '),m:`a5 - a5_a5 c6 b5 a5 e5 -|f5 - a5 c6 a5 - f5 -|g5 - b5 d6 b5 - g5 b5|g#5 - e5 g#5 b5 - . .|e6 - e6_d6 c6 b5 a5 - c6|f6 - e6 c6 a5 - f5 a5|d6 c6 a5 f5 e5 g#5 b5 d6|c6 - a5 - a5 - . .`},
 // 表彰式
 award:{bpm:120,sw:.1,dr:'march',in:'brass',ins:['brass','brass','reed','reed','brass','brass','reed','brass'],ch:'C F G C Am Dm/G F/G C'.split(' '),m:`g5_g5 g5 c6 - g5 e5 g5 -|a5 - c6 - f6 - c6 -|b5 - d6 b5 g5 - b5 d6|c6 - g5 - e5 - . .|c6_c6 c6 e6 - c6 a5 e5 -|f5 a5 d6 - b5 - g5 -|a5 - c6 f5 g5 b5 d6 -|c6 - c6_c6 c6 c6 - . .`},
 // 夢の遊園地
 park:{bpm:148,sw:.14,dr:'pop',in:'bell',ins:['bell','bell','cla','cla','bell','bell','reed','reed'],ch:'F Dm Gm C7 F A7 Bb C7 Dm Am Bb F Gm C7 F F'.split(' '),m:`c6 - a5 c6 f5 - a5 -|d6 - c6 a5 f5 - . a5|bb5 a5 g5 bb5 d6 - bb5 -|c6 - g5 e5 c5 - . .|a5 - c6 a5 f5 a5 c6 -|c#6 - a5 e5 a5 - . a5|bb5 d6 f6 - d6 - bb5 -|c6 - e5 g5 c6 - . .|d6 - a5 - f5 - a5 -|c6 - a5 - e5 - . a5|bb5 - f5 bb5 d6 c6 bb5 a5|a5 - f5 - c5 - . .|g5 a5 bb5 d6 g5 - bb5 -|c6 bb5 a5 g5 e5 g5 bb5 c6|a5 - c6 - f6 - c6 a5|f5 - f5_f5 f5 f5 - . .`},
 // 時代めぐり：時計の音から始まり、線路がのびるにつれて楽器が増え、9小節めで扉がひらく
 era:{bpm:150,sw:0,dr:'march',drs:['tick','tick','soft','soft','march','march','rock','rock','march','march','four','four','march','march','rock','rock'],in:'brass',ins:['koto','koto','fue','fue','cla','cla','brass','lead','brass','brass','brass','brass','brass','brass','lead','brass'],ch:'Am Am F G Am F Dm/E7 G7 C G/C F C/G Am Dm/G F/G C'.split(' '),m:`a4 . e5 . a4 . e5 .|c5 . e5 . b4 . e5 .|c5 - f5 - a5 - g5 f5|d5 - g5 - b5 - a5 g5|e5 a5 c6 - b5 a5 e5 -|f5 a5 c6 - d6 c6 a5 -|d5 f5 a5 d6 e5 g#5 b5 e6|g5_g5 g5 b5 d6 f6 - . .|e6 - d6 c6 g5 - c6 -|d6 - b5 g5 c6 - . g5|a5 - c6 f5 a5 - g5 f5|e5 g5 c6 - d6 - b5 -|c6 - a5 e5 a5 - c6 -|d6 c6 a5 f5 b5 d6 g5 -|a5 - c6_d6 f6 - d6 b5 d6|c6 - g5 - c6 - . .`},
 // 目的地に到着
 goal:{bpm:144,sw:.06,dr:'march',in:'lead',ch:'C F G C Am Dm G7 C'.split(' '),m:`c5_c5 c5 e5 g5 c6 - g5 -|a5 - f5 a5 c6 - a5 -|b5 - g5 b5 d6 - b5 -|c6 - g5 - e5 - . .|e6 - c6 a5 e5 - a5 -|f5 a5 d6 - c6 a5 f5 -|g5 b5 d6 f6 d6 b5 g5 b5|c6 - c6_c6 c6 c6 - . .`},
 // カードのお店
 shop:{bpm:126,sw:.24,dr:'pop',in:'cla',ch:'G E7 A7 D7 G E7 A7/D7 G'.split(' '),m:`b4 d5 g5 - f#5 g5 b5 -|g#5 - e5 - d5 - b4 -|c#5 e5 a5 - g5 e5 c#5 -|d5 f#5 a5 - c6 - a5 -|b5 - g5 d5 b4 d5 g5 b5|d6 - b5 g#5 e5 - g#5 -|a5 g5 e5 c#5 d5 f#5 a5 c6|b5 - g5 - g5 - . .`},
 // へんな変身のとき
 odd:{bpm:140,sw:.3,dr:'pop',in:'reed',ch:'Gm Gm Cm D7 Gm Eb A7/D7 Gm'.split(' '),m:`g5 . d5 . bb5 - a5 g5|f#5 . d5 . a5 - . .|c6 - bb5 g5 eb5 - c5 -|d5 f#5 a5 - f#5 - . .|g5_a5 bb5 a5 g5 d5 - bb4 -|eb5 g5 bb5 - g5 - eb5 -|e5 g5 a5 g5 f#5 a5 c6 a5|g5 - d5 - g4 - . .`},
 // 月の切り替わり（1月から12月）
 m1:{bpm:104,sw:.1,dr:'soft',in:'koto',ch:'C Am C/F G/C'.split(' '),m:`c5 - e5_g5 a5 - g5 e5 -|g5 a5 c6 - a5 g5 e5 d5|e5 - d5_e5 g5 - a5 g5 e5|d5 - e5 - c5 - . .`},
 m2:{bpm:124,sw:.16,dr:'mat',in:'cla',ch:'Am Dm Am E7/Am'.split(' '),m:`a4 a4 c5 e5 - e5 d5 c5|d5 - d5_e5 f5 - d5 b4 -|c5 e5 a5 - g5 e5 c5 -|b4 - e5 - a4 - . .`},
 m3:{bpm:108,sw:.1,dr:'soft',in:'bell',ch:'F Bb/F Dm C7/F'.split(' '),m:`a5 - g5_a5 c6 - a5 f5 -|g5 - f5 d5 c5 - f5 -|d5 f5 a5 - g5 f5 d5 -|c5 e5 g5 e5 f5 - . .`},
 m4:{bpm:96,sw:.06,dr:'soft',in:'koto',ch:'Am Am Dm E7/Am'.split(' '),m:`a5 - b5 - c6 b5 a5 -|e5 - f5 e5 c5 - b4 -|a4 b4 c5 e5 f5 - e5 -|c5 - b4 - a4 - . .`},
 m5:{bpm:152,sw:.32,dr:'pop',in:'cla',ch:'G C/G Em D7/G'.split(' '),m:`d5 . g5 a5 bb5 b5 g5 -|. d5 e5 - g5 - . .|e5 g5 a5_bb5 b5 - g5 e5 -|d5 - f#5 a5 g5 - . .`},
 m6:{bpm:92,sw:.1,dr:'soft',in:'fue',ch:'D Bm/A G A/D'.split(' '),m:`a5 - b5 a5 f#5 - e5 -|d5 - e5 f#5 e5 - - -|b4 d5 e5 - f#5 e5 d5 -|e5 - a4 b4 d5 - . .`},
 m7:{bpm:158,sw:.16,dr:'mat',in:'fue',ch:'G C/D Em/C D7/G'.split(' '),m:`d6 d6_e6 d6 b5 a5 b5 d6 -|e6 - d6 b5 a5 - . .|g5 a5 b5 d6 b5 a5 g5 e5|g5 - g5_a5 g5 . g5 . .`},
 m8:{bpm:126,sw:.32,dr:'mat',in:'koto',ch:'Am G/Am C/G Em/Am'.split(' '),m:`e5 - g5 a5 - g5 e5 -|d5 e5 g5 e5 d5 - a4 -|c5 d5 e5 - g5 - e5 d5|e5 - d5 c5 a4 - . .`},
 m9:{bpm:170,sw:.1,dr:'mat',in:'fue',ch:'Dm Dm/Gm F/C Gm/Dm'.split(' '),m:`a5_a5 a5 d6 a5 g5 a5 g5 f5|d5 - d5_f5 g5 a5 - . .|a5_a5 a5 c6 a5 g5 f5 d5 f5|g5 f5 d5 c5 d5 - d5 .`},
 m10:{bpm:104,sw:.06,dr:'march',in:'reed',ch:'C F/C G7/C G/C'.split(' '),m:`g5 - e5 g5 c6 - g5 -|a5 - f5 a5 g5 - e5 -|f5 e5 d5 f5 e5 c5 g4 -|d5 - g5 - c5 - . .`},
 m11:{bpm:92,sw:.12,dr:'soft',in:'koto',ch:'Em D/Em G/Bm B7/Em'.split(' '),m:`b5 - a5 g5 e5 - g5 -|a5 - f#5 d5 e5 - - -|g5 a5 b5 - d6 - b5 g5|a5 g5 f#5 d#5 e5 - . .`},
 m12:{bpm:152,sw:.06,dr:'march',in:'lead',ch:'F Bb/C Bb/F C7/F'.split(' '),m:`c5 f5 f5_g5 a5 - f5 c6 -|bb5 - a5 g5 c6 - . .|d6 - bb5 d6 c6 a5 f5 -|g5 a5 g5 e5 f5 - f5 .`},
 // スッカラカンにとりつかれているとき
 broke:{bpm:104,in:'cla',sw:.2,dr:'low',ch:'Dm Dm Bb A7 Dm Gm A7 Dm'.split(' '),m:`d4 . f4 . g#4 a4 . .|d4 . f4 . g#4 - a4 -|bb4 a4 g#4 a4 f4 - d4 -|c#4 - e4 - g4 - . .|d5 . c#5 . c5 . b4 .|bb4 - g4 - d4 - g4 -|a4 g#4 g4 e4 c#4 - e4 -|d4 - . d4 d4 - . .`},
 // ドスッカラカン
 doom:{bpm:158,in:'lead',sw:0,dr:'rock',ch:'Dm Dm Eb Eb Gm Gm A7 A7'.split(' '),m:`d4 d5 c#5 d5 a4 - g#4 a4|d5 - f5 - e5 d5 c#5 d5|eb5 d5 eb5 g5 bb4 - eb5 -|g5 - f5 eb5 d5 - bb4 -|g4 bb4 d5 g5 f#5 g5 d5 bb4|a5 - g5 - bb5 - g5 -|a5 g5 e5 c#5 a4 c#5 e5 g5|a5 - a5 - g#5 a5 bb5 a5`},
 // 決算
 ledger:{bpm:126,in:'reed',sw:.12,dr:'pop',ch:'C A7 Dm G7 C A7 D7/G7 C'.split(' '),m:`e5_f5 e5 g5 e5 c5 - e5 -|c#5_d5 c#5 e5 g5 a5 - g5 -|f5_g5 f5 a5 f5 d5 - f5 -|b4_c5 b4 d5 f5 g5 - f5 -|e5 g5 c6 - g5 e5 c5 -|e5 a5 g5 e5 c#5 - e5 -|d5 f#5 a5 c6 b5 g5 f5 d5|c5 - g5 - c6 - . .`}};
for(const k in S)S[k].m=S[k].m.split('|').map(b=>b.trim().split(/\s+/));
/* 月の行事は3つずつ。2つめ、3つめは、同じ旋律を別の楽器とリズムで */
{const V={m1b:['fue','march'],m1c:['cla','mat'],m2b:['bell','pop'],m2c:['brass','four'],m3b:['fue','mat'],m3c:['koto','soft'],m4b:['bell','soft'],m4c:['fue','low'],m5b:['fue','mat'],m5c:['reed','pop'],m6b:['koto','mat'],m6c:['bell','bell'],m7b:['cla','mat'],m7c:['reed','pop'],m8b:['reed','shuf'],m8c:['brass','mat'],m9b:['cla','pop'],m9c:['koto','mat'],m10b:['brass','march'],m10c:['bell','soft'],m11b:['fue','march'],m11c:['bell','bell'],m12b:['brass','low'],m12c:['fue','mat']};for(const k in V)S[k]={...S[k.slice(0,-1)],in:V[k][0],dr:V[k][1]}}
function init(){if(ac)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createDynamicsCompressor();master.threshold.value=-16;const g=ac.createGain();g.gain.value=vol;master.connect(g);g.connect(ac.destination);master.out=g;
 bed=ac.createGain();bed.gain.value=.5;bed.connect(master);sfx=ac.createGain();sfx.gain.value=.8;sfx.connect(master);
 echo=ac.createDelay(1);echo.delayTime.value=.23;const fb=ac.createGain();fb.gain.value=.24;const w=ac.createGain();w.gain.value=.2;echo.connect(fb);fb.connect(echo);echo.connect(w);w.connect(bed);
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const pw=(r)=>ac.createPeriodicWave(new Float32Array(r.length),new Float32Array(r));
 lead=pw([0,1,.52,.36,.1,.2,.12,.05,.03]);hallOf(ac);newBus();loadAll(ac);
 reed=pw([0,1,.45,.5,.3,.28,.12,.14,.06]);cla=pw([0,1,.03,.55,.03,.3,.02,.16,.01,.07])}
/* ---- 録音した楽器 ---- */
const SM={"cla":[[62,0.2439,2.0,-1],[67,2.5039,2.0,0],[69,4.7639,2.0,-1],[74,7.0239,2.0,0],[79,9.2839,2.0,-1],[84,11.5439,2.0,0],[89,13.8039,2.0,-1]],"tp":[[64,0.2439,2.0,-1],[69,2.5039,2.0,2],[74,4.7639,2.0,0],[79,7.0239,2.0,-1],[84,9.2839,2.0,-3],[89,11.5439,2.0,-3]],"br":[[60,0.2439,2.0,-1],[65,2.5039,2.0,7],[69,4.7639,2.0,2],[74,7.0239,2.0,1],[79,9.2839,2.0,3],[84,11.5439,2.0,2]],"fue":[[69,0.2439,2.0,7],[74,2.5039,2.0,9],[79,4.7639,2.0,3],[84,7.0239,2.0,4],[89,9.2839,2.0,2],[93,11.5439,2.0,3]],"koto":[[64,0.2439,1.8,0],[69,2.3039,1.8,-4],[74,4.3639,1.8,-5],[79,6.4239,1.8,-5],[84,8.4839,1.8,-4],[89,10.5439,1.8,-5]],"glo":[[84,0.2439,1.6,5],[89,2.1039,1.6,5],[94,3.9639,1.6,9],[99,5.8239,1.6,9]],"acc":[[69,0.2439,2.0,-2],[74,2.5039,2.0,-2],[79,4.7639,2.0,0],[84,7.0239,2.0,1],[89,9.2839,2.0,1],[62,11.5439,2.0,-2]],"str":[[55,0.2439,3.13,-15],[60,3.6328,3.09,0],[65,6.9818,3.11,-1],[70,10.3488,3.11,9],[75,13.7157,3.12,3],[81,17.0926,3.08,7]],"pf":[[60,0.2439,1.0,0],[65,1.5039,1.0,0],[70,2.7639,1.0,0],[75,4.0239,1.0,2]],"bas":[[38,0.2439,1.4,-6],[43,1.9039,1.4,-5],[48,3.5639,1.4,1],[53,5.2239,1.4,0]],"tub":[[38,0.2439,1.2,-2],[43,1.7039,1.2,-2],[48,3.1639,1.2,-1],[53,4.6239,1.2,-2]],"sha":[[62,0.2439,0.9,-1],[67,1.4039,0.9,-2],[72,2.5639,0.9,-1]],"tim":[[36,0.2439,1.8,0],[43,2.3039,1.8,0]],"tai":[[48,0.2439,1.4,0],[55,1.9039,1.4,0]],"hp":[[60,0.2439,1.6,-1],[67,2.1039,1.6,1],[74,3.9639,1.6,-1],[81,5.8239,1.6,-4],[88,7.6839,1.6,6]],"drum":{"kick":[0.2439,0.42],"snare":[0.9239,0.42],"clap":[1.6039,0.42],"snare2":[2.2839,0.42],"hat":[2.9639,0.42],"ohat":[3.6439,0.5],"crash":[4.4039,2.2],"ride":[6.8639,1.0],"tamb":[8.1239,0.42],"splash":[8.8039,1.3],"tomL":[10.3639,0.42],"tomM":[11.0439,0.42],"tomH":[11.7239,0.42]}};
const RAW={},BUF={};let ready=false,hall,wet;
/* 圧縮した音は、端末によって頭に無音が付いて全体がずれる。ファイルの頭に合図の音を入れてあるので、それを見つけて、音の位置はすべて合図から数える */
const mark=d=>{const e=Math.min(d.length,24000);for(let i=0;i<e;i++)if(Math.abs(d[i])>.42)return i;throw 0};
const grab=k=>RAW[k]||(RAW[k]=fetch('snd/'+k+'.mp3?v=2').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}));
function preload(){for(const k in SM)grab(k).catch(()=>{delete RAW[k]})}
async function loadAll(c){try{await Promise.all(Object.keys(SM).map(async k=>{const a=(await grab(k)).slice(0),bf=await new Promise((y,n)=>{const p=c.decodeAudioData(a,y,n);p&&p.catch&&p.catch(n)}),d=bf.getChannelData(0),L=SM[k],at0=mark(d)/bf.sampleRate;BUF[k]={b:bf,n:Array.isArray(L)?L.map(([m,at,len,ct])=>({m,at:at0+at,len,ct})):Object.fromEntries(Object.entries(L).map(([q,[at,len]])=>[q,{at:at0+at,len}]))}}));ready=true}catch(e){ready=false}}
function hallOf(c){const n=Math.floor(c.sampleRate*1.7),b=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q);let lp=0;for(let i=0;i<n;i++){const u=i/n,k=.55-.4*u;lp+=k*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-u,2.6)*(i<c.sampleRate*.012?.2:1)}}hall=c.createConvolver();hall.buffer=b;wet=c.createGain();wet.gain.value=.55;hall.connect(wet);wet.connect(bed)}
/* 曲ごとの出口。曲が変わったら、先まで予約してある前の曲の音を、出口ごと消す */
function newBus(){const a=mus,b=send,n=ac.currentTime;mus=ac.createGain();mus.connect(bed);send=ac.createGain();send.connect(hall);if(a){for(const g of[a,b]){g.gain.setValueAtTime(1,n);g.gain.linearRampToValueAtTime(0,n+.07)}setTimeout(()=>{try{a.disconnect();b.disconnect()}catch(e){}},2500)}}
/* 1音鳴らす。f=高さ v=大きさ p=左右 w=残響の量 */
function smp(k,f,t,d,v,p=0,w=.3,bus){const I=BUF[k];if(!I||!f)return;/* 弦はゆっくり立ち上がるので、そのぶん早く鳴らしはじめる */if(k==='str'){t=Math.max(0,t-.05);d+=.05}const m=69+12*Math.log2(f/440);let q=I.n[0];for(const z of I.n)if(Math.abs(z.m-m)<Math.abs(q.m-m))q=z;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=I.b;const rt=2**((m-q.m)/12-q.ct/1200);s.playbackRate.value=rt;const L=Math.min(d,q.len/rt-.03),rel=k==='str'?.22:k==='bas'||k==='tub'?.05:.09;
 g.gain.setValueAtTime(k==='str'?0:v,t);if(k==='str')g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+Math.max(.02,L));g.gain.linearRampToValueAtTime(0,t+Math.max(.02,L)+rel);out(s,g,p,w,bus);s.start(t,q.at);s.stop(t+L+rel+.03)}
function out(s,g,p,w,bus){s.connect(g);let o=g;if(!bus){o=ac.createGain();o.gain.value=1.18;g.connect(o);g=o}if(p&&ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=p;g.connect(o)}o.connect(bus||mus);if(w&&hall&&!bus){const q=ac.createGain();q.gain.value=w;o.connect(q);q.connect(send)}}
function drm(k,t,v,p=0,w=.12,rt=1){const I=BUF.drum;if(!I)return;const q=I.n[k],s=ac.createBufferSource(),g=ac.createGain();s.buffer=I.b;s.playbackRate.value=rt;g.gain.value=v;out(s,g,p,w);s.start(t,q.at,q.len);}
/* 旋律。もとの楽器の名前から、録音の組み合わせへ。b=2まわりめから厚くなる */
function mel(n,f,t,d,v,b){const L=Math.max(.09,d);v*=1.75;
 if(n==='cla'){smp('cla',f,t,L,v*3.4,-.08,.34);if(b)smp('fue',f*2>1900?f:f*2,t,L,v*.8,.3,.5)}
 else if(n==='brass'){smp('tp',f,t,L,v*2.5,.1,.36);smp('br',f,t,L,v*1.9,-.16,.4);smp('br',f/2,t,L,v*.5,.2,.3)}
 else if(n==='fue'){smp('fue',f,t,L,v*2.9,-.1,.45);smp('cla',f/2,t,L,v*.9,.2,.3);if(b)smp('glo',f*2,t,1.2,v*.35,.35,.4)}
 else if(n==='koto'){smp('koto',f,t,Math.max(.7,d*1.6),v*2.7,-.1,.42);smp('hp',f,t,Math.max(.6,d*1.4),v*1.1,.22,.45);if(b)smp('sha',f/2,t,.6,v*.9,.3,.2)}
 else if(n==='bell'){smp('glo',f*2,t,1.5,v*1.5,.16,.55);smp('hp',f,t,Math.max(.6,d),v*1.8,-.14,.45);smp('cla',f,t,L,v*1.5,0,.4)}
 else if(n==='reed'){smp('acc',f,t,L,v*2.9,-.1,.3);if(b)smp('cla',f,t,L,v*1.1,.22,.3)}
 else{smp('tp',f,t,L,v*2.3,.08,.34);smp('br',f,t,L,v*1.7,-.18,.38);smp('glo',f*2,t,1.1,v*.5,.35,.45)}}
/* 旋律のすぐ下の和音の音。ハモりに使う */
const under=(f,c)=>{const m=Math.round(69+12*Math.log2(f/440));for(let k=m-3;k>m-10;k--)if(c.some(n=>(Math.round(12*Math.log2(fr(n+'4')/440))+69-k)%12===0))return 440*2**((k-69)/12);return 0};
function tone(f,t,d,v,o={}){if(!ac||!f)return;const os=ac.createOscillator(),g=ac.createGain();if(o.w==='lead')os.setPeriodicWave(lead);else if(o.w==='reed')os.setPeriodicWave(reed);else if(o.w==='cla')os.setPeriodicWave(cla);else os.type=o.w||'square';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
 if(o.vib&&d>.25){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.009,t+Math.min(.3,d));l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+d)}
 const a=o.a||.006;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(v*(o.s??.6),t+a,.07);g.gain.setValueAtTime(v*(o.s??.6),Math.max(t+a,t+d-.03));g.gain.linearRampToValueAtTime(0,t+d+.02);
 os.connect(g);g.connect(o.bus||mus);if(o.e)g.connect(echo);os.start(t);os.stop(t+d+.05)}
// 旋律の楽器: 尺八・篠笛ふう(fue) クラリネットふう(cla) 琴ふう(koto) 鉄琴ふう(bell) 手風琴ふう(reed)
function voice(n,f,t,d,v,b){if(!f)return;if(ready)return mel(n,f,t,d,v,b);const o={e:1,vib:1};
 if(n==='fue'){tone(f*1.06,t,.045,v*.5,{w:'sine',to:f});tone(f,t+.03,d-.03,v*1.25,{w:'sine',s:.9,...o});tone(f*2,t+.03,d-.03,v*.22,{w:'triangle',s:.7,e:1});hit(t,.07,v*.35,Math.min(9000,f*3));pluck(f/2,t,v*.75,.32)}
 else if(n==='koto'){pluck(f,t,v*1.7,Math.max(.5,d*1.5),1);if(b)pluck(f/2,t+.012,v*.6,.5)}
 else if(n==='bell'){tone(f*2,t,Math.max(.5,d),v*.8,{w:'sine',s:.12,e:1});tone(f*5.4,t,.12,v*.16,{w:'sine',s:.1});tone(f,t,d,v*.75,{w:'cla',s:.8,...o})}
 else if(n==='cla'){tone(f,t,d,v*1.05,{w:'cla',s:.82,a:.014,...o});if(b)tone(f*2,t,d,v*.28,{w:'triangle',s:.7,e:1})}
 else if(n==='brass'){tone(f,t,d,v*.95,{w:'lead',s:.78,a:.012,...o});tone(f*1.005,t,d,v*.5,{w:'sawtooth',s:.35,a:.012});tone(f/2,t,d,v*.45,{w:'reed',s:.7});if(d<.3)pluck(f,t,v*.5,.18)}
 else if(n==='reed'){tone(f*1.004,t,d,v*.75,{w:'reed',s:.85,a:.018,...o});tone(f*.996,t,d,v*.6,{w:'reed',s:.85,a:.018,e:1})}
 else{tone(f,t,d,v,{w:'lead',...o});tone(f/2,t,d,v*.35,{w:'triangle'})}}
// はじく音（三味線・琴・木琴）
function pluck(f,t,v,d=.35,soft){if(!ac||!f)return;const o=ac.createOscillator(),l=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*1.012,t);o.frequency.exponentialRampToValueAtTime(f,t+.03);l.type='lowpass';l.Q.value=soft?1:3;l.frequency.setValueAtTime(Math.min(9000,f*(soft?6:9)),t);l.frequency.exponentialRampToValueAtTime(Math.max(300,f*1.4),t+d*.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(l);l.connect(g);g.connect(mus);g.connect(echo);o.start(t);o.stop(t+d+.02)}
function hit(t,d,v,fq,type='bandpass',bus){if(!ac)return;const n=ac.createBufferSource();n.buffer=noise;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=fq;const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(f);f.connect(g);g.connect(bus||mus);n.start(t,Math.random()*.5);n.stop(t+d+.02)}
const kick=(t,v=.5,f=120)=>tone(f,t,.14,v,{w:'sine',to:42,s:.3});
const kane=(t,v=.05)=>{tone(3140,t,.08,v,{w:'triangle',s:.15});tone(4720,t,.05,v*.5,{w:'sine',s:.1})},wood=(t,f=1150,v=.12)=>tone(f,t,.045,v,{w:'sine',s:.1,to:f*.8});
/* 太鼓。もとの書き方のまま、録音の太鼓へ置きかえる */
function dk(t,v=.5,f=120){if(!ready)return kick(t,v,f);drm('kick',t,v*1.25);if(f>=150)drm('tomL',t,v*.55,-.1,.2,.8)}
function dh(t,d,v,fq,type='bandpass'){if(!ready)return hit(t,d,v,fq,type);
 if(type==='highpass')return d>=.3?drm('crash',t,v*2.6,.25,.3):drm('hat',t,Math.min(.6,v*3.4),.28,.05);if(fq<900)return drm('tomL',t,v*3,-.2,.25);if(fq>4000)return drm('tamb',t,Math.min(.5,v*3.4),.3,.15);drm('snare',t,Math.min(.85,v*2.3),-.05,.2)}
const DR={four(t,i,e,b){if(i%2===0)dk(t,.72,165);if(i%4===2)dh(t,.13,.26,1700);if(i%2)dh(t,.07,.13,8800,'highpass');dh(t+e/2,.025,.045,9500,'highpass');if(i===0&&b%4===0)dh(t,.6,.12,6500,'highpass');if(b%4===3&&i>5){dh(t,.06,.2,1700);dh(t+e/2,.06,.22,1700)}},march(t,i,e,b){if(i%4===0)dk(t,.5);if(i%4===2){dh(t,.11,.2,2100);dh(t,.05,.08,8000,'highpass')}if(b%4===3&&i>5){dh(t,.05,.12,2100);dh(t+e/2,.05,.12,2100)}if(i%2)dh(t,.03,.04,8500,'highpass')},pop(t,i,e,b){if(i===3||i===6)wood(t,b%2?1150:980);if(i===0||i===4)dk(t);if(i===2||i===6)dh(t,.12,.22,1900);dh(t,.04,i%2?.05:.09,8200,'highpass');if(i===7)dh(t+e/2,.05,.08,1900)},
 mat(t,i,e){if(i===0||i===3||i===4)dk(t,.62,150);if(i===6){dk(t,.5,170);dk(t+e/2,.4,170)}if([0,2,3,4,6].includes(i))kane(t,i%4?.04:.065);if(i%2)dh(t,.03,.07,5200)},
 soft(t,i){if(i===0)dk(t,.36);if(i===4)dh(t,.18,.09,1500);if(i%2===0)dh(t,.05,.04,7000,'highpass')},
 bell(t,i){if(i===0||i===4)dk(t,.36);if(i===2||i===6)dh(t,.1,.12,1800);dh(t,.05,i%2?.035:.07,9500,'highpass');if(i%2===0)tone(4186,t,.05,.012,{w:'triangle'})},
 tick(t,i){if(i%2===0)wood(t,i%4?1500:2050,.2);if(i===0)dk(t,.3,90)},
 // シャッフル：表は太く、裏は三連の3つめで軽く
 shuf(t,i,e,b){if(i===0||i===4)dk(t,.62,130);if(i===3||(b%2&&i===7))dk(t,.34,120);if(i===2||i===6){dh(t,.15,.3,1700);dh(t,.05,.1,7600,'highpass')}dh(t,i%2?.035:.05,i%2?.1:.075,8800,'highpass');if(b%4===3&&i===7)dh(t,.07,.16,1700)},
 shufx(t,i,e,b){DR.shuf(t,i,e,b);if(i>3){dh(t,.08,.14+.03*i,1300+i*120);if(i%2===0)dh(t+e*.666,.05,.12,1700)}},
 low(t,i){if(i===0||i===3)dk(t,.5,90);if(i===4)dh(t,.2,.1,600);if(i===6)tone(180,t,.1,.1,{w:'triangle'})},
 rock(t,i,e){if(i===0||i===3||i===4)dk(t,.6);if(i===2||i===6)dh(t,.16,.32,1500);dh(t,.04,.08,7600,'highpass');if(i===7)dh(t+e/2,.08,.2,1500)}};
/* 伴奏。低音・和音のきざみ・弦・合いの手・区切りの飾り */
function band(s,bar,part,i,t,e,k,cs,c){const D=s.drs?s.drs[bar]:s.dr,q=bar%8,last=bar===s.m.length-1,big=!['tick','low','soft'].includes(D),two=cs.length>1,n=x=>fr(c[x]+'2'),tub=D==='march'||D==='soft'||D==='bell';
 const B=(f,d,v)=>{smp(tub?'tub':'bas',f<78?f*2:f,t,d,v*(tub?.55:.62),0,.08);tone(f,t,Math.min(d,e*1.2),v*.36,{w:'triangle',s:.6})};
 // 低音
 if(D==='four'){const z=two?i%4:i;B(i%2?n(0)*2:n(0),e*.8,i%2?.34:.5)}
 else if(D==='shuf'||D==='shufx'){const x=[c[0],0,0,c[2],c[0],0,c[2],two?c[2]:c[1]][i];if(x)B(fr(x+'2'),e*(i%4===0?1.7:.62),i%4===0?.56:.4)}
 else if(D==='tick'){if(i===0)B(n(0),e*3,.3)}
 else if(i%4===0||D==='rock'&&i%2===0)B(fr((i===4&&!two?c[2]:c[0])+'2'),e*(D==='rock'?1.1:1.7),.52);
 else if(i===3&&bar%2===1||i===7&&big&&bar%4===3)B(n(1),e*.8,.34);
 // 和音のきざみ。祭りは三味線、ほかはピアノ
 if(D!=='tick'){const P=D==='mat'?'sha':'pf',v=D==='mat'?.13:.15;if(i%4===2)c.forEach((x,y)=>smp(P,fr(x+'4'),t,e*1.1,v,-.3+.12*y,.2));else if(i%2&&big)c.slice(1).forEach(x=>smp(P,fr(x+'4'),t,e*.5,v*.55,-.28,.15))}
 // 弦。1小節のばす。2まわりめから上の音もかさねる
 if(D!=='tick'&&(i===0||two&&i===4)){const d=e*(two?3.9:7.9),v=(D==='low'?.07:.082)+(part?.02:0);c.forEach((x,y)=>{let f=fr(x+'4');if(f>400)f/=2;smp('str',f,t,d,v,-.45+.45*y,.5)});if(part||s.ins)smp('str',fr(c[(bar+1)%3]+'5'),t,d,v*.9,.4,.6)}
 // ハモり
 if(k&&k!=='-'&&k!=='.'&&big){const N_=s.ins?s.ins[bar]:s.in,f=fr(k.split('_')[0]);if(part||N_==='brass'||N_==='lead'){const u=under(f,c),b=s.m[bar];let l=1;for(let j=i+1;j<8&&b[j]==='-';j++)l++;if(u&&l>1)smp(N_==='brass'||N_==='lead'?'br':N_==='reed'?'acc':N_==='koto'?'hp':'cla',u,t,e*l*.9,.19,.34,.35)}}
 // 旋律のすきまの、きらきら
 if(!k||k==='-'||k==='.'){if(part||s.ins)smp(D==='mat'?'sha':'glo',fr(c[(i+bar)%3]+(D==='mat'?'4':'6')),t,.9,D==='mat'?.09:.05,.4,.5)}
 // 区切り：頭にシンバル、終わりにハープのかけ上がりとタム
 if(i===0&&(q===0||q===4&&part&&big)&&D!=='tick')drm('crash',t,q===0?big?.42:.2:.22,.2,.4);
 if(big&&D!=='mat'&&part&&i%4===2)drm('clap',t,.16,.12,.3);if(D==='shuf'&&part&&i%2)drm('tamb',t,.13,.35,.15);
 if(q===7&&i===5&&D!=='low'&&!last)for(let j=0;j<9;j++){const x=c[j%3],o=4+Math.floor(j/3);smp('hp',fr(x+o),t+j*e*.32,.9,.11+.012*j,-.4+.09*j,.6)}
 if(last&&big&&i>=4){smp('tim',fr((i%2?c[2]:c[0])+'2'),t,1.2,.34+.06*(i-4),-.2,.4);drm(['tomH','tomM','tomM','tomL'][i-4],t,.4,-.3+.2*(i-4),.3)}
 if(D==='mat'&&i===0&&bar%2===0)smp('tai',fr('c3'),t,1.2,.4,-.1,.3)}
/* 画面の処理が重くて少し止まっても途切れないよう、先まで予約しておく */
const AHEAD=.85;let nap=0;
function step(lim){if(!ac||!cur)return;/* おくれたぶんは、まとめて鳴らさずに今から続ける */if(!lim&&next<ac.currentTime+.02)next=ac.currentTime+.06;while(next<(lim||ac.currentTime+AHEAD)){const p0=pos,n0=next;try{beat()}catch(e){if(pos===p0){pos++;next=n0+30/S[cur].bpm/rate}}}}
function beat(){const s=S[cur],e=30/s.bpm/rate,bar=Math.floor(pos/8)%s.m.length,i=pos%8,part=Math.floor(bar/8);const t=next+(i%2?e*s.sw:0);const b=s.m[bar];
 const k=b[i];if(k&&k!=='-'&&k!=='.'){const two=k.split('_');let len=1;for(let j=i+1;j<8&&b[j]==='-';j++)len++;const v=.17*(i%4===0?1.08:.96);if(two.length>1){voice(s.ins?s.ins[bar]:s.in,fr(two[0]),t,e*.45,v,part);voice(s.ins?s.ins[bar]:s.in,fr(two[1]),t+e/2,e*(len-.5)*.92,v,part)}else voice(s.ins?s.ins[bar]:s.in,fr(k),t,e*len*.93,v,part)}
 const cs=s.ch[bar%s.ch.length].split('/'),c=CH[cs.length>1&&i>=4?cs[1]:cs[0]].split(' ');
 if(ready)band(s,bar,part,i,t,e,k,cs,c);else{
 // 低音（表拍）と和音（裏拍）
 if(s.dr==='four'){const q=(cs.length>1&&i>=4)||cs.length<2?i%4:i;const n=fr(c[0]+'2');tone(i%2?n*2:n,t,e*.82,i%2?.2:.34,{w:'triangle',s:.7});tone(i%2?n*2:n,t,e*.5,.05,{w:'sawtooth',s:.3})}
 else if(s.dr==='shuf'){const one=cs.length<2,r=[c[0],0,0,c[2],one?c[0]:c[0],0,c[2],one?c[1]:c[2]][i];if(r)tone(fr(r+'2'),t,e*(i===0||i===4?1.6:.62),i===0||i===4?.38:.26,{w:'triangle',s:.65})}
 else if(i%4===0||s.dr==='rock'&&i%2===0){const r=i===4&&cs.length<2?c[2]:c[0];tone(fr(r+'2'),t,e*1.4,.36,{w:'triangle',s:.65});tone(fr(r+'2')*2,t,e*.5,.05,{w:'cla',s:.4})}
 else if(i===3&&bar%4===3)tone(fr(c[1]+'2'),t,e*.8,.22,{w:'triangle',s:.5});
 if(i%4===2)c.forEach((n,x)=>tone(fr(n+(N[n[0]]<5&&x?'4':x?'4':'3')),t,e*.6,.05,{w:'reed',s:.5}));else if(i%2)c.slice(1).forEach(n=>tone(fr(n+'4'),t,e*.32,.026,{w:'reed',s:.3}));
 // 旋律のすきまに合いの手（木琴）
 if(part&&s.dr!=='rock'&&(k==='-'||k==='.'||!k)){const n=c[(i+bar)%3];pluck(fr(n+'5'),t,part===1?.05:.07,.2,1)}}
 DR[s.drs?s.drs[bar]:s.dr](t,i,e,bar);next+=e;pos++}
const now=()=>ac?ac.currentTime:0;
setTimeout(preload,400);
/* 確かめ用：曲を、鳴らさずに波形へ書きだす */
async function render(n,sec,plain){const o=new OfflineAudioContext(2,Math.ceil(sec*44100),44100),K=[bed,send,ac,master,mus,sfx,echo,noise,lead,reed,cla,hall,wet,cur,pos,next,ready,rate];ac=null;mus=send=null;const A=window.AudioContext;window.AudioContext=function(){return o};init();window.AudioContext=A;await loadAll(o);if(plain)ready=false;cur=n;pos=0;next=.05;step(sec-.3);const b=await o.startRendering();[bed,send,ac,master,mus,sfx,echo,noise,lead,reed,cla,hall,wet,cur,pos,next,ready,rate]=K;return b}
const seq=(ns,d,v=.22,w='lead')=>ns.forEach((n,i)=>n&&tone(typeof n==='string'?fr(n):n,now()+i*d,d*1.5,v,{w,bus:sfx,s:.5}));
const F={
 heart(v=1){const t=now();for(const[a,b]of[[0,1],[.13,.72]]){tone(78,t+a,.13,.62*v*b,{w:'sine',bus:sfx,to:38,s:.35});hit(t+a,.05,.16*v*b,180,'lowpass',sfx)}},
 gauge(g=0){const t=now();tone(220*2**(g*1.5),t,.2,.13,{w:'reed',bus:sfx,to:262*2**(g*1.5),s:.6});if(ready&&g>.5)smp('tim',130*(1+g*.3),t,.7,.3,0,0,sfx)},
 pshu(){const t=now();hit(t,.75,.34,3400,'bandpass',sfx);for(let i=0;i<9;i++)tone(760-i*62+(i%2?90:0),t+i*.085,.09,.13,{w:'reed',bus:sfx,to:600-i*56});hit(t+.8,.1,.3,400,'lowpass',sfx)},
 burst(){const t=now();tone(140,t,.9,.7,{w:'sine',bus:sfx,to:30,s:.5});hit(t,.9,.5,700,'lowpass',sfx);hit(t,.7,.35,5200,'highpass',sfx);if(ready)for(const f of[98,146.8,196,277.2])smp('br',f*2,t+.05,1.2,.4,0,0,sfx)},
 yaji(){const b=300+Math.random()*260;tone(b,now(),.09,.16,{w:'cla',bus:sfx,to:b*1.5});tone(b*1.4,now()+.1,.16,.16,{w:'cla',bus:sfx,to:b*.8})},
 cur(){tone(760,now(),.05,.1,{w:'triangle',bus:sfx})},ok(){seq(['g5','c6'],.06,.16)},no(){tone(180,now(),.16,.2,{w:'sawtooth',bus:sfx,to:110})},
 type(){tone(980+Math.random()*120,now(),.018,.035,{w:'square',bus:sfx})},
 dice(){for(let i=0;i<9;i++)hit(now()+i*.065,.05,.25,1400+Math.random()*2200,'bandpass',sfx)},clack(){const t=now();hit(t,.035,.42,2100+Math.random()*700,'bandpass',sfx);hit(t,.09,.34,420,'lowpass',sfx)},land(f=330){hit(now(),.12,.4,700,'bandpass',sfx);tone(f,now(),.12,.24,{w:'triangle',bus:sfx})},
 roll(){const t=now();for(let i=0;i<34;i++)hit(t+i*.055,.05,.1+.0055*i,900+i*14,'bandpass',sfx)},
 pip(u=0){tone(660*2**(u*1.6),now(),.05,.07,{w:'triangle',bus:sfx,s:.3})},
 brake(){const t=now();tone(2100,t,.9,.05,{w:'triangle',bus:sfx,to:1300});hit(t,1.0,.13,4200,'bandpass',sfx);hit(t+.5,.6,.1,2600,'bandpass',sfx)},steam(){const t=now();hit(t,.7,.3,5200,'highpass',sfx);hit(t+.02,.35,.25,1800,'bandpass',sfx);tone(180,t,.2,.2,{w:'sine',bus:sfx,to:60})},
 slam(){const t=now();tone(110,t,.5,.5,{w:'sine',bus:sfx,to:38});hit(t,.22,.55,320,'lowpass',sfx);hit(t,.05,.3,2400,'bandpass',sfx)},step(){const t=now();hit(t,.045,.2,900,'bandpass',sfx);hit(t+.07,.04,.13,720,'bandpass',sfx)},horn(){[392,494,587].forEach(f=>tone(f,now(),.42,.09,{w:'reed',bus:sfx,s:.9}))},
 coin(){const t=now();[1175,1760,1480,2349].forEach((f,j)=>tone(f,t+.045*j,j>2?.26:.06,.12,{w:'triangle',bus:sfx,s:.3}));hit(t,.05,.1,7000,'highpass',sfx)},buy(){if(ready)['e6','g6','c7'].forEach((n,j)=>smp('glo',fr(n),now()+.07*j,1.2,.2,.2,0,sfx));hit(now(),.06,.3,3200,'bandpass',sfx);seq(['e5','g5','c6','e6'],.07,.17);hit(now()+.3,.2,.12,7000,'highpass',sfx)},
 lose(){seq(['e5','eb5','d5','c#5'],.13,.17)},card(){hit(now(),.13,.2,3600,'highpass',sfx);seq(['a5','d6','f#6'],.07,.13)},
 slot(){tone(620,now(),.03,.08,{bus:sfx})},stamp(){hit(now(),.09,.6,240,'lowpass',sfx);tone(150,now(),.1,.4,{w:'sine',bus:sfx,to:70})},
 /* お祝いの合図。ソドミソーミ、ドー と和音をかけ上がる。n=音 u=ハモり */
 fan(){const q=[['g4','e4',0,.11],['c5','g4',.13,.11],['e5','c5',.26,.11],['g5','e5',.39,.34],['e5','c5',.78,.11],['g5','e5',.91,.11],['c6','g5',1.04,.95]],t0=now();q.forEach(([n,u,t,d])=>{const f=fr(n),h=fr(u);if(ready){smp('tp',f,t0+t,d,.4,.1,0,sfx);smp('br',h,t0+t,d,.28,-.2,0,sfx);smp('br',f/2,t0+t,d,.24,.2,0,sfx);return}tone(f,t0+t,d,.2,{w:'lead',bus:sfx,s:.8});tone(h,t0+t,d,.1,{w:'reed',bus:sfx,s:.8});tone(f/2,t0+t,d,.16,{w:'triangle',bus:sfx,s:.8})});if(ready)['c6','e6','g6','c7'].forEach((n,j)=>smp('glo',fr(n),t0+1.04+.07*j,1.2,.2,.25,0,sfx));hit(t0+1.04,.9,.2,6000,'highpass',sfx)},
 /* オープニングの題字がそろうところ。曲と同じハ長調の、鉄琴のかけ上がり */
 fin(){const t=now();['g5','c6','e6','g6','c7','e7'].forEach((n,j)=>ready?smp('glo',fr(n),t+.05*j,1.5,.26,-.3+.12*j,0,sfx):tone(fr(n),t+.05*j,.5,.1,{w:'sine',bus:sfx,s:.2}));hit(t,1.1,.24,6000,'highpass',sfx)},
 bad(d=.22){[[196,0],[185,d],[174,d*2],[139,d*3]].forEach(([f,t],i)=>{tone(f,now()+t,i===3?.9:.2,.24,{w:'sawtooth',bus:sfx,to:i===3?60:f})});hit(now()+d*3,.8,.35,200,'lowpass',sfx)},
 fly(){tone(260,now(),.7,.16,{w:'triangle',bus:sfx,to:1500});hit(now(),.7,.12,2400,'bandpass',sfx)},festa(){for(let i=0;i<4;i++){tone(150,now()+i*.19,.16,.5,{w:'sine',bus:sfx,to:60});tone(2350,now()+i*.19+.1,.09,.08,{w:'triangle',bus:sfx})}seq([0,0,0,0,'d5','e5','g5','a5','g5'],.11,.17)}};
/* 確かめ用：楽器の全部の音を1つずつ鳴らして、出だしのずれ(ミリ秒)を返す */
async function probe(){const R={},K=[ac,mus,send,ready];let o=new OfflineAudioContext(1,4410,44100);ac=o;await loadAll(o);for(const k in SM){const Q=k==='drum'?Object.keys(SM[k]):SM[k].map(q=>q[0]);o=new OfflineAudioContext(1,44100*(Q.length+1),44100);ac=o;mus=o.destination;send=null;Q.forEach((q,i)=>k==='drum'?drm(q,.2+i,1,0,0):smp(k,440*2**((q-69)/12),.2+i,.5,1,0,0));const b=(await o.startRendering()).getChannelData(0);Q.forEach((q,i)=>{const E=[];for(let a=i*44100;a<(i+.9)*44100;a+=22){let m=0;for(let j=a;j<a+88;j++)m=Math.max(m,Math.abs(b[j]||0));E.push(m)}const pk=Math.max(...E.slice(300,1000)),n=E.findIndex(v=>v>pk*.3);R[k+q]=n*22/44.1-200})}[ac,mus,send,ready]=K;return R}
return{probe,render,sleep(z){if(!ac)return;const q=z?ac.suspend():ac.resume();q&&q.catch&&q.catch(()=>{})},init(){init();/* iPhone は電話などで interrupted にもなる */if(ac&&ac.state!=='running'){const q=ac.resume();q&&q.catch&&q.catch(()=>{})}},play(n){if(cur===n)return;cur=held=n;pos=0;if(ac){newBus();next=ac.currentTime+.08;if(ac.state==='running')step()}if(!timer)timer=setInterval(()=>{if(!on||!ac||document.hidden)return;/* 電話や通知で止められたら、自分で起こす */if(ac.state!=='running'){if(++nap%20===0){const q=ac.resume();q&&q.catch&&q.catch(()=>{})}return}/* 小さくしたまま戻らないときの保険 */if(duckT&&performance.now()>duckT){duckT=0;if(bed.gain.value<.42){bed.gain.cancelScheduledValues(ac.currentTime);bed.gain.setTargetAtTime(.5,ac.currentTime,.15)}}/* 止めたまま忘れられた曲は、続きから鳴らす */if(!cur&&held&&performance.now()-stopT>4500){cur=held;pos=0;next=0}step()},60)},
 fx(n,...v){if(on&&ac&&F[n])F[n](...v)},duck(v=.15,t=1.6){if(!ac)return;const g=bed.gain,n=ac.currentTime;duckT=performance.now()+t*1000+1800;g.cancelScheduledValues(n);g.setTargetAtTime(v,n,.03);g.setTargetAtTime(.5,n+t,.25)},
 rate(v){rate=v},stop(){cur=null;stopT=performance.now();if(ac&&mus)newBus()},/* 曲を、指定した小節まで進める */seek(b){pos=Math.round(b*8);if(ac){newBus();next=ac.currentTime+.05}},toggle(){on=!on;if(ac)master.out.gain.value=on?vol:0;return on},get on(){return on},get cur(){return cur},songs:S}})();
