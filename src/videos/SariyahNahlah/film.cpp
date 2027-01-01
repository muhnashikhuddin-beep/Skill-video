#include<bits/stdc++.h>
using namespace std;
using F=float;
const F PI=3.14159265;
F sat(F x){return clamp(x,0.f,1.f);}
F sm(F x){x=sat(x);return x*x*(3-2*x);}
F randf(int x){unsigned a=x;a=(a^61)^(a>>16);a*=9;a^=a>>4;a*=0x27d4eb2d;a^=a>>15;return (a&65535)/65536.f;}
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
struct Pixel{unsigned char r,g,b;};
struct Frame{
 int w,h; F t,q,u,foc,tw=0; V eye,fw,rt,up,light,haze,zenith,sky,sun,soil; vector<Pixel> im;vector<F> depth;vector<unsigned char> shade;
 bool casting=false; int lod=10;
 Frame(int W,int H):w(W),h(H),im(W*H),depth(W*H),shade(W*H){}
 void cam(V aim,F yaw,F pitch,F r,F zoom=1.16){
 eye=aim+dir(yaw)*(r*cosf(pitch))+Y*(r*sinf(pitch));fw=unit(aim-eye);rt=unit(cross(fw,Y));up=cross(rt,fw);foc=w*zoom;}
 V proj(V p){V a=p-eye;F z=dot(a,fw);if(z<.09)return {0,0,-1};F l=foc/z;return {w*.5f+dot(a,rt)*l,h*.5f-dot(a,up)*l,1/z};}
 void tri(V a,V b,V c,int ink,int shadow=0){
 if(min({a.z,b.z,c.z})<0)return;
 int l=max(0,(int)ceilf(min({a.x,b.x,c.x}))),r=min(w-1,(int)max({a.x,b.x,c.x}));if(l>r)return;
 int top=max(0,(int)ceilf(min({a.y,b.y,c.y}))),bot=min(h-1,(int)max({a.y,b.y,c.y}));if(top>bot)return;
 V d=b-a,e=c-a;F det=d.x*e.y-e.x*d.y;if(fabsf(det)<.0001)return;
 F ax=e.y/det,bx=-d.y/det,ay=-e.x/det,by=d.x/det;
 Pixel color{(unsigned char)(ink>>16),(unsigned char)(ink>>8),(unsigned char)ink};
 for(int y=top;y<=bot;y++){
 F A=ax*(l-a.x)+ay*(y-a.y),B=bx*(l-a.x)+by*(y-a.y);
 for(int x=l,i=y*w+l;x<=r;x++,i++,A+=ax,B+=bx){
 if(A<-.0001||B<-.0001||A+B>1.0001)continue;
 if(shadow){shade[i]=max(int(shade[i]),shadow);continue;}
 F z=a.z+A*d.z+B*e.z;if(z>=depth[i]){im[i]=color;depth[i]=z;}
 }}}
 V floorPt(V p){return proj(p-light*(p.y/light.y));}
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
 void tube(V a,V b,F r,F R,int color,int N=0,F flutes=0){
 if(!N)N=lod;V d=unit(b-a),i=unit(cross(d,abs(d.y)>.92f?X:Y)),j=cross(d,i),p=a+i*r,v=b+i*R;
 for(int l=1;l<=N;l++){F g=2*PI*l/N;V normal=(i*cosf(g)+j*sinf(g))*(1+flutes*(l%2));V x=a+normal*r,y=b+normal*R;
 quad(p,x,y,v,color);face(a,x,p,color);face(b,v,y,color);p=x;v=y;}}
 void ball(V p,F x,F y,F z,int color,F yaw=0,int N=0){
 if(!N)N=lod; V i=dir(yaw+PI/2)*x,j=dir(yaw)*z;
 V previous[33],now[33];int m=max(4,N/2);
 for(int k=0;k<=m;k++){F v=PI*(F(k)/m-.5);V center=p+Y*(y*sinf(v));for(int l=0;l<=N;l++){F g=l*2*PI/N;now[l]=center+(i*cosf(g)+j*sinf(g))*cosf(v);if(k&&l)quad(previous[l-1],previous[l],now[l],now[l-1],color);}copy(now,now+N+1,previous);}}
 void ao(V p,F rx,F rz,int alpha=118){
 V a=proj(p),b=proj(p+X*rx);
 for(int k=1;k<=14;k++){F r=2*PI*k/14;V c=proj(p+V{rx*cosf(r),0,rz*sinf(r)});tri(a,b,c,0,alpha);b=c;}}
 void atmosphere(F evening,F az){
 tw=max(0.f,evening-1);F e=sat(evening);
 sky=mix(rgb(0xffe6b2),rgb(0xffb06a),e);zenith=mix(rgb(0x3f92ae),rgb(0x714d75),e);
 soil=mix(rgb(0xe8b67b),rgb(0xcd8056),e);sun=dir(az);
 light=unit(sun+Y*(1.22-.92*e));sky=mix(sky,rgb(0x876584),tw);zenith=mix(zenith,rgb(0x101f42),tw);soil=mix(soil,rgb(0x574459),tw);haze=mix(sky,rgb(0x9f6757),.31);
 fill(depth.begin(),depth.end(),0);fill(shade.begin(),shade.end(),0);
 V glow=unit(sun+Y*(.34-.21*e));
 for(int y=0;y<h;y++){V line=fw+up*((h*.5-y)/foc)-rt*(w*.5/foc);F ang=line.y;
 V base=mix(sky,zenith,sm(ang*1.7));F range=eye.y/max(.001f,-ang);
 V earth=mix(soil,rgb(0x824535),.2f*sm((y-h*.35)/h));earth=mix(earth,haze,.85f*sm(range/48));
 for(int x=0;x<w;x++){
 V d=line+rt*(x/foc);V c;
 if(ang>=0){F s=max(0.f,dot(unit(d),glow));F b=s*s;b*=b;b*=b;b*=b;b*=b;b*=b;
 c=base+V{74,50,20}*(b*(1-tw));if(s>.9982)c=mix(rgb(0xfff2b4),rgb(0xe6ecff),tw);
 if(tw>.6&&randf(x+y*w)>.99955)c=c+V{115,130,140}*tw;
 }else{
 V p=eye+d*range;F groove=sinf(13*p.z+1.7*sinf(2*p.x)+.4*p.x);
 c=earth+V{1,.8,.6}*(groove*sat(10/range)*3.6f);
 }
 im[y*w+x]={(unsigned char)min(255.f,c.x),(unsigned char)min(255.f,c.y),(unsigned char)min(255.f,c.z)};
 }}
 }
 void finish(F dark=0){
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
 int i=y*w+x;Pixel &p=im[i];F a=0;
 if(depth[i]==0&&x>3&&y>3&&x<w-4&&y<h-4){
 a=(4*shade[i]+shade[i+3]+shade[i-3]+shade[i+w*3]+shade[i-w*3])/2040.f;
 }
 F yy=F(y)/h,xx=F(x)/w-.5;
 F k=(1-.34*xx*xx-.13*sm((yy-.85)*7)-.58*sm((yy-.662)*5.5)-.18*sm((.22-yy)*5))*(1-dark);
 F grain=-randf(i)*2.5;
 p.r=max(0.f,p.r*k*(1-a)+grain);p.g=max(0.f,p.g*k*(1-a*.93f)+grain);p.b=max(0.f,p.b*k*(1-a*.63f)+grain);
 }}
 void palm(V p,F s){
 V top=p+V{.28f,4,0}*s;
 tube(p,top,.155*s,.104*s,0x845139,9);
 for(int i=0;i<14;i++){V a=mix(p,top,i/15.f);tube(a,a+Y*(s*.08),s*.16,s*.18,0x623e2c,7);}
 for(int i=0;i<13;i++){F g=i*2.4;V d=dir(g),side=dir(g+1.57);F slope=(i%4)*.43;
 auto leaf=[&](F a){return top+(d*(a*(1.8-.32*slope))+Y*((1.85+slope)*a-2.42*a*a)+X*(.13*sin(t*2.1+i)*a*a))*s;};
 int c=(int[]){0x356953,0x628343,0x244f43,0x80944c}[i%4];
 for(int k=0;k<8;k++){F a=k*.125;V v=leaf(a),m=leaf(a+.125);F l=.28*s*sinf(PI*(a+.07));
 for(int j:{-1,1}){V e=side*(l*j)+d*(l*.82)-Y*(l*.65);quad(v,m,m+e,v+e-d*(l*.22),c,j==1?1:.83);}}
 }
 }
 void house(V p,F size,int i){
 F h=size*(.71+.4*randf(3*i)),b=size*.5;
 int wall=(int[]){0xd19865,0xc38b5a,0xe9b779,0xeecc92}[i%4];
 box(p+Y*(h*.5),{size,h,size},wall);
 box(p+Y*(h-.1),{size+.07f,.14f,size+.08f},0xac673e);
 for(int k:{-1,1}){
 V m=p+Z*((b+.02)*k);
 box(m+Y*.85,{.81f,1.7f,.07f},0x543528);
 for(int a:{-1,1}){
 box(m+X*(a*.49)+Y*.87,{.16f,1.74f,.13f},0x946044);
 box(m+X*(a*.96)+Y*(h-.57),{.31,.36,.04},0x563932);
 box(p+X*(k*(b+.02))+Z*(a*.85)+Y*(h-.62),{.05,.43,.33},0x53322a);}
 box(m+Y*1.74,{1.2,.13,.22},0x623c29);
 for(int a=-3;a<=3;a++)box(m+X*(a*.42)+Y*(h-.23),{.1,.12,.26},0x734633);
 }}
 void tent(V p,F a,int color){
 V r=dir(a+1.57),f=dir(a);
 for(int k:{-1,1}){
 V b=p+r*(k*2.35),c=p+r*(k*.66)+Y*1.97;
 for(int i=-4;i<4;i++){V v=f*(i*.4),z=f*((i+1)*.4);quad(b+v,b+z,c+z,c+v,i%3?color:0xdeaf79);}
 for(int j:{-1,1}){tube(c+f*(j*1.6),b+f*(j*2.5)+r*(k*.8),.017,.017,0x48312c,5);tube(c+f*(j*1.6),c+f*(j*1.6)-Y*1.97,.052,.06,0x493331,6);
 face(c+f*(j*1.6),b+f*(j*1.6),b+f*(j*1.6)-r*(k*1.7),color);}
 }quad(p+V{0,1.97,0}+r*.66+f*1.6,p+Y*1.97-r*.66+f*1.6,p+Y*1.97-r*.66-f*1.6,p+Y*1.97+r*.66-f*1.6,color);
 }
 void shrub(V p,F s,int seed){
 ao(p,s*.19,s*.105,75);
 for(int j=0;j<22;j++){F a=2.4*j;V f=dir(a),v=dir(a+1.57)*(.021*s),b=p+f*(.068*s);
 V tip=b+(f*(.23*randf(seed+j))+Y*(.11+.23*randf(j+seed*39))+X*(.034*sinf(t*2+j*.62)))*s;
 V m=mix(b,tip,.56)+Y*(.062*s);
 int c=(int[]){0x666331,0x9d8638,0xd4ae5a,0x7c823c}[j%4];quad(b-v,b+v,m+v,m-v,c);face(m-v,m+v,tip,c,1.21);}
 }
 void land(int place,V focus={}){
 casting=false;
 // stratified mountain walls and foothills
 for(int layer=0;layer<3;layer++){
 F dist=46-layer*12;
 auto point=[&](int i,int j){
 F angle=i*(2*PI/70);F top=2.3+randf((i%70)+layer*139+place*87)*4+2.6*cosf(5*angle+place);
 F m=(layer==0?1.43:layer==1?1:.53);
 return dir(angle)*(dist+(j==1?-2.8:j==0?-6.3:0))+Y*(j==0?-.25:j==1?top*.57*m:top*m);};
 for(int i=0;i<70;i++)for(int j=0;j<2;j++){
 V a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),e=point(i,j+1);
 int ink=(int[]){0x946779,0xa35d45,0xb96940}[layer];face(a,b,c,ink,.88);face(a,c,e,ink,1.05);}
 }
 if(place==1||place==4){
 casting=true;
 for(int k:{-1,1})for(int j=0;j<6;j++){
 V p{4.5f*k,0,j*4.f-11};if(dot(p-eye,fw)>2)house(p,3.56,j+(k+1)*2+place);}
 for(int k:{-1,1})for(int j:{-8,-2,6}){V p{2.52f*k,0,F(j+k)};if(dot(p-eye,fw)>1.7)palm(p,.96+randf(j)*.44);}
 for(int j=-2;j<=2;j++)house({j*3.9f,0,-15},3.5,j+4);
 }else{
 for(int k:{-1,1})for(int j=0;j<18;j++){
 F z=j*1.95-17;F b=randf(j*7+k+place*42);
 V p{F(k*(4.8+2.4*b+(place==3?1:0))),0,z};
 if(dot(p-eye,fw)<1.7)continue;
 F height=place==2?.26+b*1.12:.58+3.45*b;
 for(int a=0;a<3;a++)tube(p+Y*(a*height*.31),p+Y*((a+1)*height*.31),2.25-a*.39,1.98-a*.42,(int[]){0xb56641,0x995137,0xc97846}[a],7);
 }
 casting=true;
 if(place==2){tent({-4,0,-4},.4,0x82432c);tent({3,0,-6},-.38,0x553838);palm({-2.4,0,-5},1.14);}
 if(place==3||place==5)for(int i=0;i<5;i++)palm({(i%2?1.f:-1.f)*(3.7f+randf(i)),0,-2.9f-i*2},.84+.51*randf(i+61));
 }
 casting=false;
 for(int i=0;i<410;i++){
 V p{(randf(i*73)-.5f)*12,0,(randf(i*37+1)-.5f)*30};if(dot(p-eye,fw)<.25)continue;
 F s=.009+.088*randf(i+17);if(fabs(p.x)<1.65)s*=.24;
 ao(p,s*1.6,s,60);ball(p,s,s*.6,s*.76,i%2?0xc58a59:0xa8714b,i,5);
 if(i%7==0&&fabs(p.x)>1.42)shrub(p,.67+randf(i)*.65,i);
 }
 casting=true;
 }
 void letter(V p,V r,V f,F opened){
 F x=.185+.126*opened,z=.117+.086*opened;
 auto Q=[&](F i,F j,F y=0){return p+r*i+f*j+Y*(y+.002*sin(i*17+q*2)*opened-.42*j*opened);};
 quad(Q(-x,-z),Q(x,-z),Q(x,z),Q(-x,z),0xffe0a2);
 for(int k:{-1,1})tube(Q(-x,k*z),Q(x,k*z),.011,.011,0xce9652,10);
 if(opened<.5){tube(p-f*z,p+f*z,.008,.008,0x744129,8);tube(p+Y*.008,p+Y*.026,.044,.04,0x9e2820,13);}
 else for(int j=-3;j<4;j++)for(int i=-5;i<6;i++)if(randf(i*49+j)>.25){
 F a=i*.044,b=j*.036;tube(Q(a,b,.004),Q(a+.035,b+.009*randf(i),.004),.003,.003,0x644029,4);}
 }
 // Wardrobe, leg constraints and action-dependent hands.
 enum Act{REST,WALK,CARRY,READ,SAY,POINT,BOW,SAD,GREET,PRAY,RUN,LOOK,SHOOT,BARE};
 void man(int id,V p,F yaw,int act,F phase=0,F amt=1){
 if(dot(p-eye,fw)<.15)return;
 lod=len(eye-p)>6?7:12;
 bool walk=act==WALK||act==RUN||act==CARRY;
 bool read=act==READ;F step=phase*PI;
 F size=id==0?1.03:.94+.1*randf(id+2);
 V f=dir(yaw),r=dir(yaw+PI*.5);
 int robe[]={0xf2dbb0,0xb45437,0x337476,0xceb78a,0x804333,0xdeb46b,0x507b6e,0xb86741,0xf1d494,0x6d3741,0x546177,0xb57642,0xe2ac69};
 int scarf[]={0x106864,0x533434,0xf1ce8f,0x995433,0x334f5b,0x823431,0x54394c,0x374b5a,0x364f44,0xc78041,0x8f3335,0x5a3336,0x593933};
 int wrap[]={0xffeecb,0xc19b6c,0x904733,0x3f6764,0xe0b26b,0xe8d4a7,0xb88352,0xfdeccd,0x803632,0x942f35,0x513242,0xb25833,0xc17b49};
 int skin=(int[]){0xc07d52,0x945738,0xb9774c,0x7c432e,0xd7986b}[id%5],cloth=robe[id%13],sash=scarf[id%13],turban=wrap[id%13],hair=0x332324;
 F breath=.008*sin(t*3.3+id),sway=walk?.027*sin(step):.008*sin(t*1.8+id);
 F lean=act==SAD?.25:act==LOOK?.22:act==RUN?.28:walk?.105:.045;
 V hip=p+Y*(size*(.882+breath-(walk?.027*abs(cosf(step)):0)))+r*sway;
 V torso=unit(Y+f*lean);
 auto A=[&](F x,F y,F z){return hip+(r*x+torso*y+f*z)*size;};
 for(int k:{-1,1}){
 F a=fmodf(phase+(k==1?0:1)+100,2),s=max(0.f,a-1.f);
 F reach=act==RUN?.35:.238,travel=walk?reach*(a<=1?1-2*a:-cosf(PI*s)):k*.084;
 F lift=walk?(act==RUN?.172:.109)*sinf(PI*s):0;
 V foot=p+r*(k*.115)+f*travel+Y*(.079+lift);
 V H=hip+r*(k*.105),axis=unit(foot-H);
 V knee=mix(H,foot,.5)+unit(f-axis*dot(f,axis))*sqrtf(max(.001f,.427f*.427f*size*size-dot(H-foot,H-foot)*.25f));
 tube(H,knee,.106,.091,cloth);tube(knee,foot,.081,.05,0x94613c);
 tube(knee,mix(knee,foot,.72),.088,.061,cloth);
 tube(mix(knee,foot,.57),mix(knee,foot,.68),.081,.07,sash);
 ball(foot+f*.046-Y*.052,.071,.027,.157,0x43291e,yaw);
 ball(foot+f*.049-Y*.021,.062,.035,.125,skin,yaw);
 tube(foot+f*.064-Y*.008,foot+f*.112-Y*.008,.042,.04,0x643820,10);
 ao({foot.x,0,foot.z},.16,.127,lift>.04?38:126);
 }
 tube(A(0,-.388,.031),A(0,.095,0),.291,.172,cloth,20,.069);
 tube(A(0,.056,0),A(0,.45,0),.18,.238,cloth,18,.046);
 tube(A(0,.446,0),A(0,.567,0),.238,.09,cloth,18);
 tube(A(0,.05,0),A(0,.124,0),.197,.196,0x694028,18);
 box(A(0,.092,.199),{.092,.061,.021},0xda9d49,yaw);
 V cape=A(-.196,.47,-.071);
 for(int i=1;i<=9;i++){
 V v=A(-.193-.055*sin(i*.29),.47-i*.092,-.106-i*(walk?.07:.032)+.042*sinf(3*t-i*.66+id));
 quad(cape-r*.067,cape+r*.067,v+r*.067,v-r*.067,sash);cape=v;}
 tube(A(-.16,.49,.16),A(.126,.27,.158),.065,.061,sash,10);
 tube(A(.126,.27,.158),A(.174,.129,.048),.062,.054,sash);
 tube(A(0,.5,0),A(0,.573,0),.191,.147,sash,15);
 F headYaw=yaw+.12*sin(t*1.63+id)+(act==LOOK?.32*sin(q*2.6):0);
 V hf=dir(headYaw),hr=dir(headYaw+PI/2);F nod=read?.35:act==SAD?.46:act==PRAY?-.19:act==SAY?.09*sin(q*5):.033*sin(t*2);
 V hc=A(0,.704,.023)+f*(nod*.095);
 auto B=[&](F x,F y,F z){return hc+hr*x+Y*(y*cosf(nod)-z*sinf(nod))+hf*(z*cosf(nod)+y*sinf(nod));};
 ball(hc,.153,.2,.163,skin,headYaw,16);
 ball(B(0,-.102,.037),.146,.126,.15,hair,headYaw,14);
 ball(B(0,-.152,.085),.104,.101,.102,hair,headYaw,12);
 for(int k:{-1,1}){
 ball(B(.15*k,-.012,0),.028,.044,.028,skin,headYaw,8);
 ball(B(.062*k,.014,.149),.017,.016-.013*powf(max(0.f,cosf(t*2.7+id)),110),.012,0x291a1a,headYaw,8);
 tube(B(.03*k,.047,.156),B(.094*k,.053,.124),.009,.008,hair,7);}
 ball(B(0,-.017,.162),.028,.039,.031,skin,headYaw,9);
 if(id!=3){
 ball(B(0,.143,0),.206,.133,.205,turban,headYaw,16);
 for(int i=0;i<3;i++){
 V m=B(0,.094+i*.038,0),v=unit(Y+hr*(i==1?.17:-.12));
 tube(m-v*.025,m+v*.026,.204-i*.004,.21-i*.005,i==1?sash:turban,18);}
 }else ball(B(0,.082,0),.151,.134,.155,skin,headYaw,16);
 V page=A(0,read?.367:.24,.42);
 if(read||act==CARRY)letter(page,r,f,read?amt:0);
 V bow=A(.04,.39,.514);
 for(int k:{-1,1}){
 V shoulder=A(k*.207,.435,0),hand=A(k*.261,-.115,.093+(walk?.228*k*sinf(step):.035*sin(t*2+id)));
 if(read||act==CARRY)hand=page+r*(k*(.168+.11*(read?amt:0)))-Y*.026;
 if(act==SAY&&k==1)hand=A(.253,.32+.121*sin(q*4),.417);
 if(act==POINT&&k==1)hand=A(.228,.492+.052*sin(q*2),.577);
 if(act==GREET&&k==1)hand=A(-.04,.411,.243);
 if(act==PRAY)hand=A(k*.156,.418+.024*sin(3*t),.349);
 if(act==LOOK&&k==1)hand=B(.122,.074,.218);
 if(act==SHOOT)hand=k==1?bow:A(-.13,.51,.059+.405*amt);
 V axis=unit(hand-shoulder),hint=r*(k*.55)-Y*.9-f*.47;
 V elbow=mix(shoulder,hand,.49)+unit(hint-axis*dot(axis,hint))*sqrtf(max(.001f,.315f*.315f-dot(hand-shoulder,hand-shoulder)*.25f));
 ball(shoulder,.105,.114,.108,cloth,yaw);tube(shoulder,elbow,.112,.082,cloth);ball(elbow,.086,.088,.09,cloth,yaw);
 tube(elbow,hand,.068,.038,skin);tube(elbow,mix(elbow,hand,.704),.09,.066,cloth);
 tube(mix(elbow,hand,.595),mix(elbow,hand,.716),.081,.074,sash);
 V palm=unit(hand-elbow);ball(hand,.049,.056,.05,skin,yaw,9);
 V side=unit(cross(palm,r));if(len(side)<.4)side=f;
 for(int i=0;i<4;i++){
 V b=hand+side*((i-1.5)*.022),v=b+palm*(.07+.007*sin(i));
 if(read||act==CARRY)v=b+Y*.041-r*(.037*k);
 tube(b,v,.012,.011,skin,6);tube(v,v-r*(k*.018)+palm*.016,.011,.009,skin,6);}
 tube(hand,hand-r*(k*.039)+Y*.043,.019,.013,skin,7);
 }
 if(act==SHOOT){
 V string=A(-.13,.51,.059+.405*amt);
 for(int k:{-1,1}){V m=bow+Y*(k*.39)-f*.064,b=bow+Y*(k*.67)-f*.18;
 tube(bow,m,.023,.016,0x562c18);tube(m,b,.016,.008,0x673319);tube(b,string,.004,.004,0xeed6ae,5);}
 V arrow=string+f*amt*4;tube(arrow,arrow+f*.73,.009,.008,0x47251c);tube(arrow+f*.73,arrow+f*.79,.026,0,0x45403b);}
 }
 void camel(V p,F yaw,F phase,int id){
 lod=9;V f=dir(yaw),r=dir(yaw+PI/2);
 int fur=(int[]){0xb8753c,0xcf9255,0x925735}[id%3],trim=id%2?0x9a392b:0x20605a;
 auto a=[&](F x,F y,F z){return p+r*x+Y*(y+.031*sin(phase*PI))+f*z;};
 ball(a(0,1.34,0),.414,.485,.995,fur,yaw,16);ball(a(0,1.72,-.09),.363,.51,.528,fur,yaw,15);
 for(int k:{-1,1})for(int j:{-1,1}){
 F u=fmodf(phase+100+(k==1?1:0)+(j==1?.22:0),2),lift=max(0.f,u-1.f);
 V top=a(.227*k,1.27,j*.611),foot=p+r*(.238*k)+f*(j*.65+.38*(u<1?1-2*u:-cosf(PI*lift)))+Y*(.065+.119*sin(PI*lift));
 V mid=mix(top,foot,.49)+f*(j*.128);
 tube(top,mid,.159,.077,fur);ball(mid,.092,.115,.094,fur);tube(mid,foot,.068,.049,fur);
 ball(foot+f*.053,.088,.065,.141,0x5b3824,yaw);ao({foot.x,0,foot.z},.16,.14);}
 V neck=a(0,1.32,1.05),head=a(0,2.16+.076*sin(phase*PI),1.49);
 tube(a(0,1.42,.51),neck,.34,.203,fur);ball(neck,.211,.21,.211,fur);tube(neck,head,.193,.123,fur);
 ball(head,.133,.158,.209,fur,yaw,14);ball(head+f*.196-Y*.033,.117,.099,.147,fur,yaw,12);
 for(int k:{-1,1}){ball(head+r*(k*.116)+f*.064+Y*.04,.02,.026,.028,0x221913);
 tube(head+r*(.082*k)+Y*.091,head+r*(k*.122)+Y*.22-f*.053,.041,.017,fur);
 tube(head+f*.174+r*(k*.125),head-f*.113+r*(k*.134),.013,.013,trim);
 tube(head+f*.174+r*(k*.125),a(k*.4,1.57,.06),.009,.009,0x56361f);
 box(a(k*.383,1.45,-.066),{.169,.729,1.23},trim,yaw);
 for(int h:{-1,1})box(a(k*.394,1.45+.29*h,-.066),{.18,.046,1.24},0xe4b769,yaw);
 box(a(k*.5,1.49,-.06),{.316,.431,.75},0xa46336,yaw);
 for(int m:{-1,1})box(a(k*.505,1.49,-.06+m*.208),{.334,.452,.056},0x533320,yaw);}
 tube(head+f*.178-Y*.126,head+f*.178+Y*.07,.123,.11,trim,12);
 tube(a(0,1.39,-.916),a(.124*sin(phase*PI),.64,-1.094),.036,.02,fur);
 }
 void caravan(F d,int n){
 for(int i=n-1;i>=0;i--){F x=d-i*3.74;camel({x,0,-.53f},1.57,x/.76,i);
 if(i<3)man(9+i,{x+1.338f,0,.604},1.57,WALK,x/.476);}
 }
 void troop(F d,bool back=false){
 for(int i=0;i<9;i++){
 int row=(i+1)/2;F x=i==0?0:(i%2?-.77:.77);F z=d+row*1.48;
 V p{x+.087f*sinf(z*1.35+i),0,z};
 if(back)p.z=-z;
 if(dot(p-eye,fw)>.51)man(i,p,back?0:PI,i==0?CARRY:WALK,-z/.476+.53*i);}
 }
 void group(int act,F angle=0){
 for(int i=1;i<=8;i++){F a=-1.13+.322*(i-1);V p=dir(a)*(2.17f+i%2*.51f);man(i,p,PI+a,act==SAY&&i==4?GREET:REST);}
 man(0,{},angle,act);}
 void goods(V p,F a){
 for(int i=0;i<3;i++){
 V b=p+X*(i*.75)+Y*.273;box(b,{.693,.54,.55},0xa66232,a);
 for(int k:{-1,1})box(b+dir(a+PI/2)*(k*.215),{.06,.562,.58},0x512d20,a);
 box(b+Y*.287,{.731,.046,.58},0x794027,a);}
 }
 void shoot(){
 F cuts[]={0,4.25,8.28,11.22,16.9,22.08,27.89,31.88,37.88,39.48,43.37,46.4,48.96,52.1,56.58,59.49,61.62,64.49,67.9,71.76,75.4,79.74,81.94,84.75,87.56,89.48,94.02,97.98,100.66,102.62,104.62,108.1,111.38,112.95,116.49,119,122.44,127.49,129.04,132.56,136.35,139.15,142.5,145.48,157.5};
 int s=upper_bound(begin(cuts),end(cuts),t)-cuts-1;q=t-cuts[s];u=sat(q/(cuts[s+1]-cuts[s]));F v=sm(u);
 auto set=[&](V aim,F yaw,F pitch,F range,int loc,F ev,F az=3.85f,F zoom=1.16f){cam(aim,yaw,pitch,range,zoom);atmosphere(ev,az);land(loc);};
 auto road=[&](F yaw,F pitch,F dist,F ev,int loc=0){F d=-2-q*.93;set({0,.88f,d+1.24f},yaw,pitch,dist,loc,ev);troop(d);};
 auto council=[&](F angle,F height,F range,int act,F ev,int loc=3){set({0,1.064,.6},angle,height,range,loc,ev);group(act);};
 auto single=[&](F angle,F height,F range,int act,int loc,F ev){set({0,1.29,0},angle,height,range,loc,ev);man(0,{},.09,act);};
 switch(s){
 case 0:{F d=-1.5-q*.91;set({0,.38f,d+2.93f},.33-.35*v,1.56-.61*v,14-6*v,0,.72);troop(d);break;}
 case 1:road(.29+.27*v,.26-.15*v,6.3-1.9*v,.64);break;
 case 2:road(2.52-.36*v,.35,7.8-1.14*v,.54,3);break;
 case 3:set({0,1.55,-3},.18-.26*v,.52-.22*v,9-3*v,1,.23);troop(-3-q*.65);break;
 case 4:council(2.92+.42*v,.44-.19*v,6.12-.68*v,SAY,.26,1);break;
 case 5:case 6:case 7:case 9:case 11:{
 bool close=s==5||s==9||s==11;F open=s==11?sm((q-.22)/1.13):0;
 F hy=close?(s==11?1.31:1.17):1.26;
 V aim{0,hy,close?.422f:.03f};
 set(aim,close?(s==11?1.91f:.22f)-.38*v:(s==6?.46f:2.47f)+.34*v,close?(s==11?1.42:.94+.28*v):.17,close?1.34-.36*v:3.22-.58*v,s==5||s==6?1:2,s==7?1.82:.42);
 man(0,{},0,s==11?READ:CARRY,0,open);break;}
 case 8:road(1.83,.35,5.65,.72);break;
 case 10:road(3.52+.51*v,.26,6.46-1.21*v,.32);break;
 case 12:council(2.61+.57*v,.34,5.02,READ,.43,2);break;
 case 13:road(.76-.52*v,.72-.35*v,9.9-2.5*v,.59,3);break;
 case 14:council(2.59+.3*v,.31,5.35,SAY,.51);break;
 case 15:case 16:single((s==15?-.56:.61)+.26*v,.09,2.66-.31*v,SAY,3,.52);break;
 case 17:council(.58-.38*v,.65,6.3-1.12*v,GREET,.55);break;
 case 18:set({0,1,0},.23-.42*v,.65-.4*v,8.1-1.16*v,3,.35);caravan(-1.66+q*1.32,3);break;
 case 19:set({0,1.35,0},-.81+.54*v,.26,3.54-.96*v,3,.4);man(3,{},-.19,LOOK);man(5,{1.18,0,-.66},-.39,REST);break;
 case 20:set({.19,1.16,0},2.36+.37*v,.12,5.33,3,.44);caravan(.19+q*.94,3);man(3,{.62,0,1.63},2.95,REST);break;
 case 21:single(-.44+.29*v,.1,2.42,LOOK,3,.75);break;
 case 22:case 23:set({0,1.24,0},s==22?-.27:.51,.3-.2*v,5.43-1.13*v,3,s==22?.88:1.08);man(0,{},3.34,REST);man(2,{1,0,-.42},3.48,REST);break;
 case 24:council(2.18+.33*v,.39,5.82,SAY,.93);break;
 case 25:set({1,1,-.4},-.23+.36*v,.48,8.53-1.32*v,5,1.42);caravan(2+q*1.16,3);break;
 case 26:set({0,1.24,.8},1.12+.43*v,.28,4.82,3,.99);man(0,{},0,POINT);man(1,{.74,0,1.93},3.59,SAY);man(4,{-.69,0,1.71},2.82,REST);break;
 case 27:{F d=-q*1.84;set({0,.9f,d},2.65-.41*v,.21,5.28,3,.88);
 for(int j=0;j<4;j++)man(j,{(j-1.43f)*.95f,0,d+j*.62f},PI,RUN,q*2.63+j*.62);break;}
 case 28:set({.06,1.31,.1},1.22+.26*v,.076,2.7,3,.88);man(2,{},0,SHOOT,0,sm((q-1.54)/.24));break;
 case 29:{set({0,.48,0},.6,.58,2.83-.59*v,3,.97);
 F k=sm(q/.82);ball({.28f-.43f*k,.21f+1.4f*(1-k),0},.217,.14,.222,0x983a29,q);ao({-.16,0,0},.23,.23);tube({-.74,.027,.45},{.21,.017,.37},.018,.012,0x472517);goods({.7,0,-.87},0);break;}
 case 30:set({0,1,0},-.38+.35*v,.45,7.53,1,.31);for(int j=0;j<4;j++)man((int[]){0,9,10,5}[j],{j*.41f-.79f,0,1.69f-q*.92f+j*.69f},PI,WALK,q*1.93+j);camel({1.1f,0,4-q*.92f},PI,q*1.21,2);break;
 case 31:case 33:case 35:case 42:{
 set({0,1.24,0},s==33?-.42+.31*v:.28-.39*v,.085,s==31?4.2-1.02*v:2.83-.43*v,1,s==42?.39:.72);
 man(0,{},0,s==42?PRAY:s==31?REST:SAD);
 for(int j:{-1,1})man(j<0?1:4,{j*.87f,0,-.79},-.13*j,s==42?GREET:SAD);break;}
 case 32:case 34:set({.09,.47,0},.5-.41*v,.41,3.86-.7*v,1,.61);goods({-.76,0,0},.03);man(0,{-.16,0,-1.02},.13,SAD);break;
 case 36:set({0,1.11,0},-.79+.62*v,.25,4.67,4,.49);man(9,{-.55,0,0},1.21,SAY);man(10,{.83,0,.32},-1.47,POINT);man(12,{.18,0,-.78},-.13,REST);break;
 case 37:case 38:case 39:{
 set({0,1.42,0},s==38?-.42+.53*v:s==37?2.85+.62*v:.39-.53*v,.21, s==37?4.46:s==38?3:5,1,s==37?1.41:s==38?.68:.26);
 for(int j=-1;j<=1;j++)man(j+1,{j*.95f,0,-.29f*abs(j)},0,j==0?PRAY:GREET);break;}
 case 40:set({0,1,0},.04+.22*v,.34,5.5,4,.56);man(9,{-.53,0,0},2.51,POINT);man(10,{.52,0,0},3.67,REST);man(4,{0,0,-1.41},0,SAD);break;
 case 41:road(.42,.23,6.11,.86,4);break;
 default:road(.13+.46*v,.72+.51*v,9.4+6*v,1.06,3);
 }
 finish(s==43?.64*sm(q/.67):0);
 }
};
int main(int argc,char**argv){int w=atoi(argv[1]),h=w*16/9,start=atoi(argv[2]),end=atoi(argv[3]),jump=atoi(argv[4]);Frame r(w,h);for(int i=start;i<end;i+=jump){r.t=i/30.f;r.shoot();fwrite(r.im.data(),3,w*h,stdout);}}
