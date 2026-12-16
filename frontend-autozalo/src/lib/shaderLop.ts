/** Shader của hai lớp vẽ three.js (spec 2026-12-16 mục 1; chép từ FS_BG / FS_METAL của mẫu artifact, đổi tên uniform).
 *  Lớp 1 (`FS_NEN`): nền chuyển màu dọc + ba vệt sáng mờ trôi chậm. Lớp 3 (`FS_KIM_LOAI`): viền kim loại xước dày 16px
 *  cách mép 6px (bo 30px ngoài, 18px trong), gờ sáng/tối theo hướng sáng trên trái, vệt quét, bóng đổ vào trong. */
export const VS='void main(){gl_Position=vec4(position.xy,0.,1.);}';

export const FS_NEN=`uniform vec2 uRes;uniform float uTime;uniform vec3 uMau0;uniform vec3 uMau1;uniform vec4 uVet[3];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float b(vec2 p,vec2 c,float k){vec2 d=p-c;return exp(-dot(d,d)*k);}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 a=vec2(uRes.x/uRes.y,1.);vec2 p=uv*a;vec3 c=mix(uMau0,uMau1,uv.y);
 c=mix(c,uVet[0].rgb,uVet[0].a*b(p,vec2(.28+.1*sin(uTime*.11),.78+.06*cos(uTime*.13))*a,3.));
 c=mix(c,uVet[1].rgb,uVet[1].a*b(p,vec2(.82+.08*cos(uTime*.09),.32+.1*sin(uTime*.12))*a,2.6));
 c=mix(c,uVet[2].rgb,uVet[2].a*b(p,vec2(.55+.14*sin(uTime*.07),.08)*a,3.));
 c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}`;

export const FS_KIM_LOAI=`uniform vec2 uRes;uniform float uTime;uniform float uDpr;uniform float uMuc;uniform float uGoc;uniform vec3 uTint;
uniform float uQuet;uniform float uBong;uniform vec3 uMauBong;uniform vec3 uMauKinh;
float h(float x){return fract(sin(x*12.9898)*43758.5453);}
float sd(vec2 p,vec2 b,float k){vec2 q=abs(p)-b+k;return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}
void main(){vec2 R=uRes/uDpr;vec2 c=R*.5;vec2 px=gl_FragCoord.xy/uDpr;vec2 p=px-c;
 float o=sd(p,c-6.,30.);float i=sd(p,c-22.,18.);
 float inO=1.-smoothstep(-.7,.7,o);float outI=smoothstep(-.7,.7,i);float band=inO*outI;
 vec2 g=normalize(vec2(sd(p+vec2(1.,0.),c-6.,30.)-sd(p-vec2(1.,0.),c-6.,30.),sd(p+vec2(0.,1.),c-6.,30.)-sd(p-vec2(0.,1.),c-6.,30.))+1e-5);
 float k=clamp(-o/16.,0.,1.);vec2 L=normalize(vec2(-1.,1.2));
 float s=mix(dot(g,L),dot(-g,L),smoothstep(.35,.65,k))*sin(k*3.14159);
 float along=abs(g.x)>abs(g.y)?px.x:px.y;float br=(h(floor(along*.9))-.5)*.07+(h(floor(along*3.1))-.5)*.035;
 float sw=exp(-pow((px.x-px.y*.6)-mod(uTime*160.,R.x+R.y+900.)+450.,2.)/5000.);
 vec3 col=vec3(uGoc+.22*s+br)*uTint+sw*uQuet;
 float sh=(1.-outI)*exp(i/14.)*uBong;
 float gw=(1.-outI)*exp(-pow((px.x+px.y)*.5-mod(uTime*40.,R.x+R.y)+R.y*.2,2.)/60000.)*.07;
 vec3 rgb=band>0.?col:mix(uMauBong,uMauKinh,gw/(sh+gw+1e-4));
 float al=max(band,sh+gw);gl_FragColor=vec4(rgb,al*uMuc);}`;

type V3=[number,number,number];
type V4=[number,number,number,number];
export type ThamSoLop={nen:{mau0:V3;mau1:V3;vet:[V4,V4,V4]};kimLoai:{goc:number;tint:V3;quet:number;bong:number;mauBong:V3;mauKinh:V3}};
/** Tham số theo nền sáng/tối, đúng các giá trị của artboard Main (sáng) và Dark (tối). */
export const THAM_SO:Record<'light'|'dark',ThamSoLop>={
 light:{nen:{mau0:[.858,.886,.862],mau1:[.925,.937,.918],vet:[[.97,.976,.962,.6],[.78,.835,.80,.45],[.85,.88,.925,.4]]},
  kimLoai:{goc:.70,tint:[.97,.99,1.02],quet:.38,bong:.22,mauBong:[.15,.19,.24],mauKinh:[1,1,1]}},
 dark:{nen:{mau0:[.055,.063,.075],mau1:[.105,.118,.137],vet:[[.16,.18,.22,.55],[.10,.15,.24,.5],[.14,.12,.20,.35]]},
  kimLoai:{goc:.34,tint:[.95,.98,1.04],quet:.30,bong:.45,mauBong:[0,0,0],mauKinh:[.75,.82,1]}},
};
