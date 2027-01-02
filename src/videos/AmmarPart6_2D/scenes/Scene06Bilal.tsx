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
  EmissiveBloomOrb,
  FlowWindWisps,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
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
  // Move the lens around the line of action. Bilal stays left of Ammar.
  const yaw=f<58?-.88+.23*smooth(0,58):overhead?-.19+.36*smooth(58,108):action?.86-.24*smooth(108,162):-.51-.21*out;
  const pitch=f<58?.135+.08*smooth(0,58):overhead?1.11+.21*smooth(58,108):action?.09+.18*smooth(121,162):.28+.16*out;
  const target:V=[0,overhead?.56:action?1.03-.34*smooth(133,162):.86-.24*smooth(160,207),0];
  const z:V=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  const x:V=[cos(yaw),0,-sin(yaw)],y=cross(z,x);
  const dist=6.6;
  const width=f<58?5.48-1.05*smooth(0,58):overhead?4.8-.82*smooth(58,108):action?4.13-.69*smooth(108,134)+.32*smooth(138,162):3.85+.94*out;
  const focal=w*dist/width;
  // Keep the wall aligned with the brick release. Orbit only after the pivot.
  const pan=listen ? -.58+.97*smooth(0,275) : build ? -.48*smooth(155,262) : 0;
  const origin=listen?1.01:1.761;
  function project(point:V):V{
    if(pose){
      const dx=point[0]-origin;
      const lateral=dx*cos(pan)-point[2]*sin(pan);
      const depthZ=point[2]*cos(pan)+dx*sin(pan);
      return [scale*(origin+lateral-.19*depthZ),h*.943-scale*(point[1]-.127*depthZ),.5+.1*depthZ+.019*lateral+.013*point[1]];
    }
    const d=sub(point,target),inv=1/(dist-dot(d,z));
    return [w*.5+dot(d,x)*focal*inv,h*.493-dot(d,y)*focal*inv,inv];
  }
  const depth=new Float32Array(w*h);
  const rgba=new Uint32Array(pixels.buffer,pixels.byteOffset,w*h);
  function color(rgb:number,k=1){
    return (255<<24)|(min(255,(rgb&255)*k)<<16)|(min(255,((rgb>>8)&255)*k)<<8)|min(255,(rgb>>16)*k);
  }
  const horizon=h*.493-focal*Math.tan(pitch);
  if(!pose){
  for(let i=0;i<h;i++){
    const a=smooth(0,max(1,horizon),i),b=smooth(horizon,h,i);
    const sky=(154+91*a)<<16|(194+23*a)<<8|(193-14*a);
    if(i<horizon){
      for(let u=0;u<w;u+=2){
        const q=u/w+yaw*.86+f*.0004+.33*Math.floor((horizon-i)/(.24*w));
        const band=(horizon-i)/w;
        const cloud=sin(q*9+band*26)+.55*cos(q*29-band*35)+.24*sin(q*63);
        const edge=.024*cloud+.007*sin(102*q);
        const v=band%.24+.013*sin(q*7);
        if(v>.068&&v<.084+edge)rgba[i*w+u]=rgba[i*w+u+1]=color(0xffedcf,.95+.035*cloud);
        else rgba[i*w+u]=rgba[i*w+u+1]=color(sky);
      }
      continue;
    }
    rgba.fill(i<horizon?color(sky):color(0xeac492,1.05-.13*b),i*w,(i+1)*w);
  }
  // Layered sandstone ridges in the distance.
  for(let i=0;i<w;i++){
    const q=i/w+yaw*1.35;
    for(let j=0;j<3;j++){
      const top=horizon+w*(-.086+.026*j+.054*sin(q*8+j)+.021*cos(q*27+j)+.009*sin(q*63));
      for(let r=max(0,Math.floor(top));r<min(h,horizon+w*(.007+.014*j));r++)
        rgba[r*w+i]=color([0xc49985,0x986c5c,0xd5a377][j]);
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
  // The camera occupies the off-screen listener's eyeline. Only the actor
  // pivots after releasing the clay blocks. The masonry stays in world space.
  const turn=listen?1:build?smooth(112,146):0;
  const axisX=listen?1.01:1.761;
  const facing=Math.atan2(1,.19);
  let actorYaw=turn*facing;
  const pivot=axisX;
  function rotateVertex(v:V):V {
    const dx=v[0]-pivot;
    return [pivot+dx*cos(actorYaw)-v[2]*sin(actorYaw),v[1],dx*sin(actorYaw)+v[2]*cos(actorYaw)];
  }
  let cast=false;
  function face(a:V,b:V,c:V,base:number){
    if(actorYaw){a=rotateVertex(a);b=rotateVertex(b);c=rotateVertex(c)}
    const normal=unit(cross(sub(b,a),sub(c,a)));
    const sun=dot(normal,light);
    const shade=.79+.32*sun+.11*normal[1]+.09*(1-Math.abs(dot(normal,z)));
    triangle(project(a),project(b),project(c),color(base,shade));
    if(pose){
      // Project this same mesh onto soil, behind every opaque primitive.
      const footPlane=(v:V):V=>{
        const q=project([v[0]+v[1]*.64,0,v[2]-v[1]*.49]);
        return [q[0],q[1],0.000001];
      };
      triangle(footPlane(a),footPlane(b),footPlane(c),(74<<24)|0x272035);
    }else if(cast){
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
  if(!pose){
    // Cloth shelters in world space, behind the fighting area.
    if(!overhead)for(let i=-6;i<=6;i++){
      const px=i*2.69+.41*sin(i*36),pz=-8-.62*cos(i*8);
      if(dist-dot(sub([px,0,pz],target),z)<2)continue;
      const pt=(u:number,v:number,d=0):V=>[px+u,v,pz+d];
      const a=pt(-1,0),b=pt(-.54,.85),c=pt(.08,0),d=pt(.42,.85,-.42),e=pt(1.05,0,-.42);
      face(a,b,c,0x9b684d);face(b,c,d,0x775246);face(c,d,e,0x775246);
      face(pt(-.79,0,.022),pt(-.54,.73,.022),pt(-.24,0,.022),0x493534);
      tube(pt(-.54,0,.042),pt(-.54,.95,.042),.018,.014,0x50382e);
    }
  }
  // Sparse clumps rooted in the same world space as the combatants.
  if(!pose)for(const [gx,gz] of [[-2.04,1.27],[2.16,1.08],[1.8,-1.92],[-1.57,-2.1],[-.92,2.02],[1.21,2.18]]){
    const root:V=[gx,0,gz];
    oval(root,.19,.003,.115,0x967048);
    for(let j=0;j<25;j++){
      const theta=j*2.4, amount=.11+.09*sin(j*27+gx);
      const base=add(root,[.078*cos(theta),.004,.064*sin(theta)]);
      const tip=add(base,[amount*cos(theta)+.025*sin(f*.09+j*.2),.115+.125*(.5+.5*cos(j*9)),amount*sin(theta)]);
      const mid=add(mix(base,tip,.5),[0,.044,0]);
      const wide:V=[-.017*sin(theta),0,.017*cos(theta)];
      const a=sub(base,wide), b=add(base,wide), c=sub(mid,wide), d=add(mid,wide);
      const col=[0x756435,0xa99442,0x927739,0x645c33][j%4];
      face(a,b,c,col);face(b,c,d,col);face(c,d,tip,col);
    }
  }
  // Transparent, feathered contact shadows for the orthographic shots.
  // The shadow is in the ground plane, even as the foot rises.
  function shadeGround(cx:number,cy:number,rx:number,ry:number,alpha:number,skew=0){
    if(!pose)return;
    for(let row=max(0,Math.floor(cy-ry));row<=min(h-1,cy+ry);row++){
      const dy=(row-cy)/ry;
      for(let col=max(0,Math.floor(cx-rx));col<=min(w-1,cx+rx);col++){
        const dx=(col-cx)/rx-dy*skew;
        const a=max(0,1-dx*dx-dy*dy);
        if(a<=0)continue;
        const idx=row*w+col;
        if(depth[idx]>.00001)continue;
        const prev=rgba[idx]>>>24;
        const opacity=prev+(255-prev)*a*a*alpha;
        rgba[idx]=(Math.round(opacity)<<24)|0x18253e;
      }
    }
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
    // Pivot one foot at a time. Solve the planted ankle back into hip space
    // so that turning the torso cannot drag the supporting sandal.
    const pivotPhase=(k:number)=>build?(k===1?smooth(112,128):smooth(130,146)):listen?1:0;
    const foot=(k:number):V=>{
      if(pose){
        let px=startX-k*.092,lift=0;
        for(let i=k===1?0:1;i<steps;i+=2){
          const p=smooth(.045,.955,phase-i);
          const targetX=startX+(i+1)*stride+(i===steps-1?.075:i===steps-2?stride-.09:stride*.48);
          px+=(targetX-px)*p;
          lift+=(run?.156:.087)*sin(PI*p)*(1+.18*cos(PI*p));
        }
        const u=pivotPhase(k);
        if(build && f>=112){
          const d=px-axisX,z=.115*k;
          const dx=d*(1-u)+u*(-k*.129*sin(facing)-k*.024*cos(facing));
          const dz=z*(1-u)+u*(k*.129*cos(facing)-k*.024*sin(facing));
          return [axisX+dx*cos(actorYaw)+dz*sin(actorYaw),.085+.067*sin(PI*u),dz*cos(actorYaw)-dx*sin(actorYaw)];
        }
        if(listen)return [startX-k*.027,.085,.129*k];
        return [px,.085+lift,.115*k];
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
      const rest=smooth(steps-.85,steps,phase);
      const swayY=.003*sin(f*.076)+.0015*sin(f*.108);
      const transfer=build?.037*(sin(PI*smooth(107,129))-sin(PI*smooth(129,151))):0;
      const wave=sin(PI*phase);
      const settled=listen?1:build?smooth(148,170):rest;
      pelvis[0]=startX+stride*phase+.025*bend+(run?.028:.012)*sin(2*PI*phase)*(1-rest);
      pelvis[1]=.893+.038*settled+swayY+(run?.047:.026)*wave*wave-.143*bend-.013*Math.abs(transfer)/.037;
      pelvis[2]=-(run?.031:.044)*wave-transfer+.009*settled*sin(.052*f);
      for(const a of [front,rear]){
        const dx=pelvis[0]-a[0],dz=pelvis[2]+(a===front?.095:-.095)-a[2];
        pelvis[1]=min(pelvis[1],a[1]+sqrt(max(.3,.864*.864-dx*dx-dz*dz)));
      }
      const p=project(rotateVertex([pelvis[0],0,pelvis[2]]));
      shadeGround(p[0]+scale*.13,p[1]-scale*.008,scale*.63,scale*.063,.29,.14);
      shadeGround(p[0]+scale*.07,p[1],scale*.42,scale*.045,.23);
      if(build){
        const b=project([axisX+.9,0,0]);
        shadeGround(b[0],b[1],scale*.64,scale*.052,.48);
      }
    }
    const lean=pose?(listen?.04+.024*nod:build?.093+.46*bend-.068*nod:run?.167:.075)+.014*sin(.14*f):center?-.18*smooth(130,141)+1.72*fall:extra?.04:.07+.215*strike+.04*sin(t*.09);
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
      // Bevelled leather outsole, broad flat underside at world Y=0.
      const lift=max(0,ankle[1]-.085);
      const u=pivotPhase(k);
      const yawOffset=facing*u-actorYaw+k*.075;
      const swing=phase-Math.floor(phase);
      const roll=pose&&!turn?lift*1.78*cos(PI*swing):0;
      const solePoint=(dx:number,dy:number,dz:number):V=>{
        const x=dx*cos(roll)+dy*sin(roll);
        return add(ankle,[sign*(x*cos(yawOffset)-dz*sin(yawOffset)),dy*cos(roll)-dx*sin(roll),x*sin(yawOffset)+dz*cos(yawOffset)]);
      };
      const outline=[[-.078,-.036],[-.062,-.058],[.034,-.054],[.113,-.065],[.16,-.049],[.181,-.021],[.181,.027],[.153,.057],[.102,.065],[.018,.052],[-.06,.056],[-.078,.035]];
      const lower=outline.map(([x,z])=>solePoint(x,-.085,z));
      const upper=outline.map(([x,z])=>solePoint(x,-.058,z));
      const ground=rotateVertex(solePoint(.049,0,0));
      const floor=project([ground[0],0,ground[2]]);
      const footprint=.22-.09*u;
      shadeGround(floor[0],floor[1],scale*(footprint+.07+lift),scale*(.036+.017*u+lift*.12),.64*Math.exp(-lift*12));
      shadeGround(floor[0],floor[1]+scale*.004,scale*footprint,scale*(.021+.014*u),.92*Math.exp(-lift*32));
      for(let n=0;n<outline.length;n++){
        const m=(n+1)%outline.length;
        face(lower[n],upper[n],upper[m],0x48291e);
        face(lower[n],upper[m],lower[m],0x48291e);
        face(upper[n],solePoint(.04,-.058,0),upper[m],0x875133);
        face(lower[n],lower[m],solePoint(.04,-.085,0),0x41281b);
      }
      tube(solePoint(-.025,-.017,0),solePoint(.132,-.028,0),.045,.026,skin,1.35,12);
      tube(solePoint(.036,-.018,0),solePoint(.077,-.024,0),.047,.041,0x623721,1.36,14);
      tube(solePoint(0,.002,0),solePoint(0,.029,0),.054,.052,0x59321e);
      for(const side of [-1,1])tube(solePoint(-.016,.019,side*.043),solePoint(-.051,-.063,side*.051),.013,.012,0x532c19);
      if(!pose)oval([ground[0],.001,ground[2]],.151,.001,.077,0x905b40);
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
    tube(at(.47,.084,.18),at(.30,.193,.055),.055,.054,scarf,1.34);
    tube(at(.30,.193,.055),at(.135,.154,-.094),.054,.046,scarf,1.34);
    const neck=at(.56);
    // Hold the speaker at eye level, with a small acknowledging nod.
    const look=listen?lean-.035-.095*sin(PI*nod)-.025*sin(f*.048):build?turn*(lean-.04)-.08*bend-.095*sin(PI*nod):0;
    const headAt=(dy:number,dx=0,dz=0)=>add(neck,add(mul(spine,(dy-.56)*cos(look)+dx*sin(look)),add(mul(ahead,dx*cos(look)-(dy-.56)*sin(look)),mul(side,dz))));
    if(build)actorYaw=facing*(smooth(112,146)+.075*sin(PI*smooth(112,146)));
    const head=headAt(.689,.022);
    oval(head,.147,.184,.139,skin,spine);
    oval(headAt(.61,.075),.123,id===0?.161:.127,.129,0x33221f,spine);
    oval(headAt(.681,.164),.029,.043,.026,skin,spine);
    for(const k of [-1,1]){
      oval(headAt(.693,.01,k*.135),.026,.038,.022,skin,spine);
      const blink=turn*(sin(PI*smooth(94,101))+sin(PI*smooth(268,275)));
      oval(headAt(.716,.157,k*.053),.012,.012-.010*blink,.014,0x291c19,spine);
      tube(headAt(.745,.144,k*.079),headAt(.742,.16,k*.035),.008,.007,0x39241c);
    }
    oval(headAt(.826),.194,.115,.182,wrap,spine,18);
    for(let j=0;j<3;j++){
      const tilt=unit(add(spine,mul(ahead,j===1?.17:-.12)));
      oval(headAt(.779+.036*j),.19-.008*j,.048,.183-.007*j,j===1&&id!==1?scarf:wrap,tilt,20);
    }
    tube(headAt(.795),headAt(.812),.191,.191,id===1?scarf:gold,.99,20);
    actorYaw=0;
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
      actorYaw=turn*facing;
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
        if(k===1&&(listen||build))hand=mix(hand,at(.325,.203,-.047),listen?smooth(31,82):smooth(146,187));
      }
      const elbow=joint(shoulder,hand,[-sign,-1,k*.36],.302);
      elbow[1]=max(.092,elbow[1]);
      oval(shoulder,.105,.118,.105,cloth);
      tube(shoulder,elbow,.111,.09,cloth);
      oval(elbow,.088,.092,.09,cloth);
      tube(elbow,hand,.073,.047,skin);
      tube(elbow,mix(elbow,hand,.65),.095,.077,cloth);
      tube(mix(elbow,hand,.59),mix(elbow,hand,.69),.081,.078,scarf);
      // Four phalange chains and an opposing thumb in the palm's local basis.
      const angle=.84+.19*step(60,107)-1.02*strike-1.48*step(138,157)+.034*sin(t*.17);
      const armed=!pose&&k===1&&!center;
      const carrying=!!pose&&!listen&&release<.72;
      const axis:V=extra?[.08,1,0]:[sign*cos(angle),sin(angle),-.065];
      const chest=k===1 ? (listen?smooth(31,82):build?smooth(146,187):0) : 0;
      const resting=unit(sub(hand,elbow));
      const onChest=unit(add(mul(spine,.48),mul(side,-.88)));
      const palm=armed?unit(axis):carrying?up:unit(mix(resting,onChest,chest));
      // Rotate the spread into the plane of the chest as the hand comes up.
      const spread=unit(add(mul(spine,.88),mul(side,.48)));
      const across=carrying?side:unit(mix(unit(cross(palm,side)),spread,chest));
      const curl=unit(mix(mul(side,-k),mul(ahead,-1),chest));
      const outer=armed?side:carrying?up:side;
      oval(hand,.045,.055,.041,skin,palm,16);
      const digit=(a:V,b:V,c:V,d:V,r:number)=>{
        tube(a,b,r,r*.91,skin,1,9);oval(b,r*.96,r*.95,r*.95,skin,up,9);
        tube(b,c,r*.93,r*.79,skin,1,9);tube(c,d,r*.81,r*.72,skin,1,9);
        oval(d,r*.74,r*.74,r*.74,skin,up,9);
      };
      for(let j=0;j<4;j++){
        const u=(j-1.5)*.024, length=[.084,.098,.091,.072][j];
        if(armed){
          const q=add(hand,mul(palm,u));
          digit(add(q,mul(across,-.035)),add(q,add(mul(across,-.031),mul(outer,.036))),
            add(q,add(mul(across,.012),mul(outer,.047))),add(q,mul(across,.035)),.0125);
        }else if(carrying){
          const q=add(hand,[u,0,.019*k]);
          digit(q,add(q,[.006,.023,.014*k]),add(q,[.009,length*.59,0]),add(q,[.005,length*.8,-.026*k]),.0125);
        }else{
          const q=add(hand,add(mul(palm,.026),mul(across,u)));
          const ray=unit(add(palm,mul(across,u*3.2)));
          const bend=1-.76*chest;
          digit(q,add(q,mul(ray,length*.43)),
            add(q,add(mul(ray,length*.74),mul(curl,.013*bend))),
            add(q,add(mul(ray,length*.91),mul(curl,.032*bend))),.0115);
        }
      }
      if(carrying)digit(hand,add(hand,[-.046,.006,0]),add(hand,[-.074,.015,-.018*k]),add(hand,[-.085,.018,-.046*k]),.017);
      else if(!armed)digit(hand,add(hand,mul(across,.044)),
        add(hand,add(mul(across,.066),mul(palm,.021))),
        add(hand,add(mul(across,.072),mul(palm,.051))),.016);
      else digit(hand,add(hand,mul(across,.046)),add(hand,add(mul(across,.055),mul(palm,.032))),
        add(hand,add(mul(across,.034),mul(palm,.062))),.017);
      if(!armed)continue;
      if(extra){
        tube(add(hand,[0,-1,0]),add(hand,[.08,.97,0]),.014,.014,0x61432d);
        tube(add(hand,[.08,.97,0]),add(hand,[.09,1.15,0]),.041,.001,0x677370);continue;
      }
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
      <VolumetricLightShafts id="p6-s06-rays" tone="amber" originX={220} originY={160} intensity={0.18} />
      {frame >= 122 && frame <= 152 && (
        <EmissiveBloomOrb
          x={540}
          y={940}
          radius={115}
          color="#FFEFA8"
          intensity={interpolate(frame, [122, 132, 152], [0, 0.85, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      )}
      <FlowWindWisps tone="gold" count={24} opacity={0.44} areaTop={460} areaHeight={860} />
      <ProceduralGrainOverlay opacity={0.045} />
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
