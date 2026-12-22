/* Oud Amore bottle renderer. Every pixel of the bottle is ray traced in a fragment shader:
   light bends into the glass, through the perfume and out of the back. No libraries. */
(() => {
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const VERT = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;

const COMMON = `
uniform sampler2D uSmoke,uAtlas;uniform vec2 uScreen;
uniform vec4 uT[4];uniform vec2 uTw[4];
vec3 tone(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
// what sits behind the bottle: smoke and the big lettering. px has y down.
vec3 bgAt(vec2 px,float lod){
 vec3 c=texture(uSmoke,vec2(px.x/uScreen.x,1.-px.y/uScreen.y)).rgb;
 for(int i=0;i<4;i++){ if(uTw[i].y<.004)continue;
  vec2 q=(px-uT[i].xy)/uT[i].zw; if(abs(q.x)>1.||abs(q.y)>1.)continue;
  vec2 uv=vec2((q.x*.5+.5)*uTw[i].x,(float(i)+q.y*.5+.5)*.25);
  vec4 t=textureLod(uAtlas,uv,lod); c=mix(c,t.rgb/max(t.a,.001)*t.rgb/max(t.a,.001),t.a*uTw[i].y);
 } return c;}
`;

const SMOKE = HEAD + `
in vec2 v;out vec4 o;uniform float uTime,uMood,uScroll,uIntro,uAspect;uniform vec2 uPtr;uniform vec4 uHalo;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){
 vec2 p=vec2((v.x-.5)*uAspect,v.y-.5);
 vec2 q=p*1.5+vec2(0.,-uTime*.035-uScroll*.35);
 vec2 w=vec2(fb(q+vec2(0,uTime*.02)),fb(q+vec2(5.2,1.3)));
 vec2 w2=vec2(fb(q+2.6*w+vec2(1.7,9.2)),fb(q+2.6*w+vec2(8.3,2.8)));
 float f=fb(q+2.4*w2);
 float wisp=pow(clamp(1.-abs(f-.5)*6.5,0.,1.),4.)*smoothstep(.35,.7,w2.x);
 vec3 warm=mix(vec3(1.,.67,.38),vec3(1.,.40,.14),uMood);
 // light falling from the upper left, as in the product photographs
 vec2 L=p-vec2(-uAspect*.62,.62);float ang=atan(L.y,L.x)+.62+uPtr.x*.05;
 float beam=exp(-ang*ang*16.)*exp(-length(L)*1.05);
 float hal=exp(-dot((p-uHalo.xy)*vec2(1.25,1.),(p-uHalo.xy)*vec2(1.25,1.))/(uHalo.z*uHalo.z));
 vec3 c=vec3(.0035,.0028,.0024);
 c+=warm*beam*(.022+.19*f*f)*mix(1.,.5,uMood);
 c+=warm*wisp*(.003+.06*hal+.055*beam)*mix(.7,1.3,uMood);
 c+=warm*hal*uHalo.w*(.010+.034*f*f);
 // out of focus motes
 for(int k=0;k<2;k++){float sc=k==0?5.:8.;vec2 g=p*sc+vec2(uTime*.05,-uTime*(.09+.04*float(k))-uScroll*(1.2+float(k)));vec2 id=floor(g);vec2 r=vec2(h(id+float(k)*7.),h(id+3.7));
  vec2 d=fract(g)-.2-.6*r;float R=.03+.06*h(id+9.);float on=step(.72,h(id+1.3));
  c+=warm*on*smoothstep(R,R*.2,length(d))*(.012+.05*hal+.10*beam)*(.5+.5*sin(uTime*(.6+r.x)+r.y*6.3));}
 o=vec4(max(c,0.)*uIntro,1.);
}`;

const LIGHT = `
uniform vec3 uTint;uniform float uExpo;uniform vec2 uKey;uniform vec4 uRect;// cx,cy px, px per unit
float bx(float x,float c,float w,float s){return smoothstep(-w-s,-w+s,x-c)*(1.-smoothstep(w-s,w+s,x-c));}
// photographer's set: tall strip lights around a dark room. r widens them for rough surfaces
vec3 env(vec3 d,float r){
 float az=atan(d.x,d.z),s=.018+r;
 vec3 W=vec3(1.,.93,.82),G=vec3(1.,.68,.34);
 vec3 c=vec3(.016,.013,.010)*(1.2+d.y)+.03*r*W;
 float k=1./(1.+r*3.);
 c+=k*2.9*W*bx(az,-1.02+uKey.x,.15,s)*bx(d.y,.12+uKey.y,.62,.12+s);
 c+=k*4.2*W*bx(az,.88+uKey.x,.035,s)*bx(d.y,.05,.7,.1+s);
 c+=k*3.2*G*bx(az,-2.15,.09,s)*bx(d.y,0.,.8,.1+s);
 c+=k*3.6*G*bx(az,2.02,.12,s)*bx(d.y,.05,.8,.1+s);
 c+=k*1.3*W*smoothstep(.72-s,.9,d.y);
 c+=k*.5*G*smoothstep(-.25,-.8,d.y)*smoothstep(-.2,.7,-d.z);
 return c*uExpo;}
vec3 gold(vec3 rd,vec3 n,vec3 wn,vec3 wr,float ro,float sh){
 float f=pow(1.-max(dot(-rd,n),0.),5.);vec3 F=mix(vec3(.93,.62,.27),vec3(1.,.93,.78),f);
 return F*(env(wr,ro)*1.15+uExpo*(.065+.36*sh));}
`;
const SHAPES = `
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float slab(vec3 p,vec3 b,float R,float r){vec2 d=vec2(rr(p.xz,b.xz,R),abs(p.y)-b.y)+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}
float cyl(vec3 p,float R,float h,float r){vec2 d=vec2(length(p.xz)-R,abs(p.y)-h)+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}
`;
const CAM = `
in vec2 v;out vec4 o;uniform mat3 uRot;uniform float uPitch,uPx,uTime;uniform vec2 uExt,uJit;uniform sampler2D uHist;uniform float uKeep;
vec4 acc(vec4 c){return uKeep<.01?c:mix(c,textureLod(uHist,v,0.),uKeep);}
void ray(out vec3 ro,out vec3 rd){vec2 s=(v*2.-1.)*uExt+uJit*uPx;float cp=cos(uPitch),sp=sin(uPitch);
 vec3 f=vec3(0.,sp,cp),u=vec3(0.,cp,-sp);vec3 e=f*9.;rd=normalize(vec3(1,0,0)*s.x+u*s.y-e);ro=e;}
`;

const BOTTLE = HEAD + COMMON + LIGHT + SHAPES + CAM + `
uniform sampler2D uLabel;uniform vec3 uSig,uLiq;uniform vec4 uTilt;uniform vec3 uWave;
const vec3 OB=vec3(.75,.85,.35),OC=vec3(0.,-.37,0.);
const vec3 IB=vec3(.628,.665,.226),IC=vec3(0.,-.325,0.);
const float TOP=.48;
float outer(vec3 p){return slab(p-OC,OB,.17,.07);}
float cav(vec3 p){return slab(p-IC,IB,.12,.075);}
float cap(vec3 p){return cyl(p-vec3(0.,.925,0.),.297,.318,.022);}
float col(vec3 p){float a=cyl(p-vec3(0.,.535,0.),.262,.056,.012);return min(a,cyl(p-vec3(0.,.597,0.),.283,.012,.008));}
vec3 nOut(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*outer(p+e.xyy)+e.yyx*outer(p+e.yyx)+e.yxy*outer(p+e.yxy)+e.xxx*outer(p+e.xxx));}
vec3 nCav(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*cav(p+e.xyy)+e.yyx*cav(p+e.yyx)+e.yxy*cav(p+e.yxy)+e.xxx*cav(p+e.xxx));}
vec3 nCap(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*min(cap(p+e.xyy),col(p+e.xyy))+e.yyx*min(cap(p+e.yyx),col(p+e.yyx))+e.yxy*min(cap(p+e.yxy),col(p+e.yxy))+e.xxx*min(cap(p+e.xxx),col(p+e.xxx)));}
// perfume surface: tilt, the next sloshing mode, fine ripples, and the meniscus creeping up the glass
float surf(vec2 p){float e=rr(p,IB.xz,.12);
 float r=length(p-vec2(.1,.02));
 return uWave.y+uTilt.x*p.x+uTilt.y*p.y+uTilt.z*(cos(p.x*5.)-.2)+uTilt.w*sin(p.x*9.+p.y*4.)+uWave.x*(sin(r*24.-uTime*9.)+.6*sin(p.x*31.+uTime*7.+p.y*11.))
  +uWave.z*(dot(p,p)-.13)+.020*exp(min(e,0.)/.022);}
vec3 nSurf(vec2 p){float e=.003;return normalize(vec3(surf(p-vec2(e,0.))-surf(p+vec2(e,0.)),2.*e,surf(p-vec2(0.,e))-surf(p+vec2(0.,e))));}
float fres(float c,float e){float s=e*e*(1.-c*c);if(s>=1.)return 1.;float t=sqrt(1.-s);float a=(e*c-t)/(e*c+t),b=(c-e*t)/(c+e*t);return .5*(a*a+b*b);}
vec3 back(vec3 p,vec3 d,float r){ // light leaving the glass, local space in
 vec3 P=p*uRot,D=d*uRot; if(D.z>-.12)return env(D,r);
 vec3 q=P+D*((-2.4-P.z)/D.z);vec2 s=q.xy;
 vec3 c=bgAt(uRect.xy+vec2(s.x,-s.y)*uRect.z,1.);
 vec2 k=(s-vec2(.38,-.30))/vec2(1.05,1.15);
 float g=exp(-dot(k,k));
 c+=uTint*uExpo*(g*g*.34+.025);
 return mix(c,env(D,r),smoothstep(-.5,-.12,D.z));}
vec4 lab(vec3 p){vec2 u=vec2(p.x/.84+.5,.5-(p.y+.385)/1.12);if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return vec4(0.);
 float e=rr(vec2(p.x,p.y+.385),vec2(.42,.56),.045);return vec4(u,1.-smoothstep(-.004,.002,e),e);}
vec3 opaque(vec3 p,vec3 rd,float isCap){vec3 n=nCap(p),r=reflect(rd,n),wr=r*uRot,wn=n*uRot;
 if(isCap>.5){float f=.045+.955*pow(1.-max(dot(-rd,n),0.),5.);
  return vec3(.0045,.004,.0038)*uExpo+env(wr,.012)*f*1.9+env(wr,.30)*.028;}
 return gold(rd,n,wn,wr,.07,.10+.35*pow(abs(wn.x),3.))*smoothstep(-.02,.05,p.y-TOP+.015);}
vec3 label(vec3 p,vec3 rd,vec4 L){
 vec3 n=vec3(0.,0.,1.),r=reflect(rd,n),wr=r*uRot;float m=texture(uLabel,L.xy,-.6).r;
 float f=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);
 vec3 base=vec3(.0065,.0058,.0052)*uExpo*(1.+.8*L.y);
 float sh=.5+.5*sin(L.x*2.6-L.y*3.4+wr.x*9.+.9);sh=.42+.75*sh*sh;
 vec3 g=gold(rd,n,n*uRot,wr,.22,sh);
 vec3 c=mix(base,g,m)+env(wr,.16)*f*.42;
 return c*(1.-.75*smoothstep(-.012,0.,L.w));}

vec3 glass(vec3 p,vec3 rd){
 vec3 n=nOut(p),c=vec3(0.),T=vec3(1.);
 float F=fres(max(dot(-rd,n),0.),1./1.5);
 vec3 r=reflect(rd,n);c+=F*env(r*uRot,.004);T*=1.-F;
 vec4 L=lab(p); if(L.z>.0&&n.z>.96){vec3 k=label(p,rd,L); if(L.z>.99)return k; c=mix(c,k,L.z);T*=1.-L.z;}
 rd=refract(rd,n,1./1.5);p-=n*.0016;int med=0,tir=0;bool tube=false; // 0 glass, 1 air, 2 perfume
 for(int i=0;i<9;i++){
  float t=0.;int hit=0;
  if(med==0){
   for(int j=0;j<40;j++){vec3 q=p+rd*t;float a=-outer(q),b=cav(q),d=min(a,b);if(d<.0009&&t>.0008){hit=a<b?1:2;break;}t+=max(d,.0022);}
   for(int j=0;j<3;j++){vec3 q=p+rd*t;t+=clamp(hit==2?cav(q):-outer(q),-.004,.004);}
   p+=rd*t;T*=exp(-t*vec3(.10,.055,.075));
   if(hit!=2){
    n=nOut(p);
    vec4 B=lab(p);if(n.z>.96&&B.z>.5){c+=T*(uTint*.05+vec3(.012,.009,.006))*uExpo*(1.+.5*sin(B.y*3.));break;}
    if(p.y>TOP-.012&&length(p.xz)<.27){c+=T*vec3(.35,.20,.07)*uExpo*.55;break;}
    vec3 k=refract(rd,-n,1.5);float f=fres(max(dot(rd,n),0.),1.5);
    if(dot(k,k)>.01){c+=T*(1.-f)*min(back(p,k,.02+.07*float(i)),vec3(2.2-.2*float(i)));T*=f;if(max(T.r,T.g)<.03)break;}
    rd=reflect(rd,-n);p-=n*.0016;
    if(++tir>2){vec3 w=rd*uRot;c+=T*(env(w,.55)*.30+uTint*uExpo*(.03+.10*smoothstep(-.3,.8,-w.z)));T=vec3(0.);break;}
   }else{
    n=nCav(p);bool liq=p.y<surf(p.xz);float e=liq?1.5/1.36:1.5;
    vec3 k=refract(rd,n,e);float f=fres(max(dot(-rd,n),0.),e);
    if(dot(k,k)<.01){rd=reflect(rd,n);p+=n*.0016;tir++;}
    else{c+=T*f*env(reflect(rd,n)*uRot,.02+.05*float(i));T*=1.-f;rd=k;p-=n*.0016;med=liq?2:1;}
   }
  }else{
   for(int j=0;j<40;j++){vec3 q=p+rd*t;float a=-cav(q),b=abs(q.y-surf(q.xz))*.75;
    float g=tube?9.:min(cyl(q-vec3(0.,-.18,0.),.017,.62,.004),cyl(q-vec3(0.,.29,0.),.062,.07,.01));
    float d=min(min(a,b),g);if(d<.0009&&(t>.0008)){hit=(d==g)?3:(a<b?1:2);break;}t+=max(d,.0022);}
   if(hit!=3)for(int j=0;j<3;j++){vec3 q=p+rd*t;t+=clamp(hit==2?(q.y-surf(q.xz))*(rd.y>0.?-1.:1.)*.8:-cav(q),-.004,.004);}
   p+=rd*t;
   if(med==2){vec3 a=exp(-uSig*t);c+=T*uLiq*uExpo*(1.-exp(-t*.55));T*=a;}
   if(hit==3){tube=true;vec2 h=normalize(p.xz);vec3 q=vec3(h.x,0.,h.y);float f=pow(1.-abs(dot(rd,q)),2.);
    if(p.y>.215){c+=T*(vec3(.30,.26,.20)*uExpo*(.25+.75*max(q.x,0.))+env(reflect(rd,q)*uRot,.05)*.3);break;}
    c+=T*f*vec3(.5,.42,.3)*uExpo*.35;T*=mix(.86,.35,f);p+=rd*.012;}
   else if(hit==2){n=nSurf(p.xz);float up=sign(dot(rd,n));vec3 m=-n*up;float e=med==2?1.36:1./1.36;
    vec3 k=refract(rd,m,e);float f=fres(max(dot(-rd,m),0.),e);
    if(dot(k,k)<.01)rd=reflect(rd,m);
    else{c+=T*f*(env(reflect(rd,m)*uRot,.01)+uTint*uExpo*.25);T*=1.-f;rd=k;med=3-med;}
    p+=rd*.008;}
   else{n=-nCav(p);float e=med==2?1.36/1.5:1./1.5;float f=fres(max(dot(-rd,n),0.),e);
    c+=T*f*env(reflect(rd,n)*uRot,.01)*.7;T*=1.-f;rd=refract(rd,n,e);p-=n*.0016;med=0;}
  }
  if(max(T.r,max(T.g,T.b))<.012)break;
 }
 return c+T*uTint*uExpo*.03;
}
void main(){
 vec3 ro,rd;ray(ro,rd);ro=uRot*ro;rd=uRot*rd;
 float t=7.4,m=9.,tm=0.,d=9.;int id=0;bool ok=false;
 for(int i=0;i<64;i++){vec3 p=ro+rd*t;float a=outer(p),b=cap(p),e=col(p);d=min(a,min(b,e));
  if(d<m){m=d;tm=t;id=d==a?0:(d==b?1:2);}
  if(d<.0008){ok=true;break;}t+=d;if(t>10.8)break;}
 float al=ok?1.:clamp(1.-m/uPx,0.,1.);
 if(al<=0.){o=acc(vec4(0.));return;}
 if(ok)for(int i=0;i<3;i++)tm+=id==0?outer(ro+rd*tm):(id==1?cap(ro+rd*tm):col(ro+rd*tm));
 vec3 p=ro+rd*tm;
 vec3 c=id==0?glass(p,rd):opaque(p,rd,id==1?1.:0.);
 o=acc(vec4(tone(c)*al,al));
}`;

const BOX = HEAD + COMMON + LIGHT + SHAPES + CAM + `
uniform sampler2D uLabel;uniform vec3 uFoil;
const vec3 B=vec3(.86,1.27,.33);
float box(vec3 p){return slab(p,B,.018,.018);}
void main(){vec3 ro,rd;ray(ro,rd);ro=uRot*ro;rd=uRot*rd;
 float t=7.,m=9.,tm=0.;bool ok=false;
 for(int i=0;i<60;i++){float d=box(ro+rd*t);if(d<m){m=d;tm=t;}if(d<.0008){ok=true;break;}t+=d;if(t>11.)break;}
 float al=ok?1.:clamp(1.-m/uPx,0.,1.);if(al<=0.){o=acc(vec4(0.));return;}
 vec3 p=ro+rd*tm;vec2 e=vec2(.0015,-.0015);
 vec3 n=normalize(e.xyy*box(p+e.xyy)+e.yyx*box(p+e.yyx)+e.yxy*box(p+e.yxy)+e.xxx*box(p+e.xxx));
 vec3 r=reflect(rd,n),wr=r*uRot;float f=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);
 vec3 c=vec3(.0075,.0064,.0055)*uExpo;float g=0.,q=0.;vec2 u=vec2(.5);
 vec3 a=abs(p);
 // gold trim where two faces meet
 vec3 near=smoothstep(B-vec3(.030),B-vec3(.024),a);float tr=clamp(near.x+near.y+near.z-1.,0.,1.);
 if(n.z>.9){u=vec2(p.x/(2.*B.x)+.5,.5-p.y/(2.*B.y));vec4 s=texture(uLabel,u,-.6);g=s.r;q=clamp(s.g-s.r,0.,1.);
  c+=uFoil*.010*uExpo*smoothstep(.35,1.,u.y);}
 float sh=.5+.5*sin(u.x*2.4-u.y*3.2+wr.x*8.+1.2);sh=.42+.75*sh*sh;
 vec3 G=gold(rd,n,n*uRot,wr,.2,sh);
 c=mix(c,G,g);
 c=mix(c,uFoil*(env(wr,.35)*.7+uExpo*(.03+.42*pow(.5+.5*sin(u.x*2.9-u.y*2.+wr.x*6.-1.1),3.))),q);
 c=mix(c,gold(rd,n,n*uRot,wr,.08,.55+.4*sh),tr);
 c+=env(wr,.30)*f*.22+env(wr,.45)*.02;
 o=acc(vec4(tone(c)*al,al));}`;

const COMP = HEAD + COMMON + `
in vec2 v;out vec4 o;uniform sampler2D uA,uB;uniform vec4 uRA,uRB;uniform vec4 uPA,uPB;uniform vec3 uCA,uCB;uniform float uSeed,uFlA,uFlB;uniform vec4 uRef;
// uR: centre px, half size px. uP: alpha, blur lod, dim, bloom
vec4 tap(sampler2D s,vec4 R,vec2 px,float lod){vec2 q=(px-R.xy)/R.zw;if(abs(q.x)>1.||abs(q.y)>1.)return vec4(0.);
 vec2 u=vec2(q.x,-q.y)*.5+.5;return textureLod(s,u,lod);}
vec4 soft(sampler2D s,vec4 R,vec2 px,float l){if(l<.05)return tap(s,R,px,0.);float w=exp2(l)*R.z*2./float(textureSize(s,0).x)*.6;
 return .28*tap(s,R,px,l)+.18*(tap(s,R,px+vec2(w,0),l)+tap(s,R,px-vec2(w,0),l)+tap(s,R,px+vec2(0,w),l)+tap(s,R,px-vec2(0,w),l));}
void obj(inout vec3 c,sampler2D s,vec4 R,vec4 P,vec3 C,float fl,vec2 px){
 if(P.x<.003)return;
 float unit=R.w/uRef.x,floorY=R.y+uRef.y*unit*fl; // surface the object stands on
 vec2 d=(px-vec2(R.x,floorY+.10*unit))/(unit*vec2(1.9,.34));
 c+=C*exp(-dot(d,d))*.20*P.x*P.z;                       // light pooling under the glass
 d=(px-vec2(R.x,floorY))/(unit*vec2(.95,.05));
 c*=1.-.65*exp(-dot(d,d))*P.x;                            // contact shadow
 float y=px.y-floorY; if(y>0.){vec4 m=soft(s,R,vec2(px.x,floorY-y*1.02),1.6+P.y+min(y/unit*2.2,3.));float k=.40*exp(-y/unit*1.5)*P.x*P.z;c=c*(1.-m.a*k)+m.rgb*k;}
 vec4 m=soft(s,R,px,P.y);c=c*(1.-m.a*P.x)+m.rgb*P.x*P.z;
 vec4 b=soft(s,R,px,4.2)*.6+soft(s,R,px,5.4)*.6;c+=b.rgb*b.rgb*P.w*P.x*P.z;
}
void main(){vec2 px=vec2(v.x,1.-v.y)*uScreen;
 vec3 c=tone(bgAt(px,0.));
 obj(c,uB,uRB,uPB,uCB,uFlB,px);obj(c,uA,uRA,uPA,uCA,uFlA,px);
 vec2 g=v-.5;c*=1.-.55*dot(g,g);
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed,vec2(.06711056,.00583715))));
 o=vec4(c+(n-.5)/255.*1.6,1.);}`;

const EXT = [1.42, 1.62];
class Engine {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__q });
    if (!gl) throw new Error('no webgl2');
    this.cv = canvas;
    this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.P = { smoke: this.prog(SMOKE), bottle: this.prog(BOTTLE), box: this.prog(BOX), comp: this.prog(COMP) };
    this.rt = {};
  }
  prog(fs) {
    const gl = this.gl, p = gl.createProgram();
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; };
    p._s = [sh(gl.VERTEX_SHADER, VERT), sh(gl.FRAGMENT_SHADER, fs)];
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
  }
  async ready() {
    const gl = this.gl, all = Object.values(this.P);
    if (this.par) while (!all.every(p => gl.getProgramParameter(p, this.par.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 24));
    for (const p of all) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(p._s.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p));
      p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); p.u[k] = [gl.getUniformLocation(p, a.name), a.type, a.size]; }
    }
  }
  use(p, vals) {
    const gl = this.gl; gl.useProgram(p); let unit = 0;
    for (const k in vals) {
      const u = p.u[k]; if (!u) continue; const v = vals[k], l = u[0];
      switch (u[1]) {
        case gl.FLOAT: gl.uniform1f(l, v); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(l, v); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(l, v); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(l, v); break;
        case gl.FLOAT_MAT3: gl.uniformMatrix3fv(l, false, v); break;
        case gl.SAMPLER_2D: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unit++); break;
      }
    }
  }
  target(name, w, h, hdr, mip) {
    const gl = this.gl; let r = this.rt[name]; w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h));
    if (r && r.w === w && r.h === h) return r;
    if (r) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); }
    r = this.rt[name] = { w, h, t: gl.createTexture(), f: gl.createFramebuffer(), mip };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r.t);
    const H = hdr && this.hdr;
    gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, H ? gl.RGBA16F : gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r.t, 0);
    return r;
  }
  texture(cv, old) {
    const gl = this.gl, t = old || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  }
  pass(r, p, vals) {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.f : null); gl.viewport(0, 0, r ? r.w : this.cv.width, r ? r.h : this.cv.height);
    this.use(p, vals); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (r && r.mip) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r.t); gl.generateMipmap(gl.TEXTURE_2D); }
  }
}
window.OAEngine = Engine; window.OAExt = EXT;
})();
