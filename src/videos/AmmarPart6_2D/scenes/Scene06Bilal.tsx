import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "../theme";

// Deterministic world-space mesh renderer. Coordinates in metres, Y up.
// A depth buffer keeps limbs, blades and garments correctly occluded on CPU runners.
type V = [number,number,number];
const add=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a:V,k:number):V=>[a[0]*k,a[1]*k,a[2]*k];
const sub=(a:V,b:V)=>add(a,mul(b,-1));
const mix=(a:V,b:V,t:number)=>add(a,mul(sub(b,a),t));
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a:V)=>mul(a,1/Math.max(.00001,Math.hypot(...a)));
const {sin,cos,PI,sqrt,min,max}=Math;
const up:V=[0,1,0], side:V=[0,0,1];
function joint(a:V,b:V,bend:V,len:number){
  const d=sub(b,a),axis=unit(d);
  const pole=unit(sub(bend,mul(axis,dot(axis,bend))));
  return add(mix(a,b,.5),mul(pole,sqrt(max(0,len*len-dot(d,d)*.25))));
}
type Pose = "walk"|"run"|"build"|"listen";
function paint(pixels:Uint8ClampedArray,w:number,h:number,f:number,pose?:Pose){
  const smooth=(a:number,b:number,t=f)=>{
    const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x);
  };
  const run=pose==="run", build=pose==="build", listen=pose==="listen";
  const scale=h/2.16;
  const overhead=f>=58&&f<108, action=f>=108&&f<162;
  const out=smooth(162,227);
  const yaw=f<58?-.32+.23*smooth(0,60):overhead?-.16+.33*smooth(58,108):action?.31-.4*smooth(108,160):-.13-.32*out;
  const pitch=f<58?.135+.08*smooth(0,58):overhead?1.11+.21*smooth(58,108):action?.09+.18*smooth(121,162):.28+.16*out;
  const target:V=[0,overhead?.56:action?1.03-.34*smooth(133,162):.86-.24*smooth(160,207),0];
  const z:V=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  const x:V=[cos(yaw),0,-sin(yaw)],y=cross(z,x);
  const dist=6.6;
  const width=f<58?5.48-1.13*smooth(0,58):overhead?4.8-.82*smooth(58,108):action?4.13-.69*smooth(108,134)+.32*smooth(138,162):3.85+.94*out;
  const focal=w*dist/width;
  function project(point:V):V{
    if(pose)return [scale*(point[0]-.19*point[2]),h*.943-scale*(point[1]-.127*point[2]),.5+.1*point[2]+.019*point[0]+.013*point[1]];
    const d=sub(point,target),inv=1/(dist-dot(d,z));
    return [w*.5+dot(d,x)*focal*inv,h*.493-dot(d,y)*focal*inv,inv];
  }
  const depth=new Float32Array(w*h);
  const rgba=new Uint32Array(pixels.buffer,pixels.byteOffset,w*h);
  function color(rgb:number,k=1){
    return (255<<24)|(min(255,(rgb&255)*k)<<16)|(min(255,((rgb>>8)&255)*k)<<8)|min(255,(rgb>>16)*k);
  }
  const horizon=project([0,0,0])[1]-focal*Math.tan(pitch);
  if(!pose){
  for(let i=0;i<h;i++){
    const a=smooth(0,max(1,horizon),i),b=smooth(horizon,h,i);
    const sky=(154+91*a)<<16|(194+23*a)<<8|(193-14*a);
    rgba.fill(i<horizon?color(sky):color(0xeac492,1.05-.13*b),i*w,(i+1)*w);
  }
  // Layered sandstone ridges in the distance.
  for(let i=0;i<w;i++){
    const q=i/w+yaw*1.35;
    for(let j=0;j<3;j++){
      const top=horizon+w*(.037*j-.043+.054*sin(q*8+j)+.021*cos(q*27+j)+.009*sin(q*63));
      for(let r=max(0,Math.floor(top));r<min(h,horizon+w*(.06+.025*j));r++)
        rgba[r*w+i]=color([0xdeb38e,0xcf9874,0xe2b688][j]);
    }
  }
  }
  function triangle(a:V,b:V,c:V,ink:number){
    const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],det=bx*cy-by*cx;
    if(Math.abs(det)<.001)return;
    const left=max(0,Math.ceil(min(a[0],b[0],c[0]))),right=min(w-1,Math.floor(max(a[0],b[0],c[0])));
    const bottom=min(h-1,Math.floor(max(a[1],b[1],c[1])));
    for(let r=max(0,Math.ceil(min(a[1],b[1],c[1])));r<=bottom;r++){
      const dy=r-a[1];
      for(let i=left;i<=right;i++){
        const dx=i-a[0],u=(dx*cy-dy*cx)/det,v=(dy*bx-dx*by)/det;
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        const d=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v,idx=r*w+i;
        if(d>depth[idx]){depth[idx]=d;rgba[idx]=ink;}
      }
    }
  }
  const light=unit([-.6,1,.45]);
  let cast=false;
  function face(a:V,b:V,c:V,base:number){
    const normal=unit(cross(sub(b,a),sub(c,a)));
    const sun=dot(normal,light);
    const shade=.79+.32*sun+.11*normal[1]+.09*(1-Math.abs(dot(normal,z)));
    triangle(project(a),project(b),project(c),color(base,shade));
    if(cast){
      const ground=(p:V)=>project([p[0]+p[1]*.48,.002,p[2]-p[1]*.32]);
      triangle(ground(a),ground(b),ground(c),color(0xbc916c));
    }
  }
  // Lathed elliptical sections with optional longitudinal fabric pleats.
  function shape(a:V,b:V,rings:number[][],base:number,ratio=1,n=12,fold=0,ref:V=side){
    const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(dot(axis,ref))>.995?up:ref)),v=cross(axis,u);
    let prev:V[]=[];
    for(const [t,r] of rings){
      const mid=mix(a,b,t),pts:V[]=[];
      for(let i=0;i<n;i++){
        const theta=2*PI*i/n,rad=r*(1+(i%2)*fold);
        pts.push(add(mid,add(mul(u,rad*cos(theta)),mul(v,ratio*rad*sin(theta)))));
      }
      if(prev.length)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        face(prev[i],prev[j],pts[j],base);face(prev[i],pts[j],pts[i],base);
      }
      prev=pts;
    }
  }
  const tube=(a:V,b:V,r:number,s:number,c:number,k=1,n=12,fold=0)=>shape(a,b,[[0,0],[0,r],[1,s],[1,0]],c,k,n,fold);
  const oval=(p:V,r:number,ry:number,rz:number,c:number,axis:V=up,n=12)=>shape(add(p,mul(axis,-ry)),add(p,mul(axis,ry)),[[0,0],[.12,r*.65],[.31,r*.93],[.54,r],[.79,r*.83],[.94,r*.5],[1,0]],c,rz/r,n);
  if(!pose)for(let i=1;i<270;i++){
    const px=sin(i*i*71.394)*4.4,pz=cos(i*i*23.762)*3.35-.55;
    const r=.006+.021*(.5+.5*sin(i*12));
    const pos:V=[px,.001,pz];
    if(project(pos)[1]<horizon+.14*w)continue;
    triangle(project(add(pos,[-2*r,0,0])),project(add(pos,[r,0,-r])),project(add(pos,[r,0,r])),color(i%2?0xcda579:0xf4d7aa));
  }
  // Distinct palettes for Bilal, Ammar, Umayyah and surrounding companions.
  const palettes=[
    [0x663c2e,0xb37244,0x933c27,0x462822,0xe9ad61],
    [0xb87950,0xffedcd,0x126363,0xfff4d9,0xd9a650],
    [0x996044,0x65424a,0x422832,0x803e47,0xd5a052],
    [0x996044,0xb69a76,0x426965,0xe0c39b,0xb69c68]
  ];
  function actor(id:number,sign:number,offset=0,extraZ=0){
    const [skin,cloth,scarf,wrap,gold]=palettes[id],center=id===2,extra=id===3;
    const t=f-(id===1?4:0);
    const step=(a:number,b:number)=>smooth(a,b,t);
    const strike=pose?0:step(109,133)-step(139,162);
    const fall=center?smooth(136,177):0, buckle=center?smooth(132,161):0;
    const sway=.012*sin(.12*t+id);
    // Each swing has a world-space heel strike. The supporting foot stays fixed.
    const steps=listen?0:build?4:run?9:10;
    const period=build?16:run?14:21;
    const stride=build?.283:run?.281:.302;
    const startX=listen?1.01:build?.629:run?.69:.62;
    const phase=max(0,min(steps,(f-(run?82:0))/period));
    const bend=build?smooth(64,101)-smooth(118,158):0;
    const release=build?smooth(103,128):0;
    const nod=listen?smooth(145,220):build?smooth(150,211):0;
    const foot=(k:number):V=>{
      if(pose){
        let px=startX-k*.092,lift=0;
        for(let i=k===1?0:1;i<steps;i+=2){
          const p=smooth(0,1,phase-i);
          px+=(startX+(i+1)*stride+(i===steps-1?.075:i===steps-2?stride-.09:stride*.5)-px)*p;
          lift+=(run?.196:.128)*sin(PI*p);
        }
        return [px,.085+lift+(run?.044*sin(PI*phase)**6:0),.115*k];
      }
      if(extra)return [offset+sign*k*.13,.085,extraZ+k*.11];
      if(center)return [k*.13-.25*buckle,.085,k*.128];
      const start=k===1?4:30;
      const gait=step(start,start+23),lunge=step(108,128),recover=step(168,193);
      const travel=k===1?.804*gait+.316*lunge-.16*recover:.469*gait;
      const lift=.103*sin(PI*gait)+(k===1?.102*sin(PI*lunge)+.08*sin(PI*recover):0);
      return [sign*(-2.06-k*.085+travel),.085+lift,k*.14+(id===1?-.08:.04)];
    };
    const front=foot(1),rear=foot(-1);
    const pelvis=mix(front,rear,.5);
    const span=Math.abs(front[0]-rear[0])*.5;
    pelvis[1]=.085+sqrt(max(.3,.866**2-span**2))-.018-.064*strike+sway+.057*(front[1]+rear[1]-.17);
    if(center){
      pelvis[0]=-.095*buckle-.075*fall;
      pelvis[1]=.92-.51*buckle-.235*fall;
    }else if(!extra)pelvis[0]+=sign*.053*strike;
    if(pose){
      const swayY=.009*sin(f*.071)+.008*sin(f*.134);
      pelvis[0]=startX+stride*phase+.047*bend;
      pelvis[1]=.892+swayY+(run?.06:.028)*sin(PI*phase)**2-.14*bend;
      pelvis[2]=.027*sin(PI*phase);
    }
    const lean=pose?(listen?.05-.105*nod:build?.093+.46*bend-.139*nod:run?.167:.075)+.014*sin(.14*f):center?-.18*smooth(130,141)+1.72*fall:extra?.04:.07+.215*strike+.04*sin(t*.09);
    const spine:V=[sign*sin(lean),cos(lean),0],ahead:V=[sign*cos(lean),-sin(lean),0];
    const at=(dy:number,dx=0,dz=0)=>add(pelvis,add(mul(spine,dy),add(mul(ahead,dx),mul(side,dz))));
    for(const k of [-1,1]){
      const ankle=k===1?front:rear,hip=add(pelvis,[0,0,k*.095]);
      if(center) ankle[0]-=.61*fall;
      const knee=joint(hip,ankle,[sign,0,k*.11],.435);
      if(center){knee[1]=max(.095,knee[1]);knee[0]=knee[0]*(1-fall)-.54*fall;knee[1]=knee[1]*(1-fall)+.105*fall;}
      tube(hip,knee,.102,.082,cloth);
      oval(knee,.084,.09,.084,cloth);
      tube(knee,ankle,.076,.046,0x976441);
      tube(knee,mix(knee,ankle,.64),.085,.064,cloth);
      tube(mix(knee,ankle,.59),mix(knee,ankle,.66),.068,.069,scarf);
      const roll=pose?(ankle[1]-.085)*2.1*cos(PI*phase)*k:(ankle[1]-.085)*2.7*cos((t-(k===1?4:30))*PI/23);
      const sole:V=[sign*sin(roll),cos(roll),0];
      const shoe=add(ankle,[sign*.044,-.039,0]);
      oval(shoe,.134,.047,.059,0x48291e,sole);
      oval(add(shoe,[.015*sign,.028,0]),.091,.042,.059,0x845138,sole);
      tube(add(shoe,[0,.022,0]),add(shoe,[0,.071,0]),.065,.052,0x512d20);
      if(ankle[1]<.108)oval([shoe[0],.004,shoe[2]],.178,.003,.089,0xa47856);
      // Robe panels follow the actual knee, leaving shins and sandals visible.
      tube(mix(hip,knee,.99),hip,.137,.141,cloth,1.02,16,.055);
    }
    shape(at(-.23),at(.55),[[0,0],[0,.194],[.28,.166],[.48,.144],[.85,.18],[.96,.14],[1,0]],cloth,1.33,24,.05);
    tube(at(.06),at(.135),.173,.164,0x523125,1.34);
    tube(at(.087),at(.105),.175,.172,gold,1.35);
    tube(at(.42),at(.63),.095,.092,skin);
    // Layered shoulder mantle and wind-driven trailing cloth.
    tube(at(.426),at(.533),.196,.147,scarf,1.37);
    const wave=(run?.07:0)+.045*sin(.17*t+id)+strike*.11;
    let tail=at(.5,-.13,-.065);
    for(let j=1;j<=6;j++){
      const next=at(.5-.113*j,-.192-(.025+wave*.34)*j+.025*sin(.2*t-j),-.065);
      next[1]=max(.03,next[1]);
      tube(tail,next,.039,.042,scarf,3.3,8);tail=next;
    }
    tube(at(.47,.084,.18),at(.135,.137,-.094),.055,.046,scarf,1.34);
    const neck=at(.56);
    const look=nod*.22-.08*bend;
    const headAt=(dy:number,dx=0,dz=0)=>add(neck,add(mul(spine,(dy-.56)*cos(look)+dx*sin(look)),add(mul(ahead,dx*cos(look)-(dy-.56)*sin(look)),mul(side,dz))));
    const head=headAt(.689,.022);
    oval(head,.147,.184,.139,skin,spine);
    oval(headAt(.61,.075),.123,id===0?.161:.127,.129,0x33221f,spine);
    oval(headAt(.681,.164),.029,.043,.026,skin,spine);
    for(const k of [-1,1]){
      oval(headAt(.693,.01,k*.135),.026,.038,.022,skin,spine);
      oval(headAt(.724,.155,k*.053),.016,.011,.016,0x291c19,spine);
      tube(headAt(.745,.144,k*.079),headAt(.742,.16,k*.035),.008,.007,0x39241c);
    }
    oval(headAt(.826),.194,.115,.182,wrap,spine,18);
    for(let j=0;j<3;j++){
      const tilt=unit(add(spine,mul(ahead,j===1?.17:-.12)));
      oval(headAt(.779+.036*j),.19-.008*j,.048,.183-.007*j,j===1&&id!==1?scarf:wrap,tilt,20);
    }
    tube(headAt(.795),headAt(.812),.191,.191,id===1?scarf:gold,.99,20);
    const stop=startX+steps*stride;
    const rest:V=[stop+.72,.732,0];
    const payload=mix(add(pelvis,[.454+.025*sin(phase*PI),.196,0]),rest,build?smooth(64,101):0);
    // Solid chamfered clay blocks, bottom face rests on the palm plane.
    function block(p:V,base:number){
      const ring:V[]=[[-.187,0,-.116],[.187,0,-.116],[.2,0,-.102],[.2,0,.102],[.187,0,.116],[-.187,0,.116],[-.2,0,.102],[-.2,0,-.102]];
      const lo=ring.map(v=>add(p,v)),hi=ring.map(v=>add(p,[.993*v[0],.116,.993*v[2]]));
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face(lo[i],hi[i],hi[j],base);face(lo[i],hi[j],lo[j],base);
        face(hi[i],add(p,[0,.116,0]),hi[j],0xe19158);
      }
    }
    if(build)for(let row=0;row<6;row++)for(let col=0;col<2;col++)
      block(add(rest,[.405*col,(row-6)*.122,-.015]),row%2?0xbb6741:0xc67349);
    if(pose&&!listen)for(let i=0;i<(id===1?2:1);i++)block(add(payload,[0,.122*i,0]),i?0xe7854c:0xb85b2f);
    for(const k of [-1,1]){
      const shoulder=at(.429,0,k*.202);
      let hand=at(-.068,.22,k*.245);
      if(!center&&!extra){
        const walk=(front[1]-rear[1])*1.4;
        hand=k===1?at(.22+.19*strike,.33+.09*strike+walk*.32,.149-.19*strike)
          :at(.07+.14*strike,.265-.51*strike-walk,-.27);
      }
      if(center){
        hand=at(.01+.27*smooth(117,139)-.29*fall,.23-.18*buckle,k*.25);
        hand[1]=max(.075,hand[1]);
      }
      if(extra&&k===1)hand=at(.24,.26,.22);
      if(pose){
        const relaxed=at(-.108,.138+.035*sin(.07*f+k),k*.244);
        hand=listen?(k===1?mix(relaxed,at(.269,.187,.122),smooth(72,130)):relaxed)
          :mix(add(payload,[k*.048,-.032,k*.131]),relaxed,release);
        if(build)hand[2]+=k*.098*sin(PI*release);
      }
      const elbow=joint(shoulder,hand,[-sign,-1,k*.36],.302);
      elbow[1]=max(.092,elbow[1]);
      oval(shoulder,.105,.118,.105,cloth);
      tube(shoulder,elbow,.111,.09,cloth);
      oval(elbow,.088,.092,.09,cloth);
      tube(elbow,hand,.073,.047,skin);
      tube(elbow,mix(elbow,hand,.65),.095,.077,cloth);
      tube(mix(elbow,hand,.59),mix(elbow,hand,.69),.081,.078,scarf);
      oval(hand,.061,.071,.059,skin);
      if(pose){
        if(!listen&&release<1){
          const finger=add(hand,[.065,.068*(1-release),-.005*k]);
          tube(hand,finger,.032,.021,skin);
          oval(finger,.022,.024,.022,skin);
        }
        continue;
      }
      if(k!==1||center)continue;
      if(extra){
        tube(add(hand,[0,-1,0]),add(hand,[.08,.97,0]),.014,.014,0x61432d);
        tube(add(hand,[.08,.97,0]),add(hand,[.09,1.15,0]),.041,.001,0x677370);continue;
      }
      const angle=.84+.19*step(60,107)-1.02*strike-1.48*step(138,157)+.034*sin(t*.17);
      const dir:V=[sign*cos(angle),sin(angle),-.065],guard:V=[-sign*sin(angle),cos(angle),0];
      const tip=(d:number)=>add(hand,mul(dir,d));
      tube(tip(-.135),tip(.096),.021,.019,0x513124);
      oval(tip(-.13),.031,.032,.03,gold);
      tube(add(tip(.095),mul(guard,-.095)),add(tip(.095),mul(guard,.095)),.018,.018,gold);
      const length=.61;
      shape(tip(.11),tip(length),[[0,0],[0,.033],[.81,.024],[1,0]],0xd6e4e3,.31,4,0,side);
    }
  }
  if(pose){
    actor(pose==="walk"?3:1,1);
    return;
  }
  cast=true;
  if(overhead)for(const k of [-1,1])for(const j of [-1,1])actor(3,k,-k*.59,j*1.62);
  actor(0,1);actor(1,-1);actor(2,1);
}

