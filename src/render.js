// 도트 렌더러: 4배로 그린 뒤, 한 도트 안에서 가장 많은 부위의 색을 고르고(번짐 없음) 외곽선을 얹는다.
import * as THREE from 'three'; import { paint, land, after, blendOf } from './world.js'; import { PAINT } from './lady.js';
const NO4 = { value: new THREE.Vector4() };
export const SS = 4;
export const ID = { none: 0, shadow: 1, ground: 2, body: 3, hakamaL: 4, hakamaR: 5, coat: 6, sleeveL: 7, sleeveR: 8, hat: 9, blade: 10, saya: 11, hilt: 12, trail: 13, hair: 14, dust: 15, head: 16, belt: 17, chest: 18, loot: 19, foe: 20, rag: 21, foeHair: 22, arrow: 23, fx: 24, kin: 25, room: 30, mark: 31, boss: 40, plate: 41, horn: 42, mane: 43, tasset: 44, cape: 45, cleaver: 46 };
const FRAG = /* glsl */`
precision highp float; uniform int uId; uniform vec3 uL; uniform float uShadow; uniform float uOp; uniform float uFlash; uniform float uBig; uniform float uHard; uniform float uAlt; uniform float uGr; uniform float uLook; uniform float uRank; uniform vec3 uWear; uniform float uFar; uniform float uRage; uniform float uRoom; uniform float uTime; uniform vec4 uLamp[6]; uniform vec4 uBox; uniform vec3 uLand; uniform float uPlain; uniform vec4 uMake;
varying vec3 vN; varying vec3 vR; varying vec2 vUv; varying float vZ; varying vec3 vW; varying float vB;
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float lamp(vec3 w){ float s=0.; for(int i=0;i<6;i++){ vec3 d=w-uLamp[i].xyz; s+=uLamp[i].w/(1.+dot(d,d)*.55); } return s; }
// 불빛이 닿는 곳은 따뜻한 색(10~13)으로 바뀐다
float lit(float t,vec3 w){ float I=lamp(w); if(I>.34) return 10.+clamp(t+(I>.62?1.:0.),0.,3.); if(I>.2) return clamp(t+1.,0.,3.); return clamp(t,0.,3.); }
// 땅의 무늬(world.js 의 차례 그대로). 돌려주는 값이 100 이상이면 그 땅의 색(A 0~2, B 3~5, 다음 땅은 +6)
float cr(vec2 p,float w){ return step(abs(ns(p)-.5),w); }
float tile(vec2 p){ vec2 b=vec2(p.x+mod(floor(p.y*1.15),2.)*.5,p.y*1.15),f=fract(b); float h=h2(floor(b)),t=1.+(h>.72?1.:0.)-(h<.1?1.:0.); if(f.x<.03||f.y<.035) t=0.; if(cr(p*1.7,.012)>.5&&h>.35) t=0.; if(h2(floor(p*17.))>.985) t+=1.; if(ns(p*.35+7.)>.66) t=max(0.,t-1.); return t; }
float leaf(vec2 p,float s,float th,float q){ if(uPlain>.5) return -1.; vec2 c=floor(p*s),f=fract(p*s)-.5; float h=h2(c+q); if(h<th) return -1.; float a=h*400.; f=mat2(cos(a),-sin(a),sin(a),cos(a))*f; return abs(f.x)*1.1+abs(f.y)*2.6<.42?floor(fract(h*77.)*2.99):-1.; }
float flr(int k,vec2 p,float o){ float m=ns(p*1.1)*.6+ns(p*2.9+9.)*.4, e=m>.6?2.:m>.36?1.:0.; if(uPlain<.5&&h2(floor(p*20.))>.985) e+=1.; o+=100.;
  if(k==0) return tile(p);
  if(k==1){ float g=leaf(p,4.5,.86,1.); return g>=0.?o+min(g,1.):e; }
  if(k==2){ float g=leaf(p,4.2,.5+.45*ns(p*.5),2.); if(g>=0.) return o+g; return e; }
  if(k==3){ float w=ns(p*.42+3.)*.8+ns(p*1.7)*.2; if(w<.44){ if(w>.42) return 2.; float r=sin(p.y*7.+sin(p.x*2.+uTime*.7)*1.3+uTime*.9); return r>.93&&ns(p*2.3+uTime*.1)>.5?3.:0.; } float g=leaf(p,6.,.93,3.); return g>=0.?o:min(2.,e+(w>.6?1.:0.)); }
  if(k==4) return ns(p*.6+2.)>.5?tile(p):min(2.,e);
  if(k==5){ if(abs(fract(p.x*1.3+ns(p*.8)*.6)-.5)<.03&&ns(p*3.)>.4) return 0.; vec2 q=floor(p*vec2(5.,26.)); return h2(q)>.95&&ns(p*.7)>.45?o+1.:e; }
  if(k==6){ float s=ns(p*.55)*.7+ns(p*2.)*.3; if(ns(p*.9+30.)>.8) return 0.; return s>.55?3.:s>.3?2.:1.; }
  if(k==7){ if(cr(p*.7,.012)>.5) return o+1.; if(cr(p*1.9+5.,.014)>.5) return 3.; float s=fract((p.x+p.y*.6)*.23+ns(p*.5)*.5); return s<.12?2.:1.+(ns(p*.6+8.)>.62?1.:0.)-(ns(p*.8)<.25?1.:0.); }
  if(k==8){ if(cr(p*1.2,.022)>.5) return 0.; float g=h2(floor(p*11.)); return g>.992?o+1.:e; }
  if(k==9){ float s=sin((p.y*1.2+p.x*.3+ns(p*.6)*2.2)*5.5); return clamp((ns(p*.5)>.5?2.:1.)+(s>.72?1.:0.)-(s<-.86?1.:0.),0.,3.); }
  if(k==10){ float d=abs(ns(p*.75+2.)-.5), z=ns(p*.3+50.); if(z>.42){ float u=.5+.5*sin(uTime*1.3+z*20.); if(d<.012+.008*u) return o+2.; if(d<.026+.008*u) return o+1.; if(d<.045) return o; } return cr(p*1.5+4.,.03)>.5?0.:min(2.,e); }
  if(k==11){ vec2 b=vec2(p.x*.42+h1(floor(p.y*2.6))*3.,p.y*2.6),f=fract(b); if(f.y<.07||f.x<.012) return 0.; float h=h2(floor(b)); return 1.+(h>.6?1.:0.)-(fract(p.x*3.+ns(p*vec2(1.,9.))*2.)<.1?1.:0.); }
  // 봄: 꽃잎 / 유채 / 바위와 꽃잎 / 무논
  if(k==13){ float g=leaf(p,7.,.35+.5*ns(p*.45),1.); if(g>=0.) return o+g; return ns(p*.5+4.)>.62?tile(p):e; }
  if(k==14){ if(uPlain>.5) return e; vec2 c=floor(p*9.); float h=h2(c); if(ns(p*.55)>.42&&h>.86) return o+(h>.95?2.:1.); return h>.7&&ns(p*.55)>.42?o+4.:e; }
  if(k==15){ float g=leaf(p,5.5,.82,4.); if(g>=0.) return o+min(g,1.)+(ns(p*.7)>.55?1.:0.); if(cr(p*1.1,.02)>.5) return 0.; return ns(p*.6+3.)>.6?o+3.:e; }
  if(k==16){ vec2 q=p/5.7,f=fract(q); if(f.x<.13||f.y<.13){ float g=h2(floor(p*14.)); return g>.8?o+1.:o+3.+(g>.35?1.:0.); } vec2 c=fract(p*2.2)-.5; if(length(c*vec2(1.,1.6))<.17&&h2(floor(p*2.2))>.18) return o+(c.x>.0?1.:0.)+(c.y<-.05?1.:0.); float r=sin(p.x*3.+p.y*6.+sin(p.x*1.4+uTime*.6)*1.4+uTime*.7); return r>.95?3.:ns(p*.4+uTime*.03)>.56?1.:0.; }
  // 여름: 연못 / 이랑 / 빗물 / 모래톱
  if(k==17){ float w=ns(p*.4+3.); if(w<.6){ if(w>.575) return 2.; vec2 c=floor(p*1.5),f=fract(p*1.5)-.5; float h=h2(c); f+=(vec2(h,h2(c+7.))-.5)*.3; float l=length(f); if(h>.45&&l<.33&&!(abs(atan(f.y,f.x)-h*3.)<.3&&l>.06)) return o+3.+(l<.24&&f.x>-.05?1.:0.)+(l>.29?-0.:0.); float r=sin(p.y*7.+sin(p.x*2.+uTime*.7)*1.3+uTime*.9); return r>.95?3.:0.; } return e; }
  if(k==18){ float s=sin(p.x*5.2+ns(p*.7)*1.6); if(s>.55) return min(3.,2.+(h2(floor(p*12.))>.9?1.:0.)); if(s<-.75) return 0.; return h2(floor(p*9.))>.96?o+4.:1.; }
  if(k==19){ float w=ns(p*.5+8.); if(w>.52){ vec2 c=floor(p*1.3),f=fract(p*1.3)-.5; float h=h2(c), t=fract(uTime*.7+h), l=length(f); if(abs(l-t*.42)<.022&&t<.85) return 3.; return w<.535?2.:0.; } float g=leaf(p,5.,.86,6.); return g>=0.?o+g*.5:min(2.,e); }
  if(k==20){ float w=ns(p*.22+5.)*.85+ns(p*.9)*.15+.025*sin(uTime*.9); if(w<.36) return sin(p.y*5.+sin(p.x*1.7+uTime*.8)*1.5+uTime)>.88?o+2.:o+(w<.3?0.:1.); if(w<.385) return o+2.; if(w<.43) return 1.; float s=sin((p.y*1.4+ns(p*.5)*2.)*7.); float h=h2(floor(p*16.)); return h>.993?o+4.:s>.75?3.:2.; }
  // 가을: 은행잎 / 억새 / 마을 흙 / 그루터기
  if(k==21){ vec2 w=p+.35*vec2(ns(p*1.7),ns(p*1.7+9.)); float d=.3+.6*ns(p*.4), g=leaf(w,3.6,d,2.); if(g>=0.) return o+g; g=leaf(mat2(.8,.6,-.6,.8)*w+3.,4.3,d,5.); return g>=0.?o+min(g,1.):tile(p); }
  if(k==22){ vec2 q=floor(vec2(p.x*11.+p.y*2.,p.y*3.)); float h=h2(q); return h>.9&&ns(p*.5)>.38?o+(h>.965?1.:3.):e; }
  if(k==23){ float g=leaf(p,4.4,.86,2.); if(g>=0.) return o+g; if(abs(fract(p.x*1.3+ns(p*.8)*.6)-.5)<.03&&ns(p*3.)>.4) return 0.; return e; }
  if(k==24){ vec2 c=fract(p*vec2(3.2,2.6))-.5; if(length(c)<.17&&ns(p*.4)>.5) return o+(c.y<.0?1.:0.); vec2 q=floor(p*vec2(5.,24.)); return h2(q)>.94?o+1.:e; }
  // 겨울: 눈과 동백 / 나무 그림자 / 얼음 / 눈 쌓인 돌
  if(k==25){ float g=leaf(p,4.6,.62+.4*ns(p*.6),2.); if(g>=0.&&ns(p*.6)<.62) return o+min(g,1.); float s=ns(p*.55)*.7+ns(p*2.)*.3; return s>.5?3.:s>.26?2.:1.; }
  if(k==26){ float g=leaf(p,4.2,.9,2.); if(g>=0.) return o+3.+g; float t=fract((p.x+p.y*.55)*.55+ns(p*.4)*.35); float s=ns(p*.6)*.6+ns(p*2.2)*.4; return t<.1?1.:s>.45?3.:2.; }
  if(k==27){ if(ns(p*.5+20.)>.6) return ns(p*2.4)>.4?3.:2.; if(cr(p*.55,.009)>.5) return o+2.; if(cr(p*1.4+5.,.012)>.5) return 3.; vec2 c=fract(p*3.)-.5; if(h2(floor(p*3.))>.93&&length(c)<.16) return 3.; float s=fract((p.x-p.y*.5)*.2+ns(p*.4)*.6); return s<.1?2.:ns(p*.5+8.)>.55?1.:0.; }
  if(k==28){ float s=ns(p*.6+2.)*.75+ns(p*2.6)*.25; if(s>.5) return s>.56?3.:2.; return tile(p); }
  vec2 b=vec2(p.x+mod(floor(p.y*1.15),2.)*.5,p.y*1.15); if(ns(floor(b)*.37+3.)>.6){ float s=h2(floor(p*13.)); return s>.985?o+2.:s>.97?3.:0.; } return tile(p); }
float ground(vec2 p){ int a=int(uLand.x+.5); if(uLand.z>.01&&ns(p*.33+17.)*.8+ns(p*1.4)*.2<uLand.z*.72+.12) return flr(int(uLand.y+.5),p,6.); return flr(a,p,0.); }
// 담의 무늬: 0 벽돌 1 널 2 바위 3 얼음 4 회벽 5 켜 쌓인 흙. 윗면에는 눈·잎·모래가 앉는다
const float WL[29]=float[29](0.,2.,2.,2.,0.,1.,0.,3.,2.,5.,2.,4.,0., 2.,2.,2.,5., 2.,5.,2.,2., 0.,5.,4.,5., 2.,2.,3.,4.); const float CV[29]=float[29](0.,.45,.55,.4,.2,.0,1.,.5,.0,.0,.0,.0,.0, .5,.4,.35,.5, .4,.3,.6,.0, .5,.3,.3,.4, .0,.0,.5,.0);
float face(int w,vec2 u,vec3 n,float d){ float t;
  if(w==0){ vec2 b=vec2(u.x*1.1+mod(floor(u.y*2.2),2.)*.5,u.y*2.2),f=fract(b); float h=h2(floor(b)); t=1.+(h>.72?1.:0.)-(h<.14?1.:0.); if(f.x<.035||f.y<.07) t=0.; if(ns(u*2.3)>.72) t=max(0.,t-1.); return t; }
  if(w==1){ float x=u.x*4.,h=h1(floor(x)); t=1.+(h>.6?1.:0.); if(fract(x)<.09||ns(vec2(u.x*17.,u.y*1.5))>.72) t=0.; return t; }
  if(w==3){ t=1.+(ns(u*vec2(2.,.7))>.5?1.:0.)+(d>.3?1.:0.); if(cr(u*1.4,.02)>.5) t=3.; return t; }
  if(w==4){ t=2.+(ns(u*1.3)>.6?-1.:0.); if(ns(u*vec2(1.,.5)+u.y)>.8) t=0.; return t; }
  if(w==5){ float y=fract(u.y*2.4+ns(u*.7)*.8); return y<.12?0.:y<.55?1.:2.; }
  t=1.+(ns(u*1.7)>.55?1.:0.)-(ns(u*2.6+5.)>.66?1.:0.); if(cr(u*1.3,.025)>.5) t=0.; return t; }
// 입은 장비의 등급 색(0 없음·일반은 무채색)
uniform vec4 uInk;
// 대장간에서 고른 색(1부터). xy 는 무기의 날과 손잡이, z 는 무기의 빛, w 는 방어구의 부위*16+색
float ik(float v,float p){ return mod(floor(v/p+.001),32.); }
// 21 노을 22 바다 23 벚꽃 24 무지개: 길이를 따라 색이 이어진다. 무지개는 흐른다
float tint(float c){ if(c<20.5) return c; float q=uId==3||uId==16?vR.y*1.2:vUv.y*(uId==10&&uBig<.5?1.:1.6); q=fract(q+(c>23.5?uTime*.12:0.)); if(c<21.5) return q<.3?2.:q<.5?12.:q<.75?8.:7.; if(c<22.5) return q<.28?16.:q<.5?5.:q<.72?15.:6.; if(c<23.5) return q<.3?9.:q<.62?8.:12.; q*=6.; return q<1.?1.:q<2.?2.:q<3.?3.:q<4.?4.:q<5.?5.:7.; }
float ink(float c,float s){ return 169.+3.*(tint(c)-1.)+s; }
float wear(float w,float l,float p){ if(abs(floor(uInk.w/32.+.01)-p)<.5&&mod(uInk.w,32.)>.5) return ink(mod(uInk.w,32.),l>.3?2.:1.); return (l>.3?50.:40.)+w-1.; }
${PAINT}
void main(){
  int id=uId; float wh=0., wb=0., ws=0.; vec3 n=normalize(vN); bool back=!gl_FrontFacing; if(back)n=-n;
  if(uOp<.999){ vec2 g=floor(gl_FragCoord.xy/4.); if(h2(g)>uOp) discard; }
  if(uShadow>.5){ gl_FragColor=vec4(0.,1.,vZ,1.); return; }
  float l=dot(n,uL), tone=0.;               // 0 검정 1 먹 2 짙은회색 3 회색 4 밝은회색 5 흰색
  float s1=smoothstep(-.01,.01,l-.32), s2=smoothstep(-.01,.01,l+.12);
  float white=3.+s2+s1, dark=0.+s1*1.+step(.8,l);
  if(uId==3){                                // 몸: T포즈 좌표로 부위 구분
    float ax=abs(vR.x);
    if(vR.y<.105){ tone = vR.y<.035? 1. : 3.+s1*2.; }                          // 짚신·버선
    else if(vR.y<1.05) tone=dark;
    else if(ax>.56) tone=2.+s2+s1;                                             // 손
    else if(ax>.4) tone=dark; else if(ax>.2) tone=white;
    else if((vR.y>1.525&&ax<.1)||(vR.z>.02&&vR.y>1.44&&ax<(vR.y-1.44)*.75)) tone=1.+s1*2.;    // 목
    else { float v=ax-(vR.y-1.02)*.16; bool front=vR.z>-.02; tone = (front&&v<.0)?dark : (front&&v<.022)? 1. : white; if(front&&abs(v-.034)<.0035) tone=2.; }
    if(vR.y<.105){ if(fract(vR.z*24.)<.2&&vR.y<.035) tone=0.; if(vR.z>.0&&abs(abs(vR.x-sign(vR.x)*.1)-(.075-vR.z*.5))<.012) tone=1.; if(ws>1.5&&(vR.y>.075||(vR.z>.0&&abs(abs(vR.x-sign(vR.x)*.1)-(.075-vR.z*.5))<.016))) tone=wear(ws,l,3.); }
    else if(vR.y>1.05&&vR.y<1.5&&ax<.4){ float v=ax-(vR.y-1.02)*.16; bool fr=vR.z>-.02; if(fr&&v>.04&&v<.062) tone=1.; if(fr&&wb>1.5&&v>=.0&&v<.038) tone=wear(wb,l,2.); if(abs(ax-.185)<.004&&vR.y>1.1) tone=2.; if(!fr&&abs(vR.x)<.004) tone=2.; if(!fr&&length(vec2(vR.x,vR.y-1.36))<.045){ float d=length(vec2(vR.x,vR.y-1.36)); tone=d<.015||d>.033?(wb>2.5?wear(wb,l,2.):1.):5.; } }
    if(uLook>1.5&&uLook<2.5&&vR.y>1.05&&ax<.2&&vR.y<1.44) tone=fract(vR.y*19.+vR.x*3.)<.24?1.:2.+s1+s2;      // 귀검사: 붕대 감은 가슴
    if(uLook>2.5&&ax>.42&&ax<.62) tone=fract(ax*26.)<.3?1.:4.+s1;                                            // 쌍검사: 팔 붕대
    if(uLook>2.5&&vR.y>.11&&vR.y<.5) tone=fract(vR.y*20.+vR.x*2.)<.28?1.:3.+s2*.5+s1;
    if(uLook>.5&&uLook<1.5&&ax>.46&&ax<.6) tone=s1*1.;
    if(uRank>1.5&&ax>.4&&ax<.66){ if(uLook<1.5) tone=fract(ax*22.)<.22?0.:fract(ax*22.)<.4?9.:1.+s1+s2; else if(uLook<2.5) tone=ns(vec2(ax*30.,vR.y*40.))>.55?9.:11.; else tone=fract(ax*26.)<.3?9.:s1; }
  } else if(uId==16){ tone = vR.y<1.6&&vR.z>.03 ? 1.+s1*2. : dark; if(vR.z>.05&&vR.y>1.6) tone=0.; float hx=abs(vR.x); if(uLook>1.5&&uLook<2.5&&vR.z>.06&&length((vec2(hx-.033,vR.y-1.675))*vec2(1.,1.6))<(uRank>1.5?.026:.02)) tone=9.; if(uLook>2.5){ if(vR.z>.03&&vR.y<1.72) { tone=2.+s2+s1; if(vR.y>1.665&&vR.y<1.69&&hx>.014&&hx<.055) tone=0.; } else tone=s1; if(vR.y>1.715&&vR.y<1.75) tone=wh>1.5&&vR.z>.0&&hx<.03?wear(wh,l,1.):5.; } }   // 귀검사는 눈이 붉고, 쌍검사는 삿갓 대신 머리띠
  else if(uId==4||uId==5){                   // 하카마: 먹색 + 주름
    float k=vUv.x*7.; float f=abs(fract(k)-.5); tone=dark; float e=h1(floor(k)*3.+float(uId))*.35;
    if(f<.06&&vUv.y>.12+e) tone=2.+s1; if(vUv.y>.955) tone=2.+s1; if(wb>3.5&&vUv.y>.9&&vUv.y<.945) tone=wear(wb,l,2.); if(wb>4.5&&vUv.y>.78&&vUv.y<.88){ vec2 q=fract(vec2(vUv.x*12.,vUv.y*17.))-.5; if(abs(q.x)+abs(q.y)<.2) tone=wear(wb,l,2.); } if(uLook>.5&&uLook<1.5&&vUv.y>.9) tone=vUv.y>.93?5.:0.; if(uLook>1.5&&uLook<2.5){ if(vUv.y>.74+.3*ns(vec2(vUv.x*15.,float(uId)))) discard; if(ns(vec2(vUv.x*14.,vUv.y*5.))>.8) tone=11.; } if(uLook>2.5){ if(vUv.y>.7+.05*step(.5,fract(k*.5))) discard; if(vUv.y>.66) tone=0.; } if(uRank>1.5&&!back){ if(uLook<1.5){ if(vUv.y>.86&&vUv.y<.9) tone=9.; if(vUv.y>.35&&vUv.y<.8&&abs(f)<.06) tone=9.; } else if(uLook<2.5){ if(vUv.y>.3&&ns(vec2(vUv.x*9.,vUv.y*3.-uTime*.5))>1.02-vUv.y*.75) tone=s1>.5?9.:11.; } else if(vUv.y>.52&&vUv.y<.58) tone=9.; } if(back) tone=0.; }
  else if(uId==6){                           // 뒤로 흐르는 흰 자락: 붓으로 그은 세로줄
    float k=vUv.x*11.; float c=floor(k), f=fract(k)-.5; float a=.1+h1(c)*.45, b=.62+h1(c+9.)*.5, wd=(.09+.2*h1(c+3.))*smoothstep(a-.12,a+.25,vUv.y)*(.75+.5*ns(vec2(c*7.,vUv.y*14.)));
    tone=white; if(vUv.y>a&&vUv.y<b&&abs(f)<wd) tone=0.; if(vUv.y>.965) tone=1.; if(back) tone=0.+s1; if(uLook>.5&&uLook<1.5){ tone=back?s1:s1+step(.75,l); if(vUv.y>.9) tone=vUv.y>.94?0.:5.; float d=length((vUv-vec2(.5,.36))*vec2(1.6,1.)); if(!back&&d<.13) tone=d<.05||d>.09?5.:0.; } if(!back&&wb>1.5){ if(vUv.y>.885&&vUv.y<.93) tone=wear(wb,l,2.); if(wb>2.5&&vUv.y>.7&&vUv.y<.86){ vec2 q=vec2(vUv.x*7.+mod(floor(vUv.y*19.),2.)*.5,vUv.y*19.); vec2 f=fract(q); float d=length(f-vec2(.5,0.)); if(abs(d-.42)<.09||abs(d-.18)<.07) tone=wear(wb,l,2.); } } if(uLook>1.5&&uLook<2.5){ if(vUv.y>.5+.55*ns(vec2(vUv.x*17.,3.))||ns(vec2(vUv.x*21.,vUv.y*8.))>.86) discard; tone=back?11.:s1+s2*.6; if(!back&&ns(vec2(vUv.x*30.,vUv.y*4.))>.7) tone=9.; } if(uLook>2.5){ if(vUv.y>.42) discard; if(vUv.y>.36) tone=1.; } if(uRank>1.5&&!back){ if(uLook<1.5){ if(vUv.y>.9) tone=vUv.y>.94?0.:9.; float d=length((vUv-vec2(.5,.36))*vec2(1.6,1.)); if(d<.13) tone=d<.05||d>.09?9.:0.; } else if(uLook<2.5){ if(ns(vec2(vUv.x*13.,vUv.y*4.-uTime*.6))>.98-vUv.y*.7) tone=9.; } else { tone=s1; if(vUv.y>.34) tone=9.; } } }
  else if(uId==7||uId==8){                   // 소매
    float k=vUv.y*6.+ns(vec2(vUv.x*6.,3.))*1.3; tone=white; float low=abs(vUv.x-.5); // .5 = 아래쪽
    if(abs(fract(k)-.5)<.1&&low<.33&&h1(floor(k)+float(uId))>.3) tone=1.; if(low<.09+.05*ns(vec2(vUv.y*9.,1.))) tone=1.; if(vUv.y>.95) tone=1.; if(back) tone=0.; if(!back&&wb>1.5&&vUv.y>.86&&vUv.y<.93) tone=wear(wb,l,2.); if(!back&&wb>3.5&&vUv.y>.66&&vUv.y<.82&&length(fract(vec2(vUv.x*6.,vUv.y*7.))-.5)<.2) tone=wear(wb,l,2.); if(uLook>.5&&uLook<1.5&&!(wb>1.5&&vUv.y>.86&&vUv.y<.93)){ if(vUv.y>.72) tone=vUv.y>.78?s1:5.; } if(uLook>1.5&&uLook<2.5){ if(vUv.y>.55+.45*ns(vec2(vUv.x*11.,float(uId)*3.))) discard; tone=back?11.:s1+s2; if(vUv.y<.14) tone=9.; } if(uLook>2.5){ if(vUv.y>.4) discard; if(vUv.y>.34) tone=1.; } if(uRank>1.5&&!back){ if(uLook<1.5){ if(vUv.y>.72&&vUv.y<=.78) tone=9.; } else if(uLook<2.5){ if(vUv.y>.2) tone=s1>.5?9.:11.; } else { tone=s1; if(vUv.y>.33) tone=9.; } } }
  else if(uId==9){                           // 삿갓: 엮은 살
    float a=vUv.x*12., r=vUv.y*4.; tone=2.+s2+s1*2.; float chk=mod(floor(a)+floor(r),2.); tone-=chk*(tone>3.5?1.:0.); if(fract(r)<.13) tone=min(tone,2.); if(vUv.y>.95) tone=1.; if(vUv.y<.09) tone=wh>1.5?wear(wh,l,1.):2.; if(wh>1.5&&r>3.35&&r<3.72) tone=wear(wh,l,1.); if(wh>4.5&&r>2.1&&r<2.4) tone=wear(wh,l,1.); if(uLook>.5&&uLook<1.5){ tone=min(5.,tone+(chk>.5?0.:.6)); if(r>3.72&&r<3.9||r>3.2&&r<3.35) tone=0.; if(wh>1.5&&r>3.35&&r<3.72) tone=wear(wh,l,1.); } if(uLook>1.5){ float q=ns(vec2(vUv.x*19.,1.)); if(vUv.y>.66+q*.5||(vUv.y>.35&&ns(vec2(vUv.x*26.,r*2.))>.8)) discard; if(tone<9.) tone=max(0.,tone-2.); } if(uRank>1.5&&uLook<1.5&&tone<9.){ tone=l>.72?2.:l>.4?1.:0.; if(vUv.y>.93) tone=4.+s1; if(r>1.9&&r<2.1) tone=9.; } if(back) tone=0.; }
  else if(uId==10&&uLook>1.5&&uLook<2.5){ if(vR.y>.5) tone=ns(vec2(vUv.y*9.,3.))>.62?(uRank>1.5?9.:3.):5.; else { tone=vUv.y>.1&&vUv.y<.86&&abs(fract(vUv.y*7.)-.5)<.09?0.:2.; if(uRank>1.5&&ns(vec2(vUv.y*16.-uTime*1.6,2.))>.56) tone=9.; } if(vUv.y<.04) tone=76.; }
  else if(uId==10){ float e=vR.y; tone=e>.06+.16*sin(vUv.y*52.)?5.:e>-.3?4.:2.; if(vUv.y<.035) tone=76.; }
  else if(uId==11){ tone=0.; if(l>.45) tone=3.; if(vUv.y<.045||vUv.y>.96||abs(vUv.y-.17)<.035) tone=4.; }
  else if(uId==12){ float a=vUv.y*7.; tone = abs(fract(a)-.5)<.22 ? 1. : 5.; if(vUv.y<.07) tone=76.; if(vUv.y>1.5) tone=3.+s1*2.; }
  else if(uId==17){ tone=fract(vUv.y*3.)<.3?2.:0.+s1; if(uLook>.5&&uLook<1.5) tone=4.+s1; if(uLook>1.5&&uLook<2.5) tone=s1>.5?9.:11.; if(wb>1.5&&abs(vUv.y-.5)<.12) tone=wear(wb,l,2.); }
  else if(uId==14){ tone=s1*2.; if(vR.x>.5) tone=vUv.y>.9?2.:4.+s1; if(uLook>1.5&&uLook<2.5){ float c=vUv.x*15., h=h1(floor(c)); if(vUv.y>.78+h*.2||(vUv.y>.4&&fract(c)<.14)) discard; tone=fract(c)<.16?3.:4.+s1; if(back) tone=2.; if(uRank>1.5&&vUv.y>.62+h*.25) tone=9.; } }
  else if(uId==13){                          // 검기: x 나이(0 새것), y 날 안쪽→끝
    float age=vUv.x; float g=ns(vec2(vUv.y*22.,age*2.5)); float edge=vUv.y; float keep=edge*1.15-age*1.15+.12*(g-.5)*4.*age; if(keep<.12) discard; tone = keep>.42?5.:keep>.24?4.:3.; if(vR.x>.5||uAlt>.5||(uLook>1.5&&uLook<2.5)) tone=keep>.5?5.:keep>.3?9.:11.; }
  else if(uId==18){ float k=vR.x;              // 상자: 0 나무 1 쇠 2 금 3 보석 4 틈의 빛
    if(k<.5){ tone=10.+s1+s2*.6+(ns(vec2(vUv.x*3.,vUv.y*17.))>.62?-1.:0.); if(fract(vUv.y*5.)<.12) tone=0.; tone=clamp(tone,10.,13.); if(fract(vUv.y*5.)<.12) tone=1.; } else if(k<1.5) tone=1.+s1+s2; else if(k>4.5){ tone=s1>.5?76.:s2>.5?75.:74.; if(ns(vec2(vUv.x*4.,vUv.y*20.))>.7) tone=s1>.5?77.:tone-1.<74.?74.:75.; if(fract(vUv.y*5.)<.12) tone=74.; } else if(k<2.5) tone=s1>.5?77.:s2>.5?76.:75.; else if(k<3.5) tone=s1>.5?5.:s2>.5?9.:11.; else { vec2 e=abs(vUv-.5)*2.; tone=max(e.x,e.y)>.8?40.+uGr:max(e.x,e.y)>.5?50.+uGr:5.; } }
  else if(uId==19){ float k=vR.x; tone=k>6.5?60.+uGr:k>5.5?(s2>.5?40.:60.)+uGr:k>4.5?1.+s1+s2:k>3.5?(s2>.5?50.+uGr:40.+uGr):k>2.5?(s1>.5?77.:s2>.5?76.:75.):k>1.5?s1+s2*.5:k>.5?3.+s1+s2:(s1>.5?50.:s2>.5?40.:60.)+uGr; float q=k<.5||k>3.5&&k<4.5||k>5.5?uInk.x:k>1.5&&k<2.5?uInk.y:0.; if(q>.5) tone=169.+3.*(q-1.)+s1+s2; }   // 떨어진 장비: 등급 색
  if(uId==13&&uGr>9.5&&uAlt<.5){ float a=floor(uGr/10.),g=uGr-a*10.; if(vUv.y>(a>2.5?.0:a>1.5?.5:.8)) tone=(tone>4.5?50.:tone>2.5?40.:60.)+g; }   // 무기 숙련: 등급 색이 번진다
  else if(uId==15){ tone=vR.x; if(length(vUv-.5)>.5) discard; }
  else if(uId==24){ tone=vR.x; if(abs(vUv.x-.5)+abs(vUv.y-.5)>vR.y) discard; }
  else if(uId==20){                          // 망자: 마른 몸, 갈비뼈, 해진 옷. uGr 1 달음귀(검게 탄 몸) 2 거구(붉은 띠)
    float ax=abs(vR.x); tone=uGr>.5&&uGr<1.5?s2+s1*.9:2.+s2+s1;
    if(vR.y>1.53){ tone=s1+s2+1.; if(vR.z>.06){ vec2 e=vec2(ax-.034,vR.y-1.655); if(length(e*vec2(1.,1.3))<.03) tone=0.; if(length(e)<.019) tone=9.; if(vR.y<1.6&&ax<.035&&vR.y>1.565) tone=0.; } }
    else if(ax<.2&&vR.y>.95){ float sash=vR.x*.8+(vR.y-1.25); if(vR.z>.0&&vR.y>1.08&&vR.y<1.38&&fract(vR.y*17.)<.3) tone=0.; if(sash>.02+.03*ns(vR.xy*30.)) tone=1.+s1; if(vR.y<1.05) tone=0.; if(uGr>1.5&&sash>.02) tone=s1>.5?9.:11.; }
    else if(ax>.74) tone=0.;
    else if(ax>.48&&ax<.6) tone=fract(ax*34.)<.4?1.:3.+s1;
    else if(vR.y<.12) tone=1.; }
  if(uId==20&&uWear.x>.5&&tone>.9&&tone<8.5){ float bd=uLook; if(bd>.5) tone=100.+6.*uWear.y+(bd>1.5?3.:0.)+clamp(tone-2.,0.,2.); else if(uWear.x>11.5&&uWear.x<12.5) tone=vR.y>1.53?tone:max(0.,tone-2.5); }
  if(uId==21){ float t=ns(vec2(vUv.x*17.,2.))*.5+ns(vec2(vUv.x*41.,7.))*.2; if(vUv.y>.55+t*.65) discard; if(ns(vec2(vUv.x*19.,vUv.y*9.))>.83) discard; tone=back?0.:1.+s1+step(.8,ns(vec2(vUv.x*30.,vUv.y*3.))); }
  else if(uId==22){ float t=h1(floor(vUv.x*13.)); if(vUv.y>.6+t*.4||(vUv.y>.35&&fract(vUv.x*13.)<.22)) discard; tone=back?0.:s1*1.; }
  else if(uId==25){ float k=vR.x, i=(s2+s1), o=100.+6.*uWear.y; tone=k<.5?s1*.9:k<1.5?1.+s1+s2:k<2.5?3.+s1+s2:k<3.5?9.:k<4.5?74.+s1+s2:k>29.5?(k<30.5?130.+i:k<31.5?133.+i:k<32.5?134.5+.5*sign(l+.1):k<33.5?136.+i:k>37.5&&k<38.5?124.+i:139.+3.*floor(k-33.5)+i):k<20.5?o+i:k<21.5?o+3.+i:o+1.+s1; }
  else if(uId==23){ tone=vUv.y>.78?5.:2.; }
  else if(uId==40){                          // 철귀: 미늘 갑옷과 탈
    float ax=abs(vR.x); tone=s1+s2; float row=fract(vR.y*21.);
    if(vR.y>1.53){ if(vR.z>.035&&vR.y<1.8){ tone=3.+s1+s2; vec2 e=vec2(ax-.036,vR.y-1.685); if(e.y>-.012&&e.y<.03+e.x*.6&&ax<.075) tone=0.; if(length(e*vec2(1.,1.5))<.021) tone=9.; if(vR.y<1.625&&vR.y>1.585&&ax<.055) tone=fract(ax*48.)<.5?5.:0.; if(vR.y>1.735&&ax<.012) tone=9.; if(vR.y<1.655&&vR.y>1.64&&ax>.03&&ax<.07) tone=9.; } else tone=s1; }
    else if(ax<.2&&vR.y>.95){ tone=row<.22?0.:1.+s1+(row>.8?s1:0.); if(ax>.05&&ax<.065||ax>.125&&ax<.14) tone=row<.5?9.:0.; if(vR.y<1.1&&vR.y>1.03) tone=11.; }
    else if(ax>.48&&ax<.7){ float r2=fract(ax*30.); tone=r2<.25?0.:2.+s1+s2; }
    else if(ax>=.7) tone=1.+s1;
    else if(vR.y<.5&&vR.y>.1&&ax<.3){ tone=fract(vR.y*16.)<.2?0.:1.+s1+s2; }
    if(uRage>.5&&vR.y<1.53&&ns(vR.xy*vec2(26.,17.)+vR.z*9.)>.76) tone=9.; }
  else if(uId==41){ float r=fract(vUv.y*5.); tone=r<.2?0.:1.+s1+s2; if(vUv.x<.05||vUv.x>.95||vUv.y>.95) tone=4.; if(r>.3&&r<.75&&fract(vUv.x*7.)<.18) tone=9.; if(back) tone=0.; }
  else if(uId==42){ tone=3.+s1+s2; if(fract(vUv.y*7.)<.2) tone-=2.; if(uRage>.5&&vUv.y>.55) tone=9.; }
  else if(uId==43){ float c=floor(vUv.x*22.),t=h1(c); if(vUv.y>.62+t*.38||(vUv.y>.3&&fract(vUv.x*22.)<.2)) discard; tone=3.+s1+s2-(h1(c+5.)<.3?2.:0.); if(back) tone=1.; if(uRage>.5&&vUv.y>.42+t*.2) tone=9.; }
  else if(uId==44){ float r=fract(vUv.y*5.); if(vUv.y>.3&&fract(vUv.x*7.)<.06) discard; tone=r<.2?0.:1.+s1+(r>.75?1.:0.); if(vUv.y>.95) tone=4.; if(abs(fract(vUv.x*7.)-.53)<.07) tone=r<.55?9.:0.; if(back) tone=0.; }
  else if(uId==45){ float t=ns(vec2(vUv.x*13.,1.))*.35+ns(vec2(vUv.x*37.,4.))*.15; if(vUv.y>.62+t) discard; if(vUv.y>.4&&ns(vUv*vec2(17.,9.))>.84) discard; tone=back?11.+s1:s1*1.; }
  else if(uId==46){ tone=2.+s1+s2; if(vUv.x>.55&&vUv.x<.95) tone=5.; if(vUv.y<.02) tone=0.; if(uRage>.5&&ns(vec2(vUv.y*26.,vUv.x*5.))>.68) tone=9.; }
  else if(uId==31){                          // 바닥 예고: vR.x 진행, vR.y 모양(0 원, 1 길, 2 충격파, 3 금, 4 웅덩이, 5 버틸 자리, 6 안개)
    if(uRoom>.5&&(abs(vW.x-uBox.x)>uBox.z||abs(vW.z-uBox.y)>uBox.w)) discard; vec2 q=vUv*2.-1.; float r=length(q); vec2 g=floor(gl_FragCoord.xy/4.); float hatch=mod(g.x+g.y,4.);
    if(vR.y<.5){ if(r>1.) discard; if(r<.94&&!(r<vR.x&&hatch<1.5)&&!(abs(r-vR.x)<.03)) discard; tone=29.; }
    else if(vR.y<1.5){ bool ed=abs(q.x)>.9||abs(q.y)>.985; if(!ed&&!(vUv.y<vR.x&&hatch<1.5)) discard; tone=29.; }
    else if(vR.y<2.5){ if(abs(r-vR.x*.94)>.05*(1.2-vR.x)+.012) discard; tone=vR.z>.5?29.:25.; }
    else if(vR.y>5.5){ float e=max(abs(q.x),abs(q.y))+.22*ns(vW.xz*.55+uTime*.1); float m=ns(vW.xz*.42+vec2(uTime*.35,-uTime*.22))*.62+ns(vW.xz*1.5-uTime*.4)*.38; float c=m*.9+vR.z*.62-smoothstep(.86,1.08,e); float y=(mod(g.x,2.)*2.+mod(g.y+g.x,2.))*.25; if(c<.55+y*.42) discard; tone=m>.64?29.:m>.42?11.:9.; } // 붉은 안개
    else if(vR.y>4.5){ if(r>1.) discard; bool tick=abs(fract(atan(q.y,q.x)*1.9099)-.5)<.12&&r>.82; if(r<.95&&!tick&&!(r<vR.x&&hatch<1.5)&&!(abs(r-vR.x)<.03)) discard; tone=77.; } // 버틸 자리
    else if(vR.y>3.5){ float e=r+.35*ns(q*3.+floor(vR.z)); if(e>1.02||vR.x>.88&&mod(g.x+g.y,2.)<.5) discard; tone=e>.9?234.:ns(q*4.+vec2(uTime*.5,-uTime*.3))>.6?235.:ns(q*7.-uTime*.4)>.5?234.:233.; if(tone<233.5&&hatch<.5) discard; }
    else { float a=atan(q.y,q.x)+.5*ns(q*5.)-.25; float k=abs(fract(a*1.432+.3)-.5); if(r>.95*(.6+.4*h1(floor(a*1.432+.3)))||k>(1.-r)*.085+.012/max(r,.12)*.35) discard; tone=20.; } }
  else if(uId==30){                          // 사당: vR.x 재질, vUv 는 미터 단위
    float k=vR.x; float d=dot(n,uL); tone=d>.45?2.:d>.05?1.:0.;
    float nx=vR.y, o=100.+6.*nx; int la=int((nx>.5?uLand.y:uLand.x)+.5);
    if(k>39.5){ float w=ns(vUv*vec2(17.,23.)), i=clamp((d>.45?2.:d>.05?1.:0.)-(w>.68?1.:0.),0.,2.), see=abs(dot(n,vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]))); // 내 거처(den.js)
      if(k<40.5) tone=n.y>.55&&ns(vUv*9.+3.)>.5?279.:21.+i; else if(k<41.5) tone=242.+(ns(vec2(vUv.x*31.,vUv.y*3.))>.6?max(0.,i-1.):i);
      else if(k<42.5){ if(see<.62&&ns(vUv*vec2(34.,26.)+vR.z)>.42+see*.5) discard; float j=ns(vUv*vec2(26.,19.)); tone=290.+clamp((d>.3?2.:d>-.25?1.:0.)+(j>.72?1.:0.)-(j<.3?1.:0.),0.,2.); }
      else if(k<43.5) tone=abs(vUv.x)<.12?97.:96.; else if(k<44.5) tone=20.+min(i,1.); else if(k<45.5){ vec2 p=vUv-.5; float r=sin(p.y*58.+sin(p.x*17.+uTime*.8)*1.5+uTime*1.1); tone=r>.93?283.:r>.72||length(p)>.47?282.:281.; }
      else if(k<46.5) tone=278.+max(1.,i); else if(k<47.5) tone=269.+min(i,1.); else if(k<48.5) tone=291.+(i>1.?1.:0.); else tone=275.+max(1.,i); }
    else if(k<.5){ tone=face(int(WL[la]+.5),vUv,n,d); if(n.y>.5) tone=2.; if(vW.y-vB>2.3+ns(vUv*1.5)*.7) tone=max(0.,tone-1.); if(n.y>.5&&CV[la]>0.&&ns(vW.xz*1.9)<CV[la]+.05) tone=o+(lamp(vW)>.34?2.:1.); else tone=lit(tone,vW); }
    else if(k<1.5){ float g=ns(vec2(vUv.x*26.,vUv.y*1.3)); tone+=g>.62?-1.:0.; tone=lit(max(tone,0.),vW); if(vW.y-vB>1.5&&vW.y-vB<1.72){ tone=fract(vUv.x*9.+vW.y*7.)<.5?25.:22.; } if(vW.y-vB<.22) tone=lit(2.,vW); }
    else if(k<2.5) tone=lit(tone+(fract(vUv.y*5.)<.15?-1.:0.),vW);
    else if(k<3.5){ tone=24.; if(vUv.x>.35&&vUv.x<.65&&fract(vUv.y*6.)<.62&&vUv.y>.12&&vUv.y<.9) tone=29.; }
    else if(k<4.5) tone=d>.3?29.:31.;
    else if(k<5.5){ tone=20.; if(length((vUv-vec2(.5,.36))*vec2(1.,2.2))<.3) tone=29.; if(vUv.x<.06||vUv.x>.94) tone=22.; if(vUv.y>.93-.1*ns(vec2(vUv.x*9.,2.))) discard; }
    else if(k<6.5){ tone=d>.3?24.:22.; }
    else if(k<7.5){ tone=ground(vW.xz); if(tone<9.5) tone=lit(tone,vW); else if(mod(tone-100.,3.)<1.5&&lamp(vW)>.34) tone+=1.; }
    else if(k>19.5&&k<23.5){ float i=(d>.45?2.:d>.0?1.:0.)-(ns(vUv*7.+vW.xz*3.+vW.y*4.)>.66?1.:0.); if(k>21.5) i=d>.25?2.:1.; if(lamp(vW)>.34) i+=1.; tone=o+(k>20.5&&k<21.5?3.:0.)+clamp(i,0.,2.); }
    else if(k>9.5){ vec2 p=vUv; float r=length(p), a=atan(p.y,p.x), q=floor(r/1.45), n=6.+q*6., f=fract(r/1.45), g=fract(a/6.2832*n+mod(q,2.)*.5), h=h2(vec2(q,floor(a/6.2832*n+mod(q,2.)*.5))); tone=n<7.?1.:1.+(h>.6?1.:0.)-(h<.12?1.:0.); if(f<.035||min(g,1.-g)*r*6.2832/n<.028) tone=0.; float c=abs(ns(p*1.3+4.)-.5); if(c<.013) tone=0.; if(r<1.36) tone=abs(r-1.05)<.07||(r<.75&&abs(p.x)<.09)||(r<.75&&abs(p.y)<.09)?3.:1.; if(ns(p*.42+3.)>.64) tone=max(0.,tone-1.); if(h2(floor(p*17.))>.985) tone+=1.; if(ns(p*.8+11.)>.87) tone=ns(p*4.)>.5?11.:10.; if(uLand.x+uLand.z>.01&&r>1.6&&ns(p*.55+21.)>.52){ float g=ground(vW.xz); if(uLand.x>.5||g>99.) tone=g; } if(tone<9.5) tone=lit(tone,vW); }   // 투기장 바닥: 둥글게 깐 돌과 마른 핏자국
    else if(k>8.5) tone=0.;
    else { vec2 g=floor(gl_FragCoord.xy/4.); if(mod(g.x+g.y,2.)<.5) discard; tone=abs(fract(vUv.x*2.+uTime*.3)-.5)<.1?25.:29.; } }
  else if(uId==2&&uRoom>.5){ vec2 p=vW.xz; if(abs(p.x)>7.5||abs(p.y)>7.) discard; vec2 b=vec2(p.x+mod(floor(p.y*1.15),2.)*.5,p.y*1.15); vec2 f=fract(b); float h=h2(floor(b)); tone=1.+(h>.7?1.:0.); if(f.x<.03||f.y<.035) tone=0.; float c=abs(ns(p*1.7)-.5); if(c<.012&&h>.35) tone=0.; if(h2(floor(p*17.))>.985) tone+=1.;
    float r=length(p), a=atan(p.y,p.x); if(r<3.2&&r>3.08||r<2.62&&r>2.55) tone=2.; else if(r<=3.08&&r>=2.62) tone=abs(fract(a*3.8197)-.5)<.16&&abs(r-2.85)<.12?2.:0.; float e=min(7.5-abs(p.x),7.-abs(p.y)); if(e<.45) tone=max(0.,tone-1.); tone=lit(tone,vW); }
  else if(uId==2){ if(vZ>uFar) discard; vec2 p=vW.xz; float m=ns(p*1.1)*.6+ns(p*2.7+9.)*.4; tone = m>.62?2.:m>.38?1.:0.; vec2 c=floor(p*24.); float r=h2(c); if(r>.985)tone+=1.; if(r<.012)tone=max(tone-1.,0.); vec2 q=floor(p*vec2(30.,9.)); if(h2(q+3.)>.965&&m>.45)tone+=1.; }
  // 다른 보스들(lords.js): uWear.x 몸 0 갑옷 1 옷 2 맨몸 3 줄무늬, y 머리카락과 z 자락 0 빛깔 1 몸 색 2 흰색
  if(uLook>1.5&&uId>39&&uId<47){ float ax=abs(vR.x), sh=s1+s2, md=uWear.x; bool eye=false;
    if(uId==40&&md>.5){ if(vR.y>1.53){ if(vR.z>.03&&vR.y<1.8){ tone=136.+sh; vec2 e=vec2(ax-.034,vR.y-1.685); if(length(e*vec2(.8,1.7))<.02){ tone=135.; eye=true; } else if(abs(e.y-.024)<.007&&ax>.012&&ax<.064) tone=0.; if(vR.y<1.62&&vR.y>1.608&&ax<.028) tone=133.; } else tone=130.; }
      else if(md<1.5){ float v=ax-(vR.y-1.02)*.16; tone=130.+sh; if(ax<.2&&vR.y>1.02){ if(vR.z>0.&&abs(v-.014)<.013) tone=134.+s1; else if(vR.z>0.&&v<0.&&vR.y>1.3) tone=136.+sh; if(vR.y<1.1) tone=133.+sh; } else if(ax>.64) tone=136.+sh; else if(ax>.57) tone=133.+sh; else if(vR.y<.1) tone=s1; }
      else { tone=136.+sh; if(ax<.2&&vR.y>1.08&&vR.z>0.&&(ax<.008||fract(vR.y*9.)<.1&&ax<.09&&vR.y<1.33)) tone=136.; if(md>2.5&&ns(vec2(ax*5.+vR.z*5.,vR.y*17.+ax*9.))>.6&&!(vR.z>.02&&ax<.1)) tone=130.; if(vR.y<1.05&&vR.y>.42) tone=130.+sh; if(ax>.5&&ax<.66) tone=133.+sh; if(vR.y<.1) tone=s1; } if(uRage>.5&&!eye&&ns(vR.xy*vec2(26.,17.)+vR.z*9.)>.78) tone=135.; }
    else if(uId==43) tone=uWear.y>1.5?min(5.,max(tone,3.)):(uWear.y>.5?130.:133.)+clamp(tone-2.,0.,2.);
    else if(uId==45) tone=uWear.z>1.5?(back?2.:4.+s1):(uWear.z>.5?130.:133.)+(back?0.:sh);
    else tone=tone>8.5?(tone>10.5?133.:135.):tone<.5?0.:130.+clamp(tone-1.,0.,2.); }
  // 나찰: 뼈처럼 흰 갑옷, 검은 산발, 붉은 자락
  if(uLook>.5&&uLook<1.5&&uId>39&&uId<46&&tone<8.5){ if(uId==43) tone=max(0.,tone-3.); else if(uId==45) tone=tone>.5?9.:11.; else if(uId==42) tone=tone>3.5?9.:11.; else tone=tone<.5?0.:min(5.,tone+2.); }
  // 갈래의 색. 1 검정·붉은색 2 붉은색·흰색 3 하늘색·노란색. 121 하늘 124 노랑 127 검붉음 (셋씩 어두운 것부터)
  if(uLook>.5&&(id==3||id==4||id==5||id==6||id==7||id==8||id==9||id==14||id==16||id==17||id==25&&uRank>1.5)){ float ax=abs(vR.x), sh=s1+s2; bool skin=id==25&&tone>73.5&&tone<78.||id==3&&(ax>.56||vR.y<.105||(vR.y>1.525&&ax<.1)||(vR.z>.02&&vR.y>1.44&&ax<(vR.y-1.44)*.75)), top=id==3&&vR.y>1.05, robe=id>=6&&id<=8||top;
    if(uLook>2.5&&id==3&&tone>8.5) tone=122.;
    if(!skin){
    if(uLook<1.5){ if(id==6) tone=back?127.:tone>2.5?(s1>.5?9.:11.):tone; else if(id==25) tone=tone>8.5?tone:tone>4.5?4.:tone>1.5?1.:tone; else if(id==9){ if(tone<8.5) tone=l>.72?2.:l>.4?1.:0.; if(vUv.y>.93) tone=9.; } else if(id==17) tone=fract(vUv.y*3.)<.3?0.:s1>.5?9.:11.; else if(id==4||id==5) tone=tone>8.5?tone:tone>3.5?(s1>.5?9.:11.):tone>1.5?(uRank>1.5?9.:11.):min(tone,1.); else if(robe) tone=tone>8.5?tone:back?127.:tone>2.5?max(0.,tone-3.):(s1>.5?9.:11.); }
    else if(uLook<2.5){ if(id==4||id==5) tone=tone>8.5?(uRank>1.5?tone:5.):back?127.:127.+min(2.,tone*.5+s1); else if(id==6) tone=back?127.:tone>8.5?tone:3.+sh; else if(id==7||id==8) tone=back?127.:uRank>1.5?(tone>8.5?tone:3.+sh):3.+sh; else if(id==17) tone=s1>.5?9.:11.; else if(id==16){ if(vR.z>.03&&vR.y<1.74){ tone=3.+sh; if(vR.y<1.6) tone=3.; if(vR.y>1.662&&vR.y<1.69&&ax>.014&&ax<.056) tone=9.; if(vR.y>1.62&&vR.y<1.632&&ax<.03) tone=11.; } else tone=4.; } }
    else { float ice=s1>.5?5.:s2>.5?123.:122.; if(id==25) tone=tone>8.5?123.:tone>1.5?tone:121.+s1; else if(id==4||id==5) tone=back?122.:tone>8.5?122.:tone>1.5&&vUv.y<.955?123.:vUv.y>.66&&vUv.y<.7+.05?122.:(uRank>1.5&&vUv.y>.44&&vUv.y<.5)?122.:ice; else if(id==17) tone=124.+sh; else if(id==14) tone=123.; else if(id==16){ if(vR.y>1.715&&vR.y<1.75) tone=125.+s1; } else if(id==3&&vR.y<=1.05) tone=vR.y<.5?tone:122.; else if(id==6) tone=back?122.:tone>8.5||vUv.y>.36?122.:uRank<1.5&&tone<2.5?123.:ice; else if(id==7||id==8) tone=back?122.:tone>8.5||vUv.y>.33?122.:uRank<1.5&&tone<2.5?123.:ice; else if(robe) tone=tone<2.5||tone>8.5?123.:ice; } } }
  // 3차: 사무라이는 금테, 혈귀는 끝이 피에 젖은 머리와 검붉은 옷, 검제는 금실을 두른 흰 옷과 노란색
  if(uRank>2.5&&!back){ if(uLook<1.5){ if(id==6&&(vUv.y>.95||abs(vUv.y-.85)<.012)) tone=75.; if((id==4||id==5)&&vUv.y>.95) tone=75.; if((id==7||id==8)&&vUv.y>.9) tone=vUv.y>.95?75.:9.; if(id==17) tone=abs(vUv.y-.5)<.2?75.:9.; }
    else if(uLook<2.5){ if(id==14&&vUv.y>.55) tone=s1>.5?9.:11.; if(id==7||id==8) tone=127.+min(2.,s1+s2); if(id==6) tone=vUv.y>.3?(s1>.5?9.:11.):4.+s1; if((id==4||id==5)&&tone<200.) tone=127.+s1; }
    else { if(id==6&&vUv.y>.3&&vUv.y<.36||(id==4||id==5)&&vUv.y>.6&&vUv.y<.655||(id==7||id==8)&&vUv.y>.27&&vUv.y<.33) tone=75.+s1; if(id==14&&vR.x>.5) tone=vUv.y>.85?75.:5.; } }
  if(uRank>2.5&&uLook>2.5&&tone>120.5&&tone<123.5) tone+=3.; // 검제는 하늘색 자리가 노란색
  if(uRage>.5&&uLook>1.5&&uLook<2.5){ if(id==14) tone=vUv.y>.2?(s1>.5?9.:11.):tone; else if(id==10&&vR.y<=.5) tone=9.; else if(id==3&&tone<8.5&&tone>1.5) tone=max(0.,tone-3.); }
  // 야만전사: 러닝셔츠와 살. uBig 1 갓 온 이 2 도끼 3 대검 4 도리깨. 139 살 142 가죽 145 초록 148 남색
  if(uBig>.5&&uBig<4.5&&(id==3||id==6||id==10||id==16||id==17)){ float ax=abs(vR.x), sh=s1+s2; bool fr=vR.z>-.02;
    if(id==3){ tone=139.+sh;
      if(vR.y>1.02&&ax<.24){ float arm=.19-.06*smoothstep(1.24,1.42,vR.y), neck=fr?.078:.06; float top=fr?1.35:1.43; bool shirt=ax<arm&&!(vR.y>top-.0&&ax<neck*smoothstep(top-.02,top+.1,vR.y)+.0)&&vR.y<1.5;
        if(shirt){ tone=3.+sh; if(fract(vR.x*34.)<.2&&sh<1.9) tone-=1.; if(uRank>.5&&ns(vR.xy*vec2(14.,11.)+3.)>.74) tone=min(tone,3.); if(ax>arm-.012||(vR.y>top-.03&&ax<neck*smoothstep(top-.02,top+.1,vR.y)+.014)) tone=2.; }
        else if(fr&&vR.y>1.3&&vR.y<1.44&&ax<.06&&ns(vec2(vR.x*60.,vR.y*30.))>.56) tone=142.; }
      else if(ax>=.24&&vR.y>1.2){ if(ax>.485&&ax<.72){ tone=uBig>3.5?1.+sh:142.+sh; if(fract(ax*24.)<.22) tone=uBig>3.5?0.:142.; } else if(ax<.42&&abs(vR.y-1.44+ (ax-.3)*.6)<.006&&vR.x>0.) tone=139.; else if(uBig>1.5&&uBig<2.5&&ax>.31&&ax<.44&&(abs(ax-.345)<.012||abs(ax-.385)<.012)) tone=s1>.5?9.:11.; }
      else if(vR.y<=1.02){ if(vR.y>.42){ tone=uBig<1.5?142.+sh:uBig<2.5?142.+sh:uBig<3.5?148.+min(1.,sh):1.+sh; if(ns(vec2(vR.x*13.+vR.z*9.,vR.y*7.))>.7) tone=uBig<2.5?142.:uBig<3.5?148.:1.; if(uRank>1.5&&uBig<2.5) tone=min(2.,sh); } else if(vR.y>.4) tone=0.; else { tone=vR.y<.035?0.:uBig<2.5?142.+sh:s1+s2*.6; if(vR.y>.1&&fract(vR.y*13.)<.2) tone=uBig<2.5?0.:2.; } } }
    else if(id==16){ tone=139.+sh; vec2 e=vec2(ax-.034,vR.y-1.683); bool face=vR.z>.03; if(vR.y>1.77||(!face&&vR.y>1.70&&vR.z<-.02)) tone=min(1.,s1); else if(vR.y>1.735||(!face&&vR.y>1.66)) tone=139.+min(1.,sh*.5); if(face){ if(length(e*vec2(.9,1.7))<.017) tone=ax<.036?5.:0.; if(abs(e.y-.026+ (ax-.03)*-.25)<.009&&ax>.01&&ax<.062) tone=0.; if(vR.y<1.648&&vR.y>1.58&&!(vR.y>1.622&&vR.y<1.632&&ax<.022)) tone=s1>.5?1.:0.; if(vR.y<1.632&&vR.y>1.622&&ax<.022) tone=139.; if(abs(vR.x-.034-(vR.y-1.7)*.25)<.006&&vR.y>1.645&&vR.y<1.75) tone=141.; if(uBig>1.5&&uBig<2.5&&vR.y>1.645&&vR.y<1.668&&ax>.02&&ax<.085) tone=9.; } if(vR.y<1.58) tone=139.+min(1.,sh); }
    else if(id==17){ tone=vR.x>9.?0.:fract(vUv.y*3.)<.3?142.:143.+s1; if(abs(fract(vUv.x+.5)-.5)<.05) tone=uRank>2.5?76.:4.; }
    else if(id==10){ float k=vR.x; tone=k<.5?2.+s2+s1:k<1.5?4.+s1:k<2.5?142.+sh:k<3.5?74.+sh:k<4.5?sh:k<5.5?142.+s1:(s1>.5?9.:11.); if(k<.5&&ns(vUv*vec2(9.,9.))>.78) tone-=1.; }
    else { bool cape=vR.x>.5; float k=fract(vUv.x*(cape?8.:9.)); if(cape){ if(uBig<2.5){ tone=back?127.:s1>.5?9.:11.; if(vUv.y>.8+.3*ns(vec2(vUv.x*15.,2.))) discard; if(vUv.y<.09) tone=min(2.,sh); else if(ns(vec2(vUv.x*12.,vUv.y*3.))>.66) tone=11.; } else if(uBig<3.5){ tone=back?148.:148.+sh; if(vUv.y>.84+.24*ns(vec2(vUv.x*13.,5.))) discard; if(vUv.y>.74&&vUv.y<.79) tone=75.; } else { tone=back?74.:3.+sh; if(vUv.y>.93) tone=75.+s1; vec2 q=abs((vUv-vec2(.5,.42))*vec2(1.,1.5)); if(!back&&(q.x<.035&&q.y<.22||q.y<.04&&q.x<.13)) tone=75.+s1; } if(k<.1&&tone<20.&&!back) tone=max(tone-1.,0.); }
      else { if(uBig<1.5){ tone=back?142.:142.+sh; if(fract(vUv.y*4.)<.16) tone=142.; } else if(uBig<2.5){ tone=back?0.:min(2.,sh); if(vUv.y>.72+.35*ns(vec2(vUv.x*22.,1.))) discard; if(ns(vec2(vUv.x*26.,vUv.y*9.))>.62) tone=142.; if(uRank>1.5&&vUv.y>.3&&ns(vec2(vUv.x*20.,vUv.y*4.))>.6) tone=11.; } else if(uBig<3.5){ tone=back?148.:148.+sh; if(vUv.y>.9) tone=uRank>1.5?75.:4.; if(vUv.y>.78+.4*ns(vec2(vUv.x*9.,4.))&&uRank<1.5) discard; } else { tone=uRank>2.5?(back?2.:3.+sh):back?145.:145.+sh; if(vUv.y>.88) tone=uRank>2.5?75.+s1:4.; } if(k<.1&&!back) tone=tone>138.5?tone-min(1.,sh):max(0.,tone-1.); } } }
  // 궁사: 가죽 조끼와 바지, 긴 장화. uBig 5 활 6 석궁 7 투척
  if(uBig>4.5&&uBig<7.5&&(id==3||id==6||id==14||id==16||id==17||id==10)){ float ax=abs(vR.x), sh=s1+s2; bool fr=vR.z>-.02, hi=uRank>2.5; float main=hi?(uBig<5.5?3.:0.):uRank<.5?142.:uBig<5.5?145.:uRank>1.5?0.:uBig<6.5?142.:148., trim=hi?(uBig<5.5?75.:uBig<6.5?9.:149.):uBig>6.5&&uRank>1.5?9.:uRank<.5||uBig>6.5?4.:142.; float body=main<1.?min(2.,sh*.8):main+sh;
    if(id==3){ tone=body;
      if(vR.y>1.02&&ax<.24){ if(vR.y>1.49&&ax<.09) tone=sh>.5?152.:151.; else if(vR.y>1.468&&ax<.11) tone=trim; else if(ax>.15&&vR.y>1.18) tone=uRank<.5||!hi?2.+min(1.,sh):tone; else if(fr&&ax<.006) tone=0.; if(fract(vR.y*16.+ax*9.)<.1&&ax<.15&&!hi) tone=max(tone-1.,main); if(vR.y<1.09) tone=trim; }
      else if(ax>=.24&&vR.y>1.2){ if(ax>.72) tone=ax>.79?(sh>.5?152.:151.):min(1.,s1); else if(ax>.49) tone=hi?body:142.+sh; else { tone=hi||uBig>6.5?body:2.+min(1.,sh); if(fract(ax*17.)<.13) tone=max(tone-1.,0.); } }
      else if(vR.y<=1.02){ if(vR.y>.46){ tone=hi&&uBig<5.5?2.+sh:uBig<5.5&&uRank>.5?142.+min(1.,sh):sh; if(ns(vec2(vR.x*13.+vR.z*9.,vR.y*7.))>.74) tone=max(0.,tone-1.); } else if(vR.y>.43) tone=trim; else { tone=vR.y<.035?0.:hi||uBig>6.5?min(2.,sh):142.+sh; if(vR.y>.08&&fract(vR.y*11.)<.16) tone=0.; } } }
    else if(id==16) tone=tone;
    else if(id==17){ tone=vR.x>9.?0.:fract(vUv.y*3.)<.3?0.:142.+s1; if(abs(fract(vUv.x+.5)-.5)<.04) tone=hi?76.:4.; }
    else if(id==14){ tone=uBig>6.5?(hi?(s1>.5?149.:148.):s1>.5?9.:11.):sh; if(vUv.y>.9&&uBig>6.5) tone=hi?2.:5.; }
    else if(id==10){ float k=vR.x; tone=k<.5?2.+s2+s1:k<1.5?4.+s1:k<2.5?142.+sh:k<3.5?74.+sh:k<4.5?sh:k<5.5?142.+s1:(s1>.5?9.:11.); }
    else if(vR.x>1.5){ tone=uBig<5.5&&hi?2.+sh:157.+sh; if(vUv.y>.07&&vUv.y<.13) tone=trim>100.?9.:trim; }
    else { bool cape=vR.x>.5; float k=fract(vUv.x*(cape?7.:10.)); if(cape){ tone=back?(hi?(uBig<5.5?75.:uBig<6.5?9.:148.):main<1.?127.:main):body; float n=ns(vec2(vUv.x*14.,uBig)); if(uBig>6.5&&hi?vUv.y>.58+.42*n:uBig>5.5?vUv.y>.84+.24*n:vUv.y>.95+.08*n) discard; if(!back&&vUv.y>.78&&vUv.y<.82&&uBig<6.5) tone=trim; if(uBig<5.5&&hi&&vUv.y>.9) tone=75.+s1; if(uBig<6.5&&uBig>5.5&&hi&&!back&&ns(vec2(vUv.x*11.,vUv.y*3.))>.68) tone=9.; }
      else { tone=back?(main<1.?127.:main):body; if(vUv.y>.9) tone=trim; if(uBig>6.5&&vUv.y>.74+.3*ns(vec2(vUv.x*17.,3.))) discard; }
      if(k<.1&&!back) tone=tone>138.5?max(main,tone-1.):max(0.,tone-1.); } }
  // 무희: 여민 저고리, 긴 치마, 넓은 소매. C 는 저고리·겉치마·속치마, T 는 깃과 테두리. 163 분홍 166 보라
  if(uBig>10.5&&(id==3||id==6||id==10||id==16||id==17)){ float ax=abs(vR.x), sh=s1+s2, w=uBig-11.; bool fr=vR.z>-.02;
    float R=uRank; bool w1=w>.5&&w<1.5, w2=w>1.5&&w<2.5, w3=w>2.5;
    // 겉, 겉치마, 속치마 / 테두리. 갈래와 차수마다 다르다
    vec3 C=w<.5?vec3(3.,163.,3.):w1?(R<1.5?vec3(9.,0.,9.):R<2.5?vec3(9.,3.,9.):vec3(0.,9.,0.)):w2?(R<1.5?vec3(3.,148.,3.):R<2.5?vec3(121.,3.,121.):vec3(3.,121.,3.)):(R<1.5?vec3(163.,166.,163.):R<2.5?vec3(166.,163.,166.):vec3(163.,3.,163.)); float T=w<.5?9.:w1?75.:w2?(R<1.5?148.:75.):R<2.5?3.:75.;
    bool bareArm=w2&&R>1.5, bareTop=w2&&R>1.5;
    #define DL(c) ((c)>8.5&&(c)<9.5?(s1>.5?9.:11.):(c)>70.&&(c)<80.?75.+s1+s2*.5:(c)<1.?min(2.,sh*.8):(c)+sh)
    // 비단 무늬: 붉은 바탕(3차는 먹색)에 금빛 넝쿨과 푸른 꽃
    // q 는 미터. 큰 모란과 푸른 잎이 한 줄기로 흘러내리고, 나머지는 민비단이다
    #define SILK(q) { float gd=R>2.5?min(2.,sh*.9):(s1>.5?9.:11.); tone=gd; vec2 u=(q); float st=abs(u.x-.055*sin(u.y*9.+1.)), sp=smoothstep(.13,.05,st); for(int k=0;k<2;k++){ float fk=float(k); vec2 g=vec2((u.x+.5*fk*.16)/.16,(u.y+fk*.075)/.15); vec2 c=floor(g), e=(fract(g)-.5-(vec2(h2(c+fk),h2(c+9.))-.5)*.25)*.155; float on=step(R>2.5?.62:.5,sp+h2(c+4.+fk)*.45), d=length(e), an=atan(e.y,e.x), fr2=.046*(1.+.16*cos(5.*an)); if(on>.5){ if(d<.013) tone=75.; else if(d<fr2) tone=R>2.5?(d<.027?163.+s1:9.):(d<.027?163.+s1:(s1>.5?5.:163.)); else if(d<.078&&cos(3.*an+c.x*2.+c.y)>.45&&tone==gd) tone=s1>.5?146.:145.; } } }
    #define GOLD (75.+s1+s2*.5)
    if(w1&&id==3){ tone=sh>.5?152.:151.;
      if(vR.y>1.02&&(ax<.24||vR.y>1.2&&ax<.345)){ if(vR.y<1.565&&(ax>.1||vR.y<1.565)) SILK(vR.xy); if(ax>.325) tone=GOLD; if(vR.y>1.545&&vR.y<1.565&&ax<.09) tone=GOLD; if(vR.y>1.488&&vR.y<1.5&&ax<.09) tone=GOLD; if(vR.z>-.0&&vR.y<1.5&&vR.x>-.006&&ax<.2&&abs(vR.y-(1.49-vR.x*vR.x*5.5-vR.x*.55))<.0095) tone=GOLD; }
      else if(vR.y<=1.02&&vR.y>.7) SILK(vR.xy) else if(vR.y<.07) tone=vR.y<.018?GOLD:DL(9.); else if(vR.y<1.02&&abs(vR.y-.13)<.011) tone=GOLD;
      if(ax>.66&&ax<.69&&vR.y>1.2) tone=GOLD; }
    else if(w1&&id==6&&vR.x>6.5){ SILK(vec2((vUv.x-.5)*(vR.x<7.5?.95:.45),vUv.y*(vR.x<7.5?.32:R<1.5?.74:R<2.5?.58:.46))) if(back) tone=R>2.5?0.:11.; float hm=(1.-vUv.y)*(vR.x<7.5?.32:R<1.5?.74:R<2.5?.58:.46), sc=.03+.008*abs(sin(vUv.x*22.)); if(hm<sc) tone=R>2.5?min(2.,sh*.9):(s1>.5?9.:11.); if(abs(hm-sc)<.0095||vR.x>7.5&&(vUv.x<.045||vUv.x>.955)) tone=GOLD; }
    else if(id==3){ tone=sh>.5?152.:151.;
      if(vR.y>1.02&&ax<.24){ float v=(vR.y-1.37)*.62, d=ax-v; if(vR.y<1.495||ax>.1) tone=DL(C.x); if(fr&&vR.y>1.37&&d<0.){ tone=vR.y<1.44?4.+min(1.,sh):(sh>.5?152.:151.); } if(fr&&vR.y>1.355&&abs(d)<.013||!fr&&vR.y>1.47&&ax<.1&&vR.y<1.5) tone=DL(T); else if(fr&&vR.y<=1.37&&vR.y>1.2&&abs(vR.x-.02+(1.37-vR.y)*.25)<.006) tone=max(0.,DL(C.x)-1.); if(bareTop&&vR.y>1.40) tone=sh>.5?152.:151.; }
      else if(ax>=.24&&vR.y>1.2){ if(!bareArm&&ax<.7) tone=DL(C.x); if(bareArm){ if(w1&&ax>.48&&ax<.7) tone=ax<.5||ax>.68?75.+s1+s2*.5:min(2.,sh); if(w2&&(abs(ax-.36)<.014||abs(ax-.66)<.014)) tone=75.+s1+s2*.5; } }
      else if(vR.y<=1.02){ tone=vR.y<.1?DL(T):DL(C.z); if(w1){ tone=min(2.,sh*.9); if(vR.y<(R<1.5?.2:R<2.5?.36:.46)) tone=vR.y>(R<1.5?.175:R<2.5?.335:.435)?75.+s1+s2*.5:DL(9.); } if(w2){ tone=vR.y>.68?DL(C.z):vR.y<.05?75.+s1:(sh>.5?152.:151.); if(abs(vR.y-.13)<.013) tone=75.+s1+s2*.5; } } }
    else if(id==17){ if(w1) discard; tone=DL(T); }
    else if(id==10){ float k=vR.x; tone=k<.5?2.+s2+s1:k<1.5?4.+s1:k<2.5?142.+sh:k<3.5?75.+sh:k<4.5?min(2.,sh):k<5.5?(w<.5?163.:w<1.5?142.:w<2.5?148.:163.)+min(2.,.5+sh):(s1>.5?9.:11.); }
    else { float k=vR.x; if(k<.5){ tone=DL(C.z); if(fract(vUv.x*16.)<.12) tone=C.z>8.5&&C.z<9.5?11.:max(C.z,tone-1.); if(vUv.y>.93) tone=DL(T); }
      else if(k<1.5){ tone=back?(C.y<1.?0.:C.y):DL(C.y); if(fract(vUv.x*12.)<.1&&!back) tone=C.y<1.?0.:max(C.y,tone-1.); if(vUv.y>.92||vUv.x<.025||vUv.x>.975) tone=DL(T); else if(vUv.y>.6&&vUv.y<.88&&ns(vec2(vUv.x*30.,vUv.y*13.))>.77) tone=w<1.5&&w>.5?75.+s1:5.; }
      else if(k<2.5){ if(vUv.y>.9+.14*ns(vec2(vUv.x*19.,2.))) discard; tone=min(2.,sh*.8); if(ns(vec2(vUv.x*26.,vUv.y*1.5))>.7) tone=max(0.,tone-1.); }
      else if(k<3.5){ tone=back?(w<.5?163.:w1?(C.x<1.?11.:0.):w<2.5?148.:R>2.5?164.:166.):DL(C.x); if(vUv.y>.9) tone=DL(T); else if(vUv.y>.8&&vUv.y<.84) tone=DL(T); }
      else if(k<4.5) tone=w<.5?163.+sh:w<1.5?75.+sh*.7:w<2.5?(R<1.5?148.:121.)+sh:163.+sh;
      else if(k<5.5){ tone=R<2.5?DL(163.):DL(3.); if(vUv.y>.86) tone=75.+s1+s2*.5; else if(vUv.y>.4&&ns(vec2(vUv.x*26.,vUv.y*9.))>.74) tone=R<2.5?5.:164.+s1; }
      else { tone=back?163.:DL(3.); if(vUv.y>.95||vUv.x<.03||vUv.x>.97) tone=75.+s1+s2*.5; else if(ns(vec2(vUv.x*24.,vUv.y*20.))>.76+.16*(1.-vUv.y)) tone=164.+s1; } } }
  // 무인: 도복. uBig 8 주먹 9 발차기 10 기공. main 겉옷 pant 바지 trim 깃과 띠
  if(uBig>7.5&&uBig<10.5&&(id==3||id==6||id==10||id==16||id==17)){ float ax=abs(vR.x), sh=s1+s2; bool fr=vR.z>-.02, f1=uBig<8.5, f2=uBig<9.5; float R=uRank;
    vec3 C=R<.5?vec3(3.,3.,0.):f1?(R<1.5?vec3(9.,0.,0.):R<2.5?vec3(0.,1.,9.):vec3(0.,0.,75.)):f2?(R<1.5?vec3(148.,3.,2.):R<2.5?vec3(148.,0.,2.):vec3(145.,3.,75.)):(R<1.5?vec3(124.,2.,9.):R<2.5?vec3(0.,1.,9.):vec3(3.,3.,75.));
    #define CL(c) ((c)>8.5&&(c)<9.5?(s1>.5?9.:11.):(c)>70.&&(c)<80.?75.+s1+s2*.5:(c)<1.?min(2.,sh*.8):(c)+sh)
    if(id==3){ tone=139.+sh;
      if(vR.y>1.02&&ax<.24){ float v=max(0.,(vR.y-1.13)*.3); bool open=fr&&vR.z>.0&&ax<v&&vR.y<1.5; bool bare=uBig>9.5&&R<1.5&&R>.5&&vR.x<-.02-(1.42-vR.y)*.35&&vR.y>1.1; bool slv=ax>.185&&R>.5&&f1; if(!open&&!bare&&!slv&&vR.y<1.485){ tone=CL(C.x); if(ns(vR.xy*vec2(11.,7.)+vR.z*5.)>.72) tone=max(C.x<1.?0.:C.x>8.5&&C.x<9.5?11.:C.x,tone-1.); } else if(open||bare){ float y=vR.y; if(ax<.006&&y<1.36) tone=139.; if(abs(y-1.27-ax*.15)<.007&&ax>.02&&fr) tone=139.; if(y<1.24&&abs(fract(y*14.)-.5)<.08&&ax<.07&&fr) tone=139.; } }
      else if(ax>=.24&&vR.y>1.2){ if(R<.5&&ax<.36) tone=3.+sh; if(ax>.31&&ax<.34&&R<.5) tone=2.; if(ax<.44&&abs(vR.y-1.43+(ax-.3)*.5)<.005&&vR.z>-.07) tone=139.; }
      else if(vR.y<=1.02){ if(vR.y>.14) tone=CL(C.y); else tone=vR.y<.03?142.:uBig>8.5&&f2?139.+sh:min(2.,sh); } }
    else if(id==16){ tone=139.+sh; vec2 e=vec2(ax-.034,vR.y-1.683); bool face=vR.z>.03, old=uBig>9.5&&R>1.5&&R<2.5, sage=uBig>9.5&&R>2.5; if(face){ if(length(e*vec2(.82,1.75))<.0175) tone=ax>.024&&ax<.043?0.:5.; if(abs(e.y-.0125)<.0042&&ax>.014&&ax<.057) tone=0.; if(abs(e.y-.029+(ax-.03)*-.3)<.0065&&ax>.013&&ax<.06) tone=sage?3.:0.; if(vR.y<1.628&&vR.y>1.621&&ax<.022) tone=139.; if(vR.y<1.655&&vR.y>1.648&&ax<.01) tone=139.; if(old&&vR.y<1.645&&!(vR.y>1.62&&vR.y<1.629&&ax<.022)&&ns(vR.xy*70.)>.34) tone=min(1.,s1); if(f1&&R>1.5&&abs(vR.x+.03+(vR.y-1.68)*.2)<.0045&&vR.y>1.62&&vR.y<1.74) tone=140.; } if(vR.y<1.58) tone=139.+min(1.,sh); }
    else if(id==17){ tone=CL(C.z); if(abs(fract(vUv.x+.5)-.5)<.03) tone=0.; }
    else if(id==10){ float k=vR.x; tone=k<.5?2.+s2+s1:k<1.5?4.+s1:k<2.5?142.+sh:k<3.5?75.+sh:k<4.5?sh:k<5.5?142.+s1:(s1>.5?9.:11.); }
    else { float k=vR.x, c=k<.5?C.x:k<1.5?(f1?9.:3.):k<2.5?C.z:k<3.5?C.y:k<4.5?C.x:(R>2.5?75.:9.); if(k>4.5&&R>2.5) c=145.; tone=CL(c); float n=ns(vec2(vUv.x*14.,k*3.)); bool low=back; if(low&&k<4.6&&k!=2.) tone=c<1.?127.:c>8.5&&c<9.5?11.:c>70.&&c<80.?74.:c; if(fract(vUv.x*(k>2.5&&k<3.5?7.:9.))<.09&&!low) tone=c<1.?0.:c>8.5&&c<9.5?11.:max(c,tone-1.); if(k<.5){ if(vUv.y>.8+(R<1.5&&f1?.3*n:.24)) discard; if(vUv.y>.88) tone=CL(C.z); } else if(k<1.5){ if(f1&&vUv.y>.82+.22*n) discard; if(vUv.y>.9&&!low&&!f1||vUv.y<.06) tone=75.+s1; } else if(k>3.5&&k<4.5){ if(uBig>9.5&&R>1.5&&R<2.5&&vUv.y>.78+.3*n) discard; if(vUv.y>.93) tone=CL(C.z); } else if(k>4.5&&vUv.y>.9) tone=2.; if(k>2.5&&k<3.5&&vUv.y>.9) tone=CL(C.z); } }
  if(id==16&&vUv.y>.5) tone=lady(s1+s2,s1);
  // 입은 장비의 등급은 몸 둘레의 얇은 빛으로만 나타난다. 알파에 실어 보낸다(1 없음, 2~7 고급~불경)
  if(uInk.x+uInk.y>.5&&(id==10||id==12)){ float k=vR.x, big=step(.5,uBig), q=floor(vR.z+.5), c=0.; // q 부위: 1 몸 2 날 3 등 4 끝. 기성품은 자리로 가늠한다
    if(big<.5&&id==12) c=vUv.y>1.5?ik(uInk.y,32.):vUv.y<.07?0.:ik(uInk.y,1.);
    else if(id==12) c=ik(uInk.y,1.);
    else { if(q<.5){ if(big<.5) q=vUv.y<.04?0.:vUv.y>.86?4.:vR.y>.3?2.:vR.y<-.64&&!(uLook>1.5&&uLook<2.5)?3.:1.; else q=k<.5||(k>3.5&&k<4.5)?1.:k<1.5?2.:k>2.5&&k<3.5?5.:6.; if(uBig>2.5&&uBig<3.5&&k>3.5&&k<4.5) q=5.; if(uBig>10.5) q=k>.5&&k<1.5?2.:k>1.5&&k<2.5?6.:k>2.5&&k<3.5||k>5.5?5.:1.; /* 부채 */ }
      c=q>5.5?ik(uInk.y,1.):q>4.5?ik(uInk.y,32.):q>.5?ik(uInk.x,1.):0.; float o=q>1.5&&q<2.5?ik(uInk.x,32.):q>2.5&&q<3.5?ik(uInk.x,1024.):q>3.5&&q<4.5?ik(uInk.x,32768.):0.; if(o>.5) c=o; }
    if(c>.5) tone=ink(c,big>.5?min(2.,s1+s2):tone>4.5?2.:tone>3.5?1.:0.); }
  float aura=0.; if(uAlt<.5&&uShadow<.5){ if(id>=10&&id<=12){ aura=mod(uGr,10.); /* 강화한 무기: 날을 따라 등급 색이 흐른다. +10 은 더 자주, 더 굵게 */ float up=floor(uGr/10.+.01); if(up>.5){ aura=max(aura,up>1.5?1.:0.)+up*.2; if(fract((vW.x+vW.y+vW.z)*(up>1.5?.9:.6)-uTime*(up>1.5?.75:.45))<(up>1.5?.13:.07)) tone=up>1.5&&s1>.5?5.:uInk.z>.5?ink(uInk.z,1.):50.+mod(uGr,10.); } if(uInk.z>.5) aura=7.+tint(uInk.z)+up*.2; }
    else { float p=id==9||id==14||id==16?1.:id==3&&vR.y<.2?3.:id>=3&&id<=8||id==17?2.:0.; if(p>.5) aura=(p<1.5?uWear.x:p<2.5?uWear.y:uWear.z)-1.; if(p>.5&&aura>-.5&&abs(floor(uInk.w/32.+.01)-p)<.5&&mod(uInk.w,32.)>.5) aura=7.+tint(mod(uInk.w,32.)); } }
  // 슈퍼아머: 흰 테두리와 몸을 훑고 지나가는 흰 결
  if(uHard>.5&&id!=13&&id!=15&&id!=31){ aura=7.; if(fract(vW.y*.42+vW.x*.16-uTime*.6)<.075) tone=5.; else if(l>.6&&tone<4.5) tone+=1.; }
  if(uFlash>.5) tone=5.;
  float oid=float(id);
  if(uAlt>.5&&id!=15){ // 검은 낭인: 흰 옷은 먹빛, 바지와 띠는 검붉게
    oid+=50.; if(id==4||id==5) tone=10.+clamp(tone*.6,0.,2.); else if(id==17||id==11) tone=9.; else if(id!=10&&id!=13&&id!=12&&tone<8.5&&uFlash<.5) tone=tone>4.5?2.:tone>3.5?1.:tone>2.5?1.:0.; }
  gl_FragColor=vec4(tone,oid,vZ,1.+max(0.,aura));
}`;
const VERT = /* glsl */`
attribute vec3 rest; varying vec3 vN; varying vec3 vR; varying vec2 vUv; varying float vZ; varying vec3 vW; varying float vB; uniform float uShadow; uniform vec3 uSun; uniform float uBias; uniform int uId; uniform vec4 uArena; uniform vec3 uLift;
// 투기장과 계단의 높이. 싸움 계산은 평평한 땅에서 하고, 그릴 때만 이 높이만큼 올린다. 방(30)은 이미 제 높이로 지어져 있다
float rise(vec2 p){ if(uLift.x<=0.) return 0.; vec2 q=p-uArena.xy; float t=dot(q,uArena.zw); if(t<-17.5||abs(q.x*uArena.w-q.y*uArena.z)>17.5) return 0.; return uLift.x*clamp((uLift.y+uLift.z-t)/uLift.z,0.,1.); }
void main(){ vec4 w=modelMatrix*vec4(position,1.); vB=rise(w.xz); if(uShadow>.5){ if(uId==30) w.y-=vB; w.xyz-=uSun*(w.y/uSun.y); w.y=.004+rise(w.xz); } else if(uId!=30) w.y+=vB; vW=w.xyz; vN=mat3(modelMatrix)*normal; vR=rest; vUv=uv; vec4 m=viewMatrix*w; vZ=-m.z-uBias; m.z+=uBias; gl_Position=projectionMatrix*m; }`;
const PICK = SS => `
precision highp float; uniform sampler2D t;
// 한 도트의 (색, 부위, 깊이)
vec4 cell(ivec2 c){ ivec2 o=c*${SS}; vec4 s[${SS * SS}]; int k=0; bool same=true; for(int y=0;y<${SS};y++)for(int x=0;x<${SS};x++){ s[k]=texelFetch(t,o+ivec2(x,y),0); if(s[k].xy!=s[0].xy) same=false; k++; } if(same) return s[0]; // 한 도트가 통째로 한 색이면 셀 것도 없다
 
  float bs=-1.; vec4 r=vec4(0.); for(int i=0;i<${SS * SS};i++){ float c1=0.; for(int j=0;j<${SS * SS};j++){ if(s[j].y==s[i].y) c1+= s[j].x==s[i].x?1.35:1.; } float id=s[i].y; if(id==10.||id==60.)c1*=5.; if(s[i].x>8.5&&s[i].x<99.)c1*=3.; if(id==24.)c1*=2.; if(id==11.||id==12.)c1*=2.; if(id==13.||id==63.)c1*=1.4; if(c1>bs){bs=c1;r=s[i];} } return r; }
void main(){ gl_FragColor=cell(ivec2(gl_FragCoord.xy)); }`;
const POST = /* glsl */`
precision highp float; uniform sampler2D t; uniform vec2 px; uniform vec3 pal[16]; uniform vec3 uAcc[12]; uniform vec3 uDye[9]; uniform vec3 uLine; uniform vec3 uLine2; uniform float uOut; uniform float uBg; uniform vec3 uBgC; uniform float uNight; uniform vec4 uGl[8]; uniform vec4 uGc[8]; uniform float uT; varying vec2 vUv;
// 광원: 심지는 희고 멀어질수록 등급 색으로 옅어진다. 도트 격자에 맞춘 점묘로 단을 부드럽게 잇는다
float bay(ivec2 p){ int x=p.x&3,y=p.y&3; int v=(((x^y)&1)<<3)|((y&1)<<2)|(((x^y)&2))|((y&2)>>1); return (float(v)+.5)/16.; }
float hs(float n){ return fract(sin(n*91.7)*4375.5); } float n1(float x){ float i=floor(x),f=x-i; f=f*f*(3.-2.*f); return mix(hs(i),hs(i+1.),f); }
vec3 glow(vec3 col,vec2 p){ for(int i=0;i<8;i++){ vec4 g=uGl[i]; if(g.w<=0.) continue; vec2 d=(p-g.xy)/g.z; float I; if(uGc[i].w>.5){ float r=length(d*vec2(1.,1.35)); I=.95*exp(-r*r*3.2)+.5/(1.+r*r*26.); if(d.y>-.05){ float a=atan(d.x,d.y+.12), s=n1(a*5.+uT*.5+3.)*n1(a*11.-uT*.8+40.); I+=s*1.5*exp(-length(d)*1.5)*smoothstep(1.45,.5,abs(a))*smoothstep(-.05,.12,d.y); } }
    else { float r=length(d*vec2(1.,1.7)); I=.6*exp(-r*r*4.)+(d.y>0.?.75*exp(-d.x*d.x*260.)*exp(-d.y*1.15)+.3*exp(-d.x*d.x*40.)*exp(-d.y*1.5):0.); }
    I=min(1.3,I*g.w); I=floor(I*9.+bay(ivec2(p)))/9.; vec3 c=mix(uGc[i].rgb,vec3(1.),smoothstep(.8,1.3,I)*.85); float k=clamp(I,0.,1.); col=uNight>.5?1.-(1.-col)*(1.-c*k):mix(col,c,k*.75); } return col; }
vec4 cell(ivec2 c){ return texelFetch(t,c,0); }
const vec3 GR[28]=vec3[28](vec3(.64,.65,.69),vec3(.27,.75,.35),vec3(.25,.55,1.),vec3(.66,.39,1.),vec3(1.,.55,.18),vec3(1.,.78,.08),vec3(1.,.14,.22),vec3(.96,.97,1.),vec3(0.83,0.18,0.17),vec3(0.93,0.47,0.12),vec3(0.90,0.68,0.16),vec3(0.20,0.62,0.34),vec3(0.25,0.65,0.88),vec3(0.22,0.33,0.78),vec3(0.53,0.30,0.83),vec3(0.90,0.42,0.62),vec3(0.82,0.85,0.90),vec3(0.3,0.31,0.4),vec3(0.64,0.07,0.25),vec3(0.95,0.64,0.49),vec3(0.96,0.88,0.29),vec3(0.61,0.82,0.24),vec3(0.12,0.65,0.58),vec3(0.50,0.88,0.77),vec3(0.66,0.20,0.56),vec3(0.73,0.64,0.94),vec3(0.54,0.34,0.20),vec3(0.60,0.64,0.71));
// 대장간의 색. 셋씩 어두운 것부터. smith.js 의 INK 와 같은 차례
const vec3 INKS[60]=vec3[60](vec3(0.42,0.07,0.09),vec3(0.83,0.18,0.17),vec3(1.00,0.53,0.42),vec3(0.45,0.20,0.05),vec3(0.93,0.47,0.12),vec3(1.00,0.74,0.40),vec3(0.42,0.29,0.06),vec3(0.90,0.68,0.16),vec3(1.00,0.91,0.52),vec3(0.07,0.27,0.16),vec3(0.20,0.62,0.34),vec3(0.60,0.90,0.56),vec3(0.08,0.28,0.42),vec3(0.25,0.65,0.88),vec3(0.68,0.93,1.00),vec3(0.09,0.12,0.36),vec3(0.22,0.33,0.78),vec3(0.56,0.69,1.00),vec3(0.22,0.10,0.38),vec3(0.53,0.30,0.83),vec3(0.80,0.65,1.00),vec3(0.43,0.13,0.28),vec3(0.90,0.42,0.62),vec3(1.00,0.77,0.86),vec3(0.50,0.53,0.60),vec3(0.82,0.85,0.90),vec3(1.00,1.00,1.00),vec3(0.04,0.04,0.07),vec3(0.13,0.13,0.18),vec3(0.30,0.31,0.40),vec3(0.29,0.03,0.11),vec3(0.64,0.07,0.25),vec3(0.82,0.54,0.62),vec3(0.43,0.29,0.22),vec3(0.95,0.64,0.49),vec3(0.97,0.82,0.75),vec3(0.43,0.40,0.13),vec3(0.96,0.88,0.29),vec3(0.98,0.94,0.65),vec3(0.27,0.37,0.11),vec3(0.61,0.82,0.24),vec3(0.80,0.91,0.62),vec3(0.05,0.29,0.26),vec3(0.12,0.65,0.58),vec3(0.56,0.82,0.79),vec3(0.22,0.40,0.35),vec3(0.50,0.88,0.77),vec3(0.75,0.94,0.88),vec3(0.30,0.09,0.25),vec3(0.66,0.20,0.56),vec3(0.83,0.60,0.78),vec3(0.33,0.29,0.42),vec3(0.73,0.64,0.94),vec3(0.86,0.82,0.97),vec3(0.24,0.15,0.09),vec3(0.54,0.34,0.20),vec3(0.77,0.67,0.60),vec3(0.27,0.29,0.32),vec3(0.60,0.64,0.71),vec3(0.80,0.82,0.85));
const vec3 WAY[9]=vec3[9](vec3(.10,.27,.45),vec3(.27,.60,.84),vec3(.56,.85,.98),vec3(.60,.38,.08),vec3(.94,.70,.15),vec3(1.,.89,.46),vec3(.24,.05,.08),vec3(.50,.08,.11),vec3(.78,.15,.14));
// 야만전사의 살, 쇠, 피. 셋씩 어두운 것부터
const vec3 SKIN[30]=vec3[30](vec3(.36,.19,.14),vec3(.64,.38,.27),vec3(.88,.62,.46),vec3(.17,.12,.11),vec3(.35,.24,.18),vec3(.56,.41,.29),vec3(.16,.2,.17),vec3(.28,.36,.29),vec3(.45,.55,.41),vec3(.12,.16,.3),vec3(.24,.33,.58),vec3(.48,.62,.88),vec3(.86,.63,.55),vec3(.98,.84,.75),vec3(.982,.818,.735),vec3(.935,.7,.635),vec3(.85,.56,.51),vec3(.45,.27,.19),vec3(.13,.095,.1),vec3(.24,.17,.165),vec3(.37,.27,.25),vec3(.95,.8,.715),vec3(1.,.93,.87),vec3(.5,.2,.3),vec3(.74,.34,.45),vec3(.94,.56,.64),vec3(1.,.79,.82),vec3(.27,.17,.4),vec3(.47,.32,.66),vec3(.72,.57,.9));
vec3 ch(float t){ if(t>168.5) return INKS[int(t-168.5)]; if(t>138.5) return SKIN[int(t-138.5)]; if(t>129.5) return uDye[int(t-129.5)]; if(t>120.5) return WAY[int(t-120.5)]; if(t>99.5) return uAcc[int(t-99.5)]; if(t>73.5) return t<74.5?vec3(.33,.19,.1):t<75.5?vec3(.62,.38,.13):t<76.5?vec3(.87,.62,.2):vec3(1.,.88,.55); if(t>39.5){ float b=t>59.5?60.:t>49.5?50.:40.; vec3 c=GR[int(clamp(t-b,0.,6.)+.5)]; return b>55.?c*.5:b>45.?mix(c,vec3(1.),.32):c; } return t>9.5?pal[12+int(clamp(t-10.,0.,3.)+.5)]:t>8.5?pal[11]:pal[int(clamp(t,0.,5.)+.5)]; }
bool solid(float id){ return id>2.5&&id!=13.&&id!=15.&&id!=24.&&id!=30.&&id!=31.&&id!=63.; }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy); vec4 m=cell(c); vec4 nb[4]; nb[0]=cell(c+ivec2(1,0)); nb[1]=cell(c+ivec2(-1,0)); nb[2]=cell(c+ivec2(0,1)); nb[3]=cell(c+ivec2(0,-1));
  vec3 col; float a=1.;
  if(solid(m.y)||m.y==13.||m.y==15.||m.y==24.||m.y==63.){ float tone=m.x;
    if(solid(m.y)&&m.y!=10.&&m.y!=60.) for(int i=0;i<4;i++) if(solid(nb[i].y)&&nb[i].y!=10.&&nb[i].y!=60.&&nb[i].z<m.z-.035&&(nb[i].y!=m.y||nb[i].z<m.z-.1)) tone=tone>99.5?100.+floor((tone-99.9)/3.)*3.:min(tone,tone>2.?1.:0.);
    col=m.x>8.5?ch(m.x):ch(tone); }
  else { bool e=false,f=false; for(int i=0;i<4;i++) if(solid(nb[i].y)&&nb[i].y!=10.&&nb[i].y!=60.){ if((m.y==30.||m.y==31.)&&nb[i].z>m.z) continue; if(nb[i].y>19.5) f=true; else e=true; }
    if(e&&uOut>.5) col=uLine; else if(f&&uOut>.5) col=uLine2; else if(m.y==2.||m.y==30.||m.y==31.){ float t=m.x; if(t>199.5) col=ch(t-100.); else if(t>99.5){ for(int i=0;i<4;i++) if((nb[i].y==30.||nb[i].y==2.)&&nb[i].z<m.z-.12) t=100.+floor((t-100.)/3.)*3.; col=uAcc[int(t-100.+.5)]; } else if(t>19.5) col=ch(t-20.); else { if(m.y==30.) for(int i=0;i<4;i++) if((nb[i].y==30.||nb[i].y==2.)&&nb[i].z<m.z-.12) t=t>9.5?10.:0.; col=t>9.5?pal[12+int(clamp(t-10.,0.,3.)+.5)]:pal[6+int(clamp(t,0.,3.)+.5)]; } } else if(m.y==1.) col=pal[10]; else { col=uBgC; a=uBg; } }
  // 장비의 빛: 몸 바로 바깥 한 도트는 등급 색, 그 바깥 한 도트는 옅게
  if(!solid(m.y)&&m.y!=13.&&m.y!=63.&&m.y!=24.){ float g=0.,k=0.; for(int i=0;i<4;i++) if(nb[i].w>1.5&&nb[i].z<m.z){ g=nb[i].w; k=g>7.5&&g<8.5?.95:nb[i].y==10.?.3+1.6*fract(g+.01):.62; } if(k<=0.){ ivec2 D[8]=ivec2[8](ivec2(2,0),ivec2(-2,0),ivec2(0,2),ivec2(0,-2),ivec2(1,1),ivec2(-1,1),ivec2(1,-1),ivec2(-1,-1)); for(int i=0;i<8;i++){ vec4 q=cell(c+D[i]); if(q.w>1.5&&q.z<m.z&&(q.y!=10.||fract(q.w+.01)>.3)){ g=q.w; k=.12+.03*min(g,7.); break; } } } if(k>0.){ k*=.9+.1*sin(uT*2.4); vec3 q=GR[int(clamp(g-1.,0.,27.4)+.05)]; if(a>.5) col=mix(col,q,k); else { col=q; a=k; } } }
  if(a>.5) col=glow(col,gl_FragCoord.xy);
  gl_FragColor=vec4(col*a,a); }`;
