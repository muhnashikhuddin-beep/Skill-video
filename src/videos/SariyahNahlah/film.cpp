#include<bits/stdc++.h>
using namespace std;
using F=float;
const F PI=3.14159265;
F sat(F x){return clamp(x,0.f,1.f);}
F sm(F x){x=sat(x);return x*x*(3-2*x);}
F randf(int x){unsigned a=x;a=(a^61)^(a>>16);a*=9;a^=a>>4;a*=0x27d4eb2d;a^=a>>15;return (a&65535)/65536.f;}
F hash2(int x,int y){return randf(x*73856093^y*19349663);}
F vnoise(F x,F y){
 int xi=(int)floorf(x),yi=(int)floorf(y);
 F xf=x-xi,yf=y-yi;
 F u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 F a=hash2(xi,yi),b=hash2(xi+1,yi),c=hash2(xi,yi+1),d=hash2(xi+1,yi+1);
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
F fbm2(F x,F y){return vnoise(x,y)*.57f+vnoise(x*2.13f+7.1f,y*2.13f-3.4f)*.29f+vnoise(x*4.41f-2.3f,y*4.41f+5.7f)*.14f;}
struct V{F x=0,y=0,z=0;
V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
V operator*(F k)const{return{x*k,y*k,z*k};}
V operator/(F k)const{return *this*(1/k);}
};
V X{1,0,0},Y{0,1,0},Z{0,0,1};
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
F len(V a){return sqrtf(dot(a,a));} V unit(V a){return a/max(len(a),.00001f);}
V mix(V a,V b,F t){return a+(b-a)*t;}
V rgb(int c){return {F(c>>16&255),F(c>>8&255),F(c&255)};}
V prod(V a,V b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
int col(V c){return int(clamp(c.x,0.f,255.f))*65536+int(clamp(c.y,0.f,255.f))*256+int(clamp(c.z,0.f,255.f));}
V dir(F a){return {sinf(a),0,cosf(a)};}
enum Mat{MAT_STD=0,MAT_BUMP_WALL,MAT_BUMP_BARK,MAT_BUMP_CLOTH,MAT_BUMP_ROCK,MAT_ALPHA_PALM,MAT_ALPHA_SHRUB};
struct UV{F u=0,v=0;};
struct InstTri{V a,b,c,na,nb,nc;UV ta,tb,tc;int color;F k;F spec;int mat;};
struct Mesh{vector<InstTri> tris;};
struct Pixel{unsigned char r,g,b;};
struct Frame{
 int w,h,ss,rw,rh; F t,q,u,foc,tw=0; V eye,fw,rt,up,light,haze,zenith,sky,sun,soil;
 vector<Pixel> im,out; vector<F> depth; vector<unsigned char> shade;
 bool casting=false; int lod=22;
 vector<Mesh> rockMeshes,shrubMeshes,houseMeshes,tentMeshes; Mesh crateMesh;
 Frame(int W,int H,int SS=2):w(W),h(H),ss(SS),rw(W*SS),rh(H*SS),im(rw*rh),out(W*H),depth(rw*rh),shade(rw*rh){initMeshes();}
 void cam(V aim,F yaw,F pitch,F r,F zoom=1.16){
 eye=aim+dir(yaw)*(r*cosf(pitch))+Y*(r*sinf(pitch));fw=unit(aim-eye);rt=unit(cross(fw,Y));up=cross(rt,fw);foc=rw*zoom;}
 V proj(V p){V a=p-eye;F z=dot(a,fw);if(z<.09)return {0,0,-1};F l=foc/z;return {rw*.5f+dot(a,rt)*l,rh*.5f-dot(a,up)*l,1/z};}
 void tri(V a,V b,V c,int ink,int shadow=0){
 if(min({a.z,b.z,c.z})<0)return;
 int l=max(0,(int)ceilf(min({a.x,b.x,c.x}))),r=min(rw-1,(int)max({a.x,b.x,c.x}));if(l>r)return;
 int top=max(0,(int)ceilf(min({a.y,b.y,c.y}))),bot=min(rh-1,(int)max({a.y,b.y,c.y}));if(top>bot)return;
 V d=b-a,e=c-a;F det=d.x*e.y-e.x*d.y;if(fabsf(det)<.0001)return;
 F ax=e.y/det,bx=-d.y/det,ay=-e.x/det,by=d.x/det;
 Pixel color{(unsigned char)(ink>>16),(unsigned char)(ink>>8),(unsigned char)ink};
 for(int y=top;y<=bot;y++){
 F A=ax*(l-a.x)+ay*(y-a.y),B=bx*(l-a.x)+by*(y-a.y);
 for(int x=l,i=y*rw+l;x<=r;x++,i++,A+=ax,B+=bx){
 if(A<-.0001||B<-.0001||A+B>1.0001)continue;
 if(shadow){shade[i]=max(int(shade[i]),shadow);continue;}
 F z=a.z+A*d.z+B*e.z;if(z>=depth[i]){im[i]=color;depth[i]=z;}
 }}}
 void triSmooth(V a,V b,V c,V ca,V cb,V cc){
 if(min({a.z,b.z,c.z})<0)return;
 int l=max(0,(int)ceilf(min({a.x,b.x,c.x}))),r=min(rw-1,(int)max({a.x,b.x,c.x}));if(l>r)return;
 int top=max(0,(int)ceilf(min({a.y,b.y,c.y}))),bot=min(rh-1,(int)max({a.y,b.y,c.y}));if(top>bot)return;
 V d=b-a,e=c-a;F det=d.x*e.y-e.x*d.y;if(fabsf(det)<.0001)return;
 F ax=e.y/det,bx=-d.y/det,ay=-e.x/det,by=d.x/det;
 V dc1=cb-ca,dc2=cc-ca;
 for(int y=top;y<=bot;y++){
 F A=ax*(l-a.x)+ay*(y-a.y),B=bx*(l-a.x)+by*(y-a.y);
 for(int x=l,i=y*rw+l;x<=r;x++,i++,A+=ax,B+=bx){
 if(A<-.0001||B<-.0001||A+B>1.0001)continue;
 F z=a.z+A*d.z+B*e.z;if(z>=depth[i]){
 V colV=ca+dc1*A+dc2*B;
 im[i]={(unsigned char)clamp(colV.x,0.f,255.f),(unsigned char)clamp(colV.y,0.f,255.f),(unsigned char)clamp(colV.z,0.f,255.f)};
 depth[i]=z;}
 }}}
 void triShader(V a,V b,V c,V na,V nb,V nc,UV ta,UV tb,UV tc,V T,V Bv,F fa,F fb,F fc,int color,F k,int mat){
 if(min({a.z,b.z,c.z})<0)return;
 int l=max(0,(int)ceilf(min({a.x,b.x,c.x}))),r=min(rw-1,(int)max({a.x,b.x,c.x}));if(l>r)return;
 int top=max(0,(int)ceilf(min({a.y,b.y,c.y}))),bot=min(rh-1,(int)max({a.y,b.y,c.y}));if(top>bot)return;
 V d=b-a,e=c-a;F det=d.x*e.y-e.x*d.y;if(fabsf(det)<.0001)return;
 F ax=e.y/det,bx=-d.y/det,ay=-e.x/det,by=d.x/det;
 V dn1=nb-na,dn2=nc-na;
 F du1=tb.u-ta.u,du2=tc.u-ta.u,dv1=tb.v-ta.v,dv2=tc.v-ta.v,df1=fb-fa,df2=fc-fa;
 V baseC=prod(rgb(color),mix({1,.99f,1},{.55f,.63f,.87f},tw))*k;
 for(int y=top;y<=bot;y++){
 F A=ax*(l-a.x)+ay*(y-a.y),B=bx*(l-a.x)+by*(y-a.y);
 for(int x=l,i=y*rw+l;x<=r;x++,i++,A+=ax,B+=bx){
 if(A<-.0001||B<-.0001||A+B>1.0001)continue;
 F u=ta.u+A*du1+B*du2,v=ta.v+A*dv1+B*dv2;
 F shadeMod=1.f;
 if(mat==MAT_ALPHA_PALM){
  F leaf=fabsf(sinf(u*PI*9.f));
  F edge=.17f+.83f*sqrtf(leaf);
  if(v>edge)continue;
  shadeMod=.9f+.18f*leaf-.08f*v;
 }else if(mat==MAT_ALPHA_SHRUB){
  F hw=(1.f-v)*(.44f+.09f*sinf(v*24.f));
  if(fabsf(u-.5f)>hw)continue;
  shadeMod=.85f+.25f*v;
 }
 F z=a.z+A*d.z+B*e.z;
 if(z<depth[i])continue;
 V n=unit(na+dn1*A+dn2*B);
 F bu=0,bv=0;
 if(mat==MAT_BUMP_WALL){
  F row=v*24.f,colIdx=floorf(row)*.5f;
  F brick=sinf(row*PI*2.f)*.22f;
  F mort=sinf((u*12.f+colIdx)*PI*2.f)*.15f;
  bu=cosf((u*12.f+colIdx)*PI*2.f)*.12f+(vnoise(u*28.f+1.f,v*28.f)-.5f)*.16f;
  bv=cosf(row*PI*2.f)*.16f+(vnoise(u*28.f,v*28.f+1.f)-.5f)*.16f;
  shadeMod=.95f+.05f*(brick+mort);
 }else if(mat==MAT_BUMP_BARK){
  F ring=sinf(v*36.f+sinf(u*14.f)*1.3f);
  bu=cosf(u*48.f)*.18f;bv=cosf(v*36.f)*.26f;
  shadeMod=.92f+.08f*ring;
 }else if(mat==MAT_BUMP_CLOTH){
  bu=cosf(u*130.f)*.028f;bv=cosf(v*130.f)*.028f;
 }else if(mat==MAT_BUMP_ROCK){
  F st=vnoise(u*9.f,v*9.f);
  bu=cosf(u*24.f+st*4.f)*.18f;bv=cosf(v*20.f+st*3.f)*.22f;
  shadeMod=.92f+.1f*st;
 }
 if(bu!=0||bv!=0)n=unit(n+T*bu+Bv*bv);
 F sunlit=max(0.f,dot(n,light)),wrap=max(0.f,(dot(n,light)+.2f)/1.2f),ambient=.64f+.12f*n.y;
 V tint=V{ambient+.52f*sunlit+.05f*wrap,ambient+.40f*sunlit+.04f*wrap,ambient+.28f*sunlit+.03f*wrap};
 V C=prod(baseC,tint)*shadeMod;
 F fog=fa+A*df1+B*df2;
 C=mix(C,haze,fog);
 im[i]={(unsigned char)clamp(C.x,0.f,255.f),(unsigned char)clamp(C.y,0.f,255.f),(unsigned char)clamp(C.z,0.f,255.f)};
 depth[i]=z;
 }}}
 V floorPt(V p){return proj(p-light*(p.y/light.y));}
 V shadeVert(V pos,V n,int color,F k=1,F spec=0){
 F sunlit=max(0.f,dot(n,light));
 F wrap=max(0.f,(dot(n,light)+.2f)/1.2f);
 F ambient=.64f+.12f*n.y;
 V viewDir=unit(eye-pos);
 F fresnel=powf(1.f-max(0.f,dot(n,viewDir)),3.2f);
 F rim=fresnel*(.12f*(1.f-.45f*tw)+.07f*sunlit);
 V tint=V{ambient+.52f*sunlit+.05f*wrap,ambient+.40f*sunlit+.04f*wrap,ambient+.28f*sunlit+.03f*wrap};
 V C=prod(prod(rgb(color),tint),mix({1,.99f,1},{.55f,.63f,.87f},tw))*k;
 C=C+sky*rim;
 if(spec>0){V hV=unit(light+viewDir);F sp=powf(max(0.f,dot(n,hV)),28.f)*spec*(1.f-.6f*tw);C=C+V{255,244,214}*sp;}
 F fog=sm((len(eye-pos)-9)/42)*.76f;
 return mix(C,haze,fog);
 }
 void faceShader(V a,V b,V c,V na,V nb,V nc,UV ta,UV tb,UV tc,int color,F k,int mat,F spec=0){
 if(mat==MAT_STD){
  triSmooth(proj(a),proj(b),proj(c),shadeVert(a,na,color,k,spec),shadeVert(b,nb,color,k,spec),shadeVert(c,nc,color,k,spec));
 }else{
  V e1=b-a,e2=c-a;
  F du1=tb.u-ta.u,dv1=tb.v-ta.v,du2=tc.u-ta.u,dv2=tc.v-ta.v;
  F det=du1*dv2-du2*dv1;
  V T=fabsf(det)>1e-5f?unit((e1*dv2-e2*dv1)*(1.f/det)):unit(e1);
  V Bv=unit(cross(na,T));
  F fa=sm((len(eye-a)-9)/42)*.76f,fb=sm((len(eye-b)-9)/42)*.76f,fc=sm((len(eye-c)-9)/42)*.76f;
  triShader(proj(a),proj(b),proj(c),na,nb,nc,ta,tb,tc,T,Bv,fa,fb,fc,color,k,mat);
 }
 if(casting)tri(floorPt(a),floorPt(b),floorPt(c),0,mat==MAT_ALPHA_PALM?60:85);
 }
 void faceN(V a,V b,V c,V na,V nb,V nc,int color,F k=1,F spec=0){
 triSmooth(proj(a),proj(b),proj(c),shadeVert(a,na,color,k,spec),shadeVert(b,nb,color,k,spec),shadeVert(c,nc,color,k,spec));
 if(casting)tri(floorPt(a),floorPt(b),floorPt(c),0,85);
 }
 void quadN(V a,V b,V c,V d,V na,V nb,V nc,V nd,int color,F k=1,F spec=0){
 faceN(a,b,c,na,nb,nc,color,k,spec);faceN(a,c,d,na,nc,nd,color,k,spec);
 }
 void face(V a,V b,V c,int color,F k=1){
 V n=unit(cross(b-a,c-a));if(dot(n,eye-a)<0)n=n*-1;
 F sunlit=max(0.f,dot(n,light));F ambient=.665+.105*n.y;
 V tint=V{ambient+.53f*sunlit,ambient+.405f*sunlit,ambient+.28f*sunlit};
 V C=prod(prod(rgb(color),tint),mix({1,.99,1},{.55,.63,.87},tw))*k;
 F fog=sm((len(eye-a)-9)/42)*.76;
 tri(proj(a),proj(b),proj(c),col(mix(C,haze,fog)));
 if(casting)tri(floorPt(a),floorPt(b),floorPt(c),0,85);
 }
 void quad(V a,V b,V c,V d,int color,F k=1){face(a,b,c,color,k);face(a,c,d,color,k);}
 void box(V p,V size,int color,F yaw=0){
 V a=dir(yaw+PI/2)*(size.x*.5),b=Y*(size.y*.5),c=dir(yaw)*(size.z*.5);
 for(int s:{-1,1}){V m=p+c*s;quad(m-a-b,m+a-b,m+a+b,m-a+b,color);m=p+a*s;quad(m-c-b,m+c-b,m+c+b,m-c+b,color);m=p+b*s;quad(m-c-a,m+c-a,m+c+a,m-c+a,color);}
 }
 void tube(V a,V b,F r,F R,int color,int N=0,F flutes=0,F spec=0,int mat=MAT_STD){
 if(!N)N=lod;V d=unit(b-a),i=unit(cross(d,abs(d.y)>.92f?X:Y)),j=cross(d,i);
 F slope=(r-R)/max(.001f,len(b-a));
 auto rad=[&](int l){F g=2*PI*l/N;return (i*cosf(g)+j*sinf(g))*(1+flutes*(l%2));};
 auto nrm=[&](int l){F g=2*PI*l/N;return unit(i*cosf(g)+j*sinf(g)+d*slope);};
 V p=a+rad(0)*r,v=b+rad(0)*R,np=nrm(0);
 for(int l=1;l<=N;l++){
 V rd=rad(l),nx=nrm(l),x=a+rd*r,y=b+rd*R;
 if(mat==MAT_STD)quadN(p,x,y,v,np,nx,nx,np,color,1,spec);
 else{
  UV u0{F(l-1)/N,0},u1{F(l)/N,0},u2{F(l)/N,1},u3{F(l-1)/N,1};
  faceShader(p,x,y,np,nx,nx,u0,u1,u2,color,1,mat,spec);
  faceShader(p,y,v,np,nx,np,u0,u2,u3,color,1,mat,spec);
 }
 face(a,x,p,color);face(b,v,y,color);
 p=x;v=y;np=nx;
 }}
 void ball(V p,F x,F y,F z,int color,F yaw=0,int N=0,F spec=0,int mat=MAT_STD){
 if(!N)N=lod; N=min(N,64);
 V i=dir(yaw+PI/2),j=dir(yaw);
 V previous[65],now[65],prevN[65],nowN[65];int m=max(8,N/2);
 for(int k=0;k<=m;k++){
 F v=PI*(F(k)/m-.5f),cv=cosf(v),sv=sinf(v);V center=p+Y*(y*sv);
 for(int l=0;l<=N;l++){
 F g=l*2*PI/N,cg=cosf(g),sg=sinf(g);
 now[l]=center+(i*(x*cg)+j*(z*sg))*cv;
 nowN[l]=unit(i*(cg*cv/max(.001f,x))+j*(sg*cv/max(.001f,z))+Y*(sv/max(.001f,y)));
 if(k&&l){
  if(mat==MAT_STD)quadN(previous[l-1],previous[l],now[l],now[l-1],prevN[l-1],prevN[l],nowN[l],nowN[l-1],color,1,spec);
  else{
   UV u0{F(l-1)/N,F(k-1)/m},u1{F(l)/N,F(k-1)/m},u2{F(l)/N,F(k)/m},u3{F(l-1)/N,F(k)/m};
   faceShader(previous[l-1],previous[l],now[l],prevN[l-1],prevN[l],nowN[l],u0,u1,u2,color,1,mat,spec);
   faceShader(previous[l-1],now[l],now[l-1],prevN[l-1],nowN[l],nowN[l-1],u0,u2,u3,color,1,mat,spec);
  }
 }
 }
 copy(now,now+N+1,previous);copy(nowN,nowN+N+1,prevN);
 }}
 void addMeshBox(Mesh& m,V p,V size,int color,int mat){
 V a=X*(size.x*.5f),b=Y*(size.y*.5f),c=Z*(size.z*.5f);
 auto pushQ=[&](V q0,V q1,V q2,V q3,V n){
  m.tris.push_back({q0,q1,q2,n,n,n,{0,0},{1,0},{1,1},color,1.f,0.f,mat});
  m.tris.push_back({q0,q2,q3,n,n,n,{0,0},{1,1},{0,1},color,1.f,0.f,mat});
 };
 pushQ(p+c-a-b,p+c+a-b,p+c+a+b,p+c-a+b,Z);
 pushQ(p-c+a-b,p-c-a-b,p-c-a+b,p-c+a+b,Z*-1);
 pushQ(p+a-c-b,p+a+c-b,p+a+c+b,p+a-c+b,X);
 pushQ(p-a+c-b,p-a-c-b,p-a-c+b,p-a+c+b,X*-1);
 pushQ(p+b-a-c,p+b+a-c,p+b+a+c,p+b-a+c,Y);
 pushQ(p-b-a+c,p-b+a+c,p-b+a-c,p-b-a-c,Y*-1);
 }
 void initMeshes(){
 // 3 displaced sandstone rock variants (instanced 410x)
 for(int v=0;v<3;v++){
  Mesh m; int N=10,M=6; V pts[7][11],nrms[7][11];
  for(int k=0;k<=M;k++){
   F phi=PI*(F(k)/M-.5f),cp=cosf(phi),sp=sinf(phi);
   for(int l=0;l<=N;l++){
    F th=l*2*PI/N,ct=cosf(th),st=sinf(th);
    V base{ct*cp,sp*.6f,st*cp*.78f};
    F disp=.78f+.42f*fbm2(ct*2.1f+v*5.3f,st*2.1f+sp*1.7f);
    pts[k][l]=base*disp;
   }
  }
  for(int k=0;k<=M;k++)for(int l=0;l<=N;l++){
   V p0=pts[k][l],px=pts[k][(l+1)%N]-pts[k][(l+N-1)%N],py=pts[min(M,k+1)][l]-pts[max(0,k-1)][l];
   nrms[k][l]=unit(cross(py,px));if(dot(nrms[k][l],p0)<0)nrms[k][l]=nrms[k][l]*-1;
  }
  int colR=v%2?0xc58a59:0xa8714b;
  for(int k=0;k<M;k++)for(int l=0;l<N;l++){
   UV u0{F(l)/N,F(k)/M},u1{F(l+1)/N,F(k)/M},u2{F(l+1)/N,F(k+1)/M},u3{F(l)/N,F(k+1)/M};
   m.tris.push_back({pts[k][l],pts[k][l+1],pts[k+1][l+1],nrms[k][l],nrms[k][l+1],nrms[k+1][l+1],u0,u1,u2,colR,1.f,0.f,MAT_BUMP_ROCK});
   m.tris.push_back({pts[k][l],pts[k+1][l+1],pts[k+1][l],nrms[k][l],nrms[k+1][l+1],nrms[k+1][l],u0,u2,u3,colR,1.f,0.f,MAT_BUMP_ROCK});
  }
  rockMeshes.push_back(move(m));
 }
 // 2 alpha-cut desert shrub variants (instanced)
 for(int v=0;v<2;v++){
  Mesh m;
  for(int j=0;j<20;j++){
   F a=2.4f*j+v*.7f;V f=dir(a),side=dir(a+1.57f)*.058f,b=f*.055f;
   V tip=b+f*(.22f*randf(v*97+j))+Y*(.15f+.24f*randf(j+v*39));
   V mid=mix(b,tip,.52f)+Y*.05f;
   V nb=unit(Y+f*.35f),nm=unit(Y+f*.65f);
   int c=(int[]){0x666331,0x9d8638,0xd4ae5a,0x7c823c}[j%4];
   m.tris.push_back({b-side,b+side,mid+side,nb,nb,nm,{0,0},{1,0},{1,.55f},c,1.f,0.f,MAT_ALPHA_SHRUB});
   m.tris.push_back({b-side,mid+side,mid-side,nb,nm,nm,{0,0},{1,.55f},{0,.55f},c,1.f,0.f,MAT_ALPHA_SHRUB});
   m.tris.push_back({mid-side,mid+side,tip,nm,nm,unit(Y+f),{0,.55f},{1,.55f},{.5f,1},c,1.15f,0.f,MAT_ALPHA_SHRUB});
  }
  shrubMeshes.push_back(move(m));
 }
 // 4 bump-mapped mudbrick house variants (instanced)
 for(int i=0;i<4;i++){
  Mesh m; F size=3.56f,h=size*(.71f+.4f*randf(3*i)),b=size*.5f;
  int wall=(int[]){0xd19865,0xc38b5a,0xe9b779,0xeecc92}[i%4];
  addMeshBox(m,Y*(h*.5f),{size,h,size},wall,MAT_BUMP_WALL);
  addMeshBox(m,Y*(h-.1f),{size+.07f,.14f,size+.08f},0xac673e,MAT_BUMP_WALL);
  for(int k:{-1,1}){
   V pm=Z*((b+.02f)*k);
   addMeshBox(m,pm+Y*.85f,{.81f,1.7f,.07f},0x543528,MAT_BUMP_BARK);
   for(int a:{-1,1}){
    addMeshBox(m,pm+X*(a*.49f)+Y*.87f,{.16f,1.74f,.13f},0x946044,MAT_BUMP_WALL);
    addMeshBox(m,pm+X*(a*.96f)+Y*(h-.57f),{.31f,.36f,.04f},0x563932,MAT_STD);
    addMeshBox(m,X*(k*(b+.02f))+Z*(a*.85f)+Y*(h-.62f),{.05f,.43f,.33f},0x53322a,MAT_STD);
   }
   addMeshBox(m,pm+Y*1.74f,{1.2f,.13f,.22f},0x623c29,MAT_BUMP_BARK);
   for(int a=-3;a<=3;a++)addMeshBox(m,pm+X*(a*.42f)+Y*(h-.23f),{.1f,.12f,.26f},0x734633,MAT_BUMP_BARK);
  }
  houseMeshes.push_back(move(m));
 }
 // 2 cloth-bumped tent variants (instanced)
 for(int v=0;v<2;v++){
  Mesh m; int color=v==0?0x82432c:0x553838;
  for(int k:{-1,1}){
   V b=X*(k*2.35f),c=X*(k*.66f)+Y*1.97f;
   for(int i=-8;i<8;i++){
    V v0=Z*(i*.2f),z0=Z*((i+1)*.2f);
    V n=unit(cross(z0,c-b));if(n.y<0)n=n*-1;
    int colT=(i/2)%3?color:0xdeaf79;
    m.tris.push_back({b+v0,b+z0,c+z0,n,n,n,{0,0},{1,0},{1,1},colT,1.f,0.f,MAT_BUMP_CLOTH});
    m.tris.push_back({b+v0,c+z0,c+v0,n,n,n,{0,0},{1,1},{0,1},colT,1.f,0.f,MAT_BUMP_CLOTH});
   }
   for(int j:{-1,1}){
    V p0=c+Z*(j*1.6f),p1=b+Z*(j*1.6f),p2=b+Z*(j*1.6f)-X*(k*1.7f);
    V n=unit(cross(p1-p0,p2-p0));if(n.z*j<0)n=n*-1;
    m.tris.push_back({p0,p1,p2,n,n,n,{0,0},{1,0},{1,1},color,1.f,0.f,MAT_BUMP_CLOTH});
   }
  }
  m.tris.push_back({V{.66f,1.97f,1.6f},V{-.66f,1.97f,1.6f},V{-.66f,1.97f,-1.6f},Y,Y,Y,{0,0},{1,0},{1,1},color,1.f,0.f,MAT_BUMP_CLOTH});
  m.tris.push_back({V{.66f,1.97f,1.6f},V{-.66f,1.97f,-1.6f},V{.66f,1.97f,-1.6f},Y,Y,Y,{0,0},{1,1},{0,1},color,1.f,0.f,MAT_BUMP_CLOTH});
  tentMeshes.push_back(move(m));
 }
 // Crate cluster (instanced)
 for(int i=0;i<3;i++){
  V b=X*(i*.75f)+Y*.273f;
  addMeshBox(crateMesh,b,{.693f,.54f,.55f},0xa66232,MAT_BUMP_BARK);
  for(int k:{-1,1})addMeshBox(crateMesh,b+X*(k*.215f),{.06f,.562f,.58f},0x512d20,MAT_STD);
  addMeshBox(crateMesh,b+Y*.287f,{.731f,.046f,.58f},0x794027,MAT_BUMP_BARK);
 }
 }
 void drawMesh(const Mesh& m,V pos,F yaw,F scale,F windAmt=0,int seed=0){
 if(dot(pos-eye,fw)<.25f)return;
 F c=cosf(yaw),s=sinf(yaw);
 auto xf=[&](V p){
  F wx=windAmt>0&&p.y>.04f?windAmt*sinf(t*2.f+seed+p.x*5.f)*p.y:0;
  return pos+V{(p.x*c+p.z*s)*scale+wx,p.y*scale,(p.z*c-p.x*s)*scale};
 };
 auto xn=[&](V n){return V{n.x*c+n.z*s,n.y,n.z*c-n.x*s};};
 for(const auto& tr:m.tris){
  V a=xf(tr.a),b=xf(tr.b),cc=xf(tr.c);
  if(tr.mat==MAT_STD){
   V n=xn(tr.na);if(dot(n,eye-a)<0)continue;
   faceN(a,b,cc,n,xn(tr.nb),xn(tr.nc),tr.color,tr.k,tr.spec);
  }else{
   faceShader(a,b,cc,xn(tr.na),xn(tr.nb),xn(tr.nc),tr.ta,tr.tb,tr.tc,tr.color,tr.k,tr.mat,tr.spec);
  }
 }
 }
 void ao(V p,F rx,F rz,int alpha=118){
 V a=proj(p),b=proj(p+X*rx);
 for(int k=1;k<=20;k++){F r=2*PI*k/20;V c=proj(p+V{rx*cosf(r),0,rz*sinf(r)});tri(a,b,c,0,alpha);b=c;}}
 void atmosphere(F evening,F az){
 tw=max(0.f,evening-1);F e=sat(evening);
 sky=mix(rgb(0xffe6b2),rgb(0xffb06a),e);zenith=mix(rgb(0x3f92ae),rgb(0x714d75),e);
 soil=mix(rgb(0xe8b67b),rgb(0xcd8056),e);sun=dir(az);
 light=unit(sun+Y*(1.22-.92*e));sky=mix(sky,rgb(0x876584),tw);zenith=mix(zenith,rgb(0x101f42),tw);soil=mix(soil,rgb(0x574459),tw);haze=mix(sky,rgb(0x9f6757),.31);
 fill(depth.begin(),depth.end(),0);fill(shade.begin(),shade.end(),0);
 V glow=unit(sun+Y*(.34-.21*e));
 for(int y=0;y<rh;y++){V line=fw+up*((rh*.5f-y)/foc)-rt*(rw*.5f/foc);F ang=line.y;
 V base=mix(sky,zenith,sm(ang*1.7));F range=eye.y/max(.001f,-ang);
 V earth=mix(soil,rgb(0x824535),.2f*sm((y-rh*.35f)/rh));earth=mix(earth,haze,.85f*sm(range/48));
 for(int x=0;x<rw;x++){
 V d=line+rt*(x/foc);V c;
 if(ang>=0){F s=max(0.f,dot(unit(d),glow));F b=s*s;b*=b;b*=b;b*=b;b*=b;b*=b;
 c=base+V{74,50,20}*(b*(1-tw));if(s>.9982)c=mix(rgb(0xfff2b4),rgb(0xe6ecff),tw);
 if(tw>.6&&randf(x+y*rw)>.99955)c=c+V{115,130,140}*tw;
 }else{
 V p=eye+d*range;
 F dune=vnoise(p.x*.35f,p.z*.35f);
 F groove=sinf(13*p.z+1.7*sinf(2*p.x)+.4*p.x+dune*3.2f);
 F fade=sat(10/range);
 c=earth+V{1,.8,.6}*((groove*3.8f+(dune-.5f)*7.5f)*fade);
 }
 im[y*rw+x]={(unsigned char)min(255.f,max(0.f,c.x)),(unsigned char)min(255.f,max(0.f,c.y)),(unsigned char)min(255.f,max(0.f,c.z))};
 }}
 }
 void finish(F dark=0){
 int d1=ss,d2=ss*2;
 for(int y=0;y<rh;y++)for(int x=0;x<rw;x++){
 int i=y*rw+x;Pixel &p=im[i];F a=0;
 if(depth[i]==0&&x>d2&&y>d2&&x<rw-d2-1&&y<rh-d2-1){
 int s=(4*shade[i]+2*(shade[i+d1]+shade[i-d1]+shade[i+rw*d1]+shade[i-rw*d1])+shade[i+d2]+shade[i-d2]+shade[i+rw*d2]+shade[i-rw*d2]);
 a=s/4080.f;
 if(x>10*ss&&y>10*ss&&x<rw-10*ss&&y<rh-10*ss){
  int r=4*ss,m=r*rw;
  a=.58f*a+.42f*(shade[i+r]+shade[i-r]+shade[i+m]+shade[i-m]+shade[i+r+m]+shade[i-r+m]+shade[i+r-m]+shade[i-r-m])/2040.f;
 }
 }
 F yy=F(y)/rh,xx=F(x)/rw-.5f;
 F k=(1-.34*xx*xx-.13*sm((yy-.85)*7)-.58*sm((yy-.662)*5.5)-.18*sm((.22-yy)*5))*(1-dark);
 F grain=-randf(i)*2.0f;
 p.r=max(0.f,p.r*k*(1-a)+grain);p.g=max(0.f,p.g*k*(1-a*.93f)+grain);p.b=max(0.f,p.b*k*(1-a*.63f)+grain);
 }
 if(ss==1){out=im;return;}
 int inv=ss*ss;
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
 int r=0,g=0,b=0;
 for(int dy=0;dy<ss;dy++)for(int dx=0;dx<ss;dx++){
 const Pixel &q=im[(y*ss+dy)*rw+(x*ss+dx)];r+=q.r;g+=q.g;b+=q.b;}
 out[y*w+x]={(unsigned char)(r/inv),(unsigned char)(g/inv),(unsigned char)(b/inv)};
 }}
 void palm(V p,F s){
 V top=p+V{.28f,4,0}*s;
 for(int seg=0;seg<5;seg++){
 F f0=seg/5.f,f1=(seg+1)/5.f;
 V p0=mix(p,top,f0)+X*(sinf(f0*PI)*.06f*s),p1=mix(p,top,f1)+X*(sinf(f1*PI)*.06f*s);
 tube(p0,p1,(.155f-.051f*f0)*s,(.155f-.051f*f1)*s,0x845139,18,0,0,MAT_BUMP_BARK);
 }
 for(int i=0;i<11;i++){
  F v=(i+.4f)/12;V a=mix(p,top,v)+X*(sinf(v*PI)*.06f*s);
  V d=dir(i*2.4f);F radius=(.151f-.051f*v)*s;
  tube(a+d*radius,a+d*(radius*1.19f)+Y*.11f*s,.048*s,.022*s,0x684431,7);
 }
 for(int i=0;i<13;i++){F g=i*2.4;V d=dir(g),side=dir(g+1.57);F slope=(i%4)*.43;
 auto leaf=[&](F a){return top+(d*(a*(1.8-.32*slope))+Y*((1.85+slope)*a-2.42*a*a)+X*(.13*sin(t*2.1+i)*a*a))*s;};
 int c=(int[]){0x356953,0x628343,0x244f43,0x80944c}[i%4];
 for(int k=0;k<12;k++){F a=k/12.f,a1=(k+1)/12.f;V v=leaf(a),m=leaf(a1);F l=.31*s*sinf(PI*(a+.07)),l1=.31*s*sinf(PI*(a1+.07));
 V tan0=unit(m-v);
 for(int j:{-1,1}){V e=side*(l*j)+d*(l*.82)-Y*(l*.65),e1=side*(l1*j)+d*(l1*.82)-Y*(l1*.65);
 V n0=unit(cross(tan0,e)*(j==1?1.f:-1.f)+Y*.35f);
 UV u0{a,0},u1{a1,0},u2{a1,1},u3{a,1};
 faceShader(v,m,m+e1,n0,n0,n0,u0,u1,u2,c,j==1?1:.83f,MAT_ALPHA_PALM);
 faceShader(v,m+e1,v+e-d*(l*.22),n0,n0,n0,u0,u2,u3,c,j==1?1:.83f,MAT_ALPHA_PALM);}}
 }
 }
 void house(V p,F size,int i){drawMesh(houseMeshes[i%4],p,0,size/3.56f);}
 void tent(V p,F a,int color){
 drawMesh(tentMeshes[color==0x82432c?0:1],p,a,1.f);
 V r=dir(a+1.57),f=dir(a);
 for(int k:{-1,1}){V b=p+r*(k*2.35),c=p+r*(k*.66)+Y*1.97;
 for(int j:{-1,1}){tube(c+f*(j*1.6),b+f*(j*2.5)+r*(k*.8),.017,.017,0x48312c,10);tube(c+f*(j*1.6),c+f*(j*1.6)-Y*1.97,.052,.06,0x493331,12,0,0,MAT_BUMP_BARK);}}
 }
 void shrub(V p,F s,int seed){
 ao(p,s*.19,s*.105,75);
 drawMesh(shrubMeshes[seed%2],p,seed*.7f,s,.03f,seed);
 }
 void land(int place,V focus={}){
 casting=false;
 // Broken ridgelines with spurs extending into the valley.
 bool makkah=place==4,madinah=place==1;
 for(int layer=0;layer<3;layer++){
  const int N=288,H=12;
  V ridge[N+1][H+1];
  for(int i=0;i<=N;i++){
   F g=(i%N)*2*PI/N;
   F x=cosf(g),z=sinf(g),seed=layer*7+place;
   F summit=fbm2(5*x+seed,5*z+4)+.3f*fbm2(18*x+seed,18*z);
   F top=(2+6.6f*powf(summit,1.5f))*(1.24f-layer*.24f)*(makkah?1.44f:madinah?.63f:1);
   for(int j=0;j<=H;j++){
    F u=j/F(H),rib=fbm2(x*15+seed+u,z*15+u*3);
    F d=42-layer*10-(1-u)*(4+8*rib)-2*sm(u)*rib;
    ridge[i][j]=dir(g)*d+Y*(u*top+1.6f*(rib-.55f)*sinf(u*PI)-.34f);
   }
  }
  for(int i=0;i<N;i++)for(int j=0;j<H;j++){
   V a=ridge[i][j],b=ridge[i+1][j],c=ridge[i+1][j+1],d=ridge[i][j+1];
   int stone=(int[]){0x856478,0x985c4b,0x834b3a}[layer];
   F tone=.8f+.22f*j/H+.075f*randf(i/3);
   auto nrm=[&](int l,int h){
    V dx=ridge[(l+1)%N][h]-ridge[(l+N-1)%N][h],dy=ridge[l][min(H,h+1)]-ridge[l][max(0,h-1)];
    V n=unit(cross(dx,dy));return dot(n,eye-ridge[l][h])<0?n*-1:n;
   };
   quadN(a,b,c,d,nrm(i,j),nrm(i+1,j),nrm(i+1,j+1),nrm(i,j+1),stone,tone);
  }
 }
 casting=true;
 if(madinah){
  // Low courtyard compounds and groves with staggered lanes.
  for(int k:{-1,1})for(int j=0;j<5;j++){
   F z=-12+j*5.7f+k*.82f;
   V p{(4.65f+.65f*randf(j))*k,0,z};
   house(p,3.35f,j+2*k+3);
   box(p+V{-.96f*k,.49f,2.22f},{1.98f,.98f,2.36f},0xb97c4c);
   for(int m=0;m<(j%2==0?2:1);m++)palm(p+V{(-1.89f+2.39f*m)*k,0,1.94f+.78f*randf(j*3+k)},.94f+.55f*randf(j*3+m+k));
   for(int m=0;m<9;m++)shrub(p+V{-2.17f*k,0,m*.54f-1.52f},1.37f,m+5*j);
  }
  for(int i=-5;i<=5;i++)palm({i*1.87f+randf(i)*1.1f,0,-14+3*randf(i)},.7f+.54f*randf(i+23));
 }else if(makkah){
  // Denser hillside quarter, stone foundations, shade awnings.
  for(int k:{-1,1})for(int j=0;j<8;j++){
   F z=-13+3.54f*j+.26f*k+.56f*randf(k*3+j);
   V p{(4.02f+.67f*randf(j+41*k))*k,0,z};
   house(p,3.5f,j+2*k+4);
   V wall=p-X*(1.77f*k);
   box(wall+Y*.84f,{.09,1.68,.9},0x553528);
   for(int l:{-1,1})box(wall+Z*(l*1.15f)+Y*1.47f,{.1,.55,.45},0x513731);
   if((j+2*k+5)%3==1){
    goods(wall-X*(.53f*k)+Z*.51f,.27f*k);continue;
   }
   box(p+Y*.27f,{3.58f,.54f,3.58f},0x81563f);
   if(j%3!=1)house(p+Y*(2.46f+1.4f*randf(3*((j+2*k+4)%4))),3.14f,j+1);
   V a=p-X*(1.78f*k)+Y*2.29f,b=a-X*(1.04f*k)-Y*.43f;
   for(int n=0;n<9;n++){
    V q=Z*(n*.32f-1.44f);
    quad(a+q,b+q,b+q+Z*.32f,a+q+Z*.32f,n%2?(j%2?0x753e30:0x966048):0xdeac72);
   }
   for(int l:{-1,1})tube(b+Z*(1.43f*l),b+Z*(1.43f*l)-Y*1.87f,.034,.04,0x553024,9);
   house(p+X*(3.6f*k)+Y*2.3f,3.62f,j+3);
   box(p+X*(3.6f*k)+Y*1.18f,{3.7f,2.38f,3.7f},0x765141);
  }
  for(int j=-2;j<=2;j++)house({j*3.54f,0,-15},3.5f,j+3);
 }else{
 casting=false;
 for(int k:{-1,1})for(int j=0;j<22;j++){
  F z=j*1.6f-17,b=randf(j*7+k+place*42);
  V p{F(k*(5.32+2*b+(place==3?1:0))),0,z};
  F h=place==2?.25f+b:.84f+2.56f*b;
  for(int l=0;l<3;l++){
   V o=p+X*(k*l*.86f)+Z*(.43f*l);
   auto edge=[&](int i,int r){
    F a=2*PI*(i%13)/13,v=r*.25f;
    return o+dir(a)*((2.36f-1.49f*v)*(.74f+.43f*randf(i%13+19*j+21*l)))+
       Y*(h*v*(.47f+.31f*l+.18f*randf(i%13+37*j))-.13f)+X*(k*v*.78f);
   };
   for(int i=0;i<13;i++)for(int r=0;r<4;r++){
    int hue=(int[]){0x854430,0xb36542,0xa25737,0xc3764b}[r];
    quad(edge(i,r),edge(i+1,r),edge(i+1,r+1),edge(i,r+1),hue);
    if(r==3)face(edge(i,4),edge(i+1,4),o+Y*(h*(.65f+.32f*l))+X*(k*.78f),hue);
   }
  }
 }
 casting=true;
 if(place==2){tent({-4,0,-4},.4,0x82432c);tent({3,0,-6},-.38,0x553838);palm({-2.4,0,-5},1.14);}
 if(place==3||place==5)for(int i=0;i<5;i++)palm({(i%2?1.f:-1.f)*(3.7f+randf(i)),0,-2.9f-i*2},.84+.51*randf(i+61));
 }
 casting=false;
 for(int i=0;i<410;i++){
 V p{(randf(i*73)-.5f)*12,0,(randf(i*37+1)-.5f)*30};if(dot(p-eye,fw)<.25)continue;
 F s=.009+.088*randf(i+17);if(fabs(p.x)<1.65)s*=.24;
 ao(p,s*1.6,s,60);drawMesh(rockMeshes[i%3],p,i*1.1f,s);
 if(!makkah&&i%5==0&&fabs(p.x)>1.6&&vnoise(p.x*.6f,p.z*.6f)>.38)shrub(p,.67+randf(i)*.65,i);
 }
 // Shallow paired impressions in the trail.
 for(int k:{-1,1})for(int j=0;j<38;j++){
  V mark{.62f*k+.126f*(j%2?1:-1)+.21f*sinf(j*.35f),0,j*.57f-14+randf(k)};
  if(dot(mark-eye,fw)>.8f)ao(mark,.054,.13,28+int(16*randf(j)));
 }
 casting=true;
 if(makkah||madinah)for(int i=0;i<3;i++){
  V person{(i%2?1.82f:-1.91f),0,-8.7f+3.3f*i};
  if(dot(person-eye,fw)>4.6f)man(6+i,person,i%2?-1.4f:1.3f,i==2?GREET:REST);
 }
 }
 void letter(V p,V r,V f,F opened){
 // Two leaves hinge around the edge of a fixed page, wax lifts first.
 auto page=[&](F x,F z,F dy=0){return p+r*x+f*z+Y*(dy-.21f*z+.004f*cosf(15*x));};
 quad(page(-.17,-.124),page(.17,-.124),page(.17,.124),page(-.17,.124),0xffe4ab);
 for(int j=-3;j<=3;j++)for(int i=-5;i<=5;i++){
  F z=j*.029f,x=i*.028f;
  if(randf(j*43+i)>.16)tube(page(x,z,.003),page(x+.021,z+.004f*randf(i),.003),.002,.002,0x79512d,5);
 }
 for(int k:{-1,1}){
  F angle=PI*sm((opened-(k==1?.26f:.48f))/(k==1?.54f:.52f));
  auto flap=[&](F x,F z){return page(k*(.17f-x*cosf(angle)),z,
    .006f+.003f*k+x*sinf(angle)+.009f*sinf(x*18)*sinf(angle));};
  for(int i=0;i<10;i++){
   F x=i*.017f;
   quad(flap(x,-.124),flap(x+.017,.124-.248),flap(x+.017,.124),flap(x,.124),k==1?0xf6cf87:0xffdd9b);
  }
  tube(flap(.17,-.124),flap(.17,.124),.004,.004,0xb87d41,10);
 }
 F pull=sm(opened/.26f);
 V wax=page(.219f*pull,-.128f*sm((opened-.14f)/.135f),.021f+.078f*sinf(PI*pull));
 if(pull<1)tube(wax,wax+Y*.017,.039*(1-sm((pull-.88)/.12)),.038*(1-sm((pull-.88)/.12)),0xab3022,22,0,.27f);
 }
 // Blended joint rings for sleeves, trousers and animal necks.
 void sleeve(V a,V b,V c,F ra,F rb,F rc,int ink){
  V axis=unit(c-a),side=unit(cross(axis,abs(axis.x)<.8f?X:Z));
  V old[21],on[21];
  for(int j=0;j<=12;j++){
   F u=j/12.f;
   auto path=[&](F v){return mix(mix(a,b,v),mix(b,c,v),v)+(b-(a+c)*.5f)*(.40f*powf(4*v*(1-v),2));};
   V mid=path(u),tangent=unit(path(u+.001f)-path(u-.001f));
   V e=unit(cross(tangent,side)),d=cross(e,tangent);
   F radius=u<.5f?ra+(rb-ra)*sm(u*2):rb+(rc-rb)*sm(u*2-1);
   V prev,pn,last,ln;
   for(int i=0;i<=20;i++){
    F g=2*PI*i/20;V n=d*cosf(g)+e*sinf(g),v=mid+n*radius;
    if(i&&j)quadN(last,old[i],v,prev,ln,on[i],n,pn,ink);
    if(j){last=old[i];ln=on[i];}old[i]=prev=v;on[i]=pn=n;
   }
  }
 }
 // Wardrobe, leg constraints and action-dependent hands.
 enum Act{REST,WALK,CARRY,READ,SAY,POINT,BOW,SAD,GREET,PRAY,RUN,LOOK,SHOOT,BARE,CAPTIVE,FALL};
 void man(int id,V p,F yaw,int act,F phase=0,F amt=1,F stride=.578f){
 if(dot(p-eye,fw)<.15)return;
 F dist=len(eye-p);
 lod=dist>9?14:dist>4.5?22:32;
 bool walk=act==CAPTIVE||act==WALK||act==RUN||(act==CARRY&&stride>0);
 bool read=act==READ;F step=phase*PI;
 F size=id==0?1.03:.94+.1*randf(id+2);
 V f=dir(yaw),r=dir(yaw+PI*.5);
 int robe[]={0xf2dbb0,0xb45437,0x337476,0xceb78a,0x804333,0xdeb46b,0x507b6e,0xb86741,0xf1d494,0x6d3741,0x546177,0xb57642,0xe2ac69};
 int scarf[]={0x106864,0x533434,0xf1ce8f,0x995433,0x334f5b,0x823431,0x54394c,0x374b5a,0x364f44,0xc78041,0x8f3335,0x5a3336,0x593933};
 int wrap[]={0xffeecb,0xc19b6c,0x904733,0x3f6764,0xe0b26b,0xe8d4a7,0xb88352,0xfdeccd,0x803632,0x942f35,0x513242,0xb25833,0xc17b49};
 int skin=(int[]){0xc07d52,0x945738,0xb9774c,0x7c432e,0xd7986b}[id%5],cloth=robe[id%13],sash=scarf[id%13],turban=wrap[id%13],hair=0x332324;
 F drop=act==FALL?sm((q-.24f)/1.28f):0;
 F stress=(t>79.7f&&t<107.9f)?1:0;
 F relief=(t>142.49f&&t<145.48f)?sm(q/.8f):0;
 F grief=act==SAD||act==CAPTIVE?1:drop;
 F speech=act==SAY?sm(q*5)*sm((1-u)*12)*(.5f+.27f*sinf(25*t)+.21f*sinf(39*t)):0;
 F breath=.006f*sinf(t*(2.25f+.4f*randf(id))+id);
 bool gait=walk&&act!=RUN;
 F sway=walk?.034f*sinf(step-.32f):.009f*sinf(t*1.8f+id);
 F twist=walk?.105f*cosf(step-.22f):.016f*sinf(t*1.4f+id);
 F lean=act==SAD?.25:act==LOOK?.22:act==RUN?.165:walk?.062+.012*cosf(2*step):.045;
 // Lowest just after heel strike, highest over the supporting leg.
 F height=gait?.906f-.018f*cosf(2*step-.69f):.874f-(walk?.034f*powf(cosf(step),2):0);
 lean+=drop*.92f+grief*.055f-relief*.04f;
 if(act==RUN)height=.874f-.026f*cosf(2*step-1.76f);
 height-=.56f*drop;
 V hip=p+Y*(size*(height+breath*.52f))+r*sway;
 V torso=unit(Y+f*lean-r*(sway*.56f));
 auto A=[&](F x,F y,F z){return hip+(r*(x+z*twist*sm(y*2))+torso*y+f*(z-x*twist*sm(y*2)))*size;};
 if(act==FALL){
  // The same shaft flies in, then follows the upper torso into the kneel.
  V anchor=A(.112f,.357f,.115f);
  V shaft=unit(r*.88f+f*.53f+Y*(.095f+.38f*drop));
  V point=anchor+shaft*(1.72f*(1-sat(q/.22f)));
  V tail=point+shaft*.694f;
  tube(point,tail,.012,.011,0x351d12,14);
  tube(point+Y*.008f,tail+Y*.008f,.004,.004,0xdfaa60,8);
  tube(tail-shaft*.158f,tail,.015,.014,0x992e19,12);
  V vane=unit(Y-shaft*dot(shaft,Y));
  for(int k:{-1,1})
   quad(tail-shaft*.145f,tail-shaft*.036f,tail-shaft*.013f+vane*(k*.042f),tail-shaft*.095f+vane*(k*.037f),0xffe6b2);
 }
 V joints[2],ankles[2];
 for(int k:{-1,1}){
 F a=phase+(k==1?0:1);a-=2*floorf(a*.5f);
 F travel=k*.084f,lift=0,pitch=0;
 // The planted contact stays fixed for 60% of a cycle. Rotate about heel, then toe.
 F heelZ=-.076f,toeZ=.175f;
 if(gait){
  F swing=sm((a-1.2f)/.8f);
  travel=stride*(.49f-a+2*swing);
  pitch=.225f*(1-sm(a/.18f))-.63f*sm((a-.86f)/.40f)
        +.855f*sm((a-1.29f)/.665f);
  lift=.064f*sm((a-1.2f)/.23f)*(1-sm((a-1.43f)/.57f));
 }else if(act==RUN){
  F u=sat((a-.72f)/1.28f);
  travel=stride*(.293f-a+2*sm(u));
  lift=.135f*sm(u*2.65f)*(1-sm((u-.35f)/.65f));
  pitch=-.76f*sm((a-.43f)/.54f)*(1-sm((a-1.02f)/.79f))+.09f*(1-sm(a/.14f)+sm((a-1.79f)/.21f));
 }
 V along=f*cosf(pitch)+Y*sinf(pitch),upFoot=Y*cosf(pitch)-f*sinf(pitch);
 F pivot=pitch>0?heelZ:toeZ;
 V base=p+r*(k*(act==RUN?.063f:gait?.078f:.115f))+f*travel+Y*lift;
 V sole=base+(f-along)*pivot,foot=sole+upFoot*.079f;
 V H=hip+r*(k*.098f)+f*(gait?.026f*k*cosf(step):0)+Y*(gait?.002f*k*sinf(step-.4f):0);
 V axis=unit(foot-H);
 F bone=.427f*size;
 V knee=mix(H,foot,.5f)+unit(f-axis*dot(f,axis))*sqrtf(max(.00012f,bone*bone-dot(H-foot,H-foot)*.25f));
 if(act==FALL)knee=mix(knee,p+r*(k*.13f)+f*(.37f+k*.05f)+Y*.1f,drop);
 joints[k>0]=knee;ankles[k>0]=foot;
 int pants=col(rgb(cloth)*.80f);sleeve(H,knee,mix(knee,foot,.81),.094,.095,.058,pants);tube(knee,foot,.081,.05,0x94613c);
 
 tube(mix(knee,foot,.70),mix(knee,foot,.795),.067,.061,sash);
 // Sandal and ankle share a pitched frame so toe-off also bends the knee.
 auto shoe=[&](F x,F y,F z){return sole+r*x+upFoot*y+along*z;};
 for(int i=0;i<28;i++){
  auto rim=[&](int j,F h){F g=2*PI*j/28;return shoe(.065f*sinf(g),h,.0495f+.1255f*cosf(g));};
  quad(rim(i,0),rim(i+1,0),rim(i+1,.026),rim(i,.026),0x49291b);
  face(sole,rim(i,0),rim(i+1,0),0x362319);
  face(sole+upFoot*.026,rim(i,.026),rim(i+1,.026),0x563423);
 }
 tube(shoe(0,.062,-.026),shoe(0,.058,.143),.041,.033,skin,16);
 tube(shoe(0,.061,.062),shoe(0,.061,.101),.044,.041,0x724327,18);
 V contact=base+f*(pitch<-.05f?.135f:0.f);
 ao({contact.x,0,contact.z},.095,.119,int(126-101*sm(lift/.05f)));
 if(walk && a<.92f){
  V heel=base-f*.076f;
  for(int j=0;j<5;j++){
   F age=a/.92f, seed=randf(71*id+j+10*k);
   V pw=heel+r*((seed-.5f)*(.08f+.27f*age))-f*(age*randf(j+id)*.24f)+Y*(.015f+.13f*age*seed);
   V pt=proj(pw); if(pt.z<=0)continue;
   F rad=foc*pt.z*(.022f+.075f*age);
   for(int y=max(0,int(pt.y-rad));y<min(rh,int(pt.y+rad+1));y++)
   for(int x=max(0,int(pt.x-rad));x<min(rw,int(pt.x+rad+1));x++){
    int n=y*rw+x;if(depth[n]!=0)continue;
    F m=sat(1-((x-pt.x)*(x-pt.x)+(y-pt.y)*(y-pt.y))/(rad*rad));
    F v=.33f*m*m*sm(age*6)*(1-sm(age));auto &px=im[n];
    px.r+=(sky.x-px.r)*v;px.g+=(sky.y-px.g)*v;px.b+=(sky.z-px.b)*v;
   }
  }
 }
 }
 int cmat=dist<7.5f?MAT_BUMP_CLOTH:MAT_STD;
 // A continuous garment follows the envelope of both knees and shins.
 const int sides=48;
 V rings[16][sides];
 for(int j=0;j<=15;j++){
  F u=j/15.f,y=hip.y+(.095f-(.442f)*u)*size;
  // Sample each leg independently. Keep a fabric bridge between the two knees.
  F zLeg[2];
  for(int k=0;k<2;k++){
   V a=joints[k],b=ankles[k];
   F d=y-a.y;
   V c=d>0?mix(a,hip,sat(d/(hip.y-a.y))):mix(a,b,sat(-d/(a.y-b.y)));
   zLeg[k]=dot(c-hip,f);
  }
  for(int i=0;i<sides;i++){
   F g=i*2*PI/sides,x=sinf(g),z=cosf(g);
   F fold=1+(.016f+.026f*u)*sinf(10*g+.54f*sinf(4*g+id)+u*.65f*sinf(t*3+id));
   F v=sm(u*1.4f);
   F local=zLeg[0]+(zLeg[1]-zLeg[0])*sm(.5f+x*1.25f);
   F advance=local*.76f+.24f*(z>0?max(zLeg[0],zLeg[1]):min(zLeg[0],zLeg[1]));
   F dz=.021f*u*u*sinf(step*2-u*2+g)+advance*v*.83f+(.18f+.011f*v)*z*fold;
   F ripple=u*u*(.008f*cosf(5*g+t*3)+.023f*x*cosf(step-.65f)+.036f*sm(local*3));
   rings[j][i]=hip+r*((.19f+.073f*v)*x*fold)+f*dz+Y*(max(.04f,y+ripple)-hip.y);
  }
 }
 auto normal=[&](int i,int j){return unit(cross(rings[j][(i+1)%sides]-rings[j][(i+sides-1)%sides],rings[max(0,j-1)][i]-rings[min(15,j+1)][i]));};
 for(int j=0;j<15;j++)for(int i=0;i<sides;i++){
  int k=(i+1)%sides;
  quadN(rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i],normal(i,j),normal(k,j),normal(k,j+1),normal(i,j+1),cloth,j==14?.84f:1.f);
 }
 // Smooth elliptical sections. Width across the shoulders is independent of rib depth.
 auto bodyPoint=[&](F y,F a,F pad=0.f){
  static const V section[]={
   {.187,.181,0},{.187,.181,0},{.188,.179,-.002},{.192,.175,-.003},
   {.201,.171,-.003},{.215,.17,-.002},{.231,.172,-.001},{.244,.173,-.001},
   {.249,.168,-.004},{.239,.151,-.009},{.195,.126,-.011},{.106,.095,-.006},{.099,.089,0}};
  F h=clamp((y-.062f)/.05f,0.f,9.9999f);
  int n=int(h); F u=h-n;
  V b=section[n+1],c=section[n+2];
  V shape=b+(c-b)*sm(u)+(c-section[n])*(.5f*u*(1-u)*(1-u))-(section[n+3]-b)*(.5f*u*u*(1-u));
  return A((shape.x+pad)*sinf(a),y,shape.z+(shape.y+pad)*cosf(a));
 };
 constexpr int rows=32,cols=48;
 V skinPts[rows+1][cols],norm[rows+1][cols];
 for(int j=0;j<=rows;j++)for(int i=0;i<cols;i++)
  skinPts[j][i]=bodyPoint(.062f+.5f*j/rows,2*PI*i/cols);
 for(int j=0;j<=rows;j++)for(int i=0;i<cols;i++)
  norm[j][i]=unit(cross(skinPts[j][(i+1)%cols]-skinPts[j][(i+cols-1)%cols],
                         skinPts[min(rows,j+1)][i]-skinPts[max(0,j-1)][i]));
 for(int j=0;j<rows;j++)for(int i=0;i<cols;i++){
  int h=(i+1)%cols;
  quadN(skinPts[j][i],skinPts[j][h],skinPts[j+1][h],skinPts[j+1][i],
        norm[j][i],norm[j][h],norm[j+1][h],norm[j+1][i],cloth);
 }
 tube(A(0,.05,0),A(0,.124,0),.197,.196,0x694028,max(32,lod),0,.08f);
 box(A(0,.092,.199),{.092,.061,.021},0xda9d49,yaw);
 // Anchor the cloth in the collar, then route over the shoulder.
 auto capePt=[&](int i){
  F u=i/16.f;
  return A(-.109f-.055f*sm(u*4)+.038f*u*sinf(t*3-u*4+id),.553f-.96f*u,
   -.105f-.102f*sm(u*5)-u*(walk?.29f:.112f)+.043f*u*sinf(t*4-u*5+id));
 };
 // Warm up a pinned damped chain per frame for deterministic parallel rendering.
 V strip[18],vel[18]={};
 for(int i=0;i<18;i++)strip[i]=capePt(i);
 for(int tick=-16;tick<=0;tick++){
  for(int i=1;i<18;i++){
   F v=i/17.f;V force=(capePt(i)-strip[i])*.11f-Y*.0015f+
     r*(.0028f*v*sinf((t+tick*.025f)*7+id-v*4))-f*(.0016f*v*(walk?1:.3f));
   vel[i]=vel[i]*.8f+force;strip[i]=strip[i]+vel[i];
  }
  for(int i=3;i<18;i++){
   V d=strip[i]-strip[i-1];strip[i]=strip[i-1]+unit(d)*clamp(len(d),.055f,.071f);
  }
 }
 V cape=capePt(0),cn0=unit(cross(r,capePt(1)-cape));if(dot(cn0,eye-cape)<0)cn0=cn0*-1;
 for(int i=1;i<=16;i++){
 V v=strip[i],vnext=strip[i+1];
 V cn1=unit(cross(r,vnext-cape));if(dot(cn1,eye-v)<0)cn1=cn1*-1;
 auto edge=[&](int n){return r*.067f+f*(.042f*sinf(n*.21f));};
 quadN(cape-edge(i-1),cape+edge(i-1),v+edge(i),v-edge(i),cn0,cn0,cn1,cn1,sash);
 tube(cape-edge(i-1),v-edge(i),.005,.005,sash,6);
 tube(cape+edge(i-1),v+edge(i),.005,.005,sash,6);cape=v;cn0=cn1;}
 // Follow the chest surface from shoulder to belt.
 auto sashPt=[&](F u,F v){
  F y=.484f-.387f*u+.029f*v*(1-sm((u-.72f)/.28f));
  F a=-.76f+1.62f*u+.245f*v;
  F offset=.009f+.003f*cosf(v*3)+.004f*(1-sm((y-.106f)/.062f));
  return bodyPoint(y,a,offset);
 };
 for(int i=0;i<26;i++)for(int j=0;j<8;j++){
  F u=i/26.f,U=(i+1)/26.f,v=j*.25f-1,Vv=v+.25f;
  quad(sashPt(u,v),sashPt(U,v),sashPt(U,Vv),sashPt(u,Vv),sash,j==0||j==7?1.22f:1);
 }
 // Carry the band over the shoulder and join its full width to the tail.
 auto shoulderBand=[&](F u,F v){
  V start=sashPt(0,v),end=capePt(0)+r*(.067f*v);
  V crown=A(-.156f+.064f*v,.606f-.013f*v,.014f);
  return mix(mix(start,crown,u),mix(crown,end,u),u);
 };
 for(int i=0;i<16;i++)for(int j=0;j<8;j++){
  F u=i/16.f,U=(i+1)/16.f,v=j*.25f-1,Vv=v+.25f;
  quad(shoulderBand(u,v),shoulderBand(U,v),shoulderBand(U,Vv),shoulderBand(u,Vv),sash);
 }
 ball(A(0,.541,-.004),.161,.055,.137,sash,yaw,36);
 F headYaw=yaw-.36f*twist+.12*sin(t*1.63+id)+(act==LOOK?.32*sin(q*2.6):0);
 headYaw+=.19f*sinf(2.4f*t+id)*(!walk)+stress*.12f*sinf(4*t+id);
 if(act==SHOOT)headYaw=yaw-.1f;
 V hf=dir(headYaw),hr=dir(headYaw+PI/2);F nod=read?.35:act==SAD?.46:act==PRAY?-.19:act==SAY?.09*sin(q*5):.033*sin(t*2);
 nod+=grief*.14f+.065f*stress-.12f*relief+.065f*sinf(q*5+id)*(act==GREET);
 V hc=A(0,.704,.023)+f*(nod*.095);
 auto B=[&](F x,F y,F z){return hc+(hr*x+Y*(y*cosf(nod)-z*sinf(nod))+hf*(z*cosf(nod)+y*sinf(nod)))*.93f;};
 ball(hc,.142,.19,.151,skin,headYaw,max(26,lod));
 // Facial hair follows the jaw. Vary tip, density, hue and grey streaks per actor.
 hair=(int[]){0x36201c,0x512e21,0x24191a,0x55453b,0x322426,0x633f2c,0x332623,0x45332c,0x2a2021}[id%9];
 F beard=(F[]){.189,.125,.215,.137,.179,.11,.194,.151,.118}[id%9];
 F taper=(F[]){.39,.17,.68,.32,.28,.54}[id%6];
 auto jaw=[&](F a,F v,F bump=0.f){
  F x=sinf(a),z=cosf(a),edge=powf(abs(x),1.6f);
  F base=-.096f-.015f*speech+.059f*edge+.008f*cosf(a*9);
  F y=base-v*beard*(1-.41f*edge)+.005f*v*sinf(a*13);
  F w=1-taper*v*v-.22f*sm((v-.79f)*5)+.014f*sinf(20*a-3*v);
  return B(x*(.144f*w+bump),y,.026f+.075f*v+z*((.147f-.036f*v)*w+bump));
 };
 ball(B(0,-.129,.034),.123,.083,.103,hair,headYaw,24);
 int count=dist<4?128:52;
 for(int i=0;i<count;i++){
  F a=-1.79f+3.58f*i/count,b=-1.79f+3.58f*(i+1)/count;
  F tone=.79f+.36f*randf(811*id+i);
  if((id==3||id==7)&&randf(i+61)>.68f)tone=1.95f;
  for(int l=0;l<6;l++){
   F u=l/6.f,v=(l+1)/6.f;
   quad(jaw(a,u),jaw(b,u),jaw(b,v),jaw(a,v),hair,tone);
  }
  if(dist<6){
   F off=randf(i*21+id)*.004f;
   V prev=jaw(a,.05f,off);
   for(int l=1;l<=5;l++){
    F v=l*.2f;V tip=jaw(a+.032f*sinf(12*v+i+t*.75f),v,off)-Y*(.016f*v*v*randf(i));
    V side=hr*(.0025f*cosf(a))-hf*(.0025f*sinf(a));
    face(prev-side,prev+side,tip,hair,tone*1.25f);prev=tip;
   }
  }
 }
 for(int k:{-1,1}){
  ball(B(.15*k,-.012,0),.028,.044,.028,skin,headYaw,14);
  F blink=1-.975f*powf(max(0.f,cosf(t*1.87f+id)),155);
  // Almond shaped lids with separate sclera, iris, pupil and corneal highlight.
  auto lid=[&](F u,F v){
   F x=k*(.061f+.031f*u),y=.014f+.002f*u+blink*v*(1-u*u);
   return B(x,y,.164f*sqrtf(1-x*x/.02341f)+.009f*(1-u*u));
  };
  for(int i=0;i<16;i++){
   F u=i/8.f-1,v=u+.125f;
   quad(lid(u,-.013),lid(v,-.013),lid(v,.017),lid(u,.017),0xffeed5);
   tube(lid(u,.017),lid(v,.017),.0024,.0024,0x382020,6);
  }
  V center=lid(.025,.001)+hf*.001f+hr*(.004f*sinf(t*2+id))-Y*(.003f*grief);
  if(blink>.18f){
   ball(center,.014,.015*blink,.004,0x44251a,headYaw,16);
   ball(center+hf*.002f,.010,.011*blink,.004,0x905527,headYaw,12);
   ball(center+hf*.005f,.007,.009*blink,.003,0x1c1011,headYaw,12);
   ball(center+hf*.008f-hr*.004f+Y*(.005f*blink),.0036,.0036*blink,.002,0xfff6d9,headYaw,10);
  }
  tube(B(.027*k,.046-.017f*stress+.012f*grief,.16),B(.068*k,.055,.148),.007,.009,hair,10);
  tube(B(.068*k,.055,.148),B(.102*k,.043-.012f*grief+.009f*stress,.119),.009,.003,hair,10);
  tube(B(.002*k,-.047,.173),B(.066*k,-.072,.165),.012,.008,hair,12);
 }
 sleeve(B(0,.034,.149),B(0,-.021,.18),B(0,-.039,.16),.012,.021,.018,skin);
 for(int k:{-1,1})ball(B(k*.015f,-.029,.17),.012,.011,.013,skin,headYaw,12);
 ball(B(0,-.076,.154),.031f+.007f*speech,.0035f+.014f*speech,.007,0x3c1916,headYaw,18);
 for(int k:{-1,1})tube(B(k*.024,-.077,.155),B(k*.045,-.076+.011f*relief-.009f*grief,.148),.004,.002,0x512a20,8);
 if(id!=3){
  // Closed crown and overlapping fabric rolls in head coordinates.
  ball(B(0,.147,0),.17,.124,.17,turban,headYaw,40);
  for(int j=0;j<5;j++){
   auto point=[&](F g,F a){
    F height=.108f+.031f*j+.017f*sinf(g+.22f*j+id*.2f);
    F radius=.193f-.003f*j-.003f*j*j+.024f*cosf(a);
    return B(radius*sinf(g),height+.031f*sinf(a),radius*cosf(g));
   };
   for(int i=0;i<52;i++)for(int h=0;h<10;h++){
    F g=i*2*PI/52,G=(i+1)*2*PI/52,a=h*2*PI/10,b=(h+1)*2*PI/10;
    auto n=[&](F z,F v){return unit(point(z,v)-point(z,v+PI));};
    quadN(point(g,a),point(G,a),point(G,b),point(g,b),n(g,a),n(G,a),n(G,b),n(g,b),j==1?sash:turban,.93f+.07f*cosf(a));
   }
  }
 }else ball(B(0,.082,0),.151,.134,.155,skin,headYaw,max(26,lod));
 F pass=act==CARRY&&t>=22.08f&&t<27.89f?1-sm((q-.79f)/1.3f):0;
 V page=A(0,read?.367:.24,.42)+f*(.28f*pass)+Y*(.091f*pass);
 if(read||act==CARRY)letter(page,r,f,read?amt:0);
 V bow=A(.082,.515,.59);
 F draw=sm(q/.94f)*(1-sm((q-1.57f)/.11f));
 V nock=A(-.098,.516,.40f-.34f*draw);
 for(int k:{-1,1}){
 F swing=walk?-k*cosf(step-.29f):0;
 V shoulder=A(k*.207,.435-.012*k*twist,0),hand=A(k*.261,-.122+.053*swing*swing,.069+(walk?.206*swing:.035*sin(t*2+id)));
 if(read||act==CARRY)hand=page+r*(k*(.168+.11*(read?amt:0)))-Y*.026;
 if(act==CARRY&&pass>0)hand=mix(hand,A(k*.25,.21,.35),sm((pass-.57f)/.4f));
 if(read){
  // Grip the near edge outside the swept area of each leaf.
  F angle=PI*sm((amt-(k==1?.26f:.48f))/(k==1?.54f:.52f));
  F edge=.17f+.174f*max(0.f,-cosf(angle));
  hand=page+r*(k*(edge+.018f))-f*.15f+Y*.055f;
  if(k==1){
   F pull=sm(amt/.26f);
   V seal=page+r*(.219f*pull)-f*.034f+Y*(.072f+.078f*sinf(PI*pull));
   hand=mix(seal,hand,sm((amt-.14f)/.135f));
  }
 }
 if(act==SAY&&k==1)hand=A(.235+.12*sinf(q*3),.32+.14*sin(q*3.4),.37+.08*sinf(q*2));
 if(act==SAY&&k==-1)hand=A(-.24,.09+.11*sin(q*3+id),.29);
 if(act==REST&&id%3==1&&k==1)hand=A(.02,.17+.013f*sinf(t*3),.24);
 if(act==SAD)hand=A(k*.055,.089,.26);
 if(act==CAPTIVE)hand=A(k*.052,.076,.262);
 if(act==FALL)hand=A(k*.255,.025,.28);

 if(act==POINT&&k==1)hand=A(.228,.492+.052*sin(q*2),.577);
 if(act==GREET&&k==1)hand=A(-.04,.411,.243);
 if(act==PRAY)hand=A(k*.156,.418+.024*sin(3*t),.349);
 if(act==LOOK&&k==1)hand=B(.122,.074,.218);
 if(act==SHOOT)hand=k==1?bow:nock;
 V axis=unit(hand-shoulder),hint=r*(k*.55)-Y*.9-f*.47;
 V elbow=mix(shoulder,hand,.49)+unit(hint-axis*dot(axis,hint))*sqrtf(max(.001f,.315f*.315f-dot(hand-shoulder,hand-shoulder)*.25f));
 if(act==RUN){
  F drive=-k*cosf(step-.54f);
  F humerus=-.31f+.65f*drive,forearm=humerus+1.53f+.10f*drive;
  elbow=shoulder+(f*sinf(humerus)-Y*cosf(humerus)+r*(k*.12f))*(.306f*size);
  hand=elbow+(f*sinf(forearm)-Y*cosf(forearm)-r*(k*(.13f+.18f*drive)))*(.288f*size);
 }
 if(act==WALK){
  F upper=.354f*swing-.16f,fore=upper+.38f+.115f*swing;
  elbow=shoulder+(f*sinf(upper)-Y*cosf(upper)+r*(k*.17f))*(.307f*size);
  hand=elbow+(f*sinf(fore)-Y*cosf(fore)+r*(k*.074f))*(.292f*size);
 }
 sleeve(shoulder,elbow,mix(elbow,hand,.72),.108,.083,.063,cloth);
 ball(shoulder,.107,.111,.105,cloth,yaw);
 tube(mix(elbow,hand,.56),hand,.057,.038,skin);
 tube(mix(elbow,hand,.60),mix(elbow,hand,.723),.075,.067,sash);
 if(act==CAPTIVE)tube(mix(elbow,hand,.82),mix(elbow,hand,.96),.059,.055,0x603d24);
 V wrist=hand;
 V palm=unit(hand-elbow);ball(hand,.049,.056,.05,skin,yaw,max(14,lod/2));
 if(read){
  V reach=unit(f-r*(k*.37f));
  for(int i=0;i<4;i++){
   V root=hand+r*((i-1.5f)*.019f*k);
   V joint=root+reach*(.056f-.004f*abs(i-1))+Y*.024f;
   V tip=joint+reach*.033f-Y*.027f;
   tube(root,joint,.012,.011,skin,10);tube(joint,tip,.011,.009,skin,10);
   ball(tip,.009,.009,.009,skin);
  }
  tube(hand,hand-r*(k*.061f)+f*.028f,.021,.013,skin,12);
  continue;
 }
 V side=unit(cross(palm,r));if(len(side)<.4)side=f;
 for(int i=0;i<4;i++){
 V b=hand+side*((i-1.5)*.022),v=b+palm*(.07+.007*sin(i));
 if(read||act==CARRY)v=b+Y*.041-r*(.037*k);
 F grip=act==SHOOT||act==READ||act==CARRY?.038f:.012f+.005f*sinf(t*4+i);
 V joint=mix(b,v,.6f),tip=v-r*(k*grip)+palm*.013f;
 tube(b,joint,.012,.011,skin,9);tube(joint,v,.011,.01,skin,8);tube(v,tip,.01,.008,skin,8);}
 tube(hand,hand-r*(k*.039)+Y*.043,.019,.013,skin,12);
 }
 if(act==SHOOT){
 V string=nock;
 for(int k:{-1,1}){V m=bow+Y*(k*.39)-f*.064,b=bow+Y*(k*.67)-f*.18;
 tube(bow,m,.023,.016,0x562c18);tube(m,b,.016,.008,0x673319);tube(b,string,.004,.004,0xeed6ae,8);}
 V arrow=string+f*amt*6;tube(arrow,arrow+f*.73,.009,.008,0x47251c);tube(arrow+f*.73,arrow+f*.79,.026,0,0x45403b);}
 }
 void camel(V p,F yaw,F phase,int id){
 lod=len(eye-p)>9?14:24;V f=dir(yaw),r=dir(yaw+PI/2);
 int fur=(int[]){0xb8753c,0xcf9255,0x925735}[id%3],trim=id%2?0x9a392b:0x20605a;
 auto a=[&](F x,F y,F z){return p+r*x+Y*(y+.031*sin(phase*PI))+f*z;};
 ball(a(0,1.34,0),.414,.485,.995,fur,yaw,28);ball(a(0,1.72,-.09),.363,.51,.528,fur,yaw,26);
 for(int k:{-1,1})for(int j:{-1,1}){
 F u=fmodf(phase+100+(k==1?1:0)+(j==1?.22:0),2),lift=max(0.f,u-1.f);
 V top=a(.227*k,1.27,j*.611),foot=p+r*(.238*k)+f*(j*.65+.38*(u<1?1-2*u:-cosf(PI*lift)))+Y*(.065+.119*sin(PI*lift));
 V mid=mix(top,foot,.49)+f*(j*(.086f+.155f*sinf(PI*lift)));
 sleeve(top,mid,foot,.151,.074,.047,fur);
 ball(foot+f*.053,.088,.065,.141,0x5b3824,yaw);ao({foot.x,0,foot.z},.16,.14);}
 V neck=a(0,1.34,1.09),head=a(0,2.16+.076*sin(phase*PI),1.49+.057*sinf(phase*PI));
 sleeve(a(0,1.42,.51),neck,head,.302,.19,.105,fur);
 ball(head,.133,.158,.209,fur,yaw,24);ball(head+f*.196-Y*.033,.117,.099,.147,fur,yaw,20);
 for(int k:{-1,1}){ball(head+r*(k*.116)+f*.064+Y*.04,.02,.026,.028,0x221913,yaw,12,.3f);
 tube(head+r*(.082*k)+Y*.091,head+r*(k*.122)+Y*.22-f*.053,.041,.017,fur);
 tube(head+f*.174+r*(k*.125),head-f*.113+r*(k*.134),.013,.013,trim);
 tube(head+f*.174+r*(k*.125),a(k*.4,1.57,.06),.009,.009,0x56361f);
 box(a(k*.383,1.45,-.066),{.169,.729,1.23},trim,yaw);
 for(int h:{-1,1})box(a(k*.394,1.45+.29*h,-.066),{.18,.046,1.24},0xe4b769,yaw);
 box(a(k*.5,1.49,-.06),{.316,.431,.75},0xa46336,yaw);
 for(int m:{-1,1})box(a(k*.505,1.49,-.06+m*.208),{.334,.452,.056},0x533320,yaw);}
 tube(head+f*.178-Y*.126,head+f*.178+Y*.07,.123,.11,trim,20);
 tube(a(0,1.39,-.916),a(.124*sin(phase*PI),.64,-1.094),.036,.02,fur);
 }
 void caravan(F d,int n){
 for(int i=n-1;i>=0;i--){F x=d-i*3.74;camel({x,0,-.53f},1.57,x/.76,i);
 if(i<3)man(9+i,{x+1.338f,0,.604},1.57,WALK,x/.578);}
 }
 void troop(F d,bool back=false){
 for(int i=0;i<9;i++){
 int row=(i+1)/2;F x=i==0?0:(i%2?-.77:.77);F z=d+row*1.46f+(i?.68f*(randf(i*61)-.5f):0);
 F stride=.55f+.058f*randf(123+i);
 V p{x+.51f*(randf(i+31)-.5f),0,z};
 if(back)p.z=-z;
 if(dot(p-eye,fw)>.51)man(i,p,back?0:PI,i==0?CARRY:WALK,-z/stride+.53*i,1,stride);}
 }
 void group(int act,F angle=0){
 for(int i=1;i<=8;i++){F a=-1.13+.322*(i-1);V p=dir(a)*(2.17f+i%2*.51f);man(i,p,PI+a,(i==4&&act==SAY)?GREET:(i==2&&t>87&&t<90)?SAY:(i==6&&t>64&&t<68)?GREET:REST);}
 man(0,{},angle,act);}
 void goods(V p,F a){drawMesh(crateMesh,p,a,1.f);}
 F centerTime=0;
 // Silent visual review. Paired views share the same camera and sun.
 void walkStudy(){
  q=t;u=t/10;
  V p=Z*((t-5)*.99f);
  F angle=t<5?1.5707963f:.63f;
  cam(p+Y*.91f+Z*.04f,angle,.047f,1.93f,1.25f);
  atmosphere(.38f,.88f);land(0);
  man(2,p,0,WALK,t*.99f/.578f);
  finish();
 }
 void review(){
  t=centerTime;q=t;u=0;
  int shot=int(t/2);F v=sm((t-2*shot)*.5f);
  if(shot<2){
   int id=shot==0?0:1;
   cam({0,id==0?1.64f:1.56f,0},-.45f+.92f*v,.046f,1.01f,1.23f);
   atmosphere(.29f,.75f);land(3);man(id,{},0,REST);
  }else if(shot==2){
   V p=Z*(.93f*(t-5));
   cam(p+Y*.9f,1.92f-1.43f*v,.06f,1.92f,1.19f);
   atmosphere(.45f,.62f);land(0);man(2,p,0,WALK,p.z/.578f);
  }else{
   cam({0,1.95f,-4},.13f-.16f*v,.19f-.06f*v,10-2*v,1.05f);
   atmosphere(.32f,.87f);land(shot==3?4:1);
   for(int i=-1;i<2;i++)man(i+2,{i*.68f,0,-4.f+(t-shot*2)*.94f+.55f*i},0,WALK,(t-shot*2)*.94f/.578f+.47f*i);
  }
  finish();
 }
 void shoot(){
 static constexpr F cuts[]={0,4.25,8.28,11.22,16.9,22.08,27.89,31.88,37.88,39.48,43.37,46.4,48.96,52.1,56.58,59.49,61.62,64.49,67.9,71.76,75.4,79.74,81.94,84.75,87.56,89.48,94.02,97.98,100.66,102.62,104.62,108.1,111.38,112.95,116.49,119,122.44,127.49,129.04,132.56,136.35,139.15,142.5,145.48,157.5};
 int s=upper_bound(begin(cuts),end(cuts),centerTime)-cuts-1;
 t=clamp(t,cuts[s],cuts[s+1]);q=t-cuts[s];u=sat(q/(cuts[s+1]-cuts[s]));F v=sm(u)*.72f+.28f*u;
 auto set=[&](V aim,F yaw,F pitch,F range,int loc,F ev,F az=3.85f,F zoom=1.16f){cam(aim,yaw,pitch,range,zoom);atmosphere(ev,az);land(loc);};
 auto road=[&](F yaw,F pitch,F dist,F ev,int loc=0){F d=-2-q*.93;set({0,.88f,d+1.24f},yaw,pitch,dist,loc,ev);troop(d);};
 auto council=[&](F angle,F height,F range,int act,F ev,int loc=3){set({0,1.064,.6},angle,height,range,loc,ev);group(act);};
 auto single=[&](F angle,F height,F range,int act,int loc,F ev){set({0,1.29,0},angle,height,range,loc,ev);man(0,{},.09,act);};
 switch(s){
 case 0:{F d=-1.5-q*.91;set({0,.38f,d+2.93f},.33-.35*v,1.56-.61*v,14-6*v,0,.72);troop(d);break;}
 case 1:road(.29+.27*v,.26-.15*v,6.75-1.48*v,.64);break;
 case 2:road(2.52-.36*v,.35,7.8-1.14*v,.54,3);break;
 case 3:set({0,1.55,-3},.18-.26*v,.52-.22*v,9-3*v,1,.23);troop(-3-q*.65);break;
 case 4:council(2.92+.42*v,.44-.19*v,6.12-.68*v,SAY,.26,1);break;
 case 5:{
  set({0,1.26,.5},.51f-.36f*v,.84f,1.65f-.18f*v,1,.33f);
  man(0,{},0,CARRY,0,1,0);
  // The giver remains outside the picture. Follow the sealed packet into the hands.
  if(q<2.32f){
   F pass=1-sm((q-.79f)/1.3f),back=sm((q-1.39f)/.92f);
   for(int k:{-1,1}){
    V hand{k*.091f,1.081f+.091f*pass,.525f+.28f*pass+.99f*back};
    V cuff=hand+Z*.27f+Y*.036f;
    tube(cuff,cuff+Z*1.24f,.086,.126,0xd9c5a5,22);
    tube(cuff,hand,.055,.041,0xad7349,18);ball(hand,.059,.044,.069,0xad7349);
    for(int i=0;i<4;i++){V tip=hand+X*(i*.021f-.032f);tube(tip,tip-Z*.096f,.012,.009,0xad7349,9);}
   }
  }
  break;}
 case 6:case 7:case 9:case 11:{
 bool close=s==5||s==9||s==11;F open=s==11?sm((q-.06)/2.1):0;
 F hy=close?(s==11?1.31:1.32):1.26;
 V aim{0,hy,s==11?.47f:close?.314f:.03f};
 set(aim,close?(s==11?.32f:.22f)-.38*v:(s==6?.46f:2.47f)+.34*v,close?(s==11?1.06f+.16f*v:.94+.28*v):.17,s==11?1.38f-.13f*v:close?1.79-.13*v:3.22-.58*v,s==5||s==6?1:2,s==7?1.82:.42);
 man(0,{},0,s==11?READ:CARRY,0,open,0);break;}
 case 8:road(1.83,.35,5.65,.72);break;
 case 10:road(3.52+.51*v,.26,6.46-1.21*v,.32);break;
 case 12:council(2.61+.57*v,.34,5.02,READ,.43,2);break;
 case 13:road(.76-.52*v,.72-.35*v,9.9-2.5*v,.59,3);break;
 case 14:council(2.59+.3*v,.31,5.35,SAY,.51);break;
 case 15:case 16:{
  F side=s==15?-1:1;
  set({.075f*side,1.46f,0},side*(.31f-.19f*v),.065f,s==15?1.51f-.17f*v:1.99f,3,.43f,.75f);
  man(0,{},.02,SAY);break;}
 case 17:council(.58-.38*v,.65,6.3-1.12*v,GREET,.55);break;
 case 18:set({0,1,0},.23-.42*v,.65-.4*v,8.1-1.16*v,3,.35);caravan(-1.66+q*1.32,3);break;
 case 19:set({0,1.35,0},-.81+.54*v,.26,3.54-.96*v,3,.4);man(3,{},-.19,LOOK);man(5,{1.18,0,-.66},-.39,REST);break;
 case 20:set({.19,1.16,0},2.36+.37*v,.12,5.33,3,.44);caravan(.19+q*.94,3);man(3,{.62,0,1.63},2.95,REST);break;
 case 21:single(-.44+.29*v,.1,2.42,LOOK,3,.75);break;
 case 22:case 23:set({0,1.24,0},s==22?-.27:.51,.3-.2*v,5.43-1.13*v,3,s==22?.88:1.08);man(0,{},3.34,REST);man(2,{1,0,-.42},3.48,REST);break;
 case 24:{
  set({0,1.38,.63},1.52+.16*v,.12,2.86-.4*v,3,.91);
  man(0,{},0,POINT);man(2,{.17,0,1.26},3.32,SAY);
  man(1,{-.86,0,.67},1.66,LOOK);break;}
 case 25:set({1,1,-.4},-.23+.36*v,.48,8.53-1.32*v,5,1.42);caravan(2+q*1.16,3);break;
 case 26:set({0,1.24,.8},1.12+.43*v,.28,4.82,3,.99);man(0,{},0,POINT);man(1,{.74,0,1.93},3.59,SAY);man(4,{-.69,0,1.71},2.82,REST);break;
 case 27:{F d=-q*2.65f;set({0,.96f,d+.06f},1.97f-.18f*v,.066f,3.84f,3,.88);
 for(int j=0;j<3;j++){
   F stride=.91f+.085f*randf(7+j);
   man(j,{.78f-j*1.05f,0,d+(j==0?0.f:j==1?1.24f:-.98f)},PI,RUN,-d/stride+j*.71f,1,stride);
  }break;}
 case 28:{
  set({-.02,1.35,.31},1.35+.19*v,.04,2.06-.32*v,3,.83,1.04);
  man(2,{},0,SHOOT,0,sat((q-1.59)/.33));break;}
 case 29:{
  // Match direction of the arrow. The merchant drops his staff and sinks to his knees.
  set({.247f,1.04f-.39f*v,0},-.14f+.09f*v,.13f+.18f*v,2.55f,3,.89f,.75f);
  goods({1.04f,0,-.9f},.19f);
  man(11,{},.56f,FALL);
  F turn=sm((q-.27f)/.68f)*1.56f;
  V bottom{-.29f,.036f,.21f};
  tube(bottom,bottom+(Y*cosf(turn)+Z*sinf(turn))*1.32f,.023,.032,0x694329,13);
  break;}
 case 30:{
  F d=1.49f-q*.92f;
  set({0,1,d+.34f},2.91f-.19f*v,.19f,5.51f,1,.31f);
  for(int k:{-1,1}){
   man(k<0?9:10,{k*.39f,0,d},PI,CAPTIVE,q*(.92f/.578f)+k*.34f);
   man(k<0?1:2,{k*1.11f,0,d+.56f},PI,WALK,q*(.92f/.578f)+k*.62f);
  }
  camel({.4f,0,d+2.24f},PI,q*1.21,2);break;}
 case 31:case 33:case 35:case 42:{
 set({0,1.24,0},s==33?-.49+.26*v:s==35?.61-.32*v:.28-.39*v,.085,s==31?4.2-1.02*v:s==35?1.92f+.2f*v:2.83-.43*v,1,s==42?.39:.72);
 man(0,{},0,s==42?PRAY:s==31?REST:SAD);
 for(int j:{-1,1})man(j<0?1:4,{j*.87f,0,-.79},-.13*j,s==42?(j==1?GREET:PRAY):(j==1?SAD:REST));break;}
 case 32:case 34:set({.09,.47,0},.5-.41*v,.41,3.86-.7*v,1,.61);goods({-.76,0,0},.03);man(0,{-.16,0,-1.02},.13,SAD);break;
 case 36:set({0,1.11,0},-.19+.32*v,.25,4.67,4,.49);man(9,{-.55,0,0},1.21,SAY);man(10,{.83,0,.32},-1.47,POINT);man(12,{.18,0,-.78},-.13,REST);break;
 case 37:case 38:case 39:{
 set({0,1.42,0},s==38?-.42+.53*v:s==37?2.85+.62*v:.39-.53*v,.21, s==37?4.46:s==38?3:5,1,s==37?1.41:s==38?.68:.26);
 for(int j=-1;j<=1;j++)man(j+1,{j*.95f,0,-.29f*abs(j)},0,j==0?PRAY:j<0?GREET:REST);break;}
 case 40:set({0,1,0},.02+.15*v,.34,5.5,4,.56);man(9,{-.53,0,0},2.51,POINT);man(10,{.52,0,0},3.67,REST);man(4,{0,0,-1.41},0,SAD);break;
 case 41:road(.09-.21*v,.23,7.05,.86,4);break;
 default:road(.13+.46*v,.72+.51*v,9.4+6*v,1.06,3);
 }
 finish(s==43?.64*sm(q/.67):0);
 }
};
int main(int argc,char**argv){
 if(argc<5)return 2;
 int w=atoi(argv[1]),h=w*16/9,start=atoi(argv[2]),end=atoi(argv[3]),jump=atoi(argv[4]);
 F fps=argc>5?atof(argv[5]):30.f;
 bool blur=argc>6 && atoi(argv[6])==1;
 if(w<9||start<0||jump<=0||fps<=0||end>157.5f*fps)return 2;
 Frame r(w,h,2);
 vector<Pixel> first(w*h);
 for(int i=start;i<end;i+=jump){
  r.centerTime=i/fps;
  r.t=r.centerTime-(blur?.125f/fps:0);if(argc>7 && string(argv[7])=="walk")r.walkStudy();else if(argc>7 && string(argv[7])=="review")r.review();else r.shoot();
  if(blur){
   first.swap(r.out);
   r.t=r.centerTime+.125f/fps;if(argc>7 && string(argv[7])=="walk")r.walkStudy();else if(argc>7 && string(argv[7])=="review")r.review();else r.shoot();
   for(int j=0;j<w*h;j++){
    auto &a=r.out[j],b=first[j];
    a.r=(a.r+b.r+1)/2;a.g=(a.g+b.g+1)/2;a.b=(a.b+b.b+1)/2;
   }
  }
  if(fwrite(r.out.data(),3,w*h,stdout)!=size_t(w*h))return 1;
 }
}
