import {useCurrentFrame} from "remotion";

const series=(n:number)=>Array.from({length:n},(_,i)=>i);
const noise=(i:number)=>Math.abs(Math.sin(81.31*i+2.89)*7251.327)%1;

export const Palm=({x,y,s}:{x:number;y:number;s:number})=>{
  const f=useCurrentFrame();
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill="#896349" d="M-13 0 Q6 -140 12 -232 L25 -232 Q21 -111 12 0Z"/>
    <path stroke="#604732" strokeWidth="5" opacity=".55" d="M-9 -5L16 -218" strokeDasharray="6 8"/>
    {series(9).map(i=><g key={i} transform={`translate(18 -224) scale(${i%2?-1:1} 1) rotate(${-77+Math.floor(i/2)*26+3*Math.sin(f*.043+i)})`} fill={['#496651','#6e8056','#375a49'][i%3]}>
      <path d="M0 0 Q64 -62 127 9 Q60 -36 0 0"/>
      {series(13).map(j=><path key={j} transform={`translate(${j*9} ${-.013*j*9*(116-j*9)}) rotate(${j*5-25})`} d="M0 0Q14 5 17 35L-4 0Z"/>)}
    </g>)}
  </g>
};

function Tent({x,y,s}:{x:number;y:number;s:number}){
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-100 0L90 -8L143 4L-19 9Z" fill="#5e4337" opacity=".3"/>
    <path stroke="#493631" strokeWidth="2.5" d="M-112 4L-53 -66M112 2L44 -69M-54 -73V0M45 -74V0"/>
    <path fill="#513c37" d="M-88 0L-54 -64L44 -69L89 0Z"/>
    <path fill="#86604c" d="M-90 0L-54 -64Q-37 -32 -4 0Z"/>
    <path fill="#362d2d" d="M-68 0L-53 -54L-31 0Z"/>
    <path fill="#b78761" d="M-54 -64Q-13 -59 44 -69Q58 -39 89 -24L-9 -18Z"/>
    {series(5).map(i=><path key={i} d={`M${-51+i*20} -64l42 44`} stroke="#654a3b" strokeWidth="6"/>)}
  </g>
}

function Tuft({x,y,size,seed,f}:{x:number;y:number;size:number;seed:number;f:number}){
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse rx="84" ry="12" cx="19" cy="4" fill="#4a2918" opacity=".32"/>
    {series(31).map(i=>{
      const t=seed*39+i;
      const root=(noise(t)-0.5)*82;
      const dx=root*1.45+noise(t+5)*63-25+Math.sin(f*.071+i*.15)*7;
      const h=(41+noise(t+8)*110)*(1-Math.abs(root)*.008);
      const w=4+noise(t+13)*8;
      return <g key={i} transform={`translate(${root} ${noise(t+15)*8})`}>
        <path d={`M${-w} 0 Q${dx*.28-w} ${-h*.92} ${dx} ${-h} Q${dx*.37+w} ${-h*.68} ${w} 0Z`} fill={["#514728","#847538","#a99246","#65612f","#c0a458"][i%5]}/>
        <path d={`M0 0 Q${dx*.31-w*.45} ${-h*.82} ${dx} ${-h} Q${dx*.34} ${-h*.78} 3 0Z`} fill="#f7d689" opacity=".60"/>
        {i%7===0&&<ellipse cx={dx} cy={-h} rx="4" ry="13" fill="#deb465" transform={`rotate(${dx*.46} ${dx} ${-h})`}/>}
      </g>;
    })}
  </g>;
}