export const THEMES = {
  night: { pal: ['#0a0b12', '#1c1e2b', '#454858', '#878b99', '#c5c8cc', '#f6f4ec', '#13242b', '#183034', '#1f3d3b', '#2f5650', '#080e15', '#ff4a36', '#3a1c22', '#5a2829', '#86402f', '#bf6a42'], line2: '#8e4a48', line: '#dfe9f2', bg: '#13242b', ground: true, shadow: true },
  ink: { pal: ['#0c0b0d', '#201f23', '#4b4a4f', '#8d8b8a', '#cbc8c0', '#fbf9f2', '#e9e4d6', '#e9e4d6', '#e9e4d6', '#e9e4d6', '#0c0b0d', '#d0281a', '#c9b79c', '#d8b48e', '#e2a97c', '#f0c79a'], line2: '#0c0b0d', line: '#0c0b0d', bg: '#e9e4d6', ground: false, shadow: true },
  crypt: { pal: ['#0a0b12', '#1c1e2b', '#454858', '#878b99', '#c5c8cc', '#f6f4ec', '#101019', '#1a1b29', '#272a3c', '#40455c', '#07070d', '#ff4a36', '#2b161d', '#4a2126', '#74362c', '#ab5a38'], line2: '#9a4a46', line: '#dfe9f2', bg: '#07070c', ground: true, shadow: true },
  cryptink: { pal: ['#0c0b0d', '#201f23', '#4b4a4f', '#8d8b8a', '#cbc8c0', '#fbf9f2', '#bdb5a3', '#d3ccbb', '#e2dccd', '#f1ecdf', '#3a3634', '#d0281a', '#c08d70', '#dcaa86', '#ebc09b', '#f7d9b6'], line2: '#0c0b0d', line: '#0c0b0d', bg: '#e9e4d6', ground: true, shadow: true },
  home: { pal: ['#0a0b12', '#1c1e2b', '#454858', '#878b99', '#c5c8cc', '#f6f4ec', '#13242b', '#183034', '#1f3d3b', '#2f5650', '#080e15', '#ff4a36', '#3a1c22', '#5a2829', '#86402f', '#bf6a42'], line2: '#8e4a48', line: '#dfe9f2', bg: '#13242b', ground: true, shadow: true, clear: true },
  homeink: { pal: ['#0c0b0d', '#201f23', '#4b4a4f', '#8d8b8a', '#cbc8c0', '#fbf9f2', '#e9e4d6', '#e9e4d6', '#e9e4d6', '#e9e4d6', '#0c0b0d', '#d0281a', '#c9b79c', '#d8b48e', '#e2a97c', '#f0c79a'], line2: '#0c0b0d', line: '#0c0b0d', bg: '#e9e4d6', ground: false, shadow: true, clear: true },
  sprite: { pal: ['#0a0b12', '#1c1e2b', '#454858', '#878b99', '#c5c8cc', '#f6f4ec', '#000', '#000', '#000', '#000', '#000', '#ff4a36', '#3a1c22', '#5a2829', '#86402f', '#bf6a42'], line2: '#0a0b12', line: '#0a0b12', bg: '#000', ground: false, shadow: false, clear: true },
};
export class PixelRenderer {
  constructor(canvas, W, H) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance', premultipliedAlpha: true }); this.r.autoClear = false; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.setPixelRatio(1);
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 40); this.yaw = 0; this.pitch = .5; this.px = .021; this.target = new THREE.Vector3(0, .85, 0); this.outline = true; this.shake = [0, 0];
    this.uL = { value: new THREE.Vector3() }; this.uSun = { value: new THREE.Vector3(-.75, 1, -.1).normalize() }; this.uShadow = { value: 0 }; this.uRoom = { value: 0 }; this.uFar = { value: 99 }; this.uBox = { value: new THREE.Vector4(0, 0, 7.48, 6.98) }; this.uArena = { value: new THREE.Vector4() }; this.uLift = { value: new THREE.Vector3() }; this.uTime = { value: 0 }; this.uLand = { value: new THREE.Vector3() }; this.deep = 0; this.ss = 3; this.uPlain = { value: 0 }; this.uLamp = { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -99, 0, 0)) }; this.uFlick = { value: this.uLamp.value.map(v => v.clone()) };
    this.fs = new THREE.Scene(); this.fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.post = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: POST, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, pal: { value: [] }, uAcc: { value: Array.from({ length: 12 }, () => new THREE.Vector3()) }, uDye: { value: Array.from({ length: 9 }, () => new THREE.Vector3()) }, uLine: { value: null }, uLine2: { value: null }, uOut: { value: 1 }, uBg: { value: 1 }, uBgC: { value: null }, uNight: { value: 1 }, uT: this.uTime, uGl: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uGc: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) } } }); this.glows = [];
    this.pick = new THREE.ShaderMaterial({ vertexShader: this.post.vertexShader, fragmentShader: PICK(3), depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: null } } }); this.ps = new THREE.Scene(); const pq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.pick); pq.frustumCulled = false; this.ps.add(pq);
    this.fs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post)); this.size(W, H); this.theme('night');
  }
  // 장식 줄이기: 풀·꽃·돌과 바닥의 잎, 흩날리는 불티를 그리지 않는다
  get plain() { return this.uPlain.value > 0; } set plain(v) { this.uPlain.value = v ? 1 : 0; }
  // 한 도트를 몇×몇으로 세어 고를지. 느린 기기에서는 낮춘다
  quality(n) { if (n === this.ss) return; this.ss = n; this.pick.fragmentShader = PICK(n); this.pick.needsUpdate = true; this.size(this.W, this.H); }
  size(W, H) { const SS = this.ss || 4; this.W = W; this.H = H; this.r.setSize(W, H, false); this.rt?.dispose(); this.lo?.dispose(); const o = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; this.rt = new THREE.WebGLRenderTarget(W * SS, H * SS, o); this.lo = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: false }); this.pick.uniforms.t.value = this.rt.texture; this.post.uniforms.t.value = this.lo.texture; }
  theme(n) { this.uFar.value = n.startsWith('home') ? 20 : 99; const c = h => { const v = parseInt(h.slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16); return new THREE.Vector3((v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255); }; this.tn = n; const u = this.post.uniforms; let T = THEMES[n]; if (n === 'home' && this.soil) T = { ...T, pal: T.pal.map((c, i) => this.soil[i - 6] || c) }; /* 거처의 배경에 맞춘 땅 */ if (this.deep && n.startsWith('crypt')) { const w = paint(T, this.deep, n === 'cryptink'); T = w.T; u.uAcc.value = w.acc.map(c); } this.T = T; u.pal.value = T.pal.map(c); u.uLine.value = c(T.line); u.uLine2.value = c(T.line2); u.uBgC.value = c(T.bg); u.uBg.value = T.clear ? 0 : 1; }
  // 몇 번째 스테이지의 땅인가. 0 이면 던전 밖
  world(d) { this.deep = d; if (d) this.uLand.value.set(land(d), after(d), blendOf(d)); else this.uLand.value.set(0, 0, 0); if (this.tn.startsWith('crypt')) this.theme(this.tn); }
  mat(id, o = {}) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, blending: THREE.NoBlending, uniforms: { uId: { value: ID[id] }, uL: this.uL, uSun: this.uSun, uShadow: this.uShadow, uOp: o.op || { value: 1 }, uFlash: o.flash || { value: 0 }, uHard: o.hard || { value: 0 }, uBig: o.big || { value: 0 }, uMake: o.make || NO4, uInk: o.ink || NO4, uAlt: { value: o.alt ? 1 : 0 }, uGr: o.grade || { value: 0 }, uLook: o.look || { value: 0 }, uRank: o.rank || { value: 0 }, uWear: o.wear || { value: new THREE.Vector3() }, uFar: this.uFar, uRage: o.rage || { value: 0 }, uRoom: this.uRoom, uTime: this.uTime, uLamp: this.uFlick, uBox: this.uBox, uLand: this.uLand, uPlain: this.uPlain, uArena: this.uArena, uLift: this.uLift, uBias: { value: o.bias || 0 } } }); }
  mesh(geo, id, o = {}) { if (!geo.attributes.rest) geo.setAttribute('rest', o.rest || new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3)); const m = new THREE.Mesh(geo, this.mat(id, o)); m.frustumCulled = false; m.renderOrder = id === 'ground' ? 3 : id === 'room' ? 2 : id === 'mark' ? 4 : 0; m.userData = { /* 앞의 것부터 그려 가려질 바닥은 칠하지 않는다 */ id, shadow: o.shadow === 1 || o.shadow !== false && id !== 'ground' && id !== 'trail' && id !== 'fx' && id !== 'room' && id !== 'mark' && id !== 'dust' }; this.scene.add(m); return m; }
  camera() { const { cam, yaw, pitch, px, W, H } = this; const f = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), rt = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), up = f.clone().cross(rt);
    const t = this.target; { const x = t.dot(rt) / px, y = t.dot(up) / px; this.frac = [x - Math.round(x), y - Math.round(y)]; } const a = (Math.round(t.dot(rt) / px) + Math.round(this.shake[0])) * px, b = (Math.round(t.dot(up) / px) + Math.round(this.shake[1])) * px; const c = rt.clone().multiplyScalar(a).addScaledVector(up, b).addScaledVector(f, t.dot(f)); // 도트 격자에 맞춰 떨림 방지
    cam.position.copy(c).addScaledVector(f, 15); cam.up.set(0, 1, 0); cam.lookAt(c); cam.left = -W / 2 * px; cam.right = W / 2 * px; cam.top = H / 2 * px; cam.bottom = -H / 2 * px; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    this.uL.value.copy(rt).multiplyScalar(-.55).addScaledVector(up, .62).addScaledVector(f, .56).normalize(); this.uSun.value.set(0, 0, 0).addScaledVector(rt, .85).addScaledVector(new THREE.Vector3(f.x, 0, f.z).normalize(), .25).setY(.95).normalize(); }
  render() { this.camera(); { const t = this.uTime.value; this.uLamp.value.forEach((v, i) => { const f = this.uFlick.value[i].copy(v); f.w *= 1 + .07 * Math.sin(t * 11 + i * 2.3) + .05 * Math.sin(t * 23 + i); }); } /* 불빛의 일렁임은 도트마다 말고 한 번만 센다 */ { const u = this.post.uniforms, G = this.glows; u.uNight.value = this.T.bg === '#e9e4d6' ? 0 : 1; for (let i = 0; i < 8; i++) { const g = G[i], v = u.uGl.value[i]; if (!g) { v.w = 0; continue; } const [x, y] = this.project(g.p), c = g.c; v.set(x * this.W, (1 - y) * this.H, g.r / this.px, g.i); u.uGc.value[i].set(c[0], c[1], c[2], g.ray ? 1 : 0); } } const { r, scene, cam } = this, ch = scene.children; r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear();
    const vis = ch.map(m => m.visible); ch.forEach(m => { if (m.userData.id === 'ground') m.visible = this.T.ground && !this.bare; }); this.uShadow.value = 0; r.render(scene, cam);
    if (this.T.shadow) { ch.forEach((m, i) => m.visible = vis[i] && m.userData.shadow); this.uShadow.value = 1; r.render(scene, cam); this.uShadow.value = 0; } ch.forEach((m, i) => m.visible = vis[i]);
    r.setRenderTarget(this.lo); r.render(this.ps, this.fc);
    r.setRenderTarget(null); this.post.uniforms.uOut.value = this.outline ? 1 : 0; r.render(this.fs, this.fc); }
  lift(x, z) { const { x: h, y: r, z: l } = this.uLift.value; if (h <= 0) return 0; const A = this.uArena.value, a = x - A.x, b = z - A.y, t = a * A.z + b * A.w; return t < -17.5 || Math.abs(a * A.w - b * A.z) > 17.5 ? 0 : h * Math.max(0, Math.min(1, (r + l - t) / l)); }
  project(v) { const p = v.clone(); p.y += this.lift(v.x, v.z); p.project(this.cam); return [(p.x + 1) / 2, (1 - p.y) / 2]; }
}
