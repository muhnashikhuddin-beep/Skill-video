import React from "react";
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

type Place='upper'|'lower'|'city'|'badar'|'camp'|'night';
export function Hejaz({place}:{place:Place}){
  const frame=useCurrentFrame();
  const camp=place==='camp', dark=camp||place==='night', war=place==='badar';
  const top=place==='lower'?940:0;
  const horizon={upper:803,lower:1365,city:910,badar:838,camp:981,night:1375}[place];
  const height=place==='upper'?940:1920;
  const colors=dark?['#142d37','#284953','#b88473','#ffcf93']:['#cce3e7','#9bcbd3','#f1e7ce','#ffe4b3'];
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
    {series(8).map(i=><g key={i} transform={`translate(${-220+i*185+frame*.15} ${top+(horizon-top)*(.42+.32*noise(i))}) scale(${.45+noise(i+1)*.8})`} opacity={dark?.29:.66}>
      <path d="M-100 9Q-60 -4 -42 0Q-19 -29 11 -21Q45 -72 87 -29Q122 -35 136 -9Q168 -13 214 8Z" fill={dark?'#e3a08c':'#fffbef'}/>
      <path d="M-111 11Q31 -5 69 0L230 10L9 17Z" fill={dark?'#896974':'#d3e6df'}/>
    </g>)}
    {series(3).map(j=>{
      const base=horizon-56+j*29;
      const points=series(35).map(i=>[i*36-48,base-(war?180:146)*(.2+Math.pow(Math.abs(i-16)/17,2))*(.39+noise(i+j*43)*.66)-29*Math.sin(i*.47+j*4)]);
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
    {(camp||war)&&series(10).map(i=><Tent key={i} x={i<5?i*69-10:780+(i-5)*70} y={horizon+3+noise(i)*16} s={war?.36:.54}/>)}
    {camp&&<><Tent x={74} y={1080} s={1.46}/><Tent x={856} y={1030} s={1.18}/><Tent x={1058} y={1100} s={1.87}/></>}
    {place==='city'&&<>{[34,219,778,997].map((x,i)=><Palm key={x} x={x} y={914} s={.65+noise(i)*.5}/>)}</>}
    {(place==='upper'||place==='lower')&&<g opacity=".74">{[25,709,1020].map((x,i)=><Palm key={x} x={x} y={horizon} s={.43+.15*i}/>)}</g>}
    {war&&<g>{[0,1].map(i=><g key={i} transform={`translate(${1080*i} 1210) scale(${i?-1:1} 1)`}>
      <path fill="#996548" d="M0 -68L85 -41L138 14L247 55L0 102Z"/>
      <path fill="#be8358" d="M0 -68L85 -41L138 14L42 -8Z"/>
      <path fill="#784937" d="M0 -3L42 -8L138 14L247 55L0 23Z"/>
      <path stroke="#695542" strokeWidth="6" fill="none" d="M120 10q-12 -64 -47 -70M120 10q8 -54 32 -76M120 10q23 -45 57 -44"/>
    </g>)}</g>}
  </svg>;
}
