import React from "react";
import {useCurrentFrame} from "remotion";
import {Palm} from "../../AmmarPart6_2D/scenes/Hejaz";

type View = "trail" | "camp" | "ridge" | "bank" | "ford" | "grove" | "east" | "west" | "night";
const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
const noise=(i:number)=>Math.abs(Math.sin(37.37*i+0.48)*8746.6)%1;

function Tuft({x,y,size,seed,f}:{x:number;y:number;size:number;seed:number;f:number}){
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse rx="84" ry="12" cx="19" cy="4" fill="#4a2918" opacity=".32"/>
    {seq(31).map(i=>{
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

function CampTent({x,y,s}:{x:number;y:number;s:number}){
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill="#56382d" opacity=".44" d="M-145 2L145 -5L250 18L-24 12Z"/>
    <path d="M-186 6L-79 -110M172 3L59 -112" stroke="#56402f" strokeWidth="3"/>
    <path fill="#5e403a" d="M-151 4L-80 -110L60 -112L144 0Z"/>
    <path fill="#2b2427" d="M-116 4L-79 -106L-26 3Z"/>
    <path fill="#b67b52" d="M-85 -116Q10 -90 63 -119L156 -14Q69 -24 -12 -13Z"/>
    {seq(5).map(i=><path key={i} fill="#654136" d={`M${-76+i*29} ${-111+Math.sin(i*.83)*12}l${72+i*4} 92h14l${-74-i*4} -92Z`}/>)}
    <path d="M-81 4V-128M62 -127V-98" stroke="#402b24" strokeWidth="5"/>
  </g>;
}

export const ShiffinLandscape:React.FC<{view:View;angle?:number}> = ({view,angle=0})=>{
  const f=useCurrentFrame();
  const night=view==="night", war=view==="east"||view==="west", ridge=view==="ridge";
  const water=["ford","bank","grove","night"].includes(view);
  const h={trail:860,camp:950,ridge:806,bank:822,ford:860,grove:930,east:850,west:780,night:1280}[view];
  const seed=Object.keys({trail:1,camp:1,ridge:1,bank:1,ford:1,grove:1,east:1,west:1,night:1}).indexOf(view)*49;
  const pan=(view==="trail"||view==="camp"? (view==="trail"?f:f-105)*.58:angle*.65);
  const sky=night?["#091726","#193452","#957a87"]:ridge?["#376885","#8db6bb","#ffdc9d"]:war?["#343e54","#b58168","#f6c076"]:["#252f50","#b96258","#ffcf81"];
  const sun=view==="grove"||view==="west"?790:310;
  return <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position:"absolute",inset:0}}>
    <defs>
      <linearGradient id={view+"sky"} x2="0" y2="1">{sky.map((c,i)=><stop key={c} offset={i*.5} stopColor={c}/>)}</linearGradient>
      <linearGradient id={view+"land"} x2="0" y2="1"><stop stopColor={night?"#312b40":ridge?"#efcf91":"#e4ab6e"}/><stop offset="1" stopColor={night?"#111f31":"#865036"}/></linearGradient>
      <radialGradient id={view+"glow"}><stop stopColor="#ffd594" stopOpacity=".8"/><stop offset="1" stopColor="#ffac69" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="1080" height={h+20} fill={`url(#${view}sky)`}/>
    {!night&&<><circle cx={sun} cy={h-224} r="360" fill={`url(#${view}glow)`}/><circle cx={sun} cy={h-224} r={war?49:67} fill="#fff0b9" opacity=".84"/></>}
    {seq(3).map(j=>{
      const pts=seq(32).map(i=>[i*48-190,h-105+j*51-(ridge?249:127)*noise(i+seed+23*j)*(.3+Math.abs(i-15)*.052)]);
      return <g key={j} transform={`translate(${pan*(.14+j*.18)} 0)`}>
        <polygon points={pts.join(" ")+" 1350,"+(h+30)+" -200,"+(h+30)} fill={(night?["#594e68","#37364f","#23283e"]:ridge?["#ae8370","#936556","#73493e"]:["#bf7662","#92535a","#603b43"])[j]}/>
        {pts.slice(1).map(([x,y],i)=><path key={i} d={`M${pts[i].join(" ")}L${x} ${y}L${x-52} ${h+18}Z`} fill="#ffdba0" opacity={night?.045:pts[i][1]>y?.23:.055}/>)}
      </g>;
    })}
    <rect y={h} width="1080" height={1920-h} fill={`url(#${view}land)`}/>
    {water&&<g>
      <path d={`M0 ${h}H1080v${view==="grove"?86:164} Q720 ${h+105} 420 ${h+154} T0 ${h+127}Z`} fill={night?"#213c55":"#527a81"}/>
      {seq(55).map(i=><ellipse key={i} cx={noise(i)*1080+11*Math.sin(i+f*.046)} cy={h+noise(i+90)*112} rx={8+noise(i+48)*68} ry={1.5} opacity={.14+noise(i+72)*.39} fill="#ffdda2"/>)}
    </g>}
    {ridge&&<g transform={`translate(${pan} 0)`}>
      <path fill="#a05737" d="M-30 1050V584L144 497L209 515L255 713L360 745L435 919L630 1010Z"/>
      <path fill="#e1a663" d="M-30 584L144 497L209 515L134 547L63 849L-30 899Z"/>
      <path fill="#633e32" d="M209 515L255 713L360 745L224 872L142 923Z"/>
      <path fill="#cf8751" d="M224 872L360 745L435 919L310 899Z"/>
      <path fill="#955439" d="M828 918L934 648L997 610L1220 612V1020Z"/>
    </g>}
    <g transform={`translate(${pan} 0)`}>
      {view==="camp"&&<>{seq(5).map(i=><CampTent key={i} x={i*252-60} y={h+24} s={.72} />)}<CampTent x={82} y={1070} s={1.41}/><CampTent x={989} y={1042} s={1.17}/></>}
      {view==="trail"&&<><Palm x={72} y={1018} s={1.72}/><Palm x={202} y={983} s={.97}/><CampTent x={874} y={940} s={1.2}/><CampTent x={1082} y={977} s={1.54}/><path d="M720 940Q210 1040 15 1560L865 1530Q305 1120 720 940" fill="#ffda92" opacity=".25"/></>}
      {view==="bank"&&<><CampTent x={872} y={1090} s={1.57}/><Palm x={120} y={1050} s={1.33}/></>}
      {view==="grove"&&[164,280,878,980].map((x,i)=><Palm key={x} x={x} y={1090+i*17} s={[1.1,1.72,1.27,1.96][i]}/>)}
      {view==="ford"&&<><Palm x={852} y={1082} s={1.44}/><Palm x={270} y={1069} s={.81}/></>}
      {war&&seq(27).map(i=>{
        const x=i*51-125,y=h+noise(i)*68;
        return <g key={i} transform={`translate(${x} ${y}) scale(${.5+noise(i+seed)*.44})`} opacity=".68">
          <path d="M-13 0L-15 -60Q0 -84 16 -60L20 0Z" fill="#4f3534"/><circle cy="-81" r="13" fill="#4a3532"/>
          <path d="M16 0L22 -184" stroke="#392a26" strokeWidth="4"/>
          {i%5===1&&<path d={`M21 -181q54 ${Math.sin(f*.12+i)*15} 108 -4l-17 28 13 20Q67 -152 20 -133Z`} fill={view==="east"?"#1b514c":"#962d28"}/>}
        </g>;
      })}
    </g>
    {seq(114).map(i=><ellipse key={i} cx={noise(i+seed)*1080} cy={h+185+noise(i+412)*(1680-h)} rx={1+noise(i+5)*10} ry={1+noise(i)*3} fill={i%3?"#603727":"#ffdda1"} opacity={night?0:.21}/>)}
    {!night&&<g transform={`translate(${pan*1.4} 0)`}>
      {(ridge?[[115,1288,1.04],[239,1302,.58],[966,1320,1.22],[884,1314,.57]]:war?[[179,1307,.76],[936,1292,.88]]:[[88,1215,.77],[193,1240,.43],[941,1218,.82]]).map(([x,y,s],i)=><Tuft key={x} x={x} y={y} size={s} seed={seed+i} f={f}/>)}
    </g>}
  </svg>;
};
