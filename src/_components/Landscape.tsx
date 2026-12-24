import React from 'react';

// オリジナルのベクターイラスト。回復率で各レイヤーを変化させる。
type Props = { stage: number; percent: number };
const Tree = ({x,y,s=1,green=true}:{x:number;y:number;s?:number;green?:boolean}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <ellipse cx="0" cy="2" rx="25" ry="7" fill="#254c40" opacity=".16"/>
  <path d="M-4 1 L-2 -49 L5 -60 L5 1Z" fill="#795d49"/>
  <path d="M1 -23 L-14 -46 M3 -35 L17 -54" stroke="#795d49" strokeWidth="3" fill="none" strokeLinecap="round"/>
  {green && <><path d="M-29 -37 Q-43 -59 -25 -75 Q-23 -95 -5 -92 Q12 -104 27 -83 Q48 -77 34 -51 Q39 -33 16 -31 Q-8 -19 -29 -37Z" fill="#478c66"/><path d="M-27 -42 Q-39 -61 -18 -75 Q-13 -89 0 -82 Q14 -94 24 -74 Q32 -59 18 -45 Q-3 -29 -27 -42Z" fill="#79b77b"/><path d="M-22 -62 Q-14 -72 -7 -68 M10 -76 Q18 -70 22 -61" stroke="#a9cf87" strokeWidth="3" fill="none" strokeLinecap="round"/></>}
</g>;
const Pine = ({x,y,s=1,tone='#39775b'}:{x:number;y:number;s?:number;tone?:string}) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy="1" rx="29" ry="6" fill="#244d41" opacity=".2"/><path d="M-4 2V-92H4V2" fill="#795c43"/><path d="M0 -125 Q-8 -101 -23 -78 L-11 -80 Q-27 -50 -37 -42 L-18 -44 Q-34 -22 -45 -18 Q0 -1 45 -18 L20 -44 37 -42 11 -80 23 -78Z" fill={tone}/><path d="M0 -125 L-1 -16 Q-22 -12 -45 -18 L-18 -44 -37 -42 -11 -80 -23 -78Z" fill="#d7e6a2" opacity=".18"/></g>;
const Bird=({x,y,s=1}:{x:number;y:number;s?:number})=><path transform={`translate(${x} ${y}) scale(${s})`} d="M-11 2 Q-5 -5 0 0 Q5 -5 11 2" fill="none" stroke="#315b65" strokeWidth="1.8" strokeLinecap="round"/>;
const Cloud=({x,y,s=1}:{x:number;y:number;s?:number})=><path transform={`translate(${x} ${y}) scale(${s})`} d="M-50 12 Q-56 -4 -36 -10 Q-37 -28 -16 -30 Q3 -43 20 -23 Q42 -26 46 -9 Q62 -8 60 9 Q55 16 -50 12Z" fill="#fffdf2" opacity=".87"/>;
const Trash=({x,y,i}:{x:number;y:number;i:number})=><g transform={`translate(${x} ${y}) rotate(${i*39%100-50})`}><ellipse cy="5" rx="9" ry="3" fill="#343f3b" opacity=".18"/>{i%3===0?<><rect x="-5" y="-12" width="10" height="18" rx="3" fill="#829da4" stroke="#587078"/><path d="M-3 -13V-16H3V-13M-4 -6H4" stroke="#e8e3ce" strokeWidth="2"/></>:i%3===1?<path d="M-9 -5L4 -9 10 4 -5 8Z" fill="#b87860" stroke="#8a6152"/>:<path d="M-8 -7L-1 -4 8 -9 6 7 -7 6Z" fill="#e2c99b" stroke="#9c8d70"/>}</g>;
const Fish=({x,y,s=1,c='#eea35e'}:{x:number;y:number;s?:number;c?:string})=><g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-18 0Q0 -20 20 0Q0 20 -18 0 L-32 -11 -30 11Z" fill={c}/><path d="M-5 -10Q2 0 -5 10" fill="none" stroke="#fff6d9" strokeWidth="3" opacity=".65"/><circle cx="12" cy="-2" r="2" fill="#214b54"/></g>;
const House=({x,y,w,h,c,roof}:{x:number;y:number;w:number;h:number;c:string;roof:string})=><g transform={`translate(${x} ${y})`}><path d={`M0 0H${w}V${-h}H0Z`} fill={c}/><path d={`M${w} 0l17 -10v${-h}l-17 10Z`} fill="#385d60" opacity=".25"/><path d={`M-8 ${-h}L${w/2} ${-h-30} ${w+8} ${-h}Z`} fill={roof}/><path d={`M${w/2} ${-h-30}l17 -10 ${w/2+8} 30 -17 10Z`} fill={roof} opacity=".85"/><rect x={w*.42} y={-h*.43} width={w*.2} height={h*.43} rx="2" fill="#7d6655"/>{[.14,.68].map(k=><g key={k}><rect x={w*k} y={-h*.72} width={w*.18} height={h*.28} rx="2" fill="#e8f2df"/><path d={`M${w*(k+.09)} ${-h*.72}v${h*.28}M${w*k} ${-h*.58}h${w*.18}`} stroke="#779c9a" strokeWidth="1.4"/></g>)}</g>;
const buildings=[{x:58,y:225,w:55,h:72,c:'#e5bb91',roof:'#9b6659'},{x:130,y:230,w:67,h:110,c:'#b1c4bd',roof:'#657c76'},{x:217,y:221,w:65,h:84,c:'#f1d5a5',roof:'#ae7761'},{x:305,y:224,w:58,h:118,c:'#c1ceca',roof:'#67878a'},{x:560,y:225,w:61,h:97,c:'#ecd0a5',roof:'#ad715e'},{x:642,y:222,w:75,h:123,c:'#aec6c7',roof:'#5d8285'},{x:735,y:231,w:59,h:80,c:'#e6c8aa',roof:'#a27366'},{x:815,y:239,w:50,h:101,c:'#b8cbca',roof:'#688481'}];
const flowers=Array.from({length:42},(_,i)=>({x:20+(i*83)%860,y:275+(i*29)%75}));
const Landscape = ({stage,percent}:Props) => {
  const p=percent/100;
  const reveal=(i:number,n:number)=> Math.max(0,Math.min(1,p*n-i));
  return <svg className="landscape" viewBox="0 0 900 370" role="img" aria-label={`${['町','川','森','山','海'][stage]}の回復イラスト ${percent}%`}>
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#8fc9d5"/><stop offset="1" stopColor="#f3e9c9"/></linearGradient>
      <linearGradient id="sea" x2="0" y2="1"><stop stopColor="#63c9c6"/><stop offset="1" stopColor="#176e8b"/></linearGradient>
      <linearGradient id="earth" x2="0" y2="1"><stop stopColor="#c3d69a"/><stop offset="1" stopColor="#7bad78"/></linearGradient>
      <linearGradient id="haze" x2="0" y2="1"><stop stopColor="#b1b2a2"/><stop offset="1" stopColor="#c7bca5"/></linearGradient>
      <pattern id="paper" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".7" fill="#fff" opacity=".19"/><circle cx="12" cy="10" r=".6" fill="#203a39" opacity=".13"/></pattern>
    </defs>
    <rect width="900" height="370" fill="url(#sky)"/>
    <circle cx="750" cy="74" r="37" fill="#fff1b9" opacity={.5+.5*p}/><Cloud x={130} y={69} s={.85}/><Cloud x={410} y={50} s={.65}/><Cloud x={825} y={100} s={.6}/>
    <path d="M0 173Q80 117 154 149L265 72 370 158 480 99 595 165 720 98 900 170V251H0Z" fill="#8eb3ad"/>
    <path d="M0 188Q115 126 238 182T470 175T705 168T900 178V263H0Z" fill="#77a293"/>
    {(stage===1||stage===3)&&<>
      {stage===3&&<><path d="M80 252L405 18 563 141 656 84 900 256Z" fill="#577880"/><path d="M405 18L563 141 656 84 552 247Z" fill="#425f6e"/><path d="M283 106L405 18 510 100 416 73 389 102 358 77Z" fill="#fff9e6"/></>}
      <path d="M0 195Q190 160 450 215T900 182V370H0Z" fill="url(#earth)"/>
      {stage===1?<><path d="M415 202C900 214 224 245 748 370H140C66 258 795 224 415 202" fill="url(#sea)"/><path d="M415 202C900 214 224 245 748 370H140C66 258 795 224 415 202" fill="#998965" opacity={1-p}/><g opacity={p}><Fish x={360} y={310}/><Fish x={465} y={338} s={.7}/></g></>:<path d="M0 267Q210 171 440 249T900 209V370H0Z" fill="#78975d"/>}
      {Array.from({length:16},(_,i)=><g key={i} opacity={reveal(i,16)}><Pine x={i%2?876-i*13:18+i*13} y={215+i*8} s={.45+i*.048}/></g>)}
      {stage===3&&flowers.map((f,i)=><circle key={i} cx={f.x} cy={f.y} r="5" fill={i%2?'#ffed96':'#eed2dd'} opacity={p}/>)}
    </>}
    {stage===0 && <>
      <path d="M0 226Q190 202 450 225T900 215V370H0Z" fill="url(#earth)"/>
      <path d="M0 240H900V293H0Z" fill="#d6cbb4"/><path d="M0 248H900V279H0Z" fill="#7d9694"/><path d="M0 264H900" stroke="#f6efc9" strokeWidth="2" strokeDasharray="22 15"/>
      {buildings.map(b=><House key={b.x} {...b}/>)}
      <path d="M379 224V160H531V224Z" fill="#e7d6b7"/><path d="M367 160L455 111 543 160Z" fill="#9b6b5b"/><rect x="434" y="173" width="42" height="51" rx="17" fill="#8b9d8d"/><circle cx="455" cy="147" r="10" fill="#fff5d7"/><path d="M455 140V147L460 150" fill="none" stroke="#627d79" strokeWidth="2"/>
      <path d="M0 315Q170 283 315 310T617 304 900 308V370H0Z" fill="#a0be83"/>
      <path d="M332 370Q405 322 417 294H495Q509 323 574 370Z" fill="#e7d7b7"/><path d="M360 370Q417 327 432 294M545 370Q495 327 481 294" stroke="#f6edd1" strokeWidth="2" fill="none"/>
      {[45,168,282,597,720,855].map((x,i)=><g key={x} opacity={.3+.7*reveal(i,6)}><Tree x={x} y={300+(i%2)*13} s={.78+i%2*.16} green={reveal(i,6)>.35}/></g>)}
      <g opacity={p} className="recover-layer">{flowers.filter(f=>f.x<315||f.x>585).map((f,i)=><g key={i}><path d={`M${f.x} ${f.y+6}v-7`} stroke="#567f53" strokeWidth="1.5"/><circle cx={f.x} cy={f.y-2} r={2+i%3} fill={['#f9eab2','#eaa49b','#f4c66e'][i%3]}/></g>)}<path d="M93 252h40l10 10v10H84v-10Z" fill="#f7db95"/><circle cx="98" cy="273" r="5" fill="#435d5b"/><circle cx="132" cy="273" r="5" fill="#435d5b"/><path d="M682 244v-20h24v20M682 231h24" stroke="#385d60" strokeWidth="2" fill="#7ba4ae"/></g>
      <g opacity={1-p} className="recover-layer"><rect width="900" height="245" fill="url(#haze)" opacity=".48"/><path d="M85 113Q140 85 211 112T345 115M565 100Q650 78 731 116" stroke="#9a9d91" strokeWidth="22" strokeLinecap="round" opacity=".45" fill="none"/></g>
    </>}
    {stage===2 && <>
      <path d="M0 185Q190 145 365 200T900 178V370H0Z" fill="#9cae7a"/><path d="M0 254Q180 218 365 246T900 228V370H0Z" fill="url(#earth)"/>
      {Array.from({length:25},(_,i)=><Pine key={i} x={i*39-10} y={220+(i%3)*8} s={.48+(i%5)*.07} tone={['#6c9b78','#578a70','#80a985'][i%3]}/>)}
      <path d="M385 370Q530 303 430 263Q409 249 470 228Q525 249 512 266Q563 310 610 370Z" fill="#e9d6ac"/>
      {[40,135,235,325,590,675,765,860].map((x,i)=><g key={x}><g opacity={1-reveal(i,8)}><ellipse cx={x} cy={307+i%2*19} rx="23" ry="8" fill="#a08362"/><path d={`M${x-9} ${303+i%2*19}v-23h18v23Z`} fill="#967354"/><ellipse cx={x} cy={280+i%2*19} rx="9" ry="4" fill="#d1b38a"/></g><g opacity={reveal(i,8)} className="recover-layer"><Pine x={x} y={312+i%2*19} s={1.05+(i%3)*.2} tone={['#286b51','#438665','#57945e'][i%3]}/></g></g>)}
      <g opacity={p} className="recover-layer">{flowers.filter(f=>f.x<380||f.x>610).map((f,i)=><g key={i}><path d={`M${f.x} ${f.y+8}v-9`} stroke="#42845e" strokeWidth="2"/><circle cx={f.x} cy={f.y} r="3" fill={['#fff0b7','#c3a4cf','#f1b28c'][i%3]}/></g>)}<g transform="translate(690 322)"><ellipse rx="24" ry="7" fill="#355e48" opacity=".15"/><ellipse cy="-19" rx="23" ry="13" fill="#bc8459"/><path d="M11 -22L20 -44 31 -42 34 -31 24 -27 21 -12M-15 -12v18M14 -12V6" stroke="#9e6d4e" strokeWidth="5" fill="#bc8459" strokeLinecap="round"/><path d="M22 -44l-7 -9m11 9 9 -9" stroke="#9e6d4e" strokeWidth="2"/><circle cx="29" cy="-37" r="1.8" fill="#2b4841"/></g></g>
    </>}
    {stage===4 && <>
      <path d="M0 153Q150 145 300 154T600 150 900 151V370H0Z" fill="url(#sea)"/>
      <path d="M0 162Q120 149 250 163T500 159 750 165 900 157" fill="none" stroke="#e8f6dc" strokeWidth="4" opacity=".75"/>
      <path d="M0 193Q140 169 300 190T630 186 900 181M0 218Q170 191 355 217T700 213 900 201" stroke="#c9f0e4" strokeWidth="2" fill="none" opacity=".48"/>
      <path d="M0 336Q145 310 310 348T640 340 900 328V370H0Z" fill="#d3c69b"/>
      <g opacity={p} className="recover-layer"><path d="M80 162L232 342H340L162 162M400 162L500 330H582L477 162M695 162L756 336H831L745 162" fill="#f8f6cc" opacity=".15"/>{[50,126,225,305,585,660,780,856].map((x,i)=><g key={x} transform={`translate(${x} ${344+i%2*10})`} opacity={reveal(i,8)}><path d="M0 0Q-5 -20 1 -42M0 -15Q-20 -22 -18 -45M1 -25Q20 -27 22 -52M-11 -28L-29 -32M11 -33L31 -39" stroke={['#ed9b8b','#e0b36d','#a79bc6','#6db29f'][i%4]} strokeWidth="9" fill="none" strokeLinecap="round"/><ellipse cx="0" cy="2" rx="24" ry="4" fill="#b5b58f"/></g>)}{Array.from({length:13},(_,i)=><g key={i} opacity={reveal(i,13)}><Fish x={68+(i*151)%790} y={209+(i*31)%100} s={.45+(i%4)*.14} c={['#f1bc6c','#e79c8f','#c0ded5','#85bcc5'][i%4]}/></g>)}<g transform="translate(465 278) rotate(-12)"><ellipse rx="37" ry="23" fill="#79a989"/><ellipse rx="29" ry="18" fill="#507d6c"/><path d="M-18 -13L0 -6 18 -13M-18 13L0 6 18 13M0 -6V6" stroke="#a1c39b" strokeWidth="2" fill="none"/><path d="M-18 -16Q-40 -45 -48 -29L-32 -9M-18 16Q-40 45 -48 29L-32 9M20 -15Q41 -39 44 -22L31 -5M20 15Q41 39 44 22L31 5" fill="#83b298"/><ellipse cx="40" cy="0" rx="14" ry="10" fill="#8ab69b"/><circle cx="45" cy="-3" r="2" fill="#254f51"/></g></g>
      <rect y="153" width="900" height="217" fill="#8f9275" opacity={.42*(1-p)} className="recover-layer"/>
    </>}
    {Array.from({length:18},(_,i)=><g key={i} opacity={1-reveal(i,18)} className="recover-layer"><Trash i={i} x={30+(i*127)%840} y={(stage===4?205:292)+(i*17)%(stage===4?145:70)}/></g>)}
    <g opacity={p}><Bird x={195} y={86}/><Bird x={232} y={72} s={.7}/><Bird x={570} y={77} s={.8}/></g>
    <rect width="900" height="370" fill="url(#paper)" pointerEvents="none"/>
  </svg>;
};
export default Landscape;