export const Worker: React.FC<{pose:Pose;top:number;height:number;left?:number}> = ({pose,top,height,left=0})=>{
  const f=useCurrentFrame();
  const canvas=React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(()=>{
    const ctx=canvas.current?.getContext("2d");
    if(!ctx)throw new Error("Worker canvas unavailable");
    const image=ctx.createImageData(1620,height*1.5);
    paint(image.data,1620,height*1.5,f,pose);
    ctx.putImageData(image,0,0);
  },[f,pose,height]);
  return <canvas ref={canvas} width={1620} height={height*1.5}
    style={{position:"absolute",top,left,width:1080,height,opacity:pose==="run"?Math.max(0,Math.min(1,(f-73)/9)):1}}/>;
};
export const Scene06Bilal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });


  const canvas = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) throw new Error("Missing 2D canvas for Battle of Badr");
    const image = ctx.createImageData(1080,1920);
    paint(image.data,1080,1920,frame);
    ctx.putImageData(image,0,0);
  }, [frame]);

  const tagSpring = spring({frame: frame - 179, fps, config: AP6_MOTION.springCalm});
  return (
    <AbsoluteFill style={{overflow:"hidden",opacity:fadeIn}}>
      <canvas ref={canvas} width={1080} height={1920} />
      <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(255,249,232,.76),transparent 36%)"}}/>
      <FullScreenHeader
        sceneNumber={AP6_SCENES.bilal.number}
        sceneLabel={AP6_SCENES.bilal.label}
        sceneStartFrame={AP6_SCENES.bilal.from}
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 14}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                fontFamily: AP6_FONTS.sans,
                fontSize: AP6_FONT_SIZES.kicker,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: AP6_COLORS.accent,
              }}
            >
              Persaudaraan di Medan Badar
            </span>
          </div>

          <h2
            style={{
              margin: 0,
              fontFamily: AP6_FONTS.serif,
              fontSize: AP6_FONT_SIZES.title,
              fontWeight: 700,
              color: AP6_COLORS.text,
              lineHeight: 1.15,
            }}
          >
            Ammar, Bilal &amp;{" "}
            <span style={{ color: AP6_COLORS.clay }}>Kaum Anshar</span>
          </h2>
        </div>
      </FullScreenHeader>

      {/* Kartu penutup muncul sesudah serangan selesai (Shot 4) */}
      {tagSpring > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: AP6_SAFE_ZONE.left,
            right: AP6_SAFE_ZONE.right,
            bottom: AP6_SAFE_ZONE.bottom + 145,
            padding: "20px 28px",
            borderRadius: 20,
            backgroundColor: "rgba(253, 252, 249, 0.96)",
            border: `2.5px solid ${AP6_COLORS.highlight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            opacity: tagSpring,
            transform: `translateY(${(1 - tagSpring) * 14}px)`,
            zIndex: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span
              style={{
                fontFamily: AP6_FONTS.sans,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: AP6_COLORS.highlightText,
              }}
            >
              Perang Badar · 2 H
            </span>
            <span
              style={{
                fontFamily: AP6_FONTS.serif,
                fontSize: 36,
                fontWeight: 700,
                color: AP6_COLORS.text,
                lineHeight: 1.15,
              }}
            >
              Umayyah bin Khalaf Gugur
            </span>
          </div>

          <svg width={56} height={56} viewBox="0 0 52 52" style={{ flexShrink: 0 }}>
            <circle cx={26} cy={26} r={23} fill={AP6_COLORS.accent} />
            <path d="M 15 27 L 23 35 L 38 19" fill="none" stroke="#FFFDF8" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
    </AbsoluteFill>
  );
};