type Place='upper'|'lower'|'city'|'badar'|'camp'|'night';
export function Hejaz({place}:{place:Place}){
  const frame=useCurrentFrame();
  const camp=place==='camp', dark=camp||place==='night', war=place==='badar';
  const top=place==='lower'?940:0;
  const horizon={upper:803,lower:1365,city:910,badar:838,camp:981,night:1375}[place];
  const height=place==='upper'?940:1920;
  const drift=camp?45*Math.cos(Math.min(frame,275)*Math.PI/275):0;
  const skyShift=place==='upper'?8:place==='lower'?26:war?39:camp?53:place==='city'?75:96;
  const colors=place==='night'?['#091927','#132940','#334766','#aa7861']:camp?['#1c2c40','#864c55','#db8353','#ffd681']:war?['#d8e8df','#a1c5c4','#f4d2a8','#f9bd78']:['#cce3e7','#9bcbd3','#f1e7ce','#ffe4b3'];
  return <svg width="1080" height={height-top} viewBox={`0 ${top} 1080 ${height-top}`} style={{position:'absolute',top,left:0,overflow:'hidden'}}>
    <defs>
      <linearGradient id={place+'air'} x2="0" y2="1">
        {colors.map((v,i)=><stop key={v} offset={[0,.41,.85,1][i]} stopColor={v}/>)}
      </linearGradient>
      <linearGradient id={place+'soil'} x2="0" y2="1">
        <stop stopColor={dark?'#cc956c':'#f2cf98'}/><stop offset="1" stopColor={dark?'#815640':'#c58c5a'}/>
      </linearGradient>
    </defs>
    <rect y={top} width="1080" height={horizon-top} fill={`url(#${place}air)`}/>
    {!dark&&<rect width="1080" height="414" fill="#fff8e8" opacity=".48" style={{maskImage:'linear-gradient(black 50%,transparent)'}}/>}
    {camp&&<><circle cx="850" cy="711" r="132" fill="#ffd382" opacity=".21"/><circle cx="850" cy="711" r="83" fill="#ffdf9c"/></>}
    {place==='night'&&series(85).map(i=><circle key={i} cx={noise(i)*1080} cy={noise(i+12)*1150} r={1+noise(i+7)*2} opacity={.38+.20*Math.sin(frame*.066+i)} fill="#fff1c8"/>)}
    {place!=='night'&&series(8).map(i=><g key={i} transform={`translate(${-220+i*185+frame*.15} ${top+(horizon-top)*(.42+.32*noise(i))}) scale(${.45+noise(i+1)*.8})`} opacity={dark?.29:.66}>
      <path d="M-100 9Q-60 -4 -42 0Q-19 -29 11 -21Q45 -72 87 -29Q122 -35 136 -9Q168 -13 214 8Z" fill={dark?'#e3a08c':'#fffbef'}/>
      <path d="M-111 11Q31 -5 69 0L230 10L9 17Z" fill={dark?'#896974':'#d3e6df'}/>
    </g>)}
    {series(3).map(j=>{
      const base=horizon-56+j*29;
      const points=series(35).map(i=>[i*36-48,base-(war?180:146)*(.2+Math.pow(Math.abs(i-16)/17,2))*(.39+noise(i+j*43+skyShift)*.66)-29*Math.sin(i*.47+j*4+skyShift)]);
      return <g key={j} transform={`translate(${-frame*(.012+j*.018)} 0)`}>
        <polygon points={points.join(' ')+' 1176,'+(horizon+44)+' -48,'+(horizon+44)} fill={(dark?['#957077','#705461','#4a424b']:['#d9b29a','#c08e77','#9a6c5c'])[j]}/>
        {points.slice(1).map(([x,y],i)=><path key={i} fill="#ffdbac" opacity={points[i][1]>y?.26:.075} d={`M${points[i].join(' ')} L${x} ${y} L${x-50} ${horizon+21}Z`}/>)}
      </g>
    })}
    <path d={`M0 ${horizon-21} Q255 ${horizon+13} 580 ${horizon-12}T1080 ${horizon-14}V1920H0Z`} fill={`url(#${place}soil)`}/>
    {series(14).map(i=>{
      const x=noise(i)*1360-240,y=horizon+noise(i+30)*(height-horizon);
      return <path key={i} fill={i%2?'#fff0bb':'#824828'} opacity=".14" d={`M${x} ${y}q150 -30 382 0q-145 -4 -382 0`}/>;
    })}
    {series(110).map(i=>{
      const x=noise(i+566)*1080,y=horizon+noise(i+242)*(height-horizon),s=.19+(y-horizon)/630;
      return <g key={i} transform={`translate(${x} ${y}) scale(${s*(.2+noise(i))})`} opacity=".55">
        <path fill="#995f43" d="M-6 0L-2 -5L6 -4L12 0Z"/><path fill="#fdddaa" d="M-7 0L-2 -5L6 -4L-1 -2Z"/>
      </g>;
    })}
    {place==='upper'&&<g transform={`translate(${-frame*.19} 0)`}>
      {series(8).map(i=><g key={i} transform={`translate(${i*168-43} 805)`}>
        <path d="M0 0V-103L41 -133H161V-5Z" fill="#a97852"/>
        <path d="M0 0V-103H119V0Z" fill="#d6aa79"/>
        <path d="M0 -103L41 -133H161L119 -103Z" fill="#ebc694"/>
        <path d="M44 0V-38Q56 -70 73 -38V0Z" fill="#674939"/>
        <path d="M15 -84h14v20H15ZM87 -84h15v20H87Z" fill="#785332"/>
      </g>)}
    </g>}
    {place==='lower'&&<><Tent x={330} y={1379} s={.81}/><Tent x={791} y={1368} s={1.23}/></>}
    {war&&<g transform={`translate(${-frame*.11} 0)`}>
      <path d="M-30 875V565L104 490L220 515L264 696L390 773L445 857Z" fill="#92563f"/>
      <path d="M-30 565L104 490L220 515L113 553L38 765L-30 808Z" fill="#ce8a55"/>
      <path d="M220 515L264 696L390 773L243 821L157 826Z" fill="#764931"/>
      <path d="M744 853L865 731L904 569L1040 506L1200 540V875Z" fill="#944f36"/>
      <path d="M865 731L904 569L1040 506L983 748L853 813Z" fill="#dc9460"/>
    </g>}
    {(camp||war)&&series(10).map(i=><Tent key={i} x={i<5?i*69-10:780+(i-5)*70} y={horizon+3+noise(i)*16} s={war?.36:.54}/>)}
    {camp&&<g transform={`translate(${drift} 0)`}><Palm x={145} y={1040} s={1.47}/><Palm x={248} y={1001} s={.87}/><Tent x={74} y={1080} s={1.46}/><Tent x={856} y={1030} s={1.18}/><Tent x={1058} y={1100} s={1.87}/></g>}
    {place==='city'&&<>{[34,219,778,997].map((x,i)=><Palm key={x} x={x} y={914} s={.65+noise(i)*.5}/>)}</>}
    {(place==='upper'||place==='lower')&&<g opacity=".74">{[25,709,1020].map((x,i)=><Palm key={x} x={x} y={horizon} s={.43+.15*i}/>)}</g>}
    {war&&<g>{[0,1].map(i=><g key={i} transform={`translate(${1080*i} 1210) scale(${i?-1:1} 1)`}>
      <path fill="#996548" d="M0 -68L85 -41L138 14L247 55L0 102Z"/>
      <path fill="#be8358" d="M0 -68L85 -41L138 14L42 -8Z"/>
      <path fill="#784937" d="M0 -3L42 -8L138 14L247 55L0 23Z"/>
    </g>)}</g>}
    {place!=='night'&&<g transform={`translate(${drift*1.38} 0)`}>{(war?[[119,1240,1.05],[208,1264,.56],[961,1242,1.22],[871,1281,.55]]:camp?[[59,1121,.74],[889,1142,.9],[992,1121,.55]]:place==='upper'?[[44,885,.44],[807,881,.35]]:place==='lower'?[[60,1484,.63],[769,1465,.45]]:[[107,1345,.94],[192,1354,.55],[982,1328,.62]]).map(([x,y,s],i)=><Tuft key={i} x={x} y={y} size={s} seed={skyShift+i} f={frame}/>)}</g>}
  </svg>;
}
