(function(){let e=Math.PI*2,t=(e,t,n)=>Math.min(n,Math.max(t,e)),n=(e,t)=>e.map((e,n)=>e+t[n]),r=(e,t)=>e.map((e,n)=>e-t[n]),i=(e,t)=>e.map(e=>e*t),a=(e,t)=>e.reduce((e,n,r)=>e+n*t[r],0),o=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],s=e=>Math.hypot(...e),c=e=>i(e,1/(s(e)||1)),l=()=>[0,0,0,1],u=e=>[-e[0],-e[1],-e[2],e[3]],d=(e,t)=>[...n(n(i(t.slice(0,3),e[3]),i(e.slice(0,3),t[3])),o(e,t)),e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]],f=e=>{let t=s(e);return[...i(e,t?Math.sin(t/2)/t:.5),Math.cos(t/2)]},p=e=>{let t=e[3]<0?-1:1,n=i(e.slice(0,3),t),r=s(n);return i(n,r?2*Math.atan2(r,t*e[3])/r:2)},m=(e,t)=>n(t,i(o(e,n(o(e,t),i(t,e[3]))),2)),h=[[.874,.9585],[.78,.839],[.963,.9728],[.78,.839],[.847,.866]],g=`
uniform int sheetIndex;
float fitShell(vec3 p,float r){
  const vec2 slots[5]=vec2[5](${h.map(e=>`vec2(`+e.join(`,`)+`)`).join(`,`)});
  vec2 ab=slots[sheetIndex];
  // A bounded, strictly increasing map preserves distinct front/back sleeve
  // walls and fold relief. Its derivative stays finite at diving tips.
  // Applying the interval everywhere also covers large action/head lag,
  // including chart regions entering each other's support during a frame.
  const float spans[5]=float[5](${[.07,.07,.04,.07,.07].map(e=>e.toFixed(3)).join(`,`)});
  const float centres[5]=float[5](${[.938,.938,.975,.938,.938].map(e=>e.toFixed(3)).join(`,`)});
  float x=(r-centres[sheetIndex])/spans[sheetIndex];
  float t=.5+.5*x/sqrt(1.+x*x);
  return mix(ab.x,ab.y,t);
}`,_=`
float wallCoverage(float r){
  float aa=max(fwidth(r),.0001);
  return 1.-smoothstep(1.-aa,1.+aa,r);
}
float wallRayRadius(float r){
  float u=(r-.885)/.115;
  float rWrap=.8400599+.8195300*(r-.885)+.0056941*u*u;
  return rWrap-.012*smoothstep(.96,1.,r);
}
`,v=.94;function y(e){return e<=.94?1:1+(e-v)/.9185586434245455}let b=1.034,x=.036,S=.106,C=.112,w=.82,T=1.105,E=1.12,D=.042,O=Object.freeze([[.27,.095],[.618,.134]]),k=y(Math.max(...h.map(e=>e[1]))),A=k*v,j=Math.sqrt(Math.max(0,.998**2-A**2)),M=.035,N=.06,ee=.084,P=Object.freeze([`spiral`,`star4`,`heart`,`xd`,`x_eye`,`puppy`,`flat`,`angry`,`ring`,`shock_o`,`spark_wink`,`diamond`]),te=Object.freeze({spiral:{id:1,outerR:.165,shadowW:.145,shadowL:.145,kap:0,label:`螺旋圈圈`,glyph:`@ @`},star4:{id:2,outerR:.188,shadowW:.132,shadowL:.15,kap:0,label:`四角星`,glyph:`✦ ✦`},heart:{id:3,outerR:.168,shadowW:.13,shadowL:.122,kap:0,label:`心跳爱心`,glyph:`♥ ♥`},xd:{id:4,outerR:.155,shadowW:.115,shadowL:.105,kap:0,label:`爆笑 ><`,glyph:`> <`},x_eye:{id:5,outerR:.158,shadowW:.115,shadowL:.115,kap:0,label:`叉叉 ××`,glyph:`× ×`},puppy:{id:6,outerR:.172,shadowW:.126,shadowL:.114,kap:0,label:`委屈泪珠`,glyph:`◕ ◕`},flat:{id:7,outerR:.136,shadowW:.124,shadowL:.036,kap:0,label:`死鱼杠`,glyph:`- -`},angry:{id:8,outerR:.146,shadowW:.105,shadowL:.095,kap:0,label:`奶凶怒目`,glyph:`◣ ◢`},ring:{id:9,outerR:.142,shadowW:.132,shadowL:.132,kap:0,label:`思考光环`,glyph:`◎ ◎`},shock_o:{id:10,outerR:.162,shadowW:.108,shadowL:.148,kap:0,label:`惊呆 OO`,glyph:`O O`},spark_wink:{id:11,outerR:.188,shadowW:.132,shadowL:.136,kap:0,label:`星+月混搭`,glyph:`✦ ⌒`},diamond:{id:12,outerR:.184,shadowW:.128,shadowL:.162,kap:0,label:`得意棱星`,glyph:`◈ ◈`}}),ne=Object.freeze(Object.fromEntries(Object.values(te).map(e=>[e.id,e])));function F(e){return te[e]?.id||0}function I(e,n,r){let i=t((r-e)/(n-e),0,1);return i*i*(3-2*i)}function L(e=`m3`){let n=e===`m23`,s=n?E:b,l=n?D:x,u=n?1:E/b,d=c([-.12,1,0]);return O.map(([e,f],p)=>{let m=e*u,h=f*u,g=c([m,h,Math.sqrt(Math.max(0,1-m*m-h*h))]),_=c(r(d,i(g,a(d,g)))),v=c(o(_,g)),y=n?S:p===1?S*1.05:S;return{index:p,c:i(g,s),across:v,up:_,radial:g,radius:S,rxBase:y,halfShaft:C,halfThick:l,orbitRadius:s,yaw:Math.atan2(g[0],g[2]),pitch:Math.asin(t(g[1],-1,1))}})}let re=Object.freeze(L(`m3`)),ie=Object.freeze(c(n(re[0].radial,re[1].radial)));Math.atan2(ie[0],ie[2]),Math.asin(t(ie[1],-1,1)),re[1].yaw-re[0].yaw;function ae(e,t,n=M){let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*r*n/6}function R(e,t,n=M){let r=Math.max(n-Math.abs(e-t),0)/n;return e<t?1-.5*r*r:.5*r*r}function z(e,t,n){return[n*e+(1-n)*ae(e,t,M),n+(1-n)*R(e,t,M)]}function B(e=0,t=0,n=1,r=0){let i=Math.cos(e),a=Math.sin(e),o=i+t*a,s=-a+t*i,c=a,l=i;if(n<=1.0001)return[o,c,s,l];let u=Math.cos(r),d=Math.sin(r),f=n,p=1/Math.sqrt(n),m=f*u*u+p*d*d,h=(f-p)*u*d,g=h,_=f*d*d+p*u*u;return[m*o+h*c,g*o+_*c,m*s+h*l,g*s+_*l]}function oe(e,n={},r=null){let i=e.orbitRadius??1.034,a=e.halfThick??.036,o=e.rxBase??e.radius??.106,s=e.radius??.106,c=e.halfShaft??.112,l=t(n.tau??0,0,1),u=0,d,f,p,m,h=n.kappa??0;if(l<=.5){let e=l*2;u=0,d=o+(ee-o)*e,f=s+(ee-s)*e,p=c*(1-e),m=l<1e-4?h:h*(1-I(0,.35,l))}else{let e=(l-.5)*2;u=1,d=ee+-.034*e,f=ee+-.034*e,p=.104*e,m=h*I(0,1,e)}let g=t(n.sx??1,.45,1.45),_=t(n.sy??1,.095,1.55),v=t(n.smear??1,1,1.45);g*v>1.45&&(v=Math.max(1,1.45/g),g*v>1.45&&(g=1.45/v));let y=(u?f+p:d)*g,b=(u?d:f+p)*_,x=y>1e-5?1.08/y:12,S=b>1e-5?.74/b:12,C=Math.min(x,S);m=t(m,-C,C);let T=t(n.lidEps??1,N,1),E=n.cTop??.5,D=n.cBot??-.5,O=.09000000000000001;if(E-D<O){let e=.5*(E+D);E=e+.5*O,D=e-.5*O}let k=t(n.lidTilt??0,-.55,.55),A=t(n.roll??0,-.65,.65),j=t(n.shear??0,-.35,.35),M=n.smearAng??0,P=B(A,j,v,M),te=P[0]*P[3]-P[2]*P[1];te<=.22&&(P=[1,0,0,1],te=1);let ne=Math.hypot(P[0],P[1])+Math.hypot(P[2],P[3]),F=Math.hypot(y,b)*Math.max(1,ne*.72);if(F>.56*i){let e=.56*i/F;P=P.map(t=>t*e)}return P=P.map(e=>e*w),{eyeFA:r?r.across:e.across,eyeFU:r?r.up:e.up,eyeFR:r?r.radial:e.radial,eyeGen:[d,f,a,p],eyeBend:[u,m,g,_],eyeLid:[E,D,k,T],eyeLin:P,eyeR:i,halfX:y,halfY:b}}function se(e){return oe(e,{lidEps:1})}function ce(e,t,n){let{eyeFA:r,eyeFU:i,eyeFR:a,eyeGen:o,eyeBend:s,eyeLid:c,eyeLin:l,eyeR:u}=n,[d,f,p,m]=o,[h,g,_,v]=s,[y,b,x,S]=c,[C,w,T,E]=l,D=d*e[0],O=f*e[1]+m*t,k=p*e[2],A=e[0]/d,j=e[1]/f,M=e[2]/p,N=1;if(h>.5){let e=D;D=O,O=-e;let t=A;A=j,j=-t}D*=_,O*=v,A*=v,j*=_,M*=_*v,N*=_*v;let ee=g*D,P=Math.cos(ee),te=Math.sin(ee),ne=Math.sin(.5*ee),F=ee*ee,I=F<1e-6?1-F/6:te/ee,L=F<4e-6?1-F/24:ne/(.5*ee),re=1+g*O;{let e=P*A+re*te*j,t=-te*A+re*P*j;A=e,j=t,M*=re,N*=re}{let e=D*I+O*te,t=O*P-D*ne*L;D=e,O=t}let ie=z(O-x*D,y,S),ae=z(-ie[0],-b,S),R=ie[1]*ae[1];A=R*A-x*(1-R)*j,M*=R,N*=R,O=-ae[0]+x*D;let B=C*E-T*w;{let e=E*A-w*j,t=-T*A+C*j;A=e,j=t,M*=B,N*=B}{let e=C*D+T*O,t=w*D+E*O;D=e,O=t}let oe=u,se=(D*D+O*O)/(oe*oe),ce=1-se*(1/6-se*(1/120-1/5040*se)),le=1/3-se*(1/30-se*(1/840-1/45360*se)),ue=1-se*(.5-se*(1/24-se*(1/720-1/40320*se))),de=D*r[0]+O*i[0],fe=D*r[1]+O*i[1],pe=D*r[2]+O*i[2],me=ce/oe,he=ue*a[0]+me*de,ge=ue*a[1]+me*fe,_e=ue*a[2]+me*pe,ve=(oe+k)/oe,ye=le/(oe*oe),be=ve*(ce*r[0]-me*D*a[0]-ye*D*de),xe=ve*(ce*r[1]-me*D*a[1]-ye*D*fe),V=ve*(ce*r[2]-me*D*a[2]-ye*D*pe),Se=ve*(ce*i[0]-me*O*a[0]-ye*O*de),H=ve*(ce*i[1]-me*O*a[1]-ye*O*fe),Ce=ve*(ce*i[2]-me*O*a[2]-ye*O*pe),we=oe+k,Te=[we*he,we*ge,we*_e],Ee=H*_e-Ce*ge,De=Ce*he-Se*_e,Oe=Se*ge-H*he,ke=ge*V-_e*xe,Ae=_e*be-he*V,je=he*xe-ge*be,Me=xe*Ce-V*H,Ne=V*Se-be*Ce,Pe=be*H-xe*Se,Fe=A*Ee+j*ke+M*Me,Ie=A*De+j*Ae+M*Ne,U=A*Oe+j*je+M*Pe,Le=Fe*Fe+Ie*Ie+U*U,W=Le>1e-30?1/Math.sqrt(Le):0;return{p:Te,n:W?[Fe*W,Ie*W,U*W]:[he,ge,_e],det:N*ve*ve*ce,xy:[D,O]}}let le=(()=>{let t=[];for(let e=0;e<16;e++){let n=e/16*Math.PI/2,r=Math.cos(n),i=Math.sin(n);t.push({e:[r,i,0],cv:1}),t.push({e:[-r,i,0],cv:1}),t.push({e:[r,-i,0],cv:-1})}for(let e=0;e<8;e++){let n=e/8*(Math.PI/2);t.push({e:[-Math.cos(n),-Math.sin(n),0],cv:-1})}for(let e=0;e<8;e++){let n=-.75+e/7*1.5;t.push({e:[1,0,0],cv:n})}for(let e=0;e<8;e++){let n=-.75+e/7*1.5;t.push({e:[-1,0,0],cv:n})}for(let n=0;n<8;n++){let r=n/8*e,i=n%2==0?1:-1;t.push({e:[Math.cos(r)*.7,Math.sin(r)*.7,i*.7141428],cv:Math.sin(r)})}return t.push({e:[0,0,1],cv:0},{e:[0,0,-1],cv:0}),t.slice(0,96)})();function ue(e,t,n,s,l,p,h=null){let g=I(-.1,.4,m(p,ie)[2]),_=t*g,v=n*g,y=s/E*g,b=l/E*g,x=!!(h&&(Math.abs(h[0])>=1e-9||Math.abs(h[1])>=1e-9||Math.abs(h[2])>=1e-9));if(!x&&Math.abs(_)<1e-9&&Math.abs(v)<1e-9&&Math.abs(y)<1e-9&&Math.abs(b)<1e-9)return{across:e.across,up:e.up,radial:e.radial};let S=d(f([0,_,0]),f([-v,0,0])),C=d(f([0,y,0]),f([-b,0,0])),w=d(S,C),T=x?c(d(f(h),w)):w,D=d(u(p),d(T,p)),O=c(m(D,e.radial)),k=m(D,e.across),A=c(r(k,i(O,a(k,O))));return{across:A,up:c(o(O,A)),radial:O}}function de(e,l,u,d,f,p,h=null){let g=oe(e,l,ue(e,u+(l.eyeYawOff||0),d+(l.eyePitchOff||0),l.dx||0,l.dy||0,f,h)),_=g.eyeR,v=g.eyeGen[2],[y,b]=g.eyeBend,[x,S,,C]=g.eyeLid,[T,E,D,O]=g.eyeLin,k=i(g.eyeFR,_),A=0;for(let e=0;e<le.length;e++){let t=le[e],n=ce(t.e,t.cv,g),r=Math.hypot(n.p[0]-k[0],n.p[1]-k[1],n.p[2]-k[2]);r>A&&(A=r)}let j=(A+v)*1.02,M=Math.round(l.symId||0),N=M>0?t(l.symMorph??0,0,1):0,ee=e.index===0?-1:1,P=l.symSpin||0,te=t(l.symPulse??1,.72,1.35),F=t(l.symTopCut??.5,-.2,.5),I=t((l.symSx??l.sx??1)*te,.45,1.45),L=t((l.symSy??l.sy??1)*te,.12,1.48),re=ne[M]||null,ie=[0,0,0,_],ae=[1,0,0],R=[0,1,0],z=[0,0,1];if(N>.001){let e=Math.max(A,Math.hypot(g.halfX,g.halfY)),s=(re?re.outerR:.175)*Math.max(I,L)+.016,u=N>=.99?s:Math.max(e,s);j=Math.max(j,(u+v)*1.06);let d=Math.min(.42,u+.022),p=_-Math.sqrt(Math.max(.1,_*_-d*d)),h=_-.5*p;ie=[N,1.16*d,1.26*(v+.5*p+.01),h];let y=c(m(f,g.eyeFR)),b=m(f,g.eyeFA),x=c(r(b,i(y,a(b,y)))),S=c(o(y,x)),C=t(l.roll??0,-.65,.65),w=Math.cos(C),T=Math.sin(C);ae=c(n(i(x,w),i(S,T))),R=c(r(i(S,w),i(x,T))),z=y}let B=e=>{let t=m(f,e);return[t[0]*p[0],t[1]*p[1],t[2]*p[2]]},se=B(k),de=n(i(g.eyeFA,T),i(g.eyeFU,E)),fe=n(i(g.eyeFA,D),i(g.eyeFU,O)),pe=B(de),me=B(fe),he=s(pe)||1,ge=s(me)||1,_e=i(pe,1/he),ve=r(me,i(_e,a(me,_e))),ye=c(ve),be=g.halfX,xe=g.halfY,V=0,Se=b;if(y>.5&&Math.abs(b)>.001){let e=Math.min(1.08,Math.abs(b)*g.halfX);be=Math.sin(e)/Math.abs(b)+g.halfY*.45}if(C<.99){let e=Math.min(xe,x),t=Math.max(-xe,S);e>t+.01&&(V=.5*(e+t),xe=.5*(e-t))}if(N>.001&&re){let t=M===11&&e.index===1,n=(t?.122:re.shadowW)*I,r=(t?.048:re.shadowL)*L,i=t?5.2:re.kap;be+=(n-be)*N,xe+=(r-xe)*N,Se+=(i-Se)*N,V*=1-N}let H=be*he,Ce=xe*ge,we=V*ge,Te=Se*ge/(he*he),Ee=Math.max(p[0],p[1]),De=(j*Ee+.22)**2;return{c:se,a:ye,x:_e,H:j,rig:g,shadowShape:[H,Ce,Te,we],shadowReach:De,sym:{morph:N,id:M,side:ee,spin:P,sx:I*w,sy:L*w,pulse:te,topCut:F*w,A:ae,U:R,R:z,hull:ie}}}function fe(e,t,n,r,i,a){if(!n||!n.length||!i||i.width<=0||i.height<=0)return-1;let o=1/v,s=8*(2/(i.width*a*o)),c=(2*(e-i.left)/i.width-1)/(a*o),l=(1-2*(t-i.top)/i.height)/(a*o),u=-1,d=-1/0;for(let e=0;e<n.length;e++){let t=n[e];if(t.c[2]/r[2]<=-j)continue;let i=c-t.c[0],a=l-t.c[1],o=t.x[0],f=t.a[0],p=t.x[1],m=t.a[1],h=o*m-f*p,g,_;Math.abs(h)>.08?(g=(m*i-f*a)/h,_=(-p*i+o*a)/h):(g=i*o+a*p,_=i*f+a*m);let[v,y,b,x]=t.shadowShape;_=_-x+.5*b*g*g;let S=Math.abs(g),C=Math.abs(_),w=Math.min(v,y),T=v-w,E=y-w,D=Math.max(S-T,0),O=Math.max(C-E,0);Math.hypot(D,O)+Math.min(Math.max(S-T,C-E),0)-w<=s&&t.c[2]>d&&(d=t.c[2],u=e)}return u}let pe=`
uniform vec3 eyeFA,eyeFU,eyeFR;
uniform vec4 eyeGen,eyeBend,eyeLid,eyeLin,eyeHull;
uniform float eyeR;
float sminC(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k*(1./6.);}
float sminD(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return a<b?1.-.5*h*h:.5*h*h;}
vec2 lidMap(float s,float c,float e){const float k=${M.toFixed(4)};return vec2(e*s+(1.-e)*sminC(s,c,k),e+(1.-e)*sminD(s,c,k));}
void eyeRig(vec4 ew,out vec3 oP,out vec3 oN){
  vec3 e=ew.xyz;float cv=ew.w;
  if(eyeHull.x>.001){
    float r2=length(e.xy),r4=r2*r2;r4*=r4;
    float z4=e.z*e.z;z4*=z4;
    float s=pow(max(r4+z4,1e-6),-.25);
    vec2 hxy=e.xy*(s*eyeHull.y);
    float hz=e.z*(s*eyeHull.z);
    oP=eyeHull.w*eyeFR+hxy.x*eyeFA+hxy.y*eyeFU+hz*eyeFR;
    oN=normalize(e.x*eyeFA+e.y*eyeFU+e.z*eyeFR);
    return;
  }
  float rx=eyeGen.x,ry=eyeGen.y,h=eyeGen.z,S=eyeGen.w;
  vec2 xy=vec2(rx*e.x,ry*e.y+S*cv);float z=h*e.z;
  vec3 n=vec3(e.x/rx,e.y/ry,e.z/h);
  if(eyeBend.x>.5){xy=vec2(xy.y,-xy.x);n.xy=vec2(n.y,-n.x);}
  vec2 ss=eyeBend.zw;xy*=ss;n=vec3(n.x*ss.y,n.y*ss.x,n.z*ss.x*ss.y);
  float kap=eyeBend.y,th=kap*xy.x,c=cos(th),s=sin(th),hs=sin(.5*th),t2=th*th;
  float snc=t2<1e-6?1.-t2*(1./6.):s/th;
  float snh=t2<4e-6?1.-t2*(1./24.):hs/(.5*th);
  float j=1.+kap*xy.y;
  n=vec3(c*n.x+j*s*n.y,-s*n.x+j*c*n.y,j*n.z);
  xy=vec2(xy.x*snc+xy.y*s,xy.y*c-xy.x*hs*snh);
  float tl=eyeLid.z,ep=eyeLid.w;
  vec2 lt=lidMap(xy.y-tl*xy.x,eyeLid.x,ep);
  vec2 lb=lidMap(-lt.x,-eyeLid.y,ep);
  float g=lt.y*lb.y;
  n=vec3(g*n.x-tl*(1.-g)*n.y,n.y,g*n.z);
  xy.y=-lb.x+tl*xy.x;
  n=vec3(eyeLin.w*n.x-eyeLin.y*n.y,-eyeLin.z*n.x+eyeLin.x*n.y,(eyeLin.x*eyeLin.w-eyeLin.z*eyeLin.y)*n.z);
  xy=mat2(eyeLin.xy,eyeLin.zw)*xy;
  float Rr=eyeR,u2=dot(xy,xy)/(Rr*Rr);
  float Sf=1.-u2*(1./6.-u2*(1./120.-u2*(1./5040.)));
  float Cf=1./3.-u2*(1./30.-u2*(1./840.-u2*(1./45360.)));
  float Co=1.-u2*(.5-u2*(1./24.-u2*(1./720.-u2*(1./40320.))));
  vec3 tq=xy.x*eyeFA+xy.y*eyeFU;
  vec3 ez=Co*eyeFR+(Sf/Rr)*tq;
  float kz=(Rr+z)/Rr;
  vec3 ex=kz*(Sf*eyeFA-(Sf*xy.x/Rr)*eyeFR-(Cf*xy.x/(Rr*Rr))*tq);
  vec3 ey=kz*(Sf*eyeFU-(Sf*xy.y/Rr)*eyeFR-(Cf*xy.y/(Rr*Rr))*tq);
  oP=(Rr+z)*ez;
  vec3 m=n.x*cross(ey,ez)+n.y*cross(ez,ex)+n.z*cross(ex,ey);
  float l2=dot(m,m);
  oN=l2>1e-30?m*inversesqrt(l2):ez;
}`,me=Object.freeze([.048,.11,.192,.286]),he=.384,ge=.1745,_e=(e,t)=>{let n=s(e);return n>t?i(e,t/n):e},ve=(e,t)=>-Math.expm1(-e/t);function ye(e,t,n){let r=i(p(d(t,u(e))),n);return c(d(f(r),e))}let be=(e=0)=>({x:e,v:0});function xe(e,t,n,r,i){return e.v+=(n*(t-e.x)-2*r*Math.sqrt(n)*e.v)*i,e.x+=e.v*i,e.x}var V=class{constructor(e,t,n,r=0){this.f=e,this.z=t,this.r=n,this.set(e,t,n),this.xp=this.y=r,this.yd=0}set(e,t,n){this.f=e,this.z=t,this.r=n;let r=2*Math.PI*Math.max(.1,e);this.k1=t/(Math.PI*Math.max(.1,e)),this.k2=1/(r*r),this.k3=n*t/r}tune(e,t,n,r,i=.06){let a=1-Math.exp(-r/i);this.set(this.f+(e-this.f)*a,this.z+(t-this.z)*a,this.r+(n-this.r)*a)}reset(e=0){this.xp=this.y=e,this.yd=0}step(e,t,n=(t-this.xp)/e){this.xp=t;let r=Math.max(this.k2,e*e/2+e*this.k1/2,e*this.k1);return this.y+=e*this.yd,this.yd+=e*(t+this.k3*n-this.y-this.k1*this.yd)/r,this.y}};let Se=e=>(e=t(e,0,1),e*e*(3-2*e)),H=Math.sin;function Ce(e){return e<0||e>=.165?0:e<.078?Se(e/.078):e<.108?1:1-Se((e-.108)/.057)}function we(e){if(e<-.042||e>=.235)return{sx:1,sy:1,kappa:0};if(e<0){let t=(e+.042)/.042,n=H(t*Math.PI);return{sx:1-.03*n,sy:1+.06*n,kappa:0}}if(e<=.108){let t=Ce(e);return{sx:1+.28*t,sy:1,kappa:1.5*t}}if(e<=.165){let t=Se((e-.108)/.057);return{sx:1.28+-.35*t,sy:1+.12*t,kappa:1.5*(1-t)}}let t=(e-.165)/.07,n=(1-t)*(1-t)*Math.cos(t*Math.PI*1.15);return{sx:1-.07*n,sy:1+.12*n,kappa:0}}Object.freeze([`single`,`double`,`flutter`,`gaze`,`heavy`]);function Te(n=Math.random,r=1){let i=t(n(),1e-6,1-1e-6),a=n(),o=Math.sqrt(-2*Math.log(i))*Math.cos(e*a);return t(3.2*Math.exp(.45*o)*r,1.25,9.2)}function Ee(e,t=`single`){return t===`flutter`?.62*Ce(e*1.18):t===`heavy`?e<0||e>=.78?0:e<.115?Se(e/.115):e<.615?1:1-Se((e-.615)/.165):Ce(e)}function De(e,t=`single`){if(t===`flutter`){let t=we(e*1.18);return{sx:1+(t.sx-1)*.55,sy:1+(t.sy-1)*.55,kappa:t.kappa*.55}}if(t===`heavy`){let t=Ee(e,`heavy`);return{sx:1+.14*t,sy:1,kappa:.45*t}}return we(e)}function Oe(e){let t=(e%.92+.92)%.92/.92,n=Math.exp(-(((t-.14)/.055)**2)),r=Math.exp(-(((t-.34)/.065)**2));return 1+.12*n+.07*r}var ke=class{constructor(e){this.from=this.to=this.value=[...e],this.age=10}set(e,t=!1){this.from=[...this.value],this.to=[...e],this.age=t?10:0,t&&(this.value=[...e])}step(e){this.age+=e;let t=12*this.age,n=t>16?1:1-(1+t)*Math.exp(-t);return this.value=this.to.map((e,t)=>this.from[t]+(e-this.from[t])*n),this.value}};let Ae=Object.freeze([`calm`,`curious`,`happy`,`thinking`,`surprised`,`suspicious`,`shy`,`sleepy`,`dizzy`,`wink`]),je=Object.freeze([...Ae,...P]),Me=()=>({dx:0,dy:0,tilt:0,sx:1,sy:1,arc:0,tau:0,kappa:0,cTop:.5,cBot:-.5,lidTilt:0,lidEps:1,roll:0,shear:0,smear:1,smearAng:0,eyeYawOff:0,eyePitchOff:0,symMorph:0,symId:0,symSpin:0,symPulse:1,symSx:1,symSy:1,symTopCut:.5});function Ne(e,n,r,i={}){let{ptrX:a=0,dizzyPhase:o=0,pokeAge:s=99}=i;switch(e){case`curious`:return n===0?{tau:0,kappa:0,sx:1.13,sy:1.15,cTop:.45,cBot:-.45,lidTilt:.04,roll:.06-.08*t(a,-1,1),arc:0}:{tau:0,kappa:0,sx:.92,sy:.8,cTop:.135,cBot:-.45,lidTilt:-.22,roll:-.08-.1*t(a,-1,1),arc:0};case`happy`:return{tau:1,kappa:6.5,sx:1.08,sy:1.06,cTop:.45,cBot:-.45,lidTilt:0,roll:n===0?.03:-.03,arc:.088};case`thinking`:return n===0?{tau:0,kappa:0,sx:1.05,sy:.96,cTop:.095,cBot:-.45,lidTilt:.08,roll:-.03,arc:0}:{tau:0,kappa:0,sx:.96,sy:.9,cTop:.075,cBot:-.45,lidTilt:-.04,roll:-.04,arc:0};case`surprised`:{if(s>=0&&s<.055)return{tau:0,kappa:1.1,sx:1.32,sy:.46,cTop:.45,cBot:-.45,lidTilt:0,roll:n===0?-.08:.08,arc:0};let e=.024*H(r*68+n*1.9);return{tau:0,kappa:0,sx:(n===0?.95:.97)-e*.35,sy:(n===0?1.35:1.33)+e,cTop:.48,cBot:-.48,lidTilt:0,roll:.02*H(r*54+n*2.4),arc:0}}case`suspicious`:return n===0?{tau:0,kappa:0,sx:1.12,sy:.96,cTop:.035,cBot:-.45,lidTilt:-.34,roll:.03,arc:0}:{tau:0,kappa:0,sx:1.04,sy:.9,cTop:.095,cBot:-.45,lidTilt:.24,roll:-.03,arc:0};case`shy`:return n===0?{tau:0,kappa:-1.4,sx:.92,sy:.88,cTop:.45,cBot:-.045,lidTilt:.14,roll:.1,arc:0}:{tau:0,kappa:-1.4,sx:.86,sy:.82,cTop:.45,cBot:-.035,lidTilt:-.14,roll:-.07,arc:0};case`sleepy`:return{tau:0,kappa:0,sx:1.08,sy:n===0?.95:.93,cTop:n===0?.015:.01,cBot:-.45,lidTilt:n===0?.05:-.05,roll:0,arc:0};case`dizzy`:{let e=H(r*14+n*Math.PI);return n===0?{tau:0,kappa:0,sx:1.1,sy:1.18+.05*e,cTop:.45,cBot:-.45,lidTilt:.1,roll:.18+.06*e,arc:0}:{tau:0,kappa:0,sx:.96,sy:.68+.05*e,cTop:.055,cBot:-.45,lidTilt:-.34*(.85+.15*o),roll:-.24-.06*e,arc:0}}case`wink`:return n===0?{tau:0,kappa:0,sx:1.14,sy:1.16,cTop:.45,cBot:-.45,lidTilt:0,roll:.04,arc:0}:{tau:1,kappa:6.6,sx:1.1,sy:1.08,cTop:.45,cBot:-.45,lidTilt:0,roll:-.04,arc:.088};default:return{tau:0,kappa:0,sx:1,sy:1,cTop:.5,cBot:-.5,lidTilt:0,roll:0,arc:0}}}function Pe(e,t,n={}){let{dizzyAge:r=99,happyAge:i=99,pokeAge:a=99,ptrX:o=0}=n;switch(e){case`curious`:return{gazeYaw:0,gazePitch:.03,headPitch:-.04,headYaw:0,headRoll:.16*(o>=0?-1:1),squish:.024};case`happy`:{let e=.035;return i<.075?e=-.105:i<.36?e=.1:i<.55&&(e=-.035),{gazeYaw:0,gazePitch:.06,headPitch:-.06,headYaw:0,headRoll:-.055,squish:e}}case`thinking`:return{gazeYaw:.24,gazePitch:.34,headPitch:-.08,headYaw:.11,headRoll:-.11,squish:-.02};case`surprised`:{let e=.085;return a>=0&&a<.045?e=-.115:a>=.045&&a<.38&&(e=.1),{gazeYaw:0,gazePitch:.04,headPitch:-.11,headYaw:0,headRoll:0,squish:e}}case`suspicious`:return{gazeYaw:-.24,gazePitch:.03,headPitch:.09,headYaw:-.09,headRoll:.055,squish:-.04};case`shy`:return{gazeYaw:-.26,gazePitch:-.26,headPitch:.11,headYaw:-.15,headRoll:.11,squish:-.05};case`sleepy`:return{gazeYaw:0,gazePitch:-.12,headPitch:.09+.02*H(t*.9),headYaw:0,headRoll:-.045,squish:-.035};case`dizzy`:{let e=0,n=.12;if(r>=.28&&r<.84){let t=(r-.28)/.56,i=Math.sin(t*Math.PI)*(1-.35*t);e=.28*i*H(t*Math.PI*6.5),n=.14*i*H(t*Math.PI*6.5+.8)}else e=.05*H(t*8.5),n=.11*Math.cos(t*7.2);return{gazeYaw:.09*H(t*11),gazePitch:.06*Math.cos(t*11),headPitch:.03,headYaw:e,headRoll:n,squish:.02*H(t*12)}}case`wink`:return{gazeYaw:-.08,gazePitch:.04,headPitch:-.05,headYaw:-.06,headRoll:-.17,squish:.045};case`spiral`:return{gazeYaw:.08*H(t*9),gazePitch:.05*Math.cos(t*9),headPitch:.04,headYaw:.08*H(t*6.5),headRoll:.14*Math.cos(t*5.8),squish:.02*H(t*10)};case`star4`:return{gazeYaw:0,gazePitch:.05,headPitch:-.07,headYaw:0,headRoll:-.08+.03*H(t*3.2),squish:.05};case`heart`:return{gazeYaw:0,gazePitch:.04,headPitch:-.05,headYaw:.05*H(t*3.4),headRoll:.1*H(t*3.4),squish:.04*(Oe(t)-1)*4};case`xd`:return{gazeYaw:0,gazePitch:.02,headPitch:-.04,headYaw:.09*H(t*14),headRoll:.1*Math.cos(t*14),squish:-.04+.05*H(t*14)};case`x_eye`:return{gazeYaw:0,gazePitch:0,headPitch:.04,headYaw:.06*H(t*11),headRoll:-.06,squish:-.045};case`puppy`:return{gazeYaw:0,gazePitch:-.1,headPitch:.13,headYaw:-.04,headRoll:.11,squish:-.06};case`flat`:return{gazeYaw:-.06,gazePitch:0,headPitch:.05,headYaw:-.05,headRoll:.03,squish:-.03};case`angry`:return{gazeYaw:0,gazePitch:.02,headPitch:.12,headYaw:0,headRoll:-.04,squish:-.05+.02*H(t*8)};case`ring`:return{gazeYaw:.16,gazePitch:.22,headPitch:-.08,headYaw:.09,headRoll:-.12,squish:.015};case`shock_o`:return{gazeYaw:0,gazePitch:.04,headPitch:-.11,headYaw:.02*H(t*48),headRoll:0,squish:.085};case`spark_wink`:return{gazeYaw:-.05,gazePitch:.05,headPitch:-.06,headYaw:-.06,headRoll:-.16,squish:.055};case`diamond`:return{gazeYaw:.06,gazePitch:.05,headPitch:-.06,headYaw:.07,headRoll:-.1,squish:.04};default:return{gazeYaw:0,gazePitch:0,headPitch:0,headYaw:0,headRoll:0,squish:0}}}function Fe(e,t,n,r=null){let i=null;r&&(r.leftSym||r.rightSym)?i=t===0?r.leftSym:r.rightSym:e===`dizzy`?i=`spiral`:F(e)>0&&(i=e);let a=i?F(i):0;if(!a)return{id:0,spin:0,pulse:1,sx:1,sy:1,topCut:.5,suppressBlink:!1};let o=r&&r.symSpin?r.symSpin:null,s=o??0,c=1,l=1,u=1,d=!1;switch(i){case`spiral`:s=o??n*5.5,d=!0;break;case`star4`:s=o??n*1.4,c=1+.045*H(n*3.8);break;case`heart`:c=Oe(n);break;case`xd`:l=1+.04*H(n*14),u=1-.04*H(n*14),d=!0;break;case`x_eye`:d=!0;break;case`puppy`:s=o??n*1.6;break;case`flat`:d=!0;break;case`angry`:c=1+.025*H(n*7.5);break;case`ring`:s=o??n*4.2;break;case`shock_o`:c=1+.028*H(n*58+t*1.7),d=!0;break;case`spark_wink`:s=o??n*1.6,c=t===0?1+.045*H(n*3.8):1;break;case`diamond`:c=1+.03*H(n*3.2)}return{id:a,spin:s,pulse:c,sx:l,sy:u,topCut:.5,suppressBlink:d}}var Ie=class{constructor(e=Math.random){this.rng=e,this.gazeFollowEnabled=!0,this.reset()}setGazeFollow(e){this.gazeFollowEnabled=!!e,this.gazeFollowEnabled||(this.viewportPtr=null,this.point=null,this.pointFar=!1)}reset(){this.last=0,this.point=null,this.pointFar=!1,this.viewportPtr=null,this.blinkAt=-10,this.lastBlinkTriggerAt=-10,this.blinkKind=`single`,this.blinkCounts={single:0,double:0,flutter:0,gaze:0,heavy:0},this.second=1/0,this.nextBlink=Te(this.rng,1),this.happyAt=-10,this.happyUntil=0,this.winkUntil=0,this.shockUntil=0,this.dizzyAt=-10,this.dizzyUntil=0,this.dizzyShook=!1,this.shyUntil=0,this.petUntil=0,this.tempSpecial=null,this.pokeEyeAt=-10,this.pokeEyeTimes=[],this.peekUntil=0,this.peekDir=1,this.curiousUntil=0,this.snappyUntil=0,this.holdUntil=0,this.holdSnap=null,this.recover=!1,this.pinnedMood=null,this.choreoBlinkLatched=!1,this.prevTgtMacro=[0,0],this.lastSaccadeCheckAt=-10,this.eyes=[0,1].map(()=>({g:[be(),be()],height:be(1),width:be(1),arc:be(),tilt:be(),tau:new V(5.8,.72,.2,0),kappa:new V(6,.68,.25,0),cTop:new V(6.2,.72,.2,.5),cBot:new V(6.2,.72,.2,-.5),lidTilt:new V(5.8,.72,.2,0),roll:new V(5.6,.7,.25,0),symMorph:0,symActiveId:0,symTargetId:0,morphPopAt:-10,pose:Me()})),this.queue=Array.from({length:5},()=>[0,0]),this.squish=be(),this.squishSOD=new V(4.6,.55,-.7,0),this.macroYaw=new V(4.8,.74,.4,0),this.macroPitch=new V(4.8,.74,.4,0),this.macroGaze=[0,0],this.gazeVel=[0,0],this.smearAmt=0,this.smearAng=0,this.headPitchSOD=new V(3.4,.7,.1,0),this.headYawSOD=new V(3.4,.7,.1,0),this.headRollSOD=new V(3.6,.68,.1,0),this.ptrEyeSOD=[new V(5.4,.54,0,0),new V(5.4,.54,0,0),new V(5.4,.54,0,0)],this.ptrHeadSOD=[new V(2.6,.78,0,0),new V(2.6,.78,0,0),new V(2.6,.78,0,0)],this.ptrEyeVec=[0,0,0],this.ptrHeadVec=[0,0,0],this.headQ=l(),this.headFilm=l(),this.headLag=me.map(()=>l()),this.ptrWeight=0,this.float=[be(),be(),be()],this.breath=0,this.blink=0,this.mood=`calm`,this.showSleep=!1,this.autonomousAwake=!1,this.directed=null,this.events=[],this.seq=0}triggerSnappy(e,t=.7){this.snappyUntil=Math.max(this.snappyUntil,e+t)}triggerHold(e,t){this.holdUntil=Math.max(this.holdUntil,e+t)}touch(e){this.mood===`sleepy`&&(this.squish.v-=.64,this.squishSOD.yd+=1.6,this.triggerSnappy(e,.55)),this.last=e,this.showSleep=!1}aim(e,t,n=null){t?(n?.far||this.touch(e),this.point=t,this.pointFar=!!n?.far):(this.point=null,this.pointFar=!1)}aimViewport(e,t,n,r=0){t===null||n===null?this.viewportPtr=null:(this.viewportPtr={x:t,y:n,at:e},r>2.4&&this.triggerSnappy(e,.55))}blinkNow(e,t=!1,n=!1,r=null){let i=r||(t?`double`:`single`);this.blinkKind=i,this.blinkCounts[i]=(this.blinkCounts[i]||0)+1,this.lastBlinkTriggerAt=e,this.blinkAt=n&&i!==`heavy`&&i!==`gaze`?e+.042:e,this.second=t||i===`double`?this.blinkAt+.34:1/0;let a=this.mood===`thinking`||this.mood===`curious`||this.mood===`suspicious`?1.32:this.mood===`sleepy`?.72:1;this.nextBlink=e+Te(this.rng,a)}burst(e,t,n=1,r=1){this.events.push({t:e,count:t,dir:Math.sign(n)||1,seed:++this.seq,weight:r,opening:be(),angle:be()}),this.events=this.events.slice(-2)}happy(e){this.touch(e),this.pinnedMood=null,this.tempSpecial=null,this.happyAt=e,this.happyUntil=e+.74,this.squish.v=-4.5,this.triggerSnappy(e,.85),this.triggerHold(e+.14,.24)}wink(e,{autonomous:t=!1}={}){t||this.touch(e),this.pinnedMood=null,this.tempSpecial=null,this.happyUntil=0,this.holdUntil=0,this.holdSnap=null,this.winkUntil=e+.72,this.squishSOD.yd+=1.2,this.triggerSnappy(e,.85),this.triggerHold(e+.12,.38)}heartLove(e,t=2.4){this.touch(e),this.pinnedMood=null,this.tempSpecial={mood:`heart`,until:e+t},this.squishSOD.yd+=1,this.triggerSnappy(e,.85)}tickle(e,t=1.65){this.touch(e),this.pinnedMood=null,this.tempSpecial={mood:`xd`,until:e+t},this.squish.v=-3.2,this.triggerSnappy(e,.9)}grumpy(e,t=`angry`,n=1.85){this.touch(e),this.pinnedMood=null,this.tempSpecial={mood:t===`flat`?`flat`:`angry`,until:e+n},--this.squishSOD.yd,this.triggerSnappy(e,.8)}pokeEye(e,t=0){return this.touch(e),this.pinnedMood=null,this.tempSpecial=null,this.pokeEyeTimes.push(e),this.pokeEyeTimes=this.pokeEyeTimes.filter(t=>e-t<=2.5),this.pokeEyeTimes.length>=3?(this.pokeEyeTimes=[],this.shy(e),`shy`):(this.pokeEyeAt=e,this.shockUntil=e+.62,this.dizzyUntil=0,this.squish.v=-3.8,this.triggerSnappy(e,.9),this.triggerHold(e+.08,.32),this.blinkNow(e+.44,!1,!1),`surprised`)}shy(e){this.touch(e),this.pinnedMood=null,this.tempSpecial=null,this.shockUntil=0,this.happyUntil=0,this.shyUntil=e+1.45,this.triggerSnappy(e,.75),this.blinkNow(e+.12,!0,!1)}pet(e){this.touch(e),this.pinnedMood=null,this.tempSpecial&&(this.tempSpecial.mood===`angry`||this.tempSpecial.mood===`flat`)&&(this.tempSpecial=null),this.petUntil=e+.9,this.squishSOD.yd-=.75}peek(e,t=1){this.peekDir=t>=0?1:-1,this.peekUntil=e+.45,this.triggerSnappy(e,.55)}curiousBlink(e){this.curiousUntil=e+.55,this.triggerSnappy(e,.5),this.blinkNow(e+.04,!1,!1)}alarm(e,t=1){this.touch(e),this.pinnedMood=null,this.tempSpecial=null,this.shockUntil=e+.49,this.dizzyAt=e+.49,this.dizzyUntil=e+1.38,this.dizzyShook=!1,this.recover=!0,this.triggerSnappy(e,1.35),this.triggerHold(e+.52,.28)}setExpression(e,t,{pin:n=!0}={}){je.includes(t)&&(this.touch(e),this.happyUntil=this.winkUntil=this.shockUntil=this.dizzyUntil=this.shyUntil=this.petUntil=this.holdUntil=0,this.tempSpecial=null,this.holdSnap=null,this.pokeEyeAt=-10,t===`calm`?(this.pinnedMood=null,this.triggerSnappy(e,.45)):(this.pinnedMood=n?t:null,this.triggerSnappy(e,.85),t===`happy`?(this.happyAt=e,n||(this.happyUntil=e+.85),this.triggerHold(e+.14,.24)):t===`surprised`?(this.pokeEyeAt=e,n||(this.shockUntil=e+.7),this.triggerHold(e+.08,.32)):t===`wink`?(n||(this.winkUntil=e+.78),this.triggerHold(e+.12,.38)):t===`dizzy`?(this.dizzyAt=e,this.dizzyShook=!1,n||(this.dizzyUntil=e+1.1),this.triggerHold(e+.05,.28)):t===`shy`?(n||(this.shyUntil=e+1.4),this.blinkNow(e+.12,!1,!1)):F(t)>0&&!n&&(this.tempSpecial={mood:t,until:e+1.8})))}environment(e){this.touch(e),this.blinkNow(e)}step(e,n,u,p=!1,h=null,g=.8,_=l(),v=null){if(this.events=this.events.filter(t=>e-t.t<1.02),p){this.events=[],this.squish=be(),this.squishSOD.reset(0),this.macroYaw.reset(0),this.macroPitch.reset(0),this.macroGaze=[0,0],this.gazeVel=[0,0],this.smearAmt=0,this.smearAng=0,this.headPitchSOD.reset(0),this.headYawSOD.reset(0),this.headRollSOD.reset(0),this.ptrEyeSOD.forEach(e=>e.reset(0)),this.ptrHeadSOD.forEach(e=>e.reset(0)),this.ptrEyeVec=[0,0,0],this.ptrHeadVec=[0,0,0],this.headQ=l(),this.headFilm=l(),this.headLag=me.map(()=>l()),this.ptrWeight=0,this.float.forEach(e=>{e.x=e.v=0}),this.breath=0,this.blink=0,this.mood=this.directed||this.pinnedMood||`calm`;for(let[t,n]of this.eyes.entries()){let r=this.mood,i=Ne(r,t,e),a=Fe(r,t,0,null);n.symActiveId=a.id,n.symTargetId=a.id,n.symMorph=+(a.id>0);let o=r===`calm`;n.pose={...Me(),sx:i.sx,sy:r===`sleepy`?.54:r===`happy`?1.04:i.sy,arc:i.arc,tilt:i.roll,tau:i.tau,kappa:i.kappa,cTop:i.cTop,cBot:i.cBot,lidTilt:i.lidTilt,lidEps:o?1:N,roll:i.roll,symMorph:n.symMorph,symId:a.id,symSpin:0,symPulse:1,symSx:1,symSy:1,symTopCut:.5}}return}for(let t of this.events){let r=(e-t.t)/1.02;xe(t.opening,+(r<.56),r<.56?640:210,r<.56?.72:.88,n),xe(t.angle,5.7*r+.26*H(r*3.14),420,.74,n)}if(e>=this.second&&(this.blinkAt=e,this.second=1/0),h&&h.blink){if(!this.choreoBlinkLatched){this.choreoBlinkLatched=!0;let t=typeof h.blink==`string`?h.blink:`single`;this.blinkNow(e,t===`double`,!1,t)}}else this.choreoBlinkLatched=!1;let y=this.gazeFollowEnabled?this.point:null,b=y&&!this.pointFar?Math.min(1,Math.hypot(y[0],y[1])):0,x=!!(v&&v.mode&&v.mode!==`idle`);x&&(this.showSleep=!1),this.mood=h?h.expr||`calm`:this.pinnedMood?this.pinnedMood:this.tempSpecial&&e<this.tempSpecial.until?this.tempSpecial.mood:e<this.winkUntil?`wink`:e<this.happyUntil||e<this.petUntil?`happy`:e<this.shockUntil?`surprised`:e<this.dizzyUntil?`dizzy`:e<this.shyUntil?`shy`:x?v.mode===`wake`?v.age<.42?`curious`:`calm`:v.mode===`listening`?`curious`:v.mode===`thinking`?v.age%3.4>=1.55?`ring`:`thinking`:v.mode===`speaking`&&(v.voiceLevel||0)>.62?`happy`:`calm`:this.showSleep||!this.autonomousAwake&&e-this.last>13.1?`sleepy`:e<this.curiousUntil||b>.42?`curious`:`calm`;let S=this.mood;if(e>=this.nextBlink&&e>this.dizzyUntil&&this.pinnedMood!==`sleepy`){let t=`single`,n=!1,r=this.rng();S===`sleepy`||g<.35?t=r<.58?`heavy`:`single`:r<.18?(t=`double`,n=!0):r<.36&&(t=`flutter`),this.blinkNow(e,n,t!==`heavy`,t)}this.recover&&e>this.dizzyUntil&&(this.blinkNow(e,!0,!1,`double`),this.recover=!1);let C=S===`happy`,w=S===`curious`,T=S===`dizzy`||S===`spiral`,E=e-this.dizzyAt;S===`dizzy`&&!this.dizzyShook&&E>=.76&&e<this.dizzyUntil&&(this.dizzyShook=!0,this.blinkNow(e,!0,!1,`double`)),this.blink=Ee(e-this.blinkAt,this.blinkKind);let D=.38*Math.max(0,H(.53*e-.9))**4*H(.82*e),O=[t((y?.[0]||D)*.075+u[1]*.04,-.085,.085),t((y?.[1]||.22*D)*.055-u[0]*.035,-.06,.06)],k=this.queue.shift();this.queue.push(O);let A=this.eyes.map(e=>e.g.map(e=>e.x)),j=this.viewportPtr,M=!!(this.gazeFollowEnabled&&j&&e-j.at<1.2&&!h),ee=+!!M;this.ptrWeight+=(ee-this.ptrWeight)*ve(n,M?.09:.28),this.ptrWeight<1e-4&&(this.ptrWeight=0);let P=c(m(_,ie)),te=[0,0,0],ne=[0,0,0];if(this.gazeFollowEnabled&&j&&this.ptrWeight>0&&!h){let e=c([t(j.x,-1.6,1.6),t(j.y,-1.3,1.3),1.45]),n=t(a(P,e),-1,1),r=Math.acos(n),l=o(P,e),u=s(l),d=I(-.12,.35,P[2]),f=1-I(1.05,1.65,r),p=S===`thinking`||S===`shy`||S===`suspicious`?.2:1,m=+!!this.gazeFollowEnabled*this.ptrWeight*d*f*p,h=.56*Math.tanh(r/.66)*m,g=Math.min(ge,h*.28),_=Math.min(he,h*.72);u>1e-5&&(ne=i(l,g/u),te=i(l,_/u))}let F=64*Math.PI/180,L=re[0].yaw,ae=re[1].yaw,R=this.gazeFollowEnabled?j?j.x:y?y[0]:0:0,z=h?{gazeYaw:h.gazeYP[0],gazePitch:h.gazeYP[1],headPitch:0,headYaw:0,headRoll:0,squish:h.squash}:Pe(S,e,{dizzyAge:E,happyAge:e-this.happyAt,pokeAge:e-this.pokeEyeAt,ptrX:R}),B=e<this.peekUntil?.65*this.peekDir:0,oe=e<this.peekUntil?.52*this.peekDir:0,se=t(z.gazeYaw+B,-F-L,F-ae),ce=t(z.gazePitch,-.48,.46),le=s(r(te,this.ptrEyeVec)),ue=s(r(ne,this.ptrHeadVec)),de=Math.hypot(se-this.macroGaze[0],ce-this.macroGaze[1]),fe=le+ue+de;(le>.28||fe>21*Math.PI/180)&&e-this.lastBlinkTriggerAt>.9&&e-this.lastSaccadeCheckAt>.25&&e>this.dizzyUntil&&!h&&(this.lastSaccadeCheckAt=e,this.rng()<.4&&this.blinkNow(e,!1,!1,`gaze`)),this.prevTgtMacro=[se,ce];let pe=e<this.snappyUntil||!!h,V=e<this.holdUntil&&!h||!!(h&&h.hold);V&&!h?(this.holdSnap||={macroYaw:se,macroPitch:ce,headPitch:z.headPitch,headYaw:z.headYaw,headRoll:z.headRoll,ptrEyeVec:[...te],ptrHeadVec:i(ne,.4),squish:z.squish},se=this.holdSnap.macroYaw,ce=this.holdSnap.macroPitch,te=this.holdSnap.ptrEyeVec,ne=this.holdSnap.ptrHeadVec):this.holdSnap=null,V?(this.macroYaw.tune(8.2,1,0,n),this.macroPitch.tune(8.2,1,0,n),this.headPitchSOD.tune(7.5,1,0,n),this.headYawSOD.tune(7.5,1,0,n),this.headRollSOD.tune(7.5,1,0,n),this.squishSOD.tune(7.5,1,0,n)):pe?(this.macroYaw.tune(6.2,.48,1.15,n),this.macroPitch.tune(6.2,.48,1.15,n),this.headPitchSOD.tune(5,.46,-.78,n),this.headYawSOD.tune(5,.46,-.78,n),this.headRollSOD.tune(5.2,.44,-.85,n),this.squishSOD.tune(5.4,.44,-.82,n)):(this.macroYaw.tune(4.6,.78,.35,n),this.macroPitch.tune(4.6,.78,.35,n),this.headPitchSOD.tune(3.2,.74,.12,n),this.headYawSOD.tune(3.2,.74,.12,n),this.headRollSOD.tune(3.4,.72,.12,n),this.squishSOD.tune(4.2,.65,-.25,n));for(let e=0;e<3;e++)h?(this.ptrEyeSOD[e].tune(8.2,1,0,n),this.ptrHeadSOD[e].tune(8.2,1,0,n)):V?(this.ptrEyeSOD[e].tune(7.8,1,0,n),this.ptrHeadSOD[e].tune(7.5,1,0,n)):(this.ptrEyeSOD[e].tune(5.4,.54,0,n),this.ptrHeadSOD[e].tune(2.6,.78,0,n));let Ce=this.ptrEyeVec,we=this.ptrEyeSOD.map((e,t)=>e.step(n,te[t])),Te=this.ptrHeadSOD.map((e,t)=>e.step(n,ne[t]));this.ptrEyeVec=_e(we,he),this.ptrHeadVec=_e(Te,ge),s(te)<1e-6&&s(this.ptrEyeVec)<1e-5&&Math.hypot(this.ptrEyeSOD[0].yd,this.ptrEyeSOD[1].yd,this.ptrEyeSOD[2].yd)<1e-4&&(this.ptrEyeSOD.forEach(e=>e.reset(0)),this.ptrEyeVec=[0,0,0]),s(ne)<1e-6&&s(this.ptrHeadVec)<1e-5&&Math.hypot(this.ptrHeadSOD[0].yd,this.ptrHeadSOD[1].yd,this.ptrHeadSOD[2].yd)<1e-4&&(this.ptrHeadSOD.forEach(e=>e.reset(0)),this.ptrHeadVec=[0,0,0]);let Oe=this.macroGaze[0],ke=this.macroGaze[1];this.macroGaze[0]=this.macroYaw.step(n,se),this.macroGaze[1]=this.macroPitch.step(n,ce);let Ae=(this.ptrEyeVec[1]-Ce[1])/n,je=-(this.ptrEyeVec[0]-Ce[0])/n,Ie=(this.macroGaze[0]-Oe)/n+Ae,U=(this.macroGaze[1]-ke)/n+je;this.gazeVel=[Ie,U];let Le=Math.hypot(Ie,U),W=.35*t((Le-6)/8,0,1);this.smearAmt+=(W-this.smearAmt)*ve(n,W>this.smearAmt?.018:.055),Le>.5&&(this.smearAng=Math.atan2(U,Ie));let G=t(Ie*.018,-.22,.22)*t((Le-3)/6,0,1),K=x&&!h&&v.pitch||0,q=x&&!h&&v.yaw||0,Re=x&&!h&&v.roll||0,J=V&&this.holdSnap?this.holdSnap.headPitch:t(z.headPitch+K,-.34,.28),ze=V&&this.holdSnap?this.holdSnap.headYaw:t(z.headYaw+oe+q,-.68,.68),Be=V&&this.holdSnap?this.holdSnap.headRoll:t(z.headRoll+Re,-.32,.32),Ve=this.headPitchSOD.step(n,J),He=this.headYawSOD.step(n,ze),Ue=this.headRollSOD.step(n,Be),We=l();(Math.abs(Ve)>=1e-6||Math.abs(He)>=1e-6||Math.abs(Ue)>=1e-6||Math.abs(this.headPitchSOD.yd)>=1e-5||Math.abs(this.headYawSOD.yd)>=1e-5||Math.abs(this.headRollSOD.yd)>=1e-5)&&(We=c(d(f([0,He,0]),d(f([Ve,0,0]),f([0,0,Ue])))));let Ge=s(this.ptrHeadVec)>=1e-6?c(d(f(this.ptrHeadVec),We)):We;if(h){let[e,t,n]=h.rotYPR,r=c(d(f([0,e,0]),d(f([t,0,0]),f([0,0,n]))));this.headQ=c(d(r,Ge))}else this.headQ=Ge;this.headFilm=ye(this.headFilm,this.headQ,ve(n,.032));for(let e=0;e<me.length;e++){let t=e===0?this.headFilm:this.headLag[e-1],r=e===0?me[0]:Math.max(.035,me[e]-me[e-1]);this.headLag[e]=ye(this.headLag[e],t,ve(n,r))}let Ke=e<this.petUntil?.06*H(e*15):0;for(let r=0;r<2;r++){let i=this.eyes[r],a=r?k:O;for(let e=0;e<2;e++){let o=t(A[1-r][e]-A[r][e],-.05,.05)*.14;xe(i.g[e],a[e]+o,r?380:800,r?.75:.61,n)}let o=Se(Math.min(1,Math.abs(u[1])*.85)),s=r?-.014:.014,c=Ne(S,r,e,{ptrX:R,dizzyPhase:t(E/.5,0,1),pokeAge:e-this.pokeEyeAt}),l=V?9:pe?6.4:5.4,d=V?1:pe?.48:.72,f=V?0:pe?.75:.25;i.tau.tune(l,d,f*.4,n),i.kappa.tune(l,d,f,n),i.cTop.tune(l,d,f*.6,n),i.cBot.tune(l,d,f*.6,n),i.lidTilt.tune(l,d,f*.5,n),i.roll.tune(l,d,f*.6,n);let p=t(i.tau.step(n,c.tau),0,1),m=i.kappa.step(n,c.kappa),g=i.cTop.step(n,c.cTop),_=i.cBot.step(n,c.cBot),v=i.lidTilt.step(n,c.lidTilt),b=i.roll.step(n,c.roll+Ke),x=e-this.blinkAt-r*.015,D=Ee(x,this.blinkKind),j=De(x,this.blinkKind),M=1-.86*D*(1-.55*p),ee=S===`surprised`&&e-this.pokeEyeAt>=0&&e-this.pokeEyeAt<.08,P=xe(i.width,c.sx,ee?1800:600,ee?.58:.7,n),te=xe(i.height,c.sy,ee?2200:720,ee?.55:.68,n),ne=t(P*j.sx,.45,1.45),F=t(te*j.sy*M,.095,1.48),I=Fe(S,r,e,h);I.id!==i.symTargetId&&(i.symTargetId=I.id,i.morphPopAt=e,I.id>0&&i.symActiveId===0&&(i.symActiveId=I.id));let L=e-i.morphPopAt;I.id>0&&i.symActiveId!==I.id&&L>=.024&&(i.symActiveId=I.id);let re=+(I.id>0),ie=1-Math.exp(-n/.036);i.symMorph+=(re-i.symMorph)*ie,re===1&&i.symMorph>.996&&(i.symMorph=1),re===0&&i.symMorph<.002&&(i.symMorph=0,i.symActiveId=0);let ae=1,z=1;if(L>=0&&L<.034){let e=H(L/.034*Math.PI);ae=1+.18*e,z=1-.28*e}else if(L>=.034&&L<.135){let e=H((L-.034)/.101*Math.PI);ae=1+.14*e,z=1+.14*e}else if(L>=.135&&L<.22){let e=(L-.135)/.085,t=(1-e)*Math.cos(e*Math.PI);ae=1-.03*t,z=1-.03*t}let B=I.suppressBlink?1:1-.8*D,oe=t(I.sx*ae*(I.suppressBlink?1:j.sx),.45,1.45),se=t(I.sy*z*(I.suppressBlink?1:j.sy)*B,.14,1.48),ce=g>.42&&_<-.42&&Math.abs(v)<.005;i.pose={dx:i.g[0].x+s*o,dy:i.g[1].x+(C?.009:0),tilt:xe(i.tilt,w?-.13*(y?.[0]||0)+(r?-.1:.06):T?.16*(r?1:-1):0,390,.73,n),sx:ne,sy:F,arc:xe(i.arc,c.arc,810,.67,n),tau:p,kappa:m+j.kappa*(1-p),cTop:g,cBot:_,lidTilt:v,lidEps:ce?1:N,roll:b,shear:G,smear:1+this.smearAmt,smearAng:this.smearAng,eyeYawOff:0,eyePitchOff:T?.04*H(e*12+r*Math.PI):0,symMorph:i.symMorph,symId:i.symActiveId,symSpin:I.spin,symPulse:I.pulse,symSx:oe,symSy:se,symTopCut:I.topCut}}xe(this.squish,0,520,.235,n),Math.abs(this.squish.x)<2e-5&&Math.abs(this.squish.v)<1e-4&&(this.squish=be());let qe=V&&this.holdSnap?this.holdSnap.squish:z.squish;this.squishSOD.step(n,qe),Math.abs(qe)<1e-6&&Math.abs(this.squishSOD.y)<1e-5&&Math.abs(this.squishSOD.yd)<1e-4&&this.squishSOD.reset(0);let Je=.8*e+.23*H(.44*e),Y=Se(e/.8);this.breath=Y*(H(Je)+.26*H(Je*1.93+.3)),xe(this.float[0],Y*(2.8*H(.62*e)+.85*H(1.19*e)),16,.86,n),xe(this.float[1],Y*(4.2*H(Je)+1.1*H(1.54*e+.22)),16,.84,n),xe(this.float[2],Y*.009*H(.64*e+.28*H(.39*e))+(w?-.024*(y?.[0]||0):0),55,.78,n)}get scale(){let e=this.squish.x*.55+this.squishSOD.y,n=t(Math.exp(t(e,-.14,.11)),.87,T),r=1/Math.sqrt(n);return[r,n,r]}};let U=Math.sin,Le=Math.cos,W=Math.PI;function G(e,n,r){let i=t((r-e)/(n-e),0,1);return i*i*(3-2*i)}function K(e,n,r){let i=t((r-e)/(n-e),0,1);return i*i*i*(i*(i*6-15)+10)}function q(e,t,n){return e+(t-e)*n}function Re(e,t,n){let r=(e-t)/n;return Math.exp(-r*r)}function J(e){let n=t(e,.72,1.18);return[1/Math.sqrt(n),n]}function ze(e,n,r){if(e<n||e>=n+r||r<=0)return{active:!1,u:0,jitterX:0,jitterY:0,energy:0};let i=t((e-n)/r,0,1),a=U(i*W);return{active:!0,u:i,jitterX:1.5*a*U(i*W*5),jitterY:1.2*a*Le(i*W*4),energy:a}}function Be(e,n=13,r=5){let i=t(e,0,1),a=1-G(.82,1,i);return Math.exp(-r*i)*Le(n*i)*a}function Ve(e,n=2.6){return t(e,0,1)**+n}function He(e,n,r,i){if(e<n||e>n+r)return[0,0];let a=(e-n)/Math.max(.01,r),o=(1-a)*(1-a);return[t(i*o*U(a*W*5+.4),-5,5),t(i*o*Le(a*W*4.5+.9),-5,5)]}function Ue(e){let n=t(e,0,1),r=.15,i=1/.85;if(n<r)return .5*i*n*n/r;if(n>.85){let e=1-n;return 1-.5*i*e*e/r}return .5*i*r+i*(n-r)}function We(e,n=.08){let r=t(e,0,1),i=K(0,.78,r),a=t((r-.46)/.54,0,1),o=U(a*W);return i+n*o*o}function Ge(t){return((t+W)%e+e)%e-W}let Ke=Object.freeze([`backflip`,`triple_hop`,`nod_yes`,`shake_no`,`peek_zoom`,`shy_hide`,`sneeze`,`doze_startle`,`chase_bug`,`deflate_sigh`,`eureka`,`dizzy_spin`]),qe=Object.freeze([`sonic_dash`,`comet_orbit`,`meteor_slam`,`screen_boop`,`tornado_drill`,`slingshot_loop`]),Je=Object.freeze([`look_three_point`,`look_double_take`,`look_sky_ground`,`look_sideback_peek`,`look_twirl_360`,`look_caught_snap`]);Object.freeze([...Ke,...qe,...Je]);function Y(){return{posOffset:[0,0],zoomBoost:1,cssSquash:[1,1],shakeOffset:[0,0],tilt:0,rotYPR:[0,0,0],velvetImpulse:0,squash:0,expr:`calm`,leftSym:null,rightSym:null,symSpin:0,gazeYP:[0,0],blink:!1,hold:!1,whipCue:null}}let Ye=Object.freeze({backflip:{id:`backflip`,label:`360° 空翻`,glyph:`↻`,duration:2.1,summary:`下蹲蓄力 → 腾空 360° 翻转甩丝绒 → 落地四角星定格`,whipCue:Object.freeze({at:.42,dir:1,strength:1,style:`flip_arc`}),sample(t){let n=Y();if(t<.28){let e=K(0,.28,t);n.posOffset=[0,24*e],n.squash=-.105*e,n.rotYPR=[0,.26*e,0],n.expr=`curious`}else if(t<1.2){let r=(t-.28)/.92,i=U(r*W);n.posOffset=[0,q(24,0,G(0,.14,r))-44*i];let a=K(0,1,r);n.rotYPR=[0,q(.26,-e,a),.12*U(r*e)],n.squash=.09*U(r*W)-.04*G(.85,1,r),n.zoomBoost=1+.04*i,n.velvetImpulse=.95*U(r*W),n.leftSym=n.rightSym=`xd`,n.expr=`xd`}else if(t<1.44){let r=(t-1.2)/.24;n.posOffset=[0,22*U(r*W)],n.rotYPR=[0,-e,0],n.squash=r<.45?-.1*U(r/.45*W):.095*U((r-.45)/.55*W),n.zoomBoost=1+.045*G(.35,1,r),n.leftSym=n.rightSym=`star4`,n.expr=`star4`}else{let r=(t-1.44)/.66,i=1-G(.68,1,r);n.posOffset=[0,-4*i*U(r*W*2)*(1-r)],n.rotYPR=[0,-e,-.1*i],n.zoomBoost=1+.045*i,n.squash=.03*i,n.leftSym=n.rightSym=`star4`,n.expr=`star4`,n.symSpin=(t-1.44)*3,n.hold=r<.65}return n}},triple_hop:{id:`triple_hop`,label:`三连欢呼跳`,glyph:`⤴`,duration:2,summary:`原地蓄力 → 轻快三连跳切换弯月与星月混搭`,whipCue:Object.freeze({at:.78,dir:-1,strength:.78,style:`hop_spark`}),sample(e){let t=Y();if(e<.18){let n=G(0,.18,e);t.posOffset=[0,14*n],t.squash=-.085*n,t.expr=`happy`}else if(e<1.8){let n=e-.18,r=.54,i=Math.min(2,Math.floor(n/r)),a=(n-i*r)/r,o=[40,48,56],s=[-16,18,0],c=[-.22,.24,0],l=[-.14,.15,-.08],u=U(a*W),d=a>.82?-.085*U((a-.82)/.18*W):0;t.posOffset=[s[i]*u,-o[i]*u+(a>.82?12*U((a-.82)/.18*W):0)],t.rotYPR=[c[i]*u,-.14*u,l[i]*u],t.squash=.085*u+d,t.zoomBoost=1+.035*u,t.velvetImpulse=.55*u,i===1?(t.leftSym=t.rightSym=`spark_wink`,t.expr=`spark_wink`,t.symSpin=e*2.5):i===2&&a>.3?(t.leftSym=t.rightSym=`star4`,t.expr=`star4`,t.symSpin=e*2.5):t.expr=`happy`}else{let n=G(1.8,2,e);t.posOffset=[0,8*U(n*W)*(1-n)],t.squash=-.04*(1-n),t.expr=`happy`}return t}},nod_yes:{id:`nod_yes`,label:`双击点头`,glyph:`✓`,duration:1.5,summary:`重力感大幅双击点头答应 + 饱满弯月笑`,whipCue:Object.freeze({at:.84,dir:1,strength:.65,style:`nod_pop`}),sample(e){let t=Y(),n=Re(e,.36,.15),r=Re(e,.94,.16),i=Re(e,.12,.09)+.9*Re(e,.64,.11),a=.48*n+.54*r-.17*i;return t.posOffset=[0,22*n+25*r-10*i],t.rotYPR=[0,a,-.04*(n-r)],t.squash=-.085*Math.max(n,r)+.055*i,t.velvetImpulse=.45*Math.max(n,r),t.expr=`happy`,t.gazeYP=[0,-.1*Math.max(n,r)],t}},shake_no:{id:`shake_no`,label:`剧烈摇头`,glyph:`✕`,duration:1.6,summary:`大幅高频连摇 + 丝绒错层甩飞 + 叉叉眼`,whipCue:Object.freeze({at:.28,dir:-1,strength:.88,style:`shake_fling`}),sample(e){let t=Y(),n=G(0,.14,e)*(1-G(1.18,1.58,e)),r=U(e/1.35*W*5);return t.posOffset=[18*n*r,4*n*Math.abs(r)],t.rotYPR=[.62*n*r,.06*n,-.16*n*r],t.squash=-.05*n*Math.abs(r),t.velvetImpulse=.92*n,t.leftSym=t.rightSym=`x_eye`,t.expr=`x_eye`,t}},peek_zoom:{id:`peek_zoom`,label:`贴脸偷看`,glyph:`◉`,duration:2.8,summary:`zoomBoost 1.0 → 1.18 贴近屏幕歪头打量 → 害羞嗖地弹退`,whipCue:Object.freeze({at:1.98,dir:1,strength:.72,style:`shy_zip`}),sample(t){let n=Y();if(t<.72){let e=K(0,.72,t);n.zoomBoost=q(1,1.18,e),n.posOffset=[0,-8*e],n.rotYPR=[.06*e,-.06*e,-.18*e],n.squash=.03*e,n.expr=`curious`}else if(t<1.95){let r=(t-.72)/1.23,i=G(.35,.62,r);n.zoomBoost=1.18+.008*U(r*e),n.posOffset=[q(-6,8,i),-8+3*U(r*W*2)],n.rotYPR=[q(-.1,.12,i),-.05,q(-.2,.18,i)],n.gazeYP=[q(-.36,.34,i),q(.05,-.04,i)],n.expr=`curious`,n.hold=r>.12&&r<.85}else if(t<2.28){let e=(t-1.95)/.33,r=K(0,1,e);n.zoomBoost=q(1.18,.96,r),n.posOffset=[0,q(-8,12,r)],n.rotYPR=[0,.08*U(e*W),.1*(1-r)],n.squash=-.075*U(e*W),n.velvetImpulse=.65*U(e*W),n.expr=`happy`}else{let e=K(2.28,2.8,t);n.zoomBoost=q(.96,1,e),n.posOffset=[0,q(12,0,e)],n.squash=.03*U(e*W),n.expr=`happy`}return n}},shy_hide:{id:`shy_hide`,label:`害羞偷瞄`,glyph:`◑`,duration:2.6,summary:`害羞侧转 75° 背身偷瞄 → 悄悄闪爱心眼后扭捏转回`,whipCue:Object.freeze({at:1.35,dir:1,strength:.58,style:`heart_flutter`}),sample(e){let t=Y();if(e<.65){let n=K(0,.65,e);t.rotYPR=[1.06*n,.1*n,-.13*n],t.posOffset=[22*n,8*n],t.squash=-.06*n,t.expr=`shy`}else if(e<1.32){let n=G(.1,.65,(e-.65)/.67);t.rotYPR=[1.06-.16*n,.09,-.13],t.posOffset=[22,8],t.gazeYP=[-.62*n,.04],t.squash=-.04,t.expr=`shy`}else if(e<1.95){let n=(e-1.32)/.63;t.rotYPR=[.9-.34*G(0,1,n),.06,-.09+.04*n],t.posOffset=[q(22,10,n),q(8,2,n)],t.gazeYP=[-.45*(1-.4*n),.04],t.leftSym=t.rightSym=`heart`,t.expr=`heart`,t.symSpin=(e-1.32)*2,t.hold=n>.15&&n<.72}else{let n=K(1.95,2.6,e),r=U(n*W*3)*(1-n);t.rotYPR=[q(.56,0,n)+.08*r,q(.06,0,n),q(-.05,0,n)+.06*r],t.posOffset=[q(10,0,n),q(2,0,n)],t.expr=`happy`}return t}},sneeze:{id:`sneeze`,label:`可爱打喷嚏`,glyph:`⚡`,duration:2.4,summary:`两次吸气上仰蓄力 → 阿嚏猛震炸丝绒 + 爆笑 >< → 呆萌双眨`,whipCue:Object.freeze({at:1.2,dir:1,strength:1,style:`sneeze_burst`}),sample(e){let t=Y();if(e<.52){let n=K(0,.52,e);t.rotYPR=[0,-.22*n,-.05*n],t.posOffset=[0,-12*n],t.zoomBoost=1+.04*n,t.squash=.06*n,t.expr=`sleepy`}else if(e<.72){let n=(e-.52)/.2;t.rotYPR=[0,q(-.22,-.14,n),-.04],t.posOffset=[0,q(-12,-7,n)],t.zoomBoost=1.03,t.squash=.03,t.expr=`sleepy`}else if(e<1.18){let n=K(.72,1.18,e),r=U(e*52)*3.5*n;t.rotYPR=[0,q(-.14,-.38,n),.06*n],t.posOffset=[r,q(-7,-24,n)],t.zoomBoost=q(1.03,1.075,n),t.squash=q(.03,.095,n),t.expr=`sleepy`}else if(e<1.62){let n=(e-1.18)/.44,r=U(Math.min(1,n*1.6)*W);t.rotYPR=[-.14*r,q(-.38,.46,G(0,.22,n))*(1-.85*G(.45,1,n)),.16*r],t.posOffset=[-14*r,q(-24,30,G(0,.22,n))*(1-G(.5,1,n))],t.zoomBoost=q(1.075,.96,G(0,.28,n))+.04*G(.4,1,n),t.squash=-.105*r,t.velvetImpulse=+r,t.leftSym=t.rightSym=`xd`,t.expr=`xd`}else{let n=K(1.62,2.4,e);t.posOffset=[0,6*U(n*W)*(1-n)],t.rotYPR=[0,.05*(1-n),0],t.expr=`calm`,t.blink=e>=1.84&&e<1.87||e>=2.12&&e<2.15}return t}},doze_startle:{id:`doze_startle`,label:`打瞌睡惊醒`,glyph:`zz`,duration:3,summary:`沉重垂头下坠打盹 → 激灵猛抬头 O O 惊醒 → 左右偷看装没事`,whipCue:Object.freeze({at:1.48,dir:-1,strength:.9,style:`startle_jolt`}),sample(e){let t=Y();if(e<1.45){let n=G(0,.8,e),r=.08*Re(e,.86,.14),i=G(.85,1.42,e);t.rotYPR=[0,.24*n-r+.22*i,-.05*n-.06*i],t.posOffset=[0,14*n+14*i],t.squash=-.04*n-.035*i,t.expr=`sleepy`}else if(e<1.92){let n=(e-1.45)/.47,r=U(n*W);t.rotYPR=[0,q(.46,-.22,G(0,.28,n))*(1-.7*G(.55,1,n)),0],t.posOffset=[0,q(28,-32,G(0,.3,n))*(1-G(.55,1,n))],t.squash=.1*r,t.zoomBoost=1+.055*r,t.velvetImpulse=.85*r,t.leftSym=t.rightSym=`shock_o`,t.expr=`shock_o`}else if(e<2.68){let n=(e-1.92)/.76,r=n<.46?-1:1,i=U((n<.46?n/.46:(n-.46)/.54)*W);t.gazeYP=[.58*r*i,.05],t.rotYPR=[.18*r*i,-.04,-.06*r*i],t.expr=`curious`}else{let n=K(2.68,3,e);t.expr=`calm`,t.squash=.02*U(n*W)}return t}},chase_bug:{id:`chase_bug`,label:`追小飞虫`,glyph:`∞`,duration:2.8,summary:`紧盯空中 8 字隐形飞虫大幅拐弯追踪 → 猛扑落空歪头困惑`,whipCue:Object.freeze({at:1.88,dir:1,strength:.85,style:`pounce_swipe`}),sample(e){let t=Y();if(e<1.72){let n=G(0,.22,e)*(1-G(1.55,1.72,e)*.25),r=U(e*3.1),i=U(e*6.2)*.6;t.posOffset=[20*r*n,-16*i*n],t.rotYPR=[.4*r*n,-.25*i*n,-.15*r*n],t.gazeYP=[.56*r*n,.36*i*n],t.velvetImpulse=.4*n,t.expr=`curious`}else if(e<2.2){let n=(e-1.72)/.48;if(n<.28){let e=n/.28;t.posOffset=[0,16*e],t.squash=-.08*e,t.expr=`curious`}else{let e=(n-.28)/.72,r=U(e*W);t.posOffset=[34*r,-38*r],t.zoomBoost=1+.09*r,t.rotYPR=[.34*r,-.24*r,-.18*r],t.squash=.09*r,t.velvetImpulse=.82*r,t.expr=`surprised`}}else{let n=(e-2.2)/.6,r=U(n*W);t.rotYPR=[.06*r,.04*r,.26*r],t.gazeYP=[.22*r,.14*r],t.expr=`curious`}return t}},deflate_sigh:{id:`deflate_sigh`,label:`委屈求安慰`,glyph:`◕`,duration:2.6,summary:`缓缓泄气下沉扁塌 + 委屈泪汪汪八字眼（一碰立刻开心变爱心）`,whipCue:Object.freeze({at:.36,dir:-1,strength:.38,style:`soft_sigh`}),sample(e){let t=Y(),n=K(0,.78,e)*(1-K(2.02,2.6,e)),r=U(e*3.2)*3*n;return t.posOffset=[0,30*n+r],t.squash=-.105*n,t.rotYPR=[0,.2*n,.09*n],t.leftSym=t.rightSym=`puppy`,t.expr=`puppy`,t.symSpin=e*2.4,t.hold=e>=.8&&e<=1.95,t}},eureka:{id:`eureka`,label:`灵光一闪`,glyph:`✦`,duration:2.6,summary:`思考入定浮旋光环 → 叮！跃起弹出四角星+弯月混搭`,whipCue:Object.freeze({at:1.3,dir:1,strength:.95,style:`eureka_ding`}),sample(e){let t=Y();if(e<1.25){let n=K(0,.55,e);t.posOffset=[6*U(e*2.5)*n,-26*n+4*U(e*3.8)*n],t.rotYPR=[.22*U(e*2.4)*n,-.14*n,-.13*n],t.leftSym=t.rightSym=`ring`,t.expr=`ring`,t.symSpin=e*4.5}else if(e<1.6){let n=(e-1.25)/.35,r=U(n*W);t.posOffset=[0,q(-26,-12,n)-28*r],t.squash=.1*r,t.zoomBoost=1+.075*r,t.rotYPR=[0,-.18*r,-.18*G(0,.6,n)],t.velvetImpulse=.78*r,t.leftSym=t.rightSym=`spark_wink`,t.expr=`spark_wink`,t.symSpin=(e-1.25)*3}else{let n=e-1.6,r=1-K(.62,1,n);t.posOffset=[0,-12*r],t.rotYPR=[-.08*r,-.05*r,-.18*r],t.zoomBoost=1+.03*r,t.leftSym=t.rightSym=`spark_wink`,t.expr=`spark_wink`,t.symSpin=(e-1.25)*2.2,t.hold=n<.6}return t}},dizzy_spin:{id:`dizzy_spin`,label:`晕转甩头`,glyph:`@`,duration:2.2,summary:`反向高速螺旋圈圈眼摇晃 → 猛烈抖水甩头 + 弹性双眨清醒`,whipCue:Object.freeze({at:1.15,dir:1,strength:.96,style:`dizzy_shake`}),sample(e){let t=Y();if(e<1.1){let n=G(0,.12,e/1.1);t.posOffset=[15*U(e*6)*n,8*Le(e*6)*n],t.rotYPR=[.26*U(e*5.6)*n,.15*Le(e*5.6)*n,.22*U(e*4.4)*n],t.velvetImpulse=.7*n,t.leftSym=t.rightSym=`spiral`,t.expr=`spiral`,t.symSpin=e*5.8}else if(e<1.72){let n=(e-1.1)/.62,r=U(n*W),i=U(n*W*6.5);t.posOffset=[12*r*i,0],t.rotYPR=[.58*r*i,.04*r,.24*r*i],t.squash=.04*r*Math.abs(i),t.velvetImpulse=+r,n<.65?(t.leftSym=t.rightSym=`spiral`,t.expr=`spiral`,t.symSpin=e*6.8):t.expr=`calm`}else t.expr=`calm`,t.blink=e>=1.76&&e<1.79;return t}},sonic_dash:{id:`sonic_dash`,label:`索尼克蓄力纵深弹射`,glyph:`⚡`,mega:!0,duration:2.15,summary:`720° 狠脆聚能定格 → 0.34s 闪电斜劈双翼破风浪 → 3 帧硬派漂移急刹 Q 弹归位`,whipCue:Object.freeze({at:.46,dir:1,strength:1.35,style:`sonic_boom_dash`}),sample(n){let r=Y();if(n<.46){let i=n/.46,a=G(0,.3,n),o=n>.3?U(t((n-.3)/.16,0,1)*W):0,s=2.6*o*U(n*96),c=1.2*o*Le(n*84);r.posOffset=[-106*a+s,38*a+c],r.zoomBoost=q(1,.78,a),r.cssSquash=J(q(1,.8,a)),r.rotYPR=[2*e*Ue(i),.16*a,-.18*a],r.squash=-.09*a,r.velvetImpulse=.96*G(0,.18,n),r.leftSym=r.rightSym=`angry`,r.expr=`angry`}else if(n<.5){let t=ze(n,.46,.04);r.posOffset=[-106+t.jitterX,38+t.jitterY],r.zoomBoost=.78,r.cssSquash=J(.8-.04*t.energy),r.shakeOffset=He(n,.46,.07,4.2),r.rotYPR=[2*e,.16,-.18],r.squash=-.095,r.velvetImpulse=1,r.leftSym=r.rightSym=`angry`,r.expr=`angry`}else if(n<.84){let t=(n-.5)/.34,i=1-(1-t)**4;r.posOffset=[q(-106,116,i),q(38,-30,i)-34*U(i*W)],r.zoomBoost=q(.78,1.4,i),r.cssSquash=J(t<.25?q(.8,1.16,G(0,.25,t)):q(1.16,1.04,G(.25,1,t))),r.shakeOffset=He(n,.46,.07,4.2);let a=G(0,.25,t);r.rotYPR=[2*e-.46*U(t*W),q(.16,0,a)-.26*U(t*W),q(-.18,0,a)-.34*U(t*W)],r.squash=.095*U(t*W),r.velvetImpulse=1,r.leftSym=r.rightSym=`xd`,r.expr=`xd`}else if(n<1.3){let t=(n-.84)/.46;if(n<.89){let e=ze(n,.84,.05);r.posOffset=[116+e.jitterX,-30+e.jitterY]}else{let e=(n-.89)/.41,t=U(e*W)*(1-.4*e);r.posOffset=[116+5*t,-30+4*t]}r.zoomBoost=1.4,r.cssSquash=J(n<.865?q(1.04,.82,G(.84,.865,n)):n<.89?.82:1-.18*Be((n-.89)/.41,10.5,4.6)),r.shakeOffset=He(n,.84,.068,3.6);let i=U(t*W);r.rotYPR=[2*e+.44*i,.11*i,.28*i],r.squash=-.075*i,r.velvetImpulse=.9*(1-t),r.leftSym=r.rightSym=`diamond`,r.expr=`diamond`,r.hold=n>=.98&&n<=1.24}else{let t=(n-1.3)/.85,i=Be(t,11.5,4.8);r.posOffset=[116*i,-30*i],r.zoomBoost=1+.4*i;let a=1-G(.82,1,t);r.cssSquash=J(1+.06*U(t*W*3)*Math.exp(-3.5*t)*a),r.rotYPR=[2*e,0,-.1*U(t*W)*(1-t)],r.squash=.03*Math.abs(i),r.velvetImpulse=.45*Math.abs(i),r.leftSym=r.rightSym=`diamond`,r.expr=`diamond`,r.hold=t>.35&&t<.72}return r}},comet_orbit:{id:`comet_orbit`,label:`太空流星 3D 8 字巡航`,glyph:`✦`,mega:!0,duration:2.85,summary:`切线轻跃入轨 → 0.74x↔1.38x 引力弹弓 1.65× 变速压弯双翼彗尾 → 丝滑归位`,whipCue:Object.freeze({at:.28,dir:1,strength:1.2,style:`comet_orbit_trail`}),sample(t){let n=Y();if(t<.28){let e=t/.28,r=G(0,1,e),i=U(e*W)*(1-.5*e);n.posOffset=[-24*i,28*i],n.zoomBoost=q(1,1.06,r),n.cssSquash=J(q(1,1.04,r)),n.rotYPR=[.46*r,.22*r,-.48*r],n.squash=.05*r,n.velvetImpulse=.52*r,n.leftSym=n.rightSym=`star4`,n.expr=`star4`,n.symSpin=t*2.4}else if(t<2.35){let r=(t-.28)/2.07,i=e*r+.25*(1-Le(e*r)),a=118*U(i),o=-82*U(2*i),s=1.06+.32*U(i),c=Le(i),l=-2*Le(2*i);n.posOffset=[a,o],n.zoomBoost=s,n.cssSquash=J(1.04+.06*U(2*i)),n.rotYPR=[.46*c,-.22*l*.5,-.48*c],n.squash=.06*Math.abs(c),n.velvetImpulse=.94,n.leftSym=n.rightSym=`star4`,n.expr=`star4`,n.symSpin=t*2.8}else{let e=(t-2.35)/.5,r=G(0,1,e),i=1-r,a=U(e*W)*(1-e);n.posOffset=[36*a,-28*a],n.zoomBoost=q(1.06,1,r),n.cssSquash=J(q(1.04,1,r)),n.rotYPR=[.46*i,.22*i,-.48*i],n.squash=.04*i,n.velvetImpulse=.5*i,n.expr=`happy`}return n}},meteor_slam:{id:`meteor_slam`,label:`冲天火箭砸地大弹跳`,glyph:`☄`,mega:!0,duration:2.35,summary:`深蹲 0.77 → 0.38s 火箭冲顶 → 0.20s 超重力 720° 猛砸 0.72 极扁 + 王冠水花 → 重力脆弹`,whipCue:Object.freeze({at:1.12,dir:1,strength:1.4,style:`meteor_crown_slam`}),sample(n){let r=Y();if(n<.36){let e=G(0,.36,n);r.posOffset=[2.2*(n>.22?U(t((n-.22)/.14,0,1)*W):0)*U(n*90),56*e],r.zoomBoost=q(1,.94,e),r.cssSquash=J(q(1,.77,e)),r.rotYPR=[0,.3*e,0],r.squash=-.105*e,r.velvetImpulse=.52*e,r.leftSym=r.rightSym=`angry`,r.expr=`angry`}else if(n<.74){let t=(n-.36)/.38,i=1-(1-t)**3;r.posOffset=[0,q(56,-138,i)],r.zoomBoost=q(.94,1,i)+.06*U(t*W),r.cssSquash=J(t<.22?q(.77,1.17,G(0,.22,t)):q(1.17,1,G(.5,1,t))),r.shakeOffset=He(n,.36,.06,3),r.rotYPR=[0,n>=.62?q(-.22,2*e,Ue((n-.62)/.5)):q(.3,-.22,G(0,.45,t)),0],r.squash=.095*U(t*W),r.velvetImpulse=.96,r.leftSym=r.rightSym=`star4`,r.expr=`star4`,r.symSpin=(n-.36)*3.8}else if(n<.92){let t=(n-.74)/.18;r.posOffset=[0,-138-4*U(t*W)],r.zoomBoost=q(1,1.03,G(0,1,t)),r.cssSquash=J(1-.05*U(t*W)),r.rotYPR=[0,q(-.22,2*e,Ue((n-.62)/.5)),0],r.squash=-.04*U(t*W),r.velvetImpulse=.96,r.leftSym=r.rightSym=`star4`,r.expr=`star4`,r.symSpin=(n-.36)*4.5}else if(n<1.12){let t=(n-.92)/.2,i=Ve(t,2.6);r.posOffset=[0,q(-138,96,i)],r.zoomBoost=q(1.03,1.18,i),r.cssSquash=J(q(1,1.17,G(0,.75,t))),r.rotYPR=[0,q(-.22,2*e,Ue((n-.62)/.5)),.12*U(t*W)],r.squash=.095*t,r.velvetImpulse=1,r.leftSym=r.rightSym=`xd`,r.expr=`xd`}else if(n<1.22){let t=ze(n,1.12,.05);r.posOffset=[t.jitterX,96+t.jitterY],r.zoomBoost=1.18,r.cssSquash=J(n<1.136?q(1.17,.72,(n-1.12)/.016):n<1.185?.72:q(.72,.8,G(1.185,1.22,n))),r.shakeOffset=He(n,1.12,.075,4.8),r.rotYPR=[0,2*e,0],r.squash=-.105,r.velvetImpulse=1,r.leftSym=r.rightSym=`xd`,r.expr=`xd`}else{let t=(n-1.22)/1.13,i,a,o;if(n<1.66){let e=(n-1.22)/.44,t=4*e*(1-e);i=q(96,24,e)-88*t,o=q(1.18,1.05,e),a=e<.22?q(.8,1.13,G(0,.22,e)):e<.8?q(1.13,1,G(.22,.8,e)):q(1,.88,G(.8,1,e))}else if(n<1.92){let e=(n-1.66)/.26,t=4*e*(1-e);i=q(24,0,e)-24*t,o=q(1.05,1,e),a=e<.3?q(.88,1.07,G(0,.3,e)):q(1.07,.94,G(.3,1,e))}else{let e=(n-1.92)/.43,t=Be(e,13,5.2),r=1-G(.82,1,e);i=6*U(e*W*2)*Math.exp(-4.5*e)*r,o=1,a=1-.06*t}r.posOffset=[0,i],r.zoomBoost=o,r.cssSquash=J(a),r.rotYPR=[0,2*e,-.11*U(t*W)],r.squash=.055*U(t*W),r.velvetImpulse=.6*(1-t),r.leftSym=r.rightSym=`spark_wink`,r.expr=`spark_wink`,r.symSpin=(n-1.22)*2.8,r.hold=n>=1.98&&n<=2.25}return r}},screen_boop:{id:`screen_boop`,label:`冲脸撞屏贴玻璃`,glyph:`◉`,mega:!0,duration:2.55,summary:`退远 0.72x → 0.16s 闪电扑脸 1.46x 硬砸 0.73 + 呆萌慢滑 + 极脆弹回`,whipCue:Object.freeze({at:.66,dir:1,strength:1.4,style:`screen_boop_bonk`}),sample(e){let t=Y();if(e<.5){let n=e/.5,r=G(0,.72,n),i=U(n*W*2)*r*(1-G(.75,1,n));t.zoomBoost=q(1,.72,r),t.posOffset=[10*i,-10*r],t.cssSquash=J(q(1,.94,r)),t.rotYPR=[.16*i,-.08*r,-.15*i],t.gazeYP=[.18*i,.04],t.expr=`curious`}else if(e<.66){let n=(e-.5)/.16,r=n**1.8;t.zoomBoost=q(.72,1.46,r),t.posOffset=[0,q(-10,-4,r)],t.cssSquash=J(q(.94,1.12,U(n*W))),t.rotYPR=[0,q(-.08,0,n),0],t.squash=.095*U(n*W),t.velvetImpulse=1,t.expr=`surprised`}else if(e<.74){let n=ze(e,.66,.05);t.zoomBoost=1.46,t.posOffset=[n.jitterX,-4+n.jitterY],t.cssSquash=J(e<.676?q(.94,.73,(e-.66)/.016):.73),t.shakeOffset=He(e,.66,.075,4.8),t.rotYPR=[0,0,0],t.squash=-.105,t.velvetImpulse=1,t.leftSym=t.rightSym=`xd`,t.expr=`xd`}else if(e<1.3){let n=(e-.74)/.56,r=Be(n,15,5.4),i=1-G(.8,1,n);t.zoomBoost=1.46,t.posOffset=[0,-4],t.cssSquash=J(.85-.12*r),t.rotYPR=[0,.04*U(n*W),.06*U(n*W*3)*Math.exp(-4.5*n)*i],t.squash=-.105*(1-.4*n),t.velvetImpulse=.85*Math.exp(-n*4),e<.96?(t.leftSym=t.rightSym=`xd`,t.expr=`xd`):(t.leftSym=t.rightSym=`shock_o`,t.expr=`shock_o`),t.hold=e>=.98&&e<=1.28}else if(e<2.05){let n=G(1.3,2.05,e);t.zoomBoost=q(1.46,1.36,n),t.posOffset=[2.6*U(n*W*4),q(-4,54,n)],t.cssSquash=J(q(.85,.94,n)),t.rotYPR=[0,.09*n,.06*U(n*W*2)],t.squash=-.06*(1-.5*n),t.leftSym=t.rightSym=`shock_o`,t.expr=`shock_o`}else{let n=(e-2.05)/.5,r=Be(n,7.6,4.6);t.zoomBoost=1+.36*r,t.posOffset=[0,54*r],t.cssSquash=J(1-.06*r),t.rotYPR=[0,.09*(1-G(0,.65,n)),-.08*U(n*W)*(1-n)],t.squash=.045*U(n*W),t.velvetImpulse=.6*Math.abs(r),t.expr=`shy`,t.blink=e>=2.28&&e<2.31||e>=2.43&&e<2.46}return t}},tornado_drill:{id:`tornado_drill`,label:`1080° 龙卷风螺旋升天`,glyph:`◎`,mega:!0,duration:2.35,summary:`快速起旋 → 0.88s Ease-Out-Expo 1080° 钻头冲顶定格爆星 → 重力降落 Q 弹稳停`,whipCue:Object.freeze({at:1.38,dir:1,strength:1.35,style:`tornado_apex_pop`}),sample(t){let n=Y();if(t<.4){let e=G(0,.4,t);n.posOffset=[0,38*e],n.zoomBoost=q(1,.94,e),n.cssSquash=J(q(1,.84,e)),n.rotYPR=[-.36*e,.14*e,0],n.squash=-.085*e,n.velvetImpulse=.78*e,n.leftSym=n.rightSym=`angry`,n.expr=`angry`}else if(t<1.28){let r=(t-.4)/.88,i=(1-2**(-7.5*r))/(1-2**-7.5);n.posOffset=[22*(1-.55*r)*U(r*W)*U(r*e*2.2),q(38,-118,i)],n.zoomBoost=q(.94,1.08,i)+.05*U(r*W),n.cssSquash=J(q(.84,1.15,G(0,.22,r))-.11*G(.75,1,r)),n.rotYPR=[q(-.36,3*e,Ue(r)),.14*(1-i)-.12*U(r*W),.16*U(r*e*2)],n.squash=.09*U(r*W),n.velvetImpulse=1,n.leftSym=n.rightSym=`spiral`,n.expr=`spiral`,n.symSpin=t*11}else if(t<1.38){let r=(t-1.28)/.1,i=ze(t,1.28,.1);n.posOffset=[i.jitterX,-118+i.jitterY],n.zoomBoost=q(1.08,1.12,G(0,1,r)),n.cssSquash=J(q(1.04,.9,G(0,.8,r))),n.rotYPR=[3*e,0,0],n.squash=-.06*G(0,.8,r),n.velvetImpulse=1,n.leftSym=n.rightSym=`spiral`,n.expr=`spiral`,n.symSpin=t*13,n.hold=!0}else{let r=(t-1.38)/.97;if(n.shakeOffset=He(t,1.38,.068,4),t<1.88){let e=(t-1.38)/.5,r=Ve(e,2.2);n.posOffset=[10*U(e*W*2)*(1-e),q(-118,14,r)],n.zoomBoost=q(1.12,1.02,r),n.cssSquash=J(e<.18?q(.9,1.08,G(0,.18,e)):e<.82?q(1.08,1.02,G(.18,.82,e)):q(1.02,.86,G(.82,1,e)))}else{let e=Be((t-1.88)/.47,13.5,5.2);n.posOffset=[0,14*e],n.zoomBoost=1+.02*e,n.cssSquash=J(1-.14*e)}n.rotYPR=[3*e,0,-.14*U(r*W)],n.squash=.05*(1-r),n.velvetImpulse=.85*Math.exp(-r*3.8),n.leftSym=n.rightSym=`star4`,n.expr=`star4`,n.symSpin=(t-1.38)*3.2}return n}},slingshot_loop:{id:`slingshot_loop`,label:`弹弓大回环过山车`,glyph:`↺`,mega:!0,duration:2.35,summary:`拉满双弦高频剧颤 → 2 帧崩弦爆点 → 0.82s 过山车 360° 双翼回环 → 反压急刹 Q 弹稳停`,whipCue:Object.freeze({at:.56,dir:1,strength:1.38,style:`slingshot_snap`}),sample(n){let r=Y(),i=2.4926604;if(n<.56){let e=G(0,.4,n),i=n>.4?U(t((n-.4)/.16,0,1)*W):0,a=2.6*i*U(n*98),o=1.6*i*Le(n*88);r.posOffset=[-94*e+a,64*e+o],r.zoomBoost=q(1,.82,e),r.cssSquash=J(q(1,.82,e)),r.rotYPR=[-.28*e,.24*e,.22*e],r.squash=-.095*e,r.velvetImpulse=.6*e,r.leftSym=r.rightSym=`angry`,r.expr=`angry`}else if(n<.6){let e=ze(n,.56,.04);r.posOffset=[-94+e.jitterX,64+e.jitterY],r.zoomBoost=.82,r.cssSquash=J(.82-.04*e.energy),r.shakeOffset=He(n,.56,.068,4),r.rotYPR=[-.28,.24,.22],r.squash=-.1,r.velvetImpulse=1,r.leftSym=r.rightSym=`angry`,r.expr=`angry`}else if(n<1.42){let t=(n-.6)/.82,a=t+.072*(U(e*t-.55)+U(.55)),o=i-e*1.02*a,s=118*Le(o),c=-2+109.183*U(o),l=G(.82,1,t);r.posOffset=[q(s,-24,l),q(c,16,l)],r.zoomBoost=q(1.08+.26*Le(o+(W-i)),1.06,l),r.cssSquash=J(q(.82,1.13,G(0,.14,t))-.09*G(.74,1,t)),r.shakeOffset=He(n,.56,.068,4),r.rotYPR=[-.28*(1-t)+.34*U(t*e),q(.24,-2*e,Ue(t)),.22*(1-t)-.38*U(t*e)],r.squash=.09*U(t*W),r.velvetImpulse=1,r.leftSym=r.rightSym=`xd`,r.expr=`xd`}else{let i=(n-1.42)/.93,a=Be(i,11.5,4.8),o=U(t(i/.32,0,1)*W);r.posOffset=[-24*a,16*a-6*o],r.zoomBoost=1+.06*a,r.cssSquash=J(i<.14?q(1.04,.86,G(0,.14,i)):1-.14*Be((i-.14)/.86,12,5)),r.shakeOffset=He(n,1.42,.055,2.4),r.rotYPR=[0,-2*e,-.18*o],r.squash=-.06*o,r.velvetImpulse=.72*o,r.leftSym=r.rightSym=`spark_wink`,r.expr=`spark_wink`,r.symSpin=(n-1.42)*2.8,r.hold=i>.4&&i<.78}return r}},look_three_point:{id:`look_three_point`,label:`三点巡视张望`,glyph:`↔`,look:!0,duration:3.35,summary:`眼先动 → 微笑弧线右望 3/4 → 跨中线左望端详 → 眨眼柔滑回正`,whipCue:null,sample(t){let n=Y();if(t<.09){let e=K(0,.09,t);n.gazeYP=[.42*e,.14*e],n.rotYPR=[-.03*e,.02*e,-.02*e],n.posOffset=[0,1.5*e],n.expr=`calm`}else if(t<.92){let e=(t-.09)/.83,r=We(e,.055),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(-.03,.56,r),q(.02,-.15,i)+.12*a,q(-.02,.14,r)],n.posOffset=[4*i,q(1.5,-5,i)+3.5*a],n.gazeYP=[q(.42,-.04,i),q(.14,.05,i)],n.velvetImpulse=.34*a,n.blink=t>=.38&&t<.44&&`gaze`,n.expr=t>=.48?`curious`:`calm`}else if(t<1.42){let r=(t-.92)/.5,i=U(r*W);n.rotYPR=[.56+.018*i,-.15-.02*i,.14+.026*U(r*e)*i],n.posOffset=[4+1.4*i,-5-2.2*i],n.gazeYP=[-.04+.02*i,.05+.02*i],n.expr=`curious`}else if(t<1.51){let e=K(1.42,1.51,t);n.rotYPR=[.56,-.15,.14],n.posOffset=[4,-5],n.gazeYP=[q(-.04,-.46,e),q(.05,-.14,e)],n.expr=`curious`}else if(t<2.42){let e=(t-1.51)/.91,r=We(e,.04),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(.56,-1.22,r),q(-.15,.21,i)+.13*a,q(.14,-.16,r)],n.posOffset=[q(4,-5,i),q(-5,6,i)+4.5*a],n.gazeYP=[q(-.46,-.1,i),q(-.14,-.05,i)],n.velvetImpulse=.56*a,n.blink=t>=1.84&&t<1.9&&`gaze`,n.expr=`curious`}else if(t<2.76){let e=(t-2.42)/.34,r=U(e*W);n.rotYPR=[-1.22-.02*r,.21+.018*r,-.16-.026*r],n.posOffset=[-5-1.2*r,6+1.8*r],n.gazeYP=[-.1-.025*r,-.05-.02*r],n.expr=`curious`}else{let e=(t-2.76)/.59,r=We(e,.035),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(-1.22,0,r),q(.21,0,i)+.09*a,q(-.16,0,r)],n.posOffset=[q(-5,0,i),q(6,0,i)+2.5*a],n.gazeYP=[q(-.1,0,i),q(-.05,0,i)],n.velvetImpulse=.36*a,n.blink=t>=3&&t<3.06&&`single`,n.expr=t>=3.04?`calm`:`curious`}return n}},look_double_take:{id:`look_double_take`,label:`惊奇二次回看`,glyph:`!`,look:!0,duration:2.85,summary:`漫不经心轻扫 → 0.18s 反应顿挫 → 猛回头 + 瞬息纯白星芒 → 双眨确认`,whipCue:Object.freeze({at:.9,dir:-1,strength:.72,style:`double_take_spark`}),sample(t){let n=Y();if(t<.07){let e=K(0,.07,t);n.gazeYP=[-.34*e,-.04*e],n.expr=`calm`}else if(t<.42){let e=(t-.07)/.35,r=K(0,1,e),i=U(e*W);n.rotYPR=[-.94*r,-.06*r+.07*i,-.05*r],n.posOffset=[-4*r,2*i],n.gazeYP=[q(-.34,-.14,r),-.04],n.velvetImpulse=.3*i,n.expr=`calm`}else if(t<.72){let e=(t-.42)/.3,r=K(0,1,e),i=U(e*W);n.rotYPR=[q(-.94,-.14,r),q(-.06,0,r)+.05*i,q(-.05,0,r)],n.posOffset=[q(-4,0,r),1.5*i],n.gazeYP=[q(-.14,.04,r),q(-.04,0,r)],n.velvetImpulse=.25*i,n.expr=`calm`}else if(t<.9){let e=(t-.72)/.18,r=U(e*W),i=K(.14,.86,e);n.rotYPR=[-.14+.03*r,.02*r,.02*r],n.posOffset=[0,2.5*r],n.squash=-.025*r,n.gazeYP=[q(.04,-.5,i),q(0,.12,i)],n.expr=e>.48?`surprised`:`calm`}else if(t<1.14){let e=(t-.9)/.24,r=We(e,.11),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(-.14,-1.12,r),q(0,-.18,r)+.08*a,q(0,-.2,r)],n.posOffset=[-8*i,-9*a-4*i],n.squash=.065*a,n.zoomBoost=1+.03*a,n.velvetImpulse=.82*a,n.gazeYP=[q(-.5,-.22,i),q(.12,.06,i)],n.expr=`surprised`}else if(t<2.18){let r=(t-1.14)/1.04,i=U(r*W);n.rotYPR=[-1.12-.03*i,-.18+.025*U(r*e)*i,-.2-.04*i],n.posOffset=[-8-1.5*i,-4-2*i],n.gazeYP=[-.22-.04*i,.06+.02*i],n.blink=t>=1.28&&t<1.34&&`double`,n.expr=t>=1.24?`curious`:`surprised`}else{let e=(t-2.18)/.67,r=We(e,.035),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(-1.12,0,r),q(-.18,0,i)+.09*a,q(-.2,0,r)],n.posOffset=[q(-8,0,i),q(-4,0,i)+2.5*a],n.gazeYP=[q(-.22,0,i),q(.06,0,i)],n.velvetImpulse=.32*a,n.blink=t>=2.46&&t<2.52&&`single`,n.expr=t>=2.48?`calm`:`curious`}return n}},look_sky_ground:{id:`look_sky_ground`,label:`仰天俯地寻宝`,glyph:`↕`,look:!0,duration:3.4,summary:`眼先上瞟 → 柔和仰头望天轻浮 → 眼先下瞄 → 低头凑近寻宝 → 舒展回正`,whipCue:null,sample(t){let n=Y();if(t<.09){let e=K(0,.09,t);n.gazeYP=[-.1*e,.42*e],n.rotYPR=[0,.02*e,0],n.expr=`calm`}else if(t<1.05){let e=(t-.09)/.96,r=We(e,.065),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(0,-.32,r),q(.02,-.58,r),q(0,-.12,i)],n.posOffset=[-3*i,-12*i],n.gazeYP=[q(-.1,-.05,i),q(.42,.22,i)],n.squash=.025*a,n.velvetImpulse=.34*a,n.blink=t>=.42&&t<.48&&`gaze`,n.expr=`calm`}else if(t<1.55){let r=(t-1.05)/.5,i=U(r*W);n.rotYPR=[-.32-.025*i,-.58-.028*i,-.12-.024*U(r*e)*i],n.posOffset=[-3-1.5*i,-12-3*i],n.gazeYP=[-.05,.22+.04*i],n.expr=`calm`}else if(t<1.64){let e=K(1.55,1.64,t);n.rotYPR=[-.32,-.58,-.12],n.posOffset=[-3,-12],n.gazeYP=[q(-.05,.14,e),q(.22,-.42,e)],n.expr=`curious`}else if(t<2.52){let e=(t-1.64)/.88,r=We(e,.055),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(-.32,.2,r),q(-.58,.5,r),q(-.12,.14,i)],n.posOffset=[q(-3,4,i),q(-12,11,i)],n.zoomBoost=q(1,1.04,i),n.gazeYP=[q(.14,.06,i),q(-.42,-.18,i)],n.velvetImpulse=.48*a,n.blink=t>=1.95&&t<2.01&&`gaze`,n.expr=`curious`}else if(t<2.86){let e=(t-2.52)/.34,r=U(e*W);n.rotYPR=[.2+.024*r,.5+.022*r,.14+.028*r],n.posOffset=[4+1*r,11+2*r],n.zoomBoost=1.04+.005*r,n.gazeYP=[.06+.03*r,-.18-.02*r],n.expr=`curious`}else{let e=(t-2.86)/.54,r=We(e,.035),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(.2,0,r),q(.5,0,r),q(.14,0,i)],n.posOffset=[q(4,0,i),q(11,0,i)],n.zoomBoost=q(1.04,1,i),n.gazeYP=[q(.06,0,i),q(-.18,0,i)],n.velvetImpulse=.3*a,n.blink=t>=3.08&&t<3.14&&`single`,n.expr=t>=3.06?`calm`:`curious`}return n}},look_sideback_peek:{id:`look_sideback_peek`,label:`侧后回眸偷瞄`,glyph:`⤿`,look:!0,duration:3.65,summary:`悠闲转至左半背展开丝绒 → 轻轻回眸斜瞄确认你在不在 → 俏皮轻眨转回`,whipCue:null,sample(t){let n=Y();if(t<.1){let e=K(0,.1,t);n.gazeYP=[-.48*e,.06*e],n.rotYPR=[.03*e,.02*e,0],n.expr=`calm`}else if(t<1.08){let e=(t-.1)/.98,r=We(e,.038),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(.03,-2.06,r),q(.02,-.1,i)+.12*a,q(0,-.1,i)],n.posOffset=[-8*i,-4*i+3.5*a],n.gazeYP=[q(-.48,-.18,i),q(.06,.04,i)],n.velvetImpulse=.62*a,n.blink=t>=.46&&t<.52&&`gaze`,n.expr=`calm`}else if(t<1.68){let r=(t-1.08)/.6,i=U(r*W);n.rotYPR=[-2.06-.03*i,-.1-.025*i,-.1-.02*U(r*e)*i],n.posOffset=[-8-1.5*i,-4-3*i],n.gazeYP=[-.18,.04],n.expr=`calm`}else if(t<2.08){let e=(t-1.68)/.4,r=We(e,.055),i=K(0,1,e),a=K(0,.45,e),o=U(e*W);n.rotYPR=[q(-2.06,-1.48,r),q(-.1,-.04,i)+.05*o,q(-.1,.08,r)],n.posOffset=[q(-8,-3,i),q(-4,-2,i)],n.gazeYP=[q(-.18,.56,a),q(.04,.08,a)],n.velvetImpulse=.34*o,n.expr=e>.25?`curious`:`calm`}else if(t<2.88){let e=(t-2.08)/.8,r=U(e*W);n.rotYPR=[-1.48+.025*r,-.04-.015*r,.08+.03*r],n.posOffset=[-3+1.5*r,-2-1.8*r],n.gazeYP=[.56,.08+.02*r],n.blink=t>=2.42&&t<2.48&&`flutter`,n.expr=`curious`}else{let e=(t-2.88)/.77,r=We(e,.038),i=K(0,1,e),a=U(e*W);n.rotYPR=[q(-1.48,0,r),q(-.04,0,i)+.11*a,q(.08,0,r)],n.posOffset=[q(-3,0,i),q(-2,0,i)+2.5*a],n.gazeYP=[q(.56,0,i),q(.08,0,i)],n.velvetImpulse=.5*a,n.blink=t>=3.22&&t<3.28&&`single`,n.expr=t>=3.24?`calm`:`curious`}return n}},look_twirl_360:{id:`look_twirl_360`,label:`轻旋 360° 赏丝绒`,glyph:`⟳`,look:!0,duration:2.75,summary:`轻柔反蓄 → 优雅整圈 360° 拖出四层丝绒错层流动 → 得意弯月轻笑归稳`,whipCue:null,sample(n){let r=Y();if(n<.24){let e=K(0,.24,n);r.rotYPR=[-.14*e,.06*e,-.06*e],r.posOffset=[-2*e,3*e],r.gazeYP=[.24*e,.04*e],r.velvetImpulse=.18*e,r.expr=`calm`}else if(n<2.1){let t=(n-.24)/1.86,i=Ue(t),a=K(0,1,t),o=U(t*W);r.rotYPR=[q(-.14,e,i),q(.06,0,a)-.1*U(t*e),q(-.06,0,a)+.09*o],r.posOffset=[q(-2,0,a),q(3,0,a)-7*o],r.gazeYP=[q(.24,0,G(.15,.78,t)),q(.04,0,a)],r.velvetImpulse=q(.18,0,G(.82,1,t))+.62*o,r.expr=t>.72?`happy`:`calm`}else{let i=(n-2.1)/.65,a=U(i*W)*(1-i);r.rotYPR=[e+.08*a,.04*a,-.09*U(i*W)*(1-.5*i)],r.posOffset=[0,4*a],r.squash=-.03*U(t(i/.35,0,1)*W),r.blink=n>=2.22&&n<2.28&&`single`,r.expr=n<2.52?`happy`:`calm`}return r}},look_caught_snap:{id:`look_caught_snap`,label:`溜号抓包回弹`,glyph:`⚡`,look:!0,duration:1.15,summary:`从任意侧背偷瞄惊跳顿挫 → 弹性唰地回正 → 弯月装乖俏皮 Wink`,whipCue:null,sample(e,n=null){let r=Y(),i=n?.fromRotYPR||[-1.48,-.04,.08],a=Ge(i[0]||0),o=t(i[1]||0,-1.2,1.2),s=t(i[2]||0,-1,1),c=t(-Math.sign(a||-1)*.42,-.45,.45);if(e<.07){let t=K(0,.07,e);r.rotYPR=[a,o,s],r.posOffset=[0,-13*t],r.squash=.075*t,r.gazeYP=[c*t,.08*t],r.velvetImpulse=.45*t,r.expr=`surprised`}else if(e<.34){let t=(e-.07)/.27,n=We(t,.08),i=K(0,1,t);r.rotYPR=[q(a,0,n),q(o,0,n),q(s,0,n)],r.posOffset=[0,q(-13,0,i)],r.squash=q(.075,-.04,i),r.gazeYP=[q(c,0,i),q(.08,0,i)],r.velvetImpulse=q(.45,.85,U(t*W))*(1-.5*i),r.expr=t<.78?`surprised`:`happy`}else if(e<.92){let n=(e-.34)/.58;r.rotYPR=[0,.04*U(n*W)*(1-n),-.16*U(n*W)],r.posOffset=[0,5*U(t(n/.35,0,1)*W)],r.squash=-.04*(1-K(0,.35,n))+.025*U(n*W),r.velvetImpulse=.225*(1-K(0,.65,n)),r.expr=e>=.62&&e<.84?`wink`:`happy`}else{let t=(e-.92)/.23,n=U(t*W);r.rotYPR=[0,0,.02*n],r.squash=.015*n,r.expr=e>=1.02?`calm`:`happy`}return r}},skin_shift:{id:`skin_shift`,label:`极光换肤旋身`,glyph:`✦`,internal:!0,duration:1.28,summary:`蓄势微缩反拧眨眼 → 彩浪冲刷 360° 甩绒旋身 → 舒展定格闪耀四角星亮眼亮相`,whipCue:null,sample(n){let r=Y();if(n<.13){let e=K(0,.13,n);r.zoomBoost=q(1,.94,e),r.cssSquash=J(q(1,.91,e)),r.rotYPR=[-.26*e,.04*e,-.06*e],r.squash=-.055*e,r.velvetImpulse=.25*e,r.blink=n>=.02&&n<.08&&`single`,r.expr=`calm`}else if(n<.86){let t=(n-.13)/.73,i=Ue(t),a=K(0,1,t),o=U(t*W);r.posOffset=[0,-10*o],r.zoomBoost=q(.94,1.045,a),r.cssSquash=J(q(.91,1.06,a)+.025*o),r.rotYPR=[q(-.26,e,i),q(.04,0,G(0,.25,t))-.14*U(t*e),q(-.06,0,G(0,.25,t))+.12*o],r.squash=q(-.055,.05,a)+.03*o,r.velvetImpulse=Math.min(1,q(.25,.35,a)+.78*o),n>=.78?(r.leftSym=r.rightSym=`star4`,r.expr=`star4`,r.symSpin=(n-.78)*3.4):r.expr=`calm`}else{let i=t((n-.86)/.42,0,1),a=K(0,1,i),o=1-a,s=U(i*W)*(1-i);r.posOffset=[0,3.5*s],r.zoomBoost=q(1.045,1,a),r.cssSquash=J(q(1.06,1,a)-.025*s),r.rotYPR=[e,.03*s,-.07*s],r.squash=.05*o,r.velvetImpulse=.35*o,n<1.12?(r.leftSym=r.rightSym=`star4`,r.expr=`star4`,r.symSpin=(n-.78)*3.4,r.hold=n>=.88&&n<=1.08):r.expr=n<1.22?`happy`:`calm`}return r}}});var Xe=class{constructor(){this.reset()}reset(){this.active=null,this.startedAt=0,this.autonomous=!1,this.whipFired=!1,this.lastWhipCue=null,this.whipCueCount=0,this.onWhipCue=null,this.clipParams=null,this.current=null,this.blendFrom=null,this.fadeOut=null,this.posOffset=[0,0],this.zoomBoost=1,this.cssSquash=[1,1],this.shakeOffset=[0,0],this.tilt=0,this.completedCount=0,this.lastCompleted=null,this.blinkGate=!1}play(e,t,{autonomous:n=!1,onWhipCue:r=null,fromRotYPR:i=null}={}){let a=Ye[e];if(!a)return!1;let o=Math.abs(this.posOffset[0])<1e-6&&Math.abs(this.posOffset[1])<1e-6&&Math.abs(this.zoomBoost-1)<1e-6&&Math.abs(this.cssSquash[1]-1)<1e-6;return this.blendFrom=o?null:{posOffset:[this.posOffset[0],this.posOffset[1]],zoomBoost:this.zoomBoost,cssSquash:[this.cssSquash[0],this.cssSquash[1]]},this.fadeOut=null,this.active=e,this.startedAt=t,this.autonomous=!!n,this.whipFired=!1,this.onWhipCue=r,this.clipParams=Array.isArray(i)?{fromRotYPR:[...i]}:null,this.blinkGate=!1,this.current=a.sample(0,this.clipParams),!0}stop(){this.active=null,this.autonomous=!1,this.clipParams=null,this.current=null,this.blendFrom=null,this.fadeOut=null,this.shakeOffset=[0,0],this.blinkGate=!1}stopAutonomous(){return this.active&&this.autonomous?(this.stop(),!0):this.fadeOut?(this.fadeOut=null,this.current=null,!0):!1}gracefulStopAutonomous(e,n=.28){if(!this.active||!this.autonomous)return!1;let r=Ye[this.active],i=this.current||(r?r.sample(Math.max(0,e-this.startedAt),this.clipParams):Y()),a=i.rotYPR||[0,0,0],o=[Ge(a[0]||0),Ge(a[1]||0),Ge(a[2]||0)],s=[i.gazeYP?.[0]||0,i.gazeYP?.[1]||0],c=Number(i.squash)||0,l=Number(i.velvetImpulse)||0,u=[this.posOffset[0]||0,this.posOffset[1]||0],d=this.zoomBoost||1,f=t(this.cssSquash?this.cssSquash[1]:1,.72,1.18),p=Math.abs(f-1)<1e-6?1:1/Math.sqrt(f),m=this.tilt||0;this.fadeOut={startedAt:e,dur:Math.max(.05,n),from:{rotYPR:o,gazeYP:s,squash:c,velvetImpulse:l,posOffset:u,zoomBoost:d,cssSquash:[p,f],tilt:m}},this.active=null,this.autonomous=!1,this.clipParams=null,this.blendFrom=null,this.shakeOffset=[0,0],this.blinkGate=!1;let h=Y();return h.rotYPR=[...o],h.gazeYP=[...s],h.squash=c,h.velvetImpulse=l,h.posOffset=[...u],h.zoomBoost=d,h.cssSquash=[p,f],h.tilt=m,h.blink=!1,h.whipCue=null,this.current=h,!0}step(e,n,r=!1){if(r)return this.active=null,this.autonomous=!1,this.clipParams=null,this.current=null,this.blendFrom=null,this.fadeOut=null,this.posOffset=[0,0],this.zoomBoost=1,this.cssSquash=[1,1],this.shakeOffset=[0,0],this.tilt=0,null;if(!this.active){if(this.fadeOut){let n=this.fadeOut,r=(e-n.startedAt)/n.dur;if(r>=1)return this.fadeOut=null,this.current=null,this.posOffset=[0,0],this.zoomBoost=1,this.cssSquash=[1,1],this.shakeOffset=[0,0],this.tilt=0,null;let i=G(0,1,t(r,0,1)),a=n.from,o=Y();o.rotYPR=[q(a.rotYPR[0],0,i),q(a.rotYPR[1],0,i),q(a.rotYPR[2],0,i)],o.gazeYP=[q(a.gazeYP[0],0,i),q(a.gazeYP[1],0,i)],o.squash=q(a.squash,0,i),o.velvetImpulse=q(a.velvetImpulse,0,i),o.posOffset=[q(a.posOffset[0],0,i),q(a.posOffset[1],0,i)],o.zoomBoost=q(a.zoomBoost,1,i);let s=t(q(a.cssSquash[1],1,i),.72,1.18);return o.cssSquash=Math.abs(s-1)<1e-6?[1,1]:[1/Math.sqrt(s),s],o.tilt=q(a.tilt,0,i),o.blink=!1,o.whipCue=null,this.posOffset=[o.posOffset[0],o.posOffset[1]],this.zoomBoost=o.zoomBoost,this.cssSquash=[o.cssSquash[0],o.cssSquash[1]],this.shakeOffset=[0,0],this.tilt=o.tilt,this.current=o,o}let r=1-Math.exp(-n/.055);return this.posOffset[0]+=(0-this.posOffset[0])*r,this.posOffset[1]+=(0-this.posOffset[1])*r,this.zoomBoost+=(1-this.zoomBoost)*r,this.cssSquash[0]+=(1-this.cssSquash[0])*r,this.cssSquash[1]+=(1-this.cssSquash[1])*r,this.shakeOffset=[0,0],this.tilt+=(0-this.tilt)*r,Math.abs(this.posOffset[0])<.02&&(this.posOffset[0]=0),Math.abs(this.posOffset[1])<.02&&(this.posOffset[1]=0),Math.abs(this.zoomBoost-1)<1e-4&&(this.zoomBoost=1),Math.abs(this.cssSquash[0]-1)<1e-4&&(this.cssSquash[0]=1),Math.abs(this.cssSquash[1]-1)<1e-4&&(this.cssSquash[1]=1),Math.abs(this.tilt)<.01&&(this.tilt=0),this.current=null,null}let i=Ye[this.active],a=Math.max(0,e-this.startedAt);if(a>=i.duration)return this.lastCompleted=this.active,this.completedCount++,this.active=null,this.autonomous=!1,this.clipParams=null,this.current=null,this.blendFrom=null,this.shakeOffset=[0,0],null;let o=i.sample(a,this.clipParams);if(!this.whipFired&&i.whipCue&&a>=i.whipCue.at){this.whipFired=!0;let t={...i.whipCue,action:this.active,t:e};this.lastWhipCue=t,this.whipCueCount++,o.whipCue=t,typeof this.onWhipCue==`function`&&this.onWhipCue(t)}let s,c,l;i.mega?(s=t(o.posOffset[0],-122,122),c=t(o.posOffset[1],-145,118),l=t(o.zoomBoost,.7,1.46)):(s=t(o.posOffset[0],-72,72),c=t(o.posOffset[1],-72,72),l=t(o.zoomBoost,.94,1.18));let u=o.cssSquash?o.cssSquash[1]:1,d=t(u,.72,1.18);if(this.blendFrom){if(a<.1){let e=G(0,.1,a);s=q(this.blendFrom.posOffset[0],s,e),c=q(this.blendFrom.posOffset[1],c,e),l=q(this.blendFrom.zoomBoost,l,e),d=t(q(this.blendFrom.cssSquash[1],d,e),.72,1.18)}else this.blendFrom=null}return this.posOffset=[s,c],this.zoomBoost=l,this.cssSquash=Math.abs(d-1)<1e-6?[1,1]:[1/Math.sqrt(d),d],this.shakeOffset=o.shakeOffset?[t(o.shakeOffset[0],-5,5),t(o.shakeOffset[1],-5,5)]:[0,0],this.tilt=t(o.tilt||0,-6,6),this.current=o,o}},Ze=class{constructor(){this.reset()}reset(){this.tapCount=0,this.tapFirstMs=-1e6,this.tapLastMs=-1e6,this.petTime=0,this.petAccumPx=0,this.lastPetPulseAt=-10,this.petHeartFired=!1,this.lastPetSampleAt=-10,this.tickleDir=0,this.tickleSpan=0,this.tickleReversals=0,this.tickleStartAt=-10,this.lastTickleAt=-10,this.lastOrbX=null,this.lastOrbY=null,this.centerDwell=0,this.lastPeekZoomAt=-100,this.eyePokeTimes=[],this.eyePokeLevel=0}onOrbTap(e){return this.tapCount===2&&e-this.tapFirstMs<=650?(this.tapCount=0,this.tapFirstMs=-1e6,this.tapLastMs=-1e6,`backflip`):this.tapCount===1&&e-this.tapLastMs<=280?(this.tapCount=2,this.tapLastMs=e,`wink`):(this.tapCount=1,this.tapFirstMs=e,this.tapLastMs=e,`happy`)}onEyePoke(e){this.eyePokeTimes.push(e),this.eyePokeTimes=this.eyePokeTimes.filter(t=>e-t<=6);let t=this.eyePokeTimes.length;return this.eyePokeLevel=t,t===1?`surprised`:t<=3?`shy_hide`:t===4?`angry`:t===5?`flat`:`shake_no`}clearEyePokes(){this.eyePokeTimes=[],this.eyePokeLevel=0}shouldDizzyOnBrake(e){return e>4.2}onHoverOrb(e,t,n,r,i){let a={pet:!1,heartUpgrade:!1,tickle:!1,peekZoom:!1};if(!t)return this.leaveOrb(),a;if(t[1]>.38&&t[2]>.2&&n>=.03&&n<=.55?(e-this.lastPetSampleAt<=.65?this.petTime+=i:(this.petTime=i,this.petHeartFired=!1),this.lastPetSampleAt=e,this.petAccumPx+=r,this.petTime>=1.8&&!this.petHeartFired?(this.petHeartFired=!0,a.heartUpgrade=!0,a.pet=!0,this.lastPetPulseAt=e,this.petAccumPx=0):this.petAccumPx>55&&e-this.lastPetPulseAt>.85&&(a.pet=!0,this.lastPetPulseAt=e,this.petAccumPx=0)):(n>.65||t[1]<=.28)&&(this.petAccumPx=Math.max(0,this.petAccumPx-4),e-this.lastPetSampleAt>.65&&(this.petTime=0,this.petHeartFired=!1)),this.lastOrbX!==null){let n=t[0]-this.lastOrbX,r=t[1]-this.lastOrbY,o=Math.abs(n);if(o>.008&&o>Math.abs(r)*1.1&&i>0&&o/i>.35){let t=n>0?1:-1;this.tickleDir===0?(this.tickleDir=t,this.tickleSpan=o,this.tickleReversals=0,this.tickleStartAt=e):t===this.tickleDir?this.tickleSpan+=o:this.tickleSpan>=.09&&(e-this.tickleStartAt>1.2?(this.tickleReversals=1,this.tickleStartAt=e):this.tickleReversals++,this.tickleDir=t,this.tickleSpan=o,this.tickleReversals>=3&&e-this.lastTickleAt>=2.2&&(a.tickle=!0,this.lastTickleAt=e,this.tickleReversals=0,this.tickleSpan=0,this.tickleDir=0))}else e-this.tickleStartAt>1.25&&(this.tickleDir=0,this.tickleSpan=0,this.tickleReversals=0)}return this.lastOrbX=t[0],this.lastOrbY=t[1],Math.hypot(t[0],t[1])<.45&&n<.08?(this.centerDwell+=i,this.centerDwell>=2.5&&e-this.lastPeekZoomAt>=12&&(a.peekZoom=!0,this.lastPeekZoomAt=e,this.centerDwell=0)):this.centerDwell=0,a}leaveOrb(){this.lastOrbX=null,this.lastOrbY=null,this.centerDwell=0,this.tickleDir=0,this.tickleSpan=0,this.tickleReversals=0,this.petAccumPx=0,this.petTime=0,this.petHeartFired=!1}};let Qe=1200,$e=new Set([`sonic_dash`,`comet_orbit`,`meteor_slam`,`screen_boop`,`tornado_drill`,`slingshot_loop`]),et=235.5,X=Math.PI;function Z(e,n,r){let i=t((r-e)/(n-e),0,1);return i*i*(3-2*i)}function tt(e){return 1-(1-t(e,0,1))**3.2}function nt(e){return 3.2*(1-t(e,0,1))**2.2}function rt(e,n){let r=t(e,0,1);if(n===1){if(r<=.8){let e=r/.8;return Math.sin(e*X*.5)**1.55}let e=(r-.8)/.2;return Math.sqrt(Math.max(0,1-e*e))}if(r<=0||r>=1)return 0;let i=r**.95*(1-r)**.58;return Math.min(1,i/.362705)}function it(e){let t=s(e)>1e-5?c(e):[0,1,0];if(Math.abs(t[2])<.22){let e=t[1]>=0?1:-1;t=c([t[0]+.24*e,t[1],t[2]+.22])}let n=Math.abs(t[2])<.92?[0,0,1]:[1,0,0],l=c(r(n,i(t,a(n,t))));return{A:c(o(t,l)),B:l,N:t}}function Q(e=-14,t=6,r=0){let a=e*X/180,s=t*X/180,l=r*X/180,u=Math.cos(l),d=Math.sin(l),f=Math.cos(s),p=Math.sin(s),m=c([d*f,p,u*f]),h=c([u,0,-d]),g=c(o(m,h)),_=Math.cos(a),v=Math.sin(a),y=c(n(i(h,_),i(g,v)));return{A:y,B:m,N:c(o(m,y))}}let at=new Float32Array(72);for(let e=0;e<72;e++){let t=e/71,n=.5-.5*Math.cos(t*X);at[e]=.72*t+.28*n}let ot=new Set([`idle`,`listening`,`thinking`,`speaking`,`wake`]);function st(){return{active:!1,space:`orb`,age:0,dur:.4,x:0,y:0,z:0,vx:0,vy:0,vz:0,ax:0,ay:0,drag:2.2,angle:0,angVel:0,radiusCss:4,tailRatio:2.2,shapeKind:0,aux:1,rStartCss:36,rEndCss:165,thickCss:12,aspect:.48,tearStart:.36,noFade:!1,slideAfter:-1,slideAy:0,slideDrag:2.2,orbit:null,aiTag:``,aiLoop:!1,skinFx:!1,color:[1,1,1],expandRate:10}}var ct=class{constructor(e=Math.random){this.rng=e,this.baseColor=[1,1,1],this.enabled=!0,this.reduced=!1,this.externalMode=`idle`,this.ribbons=[],this.particles=Array.from({length:48},st),this.orbTrailHistory=Array.from({length:128},()=>({t:-1,x:0,y:0,sx:1,sy:1})),this.orbTrailHead=0,this.orbTrailCount=0,this.orbPose=[0,0,1,1],this.vertData=new Float32Array(Qe*8),this.vertCount=0,this.ribbonMeta=new Float32Array(32),this.ribbonHole0=new Float32Array(32),this.ribbonHole1=new Float32Array(32),this.ribbonColor=new Float32Array(24),this.ribbonColor.fill(1),this.instPos=new Float32Array(192),this.instGeo=new Float32Array(192),this.instColor=new Float32Array(144),this.instColor.fill(1),this.particleCount=0,this._sx=new Float32Array(72),this._sy=new Float32Array(72),this._sz=new Float32Array(72),this._shw=new Float32Array(72),this._shwSmooth=new Float32Array(72),this._ss=new Float32Array(72),this._tx=new Float32Array(72),this._ty=new Float32Array(72),this._nx=new Float32Array(72),this._ny=new Float32Array(72),this._rcurv=new Float32Array(72),this.hasBackRibbons=!1,this.hasFrontRibbons=!1,this.hasBackParticles=!1,this.hasFrontParticles=!1,this.bounds=[0,0,0,0],this.reset()}reset(){this.ribbons=[];for(let e of this.particles)e.active=!1;this.t=0,this.nextIdleAt=5.8+this.rng()*2.4,this.idleVisibleTime=0,this.idleTotalTime=0,this.lastActionName=null,this.actionStageFlags=0,this.externalMode=`idle`,this.externalModeAt=0,this.externalStageFlags=0,this.skinTransform=null,this.ribbonColor.fill(1),this.instColor.fill(1),this.lastSpeakWaveAt=-10,this.prevVoiceLevel=0,this.lastDragSpeed=0,this.flingCooldown=0,this.tickleSide=1,this.brakeTriggered=!1,this.seq=0,this.vertCount=0,this.particleCount=0,this.hasBackRibbons=!1,this.hasFrontRibbons=!1,this.hasBackParticles=!1,this.hasFrontParticles=!1,this.lastPinchEvents=0,this.lastHoleEvents=0,this.orbTrailHead=0,this.orbTrailCount=0,this.orbPose=[0,0,1,1]}setBaseColor(e){if(!(!Array.isArray(e)||e.length<3))for(let n=0;n<3;n++)this.baseColor[n]=t(Number(e[n])||0,0,1)}setEnabled(e){let t=!!e;return this.enabled=t,t||this.clearTransient(),this.enabled}setReduced(e){this.reduced=!!e,this.reduced&&this.clearTransient()}_clearAiContent(){for(let e=this.ribbons.length-1;e>=0;e--)this.ribbons[e].tag&&this.ribbons[e].tag.startsWith(`ai_`)&&this.ribbons.splice(e,1);for(let e=0;e<48;e++){let t=this.particles[e];t.active&&t.aiTag&&(t.active=!1)}this.hasActiveContent||(this.vertCount=0,this.particleCount=0,this.hasBackRibbons=!1,this.hasFrontRibbons=!1,this.hasBackParticles=!1,this.hasFrontParticles=!1)}setExternalMode(e){if(!ot.has(e))return this.externalMode;let t=this.externalMode;return this.externalMode=e,(e!==t||e===`wake`)&&(this._clearAiContent(),this.externalModeAt=this.t,this.externalStageFlags=0,this.lastSpeakWaveAt=-10,this.prevVoiceLevel=0),this.externalMode}clearTransient(){this.ribbons=[];for(let e of this.particles)e.active=!1;this.vertCount=0,this.particleCount=0,this.hasBackRibbons=!1,this.hasFrontRibbons=!1,this.hasBackParticles=!1,this.hasFrontParticles=!1,this.lastActionName=null,this.actionStageFlags=0,this.skinTransform=null,this.orbTrailHead=0,this.orbTrailCount=0}_pushTrailSample(e,t){let n=this.orbTrailHistory[this.orbTrailHead];n.t=e,n.x=t[0],n.y=t[1],n.sx=t[2],n.sy=t[3],this.orbTrailHead=(this.orbTrailHead+1)%128,this.orbTrailCount<128&&this.orbTrailCount++}_sampleTrailAt(e,n){let r=this.orbTrailCount;if(r===0){n[0]=this.orbPose[0],n[1]=this.orbPose[1],n[2]=this.orbPose[2],n[3]=this.orbPose[3];return}let i=(this.orbTrailHead-r+128)%128,a=(this.orbTrailHead-1+128)%128,o=this.orbTrailHistory[i],s=this.orbTrailHistory[a];if(e<=o.t||r===1){n[0]=o.x,n[1]=o.y,n[2]=o.sx,n[3]=o.sy;return}if(e>=s.t){n[0]=s.x,n[1]=s.y,n[2]=s.sx,n[3]=s.sy;return}let c=0,l=r-1;for(;c+1<l;){let t=c+l>>1;this.orbTrailHistory[(i+t)%128].t<=e?c=t:l=t}let u=this.orbTrailHistory[(i+c)%128],d=this.orbTrailHistory[(i+l)%128],f=Math.max(1e-6,d.t-u.t),p=t((e-u.t)/f,0,1);n[0]=u.x+(d.x-u.x)*p,n[1]=u.y+(d.y-u.y)*p,n[2]=u.sx+(d.sx-u.sx)*p,n[3]=u.sy+(d.sy-u.sy)*p}get activeRibbonCount(){return this.ribbons.length}get activeParticleCount(){let e=0;for(let t=0;t<48;t++)this.particles[t].active&&e++;return e}get hasActiveContent(){return this.ribbons.length>0||this.activeParticleCount>0}_addRibbon(e){if(!this.enabled||this.reduced)return null;let n=!!e.mega||$e.has(this.lastActionName),r=!!e.ai,i=n?8:r?6:3;for(;this.ribbons.length>=i;){let e=0,n=1/0;for(let r=0;r<this.ribbons.length;r++){let i=this.ribbons[r],a=1-t(i.age/Math.max(.05,i.dur),0,1),o=(i.priority||1)*2+a;o<n&&(n=o,e=r)}this.ribbons.splice(e,1)}let a={id:++this.seq,kind:e.kind||`orbit`,space:e.space||`orb`,mega:n,spawnT:this.t,detachAt:e.detachAt??-1,trailWindow:e.trailWindow??.48,zVal:e.zVal??-.34,perpOff:e.perpOff??0,tag:e.tag||``,priority:e.priority??1,age:0,dur:e.dur||.72,headMode:e.headMode??0,widthCss:e.widthCss??10,dir:e.dir??1,basis:e.basis||Q(-14,6,0),thetaStart:e.thetaStart??-1.65,thetaSweep:e.thetaSweep??4,baseSpan:e.baseSpan??1.25,rBase:e.rBase??1.16,rSpiralGrow:e.rSpiralGrow??0,rSpiralTail:e.rSpiralTail??0,waveAmp:e.waveAmp??.032,waveFreq:e.waveFreq??7.8,waveSpeed:e.waveSpeed??24,binormAmp:e.binormAmp??.045,binormFreq:e.binormFreq??5.4,binormSpeed:e.binormSpeed??17,precession:e.precession??.25,useLinearPhase:!!e.useLinearPhase,tangentPeel:!!e.tangentPeel,recoilAt:e.recoilAt??-1,recoilBackRad:e.recoilBackRad??.61,pinchAt:e.pinchAt??-1,pinchS:e.pinchS??.28,pinched:!1,pinchDropCount:e.pinchDropCount??3,pinchDropScale:e.pinchDropScale??1,sStartOffset:0,holes:e.holes||[],continuous:!!e.continuous,releasing:!1,releaseAge:0,liveOmega:e.liveOmega||0,params:e.kind===`world_trail`?{...e.params||{},wakeScale:1}:e.params||null,color:Array.isArray(e.color)&&e.color.length>=3?[Number(e.color[0]),Number(e.color[1]),Number(e.color[2])]:[1,1,1],eyeSweepEnterAt:-1,eyeSweepExitAt:-1,maxRadiusVis:e.rBase??1.16};return this.ribbons.push(a),a}_spawnParticle(e){if(!this.enabled||this.reduced)return null;let t=null,n=null;for(let e=0;e<48;e++){let r=this.particles[e];if(!r.active){t=r;break}(!n||r.age/r.dur>n.age/n.dur)&&(n=r)}return t||=n,t.active=!0,t.space=e.space||`orb`,t.age=0,t.dur=e.dur??.36,t.x=e.x??0,t.y=e.y??0,t.z=e.z??.3,t.vx=e.vx??0,t.vy=e.vy??0,t.vz=e.vz??0,t.ax=e.ax??0,t.ay=e.ay??0,t.drag=e.drag??2.4,t.angle=e.angle===void 0?Math.atan2(t.vy,t.vx||1e-4):e.angle,t.angVel=e.angVel??0,t.radiusCss=e.radiusCss??4.5,t.tailRatio=e.tailRatio??2.3,t.shapeKind=e.shapeKind??0,t.aux=e.aux??1,t.rStartCss=e.rStartCss??36,t.rEndCss=e.rEndCss??165,t.thickCss=e.thickCss??12,t.aspect=e.aspect??.48,t.tearStart=e.tearStart??.36,t.noFade=!!e.noFade,t.slideAfter=e.slideAfter??-1,t.slideAy=e.slideAy??0,t.slideDrag=e.slideDrag??t.drag,t.orbit=e.orbit||null,t.aiTag=e.aiTag||``,t.aiLoop=!!e.aiLoop,t.skinFx=!!e.skinFx,Array.isArray(e.color)&&e.color.length>=3?(t.color[0]=Number(e.color[0]),t.color[1]=Number(e.color[1]),t.color[2]=Number(e.color[2])):(t.color[0]=1,t.color[1]=1,t.color[2]=1),t.expandRate=e.expandRate??10,t}_spawnSakugaBurst(t,n,r,i=10,a={}){let o=a.rInner??.55,s=a.dur??.048,c=a.radCss??5.6,l=a.tailRatio??5.2,u=a.speed??1.8,d=a.phase0??.22;for(let a=0;a<i;a++){let f=d+a/i*e+(a%2==0?.05:-.05),p=Math.cos(f),m=Math.sin(f),h=o*(a%2==0?1:.88);this._spawnParticle({space:`world`,x:t+p*h,y:n+m*h,z:r,vx:p*u,vy:m*u,drag:4.5,dur:s*(a%2==0?1:.85),angle:f,radiusCss:c*(a%2==0?1.05:.8),tailRatio:l*(a%2==0?1.1:.85),shapeKind:2,aux:0,noFade:!0})}}_spawnSonicRing(e){return this._spawnParticle({space:`world`,x:e.x??this.orbPose[0],y:e.y??this.orbPose[1],z:e.z??-.35,vx:e.vx??0,vy:e.vy??0,drag:e.drag??3.5,dur:e.dur??.58,angle:e.angle??0,angVel:e.angVel??0,shapeKind:3,rStartCss:e.rStartCss??38,rEndCss:e.rEndCss??175,thickCss:e.thickCss??13,aspect:e.aspect??.45,tearStart:e.tearStart??.34})}_evalSpinePoint(n,r,i){let a=n.age,o=Math.max(.05,n.dur),s=t(a/o,0,1);if(n.kind===`world_trail`){let e=n.params||{},o=n.detachAt>0?Math.min(this.t,n.spawnT+n.detachAt):this.t,c=n.detachAt>0&&n.age>n.detachAt?Z(n.detachAt,n.dur,n.age):Z(.78,1,s),l=Math.max(.02,n.trailWindow*(1-.94*c)),u=Math.max(n.spawnT-(e.preRoll||.015),o-l),d=n.sStartOffset+(1-n.sStartOffset)*r,f=u+(o-u)*d,p=[0,0,1,1],m=[0,0,1,1],h=[0,0,1,1];this._sampleTrailAt(f,p),this._sampleTrailAt(Math.max(u,f-.014),m),this._sampleTrailAt(Math.min(o,f+.014),h);let g=h[0]-m[0],_=h[1]-m[1],v=Math.hypot(g,_);if(v<1e-4){let t=e.fallbackDir||[1,0];g=t[0],_=t[1]}else g/=v,_/=v;let y=[0,0,1,1],b=[0,0,1,1];this._sampleTrailAt(o,y),this._sampleTrailAt(u,b);let x=Math.hypot(y[0]-b[0],y[1]-b[1]),S=p[0],C=p[1];if(x<.06){let t=e.fallbackDir||[1,0],n=(1-d)*Math.max(.08,e.minLen||.18);S=y[0]-t[0]*n,C=y[1]-t[1]*n}if(e.rearShift){let t=Math.hypot(g*y[2],_*y[3]),n=e.convergeOnDetach?1-.94*c:1,r=e.rearShift*t*(1-d)*n;S-=g*r,C-=_*r}let w=-_,T=g,E=Math.hypot(w*y[2],T*y[3]),D=Z(.06,.92,d)*(e.convergeOnDetach?1-.92*c:1),O=e.wingSide||0,k=t(e.rimFactor??.86,.72,.92),A=e.wingFlare??.14,j=n.widthCss*.5/et,M=O===0?(n.perpOff||0)*D:O*((k+A)*E+j*.5)*D,N=e.arcBow?e.arcBow*Math.sin(d*X):0,ee=n.waveAmp*Math.sin(d*n.waveFreq-a*n.waveSpeed)*Math.sin(d*X),P=M+N+ee;i[0]=t(S+w*P,-2.18,2.18),i[1]=t(C+T*P,-2.18,2.18),i[2]=n.zVal;return}if(n.kind===`world_cord`){let e=n.params,s=e.snapAt??.56,c=e.ax,l=e.ay,u,d,f=t(a/Math.max(.05,s),0,1);if(a<s){let t=this.orbPose[0],r=this.orbPose[1],i=Math.max(.1,this.orbPose[2]),a=Math.max(.1,this.orbPose[3]);if(e.rimLockSide){let n=(c-t)/i,o=(l-r)/a,s=Math.hypot(n,o),f=e.rimRadius??.96;if(s>f+.04){let c=n/s,l=o/s,p=f/s,m=Math.sqrt(Math.max(0,1-p*p)),h=f*(c*p-e.rimLockSide*l*m),g=f*(l*p+e.rimLockSide*c*m);u=t+h*i,d=r+g*a}else u=t+(e.shoulderX||0)*i,d=r+(e.shoulderY||0)*a}else u=t+(e.shoulderX||0)*i,d=r+(e.shoulderY||0)*a;n._lastBx=u,n._lastBy=d}else{let e=tt(t((a-s)/Math.max(.05,o-s),0,1)),r=n._lastBx??this.orbPose[0],i=n._lastBy??this.orbPose[1];u=r+(c-r)*e,d=i+(l-i)*e}let p=u-c,m=d-l,h=Math.hypot(p,m)||1e-4,g=-m/h,_=p/h,v=0;if(a<s){let t=.028*Z(.65,1,f)*Math.sin(a*102+(e.phase||0));v=((e.bow||0)*(1-.88*f)+t)*Math.sin(r*X)}else{let e=t((a-s)/Math.max(.05,o-s),0,1);v=.16*Math.sin(r*X*2.2-e*16)*Math.sin(r*X)*(1-e)}i[0]=c+p*r+g*v,i[1]=l+m*r+_*v,i[2]=e.zVal??-.32;return}if(n.kind===`vortex_cone`){let o=n.params,c=this.orbPose[0],l=this.orbPose[1],u=this.orbPose[2],d=this.orbPose[3],f=tt(t(a/.34,0,1)),p=1-Z(.86,1,s),m=r*f,h=(o.rBot+(o.rTop-o.rBot)*m**.78)*u*(.84+.16*p),g=l+(o.yBot+(o.yTop-o.yBot)*m)*d,_=o.phaseOffset+a*o.spinSpeed+m*o.turns*e,v=o.tiltRatio??.24;i[0]=c+Math.cos(_)*h,i[1]=g+Math.sin(_)*h*v,i[2]=-Math.sin(_)*h;return}if(n.kind===`crown_splash`){let e=n.params,a=tt(t(s/.28,0,1)),o=Z(.46,1,s)*.62,c=o+(1-o)*r,l=1-c,u=e.cx+e.p0x,d=e.cy+e.p0y,f=e.cx+e.p0x+(e.p1x-e.p0x)*(.35+.65*a),p=e.cy+e.p0y+(e.p1y-e.p0y)*(.35+.65*a),m=e.cx+e.p0x+(e.p2x-e.p0x)*(.28+.72*a),h=e.cy+e.p0y+(e.p2y-e.p0y)*(.28+.72*a)-.14*s;i[0]=l*l*u+2*l*c*f+c*c*m,i[1]=l*l*d+2*l*c*p+c*c*h,i[2]=e.zVal??.45;return}if(n.kind===`heart_arc`){let e=tt(t(s/.3,0,1)),n=Z(.7,1,s),o=n+(1-n)*r*e,c=1-o,l=c*c*c*.76+3*c*c*o*1.44+3*c*o*o*1.46+o*o*o*.86,u=c*c*c*.66+3*c*c*o*.84+3*c*o*o*1.5+o*o*o*1.28+.025*Math.sin(a*5+o*3)*o;i[0]=l,i[1]=u,i[2]=.42+.1*Math.sin(o*X);return}if(n.kind===`dizzy_spiral`){let n=18*X/180,o=Math.cos(n),c=Math.sin(n),l=tt(t(s/.22,0,1)),u=a*7.6+1.75*l*r*e,d=.15+.5*r,f=Math.cos(u)*d,p=Math.sin(u)*d*.36,m=Math.sin(u)*d*.34,h=f*o-p*c+.02,g=f*c+p*o+1.26+.022*Math.sin(a*6);i[0]=h,i[1]=g,i[2]=.4+m;return}if(n.kind===`sneeze_jet`){let e=n.params,a=tt(s),o=Z(.46,1,s)*.72+n.sStartOffset,c=t(o+(1-o)*r,0,1),l=e.rStart+(e.rEnd-e.rStart)*(.2+.8*a)*(.22+.78*c),u=e.baseAngle+e.curve*c*c,d=Math.cos(u),f=Math.sin(u);i[0]=e.ox+d*l,i[1]=e.oy+f*l,i[2]=e.oz+.25*(1-.45*c);return}if(n.kind===`figure8`){let e=Math.max(0,a-(1-r)*.38),t=Z(0,.16,e)*(1-Z(1.52,1.72,a)),n=Math.sin(e*3.1),o=Math.sin(e*6.2)*.62;i[0]=1.28*n*(.65+.35*t),i[1]=.22+.92*o*(.65+.35*t),i[2]=.55+.35*Math.cos(e*3.1);return}if(n.kind===`sigh_droop`){let e=s*.72,t=.42*(1-.5*Z(.62,1,s)),n=-.35-(e+(r-.5)*t)*1.45,a=1.18+.04*Math.sin(r*X);i[0]=Math.cos(n)*a,i[1]=Math.sin(n)*a-.08*s,i[2]=.35*Math.sin(r*X);return}if(n.kind===`startle_bolt`){let e=n.params,a=tt(t(s/.48,0,1)),o=Z(.56,1,s),c=o+(1-o)*r,l=e.r0+(e.r1-e.r0)*a*c,u=e.zigAmp*Math.sin(c*X),d=e.angle,f=Math.cos(d),p=Math.sin(d);i[0]=f*l-p*u,i[1]=p*l+f*u,i[2]=.55;return}if(n.kind===`double_take_arc`){let e=(n.params||{}).side<0?-1:1,t=tt(s),a=Z(.45,1,s)*.78,o=a+(1-a)*r,c=e<0?1.88:X-1.88,l=e<0?2.66:X-2.66,u=c+(l-c)*(.28+.72*t),d=c+(l-c)*(.65*a),f=d+(u-d)*o,p=1.17+.08*t+.03*Math.sin(o*X);i[0]=Math.cos(f)*p,i[1]=Math.sin(f)*p,i[2]=.42;return}if(n.kind===`ai_listen_arc`){let e=n.params||{},o=e.side<0?-1:1,s=e.tier||0,c=t(e.level||0,0,1),l=s===0?1.44-.16*c:1.59-.14*c,u=.024*Math.sin(a*2.5+(o<0?.4:0)),d=s===0?.43+.15*c+u:.34+.11*c+u*.7,f=(o<0?X:0)+(r-.5)*2*d*o;i[0]=Math.cos(f)*l,i[1]=Math.sin(f)*l,i[2]=.28;return}if(n.kind===`ai_speak_wave`){let e=n.params||{},a=e.side<0?-1:1,o=t(e.strength??.72,.35,1),c=tt(s),l=1.18+(.3+.18*o)*c,u=(.34+.18*o)*(.76+.34*c),d=(a<0?X:0)+(r-.5)*2*u*a;i[0]=Math.cos(d)*l,i[1]=Math.sin(d)*l,i[2]=.32;return}let c,l,u=0;if(n.continuous)c=n.thetaStart+n.liveAngle,l=t(Math.abs(n.liveOmega)/2.6,0,1.4);else if(n.useLinearPhase)c=n.thetaStart+n.thetaSweep*s,l=t(Math.abs(n.thetaSweep/o)/6,0,1.2);else{let e=tt(s),r=nt(s)/o;if(n.recoilAt>0&&a>n.recoilAt){let r=t((a-n.recoilAt)/Math.max(.12,o-n.recoilAt),0,1),i=Math.sin(Math.min(1,r*1.25)*X)*(1-r)**.55;u=i,c=n.thetaStart+n.thetaSweep*e-n.dir*n.recoilBackRad*i}else c=n.thetaStart+n.thetaSweep*e;l=t(Math.abs(n.thetaSweep)*r/9.5,0,1.5)}let d=n.continuous?n.releasing?1-Z(0,.24,n.releaseAge):1:1-.65*Z(.72,1,s),f=n.baseSpan*t(1+.58*l-.22*u,.55,1.9)*d,p=n.sStartOffset+(1-n.sStartOffset)*r,m=c-n.dir*f*(1-p),h=n.continuous?0:tt(t(s/.52,0,1)),g=n.recoilAt>0&&a>n.recoilAt?1-.45*u:1,_=n.rBase+n.rSpiralGrow*h*g*(.28+.72*p**1.25)+n.rSpiralTail*(1-p)*h,v=Z(.05,.65,p),y=_+n.waveAmp*Math.sin(p*n.waveFreq-a*n.waveSpeed)*v,b=n.binormAmp*Math.sin(p*n.binormFreq-a*n.binormSpeed)*p,x=n.precession*a,S=Math.cos(x),C=Math.sin(x),w=n.basis.A,T=n.basis.B,E=n.basis.N,D=w[0]*S+E[0]*C,O=w[1]*S+E[1]*C,k=w[2]*S+E[2]*C,A=E[0]*S-w[0]*C,j=E[1]*S-w[1]*C,M=E[2]*S-w[2]*C,N=1.02;if(n.tangentPeel&&n.dir*m>N){let e=n.dir*N,t=n.dir*m-N,r=Math.sin(e),a=Math.cos(e),o=(D*r+T[0]*a)*y,s=(O*r+T[1]*a)*y,c=(k*r+T[2]*a)*y,l=(D*a-T[0]*r)*n.dir,u=(O*a-T[1]*r)*n.dir,d=(k*a-T[2]*r)*n.dir,f=o/Math.max(.5,y),p=s/Math.max(.5,y),h=y*Math.tanh(t*.52)/.52,g=.08*t*t*t;i[0]=o+l*h+f*g+A*b,i[1]=s+u*h+p*g+j*b,i[2]=Math.max(.08,c+d*h*.55)+M*b}else{let e=Math.sin(m),t=Math.cos(m);i[0]=(D*e+T[0]*t)*y+A*b,i[1]=(O*e+T[1]*t)*y+j*b,i[2]=(k*e+T[2]*t)*y+M*b}}_emitPinchDroplets(e){let n=e.pinchDropCount||3,i=[0,0,0],a=[0,0,0],o=t(e.pinchS,.14,.42);this._evalSpinePoint(e,o,i),this._evalSpinePoint(e,Math.min(1,o+.06),a);let s=c(r(a,i)),l=c([i[0],i[1],i[2]*.4]),u=[6.2,4.4,2.9],d=[0,.085,.165],f=[.95,1.35,1.75];for(let r=0;r<n;r++){let n=t(o-d[r%d.length],.04,.85),i=[0,0,0];this._evalSpinePoint(e,n,i);let a=(e.pinchDropScale||1)*u[r%u.length],c=f[r%f.length],p=(r-1)*.24,m=s[0]*c*.72+l[0]*(.48+.18*r)-s[1]*p,h=s[1]*c*.72+l[1]*(.48+.18*r)+s[0]*p,g=s[2]*c*.45;this._spawnParticle({space:e.space||`orb`,x:i[0],y:i[1],z:i[2],vx:m,vy:h,vz:g,drag:2.6+.4*r,dur:.34+.09*r,radiusCss:a,tailRatio:2.5-.25*r,shapeKind:0,color:e.color,skinFx:!!(e.tag&&e.tag.startsWith(`skin_fx_`))})}this.lastPinchEvents++}_emitHoleTearDroplets(e,n){let i=[0,0,0],a=[0,0,0];this._evalSpinePoint(e,t(n,.15,.82),i),this._evalSpinePoint(e,t(n+.05,.2,.9),a);let o=c(r(a,i)),s=c([i[0],i[1],.1]);for(let t=0;t<2;t++){let n=t===0?1:-1;this._spawnParticle({space:e.space||`orb`,x:i[0]+s[0]*.04*n,y:i[1]+s[1]*.04*n,z:i[2],vx:o[0]*(.85+.35*t)+s[0]*(.62*n),vy:o[1]*(.85+.35*t)+s[1]*(.62*n),vz:o[2]*.3,drag:2.5,dur:.32+.1*t,radiusCss:t===0?5.2:3.4,tailRatio:2.3,shapeKind:0,color:e.color,skinFx:!!(e.tag&&e.tag.startsWith(`skin_fx_`))})}this.lastHoleEvents++}triggerIdleWhisper(){let e=this.rng()<.5?1:-1,t=(this.rng()*44-22)*(e>0?1:-1),n=this.rng()*28-14;return this._addRibbon({kind:`orbit`,tag:`idle_whisper`,priority:.2,dur:.92,headMode:0,widthCss:2.2+this.rng()*1.2,dir:e,basis:Q(t,n,e>0?-10:10),thetaStart:e>0?-2.25:2.25,thetaSweep:e*3.1,baseSpan:.95,rBase:1.165,waveAmp:.018,binormAmp:.028,precession:.14,useLinearPhase:!1})}triggerCentrifugalFling(e,n=1){if(!this.enabled||this.reduced)return null;let r=it(s(e)>1e-4?c(e):[0,1,0]);this.ribbons=this.ribbons.filter(e=>e.tag!==`drag_hug`);let i=t(n,.75,1.35),a=this._addRibbon({kind:`orbit`,tag:`centrifugal_fling`,priority:3,dur:.72,headMode:1,widthCss:t(20.5+4.5*i,19,26),dir:1,basis:r,thetaStart:-1.65,thetaSweep:3.45,baseSpan:1.32,rBase:1.16,rSpiralGrow:.3*i,waveAmp:.028,binormAmp:.042,precession:.22,tangentPeel:!0,pinchAt:.34,pinchS:.28,pinchDropCount:3,pinchDropScale:1.25,holes:[{at:.14,dur:.24,s0:.52,u0:.02,maxRs:.1,maxRu:.56,torn:!1}]});return this.ribbons.length<2&&this._addRibbon({kind:`orbit`,tag:`fling_accent`,priority:1.2,dur:.54,headMode:0,widthCss:4.8,dir:-1,basis:Q(24,-14,0),thetaStart:1.45,thetaSweep:-3.2,baseSpan:.92,rBase:1.18,rSpiralGrow:.16,waveAmp:.026,binormAmp:.036}),a}triggerBrakeRecoil(e=1){if(!this.enabled||this.reduced)return null;this.ribbons=this.ribbons.filter(e=>e.tag!==`drag_hug`);let t=Math.sign(e)||1;return this._addRibbon({kind:`orbit`,tag:`brake_recoil`,priority:3.2,dur:.68,headMode:1,widthCss:16.5,dir:t,basis:Q(-12*t,5,0),thetaStart:-1.35*t,thetaSweep:3.35*t,baseSpan:1.22,rBase:1.17,rSpiralGrow:.28,waveAmp:.038,binormAmp:.048,recoilAt:.24,recoilBackRad:.64,pinchAt:.28,pinchS:.26,pinchDropCount:2,pinchDropScale:1,holes:[{at:.14,dur:.28,s0:.58,u0:-.05,maxRs:.095,maxRu:.65,torn:!1}]})}triggerPokeSnap(e=[0,0,1],n=1,r=null){if(!this.enabled||this.reduced)return null;let i=r?Math.sign(r[0]||r[1])||1:e[0]>=0?-1:1,a=r?t(Math.atan2(r[1],Math.abs(r[0])+.35)*180/X,-32,32):-16*i,o=this._addRibbon({kind:`orbit`,tag:`poke_snap`,priority:2.6,dur:.58,headMode:0,widthCss:t(9.2+2.8*n,8,12.5),dir:i,basis:Q(a,6,0),thetaStart:-1.45*i,thetaSweep:3.75*i,baseSpan:1.12,rBase:1.17,rSpiralGrow:.18,waveAmp:.032,binormAmp:.042,pinchAt:.27,pinchS:.26,pinchDropCount:2,pinchDropScale:.85});return n>=.75&&this.ribbons.length<2&&this._addRibbon({kind:`orbit`,tag:`poke_counter`,priority:1.5,dur:.42,headMode:0,widthCss:6.2,dir:-i,basis:Q(-a+18,-10,0),thetaStart:1.15*i,thetaSweep:-2.95*i,baseSpan:.85,rBase:1.19,rSpiralGrow:.14,waveAmp:.025}),o}triggerEyeSweep(e=1){let t=Math.sign(e)||1;return this._addRibbon({kind:`orbit`,tag:`eye_sweep`,priority:3,dur:.58,headMode:0,widthCss:11.5,dir:t,basis:Q(-16,7,0),thetaStart:-1.55*t,thetaSweep:3.95*t,baseSpan:1.18,rBase:1.18,rSpiralGrow:.16,waveAmp:.028,binormAmp:.038,pinchAt:.29,pinchS:.27,pinchDropCount:2,pinchDropScale:.9})}triggerPetRibbon(e=!1){return!this.enabled||this.reduced?null:e?(this.ribbons=this.ribbons.filter(e=>e.tag!==`pet_ribbon`),this._spawnHeartShoulderArc(1.05)):this._addRibbon({kind:`orbit`,tag:`pet_ribbon`,priority:1.8,dur:.86,headMode:0,widthCss:5.8,dir:1,basis:Q(6,48,0),thetaStart:-1.35,thetaSweep:2.75,baseSpan:1.08,rBase:1.19,rSpiralGrow:.08,waveAmp:.044,waveFreq:6.4,waveSpeed:12,binormAmp:.04,useLinearPhase:!1})}triggerTickleFlick(){if(!this.enabled||this.reduced)return null;this.tickleSide=-this.tickleSide;let e=this.tickleSide;return this._addRibbon({kind:`orbit`,tag:`tickle_flick`,priority:2.2,dur:.42,headMode:0,widthCss:7.4,dir:e,basis:Q(24*e,-4,0),thetaStart:-1.1*e,thetaSweep:2.85*e,baseSpan:.88,rBase:1.18,rSpiralGrow:.22,waveAmp:.036,binormAmp:.042,pinchAt:.21,pinchS:.28,pinchDropCount:2,pinchDropScale:.78})}_spawnHeartShoulderArc(e=.96){let t=this._addRibbon({kind:`heart_arc`,tag:`heart_arc`,priority:3,dur:e,headMode:0,widthCss:18.5,dir:1});for(let e of[{x:1.08,y:1.48,vx:.14,vy:.42,rad:6.4,dur:.72},{x:1.4,y:1.16,vx:.24,vy:.32,rad:4.8,dur:.62},{x:.84,y:1.42,vx:-.06,vy:.48,rad:3.8,dur:.56}])this._spawnParticle({x:e.x,y:e.y,z:.38,vx:e.vx,vy:e.vy,vz:0,drag:1.6,dur:e.dur,radiusCss:e.rad,tailRatio:1.35,shapeKind:0});return t}_spawnDoubleTakeArc(e=-1){let t=e<0?-1:1;return this._addRibbon({kind:`double_take_arc`,tag:`double_take_spark`,priority:2.8,dur:.2,headMode:0,widthCss:4.6,dir:t,params:{side:t}})}_spawnDoubleTakeStar(e,t=-1){let n=t<0?-1:1,r=[{x:.94,y:.9,z:.44,vx:.22,vy:.22,drag:4.4,dur:.36,rad:.085*et,aux:1.18,angVel:.55},{x:1.16,y:.66,z:.42,vx:.28,vy:.14,drag:4.6,dur:.31,rad:.052*et,aux:1.14,angVel:-.68},{x:.72,y:1.1,z:.4,vx:.14,vy:.26,drag:4.8,dur:.26,rad:.038*et,aux:1.1,angVel:.78}],i=r[e%r.length];return this._spawnParticle({space:`orb`,x:n*i.x,y:i.y,z:i.z,vx:n*i.vx,vy:i.vy,vz:0,drag:i.drag,dur:i.dur,radiusCss:i.rad,shapeKind:1,aux:i.aux,angVel:n*i.angVel})}triggerDoubleTakeSpark(e=-1){if(!this.enabled||this.reduced)return null;let t=this._spawnDoubleTakeArc(e);for(let t=0;t<3;t++)this._spawnDoubleTakeStar(t,e);return t}_stepActionChoreo(t,n,r){if(!t){this.lastActionName=null,this.actionStageFlags=0;return}t!==this.lastActionName&&(this.lastActionName=t,this.actionStageFlags=0,this.ribbons=this.ribbons.filter(e=>e.priority>=2.5));let i=(e,t)=>!(this.actionStageFlags&1<<e)&&n>=t&&(this.actionStageFlags|=1<<e,!0);switch(t){case`backflip`:i(0,.02)&&this._addRibbon({kind:`orbit`,tag:`backflip_squat`,priority:2.5,dur:.34,headMode:0,widthCss:5.2,dir:1,basis:Q(-6,-24,0),thetaStart:-1.4,thetaSweep:2.5,baseSpan:.92,rBase:1.16,waveAmp:.018}),i(1,.3)&&(this._addRibbon({kind:`orbit`,tag:`backflip_loop`,priority:4,dur:.88,headMode:1,widthCss:25.5,dir:1,basis:Q(52,26,-18),thetaStart:-1.75,thetaSweep:4.55,baseSpan:1.42,rBase:1.18,rSpiralGrow:.3,waveAmp:.032,binormAmp:.044,precession:.24,pinchAt:.56,pinchS:.27,pinchDropCount:3,pinchDropScale:1.25,holes:[{at:.16,dur:.42,s0:.62,u0:.02,maxRs:.115,maxRu:.6,torn:!1},{at:.26,dur:.36,s0:.4,u0:-.04,maxRs:.082,maxRu:.52,torn:!1}]}),this._addRibbon({kind:`orbit`,tag:`backflip_trail`,priority:2.2,dur:.72,headMode:0,widthCss:7,dir:1,basis:Q(44,-18,16),thetaStart:-2.1,thetaSweep:4.1,baseSpan:1.08,rBase:1.22,rSpiralGrow:.2,waveAmp:.024})),i(2,1.24)&&(this._spawnParticle({x:.86,y:1.16,z:.45,vx:.18,vy:.26,drag:3.4,dur:.58,radiusCss:44,shapeKind:1,aux:1.15,angVel:.55}),this._spawnParticle({x:-.92,y:.98,z:.42,vx:-.22,vy:.22,drag:3.4,dur:.52,radiusCss:30,shapeKind:1,aux:1.12,angVel:-.65}),this._spawnParticle({x:1.16,y:.82,z:.35,vx:.52,vy:.45,drag:2.6,dur:.42,radiusCss:4.6,tailRatio:2,shapeKind:0}));break;case`triple_hop`:i(0,.2)&&this._addRibbon({kind:`orbit`,tag:`hop1`,priority:2.5,dur:.44,headMode:0,widthCss:6.8,dir:-1,basis:Q(-38,12,0),thetaStart:1.35,thetaSweep:-3.1,baseSpan:1,rBase:1.17,rSpiralGrow:.16}),i(1,.74)&&(this._addRibbon({kind:`orbit`,tag:`hop2`,priority:2.8,dur:.46,headMode:0,widthCss:9.8,dir:1,basis:Q(36,14,0),thetaStart:-1.4,thetaSweep:3.3,baseSpan:1.08,rBase:1.18,rSpiralGrow:.2}),this._spawnParticle({x:.88,y:1.02,z:.4,vx:.36,vy:.72,drag:2.2,dur:.4,radiusCss:4.5,tailRatio:2.2,shapeKind:0})),i(2,1.28)&&(this._addRibbon({kind:`orbit`,tag:`hop3_celebrate`,priority:3.6,dur:.56,headMode:1,widthCss:13.8,dir:1,basis:Q(-18,9,0),thetaStart:-1.55,thetaSweep:3.95,baseSpan:1.2,rBase:1.18,rSpiralGrow:.28,pinchAt:.28,pinchS:.28,pinchDropCount:3,pinchDropScale:.92}),this._spawnParticle({x:.62,y:1.32,z:.45,vx:.12,vy:.35,drag:3,dur:.48,radiusCss:18,shapeKind:1,aux:1.15}));break;case`nod_yes`:i(0,.24)&&this._addRibbon({kind:`orbit`,tag:`nod1`,priority:2.6,dur:.44,headMode:0,widthCss:7.8,dir:1,basis:Q(-58,12,8),thetaStart:-1.45,thetaSweep:3.35,baseSpan:.98,rBase:1.18,rSpiralGrow:.18,waveAmp:.024}),i(1,.82)&&(this._addRibbon({kind:`orbit`,tag:`nod2`,priority:3,dur:.48,headMode:0,widthCss:10.8,dir:1,basis:Q(-62,10,12),thetaStart:-1.48,thetaSweep:3.6,baseSpan:1.06,rBase:1.18,rSpiralGrow:.22,waveAmp:.028}),this._spawnParticle({x:.92,y:-.78,z:.45,vx:.55,vy:-.42,drag:2.5,dur:.42,radiusCss:5.4,tailRatio:2.1,shapeKind:0}));break;case`shake_no`:for(let e of[{bit:0,at:.16,dir:-1,w:14.5,tilt:12},{bit:1,at:.5,dir:1,w:15.8,tilt:-14},{bit:2,at:.84,dir:-1,w:13,tilt:10}])i(e.bit,e.at)&&this._addRibbon({kind:`orbit`,tag:`shake_${e.bit}`,priority:3.2,dur:.5,headMode:1,widthCss:e.w,dir:e.dir,basis:Q(e.tilt,4,0),thetaStart:-1.25*e.dir,thetaSweep:3.5*e.dir,baseSpan:1.05,rBase:1.17,rSpiralGrow:.28,waveAmp:.036,pinchAt:.24,pinchS:.28,pinchDropCount:2,pinchDropScale:.95});break;case`peek_zoom`:if(i(0,1.96)){this._addRibbon({kind:`orbit`,tag:`peek_zip1`,priority:3,dur:.36,headMode:0,widthCss:8.2,dir:1,basis:Q(-22,16,0),thetaStart:-1.35,thetaSweep:3.4,baseSpan:1.05,rBase:1.2,rSpiralGrow:.24}),this._addRibbon({kind:`orbit`,tag:`peek_zip2`,priority:2.8,dur:.34,headMode:0,widthCss:6.2,dir:-1,basis:Q(20,-14,0),thetaStart:1.35,thetaSweep:-3.2,baseSpan:.95,rBase:1.22,rSpiralGrow:.22});for(let e of[-1,1])this._spawnParticle({x:e*1.15,y:.42*e,z:.45,vx:e*1.15,vy:.35*e,drag:3.2,dur:.28,radiusCss:3.6,tailRatio:5.5,shapeKind:2,aux:0})}break;case`shy_hide`:i(0,.14)&&this._addRibbon({kind:`orbit`,tag:`shy_wisp`,priority:2,dur:1.1,headMode:0,widthCss:4.8,dir:-1,basis:Q(24,-18,-16),thetaStart:-.65,thetaSweep:-2.25,baseSpan:.92,rBase:1.17,waveAmp:.022,waveSpeed:10,useLinearPhase:!1}),i(1,1.32)&&this._spawnHeartShoulderArc(.92);break;case`sneeze`:if(i(0,.12)&&this._addRibbon({kind:`orbit`,tag:`sneeze_inhale`,priority:2.2,dur:1.04,headMode:0,widthCss:4.2,dir:1,basis:Q(-10,22,0),thetaStart:-1.1,thetaSweep:2.1,baseSpan:.9,rBase:1.155,waveAmp:.032,waveFreq:14,waveSpeed:48,useLinearPhase:!0}),i(1,1.18)){this.ribbons=this.ribbons.filter(e=>e.tag!==`sneeze_inhale`),this._addRibbon({kind:`sneeze_jet`,tag:`sneeze_main`,priority:4,dur:.62,headMode:1,widthCss:28.5,dir:1,pinchAt:.36,pinchS:.28,pinchDropCount:2,pinchDropScale:1.22,holes:[{at:.08,dur:.34,s0:.58,u0:.03,maxRs:.125,maxRu:.58,torn:!1}],params:{ox:.32,oy:-.08,oz:.58,rStart:.2,rEnd:1.26,baseAngle:-.44,curve:-.1}}),this._addRibbon({kind:`sneeze_jet`,tag:`sneeze_upper`,priority:3.5,dur:.54,headMode:1,widthCss:18,dir:1,params:{ox:.38,oy:.14,oz:.55,rStart:.16,rEnd:1.14,baseAngle:-.05,curve:.12}}),this._addRibbon({kind:`sneeze_jet`,tag:`sneeze_lower`,priority:3.2,dur:.56,headMode:1,widthCss:15,dir:1,params:{ox:.22,oy:-.24,oz:.52,rStart:.16,rEnd:1.08,baseAngle:-.82,curve:-.16}});for(let e of[{x:.94,y:-.34,vx:1.65,vy:-.78,rad:8.2,dur:.48},{x:1.08,y:-.08,vx:1.85,vy:-.22,rad:6.4,dur:.44},{x:.8,y:-.6,vx:1.38,vy:-1.08,rad:5.4,dur:.42},{x:1.16,y:-.46,vx:1.98,vy:-.92,rad:4.2,dur:.38}])this._spawnParticle({x:e.x,y:e.y,z:.55,vx:e.vx,vy:e.vy,drag:2.1,dur:e.dur,radiusCss:e.rad,tailRatio:2.6,shapeKind:0});this._spawnParticle({x:.88,y:.18,z:.56,vx:1.55,vy:.25,drag:2.8,dur:.3,radiusCss:3.4,tailRatio:5.2,shapeKind:2,aux:0}),this._spawnParticle({x:.65,y:-.72,z:.54,vx:1.1,vy:-1.15,drag:2.8,dur:.3,radiusCss:3.2,tailRatio:4.8,shapeKind:2,aux:0})}break;case`doze_startle`:i(0,1.45)&&(this._addRibbon({kind:`startle_bolt`,tag:`startle_L`,priority:3.5,dur:.36,headMode:0,widthCss:14.5,params:{angle:126*X/180,r0:1.12,r1:1.58,zigAmp:.045}}),this._addRibbon({kind:`startle_bolt`,tag:`startle_R`,priority:3.5,dur:.38,headMode:0,widthCss:15.5,params:{angle:54*X/180,r0:1.12,r1:1.62,zigAmp:-.045}}),this._spawnParticle({x:.04,y:1.38,z:.52,vx:.06,vy:.58,drag:3.2,dur:.36,radiusCss:6.2,tailRatio:6.2,shapeKind:2,aux:0}),this._spawnParticle({x:-.82,y:1.18,z:.48,vx:-.58,vy:.72,drag:2.5,dur:.42,radiusCss:7,tailRatio:2.1,shapeKind:0}),this._spawnParticle({x:.86,y:1.22,z:.48,vx:.62,vy:.78,drag:2.5,dur:.45,radiusCss:5.8,tailRatio:2.2,shapeKind:0}));break;case`chase_bug`:i(0,.06)&&this._addRibbon({kind:`figure8`,tag:`bug_trail`,priority:2.2,dur:1.66,headMode:0,widthCss:4.2,dir:1}),i(1,1.84)&&(this.ribbons=this.ribbons.filter(e=>e.tag!==`bug_trail`),this._addRibbon({kind:`orbit`,tag:`pounce_swipe`,priority:4,dur:.54,headMode:0,widthCss:15.2,dir:1,basis:Q(-22,8,0),thetaStart:-1.42,thetaSweep:3.6,baseSpan:1.22,rBase:1.18,rSpiralGrow:.26,waveAmp:.032,binormAmp:.044,pinchAt:.26,pinchS:.28,pinchDropCount:2,pinchDropScale:.96}));break;case`deflate_sigh`:i(0,.28)&&(this._addRibbon({kind:`sigh_droop`,tag:`sigh_wisp`,priority:2.2,dur:1.65,headMode:0,widthCss:3.8,dir:-1}),this._spawnParticle({x:.84,y:-.78,z:.32,vx:.08,vy:-.22,ay:-.14,drag:1.4,dur:1.25,radiusCss:3.8,tailRatio:1.4,shapeKind:0}));break;case`eureka`:if(i(0,.06)&&this._addRibbon({kind:`orbit`,tag:`eureka_think`,priority:2.4,dur:1.19,headMode:0,widthCss:3.8,dir:1,basis:Q(20,18,0),thetaStart:-1.2,thetaSweep:5.2,baseSpan:1.42,rBase:1.22,waveAmp:.014,binormAmp:.02,useLinearPhase:!0}),i(1,1.25)){this.ribbons=this.ribbons.filter(e=>e.tag!==`eureka_think`),this._addRibbon({kind:`orbit`,tag:`eureka_snap`,priority:3.4,dur:.68,headMode:0,widthCss:13.5,dir:1,basis:Q(18,42,0),thetaStart:-1.55,thetaSweep:3.4,baseSpan:1.28,rBase:1.19,rSpiralGrow:.16,waveAmp:.024}),this._spawnParticle({x:.68,y:1.16,z:.55,vx:.05,vy:.09,drag:4,dur:.86,radiusCss:54,shapeKind:1,aux:1.16,angVel:.25}),this._spawnParticle({x:-.78,y:1.04,z:.5,vx:-.07,vy:.08,drag:4,dur:.78,radiusCss:30,shapeKind:1,aux:1.12,angVel:-.35});for(let e of[{x:.36,y:1.32,vx:-.12,vy:.28,rad:6.2},{x:1.04,y:1.08,vx:.32,vy:.14,rad:5.2},{x:.86,y:1.32,vx:.18,vy:.24,rad:4.2}])this._spawnParticle({x:e.x,y:e.y,z:.52,vx:e.vx,vy:e.vy,drag:2.8,dur:.62,radiusCss:e.rad,tailRatio:1.6,shapeKind:0})}break;case`dizzy_spin`:if(i(0,.04)&&(this._addRibbon({kind:`dizzy_spiral`,tag:`dizzy_halo`,priority:3.8,dur:1.08,headMode:0,widthCss:13.5,dir:1}),this._spawnParticle({x:-.78,y:1.06,z:.5,dur:1.06,radiusCss:24,shapeKind:1,aux:1.14,orbit:{cx:.02,cy:1.26,rx:.84,ry:.32,tilt:18*X/180,phase0:X*.92,speed:4.8}}),this._spawnParticle({x:.86,y:1.46,z:.46,dur:1.06,radiusCss:17,shapeKind:1,aux:1.1,orbit:{cx:.02,cy:1.26,rx:.88,ry:.34,tilt:18*X/180,phase0:.12,speed:4.8}}),this._spawnParticle({x:.92,y:1.18,z:.42,dur:1.02,radiusCss:5.8,tailRatio:1.9,shapeKind:0,orbit:{cx:.02,cy:1.26,rx:.92,ry:.36,tilt:18*X/180,phase0:-.55,speed:4.8}})),i(1,1.1)){this.ribbons=this.ribbons.filter(e=>e.tag!==`dizzy_halo`);for(let e of this.particles)e.active&&e.orbit&&(e.active=!1);let e=[{dir:1,tilt:-14,pitch:12,w:18.5,theta0:-1.45,sweep:3.9,hole:!0},{dir:-1,tilt:22,pitch:-8,w:16.5,theta0:1.55,sweep:-3.7,hole:!0},{dir:1,tilt:34,pitch:28,w:14.5,theta0:-.95,sweep:3.4,hole:!1}];for(let t=0;t<e.length;t++){let n=e[t];this._addRibbon({kind:`orbit`,tag:`dizzy_shatter_${t}`,priority:3.8,dur:.58+.06*t,headMode:1,widthCss:n.w,dir:n.dir,basis:Q(n.tilt,n.pitch,0),thetaStart:n.theta0,thetaSweep:n.sweep,baseSpan:1.18,rBase:1.18,rSpiralGrow:.34,waveAmp:.04,binormAmp:.052,pinchAt:.28+.03*t,pinchS:.28,pinchDropCount:t===0?3:2,pinchDropScale:1,holes:n.hole?[{at:.13,dur:.32,s0:.56,u0:.04*n.dir,maxRs:.11,maxRu:.74,torn:!1}]:[]})}}break;case`sonic_dash`:if(i(0,.02)){let e=[{tilt:-18,pitch:8,w:9.5,r:1.2,dir:1,t0:-1.4},{tilt:24,pitch:-14,w:7.2,r:1.26,dir:1,t0:.7},{tilt:-42,pitch:22,w:5.5,r:1.32,dir:1,t0:2.6}];for(let t=0;t<e.length;t++){let n=e[t];this._addRibbon({kind:`orbit`,space:`orb`,mega:!0,tag:`sonic_charge_${t}`,priority:2.5,dur:.44,headMode:0,widthCss:n.w,dir:n.dir,basis:Q(n.tilt,n.pitch,0),thetaStart:n.t0,thetaSweep:7.4,baseSpan:1.25,rBase:n.r,waveAmp:.022,useLinearPhase:!0})}}if(i(1,.46)){this.ribbons=this.ribbons.filter(e=>!e.tag.startsWith(`sonic_charge_`));let e=this.orbPose[0],t=this.orbPose[1];this._spawnSonicRing({x:e-.32,y:t-.1,z:-.38,angle:1.28,rStartCss:88,rEndCss:285,thickCss:19.5,aspect:.48,dur:.68,tearStart:.36}),this._spawnSonicRing({x:e-.16,y:t-.05,z:-.34,angle:1.28,rStartCss:58,rEndCss:198,thickCss:14.5,aspect:.5,dur:.6,tearStart:.32}),this._spawnSakugaBurst(e,t,.58,12,{rInner:.88,dur:.052,radCss:6.4,tailRatio:5.8,speed:2.2}),this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`sonic_world_trail_L`,priority:4.5,dur:.72,detachAt:.38,trailWindow:.34,headMode:1,widthCss:32,zVal:-.36,waveAmp:.022,waveFreq:8.5,waveSpeed:28,holes:[{at:.08,dur:.44,s0:.56,u0:.03,maxRs:.12,maxRu:.62,torn:!1},{at:.16,dur:.38,s0:.34,u0:-.04,maxRs:.088,maxRu:.54,torn:!1}],params:{wakeScale:1,wingSide:1,rimFactor:.9,rearShift:.68,fallbackDir:[.94,.34],minLen:.24,preRoll:.02}}),this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`sonic_world_trail_R`,priority:4.2,dur:.68,detachAt:.38,trailWindow:.32,headMode:1,widthCss:24,zVal:-.36,waveAmp:.02,waveFreq:9.2,waveSpeed:30,holes:[{at:.1,dur:.4,s0:.48,u0:-.03,maxRs:.1,maxRu:.56,torn:!1}],params:{wakeScale:1,wingSide:-1,rimFactor:.88,rearShift:.64,fallbackDir:[.94,.34],minLen:.22,preRoll:.02}})}for(let[e,t,n,r,a]of[[2,.56,9.2,-.95,-.45],[3,.66,7,-1.18,-.22],[4,.76,5.4,-.82,-.68]])i(e,t)&&this._spawnParticle({space:`world`,x:this.orbPose[0]+r,y:this.orbPose[1]+a,z:.28,vx:-1.25,vy:-.36+(e-3)*.28,drag:2,dur:.48,radiusCss:n,tailRatio:2.6,shapeKind:0});i(5,.84)&&this._addRibbon({kind:`orbit`,space:`orb`,mega:!0,tag:`sonic_brake_slash`,priority:4,dur:.48,headMode:1,widthCss:19.5,dir:-1,basis:Q(18,6,0),thetaStart:1.55,thetaSweep:-3.7,baseSpan:1.22,rBase:1.18,rSpiralGrow:.32,pinchAt:.18,pinchS:.28,pinchDropCount:4,pinchDropScale:1.15});break;case`comet_orbit`:i(0,.28)&&(this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`comet_world_trail`,priority:4.5,dur:2.48,detachAt:2.07,trailWindow:.76,headMode:1,widthCss:28,zVal:-.36,waveAmp:.02,waveFreq:8.2,waveSpeed:22,holes:[{at:.28,dur:.85,s0:.54,u0:.03,maxRs:.115,maxRu:.6,torn:!1},{at:1.18,dur:.85,s0:.5,u0:-.04,maxRs:.11,maxRu:.58,torn:!1}],params:{wakeScale:1,wingSide:1,rimFactor:.9,wingFlare:.15,rearShift:.48,fallbackDir:[.6,.8],minLen:.24,preRoll:.02}}),this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`comet_silk_accent`,priority:3.6,dur:2.42,detachAt:2.07,trailWindow:.72,headMode:1,widthCss:20,zVal:-.34,waveAmp:.024,waveFreq:9.2,waveSpeed:24,holes:[{at:.55,dur:.82,s0:.52,u0:-.03,maxRs:.1,maxRu:.54,torn:!1}],params:{wakeScale:1,wingSide:-1,rimFactor:.88,wingFlare:.15,rearShift:.44,fallbackDir:[.6,.8],minLen:.22,preRoll:.02}})),i(1,.68)&&this._spawnSonicRing({x:this.orbPose[0],y:this.orbPose[1],z:-.36,angle:-.42,rStartCss:68,rEndCss:225,thickCss:13.5,aspect:.48,dur:.58,tearStart:.36}),i(2,1.88)&&this._spawnSonicRing({x:this.orbPose[0],y:this.orbPose[1],z:-.36,angle:.42,rStartCss:68,rEndCss:230,thickCss:14,aspect:.48,dur:.58,tearStart:.36});for(let[e,t,n,r,a,o]of[[3,.62,0,8,-.95,.42],[4,.98,1,28,1.05,-.38],[5,1.34,0,7.2,.92,.55],[6,1.7,1,32,-1.08,.44],[7,2.08,0,6.4,-.88,-.48]])i(e,t)&&this._spawnParticle({space:`world`,x:this.orbPose[0]+a,y:this.orbPose[1]+o,z:.35,vx:a*.45,vy:.25,drag:2.4,dur:.54,radiusCss:r,tailRatio:2.2,shapeKind:n,aux:1.15,angVel:e%2==0?.5:-.5});break;case`meteor_slam`:if(i(0,0))for(let e of[-1,1]){let t=this._addRibbon({kind:`world_cord`,space:`world`,mega:!0,tag:`meteor_crouch_${e>0?`R`:`L`}`,priority:2.6,dur:.5,headMode:0,widthCss:11.5,params:{ax:e*1.12,ay:-1.28,shoulderX:e*.82,shoulderY:-.52,snapAt:.36,bow:e*.1,phase:e*1.4,zVal:-.28}});t&&(t.age=Math.max(0,n-r))}if(i(1,.36)){this._spawnSonicRing({x:0,y:this.orbPose[1]-.58,z:0,angle:0,rStartCss:90,rEndCss:265,thickCss:18,aspect:.3,dur:.56,tearStart:.36});for(let e of[-1,1])this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`meteor_rocket_plume_${e>0?`R`:`L`}`,priority:4,dur:.62,detachAt:.38,trailWindow:.36,headMode:1,widthCss:27,zVal:-.35,waveAmp:.028,waveFreq:9.5,waveSpeed:32,holes:[{at:.08,dur:.34,s0:.54,u0:.02*e,maxRs:.11,maxRu:.58,torn:!1}],params:{wakeScale:1,wingSide:e,rimFactor:.92,wingFlare:.16,rearShift:.96,fallbackDir:[0,1],minLen:.34,preRoll:.02}})}if(i(2,.92))for(let e of[-1,1]){let t=this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`meteor_plunge_${e>0?`R`:`L`}`,priority:4.2,dur:.27,detachAt:.2,trailWindow:.2,headMode:1,widthCss:28,zVal:-.35,waveAmp:.022,waveFreq:10.5,waveSpeed:34,params:{wakeScale:1,wingSide:e,rimFactor:.92,wingFlare:.16,rearShift:1.08,convergeOnDetach:!0,fallbackDir:[0,-1],minLen:.32,preRoll:.02}});if(t){let e=Math.max(0,n-.92);t.spawnT=this.t-e,t.age=Math.max(0,e-r)}}if(i(3,1.12)){let t=this.orbPose[0],n=this.orbPose[1]-.14,r=[{p0x:-.45,p0y:-.46,p1x:-1.18,p1y:.28,p2x:-1.86,p2y:.38,w:38,z:.48},{p0x:.45,p0y:-.46,p1x:1.18,p1y:.28,p2x:1.86,p2y:.38,w:38,z:.48},{p0x:-.18,p0y:-.52,p1x:-.68,p1y:.46,p2x:-1.24,p2y:.88,w:34,z:.52},{p0x:.18,p0y:-.52,p1x:.68,p1y:.46,p2x:1.24,p2y:.88,w:34,z:.52},{p0x:-.42,p0y:-.18,p1x:-.92,p1y:.72,p2x:-1.48,p2y:1.12,w:30,z:-.42},{p0x:.42,p0y:-.18,p1x:.92,p1y:.72,p2x:1.48,p2y:1.12,w:30,z:-.42}];for(let e=0;e<r.length;e++){let i=r[e];this._addRibbon({kind:`crown_splash`,space:`world`,mega:!0,tag:`meteor_crown_${e}`,priority:5,dur:.66+e%2*.06,headMode:1,widthCss:i.w,params:{cx:t,cy:n,p0x:i.p0x,p0y:i.p0y,p1x:i.p1x,p1y:i.p1y,p2x:i.p2x,p2y:i.p2y,zVal:i.z}})}this._spawnSonicRing({x:t,y:n-.36,z:0,angle:0,rStartCss:165,rEndCss:360,thickCss:22,aspect:.28,dur:.72,tearStart:.38}),this._spawnSakugaBurst(t,n,.6,12,{rInner:1.25,dur:.052,radCss:6.5,tailRatio:5.5});for(let r=0;r<8;r++){let i=r/8*e+.28,a=Math.cos(i),o=Math.sin(i);this._spawnParticle({space:`world`,x:t+a*1.38,y:n+.32+Math.abs(o)*.42,z:.55,vx:a*(1.75+r%3*.26),vy:1.65+r%2*.48,ay:-4,drag:1.45,dur:.62+r%3*.08,radiusCss:10.5-r%3*1.8,tailRatio:2.4,shapeKind:0})}}break;case`screen_boop`:if(i(0,.08)&&this._addRibbon({kind:`orbit`,space:`orb`,mega:!0,tag:`boop_focus`,priority:2,dur:.42,headMode:0,widthCss:4.4,dir:1,basis:Q(12,16,0),thetaStart:-1.1,thetaSweep:3.4,baseSpan:1.05,rBase:1.2,useLinearPhase:!0}),i(1,.5)&&(this.ribbons=this.ribbons.filter(e=>e.tag!==`boop_focus`),this._spawnSakugaBurst(0,0,.5,8,{rInner:1.18,dur:.17,radCss:5,tailRatio:6.4,speed:2.5,phase0:.35})),i(2,.66)){let e=this.orbPose[0],t=this.orbPose[1];this._spawnSonicRing({x:e,y:t,z:.65,angle:.06,rStartCss:245,rEndCss:386,thickCss:23,aspect:.86,dur:.64,tearStart:.42}),this._spawnSakugaBurst(e,t,.7,12,{rInner:1.56,dur:.056,radCss:7.4,tailRatio:5.8,speed:1.9,phase0:.12}),this._spawnSakugaBurst(e,t,.68,12,{rInner:1.62,dur:.28,radCss:6,tailRatio:6,speed:.72,phase0:.36});for(let n of[{ang:.52,r:1.68,rad:12},{ang:1.24,r:1.52,rad:9.2},{ang:2.18,r:1.64,rad:11.2},{ang:2.84,r:1.72,rad:8.6},{ang:-.56,r:1.68,rad:10.6},{ang:-2.44,r:1.62,rad:9}]){let r=Math.cos(n.ang),i=Math.sin(n.ang);this._spawnParticle({space:`world`,x:e+r*1.22,y:t+i*1.12,z:.68,vx:r*2.1,vy:i*1.85,drag:4.5,dur:1.48,radiusCss:n.rad,tailRatio:1.85,shapeKind:0,slideAfter:.64,slideAy:-.58,slideDrag:1.45})}}break;case`tornado_drill`:if(i(0,.04)){let t=[{phase:0,w:21,rBot:.16,rTop:1.48,turns:2.45,spin:14.2},{phase:e/3,w:16.5,rBot:.2,rTop:1.38,turns:2.25,spin:14.2},{phase:2*e/3,w:13,rBot:.14,rTop:1.54,turns:2.1,spin:14.2}];for(let e=0;e<t.length;e++){let n=t[e];this._addRibbon({kind:`vortex_cone`,space:`world`,mega:!0,tag:`tornado_cone_${e}`,priority:4.5,dur:1.34,headMode:0,widthCss:n.w,params:{phaseOffset:n.phase,turns:n.turns,rBot:n.rBot,rTop:n.rTop,yBot:-1.58,yTop:.46,spinSpeed:n.spin,tiltRatio:.24}})}this._spawnSonicRing({x:this.orbPose[0],y:this.orbPose[1]-1.42,z:0,angle:0,rStartCss:52,rEndCss:190,thickCss:14,aspect:.28,dur:.72,tearStart:.45})}if(i(1,.68)&&this._spawnSonicRing({x:this.orbPose[0],y:this.orbPose[1]-1.32,z:0,angle:0,rStartCss:56,rEndCss:205,thickCss:15,aspect:.28,dur:.74,tearStart:.42}),i(3,.96)){let e=this.orbPose[0],t=this.orbPose[1],n=[{dx:-1.16,dy:.78,rad:56},{dx:1.18,dy:.82,rad:64},{dx:.14,dy:1.24,rad:46},{dx:-.76,dy:1.14,rad:34},{dx:1.38,dy:.24,rad:32}];for(let r=0;r<n.length;r++){let i=n[r];this._spawnParticle({space:`world`,x:e+i.dx,y:t+i.dy,z:.56,vx:i.dx*.12,vy:.18,drag:2.8,dur:.56,radiusCss:i.rad,shapeKind:1,aux:1.16,angVel:r%2==0?.45:-.45})}}if(i(2,1.38)){for(let e of this.ribbons)e.tag.startsWith(`tornado_cone_`)&&(e.dur=Math.min(e.dur,e.age+.035));let e=this.orbPose[0],t=this.orbPose[1];this._spawnSakugaBurst(e,t,.62,10,{rInner:1.05,dur:.05,radCss:6.2,tailRatio:5.4,speed:2});let n=[{tilt:-16,pitch:12,w:24,dir:1,t0:-1.4,sw:3.8},{tilt:28,pitch:-10,w:20,dir:-1,t0:1.4,sw:-3.6},{tilt:48,pitch:26,w:17.5,dir:1,t0:-.9,sw:3.4}];for(let e=0;e<3;e++){let t=n[e];this._addRibbon({kind:`orbit`,space:`orb`,mega:!0,tag:`tornado_burst_${e}`,priority:4.2,dur:.62+.05*e,headMode:1,widthCss:t.w,dir:t.dir,basis:Q(t.tilt,t.pitch,0),thetaStart:t.t0,thetaSweep:t.sw,baseSpan:1.22,rBase:1.18,rSpiralGrow:.34,holes:[{at:.1,dur:.36,s0:.56,u0:.03*t.dir,maxRs:.11,maxRu:.62,torn:!1}]})}let r=[{dx:-1.24,dy:.68,vx:-.52,vy:.34,rad:52},{dx:1.22,dy:.72,vx:.56,vy:.38,rad:58},{dx:.16,dy:1.22,vx:.08,vy:.45,rad:44},{dx:-.84,dy:1.12,vx:-.34,vy:.42,rad:34},{dx:.88,dy:1.1,vx:.38,vy:.44,rad:38},{dx:-1.42,dy:.14,vx:-.62,vy:.12,rad:28},{dx:1.44,dy:.2,vx:.64,vy:.16,rad:30},{dx:-.22,dy:1.34,vx:-.14,vy:.38,rad:24}];for(let n=0;n<r.length;n++){let i=r[n];this._spawnParticle({space:`world`,x:e+i.dx,y:t+i.dy,z:.54,vx:i.vx,vy:i.vy,ay:-.32,drag:2.2,dur:.88+n%3*.08,radiusCss:i.rad,shapeKind:1,aux:1.16,angVel:n%2==0?.45:-.45})}}break;case`slingshot_loop`:if(i(0,0)){let e=this._addRibbon({kind:`world_cord`,space:`world`,mega:!0,tag:`slingshot_cord_top`,priority:4,dur:.78,headMode:0,widthCss:14,pinchAt:.56,pinchS:.72,pinchDropCount:2,pinchDropScale:1.15,params:{ax:.96,ay:1.24,shoulderX:-.42,shoulderY:.86,rimLockSide:1,rimRadius:.96,snapAt:.56,bow:.12,phase:.3,zVal:-.34}});e&&(e.age=Math.max(0,n-r));let t=this._addRibbon({kind:`world_cord`,space:`world`,mega:!0,tag:`slingshot_cord_bot`,priority:4,dur:.78,headMode:0,widthCss:14,pinchAt:.56,pinchS:.72,pinchDropCount:2,pinchDropScale:1.15,params:{ax:1.18,ay:-.96,shoulderX:.08,shoulderY:-.95,rimLockSide:-1,rimRadius:.96,snapAt:.56,bow:-.12,phase:2.1,zVal:-.34}});t&&(t.age=Math.max(0,n-r))}if(i(1,.56)){let e=this.orbPose[0],t=this.orbPose[1];this._spawnSonicRing({x:e-.16,y:t+.12,z:-.36,angle:.85,rStartCss:72,rEndCss:245,thickCss:17.5,aspect:.46,dur:.62,tearStart:.36}),this._spawnSakugaBurst(e,t,.56,10,{rInner:.85,dur:.052,radCss:6.2,tailRatio:5.5}),this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`slingshot_world_loop_outer`,priority:4.8,dur:1.32,detachAt:.86,trailWindow:.78,headMode:1,widthCss:28,zVal:-.36,waveAmp:.018,waveFreq:8.5,waveSpeed:24,holes:[{at:.18,dur:.68,s0:.6,u0:.04,maxRs:.115,maxRu:.6,torn:!1},{at:.42,dur:.62,s0:.36,u0:-.04,maxRs:.088,maxRu:.52,torn:!1}],params:{wakeScale:1,wingSide:-1,rimFactor:.92,rearShift:.18,fallbackDir:[.58,-.81],minLen:.24,preRoll:.02}}),this._addRibbon({kind:`world_trail`,space:`world`,mega:!0,tag:`slingshot_world_loop_inner`,priority:3.6,dur:1.24,detachAt:.86,trailWindow:.64,headMode:0,widthCss:13,zVal:-.34,waveAmp:.02,waveFreq:9.2,waveSpeed:26,params:{wakeScale:1,wingSide:1,rimFactor:.8,rearShift:.14,fallbackDir:[.58,-.81],minLen:.2,preRoll:.02}})}for(let[e,t,n,r,a]of[[2,.8,8.8,.92,-.52],[3,1.04,7.2,.84,.65],[4,1.26,6.2,-.95,.42]])i(e,t)&&this._spawnParticle({space:`world`,x:this.orbPose[0]+r,y:this.orbPose[1]+a,z:.28,vx:r*.55,vy:a*.45,drag:2.2,dur:.5,radiusCss:n,tailRatio:2.4,shapeKind:0});i(5,1.42)&&this._addRibbon({kind:`orbit`,space:`orb`,mega:!0,tag:`slingshot_brake`,priority:3.8,dur:.52,headMode:0,widthCss:16.5,dir:-1,basis:Q(-22,10,0),thetaStart:1.45,thetaSweep:-3.5,baseSpan:1.15,rBase:1.18,rSpiralGrow:.28,pinchAt:.22,pinchS:.28,pinchDropCount:3,pinchDropScale:1.05});break;case`look_double_take`:i(0,.9)&&(this._spawnDoubleTakeArc(-1),this._spawnDoubleTakeStar(0,-1)),i(1,.93)&&this._spawnDoubleTakeStar(1,-1),i(2,.96)&&this._spawnDoubleTakeStar(2,-1)}}_stepExternalMode(e,n,r,i){let a=this.externalMode;if(a===`idle`)return;let o=Math.max(0,this.t-this.externalModeAt),s=(e,t)=>o>=t&&!(this.externalStageFlags&1<<e)&&(this.externalStageFlags|=1<<e,!0);if(a===`wake`)s(0,0)&&this._spawnParticle({space:`orb`,x:0,y:0,z:.45,dur:1.08,shapeKind:3,rStartCss:248,rEndCss:370,thickCss:5.2,aspect:.995,tearStart:.54,expandRate:3.6,aiTag:`ai_wake`}),s(1,.04)&&this._spawnParticle({space:`orb`,x:-.96,y:.86,z:.45,vx:-.06,vy:.06,drag:2.4,dur:.92,angle:0,radiusCss:16.5,shapeKind:1,aux:1.04,aiTag:`ai_wake`}),s(2,.15)&&(this._spawnParticle({space:`orb`,x:0,y:0,z:.45,dur:.98,shapeKind:3,rStartCss:242,rEndCss:326,thickCss:3.6,aspect:.995,tearStart:.58,expandRate:3.6,aiTag:`ai_wake`}),this._spawnParticle({space:`orb`,x:1.06,y:.68,z:.45,vx:.06,vy:.05,drag:2.4,dur:.86,angle:0,radiusCss:13.8,shapeKind:1,aux:1,aiTag:`ai_wake`})),s(3,.24)&&this._spawnParticle({space:`orb`,x:.56,y:1.18,z:.45,vx:.03,vy:.06,drag:2.4,dur:.8,angle:0,radiusCss:10.2,shapeKind:1,aux:1.04,aiTag:`ai_wake`});else if(a===`listening`)for(let t of[{tag:`ai_listen_L0`,side:-1,tier:0},{tag:`ai_listen_R0`,side:1,tier:0},{tag:`ai_listen_L1`,side:-1,tier:1},{tag:`ai_listen_R1`,side:1,tier:1}]){let r=this.ribbons.find(e=>e.tag===t.tag);if(r||=this._addRibbon({kind:`ai_listen_arc`,space:`orb`,ai:!0,tag:t.tag,priority:t.tier===0?2.4:2,dur:9999,headMode:0,widthCss:t.tier===0?5.2:2.8,continuous:!0,params:{side:t.side,tier:t.tier,level:n}}),r){let i=r.params.level||0,a=i+(n-i)*(1-Math.exp(-e/.045));r.params.level=a,r.widthCss=t.tier===0?5.8+4*a:2.8+2*a}}else if(a===`thinking`){for(let t of[{tag:`ai_think_0`,tilt:-22,pitch:-18,dir:1,omega:2.3,rBase:1.185,baseSpan:2.35,widthCss:6.8,thetaStart:-.6},{tag:`ai_think_1`,tilt:24,pitch:-21,dir:-1,omega:-1.8,rBase:1.215,baseSpan:2.15,widthCss:5.4,thetaStart:2.1}]){let n=this.ribbons.find(e=>e.tag===t.tag);n||(n=this._addRibbon({kind:`orbit`,space:`orb`,ai:!0,tag:t.tag,priority:2.6,dur:9999,headMode:0,widthCss:t.widthCss,dir:t.dir,basis:Q(t.tilt,t.pitch,0),thetaStart:t.thetaStart,thetaSweep:0,baseSpan:t.baseSpan,rBase:t.rBase,waveAmp:.012,binormAmp:.016,precession:0,continuous:!0,liveOmega:t.omega}),n&&(n.liveAngle=0)),n&&(n.liveAngle=(n.liveAngle||0)+t.omega*e,n.liveOmega=t.omega)}let t=0;for(let e=0;e<48;e++)this.particles[e].active&&this.particles[e].aiTag===`ai_think`&&t++;if(t<3){let e=[{phase0:.35,speed:1.45,rx:1.32,ry:.44,tilt:-24*X/180,rad:13.5},{phase0:2.55,speed:-1.25,rx:1.36,ry:.48,tilt:28*X/180,rad:11},{phase0:4.55,speed:1.72,rx:1.28,ry:.36,tilt:-10*X/180,rad:9}];for(let n=t;n<3;n++){let t=e[n];this._spawnParticle({space:`orb`,x:Math.cos(t.phase0)*t.rx,y:Math.sin(t.phase0)*t.ry,z:Math.sin(t.phase0)*t.rx,dur:9999,angle:0,radiusCss:t.rad,shapeKind:1,aux:1.05,aiTag:`ai_think`,aiLoop:!0,orbit:{cx:0,cy:0,rx:t.rx,ry:t.ry,tilt:t.tilt,phase0:t.phase0,speed:t.speed,zCenter:0,zAmp:t.rx,keepUpright:!0}})}}}else if(a===`speaking`){let e=n>=.52&&this.prevVoiceLevel<.52;if((r||e)&&this.t-this.lastSpeakWaveAt>=.2){this.lastSpeakWaveAt=this.t;let e=t(Math.max(i||0,n||.6),.42,1);for(let t of[-1,1])this._addRibbon({kind:`ai_speak_wave`,space:`orb`,ai:!0,tag:t<0?`ai_speak_L`:`ai_speak_R`,priority:2.4,dur:.42,headMode:0,widthCss:6.2+4.8*e,params:{side:t,strength:e}});if(e>=.68){let t=e>=.84?2:1;for(let n=0;n<t;n++){let t=(n===0?this.seq%2==0?1:-1:-(this.seq%2==0?1:-1))>0?.36+.16*n:X-(.36+.16*n),r=Math.cos(t),i=Math.sin(t);this._spawnParticle({space:`orb`,x:r*1.24,y:i*1.24,z:.36,vx:r*(1.15+.35*e),vy:i*(.95+.25*e),drag:2.8,dur:.34,radiusCss:n===0?6.2:4.4,tailRatio:2.3,shapeKind:0,aiTag:`ai_speak`})}}}this.prevVoiceLevel=n}}_clearSkinFx(){for(let e=this.ribbons.length-1;e>=0;e--)this.ribbons[e].tag&&this.ribbons[e].tag.startsWith(`skin_fx_`)&&this.ribbons.splice(e,1);for(let e=0;e<48;e++){let t=this.particles[e];t.active&&t.skinFx&&(t.active=!1)}}triggerSkinTransform(e){if(!this.enabled||this.reduced)return!1;let n=e=>Array.isArray(e)&&e.length>=3?[t(Number(e[0])||0,0,1),t(Number(e[1])||0,0,1),t(Number(e[2])||0,0,1)]:[1,1,1],r=n(e?.primary),i=n(e?.secondary),a=n(e?.crest??e?.primary);return this._clearAiContent(),this._clearSkinFx(),this.skinTransform={age:0,dur:1.28,flags:0,colors:{primary:r,secondary:i,crest:a}},!0}_stepSkinTransform(e){let t=this.skinTransform;if(!t)return;t.age+=e;let n=t.age,{primary:r,secondary:i,crest:a}=t.colors,o=(e,r)=>n>=r&&!(t.flags&1<<e)&&(t.flags|=1<<e,!0);o(0,.08)&&this._addRibbon({kind:`orbit`,space:`orb`,tag:`skin_fx_primary`,priority:3.4,dur:.88,headMode:1,widthCss:22.5,dir:1,basis:Q(-24,12,0),thetaStart:-.25,thetaSweep:6,baseSpan:1.95,rBase:1.19,rSpiralGrow:.13,waveAmp:.022,binormAmp:.032,precession:.18,color:r,holes:[{at:.14,dur:.42,s0:.56,u0:.04,maxRs:.105,maxRu:.56,torn:!1},{at:.26,dur:.34,s0:.38,u0:-.06,maxRs:.075,maxRu:.46,torn:!1}]}),o(1,.14)&&(this._addRibbon({kind:`orbit`,space:`orb`,tag:`skin_fx_secondary`,priority:3.1,dur:.84,headMode:0,widthCss:11.2,dir:-1,basis:Q(28,-12,0),thetaStart:-.15,thetaSweep:-5.75,baseSpan:1.78,rBase:1.21,rSpiralGrow:.13,waveAmp:.02,binormAmp:.028,precession:-.16,color:i}),this._spawnParticle({space:`world`,x:this.orbPose[0],y:this.orbPose[1],z:0,dur:.8,angle:-20*X/180,shapeKind:3,rStartCss:1.14*et,rEndCss:1.62*et,thickCss:6.4,aspect:.46,tearStart:.48,expandRate:3,color:a,skinFx:!0})),o(2,.66)&&(this._spawnParticle({space:`orb`,x:.98,y:.78,z:.38,vx:.44,vy:.38,drag:2.8,dur:.5,radiusCss:8.2,tailRatio:2.3,shapeKind:0,color:r,skinFx:!0}),this._spawnParticle({space:`orb`,x:-1.04,y:.56,z:.34,vx:-.42,vy:.34,drag:2.9,dur:.46,radiusCss:6.2,tailRatio:2.2,shapeKind:0,color:i,skinFx:!0}),this._spawnParticle({space:`orb`,x:-1.04,y:.88,z:.44,vx:-.06,vy:.06,drag:2.4,dur:.6,angle:0,radiusCss:21,shapeKind:1,aux:1.04,color:a,skinFx:!0})),o(3,.78)&&(this._spawnParticle({space:`orb`,x:1.12,y:.44,z:.36,vx:.42,vy:.24,drag:2.8,dur:.48,radiusCss:7.4,tailRatio:2.2,shapeKind:0,color:i,skinFx:!0}),this._spawnParticle({space:`orb`,x:-.84,y:.98,z:.32,vx:-.32,vy:.42,drag:2.8,dur:.46,radiusCss:5.6,tailRatio:2.1,shapeKind:0,color:r,skinFx:!0}),this._spawnParticle({space:`orb`,x:1.08,y:.78,z:.44,vx:.06,vy:.05,drag:2.4,dur:.54,angle:0,radiusCss:17.5,shapeKind:1,aux:1.02,color:r,skinFx:!0})),o(4,.88)&&(this._spawnParticle({space:`orb`,x:.76,y:1.04,z:.38,vx:.28,vy:.38,drag:3,dur:.42,radiusCss:6.4,tailRatio:2.1,shapeKind:0,color:r,skinFx:!0}),this._spawnParticle({space:`orb`,x:-.64,y:1.12,z:.36,vx:-.24,vy:.36,drag:3,dur:.4,radiusCss:5,tailRatio:2,shapeKind:0,color:i,skinFx:!0})),o(5,.92)&&this._spawnParticle({space:`orb`,x:.62,y:1.18,z:.44,vx:.04,vy:.05,drag:2.4,dur:.4,angle:0,radiusCss:14.5,shapeKind:1,aux:1.04,color:i,skinFx:!0}),t.age>=t.dur&&(this.skinTransform=null)}step(e,n){if(this.t+=e,n.orbPose?(this.orbPose[0]=n.orbPose[0],this.orbPose[1]=n.orbPose[1],this.orbPose[2]=n.orbPose[2],this.orbPose[3]=n.orbPose[3]):(this.orbPose[0]=0,this.orbPose[1]=0,this.orbPose[2]=1,this.orbPose[3]=1),this._pushTrailSample(this.t,this.orbPose),!this.enabled||this.reduced){(this.ribbons.length||this.activeParticleCount)&&this.clearTransient();return}let r=n.w||[0,0,0],i=s(r),a=n.mode||`idle`,o=n.modeAt||0,l=n.actionName||null,u=n.actionAge||0;if(this.flingCooldown>0&&(this.flingCooldown=Math.max(0,this.flingCooldown-e)),this._stepActionChoreo(l,u,e),this._stepSkinTransform(e),n.whipCue&&n.whipCue.style===`double_take_spark`&&l!==`look_double_take`&&this.triggerDoubleTakeSpark(n.whipCue.dir??-1),a===`brake`?o>=.48&&!this.brakeTriggered?(this.brakeTriggered=!0,this.triggerBrakeRecoil(1)):o<.48&&(this.brakeTriggered=!1):this.brakeTriggered=!1,!l){let o=this.ribbons.find(e=>e.tag===`drag_hug`);if(!n.suppressSpinWhip&&i>2.25&&this.flingCooldown<=0&&a!==`brake`)this.triggerCentrifugalFling(r,t(i/3.2,.85,1.35)),this.flingCooldown=.52;else if(!n.suppressSpinWhip&&i>=.45&&i<=2.25&&a!==`brake`){let n=it(c(r));if(!o&&this.ribbons.length<3&&(o=this._addRibbon({kind:`orbit`,tag:`drag_hug`,priority:1.6,dur:99,headMode:0,widthCss:5.5,dir:1,basis:n,thetaStart:-.9,thetaSweep:0,baseSpan:.82,rBase:1.155,waveAmp:.016,binormAmp:.022,continuous:!0}),o&&(o.liveAngle=0)),o){o.releasing=!1,o.releaseAge=0,o.liveOmega=i,o.liveAngle=(o.liveAngle||0)+i*e*1.45,o.widthCss=t(4.2+i*1.45,4.2,7.2),o.baseSpan=t(.75+i*.24,.75,1.25);for(let t of[`A`,`B`,`N`]){let r=o.basis[t],i=n[t],a=1-Math.exp(-e/.045);o.basis[t]=c([r[0]+(i[0]-r[0])*a,r[1]+(i[1]-r[1])*a,r[2]+(i[2]-r[2])*a])}}}else o&&(o.releasing=!0,o.releaseAge+=e,o.liveAngle=(o.liveAngle||0)+Math.max(.6,o.liveOmega*.45)*e,o.liveOmega*=Math.exp(-e/.12),o.releaseAge>=.24&&(o.age=o.dur+1))}!l&&!this.skinTransform&&a===`idle`&&!n.dragging&&i<.3&&this.externalMode===`idle`&&!n.showing?(this.idleTotalTime+=e,this.ribbons.length>0&&(this.idleVisibleTime+=e),this.t>=this.nextIdleAt&&this.ribbons.length===0&&(this.triggerIdleWhisper(),this.nextIdleAt=this.t+8.5+this.rng()*4)):!l&&!this.skinTransform&&this.externalMode!==`idle`&&this._stepExternalMode(e,n.voiceLevel||0,!!n.syllablePulse,n.syllableStrength||0);let d=[0,0,0];for(let n=this.ribbons.length-1;n>=0;n--){let r=this.ribbons[n];if(r.age+=e,r.pinchAt>0&&!r.pinched&&r.age>=r.pinchAt&&(r.pinched=!0,this._emitPinchDroplets(r)),r.pinched){let e=t((r.age-r.pinchAt)/.022,0,1);r.sStartOffset=r.pinchS*e}for(let e of r.holes)!e.torn&&r.age>=e.at+e.dur*.78&&e.maxRu>=.72&&(e.torn=!0,this._emitHoleTearDroplets(r,e.s0));this._evalSpinePoint(r,1,d);let i=Math.hypot(d[0],d[1],d[2]);if(i>r.maxRadiusVis&&(r.maxRadiusVis=i),d[2]>.25){let e=Math.atan2(d[0],d[2]);e>=-.61&&e<=.96&&(r.eyeSweepEnterAt<0&&(r.eyeSweepEnterAt=r.age),r.eyeSweepExitAt=r.age)}r.age>=r.dur&&this.ribbons.splice(n,1)}for(let t=0;t<48;t++){let n=this.particles[t];if(n.active){if(n.age+=e,!n.aiLoop&&n.age>=n.dur)n.active=!1;else if(n.orbit){let e=n.orbit,t=e.phase0+n.age*e.speed,r=Math.cos(t)*e.rx,i=Math.sin(t)*e.ry,a=Math.cos(e.tilt),o=Math.sin(e.tilt);n.x=e.cx+r*a-i*o,n.y=e.cy+r*o+i*a,n.z=e.zAmp===void 0?.25+Math.sin(t)*e.rx*.68:(e.zCenter??0)+Math.sin(t)*e.zAmp,n.angle=e.keepUpright?.12*Math.sin(t):t+X*.5}else{let t=n.slideAfter>=0&&n.age>=n.slideAfter,r=t?n.slideDrag:n.drag,i=t?n.slideAy:n.ay,a=Math.exp(-r*e);n.vx=(n.vx+n.ax*e)*a,n.vy=(n.vy+i*e)*a,n.vz*=a,n.x+=n.vx*e,n.y+=n.vy*e,n.z+=n.vz*e,n.shapeKind===0&&Math.hypot(n.vx,n.vy)>.04?n.angle=Math.atan2(n.vy,n.vx):n.angle+=n.angVel*e}}}this.lastDragSpeed=i}buildGeometry(e,n=.785,r=[1,1,1],i=null){if(this.vertCount=0,this.particleCount=0,this.hasBackRibbons=!1,this.hasFrontRibbons=!1,this.hasBackParticles=!1,this.hasFrontParticles=!1,!this.enabled||this.reduced)return;let a=i||this.orbPose||[0,0,1,1],o=a[0],s=a[1],c=a[2],l=a[3],u=.5*e*n,d=1/Math.max(1,u),f=e/600,p=3*d,m=this.vertData,h=0,g=[0,0,0],_=1/0,v=1/0,y=-1/0,b=-1/0;this.ribbonColor.fill(1);let x=Math.min(8,this.ribbons.length);for(let e=0;e<x;e++){let n=this.ribbons[e],i=n.space===`world`,a=t(n.age/Math.max(.05,n.dur),0,1),f=n.continuous?Z(0,.09,n.age)*(n.releasing?1-Z(0,.24,n.releaseAge):1):Z(0,.05,a)*(1-Z(.84,1,a));if(n.kind===`ai_listen_arc`&&n.params?.tier===1&&(f*=Z(.4,.82,n.params.level||0)),f<.005)continue;let x=0,S=1;n.pinchAt>0&&(!n.pinched&&n.age>n.pinchAt-.14?x=Z(n.pinchAt-.14,n.pinchAt,n.age):n.pinched&&n.age<n.pinchAt+.12&&(S=1+.11*Math.sin((n.age-n.pinchAt)/.12*X)));let C=n.widthCss*.5/et,w=0,T=!1,E=!1;for(let e=0;e<72;e++){let a=at[e];this._evalSpinePoint(n,a,g);let o=Math.hypot(g[0],g[1],g[2]),s=t(g[2]/Math.max(1,o),-1,1),c=i?1+.14*t(g[2],-1,1):1+.24*s,l=i?1:1+.065*t(g[2],-1.6,1.8),u=g[0]*l,d=g[1]*l;if(this._sx[e]=u,this._sy[e]=d,this._sz[e]=g[2],this._ss[e]=a,i)E=!0;else{let e=Math.hypot(u/r[0],d/r[1]);g[2]<0&&e<=1.24&&(T=!0),(g[2]>=-.02||e>1.2)&&(E=!0)}e>0&&(w+=Math.hypot(u-this._sx[e-1],d-this._sy[e-1]));let p;if(n.kind===`world_cord`){let e=1-.34*t(n.age/Math.max(.05,n.params?.snapAt??.56),0,1);p=(.42+.58*Math.sin(a*X))*e}else p=n.kind===`world_trail`&&n.headMode===1?a<=.8?Math.sin(a/.8*X*.5)**.72:Math.sqrt(Math.max(0,1-((a-.8)/.2)**2)):rt(a,n.headMode);if(x>0){let e=(a-n.pinchS)/.055,t=(a-(n.pinchS-.1))/.065,r=1-.92*x*Math.exp(-e*e),i=1+.32*x*Math.exp(-t*t);p*=r*i}this._shw[e]=C*p*f*c*S}if(w<1e-4)continue;T&&(this.hasBackRibbons=!0),E&&(this.hasFrontRibbons=!0);for(let e=0;e<72;e++){let t=Math.max(0,e-1),n=Math.min(71,e+1),r=this._sx[n]-this._sx[t],i=this._sy[n]-this._sy[t],a=Math.hypot(r,i)||1e-5,o=r/a,s=i/a;this._tx[e]=o,this._ty[e]=s,this._nx[e]=-s,this._ny[e]=o}for(let e=0;e<72;e++){let n=1e4;if(e>0&&e<71){let r=this._sx[e]-this._sx[e-1],i=this._sy[e]-this._sy[e-1],a=this._sx[e+1]-this._sx[e],o=this._sy[e+1]-this._sy[e],s=Math.hypot(r,i),c=Math.hypot(a,o);if(s>1e-5&&c>1e-5){let l=t((r*a+i*o)/(s*c),-1,1),u=(r*o-i*a)/(s*c),d=Math.abs(Math.atan2(Math.abs(u),l)),f=.5*(s+c);d>1e-4&&(n=f/d);let p=-i/s,m=r/s,h=-o/c,g=a/c,_=p+h,v=m+g,y=Math.hypot(_,v);if(y>1e-4){_/=y,v/=y;let t=Math.max(.35,_*p+v*m),n=Math.min(1.45,1/t);this._nx[e]=_*n,this._ny[e]=v*n}}}this._rcurv[e]=n,this._shw[e]=Math.min(this._shw[e],.78*n)}for(let e=0;e<72;e++){let t=this._shw[Math.max(0,e-1)],n=this._shw[e],r=this._shw[Math.min(71,e+1)];this._shwSmooth[e]=e===0||e===71?n:.25*t+.5*n+.25*r}let D=w*u,O=71,k=0,A=0;if(n.headMode===1){for(let e=71;e>=4;e--)if(this._ss[e]<=.805){O=e;break}A=this._shwSmooth[O]*u,k=A*1.48}this.ribbonMeta[e*4+0]=n.headMode,this.ribbonMeta[e*4+1]=D,this.ribbonMeta[e*4+2]=k,this.ribbonMeta[e*4+3]=A;let j=n.tag&&n.tag.startsWith(`skin_fx_`)&&n.color?n.color:this.baseColor;this.ribbonColor[e*3+0]=j[0],this.ribbonColor[e*3+1]=j[1],this.ribbonColor[e*3+2]=j[2];for(let r=0;r<2;r++){let i=r===0?this.ribbonHole0:this.ribbonHole1,a=n.holes[r];if(a&&n.headMode===1&&n.age>=a.at&&n.age<=a.at+a.dur){let r=t((n.age-a.at)/a.dur,0,1),o=r<.72?Math.sin(r/.72*(X*.5)):1-Z(.72,1,r)*.15;i[e*4+0]=a.s0,i[e*4+1]=a.u0,i[e*4+2]=a.maxRs*o,i[e*4+3]=a.maxRu*o}else i[e*4+0]=0,i[e*4+1]=0,i[e*4+2]=0,i[e*4+3]=0}let M=i?e+16:e,N=(e,t,n,r,a,u,d)=>{let f=i?e:o+e*c,p=i?t:s+t*l;f<_&&(_=f),f>y&&(y=f),p<v&&(v=p),p>b&&(b=p),m[h++]=e,m[h++]=t,m[h++]=n,m[h++]=r,m[h++]=a,m[h++]=u,m[h++]=d,m[h++]=M},ee=n.headMode===1?O:71;for(let e=0;e<=ee;e++){let t=this._sx[e],n=this._sy[e],r=this._sz[e],i=this._ss[e],a=this._shwSmooth[e],o=a*u,s=a+Math.min(p,Math.max(.15*p,.92*this._rcurv[e]-a)),c=s*u,l=this._nx[e],d=this._ny[e],f=t-l*s,g=n-d*s,_=t+l*s,v=n+d*s;if(e===0&&h>0){for(let e=0;e<8;e++)m[h+e]=m[h-8+e];h+=8,N(f,g,r,i,-c,o,0)}N(f,g,r,i,-c,o,0),N(_,v,r,i,c,o,0)}if(n.headMode===1&&A>.25){let e=this._sx[O],t=this._sy[O],n=this._sz[O],r=this._tx[O],i=this._ty[O],a=-i,o=r,s=this._shwSmooth[O]+p,c=s*u,l=k+3,f=l*d,m=e+r*f,h=t+i*f;N(m-a*s,h-o*s,n,1,-c,A,l),N(m+a*s,h+o*s,n,1,c,A,l)}}this.vertCount=h/8;let S=0;for(let e=0;e<48;e++){let n=this.particles[e];if(!n.active)continue;let i=n.space===`world`,a=t(n.age/Math.max(.05,n.dur),0,1),u,p,m,h,g,x;if(i)g=n.x,x=n.y;else{let e=1+.065*t(n.z,-1.6,1.8);g=n.x*e,x=n.y*e}if(n.shapeKind===3){let e=n.expandRate??10,r=e>=9?1-2**(-e*Math.min(1,a*1.42)):(1-2**(-e*a))/(1-2**-e),i=n.rStartCss+(n.rEndCss-n.rStartCss)*r,o=Z(0,.035,a)*(1-Z(.72,1,a));if(o<.01)continue;u=i*f,p=n.thickCss*f*o;let s=Z(n.tearStart??.34,.96,a),c=t(n.aspect??.48,.18,.995);m=Math.round(s*1e3)*2+c,h=(u+p*1.6+8)*d}else{let e;if(e=n.aiLoop?Z(0,.18,n.age)*(.86+.14*Math.sin(n.age*4.2+(n.orbit?.phase0||0))):n.noFade?1-Z(.72,1,a):n.shapeKind===1?a<.16?Math.sin(a/.16*(X*.5))*1.12:a<.28?1.12-.12*((a-.16)/.12):1-Z(.55,1,a):Z(0,.08,a)*(1-Z(.62,1,a)),e<.01)continue;let r=t(n.z/Math.max(1,Math.hypot(n.x,n.y,n.z)),-1,1),o=i?1:1+.22*r;if(u=n.radiusCss*f*e*o,p=0,n.shapeKind===0){let e=1-Z(0,.16,n.age);p=u*n.tailRatio*e}else n.shapeKind===2&&(p=u*n.tailRatio);m=n.aux,h=(u+Math.max(u*Math.max(1,n.aux),p)+6)*d}if(i)this.hasFrontParticles=!0;else{let e=Math.hypot(g/r[0],x/r[1]);n.z<0&&e<=1.24&&(this.hasBackParticles=!0),(n.z>=-.02||e>1.2)&&(this.hasFrontParticles=!0)}let C=i?g:o+g*c,w=i?x:s+x*l,T=i?h:h*Math.max(c,l);C-T<_&&(_=C-T),C+T>y&&(y=C+T),w-T<v&&(v=w-T),w+T>b&&(b=w+T),this.instPos[S*4+0]=g,this.instPos[S*4+1]=x,this.instPos[S*4+2]=n.z,this.instPos[S*4+3]=n.angle,this.instGeo[S*4+0]=u,this.instGeo[S*4+1]=p,this.instGeo[S*4+2]=i?n.shapeKind+16:n.shapeKind,this.instGeo[S*4+3]=m;let E=n.skinFx&&n.color?n.color:this.baseColor;this.instColor[S*3+0]=E[0],this.instColor[S*3+1]=E[1],this.instColor[S*3+2]=E[2],S++}this.particleCount=S,_<=y&&v<=b?(this.bounds[0]=_,this.bounds[1]=v,this.bounds[2]=y,this.bounds[3]=b):this.bounds[0]=this.bounds[1]=this.bounds[2]=this.bounds[3]=0}};let lt=Object.freeze([`classic`,`aurora`,`mint_sky`,`amber_gold`]),ut=Object.freeze({classic:Object.freeze({id:`classic`,index:0,name:`极光经典`,en:`Borealis Classic`,swatch:`linear-gradient(135deg, #456bd1 0%, #bba9f6 54%, #a0edf2 100%)`,legend:Object.freeze([Object.freeze({zh:`钴蓝琉璃`,en:`Cobalt`,dot:`#456bd1`}),Object.freeze({zh:`薰衣云缎`,en:`Lavender`,dot:`#bba9f6`}),Object.freeze({zh:`冰青丝带`,en:`Ice mint`,dot:`#a0edf2`}),Object.freeze({zh:`微砂琉璃`,en:`Soft glass`,dot:`transparent`})]),optics:Object.freeze({absorption:Object.freeze([.8,.5,.21]),liquidBase:Object.freeze([.045,.095,.34]),velvetPrimary:`Lavender`,velvetSecondary:`Ice mint`}),fxColors:Object.freeze({primary:Object.freeze([.33,.52,1]),secondary:Object.freeze([.71,.64,1]),crest:Object.freeze([.55,.94,1])})}),aurora:Object.freeze({id:`aurora`,index:1,name:`星夜极光`,en:`Gemini Aurora`,swatch:`linear-gradient(135deg, #6254df 0%, #ca89ff 54%, #a8b4ff 100%)`,legend:Object.freeze([Object.freeze({zh:`电光靛蓝`,en:`Indigo`,dot:`#6254df`}),Object.freeze({zh:`樱紫云缎`,en:`Violet silk`,dot:`#ca89ff`}),Object.freeze({zh:`星雾冰紫`,en:`Starry mist`,dot:`#a8b4ff`}),Object.freeze({zh:`微砂琉璃`,en:`Soft glass`,dot:`transparent`})]),optics:Object.freeze({absorption:Object.freeze([.48,.78,.21]),liquidBase:Object.freeze([.115,.058,.365]),velvetPrimary:`Violet silk`,velvetSecondary:`Starry mist`}),fxColors:Object.freeze({primary:Object.freeze([.54,.46,1]),secondary:Object.freeze([.86,.58,1]),crest:Object.freeze([.68,.74,1])})}),mint_sky:Object.freeze({id:`mint_sky`,index:2,name:`翡翠晴空`,en:`Pixel Mint & Sky`,swatch:`linear-gradient(135deg, #15aab7 0%, #94dce5 54%, #fff9e9 100%)`,legend:Object.freeze([Object.freeze({zh:`晴海琉璃`,en:`Sea glass`,dot:`#15aab7`}),Object.freeze({zh:`湖青云缎`,en:`Aqua silk`,dot:`#94dce5`}),Object.freeze({zh:`月白丝带`,en:`Pearl white`,dot:`#fff9e9`}),Object.freeze({zh:`微砂琉璃`,en:`Soft glass`,dot:`transparent`})]),optics:Object.freeze({absorption:Object.freeze([.86,.29,.27]),liquidBase:Object.freeze([.022,.255,.305]),velvetPrimary:`Aqua silk`,velvetSecondary:`Pearl white`}),fxColors:Object.freeze({primary:Object.freeze([.09,.83,.87]),secondary:Object.freeze([.59,.94,1]),crest:Object.freeze([.94,1,.91])})}),amber_gold:Object.freeze({id:`amber_gold`,index:3,name:`晨曦琥珀金`,en:`Solar Amber & Honey Gold`,swatch:`linear-gradient(135deg, #d88123 0%, #f6cc84 56%, #fff6dc 100%)`,legend:Object.freeze([Object.freeze({zh:`蜜金琥珀`,en:`Amber`,dot:`#d88123`}),Object.freeze({zh:`香槟云缎`,en:`Champagne`,dot:`#f6cc84`}),Object.freeze({zh:`象牙丝带`,en:`Cream silk`,dot:`#fff6dc`}),Object.freeze({zh:`微砂琉璃`,en:`Soft glass`,dot:`transparent`})]),optics:Object.freeze({absorption:Object.freeze([.19,.52,1.06]),liquidBase:Object.freeze([.54,.205,.032]),velvetPrimary:`Champagne`,velvetSecondary:`Cream silk`}),fxColors:Object.freeze({primary:Object.freeze([1,.68,.16]),secondary:Object.freeze([1,.84,.52]),crest:Object.freeze([1,.95,.76])})})}),dt=.024;function ft(){try{return typeof globalThis<`u`&&globalThis.localStorage?globalThis.localStorage:null}catch{return null}}function pt(e){let n=t(e,0,1),r=n*n*(3-2*n),i=n*n*n*(n*(6*n-15)+10);return .55*r+.45*i}var mt=class{constructor({storageKey:e=`borealis.skin.v1`,storage:t=null,duration:n=1.28}={}){this.storageKey=e,this.storage=t===null?ft():t,this.duration=Math.max(.05,Number(n)||1.28);let r=`classic`;try{let e=this.storage?.getItem?.(this.storageKey);e&&Object.prototype.hasOwnProperty.call(ut,e)&&(r=e)}catch{r=`classic`}this.id=r,this.fromId=r,this.toId=r,this.fromIdx=ut[r].index,this.toIdx=ut[r].index,this.rawProg=1,this.prog=1,this.active=!1,this.breathBoost=0,this.surge=0,this._manualProg=!1}select(e,{instant:t=!1,reduced:n=!1,persist:r=!0}={}){if(!Object.prototype.hasOwnProperty.call(ut,e))return!1;if(this._manualProg=!1,r)try{this.storage?.setItem?.(this.storageKey,e)}catch{}let i=ut[e].index;return t||n?(this.id=e,this.fromId=e,this.toId=e,this.fromIdx=i,this.toIdx=i,this.rawProg=1,this.prog=1,this.active=!1,this.breathBoost=0,this.surge=0,!0):e===this.toId?(this.id=e,!0):(this.fromId=this.toId,this.fromIdx=this.toIdx,this.toId=e,this.toIdx=i,this.id=e,this.rawProg=0,this.prog=0,this.active=this.fromIdx!==this.toIdx,this.breathBoost=0,this.surge=0,!0)}setProgress(e,n,r){if(!Object.prototype.hasOwnProperty.call(ut,e)||!Object.prototype.hasOwnProperty.call(ut,n))return null;let i=t(Number(r)||0,0,1);this.fromId=e,this.toId=n,this.id=n,this.fromIdx=ut[e].index,this.toIdx=ut[n].index,this.rawProg=i,this.prog=i,this.active=this.fromIdx!==this.toIdx&&i>0&&i<1;let a=this.active?Math.sin(Math.PI*i):0;return this.breathBoost=dt*a,this.surge=this.active?a**1.25:0,this._manualProg=!0,this.snapshot()}step(e,n=!1){if(this._manualProg)return this.snapshot();if(!this.active)return this.breathBoost=0,this.surge=0,this.snapshot();if(n)return this.fromId=this.toId,this.fromIdx=this.toIdx,this.rawProg=1,this.prog=1,this.active=!1,this.breathBoost=0,this.surge=0,this.snapshot();this.rawProg=t(this.rawProg+Math.max(0,e)/this.duration,0,1),this.prog=pt(this.rawProg);let r=Math.sin(Math.PI*this.rawProg);return this.breathBoost=dt*r,this.surge=Math.max(0,r)**1.25,this.rawProg>=1&&(this.fromId=this.toId,this.fromIdx=this.toIdx,this.prog=1,this.active=!1,this.breathBoost=0,this.surge=0),this.snapshot()}snapshot(){return{id:this.id,fromId:this.fromId,toId:this.toId,fromIdx:this.fromIdx,toIdx:this.toIdx,prog:this.prog,active:this.active,breathBoost:this.breathBoost,surge:this.surge}}};let ht=new Set([`idle`,`wake`,`listening`,`thinking`,`speaking`]);var gt=class{constructor(e=Math.random){this.rng=e,this.mode=`idle`,this.level=0,this.rawLevel=0,this.syllablePulse=!1,this.syllableStrength=0,this.inPause=!1,this.externalLevel=null,this.micEnabled=!1,this.micError=null,this._stream=null,this._audioCtx=null,this._analyser=null,this._timeBuf=null,this._micToken=0,this.reset()}reset(){this.t=0,this.level=0,this.rawLevel=0,this.syllablePulse=!1,this.syllableStrength=0,this.inPause=!1,this._prevExtLevel=0,this._lastPulseAt=-10,this._phrase=[],this._phraseEndAt=0,this._pauseEndAt=0}setMode(e){if(!ht.has(e))return this.mode;let t=e!==this.mode;return this.mode=e,this.syllablePulse=!1,this.syllableStrength=0,t&&(this._phrase=[],this._phraseEndAt=this.t,this._pauseEndAt=this.t,this.inPause=!1,(e===`speaking`||e===`listening`)&&this._buildPhrase(this.t+.04,e)),this.mode}setExternalLevel(e){if(e==null)return this.externalLevel=null,null;let n=Number(e);return Number.isFinite(n)?(this.externalLevel=t(n,0,1),this.externalLevel):(this.externalLevel=null,null)}async enableMic(e){let t=++this._micToken;if(!e)return this._teardownMic(),this.micEnabled=!1,this.micError=null,{ok:!0,enabled:!1,reason:null};let n=typeof navigator<`u`?navigator:null,r=typeof globalThis<`u`?globalThis.AudioContext||globalThis.webkitAudioContext:null;if(!n?.mediaDevices?.getUserMedia||!r)return this._teardownMic(),this.micEnabled=!1,this.micError=`unsupported`,{ok:!1,enabled:!1,reason:`unsupported`};try{let e=await n.mediaDevices.getUserMedia({audio:{echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0}});if(t!==this._micToken){try{e.getTracks().forEach(e=>e.stop())}catch{}return{ok:!1,enabled:!1,reason:`cancelled`}}let i=new r;i.state===`suspended`&&typeof i.resume==`function`&&await i.resume().catch(()=>{});let a=i.createMediaStreamSource(e),o=i.createAnalyser();return o.fftSize=512,o.smoothingTimeConstant=.65,a.connect(o),this._teardownMic(),this._stream=e,this._audioCtx=i,this._analyser=o,this._timeBuf=new Uint8Array(o.fftSize),this.micEnabled=!0,this.micError=null,{ok:!0,enabled:!0,reason:null}}catch(e){this._teardownMic(),this.micEnabled=!1;let t=e?.name||`permission_denied`;return this.micError=t,{ok:!1,enabled:!1,reason:t}}}_teardownMic(){if(this._stream)try{this._stream.getTracks().forEach(e=>e.stop())}catch{}if(this._audioCtx)try{this._audioCtx.close?.()}catch{}this._stream=null,this._audioCtx=null,this._analyser=null,this._timeBuf=null}_readMicLevel(){if(!this.micEnabled||!this._analyser||!this._timeBuf)return null;try{this._analyser.getByteTimeDomainData(this._timeBuf);let e=0,n=this._timeBuf;for(let t=0;t<n.length;t++){let r=(n[t]-128)/128;e+=r*r}let r=Math.sqrt(e/Math.max(1,n.length));return t((r-.014)*5.6,0,1)}catch{return null}}_buildPhrase(e,n){let r=n===`speaking`,i=r?4+Math.floor(this.rng()*4):3+Math.floor(this.rng()*4),a=Math.min(i-1,Math.floor(this.rng()*i)),o=i>=5?(a+2+Math.floor(this.rng()*2))%i:-1,s=[],c=e;for(let e=0;e<i;e++){let n=r?.14+this.rng()*.11:.16+this.rng()*.13,i=n*(.32+this.rng()*.1),l=e===a||e===o||e===0&&r,u=r?l?.72+this.rng()*.26:.36+this.rng()*.28:l?.62+this.rng()*.3:.28+this.rng()*.28;s.push({center:c+n*.48,sigma:i,amp:t(u,.2,.98),fired:!1}),c+=n*(.86+this.rng()*.28)}let l=r?.35+this.rng()*.2:.42+this.rng()*.3;this._phrase=s,this._phraseEndAt=c+.04,this._pauseEndAt=this._phraseEndAt+l}step(e,n=!1){let r=Math.max(0,e);if(this.t+=r,this.syllablePulse=!1,this.syllableStrength=0,n||this.mode===`idle`||this.mode===`thinking`||this.mode===`wake`){this.inPause=!1,this.rawLevel=0;let e=1-Math.exp(-r/.055);return this.level+=(0-this.level)*e,this.level<1e-4&&(this.level=0),this._prevExtLevel=this.level,this.level}if(this.externalLevel!==null){let e=this.externalLevel;this.rawLevel=e,this.inPause=e<.12;let n=e>this.level?.028:.075;this.level+=(e-this.level)*(1-Math.exp(-r/n));let i=e-this._prevExtLevel;return this.mode===`speaking`&&e>=.45&&(i>=.14||this._prevExtLevel<.45)&&this.t-this._lastPulseAt>=.2&&(this.syllablePulse=!0,this.syllableStrength=t(e,.45,1),this._lastPulseAt=this.t),this._prevExtLevel=e,this.level}if(this.mode===`listening`&&this.micEnabled){let e=this._readMicLevel();if(e!==null){this.rawLevel=e,this.inPause=e<.08;let t=e>this.level?.032:.085;return this.level+=(e-this.level)*(1-Math.exp(-r/t)),this.level}}(this.t>=this._pauseEndAt||this._phrase.length===0)&&this._buildPhrase(this.t+.02,this.mode);let i=this.t>=this._phraseEndAt&&this.t<this._pauseEndAt;this.inPause=i;let a=0;for(let e=0;e<this._phrase.length;e++){let t=this._phrase[e],n=(this.t-t.center)/Math.max(.02,t.sigma);n>-3.5&&n<3.5&&(a+=t.amp*Math.exp(-.5*n*n)),this.mode===`speaking`&&!t.fired&&this.t>=t.center-t.sigma*.35&&t.amp>=.46&&this.t-this._lastPulseAt>=.19&&(t.fired=!0,this.syllablePulse=!0,this.syllableStrength=t.amp,this._lastPulseAt=this.t)}let o=i?.015*(.5+.5*Math.sin(this.t*3.1)):.035*Math.sin(this.t*17.3+.7*Math.sin(this.t*5.9)),s=t(a+o,0,1);this.rawLevel=s;let c=s>this.level?.034:.072;return this.level+=(s-this.level)*(1-Math.exp(-r/c)),this.level}};let _t=Object.freeze([`idle`,`wake`,`listening`,`thinking`,`speaking`]),vt=1/120,yt=(e,t)=>s(e)>t?i(c(e),t):e,bt=(e,t)=>-Math.expm1(-e/t);function xt(e,t,n){let r=i(p(d(t,u(e))),n);return[c(d(f(r),e)),r]}var St=class{constructor(e=Math.random){this.face=new Ie(e),this.choreo=new Xe,this.whip=new ct(e),this.skin=new mt,this.voice=new gt(e),this.reduced=!1,this.energyHint=.8,this.orbCssW=600,this.captureMode=!1,this.canvasMotion=!0,this.reset()}reset(e=l()){this.base=this.shell=e,this.film=[...e],this.layers=me.map(t=>({q:[...e],w:[0,0,0],tau:t,lag:[0,0,0]})),this.deepTravel=this.waterTravel=this.travel=this.stir=this.press=this.pressDrive=0,this.t=this.at=0,this.mode=`idle`,this.dragging=!1,this.hover=[0,0,0],this.pulses=[],this.com=[0,0,0],this.spin=[0,0,0],this.coastRest=null,this.face.reset(),this.choreo.reset(),this.whip.reset(),this.voice.reset(),this.voice.setMode(`idle`),this.aiMode=`idle`,this.aiModeAt=0,this.conversationDemo=!1,this.conversationStage=-1,this.conversationStart=0,this._aiPose={posY:0,zoomBoost:1,pitch:0,yaw:0,roll:0},this.stage=-1,this.stageTime=0,this.showing=!1,this.showMode=`show`,this.phase=``}setSkin(e,t={}){return this.skin.select(e,{...t,reduced:this.reduced})}setSkinProgress(e,t,n){return this.skin.setProgress(e,t,n)}setWhipTintRgb(e){this.whip.setBaseColor(e)}stopConversationDemo(){this.conversationDemo=!1,this.conversationStage=-1,this.phase&&this.phase.startsWith(`对话闭环`)&&(this.phase=``)}setAiMode(e,{fromDemo:t=!1}={}){return _t.includes(e)&&(!t&&this.conversationDemo&&this.stopConversationDemo(),e!==`idle`&&(this.showing=!1,this.mode=`idle`,this.spin=[0,0,0],this.coastRest=null,this.choreo.stop(),this.face.pinnedMood=null,this.face.showSleep=!1),this.aiMode=e,this.aiModeAt=this.t,this.voice.setMode(e),this.whip.setExternalMode(e),e===`wake`&&!this.reduced&&this.face.blinkNow(this.t+.14,!1,!1,`single`)),this.aiMode}runConversationDemo(){return!this.reduced&&(this.showing=!1,this.mode=`idle`,this.spin=[0,0,0],this.coastRest=null,this.choreo.stop(),this.face.pinnedMood=null,this.face.showSleep=!1,this.conversationDemo=!0,this.conversationStage=-1,this.conversationStart=this.t,this.cueConversationDemo(),!0)}cueConversationDemo(){let e=this.t-this.conversationStart,t=[{at:0,mode:`wake`,label:`对话闭环 · 唤醒应答`},{at:1.3,mode:`listening`,label:`对话闭环 · 专注倾听`},{at:4.3,mode:`thinking`,label:`对话闭环 · 深度思考`},{at:7.1,mode:`speaking`,label:`对话闭环 · 自然说话`},{at:10.7,mode:`idle`,label:``,done:!0}],n=t.findLastIndex(t=>t.at<=e);if(n<0||n===this.conversationStage)return;this.conversationStage=n;let r=t[n];r.done?(this.conversationDemo=!1,this.conversationStage=-1,this.phase=``,this.setAiMode(`idle`,{fromDemo:!0})):(this.phase=r.label,this.setAiMode(r.mode,{fromDemo:!0}))}interrupt(){this.conversationDemo&&(this.stopConversationDemo(),this.setAiMode(`idle`,{fromDemo:!0})),this.showing=!1,this.showMode=`show`,this.mode=`idle`,this.spin=[0,0,0],this.coastRest=null,this.choreo.stop(),this.face.touch(this.t)}playAction(e,{autonomous:t=!1,onWhipCue:n=null,fromRotYPR:r=null,preserveAiMode:i=!1}={}){return this.reduced||!Ye[e]?!1:(t||(i||(this.conversationDemo&&this.stopConversationDemo(),this.aiMode!==`idle`&&this.setAiMode(`idle`,{fromDemo:!0})),this.showing=!1,this.mode=`idle`,this.spin=[0,0,0],this.coastRest=null,this.face.pinnedMood=null,this.face.touch(this.t)),this.choreo.play(e,this.t,{autonomous:t,onWhipCue:n,fromRotYPR:r}))}stopAutonomousAction(){return this.choreo.stopAutonomous()}gracefulStopAutonomousAction(e=.28){return this.choreo.gracefulStopAutonomous(this.t,e)}turn(e){this.interrupt(),this.base=c(d(f(e),this.base))}release(e,{allowAlarm:n=!0}={}){this.dragging=!1;let r=s(e);this.reduced||r<.33||(this.spin=yt(e,9),this.coastRest=null,this.mode=`fling`,this.at=0,n&&r>=7.2&&this.face.alarm(this.t,e[1]||e[0]),r>2.2&&(this.whip.triggerCentrifugalFling(e,t(r/3,.85,1.35)),this.whip.flingCooldown=.48))}action(e){if(this.interrupt(),this.reduced){if((e===`tour`||e===`brake`)&&this.turn([0,e===`tour`?Math.PI/4:.24,0]),e===`show`||e===`theater`||e===`grand_tour`){let t=e===`grand_tour`?je:e===`theater`?Ae:[`calm`,`curious`,`happy`,`surprised`,`sleepy`];this.stage=(this.stage+1)%t.length,this.face.directed=t[this.stage],this.face.step(this.t,vt,[0,0,0],!0,null,this.energyHint,this.shell)}this.phase=`减弱动态`}else e===`show`||e===`theater`||e===`grand_tour`?(this.showing=!0,this.showMode=e,this.stage=-1,this.stageTime=0,this.showStart=this.t,this.showPose=[...this.base]):Ye[e]?this.playAction(e):this.drive(e)}drive(e){this.mode=e,this.at=0,this.start=[...this.base],this.coastRest=null,this.spin=[0,0,0]}poke(e,t=1,n=null){this.face.touch(this.t),this.reduced||(n||(this.face.happy(this.t),this.pressDrive=Math.min(1,this.pressDrive+t)),this.pulses.push({n:m(u(this.shell),c(e)),t:this.t,strength:t,dir:n?m(u(this.shell),c(n)):null}),this.pulses.length>4&&this.pulses.shift(),n||this.whip.triggerPokeSnap(e,t,null))}reducedMotion(e){if(this.reduced=e,this.whip.setReduced(e),e){this.interrupt(),this.setAiMode(`idle`),this.skin.step(0,!0),this._aiPose={posY:0,zoomBoost:1,pitch:0,yaw:0,roll:0},this.dragging=!1,this.hover=[0,0,0],this.pulses=[],this.com=[0,0,0],this.film=[...this.base],this.deepTravel=this.waterTravel=this.travel=this.stir=this.press=this.pressDrive=0,this.face.reset(),this.choreo.reset(),this.shell=this.base;for(let e of this.layers)e.q=this.base,e.lag=e.w=[0,0,0]}}cue(){let e=this.t-this.showStart,t=[0,.55,1.1,2.1,3.3,4.1,5.75,7.05,8].findLastIndex(t=>t<=e);t!==this.stage&&(this.stage=t,this.phase=[`静候`,`眨眼`,`追视`,`轻戳`,`拂绒`,`急停`,`困倦`,`唤醒`,`归位`][t],t===1&&this.face.blinkNow(this.t,!0),t===2&&this.face.aim(this.t,[.78,.31,.53]),t===3&&(this.face.aim(this.t,null),this.poke([-.3,.08,.95])),t===4&&(this.poke([-.46,.14,.88],1,[.84,.32,.39]),this.coastRest=c(d(f([0,-1.28,0]),this.showPose))),t===5&&this.drive(`brake`),t===6&&(this.face.showSleep=!0),t===7&&(this.face.touch(this.t),this.face.blinkNow(this.t)),t===8&&(this.showing=!1,this.mode=`idle`,this.phase=``,this.coastRest=this.showPose,this.spin=[0,0,0]))}cueTheater(){let e=this.t-this.showStart,t=[0,.7,1.8,3,4.3,5.6,6.9,8.2,9.6,11.2,12.8,14.3,15.6].findLastIndex(t=>t<=e);t!==this.stage&&(this.stage=t,this.phase=[`静息弹性眨眼`,`球面快扫`,`好奇歪头`,`开心弯月跳`,`单眼 Wink`,`凝思远望`,`戳眼惊弹`,`起疑斜瞄`,`害羞躲闪`,`困倦小憩`,`急停眩晕甩头`,`惊醒眨眼`,`归位`][t],t===0&&this.face.blinkNow(this.t,!0,!0),t===1&&this.face.aimViewport(this.t,-1.35,.25,5),t===2&&(this.face.aimViewport(this.t,.9,.2,3),this.face.setExpression(this.t,`curious`,{pin:!0})),t===3&&(this.face.aimViewport(this.t,null,null),this.poke([-.24,.08,.96])),t===4&&this.face.wink(this.t),t===5&&this.face.setExpression(this.t,`thinking`,{pin:!0}),t===6&&this.face.pokeEye(this.t,0),t===7&&this.face.setExpression(this.t,`suspicious`,{pin:!0}),t===8&&this.face.setExpression(this.t,`shy`,{pin:!0}),t===9&&this.face.setExpression(this.t,`sleepy`,{pin:!0}),t===10&&(this.face.pinnedMood=null,this.coastRest=null,this.drive(`brake`)),t===11&&(this.face.setExpression(this.t,`calm`,{pin:!1}),this.face.blinkNow(this.t,!0,!1)),t===12&&(this.showing=!1,this.showMode=`show`,this.mode=`idle`,this.phase=``,this.face.pinnedMood=null,this.face.aimViewport(this.t,null,null),this.coastRest=this.showPose,this.spin=[0,0,0]))}cueGrandTour(){let e=this.t-this.showStart,t=[{at:0,label:`360° 空中空翻`,action:`backflip`},{at:2.25,label:`贴脸好奇偷看`,action:`peek_zoom`},{at:5.2,label:`可爱打喷嚏`,action:`sneeze`},{at:7.75,label:`害羞侧转偷瞄`,action:`shy_hide`},{at:10.5,label:`灵光一闪`,action:`eureka`},{at:13.25,label:`剧烈摇头`,action:`shake_no`},{at:15,label:`双击点头`,action:`nod_yes`},{at:16.65,label:`晕转螺旋甩头`,action:`dizzy_spin`},{at:19,label:`得意自信棱星`,expr:`diamond`},{at:20.3,label:`归位`,done:!0}],n=t.findLastIndex(t=>t.at<=e);if(n===this.stage||n<0)return;this.stage=n;let r=t[n];this.phase=r.label,r.done?(this.showing=!1,this.showMode=`show`,this.mode=`idle`,this.phase=``,this.face.pinnedMood=null,this.choreo.stop(),this.coastRest=this.showPose,this.spin=[0,0,0]):r.action?(this.face.pinnedMood=null,this.choreo.play(r.action,this.t)):r.expr&&(this.choreo.stop(),this.face.setExpression(this.t,r.expr,{pin:!0}))}get scale(){let e=Math.exp(-.067*this.press),t=1/Math.sqrt(e);return[t,e,t]}get renderScale(){if(this.reduced)return[1,1,1];let e=Math.exp(-.067*this.press),n=this.face.scale[1],r=t(e*n,.87,T),i=1/Math.sqrt(r);return[i,r,i]}getStagePose(){if(this.captureMode&&!this.canvasMotion)return{tx:0,ty:0,zb:1,cssSx:1,cssSy:1,shakeX:0,shakeY:0,orbStageX:0,orbStageY:0,orbScaleX:1,orbScaleY:1};let e=this.captureMode?0:this.face.float[0].x,t=this.captureMode?0:this.face.float[1].x,n=e+(this.choreo.posOffset[0]||0),r=t+(this.choreo.posOffset[1]||0)+(this._aiPose?.posY||0),i=(this.choreo.zoomBoost||1)*(this._aiPose?.zoomBoost||1)*(1+(this.skin?.breathBoost||0)),a=this.choreo.cssSquash?this.choreo.cssSquash[0]:1,o=this.choreo.cssSquash?this.choreo.cssSquash[1]:1,s=this.choreo.shakeOffset?this.choreo.shakeOffset[0]:0,c=this.choreo.shakeOffset?this.choreo.shakeOffset[1]:0,l=Math.max(1,(this.orbCssW||600)*.5*.785);return{tx:n,ty:r,zb:i,cssSx:a,cssSy:o,shakeX:s,shakeY:c,orbStageX:n/l,orbStageY:-r/l,orbScaleX:i*a,orbScaleY:i*o}}_stepAiPose(e){let n=this._aiPose;if(this.reduced||this.aiMode===`idle`){let t=bt(e,.08);n.posY+=(0-n.posY)*t,n.zoomBoost+=(1-n.zoomBoost)*t,n.pitch+=(0-n.pitch)*t,n.yaw+=(0-n.yaw)*t,n.roll+=(0-n.roll)*t,Math.abs(n.posY)<1e-4&&(n.posY=0),Math.abs(n.zoomBoost-1)<1e-5&&(n.zoomBoost=1),Math.abs(n.pitch)<1e-5&&(n.pitch=0),Math.abs(n.yaw)<1e-5&&(n.yaw=0),Math.abs(n.roll)<1e-5&&(n.roll=0);return}let r=Math.max(0,this.t-this.aiModeAt),i=this.voice.level,a=0,o=1,s=0,c=0,l=0;if(this.aiMode===`wake`){let e=Math.sin(t(r/.24,0,1)*Math.PI)*Math.exp(-r*2.2),n=-.14*Math.sin(t(r/.3,0,1)*Math.PI)+.08*Math.sin(t((r-.18)/.34,0,1)*Math.PI);a=-10*e,o=1+.03*Math.sin(t(r/.38,0,1)*Math.PI),s=n}else this.aiMode===`listening`?(o=1.045+.012*i,a=-3.2*i,s=.045,l=.065*Math.sin(r*.9)):this.aiMode===`thinking`?(s=-.22+.025*Math.sin(r*1.1),c=.14*Math.sin(r*.72),l=-.08+.04*Math.cos(r*.85),a=-3.4*(.5+.5*Math.sin(r*1.3)),o=1):this.aiMode===`speaking`&&(o=1+.025*i,a=-5.5*i,s=-.055*i+.045*Math.sin(r*3.8)*i,l=.055*Math.sin(r*1.6)*(.3+.7*i));let u=bt(e,this.aiMode===`wake`?.04:.085);n.posY+=(a-n.posY)*u,n.zoomBoost+=(o-n.zoomBoost)*u,n.pitch+=(s-n.pitch)*u,n.yaw+=(c-n.yaw)*u,n.roll+=(l-n.roll)*u}step(a=vt){this.t+=a,this.at+=a,this.skin.step(a,this.reduced),this.conversationDemo?this.cueConversationDemo():this.aiMode===`wake`&&this.t-this.aiModeAt>=1.3&&this.setAiMode(`idle`,{fromDemo:!0}),this.voice.step(a,this.reduced),this._stepAiPose(a),this.showing&&(this.showMode===`grand_tour`?this.cueGrandTour():this.showMode===`theater`?this.cueTheater():this.cue());let o=this.mode;if(o===`brake`||o===`tour`){let n=t(this.at/(o===`brake`?.48:12),0,1),r=o===`brake`?1.28*n*n*(2-n):e*n;this.base=c(d(f([0,r,0]),this.start)),o===`brake`&&this.at>=.48&&this.at-a<.48&&this.face.alarm(this.t),this.at>(o===`brake`?2.85:12)&&(this.mode=`idle`)}else if(o===`fling`){let e=bt(a,.245);this.base=c(d(f(i(this.spin,.245*e)),this.base)),this.spin=i(this.spin,1-e),s(this.spin)<4e-4&&(this.spin=[0,0,0],this.mode=`idle`)}else this.coastRest&&([this.base]=xt(this.base,this.coastRest,bt(a,.16)),s(p(d(this.coastRest,u(this.base))))<5e-5&&(this.base=this.coastRest,this.coastRest=null,this.spin=[0,0,0]));this.shell=c(d(f(this.reduced?[0,0,0]:this.hover),this.base)),[this.film]=xt(this.film,this.shell,bt(a,.032));for(let e of this.layers){if(this.reduced){e.q=[...this.shell],e.w=e.lag=[0,0,0];continue}let[t,n]=xt(e.q,this.film,bt(a,e.tau));e.q=t,e.w=i(n,1/a),e.lag=p(d(this.shell,u(t)))}let l=this.layers[3].lag,m=yt([.115*l[1],-.113*l[0],.035*l[2]],.105);this.com=n(this.com,i(r(m,this.com),bt(a,.115)));let h=this.choreo.step(this.t,a,this.reduced);if(!this.reduced){let e=h?h.velvetImpulse*.65:0;this.stir+=(Math.min(1,s(this.layers[1].w)*.34+e)-this.stir)*bt(a,.25);let t=this.skin?.surge||0,n=t>.001?1+2.5*t:1,r=a*.74*(.024+.011*this.stir);this.travel=(this.travel+r)%1,this.waterTravel=(this.waterTravel+r*n)%1,this.deepTravel=(this.deepTravel+1-a*.74*(.015+.0045*this.stir)*n)%1,this.pressDrive*=Math.exp(-a/.13),this.press+=(this.pressDrive-this.press)*bt(a,.052)}let g=this.aiMode===`idle`?null:{mode:this.aiMode,age:Math.max(0,this.t-this.aiModeAt),voiceLevel:this.voice.level,pitch:this._aiPose.pitch,yaw:this._aiPose.yaw,roll:this._aiPose.roll};this.face.step(this.t,a,this.layers[1].lag,this.reduced,h,this.energyHint,this.shell,g);let _=this.getStagePose();this.whip.step(a,{w:this.layers[0].w,mode:this.mode,modeAt:this.at,actionName:this.choreo.active,actionAge:this.choreo.active?Math.max(0,this.t-this.choreo.startedAt):0,whipCue:h?.whipCue||null,showing:this.showing,dragging:this.dragging,suppressSpinWhip:!this.dragging&&this.mode===`idle`&&!this.showing,orbPose:[_.orbStageX,_.orbStageY,_.orbScaleX,_.orbScaleY],voiceLevel:this.voice.level,syllablePulse:this.voice.syllablePulse,syllableStrength:this.voice.syllableStrength}),this.pulses=this.pulses.filter(e=>this.t-e.t<(e.dir?.93:1.25))}};let Ct=new Set(Je),wt=Object.freeze([{id:`look_three_point`,w:.45},{id:`look_sky_ground`,w:.3},{id:`look_sideback_peek`,w:.15},{id:`look_double_take`,w:.1}]),Tt=Object.freeze([{id:`look_three_point`,w:1.2},{id:`look_double_take`,w:1},{id:`look_sky_ground`,w:1.05},{id:`look_sideback_peek`,w:1.15},{id:`look_twirl_360`,w:.85}]);function Et(e,t,n=null){let r=n?e.filter(e=>e.id!==n):e,i=r.length?r:e,a=i.reduce((e,t)=>e+t.w,0),o=t()*a;for(let e of i)if(o-=e.w,o<=0)return e.id;return i[0].id}var Dt=class{constructor(e=Math.random,t={}){this.rng=e,this.autonomousLook=!!t.autonomousLook,this.dozeRange=Array.isArray(t.dozeRange)&&t.dozeRange.length===2?[t.dozeRange[0],t.dozeRange[1]]:[22,34],this.wakeNapRange=Array.isArray(t.wakeNapRange)&&t.wakeNapRange.length===2?[t.wakeNapRange[0],t.wakeNapRange[1]]:[15,22],this._lastSim=null,this.lastCaughtSnapAt=-100,this.reset(0)}_scheduleIdle(e){let[t,n]=this.dozeRange;this.autonomousLook?(this.nextLookAt=Math.max(e+3.8+this.rng()*3.2,this.manualPoseUntil||-1),this.nextIdleAt=this.nextLookAt,this.nextDozeAt=e+t+this.rng()*(n-t)):(this.nextIdleAt=e+8+this.rng()*10,this.nextDozeAt=e+t+this.rng()*(n-t),this.nextLookAt=1/0),this.didIdlePlay=!1,this.dozedThisSpell=!1,this.wakeAt=1/0,this.lookCountInSpell=0}reset(e=0){this.quiet=e,this.state=`idle`,this.at=0,this.lastStepT=e,this.energy=.8,this.affinity=.35,this.annoyance=0,this.lastIdleChoice=null,this._lastLookChoice=null,this.manualPoseUntil=-1,this.wakeAt=1/0,this.lookCountInSpell=0,this.lastCaughtSnapAt=-100,this._scheduleIdle(e)}setAutonomousLook(e,t=this.lastStepT){let n=!!e;if(this.autonomousLook=n,n)this.nextLookAt=Math.max(t+3.8+this.rng()*3.2,this.manualPoseUntil),this._lastSim?.face&&!this.dozedThisSpell&&(this._lastSim.face.autonomousAwake=!0);else{let e=this._lastSim;e&&e.choreo?.active&&Ct.has(e.choreo.active)&&e.choreo.autonomous&&(e.stopAutonomousAction(),this.state===`idle_act`&&(this.state=`idle`)),e?.face&&(e.face.autonomousAwake=!1),this.nextLookAt=1/0,this.wakeAt=1/0}return this.autonomousLook}onManualPose(e){this.manualPoseUntil=Math.max(this.manualPoseUntil,e+6),this.autonomousLook&&(this.nextLookAt=Math.max(this.nextLookAt,this.manualPoseUntil))}onUserWake(t,n,r={}){let{surprise:i=!0}=r||{},a=t||this._lastSim,o=a?.choreo?.active||null;if(o===`look_caught_snap`)return!1;if(o&&Ct.has(o)){let t=a.choreo.current?.rotYPR||[0,0,0],r=[(t=>((t+Math.PI)%e+e)%e-Math.PI)(t[0]||0),t[1]||0,t[2]||0],o=Math.hypot(r[0],r[1]);return i===!0&&o>=.785&&n-this.lastCaughtSnapAt>=12?(this.lastCaughtSnapAt=n,this.quiet=n,this.state=`idle`,this.at=n,this._scheduleIdle(n),a.playAction(`look_caught_snap`,{autonomous:!1,fromRotYPR:r}),!0):(typeof a.gracefulStopAutonomousAction==`function`?a.gracefulStopAutonomousAction(.28):typeof a.stopAutonomousAction==`function`&&a.stopAutonomousAction(),this.quiet=n,this.state=`idle`,this.at=n,this._scheduleIdle(n),!1)}return!o&&a?.choreo?.fadeOut?(this.quiet=n,this.state=`idle`,this.at=n,this._scheduleIdle(n)):this.input(n,a),a?.face?.showSleep&&a.face.touch(n),!1}input(e,t=null){let n=t||this._lastSim;n&&typeof n.stopAutonomousAction==`function`&&n.stopAutonomousAction(),this.quiet=e,this.state=`idle`,this.at=e,this._scheduleIdle(e)}onPet(e){let n=this.annoyance>.3;return this.affinity=t(this.affinity+.12,0,1),this.annoyance=0,this.energy=t(this.energy+.05,0,1),this.input(e),{forgave:n}}onPlay(e){this.affinity=t(this.affinity+.06,0,1),this.annoyance=t(this.annoyance*.72,0,1),this.energy=t(this.energy+.04,0,1),this.input(e)}onTickle(e){this.affinity=t(this.affinity+.1,0,1),this.annoyance=0,this.energy=t(this.energy+.06,0,1),this.input(e)}onPokeEye(e){return this.annoyance=t(this.annoyance+.32,0,1),this.affinity=t(this.affinity-.04,0,1),this.energy=t(this.energy+.02,0,1),this.input(e),this.annoyance}_pickIdleActivity(){let e=[{id:`chase_bug`,w:1+.9*this.energy},{id:`sneeze`,w:.75},{id:`peek_zoom`,w:.55+1.5*this.affinity},{id:`wink`,w:.45+1.4*this.affinity},{id:`deflate_sigh`,w:this.energy<.45?1.8:.35}],t=e.reduce((e,t)=>e+t.w,0),n=this.rng()*t;for(let t of e)if(n-=t.w,n<=0)return t.id;return`chase_bug`}_pickAutonomousAction(){return this.lookCountInSpell===0?Et(wt,this.rng,this.lastIdleChoice):this.rng()<.68?Et(Tt,this.rng,this.lastIdleChoice):Et([{id:`chase_bug`,w:1+.8*this.energy},{id:`peek_zoom`,w:.65+1.3*this.affinity},{id:`nod_yes`,w:.6+.9*this.affinity},{id:`eureka`,w:.65+.5*this.energy},{id:`wink`,w:.55+1.1*this.affinity},{id:`sneeze`,w:.55},{id:`deflate_sigh`,w:this.energy<.45?1.5:.3}],this.rng,this.lastIdleChoice)}step(e,n,{held:r=!1,still:i=!1}={}){this._lastSim=e;let a=t(n-this.lastStepT,0,.2);this.lastStepT=n;let o=!!(e&&(e.aiMode&&e.aiMode!==`idle`||e.conversationDemo));if(e?.face&&(e.face.autonomousAwake=(this.autonomousLook||o)&&!this.dozedThisSpell&&!i&&!e.reduced,o&&(e.face.showSleep=!1)),!i&&!e.reduced&&a>0&&(this.annoyance=t(this.annoyance*Math.exp(-a/18),0,1),Math.max(0,n-this.quiet)>8&&!r&&!o&&(this.energy=t(this.energy-.006*a,.15,1)),e.energyHint=this.energy),i||e.reduced||r||e.showing||e.mode!==`idle`||o)return this.quiet=n,(this.state===`idle_act`||this.state===`dozing`)&&e.stopAutonomousAction(),this.state!==`idle`&&(this.state=`idle`),this._scheduleIdle(n),this.state;let s=m(e.base,ie),c=s[2];if(this.state===`idle`&&c<-.25&&n-this.quiet>=3.5)return e.face.peek(n,s[0]),this.state=`glance`,this.at=n,this.state;if(this.state===`glance`&&n-this.at>=.35)return e.coastRest=l(),this.state=`turn`,this.at=n,this.state;if(this.state===`turn`)return e.coastRest||(e.face.curiousBlink(n),this.input(n,e)),this.state;if(this.state===`idle_act`)return!e.choreo.active&&n>=e.face.winkUntil&&(this.state=`idle`,this.at=n,this.autonomousLook&&(this.nextLookAt=Math.max(n+5.5+this.rng()*5.5,this.manualPoseUntil))),this.state;if(this.state===`dozing`){if(!e.choreo.active&&(e.face.showSleep=!0,this.dozedThisSpell=!0,this.state=`idle`,this.at=n,this.autonomousLook)){e.face.autonomousAwake=!1;let[t,r]=this.wakeNapRange;this.wakeAt=n+t+this.rng()*(r-t)}return this.state}let u=!!e.face.pinnedMood;if(this.autonomousLook&&this.state===`idle`&&this.dozedThisSpell&&e.face.showSleep&&n>=this.wakeAt&&!u&&!e.choreo.active){e.face.showSleep=!1,e.face.autonomousAwake=!0,this.energy=Math.max(this.energy,.62),this.dozedThisSpell=!1,this.didIdlePlay=!1,this.wakeAt=1/0,this.quiet=n;let[t,r]=this.dozeRange;this.nextDozeAt=n+t+this.rng()*(r-t),e.face.blinkNow(n,!1,!0,`single`);let i=this.lastIdleChoice===`look_sky_ground`||this._lastLookChoice===`look_sky_ground`?`look_three_point`:`look_sky_ground`;return this.lastIdleChoice=i,this._lastLookChoice=i,this.lookCountInSpell=1,e.playAction(i,{autonomous:!0}),this.state=`idle_act`,this.at=n,this.state}if(this.state===`idle`&&c>=-.25&&!u&&!e.choreo.active){if(this.autonomousLook){if(!this.dozedThisSpell&&n>=this.nextLookAt&&n>=this.manualPoseUntil&&n<this.nextDozeAt){let t=this._pickAutonomousAction();this.lastIdleChoice=t,this._lastLookChoice=t,this.lookCountInSpell++,this.didIdlePlay=!0,t===`wink`?e.face.wink(n,{autonomous:!0}):e.playAction(t,{autonomous:!0}),this.state=`idle_act`,this.at=n}else!this.dozedThisSpell&&n>=this.nextDozeAt&&(this.lastIdleChoice=`doze_startle`,e.playAction(`doze_startle`,{autonomous:!0}),this.state=`dozing`,this.at=n)}else if(!this.didIdlePlay&&n>=this.nextIdleAt&&n<this.nextDozeAt){this.didIdlePlay=!0;let t=this._pickIdleActivity();this.lastIdleChoice=t,t===`wink`?e.face.wink(n,{autonomous:!0}):e.playAction(t,{autonomous:!0}),this.state=`idle_act`,this.at=n}else!this.dozedThisSpell&&n>=this.nextDozeAt&&(this.lastIdleChoice=`doze_startle`,e.playAction(`doze_startle`,{autonomous:!0}),this.state=`dozing`,this.at=n)}return this.state}};let Ot=`
${_}
float sampleOrbAlpha(vec2 xyScaled, float rScaled) {
  if (rScaled > 1.055) return 0.0;
  float rClamp = min(rScaled, 1.0);
  vec2 dir = xyScaled / max(0.0001, rScaled);
  vec2 sampleXY;
  if (rScaled <= 0.885) {
    vec3 entry = vec3(dir * rClamp, sqrt(max(0.0, 1.0 - rClamp * rClamp)));
    vec3 gn = normalize(entry);
    vec3 ray = refract(vec3(0.0, 0.0, -1.0), gn, 1.0 / 1.39);
    float b = dot(entry, ray);
    float dw = -b - sqrt(max(0.0, b * b - (1.0 - 0.973 * 0.973)));
    vec3 wall = entry + ray * dw;
    vec3 waterRay = refract(ray, normalize(wall), 1.39 / 1.335);
    float h = dot(wall, waterRay);
    float ds = -h - sqrt(max(0.0, h * h - (0.973 * 0.973 - 0.910 * 0.910)));
    sampleXY = (wall + waterRay * ds).xy;
  } else {
    sampleXY = dir * wallRayRadius(rClamp);
  }
  vec2 at = sampleXY * uScaleXYZ.xy * 0.5 * uZoom + 0.5;
  return textureLod(uInterior, at, 0.0).a * wallCoverage(rScaled);
}
`,kt=e=>`#version 300 es
precision highp float;
precision highp int;
in vec2 vWorldXY;
in vec2 vStageXY;
in float vWorldZ;
in float vS;
in float vLatPx;
in float vHalfPx;
in float vTipPx;
flat in int vRibbonIdx;
flat in int vIsWorld;
uniform float uZoom;
uniform vec3 uScaleXYZ;
uniform vec4 uOrbPose;
uniform vec4 uRibbonMeta[8];
uniform vec4 uRibbonHole0[8];
uniform vec4 uRibbonHole1[8];
uniform vec3 uRibbonColor[8];
${e?`uniform sampler2D uInterior;`:``}
out vec4 outColor;

${e?Ot:``}

float smax2(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}

float sdEllipsePx(vec2 p, vec2 r) {
  vec2 invR = 1.0 / max(r, vec2(0.5));
  float k0 = length(p * invR);
  float k1 = length(p * invR * invR);
  return k0 < 1e-4 ? -min(r.x, r.y) : k0 * (k0 - 1.0) / max(k1, 1e-5);
}

float sdHolePx(float s, float latPx, float halfPx, float arcLenPx, vec4 hSpec) {
  vec2 p = vec2((s - hSpec.x) * arcLenPx, latPx - hSpec.y * halfPx);
  vec2 r = vec2(hSpec.z * arcLenPx, hSpec.w * halfPx);
  return sdEllipsePx(p, r);
}

void main() {
  ${e?`if (vIsWorld == 1) discard;`:``}
  vec2 xyScaled = vWorldXY / uScaleXYZ.xy;
  float rScaled = length(xyScaled);
  ${e?`if (vWorldZ >= 0.0 || rScaled > 1.22) discard;`:``}

  int idx = clamp(vRibbonIdx, 0, 7);
  vec4 meta = uRibbonMeta[idx];
  float d = abs(vLatPx) - vHalfPx;

  // Streamlined heavy-headed wave analytic semi-elliptical rounded front lip (C1 at vTipPx==0)
  if (meta.x > 0.5 && vTipPx > 0.0) {
    d = sdEllipsePx(vec2(vTipPx, vLatPx), meta.zw);
  }

  // Smooth Taylor-Culick liquid film perforation (Level-3 wide waves only, strictly behind rounded nose cap)
  if (meta.x > 0.5 && vTipPx <= 0.0 && vHalfPx >= 7.2 && vS >= 0.18 && vS <= 0.78) {
    float holeGate = smoothstep(7.2, 8.6, vHalfPx);
    vec4 h0 = uRibbonHole0[idx];
    vec4 h1 = uRibbonHole1[idx];
    if (h0.w > 0.001) {
      float dH0 = sdHolePx(vS, vLatPx, vHalfPx, meta.y, h0);
      d = mix(d, smax2(d, -dH0, 2.2), holeGate);
    }
    if (h1.w > 0.001) {
      float dH1 = sdHolePx(vS, vLatPx, vHalfPx, meta.y, h1);
      d = mix(d, smax2(d, -dH1, 2.2), holeGate);
    }
  }

  ${e?``:`if (vIsWorld == 0 && vWorldZ < 0.0 && rScaled <= 1.22) {
           // Strict complement on AA edges & inside orb/eyes; solid-core micro-seam guard past r > 1.14 (Z=0 & r=1.22)
           if (!(d < -0.45 && rScaled > 1.14 && (vWorldZ >= -0.015 || rScaled >= 1.205))) discard;
         }`}

  // 1px sub-pixel analytic AA; 100% pure flat #FFFFFF premultiplied output (0 gray, 0 glow, 0 fade)
  float aa = max(0.72, fwidth(d));
  float cov = clamp(0.5 - d / aa, 0.0, 1.0);
  if (cov <= 0.002) discard;

  ${e?`float orbAlpha = sampleOrbAlpha(xyScaled, rScaled);
         cov *= (1.0 - orbAlpha);
         if (cov <= 0.002) discard;`:`if (vIsWorld == 1 && vWorldZ < 0.0) {
           vec2 rel = (vStageXY - uOrbPose.xy) / max(vec2(0.05), uOrbPose.zw * uScaleXYZ.xy);
           float rRel = length(rel);
           cov *= smoothstep(0.985, 1.018, rRel);
           if (cov <= 0.002) discard;
         }`}

  outColor = vec4(uRibbonColor[idx] * cov, cov);
}`,At=e=>`#version 300 es
precision highp float;
precision highp int;
in vec2 vLocalPx;
in vec2 vWorldXY;
in vec2 vStageXY;
in float vWorldZ;
in vec3 vColor;
flat in vec4 vGeo;
flat in int vIsWorld;
uniform float uZoom;
uniform vec3 uScaleXYZ;
uniform vec4 uOrbPose;
${e?`uniform sampler2D uInterior;`:``}
out vec4 outColor;

${e?Ot:``}

// Exact IQ uneven capsule SDF: plump front head (0,0,r1) + smooth tapered liquid tail (-L,0,r2)
float sdTeardrop(vec2 p, float r1, float L) {
  if (L < 0.25) return length(p) - r1;
  float r2 = max(0.35, r1 * 0.14);
  float hL = max(L, (r1 - r2) + 0.1);
  vec2 q = vec2(abs(p.y), -p.x);
  float b = clamp((r1 - r2) / hL, -0.98, 0.98);
  float a = sqrt(max(0.0, 1.0 - b * b));
  float k = dot(q, vec2(-b, a));
  if (k < 0.0) return length(q) - r1;
  if (k > a * hL) return length(q - vec2(0.0, hL)) - r2;
  return dot(q, vec2(a, b)) - r1;
}

// Exact unit-gradient concave 4-point liquid starburst SDF (zero axis singularity!)
float sdStar4(vec2 p, float R, float aspect) {
  float asp = max(0.8, aspect);
  vec2 q = abs(vec2(p.x, p.y / asp));
  float C = 0.78 * R;
  float Rc = length(vec2(R - C, C));
  if (q.y > q.x) q = q.yx;
  float side = dot(q - vec2(C), vec2(C, R - C));
  float d = side > 0.0 ? length(q - vec2(R, 0.0)) : (Rc - length(q - vec2(C)));
  return d * min(1.0, asp);
}

// Exact double-pointed comic speed dart / Sakuga radial impact spike SDF
float sdSpeedDart(vec2 p, float W, float L, float bend) {
  vec2 q = p;
  if (abs(bend) > 0.01) {
    q.y -= bend * W * sin(clamp(p.x / max(L, 1.0), -1.0, 1.0) * 3.14159);
  }
  vec2 a = abs(q);
  float hW = max(W, 0.5);
  float hL = max(L, hW * 1.4);
  if (a.x > hL) return length(a - vec2(hL, 0.0));
  float b = max(0.5 * (hL * hL - hW * hW) / hW, 0.1);
  float r = b + hW;
  return length(a + vec2(0.0, b)) - r;
}

// Gradient-normalized calligraphic Sonic Boom Ring SDF with 4 staggered Sakuga arc tear gaps!
float sdSonicRing(vec2 p, float rx, float ry, float halfT, float tearU) {
  vec2 r = max(vec2(rx, ry), vec2(2.0));
  vec2 invR = 1.0 / r;
  float k0 = length(p * invR);
  float k1 = length(p * invR * invR);
  float dEll = k0 < 1e-4 ? -min(r.x, r.y) : k0 * (k0 - 1.0) / max(k1, 1e-5);
  float ad = abs(dEll);
  if (ad > halfT * 1.38 + 4.0) return ad - halfT;
  float theta = atan(p.y * invR.y, p.x * invR.x);
  float callig = 0.68 + 0.44 * cos(2.0 * theta) + 0.22 * sin(3.0 * theta);
  float localHalfT = max(0.0, halfT * callig);
  if (tearU > 0.005) {
    float g0 = abs(atan(sin(theta - 0.42), cos(theta - 0.42)));
    float g1 = abs(atan(sin(theta - 2.05), cos(theta - 2.05)));
    float g2 = abs(atan(sin(theta + 1.18), cos(theta + 1.18)));
    float g3 = abs(atan(sin(theta + 2.68), cos(theta + 2.68)));
    float w0 = 0.70 * smoothstep(0.00, 0.85, tearU);
    float w1 = 0.60 * smoothstep(0.12, 0.92, tearU);
    float w2 = 0.76 * smoothstep(0.20, 0.98, tearU);
    float w3 = 0.54 * smoothstep(0.06, 0.90, tearU);
    float keep = 1.0;
    keep *= smoothstep(max(0.0, w0 - 0.14), w0 + 0.14, g0);
    keep *= smoothstep(max(0.0, w1 - 0.14), w1 + 0.14, g1);
    keep *= smoothstep(max(0.0, w2 - 0.14), w2 + 0.14, g2);
    keep *= smoothstep(max(0.0, w3 - 0.14), w3 + 0.14, g3);
    localHalfT *= keep;
  }
  if (localHalfT < 0.18) return 10.0;
  return abs(dEll) - localHalfT;
}

void main() {
  ${e?`if (vIsWorld == 1) discard;`:``}
  vec2 xyScaled = vWorldXY / uScaleXYZ.xy;
  float rScaled = length(xyScaled);
  ${e?`if (vWorldZ >= 0.0 || rScaled > 1.22) discard;`:``}

  float rad = vGeo.x;
  float tail = vGeo.y;
  float kind = vGeo.z;
  float aux = vGeo.w;
  float d;
  float effZ = vWorldZ;
  if (kind < 0.5) {
    d = sdTeardrop(vLocalPx, rad, tail);
  } else if (kind < 1.5) {
    d = sdStar4(vLocalPx, rad, aux);
  } else if (kind < 2.5) {
    d = sdSpeedDart(vLocalPx, rad, max(rad * 2.2, tail), aux);
  } else {
    float tearCode = floor(aux * 0.5);
    float aspect = clamp(aux - tearCode * 2.0, 0.18, 1.0);
    float tearU = clamp(tearCode / 1000.0, 0.0, 1.0);
    d = sdSonicRing(vLocalPx, rad, rad * aspect, tail, tearU);
    if (abs(vWorldZ) < 0.25) {
      // 3D perspective ring encircling orb: upper/far arc passes behind (effZ<0), lower/near passes in front (effZ>0)!
      effZ = vWorldZ - 0.55 * (vLocalPx.y / max(rad * aspect, 4.0));
    }
  }

  ${e?``:`if (vIsWorld == 0 && vWorldZ < 0.0 && rScaled <= 1.22) {
           if (!(d < -0.45 && rScaled > 1.14 && (vWorldZ >= -0.015 || rScaled >= 1.205))) discard;
         }`}

  float aa = max(0.72, fwidth(d));
  float cov = clamp(0.5 - d / aa, 0.0, 1.0);
  if (cov <= 0.002) discard;

  ${e?`float orbAlpha = sampleOrbAlpha(xyScaled, rScaled);
         cov *= (1.0 - orbAlpha);
         if (cov <= 0.002) discard;`:`if (vIsWorld == 1 && effZ < 0.0) {
           vec2 rel = (vStageXY - uOrbPose.xy) / max(vec2(0.05), uOrbPose.zw * uScaleXYZ.xy);
           float rRel = length(rel);
           cov *= smoothstep(0.985, 1.018, rRel);
           if (cov <= 0.002) discard;
         }`}

  outColor = vec4(vColor * cov, cov);
}`;function jt(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t)||`Whip shader compile error`);e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)||`Whip program link error`);let i={},a=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let t=0;t<a;t++){let n=e.getActiveUniform(r,t);i[n.name.replace(`[0]`,``)]=e.getUniformLocation(r,n.name)}return{p:r,loc:i}}var Mt=class{constructor(e,t){this.g=e,this.isBackPass=!!t,this.ribbonProg=jt(e,`#version 300 es
precision highp float;
layout(location=0) in vec4 aPosS;
layout(location=1) in vec4 aMetrics;
uniform float uZoom;
uniform vec4 uOrbPose;
uniform int uIsBackPass;
out vec2 vWorldXY;
out vec2 vStageXY;
out float vWorldZ;
out float vS;
out float vLatPx;
out float vHalfPx;
out float vTipPx;
flat out int vRibbonIdx;
flat out int vIsWorld;
void main() {
  int rawIdx = int(aMetrics.w + 0.5);
  int isWorld = rawIdx >= 16 ? 1 : 0;
  vRibbonIdx = rawIdx >= 16 ? rawIdx - 16 : rawIdx;
  vIsWorld = isWorld;
  vWorldXY = aPosS.xy;
  vWorldZ = aPosS.z;
  vS = aPosS.w;
  vLatPx = aMetrics.x;
  vHalfPx = aMetrics.y;
  vTipPx = aMetrics.z;
  if (uIsBackPass == 1 && isWorld == 1) {
    vStageXY = aPosS.xy;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec2 stageXY = (uIsBackPass == 1 || isWorld == 1)
    ? aPosS.xy
    : (uOrbPose.xy + aPosS.xy * uOrbPose.zw);
  vStageXY = stageXY;
  gl_Position = vec4(stageXY * uZoom, 0.0, 1.0);
}`,kt(this.isBackPass)),this.particleProg=jt(e,`#version 300 es
precision highp float;
layout(location=0) in vec4 aInstPos; // xy=posXY, z=worldZ, w=angle
layout(location=1) in vec4 aInstGeo; // x=radPx, y=tailOrThickPx, z=shapeKind(+16 if world), w=aux
layout(location=2) in vec3 aInstColor; // rgb pure flat color (default [1,1,1] pure white)
uniform float uZoom;
uniform float uWorldPerPx;
uniform vec4 uOrbPose;
uniform int uIsBackPass;
out vec2 vLocalPx;
out vec2 vWorldXY;
out vec2 vStageXY;
out float vWorldZ;
out vec3 vColor;
flat out vec4 vGeo;
flat out int vIsWorld;
void main() {
  float rawKind = aInstGeo.z;
  int isWorld = rawKind >= 8.0 ? 1 : 0;
  float kind = rawKind >= 8.0 ? rawKind - 16.0 : rawKind;
  vIsWorld = isWorld;
  if (uIsBackPass == 1 && isWorld == 1) {
    vLocalPx = vec2(0.0);
    vWorldXY = vec2(0.0);
    vStageXY = vec2(0.0);
    vWorldZ = 0.0;
    vColor = vec3(1.0);
    vGeo = vec4(0.0);
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec2 corner = vec2((gl_VertexID == 1 || gl_VertexID == 3) ? 1.0 : -1.0, gl_VertexID >= 2 ? 1.0 : -1.0);
  float rad = aInstGeo.x;
  float tail = aInstGeo.y;
  float aux = aInstGeo.w;
  float pad = 3.8;

  float minX, maxX, halfY;
  if (kind < 0.5) {
    // Teardrop droplet: front circle + trailing tail along -x
    minX = -(rad + tail + pad);
    maxX = rad + pad;
    halfY = rad + pad;
  } else if (kind < 1.5) {
    // Concave 4-point liquid starburst
    float ry = rad * max(1.0, aux);
    minX = -(rad + pad);
    maxX = rad + pad;
    halfY = ry + pad;
  } else if (kind < 2.5) {
    // Comic speed dart / Sakuga radial impact spike
    float L = max(rad * 2.2, tail);
    minX = -(L + pad);
    maxX = L + pad;
    halfY = rad * (1.2 + abs(aux)) + pad;
  } else {
    // Tilted perspective Sonic Boom Ring (shapeKind = 3)
    float tearCode = floor(aux * 0.5);
    float aspect = clamp(aux - tearCode * 2.0, 0.18, 1.0);
    float maxT = tail * 1.48;
    minX = -(rad + maxT + pad);
    maxX = rad + maxT + pad;
    halfY = rad * aspect + maxT + pad;
  }

  vec2 localPx = vec2(mix(minX, maxX, corner.x * 0.5 + 0.5), corner.y * halfY);
  float ca = cos(aInstPos.w), sa = sin(aInstPos.w);
  vec2 rotPx = vec2(localPx.x * ca - localPx.y * sa, localPx.x * sa + localPx.y * ca);
  vec2 worldXY = aInstPos.xy + rotPx * uWorldPerPx;
  vec2 stageXY = (uIsBackPass == 1 || isWorld == 1)
    ? worldXY
    : (uOrbPose.xy + worldXY * uOrbPose.zw);

  vLocalPx = localPx;
  vWorldXY = worldXY;
  vStageXY = stageXY;
  vWorldZ = aInstPos.z;
  vColor = aInstColor;
  vGeo = vec4(rad, tail, kind, aux);
  gl_Position = vec4(stageXY * uZoom, 0.0, 1.0);
}`,At(this.isBackPass)),this.ribbonVAO=e.createVertexArray(),e.bindVertexArray(this.ribbonVAO),this.ribbonVBO=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.ribbonVBO),e.bufferData(e.ARRAY_BUFFER,Qe*8*4,e.DYNAMIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,32,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,32,16),this.particleVAO=e.createVertexArray(),e.bindVertexArray(this.particleVAO),this.instPosVBO=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.instPosVBO),e.bufferData(e.ARRAY_BUFFER,768,e.DYNAMIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,0,0),e.vertexAttribDivisor(0,1),this.instGeoVBO=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.instGeoVBO),e.bufferData(e.ARRAY_BUFFER,768,e.DYNAMIC_DRAW),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,0,0),e.vertexAttribDivisor(1,1),this.instColorVBO=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.instColorVBO),e.bufferData(e.ARRAY_BUFFER,576,e.DYNAMIC_DRAW),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,3,e.FLOAT,!1,0,0),e.vertexAttribDivisor(2,1),e.bindVertexArray(null)}warmUp(e=0){let t=this.g;t.disable(t.DEPTH_TEST),t.disable(t.CULL_FACE),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.enable(t.SCISSOR_TEST),t.scissor(0,0,1,1),t.colorMask(!1,!1,!1,!1),t.depthMask(!1);{let{p:n,loc:r}=this.ribbonProg;t.useProgram(n),t.uniform1f(r.uZoom,.785),t.uniform3f(r.uScaleXYZ,1,1,1),r.uOrbPose!==void 0&&t.uniform4f(r.uOrbPose,0,0,1,1),r.uIsBackPass!==void 0&&t.uniform1i(r.uIsBackPass,+!!this.isBackPass),this.isBackPass&&r.uInterior!==void 0&&t.uniform1i(r.uInterior,e),t.bindVertexArray(this.ribbonVAO),t.drawArrays(t.TRIANGLE_STRIP,0,3)}{let{p:n,loc:r}=this.particleProg;t.useProgram(n),t.uniform1f(r.uZoom,.785),t.uniform1f(r.uWorldPerPx,.002),t.uniform3f(r.uScaleXYZ,1,1,1),r.uOrbPose!==void 0&&t.uniform4f(r.uOrbPose,0,0,1,1),r.uIsBackPass!==void 0&&t.uniform1i(r.uIsBackPass,+!!this.isBackPass),this.isBackPass&&r.uInterior!==void 0&&t.uniform1i(r.uInterior,e),t.bindVertexArray(this.particleVAO),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,1)}t.bindVertexArray(null),t.disable(t.BLEND),t.colorMask(!0,!0,!0,!0),t.depthMask(!0),t.disable(t.SCISSOR_TEST)}draw(e,t,n,r,i=0,a=[0,0,1,1]){let o=this.g,s=e.vertCount>=3&&(this.isBackPass?e.hasBackRibbons:e.hasFrontRibbons),c=e.particleCount>0&&(this.isBackPass?e.hasBackParticles:e.hasFrontParticles);if(!s&&!c)return 0;let l=0;if(o.disable(o.DEPTH_TEST),o.disable(o.CULL_FACE),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE_MINUS_SRC_ALPHA),s){let{p:r,loc:s}=this.ribbonProg;o.useProgram(r),o.uniform1f(s.uZoom,t),o.uniform3fv(s.uScaleXYZ,n),s.uOrbPose!==void 0&&o.uniform4fv(s.uOrbPose,a),s.uIsBackPass!==void 0&&o.uniform1i(s.uIsBackPass,+!!this.isBackPass),o.uniform4fv(s.uRibbonMeta,e.ribbonMeta),o.uniform4fv(s.uRibbonHole0,e.ribbonHole0),o.uniform4fv(s.uRibbonHole1,e.ribbonHole1),s.uRibbonColor!==void 0&&o.uniform3fv(s.uRibbonColor,e.ribbonColor),this.isBackPass&&s.uInterior!==void 0&&o.uniform1i(s.uInterior,i),o.bindVertexArray(this.ribbonVAO),o.bindBuffer(o.ARRAY_BUFFER,this.ribbonVBO),o.bufferSubData(o.ARRAY_BUFFER,0,e.vertData.subarray(0,e.vertCount*8)),o.drawArrays(o.TRIANGLE_STRIP,0,e.vertCount),l++}if(c){let{p:s,loc:c}=this.particleProg;o.useProgram(s),o.uniform1f(c.uZoom,t),o.uniform1f(c.uWorldPerPx,r),o.uniform3fv(c.uScaleXYZ,n),c.uOrbPose!==void 0&&o.uniform4fv(c.uOrbPose,a),c.uIsBackPass!==void 0&&o.uniform1i(c.uIsBackPass,+!!this.isBackPass),this.isBackPass&&c.uInterior!==void 0&&o.uniform1i(c.uInterior,i),o.bindVertexArray(this.particleVAO),o.bindBuffer(o.ARRAY_BUFFER,this.instPosVBO),o.bufferSubData(o.ARRAY_BUFFER,0,e.instPos.subarray(0,e.particleCount*4)),o.bindBuffer(o.ARRAY_BUFFER,this.instGeoVBO),o.bufferSubData(o.ARRAY_BUFFER,0,e.instGeo.subarray(0,e.particleCount*4)),o.bindBuffer(o.ARRAY_BUFFER,this.instColorVBO),o.bufferSubData(o.ARRAY_BUFFER,0,e.instColor.subarray(0,e.particleCount*3)),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,e.particleCount),l++}return o.bindVertexArray(null),o.disable(o.BLEND),l}},Nt=class{constructor(e){this.canvas=e,this.g=null,this.pass=null,this.lost=!1,this.isClean=!0,this.prevDirtyBox=null,this.size=0,this.orbCssW=0,this.padCss=0,this.padDev=0,this.whipZoom=.785,this.lastDrawCalls=0,this._readback=new Uint8Array(4),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.lost=!0,this.pass=null}),e.addEventListener(`webglcontextrestored`,()=>{this.lost=!1,this.size=0,this.initGL()}),this.initGL()}initGL(){let e=this.g=this.canvas.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,powerPreference:`high-performance`});return e?(e.disable(e.DITHER),e.clearColor(0,0,0,0),this.pass=new Mt(e,!1),this._warmed=!1,this.isClean=!0,this.lost=!1,!0):!1}syncLayout(e,t,n){let r=Math.max(1,Math.round(e)),i=Math.round(r*.42),a=r+2*i;if(r!==this.orbCssW||i!==this.padCss){this.orbCssW=r,this.padCss=i;let e=a*.5;this.canvas.style.width=`${a}px`,this.canvas.style.height=`${a}px`,this.canvas.style.left=`50%`,this.canvas.style.top=`50%`,this.canvas.style.marginLeft=`${-e}px`,this.canvas.style.marginTop=`${-e}px`}let o=Math.min(2400,Math.max(1,Math.round(a/r*t)));this.padDev=Math.round((o-t*(o/Math.max(1,a/r*t)))*.5),this.whipZoom=r/a*n,o!==this.size&&this.g&&!this.lost&&(this.canvas.width=o,this.canvas.height=o,this.size=o,this.g.disable(this.g.SCISSOR_TEST),this.g.viewport(0,0,o,o),this.g.clearColor(0,0,0,0),this.g.clear(this.g.COLOR_BUFFER_BIT),this.isClean=!0,this.prevDirtyBox=null,!this._warmed&&this.pass&&(this._warmed=!0,this.pass.warmUp(0)))}_worldBoundsToBox(e){let t=this.size,n=this.whipZoom,r=Math.max(0,Math.floor((e[0]*n*.5+.5)*t)-14),i=Math.max(0,Math.floor((e[1]*n*.5+.5)*t)-14),a=Math.min(t,Math.ceil((e[2]*n*.5+.5)*t)+14),o=Math.min(t,Math.ceil((e[3]*n*.5+.5)*t)+14);return a>r&&o>i?[r,i,a,o]:null}draw(e,t,n,r,i=[0,0,1,1]){if(!this.g||!this.pass||this.lost||this.size<=0)return this.lastDrawCalls=0,0;let a=this.g;if(!(e.vertCount>=3&&e.hasFrontRibbons||e.particleCount>0&&e.hasFrontParticles)){if(!this.isClean){if(a.viewport(0,0,this.size,this.size),a.clearColor(0,0,0,0),this.prevDirtyBox){let[e,t,n,r]=this.prevDirtyBox;a.enable(a.SCISSOR_TEST),a.scissor(e,t,n-e,r-t),a.clear(a.COLOR_BUFFER_BIT),a.disable(a.SCISSOR_TEST)}else a.clear(a.COLOR_BUFFER_BIT);this.prevDirtyBox=null,this.isClean=!0}return this.lastDrawCalls=0,0}let o=this._worldBoundsToBox(e.bounds),s=this.prevDirtyBox;if(a.viewport(0,0,this.size,this.size),a.clearColor(0,0,0,0),o&&s){let e=Math.min(o[0],s[0]),t=Math.min(o[1],s[1]),n=Math.max(o[2],s[2]),r=Math.max(o[3],s[3]);a.enable(a.SCISSOR_TEST),a.scissor(e,t,n-e,r-t),a.clear(a.COLOR_BUFFER_BIT),a.disable(a.SCISSOR_TEST)}else o&&this.isClean?(a.enable(a.SCISSOR_TEST),a.scissor(o[0],o[1],o[2]-o[0],o[3]-o[1]),a.clear(a.COLOR_BUFFER_BIT),a.disable(a.SCISSOR_TEST)):a.clear(a.COLOR_BUFFER_BIT);let c=2/Math.max(1,t*n),l=this.pass.draw(e,this.whipZoom,r,c,0,i);return this.prevDirtyBox=l>0?o:null,this.isClean=l===0,this.lastDrawCalls=l,l}flush(){this.g&&!this.lost&&!this.isClean&&this.g.flush()}finish(){if(!this.g||this.lost||this.isClean)return;let e=this.g;e.finish(),e.readPixels(this.size>>1,this.size>>1,1,1,e.RGBA,e.UNSIGNED_BYTE,this._readback)}getError(){return this.g&&!this.lost?this.g.getError():0}};let Pt=Math.PI/180,Ft=(e,t)=>Math.exp(-((e/t)**2)),It={lavender:[[-129,19,18.5,.934],[-110,15,18.2,.93],[-89,7,15,.935],[-69,-15,16.8,.937],[-49,-26,22,.938],[-33,-26,23.5,.939],[-20,-19,21.8,.939],[-6,-5,19,.939],[16,21,23,.94],[40,27,27,.94],[64,28,23,.939],[91,24,21,.938],[113,11,18.4,.936],[132,2,18.3,.935],[148,0,18.8,.936],[164,4,19.5,.938],[181,14,20,.939],[198,23,20.5,.938],[214,24,20,.937]],mint:[[-127,29,12,.935],[-102,34,10,.905],[-74,18,10,.939],[-56,5,10,.944],[-36,9,10,.946],[-18,25,12,.947],[3,45,13.5,.948],[27,54,15,.949],[52,50,15.5,.948],[78,41,14,.947],[106,33,11.5,.942],[130,21,10.9,.937],[150,25,11,.939],[168,34,11.7,.943],[184,35,12,.944],[200,28,11.6,.942],[216,24,11,.94]],veil:[[90,21,4,.835],[112,1,9,.862],[134,-14,11,.892],[156,-22,13,.904],[179,-16,14,.905],[202,-3,15,.911],[224,-3,15,.921],[245,-17,13,.904],[265,-28,11,.876],[286,-27,4,.835]]};function Lt(e,t,n,r,i){return t.map((t,a)=>t+.5*i*(n[a]-e[a]+i*(2*e[a]-5*t+4*n[a]-r[a]+i*(3*(t-n[a])+r[a]-e[a]))))}let Rt=e=>{let n=t(e,0,1);return n*n*(3-2*n)},zt={lavender:{key:3,distance:1.5440986344,shoulder:11},mint:{key:2,distance:1.0564360799,shoulder:10}};function Bt(a,l){let u=a.map(([e,t,n,r])=>[Math.sin(e*Pt)*Math.cos(t*Pt),Math.sin(t*Pt),Math.cos(e*Pt)*Math.cos(t*Pt),n*Pt,r]),d=l?u.length:u.length-1,f=e=>u[l?(e+d)%d:t(e,0,d)],p=e=>{let n=(l?e-Math.floor(e):t(e,0,1))*d,r=Math.min(Math.floor(n),d-1);return Lt(f(r-1),f(r),f(r+1),f(r+2),n-r)},m=[0],h=c(p(0).slice(0,3));for(let e=1;e<=192;e++){let t=c(p(e/192).slice(0,3));m.push(m[e-1]+s(r(t,h))),h=t}let g=e=>{let t=e*192,n=Math.min(Math.floor(t),191);if(!l)return m[n]+(t-n)*(m[n+1]-m[n]);let r=n?m[n-1]:m[191]-m[192],i=n+2>192?m[192]+m[1]:m[n+2];return Lt([r],[m[n]],[m[n+1]],[i],t-n)[0]},_=l?l.distance-g(l.key/d):0,v=new Map;return a=>{let s=Math.round(a*1e7);if(v.has(s))return v.get(s);let u=l?a-Math.floor(a):t(a,0,1),f=p(u),h=c(f.slice(0,3)),y=1e-4+.034*Rt((.15-h[2])/.6),b=p(u-y),x=p(u+y),S=c(o(h,r(x.slice(0,3),b.slice(0,3)))),C=c(r([0,1,0],i(h,h[1]))),w=c(n(i(S,.42),i(C,.58))),T=g(u);if(l){let t=u*d;T+=_*Rt(t/l.key)+(e-m[192]-_)*Rt((t-l.shoulder)/(d-l.shoulder))}let E={n:h,side:w,width:f[3],radius:f[4],along:T};return v.set(s,E),E}}function Vt(r,a){let s=r===`crown`,l=c(s?[-.68,.77,.49]:[.65,-.74,.48]),u=c(o([0,1,0],l)),d=o(l,u);return a(88,68,(r,a)=>{let o=2*r-1,f=2*a-1,p=o+.19*f+.1*f*f,m=f-.21*o+.11*o*o,h=Math.hypot(p,m),g=s?.083*Ft(p-.03,.8)*Ft(m+.02,.73):.08*Ft(p-.03,.9)*Ft(m+.02,.66),_=Math.atan2(m,p),v=t=>{let n=(t+1.1)/e;return n<0||n>1.22?0:Math.sin(Math.PI*n/1.22)**2*Ft(h-(.12+.53*n),.17+.11*n)},y=t(h/.26,0,1),b=y*y*(3-2*y)*Math.max(v(_),v(_+e),v(_-e)),x=s?.854+g+.039*b+.017*Ft(h,.36):.854+g+.024*b+.004*Ft(h,.62),S=s?.24:-.34,C=c(n(l,n(i(u,(s?.62:.75)*(o+S*f)),i(d,(s?.5:.44)*(f-S*o)))));return{p:i(C,x),data:[.25+.16*r+.017*Math.sin(3*f),.16+.68*a,1,s?.055:.1+.46*Ft(h,.9)]}})}function Ht(r,a){if(r===`crown`||r===`undertow`)return Vt(r,a);let o=zt[r],s=Bt(It[r],o);return a(o?192:104,r===`lavender`?96:64,(a,c)=>{let{n:l,side:u,width:d,radius:f,along:p}=s(a),m=p/e,h=o?Rt((m-.74)/.4)+Rt((m+.26)/.4)-1:0,g=Math.sin(2.2*p-.2*e*h),_=(c-.5)*e,v=Math.sin(_),y=Math.cos(_),b=Math.max(0,y),x=(r===`veil`?.07:r===`mint`?.092:.08)*Ft(v-.12*g,r===`mint`?.71:.86),S=r===`lavender`?.27*Ft(v+.49+.06*Math.sin(p*1.7),.19)*Ft(p-2.35,2.4)*Rt(p)*Rt(e-p)*b:0,C=d*(v+.1*(1-v*v)*g+S),w=n(i(l,Math.cos(C)),i(u,Math.sin(C))),T=r===`mint`?.027*v*Math.sin(2.4*p+.6-.4*e*h):0,E=t((f-.84)/.085,0,1),D=f+.04*Math.min(0,y)+b*E*(x-.01+T);return{p:i(w,D),breadth:d,data:[m+(o?Math.floor(a):0),(1+v)*.5,y,-Math.max(0,.93-f)]}})}let{sin:Ut,cos:Wt,sqrt:Gt}=Math;function Kt(e,t,n,s=[0,0,0]){let l=[],u=[],d=[],f=1e-4;for(let p=0;p<=e;p++)for(let m=0;m<=t;m++){let h=p/e,g=m/t,{p:_,data:v,n:y,breadth:b=.52}=n(h,g),x=r(n(h+f,g).p,n(h-f,g).p),S=r(n(h,g+f).p,n(h,g-f).p),C=y||c(o(x,S));if(y||(a(C,C)<.001&&(C=c(r(_,s))),a(C,r(_,s))<0&&(C=i(C,-1))),l.push(..._,...C,...v),d.push(...c(x),b),p<e&&m<t){let e=p*(t+1)+m;u.push(e,e+t+1,e+1,e+1,e+t+1,e+t+2)}}return{grid:[e,t],v:new Float32Array(l),i:new Uint16Array(u),tangent:new Float32Array(d)}}let qt=(e,t)=>[Ut(e)*Wt(t),Ut(t),Wt(e)*Wt(t)],Jt=re;function Yt({c:r,up:a,radial:s,radius:l,halfShaft:u,halfThick:d}){let f=c(o(a,s));return Kt(72,48,(o,p)=>{let m=o*e,h=p<.275?(p/.275-1)*Math.PI*.5:Math.max(0,(p-.725)/.275)*Math.PI*.5,g=Ut(h)*l+u*t((p-.5)/.225,-1,1),_=l*Wt(m)*Wt(h),v=d*Ut(m)*Wt(h),y=n(r,n(n(i(f,_),i(a,g)),i(s,v))),b=Wt(m)*Wt(h)/l,x=Ut(h)/l,S=Ut(m)*Wt(h)/d;return{p:y,n:c(n(n(i(f,b),i(a,x)),i(s,S))),data:[o,p,0,0]}},r)}function Xt(n){let r=[],i=[],a=[],o=se(n);for(let n=0;n<=72;n++){let s=n%72/72*e,c=Wt(s),l=Ut(s);for(let e=0;e<=48;e++){let s=e/48,u=s<.275?(s/.275-1)*Math.PI*.5:Math.max(0,(s-.725)/.275)*Math.PI*.5,d=Math.abs(u)>=Math.PI*.5-1e-12?0:Wt(u),f=Math.abs(u)>=Math.PI*.5-1e-12?Math.sign(u):Ut(u),p=[c*d,f,l*d],m=t((s-.5)/.225,-1,1),{p:h,n:g}=ce(p,m,o);if(r.push(h[0],h[1],h[2],g[0],g[1],g[2],p[0],p[1],p[2],m),a.push(0,0,0,.52),n<72&&e<48){let t=n*49+e;i.push(t,t+48+1,t+1,t+1,t+48+1,t+48+2)}}}return{grid:[72,48],v:new Float32Array(r),i:new Uint16Array(i),tangent:new Float32Array(a)}}function Zt(e=`m3`){let t=e===`m23`,n=t?L(`m23`):re,r=t?Yt:Xt;return{profile:t?`m23`:`m3`,orbitRadius:t?E:b,halfThick:t?D:x,radius:S,halfShaft:C,eyes:n,meshes:n.map((e,t)=>({name:`porcelain`+t,kind:3,layer:-1,...r(e)}))}}function Qt(t=`m3`){return[{name:`liquid`,kind:0,layer:3,...Kt(96,60,(t,n)=>({p:i(qt(t*e,(n-.5)*Math.PI),.94),data:[t,n,0,0]}))},...[`lavender`,`undertow`,`mint`,`crown`,`veil`].map(e=>({name:e,kind:e===`mint`?2:1,layer:e===`mint`?0:e===`lavender`?1:2,...Ht(e,Kt)})),...Zt(t).meshes]}let $t=`
float sq(float x){return x*x;}
const float TAU=6.28318530718;
// Complete integer cycles on the return leg only. The front keeps its
// measured phase, including the original non-integer spatial frequencies.
float returnLeg(float u,bool looped){
  return looped?smoothstep(.74,1.14,u)+smoothstep(-.26,.14,u)-1.:0.;
}
// A travelling crest leans the nap; it does not translate the pile map.
float napWave(float u,float v,float t,float mint,float lap){
  float phase=TAU*(2.8*u+.2*lap+8.*t)+.75*(v-.5)+.32*sin(7.*u+(TAU-7.)*lap+1.4*v)+.9*mint;
  return .78*cos(phase)+.22*cos(2.*phase-.7);
}
// Gaussian cross sections. x = loft, y = derivative across the fabric.
vec2 pleat(float v,float centre,float width,float amplitude){
  float q=(v-centre)/width, h=amplitude*exp(-q*q);
  return vec2(h,-2.*q*h/width);
}
vec2 tension(float u,float v,float t,float gather,float mint,float lap){
  // Successive packets pass a station, tighten around the turn and dissolve
  // in the tapered tips. All temporal frequencies are integer harmonics.
  float phase=TAU*(2.25*u-.25*lap+7.*t)+.78*mint;
  float a=phase+.23*sin(TAU*(u+2.*t)), a1=sin(a), a2=cos(a);
  float span=mix(1.08,.80,gather), fan=.16*a1+.048*sin(2.*a+.4);
  v=(v-fan)/span;
  // Independent shoulders open and run out. Between them a shaded saddle
  // actually falls inward; the depth pass sees the same height as the eye.
  float low=-.61+.12*sin(a+.6)+.05*a2, mid=-.12+.15*sin(2.*a+.9);
  float high=.39+.15*sin(a+1.8)-.03*a2, lip=.77+.07*sin(2.*a-.6);
  vec2 f=pleat(v,low,.28,.72+.28*a1)
        +pleat(v,mid,.25+.045*a2,.98-.33*a1)
        +pleat(v,high,.29,1.03+.29*a2)
        +pleat(v,lip,.18,.58*smoothstep(-.82,.54,cos(a-.4)))
        -pleat(v,.47*(mid+high),.14,.35+.18*gather)
        -pleat(v,.50*(low+mid),.15,.34+.21*gather);
  // The ice shoulder retains one broad convex tube under its travelling
  // twist, while lilac opens into broad asymmetric gathered folds.
  vec2 tube=pleat(v,.10*sin(a),.61,.87);
  f=mix(f,tube+.17*f,.68*mint);
  f.y/=span; return f;
}
vec2 waterWarp(vec3 p,float a){
  float phase=TAU*a;
  return vec2(sin(2.9*p.z-2.2*p.y+phase)+.48*sin(5.*p.x+2.*p.y-phase),
              sin(3.3*p.x+2.7*p.z-phase)+.39*sin(4.8*p.y-2.4*p.z+phase));
}
vec2 submergedWarp(vec3 p,vec2 phases){
  // Shared optical velocity: a long shallow swell, slow undercurrent and
  // one shorter crest. Integer phase harmonics keep every wrap continuous.
  return .70*waterWarp(p,phases.x)+.32*waterWarp(.83*p,phases.y)
       +.64*waterWarp(1.26*p+vec3(.2,-.15,.1),3.*phases.x);
}`,en=`
// One model radius is 75 mm (150 mm vessel diameter). Width is in radians.
float edgeMM(vec4 w,float halfWidth,int polar){
 return (polar==1?1.-w.y:2.*min(w.y,1.-w.y))*max(.002,halfWidth)*75.;
}
float hemSpan(float sigma){return mix(2.8,6.4,smoothstep(-.22,.35,-sigma));}
float hemCoverage(vec4 w,float radius,int polar,float breadth,float sigma){
 float edge=smoothstep(.05,hemSpan(sigma),edgeMM(w,breadth,polar));
 float immersion=w.w>.02?smoothstep(.858,.916,radius):smoothstep(.860,.958,radius);
 float emergence=1.-smoothstep(.002,.084,-w.w);
 return edge*immersion*emergence*(polar==1?1.:smoothstep(-.02,.32,w.z));
}
`;function tn(e,t){return`const vec3 ${e}[4] = vec3[4](${lt.map(e=>`vec3(${t(ut[e]).map(e=>e.toFixed(4)).join(`,`)})`).join(`,
  `)});`}let nn=k.toFixed(6),rn=b.toFixed(4),an=x.toFixed(4),on=(1/v).toFixed(6),sn=`normalize(vec3(-.68,.72,.56))`,cn=`
const vec3 L=${sn};
const vec3 LX=normalize(cross(vec3(0.,1.,0.),L));
const vec3 LY=cross(L,LX);`,ln=`#version 300 es
precision highp float;precision highp int;
layout(location=3) in vec4 tangent;layout(location=0) in vec3 pos;layout(location=1) in vec3 norm;layout(location=2) in vec4 weave;
uniform vec4 q;uniform vec3 shear,com;uniform float zoom;uniform int kind,pass;uniform vec4 hits[4];uniform vec4 wakeDir[4];uniform vec4 hitAmp;
uniform vec3 eyeC[2],eyeAxis[2];
uniform vec3 scaleXYZ;uniform int eyeActive;uniform float travel;uniform vec2 wetPhases;uniform vec4 coreInv;uniform int polar;out vec3 W,N,P,T;out vec3 pileFrame;out float horizon;out float axialView;out vec4 tex;out float wakeGlint;
${cn}
vec3 spin(vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
${$t}
${g}
${pe}
out float sigma,rawRadius;out vec3 lay;
void main(){sigma=0.;lay=vec3(0);rawRadius=length(pos);vec3 source=pos,normal=norm;wakeGlint=0.;horizon=0.;pileFrame=vec3(tangent.w,0.,0.);if(kind==3 && eyeActive==1){eyeRig(weave,source,normal);}T=spin(tangent.xyz);vec3 p=spin(source),n=spin(normal),d=normalize(p);if(kind<3){float hem=1.-smoothstep(.02,.45,polar==1?1.-weave.y:2.*min(weave.y,1.-weave.y));
 vec3 along=spin(tangent.xyz); float bias=.55+.45*sin(pos.y*3.2+pos.z*2.8);
 vec3 strain=cross(shear,p)*((kind==0?.048:.108)*bias*(.55+.45*hem));
 p=length(p)*normalize(p+strain); n=normalize(n+.6*strain);
 if(kind>0){
   float mint=float(kind==2), v=2.*weave.y-1.;
   float gather=exp(-sq((pos.x+.52)/.44)-sq((pos.y+.44)/.38))*smoothstep(0.,.5,pos.z);
   float taper=smoothstep(.0,.44,1.-abs(v))*smoothstep(.86,.925,length(pos))*max(0.,weave.z);
   float strength=taper*smoothstep(-.052,-.003,weave.w)*float(weave.w<=.02);
   // Evaluate both copies of the join at exactly the same phase in the
   // light and camera passes. Keep weave.x unwrapped for interpolation.
   bool looped=sheetIndex==0 || sheetIndex==2;
   float u=looped?fract(weave.x):weave.x, lap=returnLeg(u,looped);
   vec2 pleats=tension(u,v,travel,gather,mint,lap);
   float inertia=clamp(length(shear)*1.9,0.,1.);
   float relief=(.075+.025*gather)*strength*(1.+.26*inertia);
   float loft=(pleats.x-.47)*relief, slope=pleats.y*relief/max(.13,tangent.w);
   pileFrame.yz=vec2((pleats.x-.47)*strength,slope);
   // The sky aperture of the actual travelling cross-section. Look out to
   // both banks; a tilted plane alone is not a cavity. No change to W/N.
   if(pass==0 && (sheetIndex==0 || sheetIndex==2)){
     float span=.27, vl=max(-1.,v-span), vr=min(1.,v+span);
     vec2 banks=vec2(tension(u,vl,travel,gather,mint,lap).x,
                     tension(u,vr,travel,gather,mint,lap).x)-pleats.xx;
     vec2 incl=banks*relief/max(vec2(.012),tangent.w*vec2(v-vl,vr-v));
     vec2 skyCut=max(incl,vec2(0.))/sqrt(vec2(1.)+incl*incl);
     horizon=.60*min(skyCut.x,skyCut.y)+.40*max(skyCut.x,skyCut.y);
   }
   vec3 core=d+2.*cross(coreInv.xyz,cross(coreInv.xyz,d)+coreInv.w*d);
   vec2 water=submergedWarp(core,wetPhases);
   vec3 flow=normalize(along-d*dot(d,along)), across=normalize(cross(d,flow));
   float immersion=1.-smoothstep(.895,.952,length(pos));
   float body=smoothstep(.848,.920,length(pos))*mix(.12,1.,float(weave.w<.02));
   float exposed=smoothstep(-.62,.48,pos.z);
   // The fabric remains attached at the crest while submerged ends trail.
   float lag=smoothstep(.002,.064,-weave.w)*clamp(length(shear)*1.8,0.,1.);
   float phase=TAU*(1.31*u-.31*lap+mix(6.,7.,mint)*travel)+2.30*mint-.76*lag;
   float swell=sin(phase), bend=cos(phase), ripple=sin(2.*phase-.52);
   // The current carries the entire sleeve. Stretch and twist change sign
   // across its width. Roll from the back is deliberately more submerged.
   float amplitude=body*mix(.64,1.,exposed);
   float sway=amplitude*(.078*swell+.015*ripple);
   float breadth=amplitude*tangent.w*v*(.073*bend+.023*water.y);
   float rise=amplitude*taper*(.014*bend+.010*v*swell);
   float ebb=water.x*immersion*hem;
   p=normalize(p+across*(sway+breadth+.015*immersion*hem*water.y)
                +flow*(.012*ebb+.015*amplitude*bend))*(length(p)+rise+loft);
   along=normalize(flow+across*(.067*amplitude*bend)-d*(.020*amplitude*swell));
   T=along;
   // Increasing chart v points to the north-facing bank of each sleeve.
   vec3 north=spin(vec3(0,1,0));across*=dot(across,north)<0.?-1.:1.;
   sigma=v*dot(across,L);
   lay=normalize(along*(.48+.18*bend)+across*(.56*slope+.25*swell)+n*.24);
   n=normalize(n+across*(sway-slope-.034*amplitude*swell)
               +along*(.052*ebb+.022*amplitude*swell));

 }
 // Tangential dipole shifts the perceived mass without opening a hole at the shell edge.
 p+=(com-d*dot(com,d))*(kind==0?.95:.84)+d*dot(com,d)*.20;
 // Keep the liquid sphere strictly centered at R_liquid while letting its surface/currents slosh tangentially.
 if(kind==0)p=normalize(p)*length(source);
 for(int i=0;i<4;i++){
   float t=hits[i].w;
   if(t<0.)continue;
   float dist=acos(clamp(dot(d,hits[i].xyz),-.99999,.99999));
   if(wakeDir[i].w>.5){
     vec3 off=d-hits[i].xyz,axis=wakeDir[i].xyz;
     float along=dot(off,axis),side=dot(off,cross(hits[i].xyz,axis));
     float trail=exp(-sq((along+.065-.13*t)/.18)-sq(side/.085)-3.*t)
       *smoothstep(0.,.04,t)*hitAmp[i];
     p+=axis*(.043*trail)+d*(.013*trail);
     n=normalize(n+cross(hits[i].xyz,axis)*(.33*sin(side*32.)*trail));
     wakeGlint+=trail*(.6+.4*cos(side*41.));
     continue;
   }
   float f=dist-(.035+.92*t);
   float env=exp(-f*f/.023-1.48*t)*(1.-smoothstep(.88,1.22,t))
     *smoothstep(0.,.065,t)*hitAmp[i];
   float phase=f*41.;
   p+=d*(.017*env*cos(phase));
   vec3 grad=normalize(d*dot(hits[i].xyz,d)-hits[i].xyz+vec3(.00001));
   n=normalize(n+grad*(.46*sin(phase)+f*2.2*cos(phase))*env);
   if(kind>0){
     // A local compression relaxes under the outgoing water wave. The
     // shared bounded radial map keeps the depressed cloth in its stratum.
     float dent=exp(-sq(dist/.105)-4.2*t)*smoothstep(0.,.025,t)*hitAmp[i];
     p-=d*(.038*dent);
     n=normalize(n-grad*(.42*dist/.105)*dent);
   }
 }
}
 if(kind==0){float r=length(p);
   // Liquid stays centred while the enclosed cloth uses disjoint depth strata.
   float peak=.992;
   float margin=.008;
   if(r>peak-margin)p*=(peak-margin*exp(-(r-peak+margin)/margin))/r;} rawRadius=length(p);
 if(kind>0 && kind<3)p*=fitShell(p,rawRadius)/rawRadius;
 if(scaleXYZ.y!=1.){p*=scaleXYZ;n=normalize(n/scaleXYZ);} axialView=spin(vec3(0,1,0)).z;W=p;N=n;P=kind>0 && kind<3?normalize(pos)*length(p/scaleXYZ):pos;tex=weave;if(pass==1)gl_Position=vec4(dot(p,LX)*.82,dot(p,LY)*.82,-dot(p,L)*.58,1.);else if(kind==3){vec3 pVis=p*(1./.940);gl_Position=vec4(pVis.xy*zoom,-pVis.z*.60,1.);}else gl_Position=vec4(p.xy*zoom,-p.z*.60,1.);}`,un=`#version 300 es
precision highp float;precision highp int;in vec3 P;in vec4 tex;in vec3 pileFrame;in float sigma,rawRadius;uniform int kind,polar,sheetIndex;
${en}
out vec2 blocker;
void main(){
 if(kind>0 && kind<3 && hemCoverage(tex,rawRadius,polar,pileFrame.x,sigma)<.55)discard;
 blocker=vec2(gl_FragCoord.z,1.);
}`,dn=`
const float HDR_RANGE=2.2;
vec3 srgbToLin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 encHDR(vec3 lin){return sqrt(clamp(lin/HDR_RANGE,0.,1.));}
vec3 decHDR(vec3 enc){return enc*enc*HDR_RANGE;}
vec3 studioIBL(vec3 dir,float rough,vec3 roomLin){
  float pKey=mix(14.,1.8,rough),pFill=mix(6.,1.35,rough),pRim=mix(10.,2.1,rough);
  float bgLum=dot(roomLin,vec3(.2126,.7152,.0722));
  vec3 warmWall=mix(vec3(.14,.22,.48),mix(roomLin*1.12,vec3(1.,.96,.92)*max(.52,bgLum*1.20),.24),smoothstep(.02,.22,bgLum));
  float kSoft=pow(clamp(dot(dir,${sn})*.5+.5,0.,1.),pKey);
  float cFill=pow(clamp(dot(dir,normalize(vec3(-.76,.46,.45)))*.5+.5,0.,1.),pFill);
  float rWall=pow(clamp(dot(dir,normalize(vec3(.48,-.78,.38)))*.5+.5,0.,1.),pFill);
  float bRim=pow(clamp(dot(dir,normalize(vec3(-.25,-.55,-.78)))*.5+.5,0.,1.),pRim);
  return vec3(.14,.18,.30)+vec3(1.12,1.09,1.06)*(.72*kSoft)+vec3(.40,.58,1.18)*(.48*cFill)+warmWall*(.38*rWall)+vec3(.34,.44,.88)*(.24*bRim);
}
vec3 agxFilmic(vec3 x){
  x=max(x,vec3(0.));
  float peak=max(x.r,max(x.g,x.b));
  float hi=smoothstep(.45,1.85,peak);
  mat3 inset=mat3(.90,.05,.05,.04,.92,.04,.03,.04,.93);
  vec3 col=mix(x,inset*x,.52*hi);
  const float ks=.68;
  float m=max(col.r,max(col.g,col.b));
  if(m>ks){
    float newM=ks+(1.-ks)*(1.-exp(-(m-ks)/(1.-ks)));
    col*=newM/m;
    col=mix(col,vec3(newM),smoothstep(.85,2.0,m)*.26);
  }
  return pow(clamp(col,0.,1.),vec3(1./2.2));
}
`,fn=`
uniform sampler2D uStudio;
uniform bool uHasStudio;
vec3 studioAt(vec2 radius, float blur) {
  if (!uHasStudio) return bg;
  vec4 sampleColor = textureLod(uStudio, .5 + radius * vec2(1., -1.) / 6., blur);
  return mix(bg, sampleColor.rgb, sampleColor.a);
}
`,pn=`#version 300 es
precision highp float;precision highp int;in vec3 W,N,P,T,lay;in float sigma,rawRadius;uniform int controls,sheetIndex;uniform highp sampler2D behindWater,blockerMap;in vec3 pileFrame;in float horizon;in float axialView;in vec4 tex;uniform int kind;uniform highp sampler2D shadowTex,pileMap,normalMap;uniform int flatRay;uniform vec3 eyeC[2];uniform vec4 coreInv;uniform vec3 eyeAxis[2],eyeAcross[2];uniform vec4 shadowShape[2];uniform float shadowReach[2];in float wakeGlint;uniform int diagnostic;uniform vec3 bg,scaleXYZ;uniform vec2 wetPhases;uniform float travel,napTravel,waterTravel,deepTravel;uniform int polar;uniform int uSkinFrom,uSkinTo;uniform float uSkinProg;layout(location=0) out vec4 outColor;layout(location=1) out vec4 outClothDepth;
${cn}
const vec3 V=vec3(0,0,1);
${dn}
${fn}

float cbrtSafe(float x){return sign(x)*pow(max(abs(x),1e-7),0.33333333);}
vec3 linToOklab(vec3 c){
  c=max(c,vec3(0.));
  float l=0.4122214708*c.r+0.5363325363*c.g+0.0514459929*c.b;
  float m=0.2119034982*c.r+0.6806995451*c.g+0.1073969566*c.b;
  float s=0.0883024619*c.r+0.2817188376*c.g+0.6299787005*c.b;
  float l_=cbrtSafe(l),m_=cbrtSafe(m),s_=cbrtSafe(s);
  return vec3(
    0.2104542553*l_+0.7936177850*m_-0.0040720468*s_,
    1.9779984951*l_-2.4285922050*m_+0.4505937099*s_,
    0.0259040371*l_+0.7827717662*m_-0.8086757660*s_
  );
}
vec3 oklabToLin(vec3 lab){
  float l_=lab.x+0.3963377774*lab.y+0.2158037573*lab.z;
  float m_=lab.x-0.1055613458*lab.y-0.0638541728*lab.z;
  float s_=lab.x-0.0894841775*lab.y-1.2914855480*lab.z;
  float l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_;
  return max(vec3(
     4.0767416621*l-3.3077115913*m+0.2309699292*s,
    -1.2684380046*l+2.6097574011*m-0.3413193965*s,
    -0.0041960863*l-0.7034186147*m+1.7076147010*s
  ),vec3(0.));
}
vec3 oklchMixShortest(vec3 colA,vec3 colB,float w,float pearl){
  vec3 labA=linToOklab(colA),labB=linToOklab(colB);
  float CA=length(labA.yz),CB=length(labB.yz);
  float hA=atan(labA.z,labA.y),hB=atan(labB.z,labB.y);
  float dh=hB-hA;
  if(dh>3.14159265)dh-=6.28318531;
  else if(dh<-3.14159265)dh+=6.28318531;
  float h;
  if(CA<0.004)h=hB;
  else if(CB<0.004)h=hA;
  else h=hA+dh*w;
  float L=mix(labA.x,labB.x,w)+0.055*pearl;
  float C=mix(CA,CB,w)*(1.+0.10*pearl);
  return oklabToLin(vec3(L,C*cos(h),C*sin(h)));
}


struct Pile { vec3 weights; vec2 shift; float shadow; float tip; };
Pile integratePile(vec2 uv,vec2 dx,vec2 dy,vec3 eye,vec3 lamp,float body){
  float height=(1.65/75.)*body;
  // uv is .62 cycles per world radius. Smooth finite-cone grazing limit:
  // a short dense nap hides distant roots before the ray can run sideways.
  vec2 viewRay=.62*height*eye.xy/sqrt(.22+eye.z*eye.z);
  vec2 lightRay=.62*height*lamp.xy/sqrt(.28+lamp.z*lamp.z);
  Pile p;p.shift=flatRay==1?vec2(0.):viewRay;
  // Anchor at the base: overlapping density samples of a filtered continuous field.
  // No cone intersections, alpha tests or quantized hits.
  vec3 mid=textureGrad(pileMap,uv+.50*p.shift,dx,dy).rgb;
  vec3 hi=textureGrad(pileMap,uv+.88*p.shift,dx,dy).rgb;
  float bank=textureGrad(pileMap,uv+.50*p.shift+.54*lightRay,dx,dy).r;
  float excess=bank-mid.r;
  p.shadow=body*smoothstep(-.055,.29,excess-.066*max(lamp.z,0.));
  float path=body/sqrt(.34+.66*eye.z*eye.z);
  vec2 tau=path*vec2(.34+.92*mid.r+.20*mid.b,.11+.82*hi.r);
  vec2 tr=exp(-tau);
  p.weights=vec3(tr.x*tr.y,(1.-tr.x)*tr.y,1.-tr.y);
  p.tip=hi.r;return p;
}
float shadow(vec3 p){
  // Gate cast shadow to the sunlit hemisphere so far-side ribbons on the opposite cap
  // never project shadow-puppet cutouts through the orb onto the shaded lower-left flank.
  float sunlit=smoothstep(.02,.28,dot(normalize(p),L));
  if(sunlit<=.001)return 0.;
  vec2 uv=vec2(dot(p,LX),dot(p,LY))*.41+.5;
  float z=.5-dot(p,L)*.29;
  // Silky 5-tap trilinear-filtered area-light soft shadow from mipmapped blockerMap (ZERO NEAREST jaggies!).
  const vec2 kTap[4]=vec2[4](vec2(.9239,.3827),vec2(-.3827,.9239),vec2(-.9239,-.3827),vec2(.3827,-.9239));
  float rad=.0145;
  vec2 mom=textureLod(blockerMap,uv,2.9).rg*.32;
  for(int i=0;i<4;i++)mom+=textureLod(blockerMap,uv+kTap[i]*rad,2.9).rg*.17;
  if(mom.y<.004)return 0.;
  float dz=z-mom.x/mom.y;
  float occ=mom.y*smoothstep(.0035,.022,dz)*exp(-6.5*max(0.,dz-.045));
  return sunlit*clamp(occ,0.,1.);
}
vec2 eyeShade(vec3 p){
  // The oblique area key is wider than the glint on the glaze.
  const vec3 porcelainKey=vec3(.685,.472,.555);
  float sunlit=smoothstep(-.14,.24,dot(normalize(p),L));
  if(sunlit<=.001)return vec2(0.);
  float occ=0.;
  for(int i=0;i<2;i++){
    vec3 v=p-eyeC[i];
    if(dot(v,v)>shadowReach[i])continue;
    vec3 X=eyeAcross[i],A=eyeAxis[i],Z=cross(X,A);
    vec4 f=shadowShape[i];
    vec3 d=vec3(dot(v,X),dot(v,A)-f.w,dot(v,Z));
    d.z+=(d.x*d.x+d.y*d.y)*(.5/${rn});
    vec3 l=vec3(dot(porcelainKey,X),dot(porcelainKey,A),dot(porcelainKey,Z));
    float s=-d.z/max(l.z,.15);
    if(s<=0.)continue;
    vec2 hit=d.xy+s*l.xy;
    hit.y+=.5*f.z*hit.x*hit.x;
    vec2 qd=abs(hit);
    float r=min(f.x,f.y);vec2 b=f.xy-r;
    float sd=length(max(qd-b,0.))+min(max(qd.x-b.x,qd.y-b.y),0.)-r;
    float w=.024+.29*s;
    occ=max(occ,(1.-smoothstep(-w,w,sd))*smoothstep(.004,.03,s)*exp(-1.05*max(0.,s-.12))*smoothstep(.02,.18,l.z));
  }
  return vec2(occ*sunlit,0.);
}
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise3(vec3 p){vec3 i=floor(p),t=fract(p);t=t*t*t*(t*(6.*t-15.)+10.);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),t.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),t.x),t.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),t.x),mix(hs(i+vec3(0,1,1)),hs(i+1.),t.x),t.y),t.z);}
${$t}
${en}
vec3 toCore(vec3 v){return v+2.*cross(coreInv.xyz,cross(coreInv.xyz,v)+coreInv.w*v);}
// Two differently advected optical strata. Sampling along the refracted ray
// makes the deeper wave front shift relative to the near one as the orb turns.
float waterShelf(vec3 p,float drift){
  vec2 w=waterWarp(p,drift);
  float line=p.y+.36*p.x+.21*sin(2.*p.z+1.6*p.x+TAU*drift)+.135*w.y;
  float curl=.13*sin(2.4*p.x-1.4*p.z+.8*w.x-TAU*drift);
  return .62*exp(-sq((line+.24+curl)/.29))+.38*exp(-sq((line-.12-curl)/.21));
}
vec2 lightUV(vec3 x){return .5+.41*vec2(dot(x,LX),dot(x,LY));}
float gapAt(vec3 x){return (.5-.29*dot(x,L))-texture(shadowTex,lightUV(x)).r;}
float penumbra(float dz){return .006+.24*max(dz,0.);}
vec2 scatterProbe;
float volumeOcc(vec3 x){vec2 uv=lightUV(x);float z=.5-.29*dot(x,L);
 // Estimate the blocker at a small footprint; open water with zero blocker exits early.
 vec2 small=textureLod(blockerMap,uv,4.7).rg;
 if(small.y<.006)return 0.;
 float blockerZ=small.x/small.y;
 float separation=max(z-blockerZ,0.)*smoothstep(.014,.24,small.y);
 float radius=penumbra(separation);scatterProbe+=vec2(max(0.,separation),radius)/3.;float lod=log2(768.*radius);
 vec2 moment=.5*textureLod(blockerMap,uv,lod).rg+
    .25*textureLod(blockerMap,uv+.68*radius*vec2(.86,.5),lod).rg+
    .25*textureLod(blockerMap,uv-.68*radius*vec2(.86,.5),lod).rg;
 float gap=z-moment.x/max(.0039,moment.y);
 return moment.y*smoothstep(-.032,.14,gap)*exp(-2.5*max(0.,gap));}
vec2 entrained(vec3 x){vec2 uv=lightUV(x);float gap=gapAt(x);
 float support=smoothstep(.003,.013,gap)*(1.-smoothstep(.016,.051,gap));if(support<=0.)return vec2(0);
 vec2 stepUV=vec2(2./768.,0.);vec2 grad=vec2(texture(shadowTex,uv-stepUV).r-texture(shadowTex,uv+stepUV).r,
 texture(shadowTex,uv-stepUV.yx).r-texture(shadowTex,uv+stepUV.yx).r);
 return support*grad/sqrt(.00005+dot(grad,grad));}
${tn(`absorption`,e=>e.optics.absorption)}
${tn(`jewel`,e=>e.optics.liquidBase)}
${tn(`crests`,e=>e.fxColors.crest)}
// Raw material probes (including the pre-glass portrait) retain their reference palette.
const vec3 probeAbsorption[4]=vec3[4](vec3(1.08,.69,.29),vec3(.66,1.05,.30),vec3(1.16,.40,.38),vec3(.26,.70,1.42));
const vec3 probeJewel[4]=vec3[4](vec3(.016,.027,.215),vec3(.102,.032,.245),vec3(.004,.174,.207),vec3(.445,.123,.009));
vec3 skinAbsorption(int sid){return diagnostic==0?absorption[sid]:probeAbsorption[sid];}
vec3 skinJewel(int sid){return diagnostic==0?jewel[sid]:probeJewel[sid];}
vec3 skinCrestLin(int sid){return srgbToLin(diagnostic!=0 && sid==1?vec3(1.,.76,.97):crests[sid]);}
float skinCoreWave(vec3 wPos,vec3 pPos,float prog){
  float pCore=smoothstep(.04,.72,prog);
  if(pCore<=.0001)return 0.;
  if(pCore>=.9999)return 1.;
  float front=1.24-1.48*pCore;
  float base=.5+.5*dot(normalize(wPos),normalize(vec3(-.42,.76,.48)));
  if(base<front-.45)return smoothstep(.95,1.,pCore);
  if(base>front+.27)return mix(smoothstep(0.,.05,pCore),1.,smoothstep(.95,1.,pCore));
  float ang=atan(pPos.y,pPos.x);
  float spiral=base
    +.16*sin(ang*2.-prog*7.5+pPos.z*3.2)
    +.18*noise3(4.2*pPos+vec3(0.,prog*2.4,0.));
  float w=smoothstep(front-.11,front+.11,spiral);
  w*=smoothstep(0.,.05,pCore);
  return mix(w,1.,smoothstep(.95,1.,pCore));
}
float skinSilkWave(vec3 wPos,vec3 pPos,float texX,int k,float prog){
  float pSilk=k==2?smoothstep(.21,.96,prog):smoothstep(.15,.88,prog);
  if(pSilk<=.0001)return 0.;
  if(pSilk>=.9999)return 1.;
  float front=1.16-1.40*pSilk;
  float base=.46*(1.-clamp(texX,0.,1.))
    +.38*(.5+.5*dot(normalize(wPos),normalize(vec3(-.42,.76,.48))));
  if(base<front-.40)return smoothstep(.95,1.,pSilk);
  if(base>front+.24)return mix(smoothstep(0.,.05,pSilk),1.,smoothstep(.95,1.,pSilk));
  float ang=atan(pPos.y,pPos.x);
  float spiral=base
    +.14*sin(ang*2.-prog*7.2+pPos.z*3.0)
    +.16*noise3(4.5*pPos+vec3(texX*2.4,prog*2.2,0.));
  float w=smoothstep(front-.10,front+.10,spiral);
  w*=smoothstep(0.,.05,pSilk);
  return mix(w,1.,smoothstep(.95,1.,pSilk));
}
float skinCrestFactor(float w,float prog){
  return pow(clamp(4.*w*(1.-w),0.,1.),1.45)*smoothstep(0.,.08,prog)*(1.-smoothstep(.90,1.,prog));
}
// Linear radiance returned by the far wall, the suspended water column,
// and the caustic footprint on the lower hemisphere, respectively.
struct WaterLight {
  float thickness;
  float skylight;
  float haze;
  float occlusion;
  float pool;
  float focus;
};
vec3 colorizeLiquid(int sid,WaterLight water){
  vec3 window,scatter,bounce;
  if(diagnostic==0){
    if(sid==1){
      window=vec3(.78,.82,1.02);
      scatter=vec3(.38,.32,.74);
      bounce=vec3(.66,.58,1.18);
    }else if(sid==2){
      window=vec3(.88,.96,.95);
      scatter=vec3(.22,.72,.72);
      bounce=vec3(.44,.88,.92);
    }else if(sid==3){
      window=vec3(.72,.56,.38);
      scatter=vec3(.54,.30,.09);
      bounce=vec3(1.36,.84,.18);
    }else{
      window=vec3(.34,.44,.76);
      scatter=vec3(.14,.16,.42);
      bounce=vec3(.30,.58,1.06);
    }
  }else if(sid==1){
    window=vec3(.88,.78,.92);
    scatter=vec3(.57,.38,.47);
    bounce=vec3(1.12,.72,.89);
  }else if(sid==2){
    window=vec3(.90,.90,.88);
    scatter=vec3(.24,.63,.61);
    bounce=vec3(.38,.75,.78);
  }else if(sid==3){
    window=vec3(.38,.38,.29);
    scatter=vec3(.38,.20,.036);
    bounce=vec3(1.26,.74,.058);
  }else{
    window=vec3(.16,.20,.42);
    scatter=vec3(.09,.068,.22);
    bounce=vec3(.19,.40,.84);
  }
  vec3 trans=exp(-water.thickness*skinAbsorption(sid));
  vec3 direct=window*trans*water.skylight;
  vec3 medium=scatter*(1.-trans)*water.haze;
  // A blocked path still receives light from the rest of the vessel.
  // Occlusion progressively replaces the window with the denser jewel.
  float clarity=sid==0?.55:sid==2?.30:1.;
  vec3 indirect=bounce*(water.pool+clarity*water.focus);
  // On the pale cuts the transmitted light fans out across more of the floor.
  if(sid==1 || sid==2)indirect+=scatter*water.skylight*.22;
  // The exposed lower liquid receives more bounced colour than the
  // shaded core behind the weave. Follow the same bent ray as the caustic.
  if (uHasStudio) {
    vec3 returnLight=srgbToLin(studioAt(-W.xy * 1.75, 4.0));
    float lower=smoothstep(-.3,.93,-W.y);
    float exposed=(.38+.62*lower)*(1.-.57*water.occlusion);
    indirect+=returnLight*(.14*exposed+.38*water.pool)*sqrt(trans);
  }
  return skinJewel(sid)+mix(direct+medium,.24*medium,water.occlusion)+indirect;
}
vec3 liqEyeShadowTint(int sid){
  if(sid==1)return vec3(.16,.026,.29);
  if(sid==2)return vec3(.005,.143,.219);
  if(sid==3)return vec3(.362,.102,.012);
  return vec3(.012,.016,.206);
}
vec3 sapphire(vec3 p,vec3 g,vec3 n){
  vec3 wr=refract(-V,n,1./1.334), ray=toCore(wr);
  float path=max(.07,-2.*dot(p,ray));
  float a=2.*waterTravel, b=2.*deepTravel;
  vec2 flow=(controls&2)==0?entrained(W):vec2(0);
  p+=toCore((LX*flow.x+LY*flow.y)*.018);
  vec2 ripple=submergedWarp(p,vec2(a,deepTravel));
  vec3 surf=p+.065*vec3(ripple,-ripple.x*.48);
  vec3 farP=p+ray*path*.41;
  vec2 under=waterWarp(farP,b);
  vec3 deep=farP+.16*vec3(under.y,-under.x,.30);
  float nearShelf=waterShelf(surf,a), farShelf=waterShelf(deep,b);

  // Three stratified blocker samples along the refracted chord. The small,
  // stationary subpixel offset breaks up layers without temporal sparkle.
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
  float oc=0.;
  if((controls&1)==0){
    for(int i=0;i<3;i++){
      float t=(float(i)+.5+.16*jitter)/3.;
      oc+=volumeOcc(W+wr*path*t)*(.48-.30*t);
    }
  }
  WaterLight water;
  water.thickness=path*(.92+.094*under.x-.12*nearShelf);
  float upper=smoothstep(-.32,.72,g.y);
  float well=smoothstep(.06,.80,-g.y);
  float sky=exp(-3.2*sq(g.x+.40)-6.*sq(g.y-.52));
  float south=smoothstep(.06,.68,-g.y+.068*ripple.x);
  water.skylight=.08+.42*upper+.44*sky+.39*south+.14*farShelf;
  // Light leaking through the outer shoulder is refracted through both
  // currents. Its width grows with depth, keeping the negative space quiet.
  float shaft=g.x+.38+.36*g.y+.08*ripple.x;
  float caul=exp(-16.*sq(shaft)-20.*sq(g.y-.51+.10*under.x));
  water.haze=.042+.14*nearShelf+.18*farShelf+.08*upper+.20*caul;
  water.skylight+=.15*caul;
  water.occlusion=smoothstep(.045,.66,oc);

  // The studio floor stays below the orb. A moving wave normal from each
  // depth bends its footprint, so the folds of light follow the current.
  vec2 q=g.xy+.042*under+.035*ripple;
  float foot=exp(-3.8*sq(q.x+.27)-17.*sq(q.y+.78));
  float apron=exp(-28.*sq(q.x+.36)-84.*sq(q.y+.76));
  vec2 ca=q*vec2(8.5,11.3)+vec2(.36,1.30);
  vec2 bend=sin(ca.yx+.51*under+vec2(1.6,-.8));
  vec2 folds=sin(ca+.97*bend+.43*ripple);
  vec2 streak=exp(-folds*folds*vec2(21.,16.));
  float focus=.17*streak.x+.23*streak.y+.96*streak.x*streak.y;
  water.pool=(.21*foot+.78*apron+.062*well)*(.94+.09*under.y);
  water.focus=foot*focus*.92;
  if(uSkinFrom==uSkinTo || uSkinProg>=.9999)return colorizeLiquid(uSkinTo,water);
  float w=skinCoreWave(W,p,uSkinProg);
  if(w<=.001)return colorizeLiquid(uSkinFrom,water);
  if(w>=.999)return colorizeLiquid(uSkinTo,water);
  vec3 from=colorizeLiquid(uSkinFrom,water), to=colorizeLiquid(uSkinTo,water);
  float crest=skinCrestFactor(w,uSkinProg);
  return oklchMixShortest(from,to,w,.55*crest)+.48*crest*skinCrestLin(uSkinTo);
}
struct SilkLight {
  float key,sky,graze,limbTurn,body,grain;
  Pile pile;
  vec3 ibl;
  float studioKey,turnShoulder,lipGraze,airHemLift,lip;
  float path,ingress,sunk,eyeShadow;
  vec4 behind;
};
vec3 colorizeSilk(int sid,float mint,float dye,SilkLight light){
  float key=light.key,sky=light.sky,graze=light.graze,limbTurn=light.limbTurn;
  Pile pile=light.pile;
  vec3 root,middle,tip,fillPlush;
  if(sid==1 && diagnostic==0){
    // Violet silk and dreamy starry-mist ice periwinkle, with deep indigo pile roots.
    root=mix(vec3(.19,.034,.33),vec3(.082,.064,.34),mint);
    middle=mix(vec3(.67,.236,1.02),vec3(.34,.39,.90),mint);
    tip=mix(vec3(1.23,.72,1.36),vec3(.82,.86,1.14),mint);
    fillPlush=mix(vec3(.38,.146,.45),vec3(.21,.23,.48),mint);
  }else if(sid==1){
    // Reference probe.
    root=mix(vec3(.255,.025,.113),vec3(.158,.023,.44),mint);
    middle=mix(vec3(.76,.192,.33),vec3(.56,.156,.98),mint);
    tip=mix(vec3(1.26,.70,.82),vec3(.96,.54,1.36),mint);
    fillPlush=vec3(.39,.125,.27);
  }else if(sid==2){
    // Moonstone takes a lilac reflection in daylight and ice at night.
    root=mix(vec3(.008,.125,.169),vec3(.18,.34,.32),mint);
    middle=mix(vec3(.17,.545,.578),vec3(.925,.855,.727),mint);
    tip=mix(vec3(.80,1.20,1.24),vec3(1.36,1.28,1.12),mint);
    float night=1.-smoothstep(.10,.65,bg.g);
    root=mix(root,vec3(.012,.095,.24),.65*night);
    middle=mix(middle,mix(vec3(.62,.57,.98),vec3(.26,.64,1.04),night),mint*.72);
    tip=mix(tip,mix(vec3(1.21,1.10,1.40),vec3(.66,1.27,1.55),night),mint*.84);
    fillPlush=vec3(.126,.31,.29);
  }else if(sid==3){
    // Champagne and ivory.
    root=mix(vec3(.352,.117,.016),vec3(.54,.29,.092),mint);
    middle=mix(vec3(.83,.429,.118),vec3(1.08,.822,.533),mint);
    tip=mix(vec3(1.26,.989,.618),vec3(1.38,1.28,1.06),mint);
    fillPlush=vec3(.43,.256,.092);
  }else{
    // Lavender and glacial cyan.
    root=mix(vec3(.058,.039,.255),vec3(.037,.183,.342),mint);
    middle=mix(vec3(.36,.258,.742),vec3(.138,.54,.686),mint);
    tip=mix(vec3(1.03,.94,1.38),vec3(.788,1.25,1.31),mint);
    float greenRoom=smoothstep(.0,.045,bg.g-bg.r);
    tip=mix(tip,mix(vec3(1.25,.91,1.16),vec3(.62,1.34,1.22),greenRoom),.26);
    middle=mix(middle,vec3(.08,.59,.52),mint*greenRoom*.37);
    fillPlush=mix(vec3(.23,.172,.35),vec3(.106,.323,.36),mint);
  }
  if(diagnostic==0 && sid!=1){
    middle*=1.045;
    tip*=1.025;
  }
  vec3 sheenLight=mix(light.ibl,tip,.32);
  vec3 cloth=mix(mix(root,middle,dye),mix(middle,tip,dye),dye);
  vec3 buried=mix(root,cloth,(.54+.30*key)*(.74+.26*sky));
  vec3 waist=mix(root,cloth,.75+.20*key);
  float sheen=clamp((.08+.58*graze)*(.32+.68*key)*sky+.24*limbTurn*(.48+.52*sky),0.,.62);
  vec3 litTip=mix(cloth,tip,sheen+.07*key);
  litTip=mix(litTip,light.grain>0.?tip:root,min(.45,abs(light.grain)));
  waist=mix(waist,root,pile.shadow*(.25+.115*key));
  vec3 c=pile.weights.x*buried+pile.weights.y*waist+pile.weights.z*litTip;
  c+=sheenLight*fillPlush*(graze*sky*.26+limbTurn*(.52+.48*sky)*.30)*light.body;
  // Diffuse pile plus a wider pearly shoulder on the twisted filament.
  float satin=light.lipGraze*.21+light.airHemLift*.32+.22*light.lip+.075*light.studioKey*key;
  c=mix(c,tip,clamp(satin,0.,.46));
  c=mix(c,root,.12*light.turnShoulder*(1.-.62*key));
  float behindA=light.behind.a;
  vec3 base=skinJewel(sid);
  vec3 water=behindA>.004?decHDR(light.behind.rgb/behindA):base;
  vec3 trans=exp(-light.path*skinAbsorption(sid));
  c=mix(mix(base,water,.58),c,trans);
  float bleed=light.ingress*(.28+.52*smoothstep(-.28,.29,-sigma));
  c=mix(c,water,1.-(1.-bleed)*(1.-.75*light.sunk));
  if(sheetIndex==4)c=mix(c,water,.32*behindA);
  float fog=1.-smoothstep(.10,.72,tex.z);
  c=mix(c,water,(.18+.14*mint)*fog*behindA);
  c=mix(c,liqEyeShadowTint(sid),.48*light.eyeShadow);
  if (uHasStudio) {
    // Folds facing the podium catch a coloured, diffuse return even away
    // from the glass rim. Keep the dark pile roots and moving highlights.
    vec3 field=srgbToLin(studioAt(W.xy+N.xy*1.35,4.0));
    float back=.42+.58*smoothstep(-.54,.72,-N.y);
    float weave=back*(.098+.20*graze+.15*light.lip);
    c=mix(c,c*sqrt(field)+field*.66,weave);
  }
  c+=tip*.078*wakeGlint;
  return c;
}
void main(){outClothDepth=vec4(gl_FragCoord.z,1.,0.,1.);vec3 n=normalize(N),g=normalize(W);vec3 c;vec3 p=normalize(P);
 if(kind==0){
   // True 3D bare liquid sphere silhouette (R_liquid = 0.940) with
   // spec-legal continuous analytic sub-pixel limb coverage; zero redundant outer proxy ring.
   vec3 equator=normalize(vec3(W.xy,.032)); float merge=1.-smoothstep(.04,.31,max(0.,n.z));
   n=normalize(mix(n,equator,merge));g=normalize(mix(g,equator,merge));p=normalize(mix(p,toCore(equator),merge));
   if(diagnostic==11){outColor=vec4(length(entrained(W)),max(0.,gapAt(W)),penumbra(gapAt(W))*8.,1.);return;}
   if(diagnostic==2){outColor=vec4(.5,.5,.5,1);return;}
   scatterProbe=vec2(0.);c=sapphire(p,g,n);
   if(diagnostic==13){outColor=vec4(scatterProbe*vec2(2.,8.),gl_FragCoord.z,1);return;}
   float sh=shadow(W);vec2 es=eyeShade(W);
   // Skin-matched floating directional soft shadow from hovering eyes & raised velvet folds.
   vec3 shTint=(uSkinFrom==uSkinTo || uSkinProg>=.9999)?liqEyeShadowTint(uSkinTo):(uSkinProg<=.0001?liqEyeShadowTint(uSkinFrom):mix(liqEyeShadowTint(uSkinFrom),liqEyeShadowTint(uSkinTo),skinCoreWave(W,p,uSkinProg)));
   c=mix(c,shTint,clamp(.26*sh+.67*es.x,0.,.70));
   float pxWorld=max(1e-5,length(vec2(dFdx(W.x),dFdy(W.x))));
   float liqCov=(diagnostic==0 || diagnostic==10)?smoothstep(-.15,1.55,(length(W)-length(W.xy))/pxWorld):1.;
   outColor=vec4(encHDR(c)*liqCov,liqCov);return;}
 else if(kind<3){
  // Early ALU discard of back-hemisphere & back-of-sleeve fragments before any texture fetches.
  // Keep front hemisphere right up to g.z = 0 at full 1.0 coverage so proud rims never pinhole.
  if(g.z<-.06 || (polar==0 && tex.z<-.025))discard;
  float radius=length(P);
  float distanceMM=edgeMM(tex,pileFrame.x,polar),span=hemSpan(sigma);
  vec4 behindRaw=texelFetch(behindWater,ivec2(gl_FragCoord.xy),0);
  float behindA=behindRaw.a;
  // Inclined optical fibres: compute before silhouette dome so pole-grazing transparent tips
  // retract cleanly inside R_liquid (0.9385 < 0.9400) instead of painting open-air ghost streaks!
  float shoulder=smoothstep(.15,.80,-p.z), belly=smoothstep(-.36,.48,p.x);
  float tipPath=mix(.22,1.,shoulder), rootPath=mix(.89,1.,belly);
  float fibrePath=mix(1.,axialView>0.?tipPath:rootPath,pow(abs(axialView),3.));
  // Smooth zero-deadzone C2 archV^2 cushion dome (never carves cliff notches like high-threshold
  // smoothstep, and smoothly tucks side hems, narrow tails & pole tips inside R_liquid = 0.9385 < 0.9400).
  float hem=1.-smoothstep(.15,span+1.5,distanceMM);
  float edgeInWater=hemCoverage(tex,rawRadius,polar,pileFrame.x,sigma);
  float dmmFW=max(1e-4,fwidth(distanceMM));
  float pxWorld=max(1e-5,length(vec2(dFdx(W.x),dFdy(W.x))));
  float rxy=length(W.xy);
  float proudSheet=float(sheetIndex==0 || sheetIndex==2);
  float archV=max(0.,1.-sq(2.*tex.y-1.));
  float hemRoll=archV*archV*(sheetIndex==2?smoothstep(.08,.48,tex.z):smoothstep(.06,.42,tex.z));
  float breadthRoll=sheetIndex==2?smoothstep(.138,.200,pileFrame.x):smoothstep(.135,.215,pileFrame.x);
  float endRoll=smoothstep(.938,.956,rawRadius)*breadthRoll*smoothstep(.35,.85,fibrePath);
  float dome=proudSheet*hemRoll*endRoll;
  float trueR=mix(.9385,length(W),dome);
  float fEdge=trueR-rxy;
  float fwEdge=max(pxWorld,length(vec2(dFdx(fEdge),dFdy(fEdge))));
  float limbRaw=smoothstep(.15,2.45,(length(W)-rxy)/pxWorld);
  float limbAir=smoothstep(.20,2.35,fEdge/fwEdge);
  float airEdge=smoothstep(.18,max(1.20,2.2*dmmFW),distanceMM)*smoothstep(.05,.30,tex.z)*smoothstep(.934,.950,rawRadius)*smoothstep(.03,.20,dome);
  float limbCov=mix(limbAir,limbRaw,smoothstep(.20,.85,behindA))*smoothstep(-.055,-.005,g.z);
  float density=mix(airEdge,edgeInWater,smoothstep(.05,.92,behindA))*limbCov;
  // Liquid surface sits at R_liquid = 0.940 beneath outer-wrapped velvet;
  // water-column extinction applies strictly inside the liquid column (behindA > 0).
  float column=max(0.,sqrt(max(0.,.940*.940-dot(P,P)*(1.-g.z*g.z)))-radius*g.z);
  float submerged=(1.-smoothstep(.888,.940,radius))*mix(.38,1.,hem);
  density*=exp(-.96*column*submerged*behindA);
  // At the silhouette of the small polar cushion we see the roll turn
  // under, not a hard lavender cut on top of the sapphire.
  if(polar==1)density*=smoothstep(-.065,.33,dot(n,V));
  // Transmissive end-on fibre attenuation applies strictly over water (never ghosting into open air!).
  density*=mix(1.,fibrePath,behindA);
  // The subordinate rear petal hangs deeply into the back water; keep it
  // whisper-soft so the back sapphire ocean reads calm and scratch-free.
  if(sheetIndex==4)density*=.94;
  if(density<.0015)discard;
  bool outerHero=(sheetIndex==0 || sheetIndex==2);
  float sh=outerHero?shadow(W):0.;vec2 es=sheetIndex==4?vec2(0.):eyeShade(W);
  float lap=returnLeg(tex.x,outerHero);
  float mintLayer=float(kind==2), wave=napWave(tex.x,tex.y,napTravel,mintLayer,lap);
  if(diagnostic==2){outColor=vec4(vec3(.5+.45*wave),density);return;}
  // Distance along the seam, distance across the sleeve (orb-radius units).
  // Metric UVs keep a square patch of pile square even on a narrow tip.
  vec2 uvPile=.62*vec2(TAU*tex.x,(2.*tex.y-1.)*pileFrame.x)+vec2(.27,.18)*mintLayer;
  uvPile.x+=(4.-.62*TAU)*lap;
  float opticalDepth=max(0.,column)+max(0.,.935-radius);
  float defocus=smoothstep(.035,.24,opticalDepth+3.2*max(0.,-tex.w));
  float filterWidth=exp2(3.2*defocus+1.7*hem);
  vec2 dx=filterWidth*dFdx(uvPile),dy=filterWidth*dFdy(uvPile);
  if(outerHero){vec3 actual=normalize(cross(dFdx(W),dFdy(W))+vec3(1e-10));n=normalize(mix(n,faceforward(actual,-n,actual),.48));}
  vec3 tangent=normalize(T-n*dot(n,T)+vec3(.000001)), across=normalize(cross(n,tangent));
  // Fitted across-axis follows the interpolated material lay, not a screen derivative.
  float body=smoothstep(.03,.66,density)*(1.-.75*hem);
  if(diagnostic==7 || diagnostic==14){outColor=vec4(body,max(0.,dot(n,L)),.5+.5*sigma,density);return;}
  if(diagnostic==9){outColor=vec4(density,.5+.5*sigma,clamp(distanceMM/(span*2.),0.,1.),density);return;}
  vec3 Tv=vec3(dot(V,tangent),dot(V,across),dot(V,n));
  vec3 Tl=vec3(dot(L,tangent),dot(L,across),dot(L,n));
  Pile pile;
  float ph=fract(3.*napTravel), phB=fract(3.*napTravel+.5), blend=.5-.5*cos(TAU*ph);
  float cloud;
  if(outerHero || diagnostic!=0){
    pile=integratePile(uvPile,dx,dy,Tv,Tl,body);
    vec2 micro=textureGrad(normalMap,uvPile+pile.shift*.78,dx,dy).rg*2.-1.;
    n=normalize(n+.022*(1.-.86*defocus)*(micro.x*tangent+micro.y*across));
    cloud=textureGrad(pileMap,uvPile+vec2(.12*mix(phB,ph,blend),0),dx,dy).g-.5;
  }else{
    // The rear petal is diffused under water:
    // skip heavy 2K anisotropic multi-tap pile integration while preserving smooth optical depth.
    vec3 pm=texture(pileMap,uvPile).rgb;
    pile.shift=vec2(0.);pile.shadow=.12*body;pile.tip=pm.r;
    float pPath=body/sqrt(.34+.66*Tv.z*Tv.z);
    vec2 tr=exp(-pPath*vec2(.34+.92*pm.r+.20*pm.b,.11+.82*pm.r));
    pile.weights=vec3(tr.x*tr.y,(1.-tr.x)*tr.y,1.-tr.y);
    cloud=pm.g-.5;
  }
  if(diagnostic==5){outColor=vec4(tex.xy,1.,density);return;}
  if(diagnostic==6){outColor=vec4(.5+pile.shift*32.,pile.shadow,density);return;}
  // Broad brushed regions lead the raised folds; only their optical lay
  // advects, never the R/B tuft values or the normal-map coordinates.
  cloud+=.46*cos(TAU*(1.55*tex.x+.45*lap+4.*napTravel)+1.14*tex.y+.7*mintLayer);
  float front=smoothstep(-.36,.70,p.z);
  float mint=kind==2?mix(.98,.78+.22*smoothstep(-.84,-.13,p.x+.39*p.y),front):0.;
  float height=smoothstep(.895,.972,rawRadius), key=clamp((dot(n,L)+.52)/1.52,0.,1.);
  vec3 nap=normalize(n+tangent*(.24+.14*wave)+across*.14*pileFrame.z);
  vec3 silkRoom=srgbToLin(bg);
  if (uHasStudio) {
    vec3 reflected=reflect(-V,nap);
    vec3 local=srgbToLin(studioAt(W.xy+reflected.xy*1.58,4.5));
    silkRoom=mix(silkRoom,local,.62);
  }
  vec3 ibl=studioIBL(nap,.92,silkRoom);
  float studioKey=clamp(dot(ibl,vec3(.24,.54,.22))*.68,0.,1.18);
  float broadside=clamp(dot(nap,V),0.,1.), graze=pow(1.-broadside,1.40);
  float limbTurn=pow(1.-clamp(g.z,0.,1.),1.85)*smoothstep(.935,.956,radius);
  float facing=smoothstep(-.88,.55,p.x+.48*p.y), ridge=pileFrame.y;
  float illumination=.35*key+.20*studioKey+.22*height+.15*smoothstep(-.48,.82,dot(g,L))+.08*tex.z;
  float roll=illumination+.40*ridge+.19*front*(facing-.52)-.16*sh-.09*es.x-.08*hem
             +.058*cloud-.095*broadside-.44*horizon;
  roll+=.095*dot(normalize(lay),normalize(V+L))*body;
  roll+=wave*(.040+.072*key)*(1.-.55*hem);
  float fluting=smoothstep(.08,.60,abs(pileFrame.z));
  roll-=.13*fluting*(1.-.52*key)+.11*(1.-key)*body;
  roll-=.26*mintLayer*sq(2.*tex.y-1.);
  roll-=.18*smoothstep(.002,.045,-tex.w);
  roll-=.10*(1.-smoothstep(-.82,.40,g.y))*body;
  // Preserve mid-tones between lobes, especially on the return leg.
  float dye=smoothstep(.108,1.21,roll-.158*(1.-front));
  float turn=2.*tex.y-1.-.22*sin(TAU*(2.4*tex.x-.4*lap+7.*travel));
  dye*=1.-mintLayer*.47*smoothstep(.10,.94,abs(turn));
  // Broad velvet and a narrower satin reflection share the same travelling
  // cross-section. Follow the curl of the actual fold, including its return.
  float crest=exp(-sq((turn+.19)/.19));
  float fold=exp(-sq((pileFrame.z+.15)/.46))*smoothstep(-.16,.52,ridge);
  float satin=mix(fold,crest,mintLayer)*body*(.38+.62*key);
  dye=mix(dye,1.,.43*satin);
  // Modulate only the dye on the rolled lip. The closed silhouette, pleat
  // depth and strand widths are fixed by the original mesh and tension.
  float band=TAU*(3.*tex.x+2.*travel)+.8*wave;
  float drift=sin(band+.93*sin(band+.6)+1.4*tex.y);
  float rolled=turn+.17*drift;
  dye*=1.-.46*mintLayer*exp(-sq((rolled-.39)/.24));
  float lipLine=2.*tex.y-1.+.79+.037*drift;
  float silkLine=exp(-sq(lipLine/.068))+.48*exp(-sq((lipLine-.17)/.066));
  dye=mix(dye,1.,.24*silkLine*body);
  float sky=1.-horizon;
  vec2 threadUV=(uvPile+.68*pile.shift)*vec2(.32,1.);
  threadUV.x+=(1.-4.*.32)*lap;
  float thread=outerHero?texture(pileMap,threadUV).r-.5:0.;
  float grainLight=((pile.tip-.5)*(.106+.047*key)+.060*thread*key*smoothstep(.26,.90,dye))*(1.-.88*defocus);
  grainLight+=.36*satin;
  float proudZone=smoothstep(.936,.955,radius);
  float turnShoulder=exp(-sq((g.z-.26)/.13))*proudZone*body;
  float lipGraze=pow(1.-clamp(g.z,0.,1.),2.35)*proudZone*body*(1.-.45*hem);
  float airHemLift=(1.-behindA)*hem*smoothstep(.935,.956,radius);
  float lip=sq(1.-abs(Tv.z))*smoothstep(.03,.40,ridge)*sky*key*body;
  float wetDepth=max(0.,.942-radius)*behindA;
  float skirt=.030*hem*(1.-smoothstep(.935,.964,radius));
  float path=6.2*max(0.,-tex.w)+(column*(.28+.72*hem)+skirt)*behindA
             +wetDepth*2.8;
  float ingress=(1.-smoothstep(span*.46,span*1.85,distanceMM))*behindA;
  float sunk=(1.-smoothstep(.68,.97,density))*smoothstep(-.10,.30,-sigma)*behindA;
  float halfChord=-dot(W,L);float chord=halfChord+sqrt(max(0.,halfChord*halfChord+.911*.911-dot(W,W)));
  SilkLight light=SilkLight(key,sky,graze,limbTurn,body,grainLight,pile,ibl,
    studioKey,turnShoulder,lipGraze,airHemLift,lip,max(0.,path+.08*chord),
    ingress,sunk,es.x,behindRaw);
  float w=1.;
  if(uSkinFrom!=uSkinTo && uSkinProg<.9999)
    w=skinSilkWave(W,p,tex.x-lap,kind,uSkinProg);
  c=colorizeSilk(w>=.999?uSkinTo:uSkinFrom,mint,dye,light);
  if(w>.001 && w<.999){
    vec3 target=colorizeSilk(uSkinTo,mint,dye,light);
    float waveCrest=skinCrestFactor(w,uSkinProg);
    c=oklchMixShortest(c,target,w,.45*waveCrest);
    c+=.38*waveCrest*(.55+.45*graze)*skinCrestLin(uSkinTo);
  }
  outColor=vec4(encHDR(c),density);return;}
 outColor=vec4(0.);}`,mn=`#version 300 es
precision highp float;precision highp int;
uniform int diagnostic;
in vec3 W,N;in vec4 tex;
uniform vec3 bg,scaleXYZ;
uniform float zoom;
uniform vec2 invSize;
uniform vec3 symA,symU,symR;
uniform vec4 symCtrl,symScale;
uniform int uSkinFrom,uSkinTo;
uniform float uSkinProg;
const vec3 V=vec3(0,0,1);
${dn}
vec3 skinOrbBounce(int sid){
  if(sid==1)return vec3(.40,.22,.60);
  if(sid==2)return vec3(.18,.50,.54);
  if(sid==3)return vec3(.60,.40,.16);
  return vec3(.26,.30,.66);
}
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outDepth;
float zOrbAt(vec2 frag){
  vec2 xy=(2.*frag*invSize-1.)/zoom/scaleXYZ.xy;
  return .5-.30*scaleXYZ.z*sqrt(max(0.,${nn}*${nn}-dot(xy,xy)));
}
float sdSeg(vec2 p,vec2 a,vec2 b){
  vec2 pa=p-a,ba=b-a;
  float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);
  return length(pa-ba*t);
}
float sdUnevenCap(vec2 p,vec2 a,vec2 b,float ra,float rb){
  p-=a;b-=a;
  float h=dot(b,b);
  vec2 q=vec2(dot(p,vec2(b.y,-b.x)),dot(p,b))/max(h,1e-6);
  q.x=abs(q.x);
  float b0=ra-rb;
  vec2 c=vec2(sqrt(max(0.,h-b0*b0)),b0);
  float k=c.x*q.y-c.y*q.x;
  float m=dot(c,q),n=dot(q,q);
  if(k<0.)return sqrt(h*n)-ra;
  if(k>c.x)return sqrt(h*(n+1.-2.*q.y))-rb;
  return m-ra;
}
float sdBaseCapsule(vec2 p){
  return sdSeg(p,vec2(0.,-.112),vec2(0.,.112))-.106;
}
float sdStar4Shape(vec2 p,float spin){
  float ang=.045*sin(spin*1.4);
  float ca=cos(ang),sa=sin(ang);
  p=mat2(ca,-sa,sa,ca)*p;
  vec2 q=abs(vec2(p.x*1.02,p.y*.94));
  if(q.y>q.x)q=q.yx;
  const float tip0=.144,D=.1260,Rc=.1273;
  float hl=dot(q-vec2(tip0,0.),vec2(D,tip0-D));
  float d=hl>=0.?length(q-vec2(tip0,0.)):(Rc-length(q-vec2(D,D)));
  return (d-.017)*.94;
}
float sminE(float a,float b,float k){
  float h=max(k-abs(a-b),0.)/k;
  return min(a,b)-h*h*h*k*(1./6.);
}
float sdSpecialEye(vec2 p,int id,float side,float spin){
  if(id==1){
    float ang=spin*side;
    float ca=cos(ang),sa=sin(ang);
    vec2 q=mat2(ca,-sa,sa,ca)*p;
    q.x*=-side;
    const float kMaxR=.142,kThMax=14.137167,kA=kMaxR/kThMax,kPitch=kA*6.2831853;
    float r=length(q);
    float a0=mod(atan(q.y,q.x),6.2831853);
    float nEst=floor((r-kA*a0)/kPitch+.5);
    float dSp=r;
    for(int j=-1;j<=1;j++){
      float th=clamp((nEst+float(j))*6.2831853+a0,0.,kThMax);
      for(int it=0;it<2;it++){
        float ct=cos(th),st=sin(th);
        vec2 cp=(kA*th)*vec2(ct,st);
        dSp=min(dSp,length(q-cp));
        vec2 dp=kA*vec2(ct-th*st,st+th*ct);
        float stp=clamp(dot(q-cp,dp)/max(dot(dp,dp),1e-6),-.55,.55);
        th=clamp(th+stp,0.,kThMax);
      }
      vec2 cp=(kA*th)*vec2(cos(th),sin(th));
      dSp=min(dSp,length(q-cp));
    }
    return sminE(dSp-.0172,r-.021,.012);
  }
  if(id==2){
    return sdStar4Shape(p,spin);
  }
  if(id==3){
    const float sc=.212;
    vec2 q=(p+vec2(0.,.52*sc))/sc;
    q.x=abs(q.x);
    float dh;
    if(q.y+q.x>1.)dh=length(q-vec2(.25,.75))-.35355339;
    else{
      vec2 m1=q-vec2(0.,1.);
      vec2 m2=q-.5*max(q.x+q.y,0.);
      dh=sqrt(min(dot(m1,m1),dot(m2,m2)))*sign(q.x-q.y);
    }
    return dh*sc-.005;
  }
  if(id==4){
    vec2 q=vec2(p.x*side,abs(p.y));
    return sdSeg(q,vec2(-.082,0.),vec2(.088,.078))-.028;
  }
  if(id==5){
    return sdSeg(abs(p),vec2(0.),vec2(.082,.082))-.028;
  }
  if(id==6){
    vec2 q=vec2(p.x*side,p.y);
    float dMain=sdUnevenCap(q,vec2(-.046,.056),vec2(.026,-.024),.043,.075);
    float wob=.004*sin(spin*4.2);
    float dTear=length(q-vec2(.114,-.084+wob))-.026;
    return min(dMain,dTear);
  }
  if(id==7){
    return sdSeg(p,vec2(-.095,0.),vec2(.095,0.))-.028;
  }
  if(id==8){
    vec2 q=vec2(p.x*side,p.y);
    float dBase=sdSeg(q,vec2(0.,-.032),vec2(0.,.034))-.095;
    float dCut=dot(q-vec2(0.,.028),vec2(-.5400,.8417));
    float hk=max(.020-abs(dBase-dCut),0.)/.020;
    return max(dBase,dCut)+hk*hk*hk*.020*(1./6.);
  }
  if(id==9){
    float r=length(p);
    float dotR=.035+.005*sin(spin);
    return min(abs(r-.105)-.025,r-dotR);
  }
  if(id==10){
    return abs(sdSeg(p,vec2(0.,-.042),vec2(0.,.042))-.078)-.026;
  }
  if(id==11){
    if(side<0.)return sdStar4Shape(p,spin);
    vec2 qa=vec2(abs(p.x),p.y+.076);
    const vec2 scA=vec2(.8468,.5319);
    float dArc=(scA.y*qa.x>scA.x*qa.y)?length(qa-scA*.122):abs(length(qa)-.122);
    return dArc-.031;
  }
  vec2 q=abs(p);
  const vec2 v0=vec2(0.,.158),v1=vec2(.048,.062),v2=vec2(.122,0.);
  bool ins=dot(q-v0,vec2(.096,.048))<0.||dot(q-v1,vec2(.062,.074))<0.;
  float dB=min(sdSeg(q,v0,v1),sdSeg(q,v1,v2));
  return (ins?-dB:dB)-.012;
}
float mapSym3D(vec3 P){
  const float R=${rn},h=${an};
  float pr=length(P);
  vec3 dir=P/max(pr,1e-6);
  float ca=dot(dir,symR);
  float tx=dot(dir,symA),ty=dot(dir,symU);
  float sa=length(vec2(tx,ty));
  float ang=atan(sa,clamp(ca,-1.,1.));
  float sg=sa>1e-5?(ang/sa)*R:R;
  float lx=tx*sg,ly=ty*sg,lz=pr-R;
  vec2 lp=vec2(lx/symScale.x,ly/symScale.y);
  int id=int(symCtrl.y+.5);
  float dSym=sdSpecialEye(lp,id,symCtrl.z,symCtrl.w);
  float d2d=symCtrl.x>.995?dSym:mix(sdBaseCapsule(lp),dSym,symCtrl.x);
  d2d*=min(symScale.x,symScale.y);
  if(symScale.w<.45){
    float dLid=ly-symScale.w;
    float hl=max(.022-abs(d2d-dLid),0.)/.022;
    d2d=max(d2d,dLid)+hl*hl*hl*.022*(1./6.);
  }
  float bev=min(h,.024);
  vec2 w2=vec2(d2d+bev,abs(lz)-max(0.,h-bev));
  return length(max(w2,0.))+min(max(w2.x,w2.y),0.)-bev+(ca<0.?1.:0.);
}
vec3 shadePorcelain(vec3 n,vec3 g){
  float nv=clamp(dot(n,V),0.,1.);
  vec3 bgLin=srgbToLin(bg);
  float bgLum=dot(bgLin,vec3(.2126,.7152,.0722));
  vec3 iblDiff=studioIBL(n,.82,bgLin);
  float ld=dot(n,${sn});
  float wrapL=clamp((ld+.44)/1.44,0.,1.);
  vec3 albedo=diagnostic==0?vec3(1.0,.985,.958):vec3(1.0,.972,.917);
  vec3 formShade=mix(vec3(.338,.259,.236),vec3(1.25,1.22,1.20),pow(wrapL,.76));
  vec3 diffuse=albedo*(.26*iblDiff+.79*formShade);
  // Subtle warm ceramic subsurface band along the key terminator.
  float sss=pow(1.-abs(ld),2.4)*smoothstep(-.35,.45,ld);
  diffuse+=vec3(.090,.060,.042)*sss;
  // Wide satin glazed porcelain clearcoat reflecting studio softbox & room wall.
  vec3 R=reflect(-V,n);
  float F=.045+.34*pow(1.-nv,3.4);
  // The same wide window reflected by the porcelain.
  float strip=exp(-72.*pow(abs(R.x+.58),2.)-2.6*pow(abs(R.y-.12),4.));
  float cap=pow(max(0.,dot(R,${sn})),18.);
  vec3 spec=studioIBL(R,.22,bgLin)*F*.72;
  spec+=vec3(.92,.98,1.)*(.48*strip+.41*cap)*smoothstep(.0,.44,R.z);
  if(diagnostic==0){
    float key=clamp(dot(R,${sn}),0.,1.);
    spec+=vec3(1.,.985,.958)*(.32*pow(key,28.));
  }
  // Subtle luminous bounce from the orb onto the inner/back shell facing the orb.
  float orbFace=smoothstep(-.18,.88,dot(n,-g));
  vec3 obTint=(uSkinFrom==uSkinTo || uSkinProg>=.9999)?skinOrbBounce(uSkinTo):(uSkinProg<=.0001?skinOrbBounce(uSkinFrom):mix(skinOrbBounce(uSkinFrom),skinOrbBounce(uSkinTo),smoothstep(.08,.82,uSkinProg)));
  vec3 orbBounce=obTint*(.14*orbFace);
  // Warm/theme studio room bounce cradling the lower-outer cheek of the floating capsule.
  float underBounce=smoothstep(-.18,.88,dot(n,normalize(vec3(.52,-.82,.22))))*(.55+.45*(1.-nv));
  vec3 roomLift=mix(vec3(.44,.52,.78),mix(bgLin*1.12,vec3(.96,.92,.88),.24),smoothstep(.03,.20,bgLum));
  vec3 c=mix(diffuse,albedo*roomLift*1.08,.18*underBounce)+orbBounce+spec;
  c+=vec3(.038,.036,.031)*pow(1.-nv,2.8);
  return agxFilmic(c);
}
void main(){
  if(symCtrl.x<=.001){
    vec3 n=normalize(N),g=normalize(W);
    vec3 disp=shadePorcelain(n,g);
    outColor=vec4(disp,1.);
    outDepth=vec4(clamp(.5+24.*(gl_FragCoord.z-zOrbAt(gl_FragCoord.xy)),0.,1.),gl_FragCoord.z,0.,1.);
    return;
  }
  const float R=${rn},h=${an},visS=${on};
  float Rb=R+h+.025;
  vec2 pXY=(2.*gl_FragCoord.xy*invSize-1.)/(zoom*visS)/scaleXYZ.xy;
  float r2xy=dot(pXY,pXY);
  if(r2xy>=Rb*Rb)discard;
  vec3 cEye=symR*R;
  float boundR=.235*max(symScale.x,symScale.y)*max(1.,symScale.z)+.085;
  vec2 dXY=pXY-cEye.xy;
  float rc2=dot(dXY,dXY);
  if(rc2>=boundR*boundR)discard;
  float zSphere=sqrt(max(0.,Rb*Rb-r2xy));
  float hChord=sqrt(max(0.,boundR*boundR-rc2));
  float zCur=min(zSphere,cEye.z+hChord);
  float zExit=max(-zSphere,cEye.z-hChord);
  float pxW=(2.*invSize.x)/(zoom*visS*min(scaleXYZ.x,scaleXYZ.y));
  float hitEps=min(.00045,pxW*.25);
  // Jitter the start inside the conservative outer margin, never the
  // recovered hit position. A normal refinement removes the sample bias.
  zCur-=pxW*.12*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float minD=1e5,zBest=zCur;
  bool hit=false;
  // A nearly tangent ray can pass one spiral turn before meeting the
  // next. Give those rays room to continue instead of clipping at the lip.
  for(int s=0;s<48;s++){
    float d=mapSym3D(vec3(pXY,zCur));
    if(d<minD){minD=d;zBest=zCur;}
    if(d<hitEps){hit=true;break;}
    zCur-=max(d*.82,.00078);
    if(zCur<zExit)break;
  }
  if(!hit && minD>pxW*1.15)discard;
  float zHit=hit?zCur:zBest;
  vec3 pHit=vec3(pXY,zHit);
  if(hit){
    float dRef=mapSym3D(pHit);
    zHit-=dRef*.6;
    pHit.z=zHit;
  }
  const vec2 ke=vec2(1.,-1.)*.0012;
  vec3 nObj=normalize(
    ke.xyy*mapSym3D(pHit+ke.xyy)+
    ke.yyx*mapSym3D(pHit+ke.yyx)+
    ke.yxy*mapSym3D(pHit+ke.yxy)+
    ke.xxx*mapSym3D(pHit+ke.xxx)
  );
  float bev=min(h,.024);
  float signedEdgeD=hit?-bev*(1.-sqrt(max(0.,1.-nObj.z*nObj.z))):minD;
  float cov=1.-smoothstep(-pxW*.35,pxW*1.15,signedEdgeD);
  if(cov<.002)discard;
  // Analytic AA above estimates the coverage of the first bevel only.
  // At an inner silhouette the same ray may reach opaque porcelain further
  // back. Trace that remainder only on partially covered pixels.
  if(cov<.995){
    float zBack=zHit-2.*pxW;
    for(int i=0;i<20 && zBack>zExit;i++){
      float d=mapSym3D(vec3(pXY,zBack));
      cov=max(cov,1.-smoothstep(-.55*pxW,.55*pxW,d));
      if(cov>=.995)break;
      zBack-=max(abs(d)*.85,1.4*pxW);
    }
  }
  vec3 n=normalize(nObj/scaleXYZ);
  vec3 g=normalize(pHit*scaleXYZ);
  vec3 disp=shadePorcelain(n,g);
  float zVis=.5-.30*(zHit*scaleXYZ.z*visS);
  float mEnc=clamp(.5+24.*(zVis-zOrbAt(gl_FragCoord.xy)),0.,1.);
  outColor=vec4(disp*cov,cov);
  outDepth=vec4(mEnc*cov,zVis*cov,0.,cov);
}`,hn=`#version 300 es
out vec2 uv;void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=v;gl_Position=vec4(v*2.-1.,0,1);}`,gn=`#version 300 es
precision highp float;precision highp int;in vec2 uv;uniform int diagnostic;uniform float zoom;uniform vec3 bg,scaleXYZ;uniform sampler2D interior;uniform vec4 hits[4],wakeDir[4],hitAmp;uniform int uSkinFrom,uSkinTo;uniform float uSkinProg;out vec4 color;
${dn}
${_}
${fn}
uniform vec2 stageY;
uniform vec3 uRimTint;
uniform float uRimStrength;
float sqWall(float x){return x*x;}
float skinSilkCov(vec3 c,float r,int sid){
  if(sid==1){
    float lum=dot(c,vec3(.2126,.7152,.0722));
    float gRel=c.g/max(c.b,.04);
    float rRel=c.r/max(c.b,.04);
    float sc=max(smoothstep(.52,.72,gRel),smoothstep(.81,1.04,rRel)*smoothstep(.22,.47,lum));
    return max(sc,smoothstep(.996,1.006,r));
  }
  if(sid==2){
    float rRel=c.r/max(max(c.g,c.b),.04);
    return max(smoothstep(.40,.63,rRel),smoothstep(.996,1.006,r));
  }
  if(sid==3){
    float bRel=c.b/max(c.r,.04);
    float gRel=c.g/max(c.r,.04);
    float sc=max(smoothstep(.12,.36,bRel),smoothstep(.67,.85,gRel));
    return max(sc,smoothstep(.996,1.006,r));
  }
  float rgRatio=max(c.r,c.g*.92)/max(c.b,.04);
  return max(smoothstep(.36,.61,rgRatio),smoothstep(.996,1.006,r));
}
vec3 skinWallTint(int sid,vec3 bgLin,float isBrightRoom){
  vec3 brightWall,darkWall;
  if(sid==1){
    brightWall=mix(vec3(.68,.54,.86),bgLin*1.16+vec3(.08,.05,.10),.70);
    darkWall=mix(vec3(.24,.14,.46),bgLin*2.2+vec3(.08,.04,.16),.44);
  }else if(sid==2){
    brightWall=mix(vec3(.56,.82,.84),bgLin*1.16+vec3(.05,.08,.08),.70);
    darkWall=mix(vec3(.10,.34,.38),bgLin*2.2+vec3(.03,.12,.14),.44);
  }else if(sid==3){
    brightWall=mix(vec3(.92,.80,.60),bgLin*1.16+vec3(.09,.07,.04),.70);
    darkWall=mix(vec3(.42,.26,.10),bgLin*2.2+vec3(.14,.09,.03),.44);
  }else{
    brightWall=mix(vec3(.50,.56,.88),bgLin*1.16+vec3(.07,.05,.09),.70);
    darkWall=mix(vec3(.13,.22,.50),bgLin*2.2+vec3(.05,.08,.18),.44);
  }
  return mix(darkWall,brightWall,isBrightRoom);
}
vec3 skinFrostLift(int sid,float isBrightRoom){
  if(sid==1)return mix(vec3(.032,.018,.056),vec3(.052,.038,.064),isBrightRoom);
  if(sid==2)return mix(vec3(.014,.044,.048),vec3(.036,.052,.052),isBrightRoom);
  if(sid==3)return mix(vec3(.046,.032,.012),vec3(.054,.046,.032),isBrightRoom);
  return mix(vec3(.016,.024,.052),vec3(.042,.038,.052),isBrightRoom);
}
vec3 skinHaloLift(int sid,float isBrightRoom){
  if(sid==1)return mix(vec3(.028,.016,.044),vec3(.042,.028,.052),isBrightRoom);
  if(sid==2)return mix(vec3(.014,.034,.038),vec3(.028,.042,.042),isBrightRoom);
  if(sid==3)return mix(vec3(.038,.026,.010),vec3(.046,.038,.024),isBrightRoom);
  return mix(vec3(.018,.020,.042),vec3(.032,.028,.044),isBrightRoom);
}
vec3 skinGlintCol(int sid){
  if(sid==1)return vec3(.052,.044,.064);
  if(sid==2)return vec3(.044,.056,.058);
  if(sid==3)return vec3(.060,.054,.042);
  return vec3(.042,.046,.060);
}
vec3 skinRippleCol(int sid){
  if(sid==1)return vec3(.14,.10,.20);
  if(sid==2)return vec3(.08,.18,.19);
  if(sid==3)return vec3(.20,.15,.08);
  return vec3(.09,.13,.20);
}
// A wide contact penumbra and its transmitted centre sit on the studio
// floor. Keep its height in stage space and let it dissolve on large jumps.
vec4 floorBounce4(vec2 xy){
  if(xy.y>-.73)return vec4(0.);
  float y=xy.y*scaleXYZ.y*stageY.y+stageY.x;
  float height=stageY.x+1.-scaleXYZ.y*stageY.y;
  float fade=(1.-smoothstep(.01,.24,abs(height)))*(1.-smoothstep(1.09,1.22,-xy.y));
  fade*=1.-smoothstep(.82,1.19,abs(xy.x));
  if(fade<=.0005)return vec4(0.);
  float penumbra=exp(-sqWall((xy.x-.16)/.64)-sqWall((y+1.066)/.082));
  float pool=exp(-sqWall(xy.x/.28)-sqWall((y+1.066)/.042));
  vec3 tint=mix(skinRippleCol(uSkinFrom),skinRippleCol(uSkinTo),smoothstep(.08,.92,uSkinProg));
  float daylight=smoothstep(.10,.78,dot(bg,vec3(.21,.72,.07)));
  float shadowA=penumbra*.24*daylight*fade;
  float causticA=pool*.28*daylight*fade;
  float darkPoolA=pool*.16*(1.-daylight)*fade;
  // The reflected foot lands on the coloured podium.
  float mintRoom=smoothstep(.0,.045,bg.g-bg.r);
  float lilacRoom=smoothstep(.0,.048,bg.b-bg.g);
  vec3 shade=mix(vec3(.737,.384,.212),vec3(.435,.325,.788),lilacRoom);
  shade=mix(shade,vec3(.153,.557,.455),mintRoom);
  vec3 daylightPool=mix(vec3(1.,.87,.66),uRimTint,.72);
  vec3 ground=studioAt(vec2(xy.x,-1.05),3.);
  if (uHasStudio) {
    shade=ground*ground*.86;
    daylightPool=mix(daylightPool,ground,.44);
  }
  vec3 ice=mix(vec3(.40,.81,1.),tint,.22);
  ice=mix(ice,clamp(uRimTint,0.,1.),.48*clamp(uRimStrength,0.,1.));
  if (uHasStudio) ice=mix(ice,ground,.48);
  // Display-space premultiplied light over the contact shadow.
  float shadowThrough=shadowA*(1.-causticA-darkPoolA);
  return vec4(daylightPool*causticA+ice*darkPoolA+shade*shadowThrough,causticA+darkPoolA+shadowThrough);
}
void main(){
 vec2 xy=(2.*uv-1.)/zoom;xy/=scaleXYZ.xy;float r=length(xy);
 if(diagnostic==8){color=texelFetch(interior,ivec2(gl_FragCoord.xy),0);gl_FragDepth=1.;return;}
 // Strict early-out outside the true 3D composite orb silhouette envelope (saves HiDPI ALU & taps).
 float shell=wallCoverage(r);
 if(shell<=0.){
   color=diagnostic!=0?vec4(0.,0.,0.,1.):floorBounce4(xy);
   gl_FragDepth=1.;
   return;
 }
 float rClamp=min(r,1.);vec2 dir=xy/max(.0001,r);
 vec3 entry=vec3(dir*rClamp,sqrt(max(0.,1.-rClamp*rClamp)));vec3 gn=normalize(entry);float ripple=0.;
 for(int i=0;i<4;i++){
   float age=hits[i].w;
   if(age<0.||wakeDir[i].w>.5)continue;
   float ang=acos(clamp(dot(gn,hits[i].xyz),-.99999,.99999));
   float f=ang-.035-age*.92;
   float env=hitAmp[i]*exp(-f*f/.023-age*1.48)*(1.-smoothstep(.88,1.22,age))*smoothstep(0.,.055,age);
   vec3 grad=normalize(gn*dot(gn,hits[i].xyz)-hits[i].xyz+vec3(.00001));
   float slope=env*(.45*sin(f*41.)+f*2.2*cos(f*41.));
   gn=normalize(gn+grad*slope);
   ripple+=slope*dot(grad,${sn});
 }
 // Inner portrait (r <= 0.885) preserves the exact liquid & velvet framing;
 // beyond 0.885, C1 continuation reaches the liquid silhouette at r = 1.0.
 // The crystal wall clips the enclosed cloth to a continuous spherical contour.
 vec2 sampleXY;
 if(r<=.885){
   vec3 ray=refract(vec3(0,0,-1),gn,1./1.39);
   float b=dot(entry,ray),dw=-b-sqrt(max(0.,b*b-(1.-.973*.973)));vec3 wall=entry+ray*dw;
   vec3 waterRay=refract(ray,normalize(wall),1.39/1.335);float h=dot(wall,waterRay);
   float ds=-h-sqrt(max(0.,h*h-(.973*.973-.910*.910)));sampleXY=(wall+waterRay*ds).xy;
 }else{
   float uWrap=(r-.885)/.115;
   sampleXY=dir*wallRayRadius(rClamp);
   if(abs(ripple)>1e-5 && r<1.0){vec2 tang=(gn.xy-entry.xy)*(1.-uWrap);sampleXY+=tang*.08;}
 }
 vec2 at=sampleXY*scaleXYZ.xy*.5*zoom+.5;
 vec4 centerTap=textureLod(interior,at,0.);
 float orbAlpha=centerTap.a*shell;
 if(diagnostic==10){color=vec4(vec3(orbAlpha),1);gl_FragDepth=orbAlpha>.01?.5:1.;return;}
 if(diagnostic==12){
   vec3 st=orbAlpha>.002?agxFilmic(decHDR(centerTap.rgb/max(.002,centerTap.a))):bg;
   color=vec4(mix(bg,st,orbAlpha),1.);gl_FragDepth=orbAlpha>.01?.5:1.;return;}
 if(diagnostic==15){
   float leak=r<=.992?centerTap.r:0.;
   color=vec4(vec3(float(leak>.01)),1.);gl_FragDepth=.5;return;}
 if(diagnostic==0 && orbAlpha<.0015){color=floorBounce4(xy);gl_FragDepth=1.;return;}

 // A continuous crystal wall encloses the individual textile depth strata.
 float rNorm=rClamp;
 float ndv=sqrt(max(0.,1.-rNorm*rNorm));
 float orbDepth=.5-.30*ndv*scaleXYZ.z;

 // Grazing wall thickness grows continuously around the entire circumference.
 // The studio window modulates the wall while the portrait stays clear.
 float sky=smoothstep(.64,.95,dot(dir,normalize(vec2(-.68,.72))));
 float bounce=smoothstep(.60,.95,dot(dir,vec2(.19,-.9818)));
 float strip=smoothstep(0.85,1.,rNorm);
 float frost=strip*(.76+.24*clamp(sky+.98*bounce,0.,1.));
 if(diagnostic==3){color=vec4(strip*sky,strip*bounce,0.,1.);gl_FragDepth=orbDepth;return;}
 if(diagnostic!=0){color=vec4(centerTap.rgb,1.);gl_FragDepth=orbDepth;return;}

 // Linear HDR interior sample + fast coverage-weighted 12-tap dual-ring frosted bokeh
 // strictly respecting the true 3D eye-free orb silhouette (liquid and visible fabric).
 vec3 c=centerTap.a>.001?decHDR(centerTap.rgb/centerTap.a):vec3(0.);
 if(frost>.004){float rad=.018*frost*zoom;
   vec3 acc=c*(.18*centerTap.a);float wSum=.18*centerTap.a;
   // Inner 4-tap ring (0.50*rad) + outer 8-tap ring (1.0*rad) = smooth isotropic Cycles bokeh at 62% less bandwidth!
   for(int k=0;k<4;k++){float ang=(float(k)+.5)*1.5707963;
     vec4 t1=textureLod(interior,at+vec2(cos(ang),sin(ang))*(.50*rad),0.);
     float w1=.095*t1.a;
     if(w1>1e-5){acc+=w1*decHDR(t1.rgb/t1.a);wSum+=w1;}}
   for(int k=0;k<8;k++){float ang=float(k)*.78539816;
     vec4 t2=textureLod(interior,at+vec2(cos(ang),sin(ang))*rad,0.);
     float w2=.055*t2.a;
     if(w2>1e-5){acc+=w2*decHDR(t2.rgb/t2.a);wSum+=w2;}}
   c=acc/max(wSum,1e-5);}

 // Skin-aware zero-bandwidth material classifier & studio ambient wall matching each couture palette.
 vec3 bgLin=srgbToLin(bg);
 float bgLum=dot(bgLin,vec3(.2126,.7152,.0722));
 float isBrightRoom=smoothstep(.03,.22,bgLum);
 float fres=.024+.976*pow(1.-ndv,3.4);

 float wG=1.;
 if(uSkinFrom!=uSkinTo && uSkinProg<.9999){
   float pG=smoothstep(.06,.88,uSkinProg);
   float wFront=1.20-1.44*pG;
   float baseG=.5+.5*dot(gn,normalize(vec3(-.42,.76,.48)));
   if(baseG<wFront-.25){
     wG=0.;
   }else if(baseG>wFront+.25){
     wG=smoothstep(0.,.05,pG);
   }else{
     float angG=atan(gn.y,gn.x);
     float wPos=baseG+.14*sin(angG*2.-uSkinProg*7.5+gn.z*3.0);
     wG=smoothstep(wFront-.11,wFront+.11,wPos)*smoothstep(0.,.05,pG);
   }
   wG=mix(wG,1.,smoothstep(.95,1.,pG));
 }
 int sid=wG>=.999?uSkinTo:uSkinFrom;
 float silkCov=skinSilkCov(c,r,sid);
 vec3 wallTint=skinWallTint(sid,bgLin,isBrightRoom);
 vec3 frostLift=skinFrostLift(sid,isBrightRoom);
 vec3 haloLift=skinHaloLift(sid,isBrightRoom);
 vec3 glintCol=skinGlintCol(sid);
 vec3 rippleCol=skinRippleCol(sid);
 if(wG>.001 && wG<.999){
   silkCov=mix(silkCov,skinSilkCov(c,r,uSkinTo),wG);
   wallTint=mix(wallTint,skinWallTint(uSkinTo,bgLin,isBrightRoom),wG);
   frostLift=mix(frostLift,skinFrostLift(uSkinTo,isBrightRoom),wG);
   haloLift=mix(haloLift,skinHaloLift(uSkinTo,isBrightRoom),wG);
   glintCol=mix(glintCol,skinGlintCol(uSkinTo),wG);
   rippleCol=mix(rippleCol,skinRippleCol(uSkinTo),wG);
 }

 // The high-transmission amber cut reads as white gold under the blue
 // stage light. Preserve the luminance of the silk folds and caustics.
 float amber=mix(uSkinFrom==3?1.:0.,uSkinTo==3?1.:0.,wG);
 float moon=amber*(1.-isBrightRoom);
 float value=dot(c,vec3(.2126,.7152,.0722));
 vec3 silver=mix(vec3(.39,.67,1.13),vec3(.94,1.02,1.10),smoothstep(.18,1.18,value));
 c=mix(c,value*silver,moon);
 wallTint=mix(wallTint,vec3(.10,.19,.33),moon);

 // Project through the curved shoulder onto the rear colour field. The
 // return bends inward before total internal reflection at the outer wall.
 vec3 localWall=bgLin;
 if (uHasStudio) {
   vec3 viewRay=refract(vec3(0.,0.,-1.),gn,1./1.39);
   vec2 rear=gn.xy+viewRay.xy*(2.1+2.4*ndv);
   localWall=srgbToLin(studioAt(rear,2.8));
   vec3 flank=srgbToLin(studioAt(dir*(1.3+1.1*ndv),3.6));
   float openGlass=1.-.70*silkCov;
   float lower=smoothstep(-.54,.85,-dir.y);
   float envelope=smoothstep(.35,.99,rNorm);
   float path=(.13+.28*lower)*envelope*openGlass;
   c=mix(c,c*.52+localWall*.85,path);
   wallTint=mix(wallTint,mix(localWall,flank,.4),.70);
   // The displaced focus shares the optical normal of the liquid.
   // It stays inside the lower shoulder and breaks behind the fabric.
   float focusR=length(gn.xy-vec2(.058,-.046));
   float folded=exp(-sqWall((focusR-.798)/.079));
   float focus=folded*lower*(1.-.82*silkCov);
   c=mix(c,flank*1.21+c*.39,.32*focus);
   c+=localWall*.16*focus;
 }

 // The broad reflection crosses the crown of the glass independently
 // of the fabric. Diffuse cloth catches a softer version of the window.
 // The inner shoulder sees a longer filtered path through the jewel.
 // It gives the bright rim optical thickness without a second outline.
 float shoulder=exp(-sqWall((r-.927)/.087));
 vec3 edgeDye=mix(vec3(.78,.76,.88),vec3(.78,.80,.86),isBrightRoom);
 c=mix(c,c*edgeDye,shoulder*(.58+.31*sky+.11*isBrightRoom));
 // One wide reflection. The lower arc is a weak internal return.
 float keyGate=smoothstep(.68,.99,dot(dir,normalize(vec2(-.68,.72))));
 float lift=exp(-sqWall((r-.918)/.054))*smoothstep(.61,.96,-dir.y);
 float keyR=r+.055*ripple;
 float softbox=exp(-sqWall((keyR-.855)/.084));
 float reflection=.39*softbox*keyGate*(1.-.45*silkCov);
 vec3 windowTint=mix(vec3(.62,.85,1.05),vec3(1.,.976,.945),isBrightRoom);
 c=mix(c,windowTint,reflection);
 c+=rippleCol*ripple;

 // Scattered room light and internally reflected floor light overlap in
 // one graded wall. Never multiply the transmitted core by the room tone.
 float wFrost=frost*(.22+.53*fres);
 c=mix(c,wallTint,wFrost);
 float edge=smoothstep(.935,1.005,rNorm);
 float edgeReturn=mix(.25,.68,isBrightRoom);
 c+=edgeReturn*(frostLift*edge*(2.65+.87*bounce)+haloLift*lift*1.38);
 c+=glintCol*edge*edge*(1.+1.5*sky)*edgeReturn;
 float bevel=exp(-sqWall((keyR-.946)/.024));
 c=mix(c,windowTint,keyGate*.24*bevel*(1.-.18*silkCov));
 // Slight radial phase offsets confined to grazing incidence.
 float grazing=smoothstep(.76,.995,rNorm)*pow(1.-ndv,3.2);
 vec3 phase=(vec3(rNorm)-vec3(.996,.983,.990))/.013;
 vec3 bands=exp(-phase*phase);
 c+=grazing*(bands.x*vec3(.066,.026,.098)+bands.y*vec3(.008,.092,.110)+bands.z*vec3(.018,.054,.14));
 float lowerWall=smoothstep(-.78,.62,-dir.y);
 float roomWeight=strip*(.15+.85*fres)*(.22+.78*lowerWall);
 vec3 rimLin=srgbToLin(uRimTint);
 if (uHasStudio) rimLin=mix(rimLin,localWall,.58);
 c+=rimLin*max(0.,uRimStrength)*roomWeight;
 // Absorb the grazing path within the glass, keeping coverage and depth.
 float nightEdge=(1.-isBrightRoom)*smoothstep(.86,1.,rNorm);
 c=mix(c,c*vec3(.36,.61,.83)+rimLin*.13,nightEdge*.86);
 // wallTint already includes the linearized room color.
 float air=smoothstep(.975,1.005,rNorm)*(.05+.04*isBrightRoom);
 vec3 disp=agxFilmic(mix(c,wallTint,air));
 // Fixed sub-LSB dither in the portrait, fine satin grain at the limb.
 float dust=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 disp+=dust*(.0035+.020*frost);

 vec4 fl=orbAlpha<.999?floorBounce4(xy):vec4(0.);
 vec3 orbDisp=clamp(disp,0.,1.);
 vec3 outRgb=orbDisp*orbAlpha+fl.rgb*(1.-orbAlpha);
 float outA=clamp(orbAlpha+fl.a*(1.-orbAlpha),0.,1.);
 color=vec4(outRgb,outA);
 gl_FragDepth=orbAlpha<.01?1.:orbDepth;}`,_n=`#version 300 es
precision highp float;precision highp int;
in vec2 uv;
uniform int diagnostic,frontOnly;
uniform float zoom;
uniform vec3 scaleXYZ;
uniform sampler2D interior,eyeTex,eyeDepthTex,p4SnapTex;
out vec4 color;
${_}
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);
  vec4 eye=texelFetch(eyeTex,px,0);
  if(eye.a<.0015)discard;
  if(frontOnly==1){
    color=diagnostic==10?vec4(vec3(eye.a),eye.a):eye;
    return;
  }
  vec4 eD=texelFetch(eyeDepthTex,px,0);
  float margin=eye.a>.004?eD.r/eye.a:1.;
  float eyeZ=eye.a>.004?eD.g/eye.a:1.;
  vec4 S=texelFetch(p4SnapTex,px,0);
  vec2 xy=(2.*uv-1.)/zoom;xy/=scaleXYZ.xy;float r=length(xy);
  float orbAlpha=0.,orbDepth=1.;
  if(r<=1.055){
    float rClamp=min(r,1.);vec2 dir=xy/max(.0001,r);
    vec2 sampleXY;
    if(r<=.885){
      vec3 entry=vec3(dir*rClamp,sqrt(max(0.,1.-rClamp*rClamp)));
      vec3 gn=normalize(entry);
      vec3 ray=refract(vec3(0,0,-1),gn,1./1.39);
      float b=dot(entry,ray),dw=-b-sqrt(max(0.,b*b-(1.-.973*.973)));vec3 wall=entry+ray*dw;
      vec3 waterRay=refract(ray,normalize(wall),1.39/1.335);float h=dot(wall,waterRay);
      float ds=-h-sqrt(max(0.,h*h-(.973*.973-.910*.910)));sampleXY=(wall+waterRay*ds).xy;
    }else{
      sampleXY=dir*wallRayRadius(rClamp);
    }
    vec2 at=sampleXY*scaleXYZ.xy*.5*zoom+.5;
    orbAlpha=textureLod(interior,at,0.).a*wallCoverage(r);
    if(orbAlpha>.002){
      float zOrb=sqrt(max(0.,${nn}*${nn}-r*r))*scaleXYZ.z;
      orbDepth=.5-.30*zOrb;
    }
  }
  float behind=orbAlpha>.002?smoothstep(.46,.54,margin):0.;
  if(diagnostic==10){
    float compA=eye.a+S.r*(1.-eye.a);
    color=vec4(vec3(compA),1.);
    gl_FragDepth=behind>.5?(orbAlpha>.01?orbDepth:eyeZ):eyeZ;
    return;
  }
  // The snapshot includes the floor and rear ribbons, with their own coverage.
  vec4 frontComp=vec4(eye.rgb+(1.-eye.a)*S.rgb,clamp(eye.a+(1.-eye.a)*S.a,0.,1.));
  vec4 backComp=vec4(S.rgb+(1.-S.a)*eye.rgb,clamp(S.a+(1.-S.a)*eye.a,0.,1.));
  color=mix(frontComp,backComp,behind);
  gl_FragDepth=behind>.5?(orbAlpha>.01?orbDepth:eyeZ):eyeZ;
}`,vn=(e,t=!1)=>`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
in vec2 uv;uniform int diagnostic;uniform int controls;uniform float zoom;uniform vec3 scaleXYZ;uniform sampler2D water;uniform sampler2DArray cloth,clothZ;uniform float waterPhase;uniform int uSkinFrom,uSkinTo;uniform float uSkinProg;out vec4 color;
float clothDepth(vec2 at,int layer){
  vec4 d=texture(clothZ,vec3(at,float(layer)));
  return ${t?`d.g>0.?d.r/d.g:1.`:`d.r`};
}
float clothDepthPixel(ivec2 at,int layer){
  vec4 d=texelFetch(clothZ,ivec3(at,layer),0);
  return ${t?`d.g>0.?d.r/d.g:1.`:`d.r`};
}
const float HDR_RANGE=2.2;
vec3 encHDR(vec3 lin){return sqrt(clamp(lin/HDR_RANGE,0.,1.));}
vec3 decHDR(vec3 enc){return enc*enc*HDR_RANGE;}
vec3 skinContactTint(int sid){
  if(sid==1)return vec3(.56,.40,.72);
  if(sid==2)return vec3(.34,.66,.72);
  if(sid==3)return vec3(.68,.52,.28);
  return vec3(.50,.55,.82);
}
vec3 skinPressureTint(int sid){
  if(sid==1)return vec3(.11,.15,.09);
  if(sid==2)return vec3(.16,.09,.10);
  if(sid==3)return vec3(.07,.11,.17);
  return vec3(.14,.12,.08);
}
void main(){
 // Conservative bounding-circle early-out skips cloth and water reads on empty background pixels.
 if(diagnostic==0 || diagnostic==10){
   vec2 pXY=(2.*uv-1.)/(zoom*scaleXYZ.xy);
   if(dot(pXY,pXY)>1.015*1.015){color=vec4(0.);return;}
 }
 vec4 waterRaw=texture(water,uv);float waterA=waterRaw.a;
 vec3 rawBase=waterA>.004?waterRaw.rgb/waterA:vec3(0.);
 vec3 base=waterA>.004?decHDR(rawBase):vec3(0.);
 vec4 sheet[${e}];float z[${e}];float open=1.;
 for(int i=0;i<${e};++i){vec3 at=vec3(uv,float(i));sheet[i]=texture(cloth,at);open*=1.-sheet[i].a;}
 if(diagnostic==15){float orbA=1.-(1.-waterA)*open;color=vec4(vec3(1.-orbA),1.);return;}
 if(diagnostic==14){color=vec4(sheet[2].r*sheet[2].a,sheet[0].r*sheet[0].a,0,1);return;}
 if(diagnostic==11 || diagnostic==13){color=vec4(rawBase,1);return;}
 if(diagnostic==5 || diagnostic==6){
   bool visible=sheet[0].a>.80;
   for(int j=1;j<${e};++j) if(sheet[j].a>.18 && clothDepth(uv,j)<clothDepth(uv,0))visible=false;
   color=vec4(visible?sheet[0].rgb:vec3(0),1);return;
 }
 if(diagnostic==8){ // Continuous surfaces crossing, one bit per unordered pair.
   int mask=0,bit=0;ivec2 xy=ivec2(gl_FragCoord.xy);const ivec2 around[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));
   for(int i=0;i<${e};i++)for(int j=i+1;j<${e};j++,bit++)if(sheet[i].a>.5 && sheet[j].a>.5){
     float d=clothDepthPixel(xy,i)-clothDepthPixel(xy,j);
     for(int k=0;k<4;k++){
       ivec2 p=xy+around[k];
       float zi=clothDepthPixel(xy,i),zj=clothDepthPixel(xy,j);
       float ni=clothDepthPixel(p,i),nj=clothDepthPixel(p,j);
       // A folded sleeve can reveal its far wall beside its near wall.
       // That visibility discontinuity is not a surface intersection.
       bool continuous=abs(ni-zi)<.01 && abs(nj-zj)<.01;
       if(continuous && texelFetch(cloth,ivec3(p,i),0).a>.5 && texelFetch(cloth,ivec3(p,j),0).a>.5 &&
          d*(ni-nj)<0.)mask|=1<<bit;
     }}
   color=vec4(float(mask&255)/255.,float(mask>>8)/255.,0,1);return;}
 if(diagnostic==7 || diagnostic==9){int visible=-1;float nearest=1.;for(int k=0;k<${e};k++)if(sheet[k].a>.02){float depth=clothDepth(uv,k);if(depth<nearest){nearest=depth;visible=k;}}
 color=vec4(visible>=0?sheet[visible].rgb:vec3(0),1);return;}
 if(diagnostic==10){float orbA=clamp(1.-(1.-waterA)*open,0.,1.);color=vec4(0.,0.,0.,orbA);return;}
 // Restrained 2-tap directional skin-matched contact soft shadow directly along the inner seam
 // where proud outer-wrapped velvet rises above adjacent bare liquid.
 if(diagnostic==0 && waterA>.004 && open>.05){
   vec2 px=1./vec2(textureSize(water,0));
   float c0=texture(cloth,vec3(uv+vec2(3.2,5.0)*px,0.)).a;
   float c1=texture(cloth,vec3(uv+vec2(3.2,5.0)*px,2.)).a;
   vec3 ct=(uSkinFrom==uSkinTo || uSkinProg>=.9999)?skinContactTint(uSkinTo):(uSkinProg<=.0001?skinContactTint(uSkinFrom):mix(skinContactTint(uSkinFrom),skinContactTint(uSkinTo),smoothstep(.04,.78,uSkinProg)));
   base=mix(base,ct*base,.21*max(c0,c1));
   // Refract the actual submerged hem into the water. The donor is the
   // moving ribbon, so this glimmer cannot detach into a painted decal.
   vec2 pt=(2.*uv-1.)/(zoom*scaleXYZ.xy);
   float z=sqrt(max(0.,.94*.94-dot(pt,pt)));
   vec2 start=pt+vec2(.14,-.04)*z;
   vec2 swell=sin(start.yx*vec2(14.,11.)+.75*sin(start*19.+waterPhase));
   vec2 bend=.5*zoom*scaleXYZ.xy*z*(vec2(-.066,.081)+.041*swell);
   float nearHem=texture(cloth,vec3(uv+bend*.68,0.)).a;
   float farHem=texture(cloth,vec3(uv+bend,0.)).a;
   float mist=farHem*(1.-.72*nearHem)*smoothstep(.25,.85,z);
   mist*=.40+.60*smoothstep(-.38,.42,pt.x);
   base+=.11*mist*(.56+.44*swell.y)*ct;
 }
 if(open>.9999){
   if(diagnostic==1 || diagnostic==4){color=vec4(0,0,0,1);return;}
   if(diagnostic!=0){color=vec4(rawBase,1.);return;}
   color=vec4(encHDR(base)*waterA,waterA);return;
 }
 for(int i=0;i<${e};++i)z[i]=clothDepth(uv,i);
 if(diagnostic==0){
   vec2 xy=(2.*uv-1.)/(zoom*scaleXYZ.xy);
   float frontZ=sqrt(max(0.,.940*.940-dot(xy,xy)));
   for(int i=0;i<${e};i++){
     if(sheet[i].a<.001)continue;
     float worldZ=(.5-z[i])/(.30*scaleXYZ.z);
     float waterDepth=max(0.,frontZ-worldZ);
     float blur=smoothstep(.025,.36,waterDepth);
     if(blur<.015)continue;
     // Scale the optical footprint with the projected vessel, including resize.
     float radius=(.00036+.0042*blur*blur)*(zoom/.785);
     vec3 acc=sheet[i].rgb*sheet[i].a*.28;
     float alpha=sheet[i].a*.28;
     for(int k=0;k<6;k++){
       float angle=(float(k)+.5)*1.04719755;
       vec4 tap=texture(cloth,vec3(uv+radius*vec2(cos(angle),sin(angle)),float(i)));
       acc+=tap.rgb*tap.a*.12;
       alpha+=tap.a*.12;
     }
     // Never import full coverage from the far side of a tangent. With
     // no centre fragment there is no depth to sort that contribution by.
     float support=smoothstep(0.,.20,sheet[i].a);
     sheet[i]=vec4(acc/max(alpha,1e-5),mix(sheet[i].a,alpha,support));
   }
   open=1.;
   for(int i=0;i<${e};i++)open*=1.-sheet[i].a;
 }
 vec3 radiance=vec3(0),weights=vec3(0);float sum=0.,mintContact=0.;
 for(int i=0;i<${e};++i){float w=sheet[i].a,pressure=0.;vec3 fill=vec3(0);
   for(int j=0;j<${e};++j){if(i==j)continue;float dz=z[i]-z[j];
     w*=1.-sheet[j].a*float(dz>0. || (dz==0. && i>j));}
   if((i==0 || i==2) && w>.0001 && (controls&4)==0){int j=i==0?2:0;
     float dz=z[i]-z[j];
     // Reuse already-fetched center sample (k=0) with zero extra texture reads!
     float near0=sheet[j].a*exp(-30.*abs(dz))*.25;
     pressure+=near0*smoothstep(0.,.015,dz);fill+=near0*decHDR(sheet[j].rgb);
     if(i==0){
       float radius=.002+.065*min(.23,abs(dz));
       for(int k=1;k<4;k++){vec2 off=k==1?vec2(.4,1.):k==2?vec2(-.34,.61):vec2(.89,.37);
         vec3 at=vec3(uv+radius*off,float(j));float gap=z[i]-clothDepth(at.xy,j);
         vec4 donor=texture(cloth,at);float near=donor.a*exp(-30.*abs(gap))*.25;
         pressure+=near*smoothstep(0.,.015,gap);fill+=near*decHDR(donor.rgb);}
       mintContact=pressure;
     }else{
       fill*=2.6;
     }}
   vec3 colI=decHDR(sheet[i].rgb);
   vec3 pt=(uSkinFrom==uSkinTo || uSkinProg>=.9999)?skinPressureTint(uSkinTo):(uSkinProg<=.0001?skinPressureTint(uSkinFrom):mix(skinPressureTint(uSkinFrom),skinPressureTint(uSkinTo),smoothstep(.15,.90,uSkinProg)));
   vec3 shade=colI*(1.-pt*pressure)+.11*fill;
   // A transmitting ice hem over lilac sees the lit lower fibre bed,
   // not an open-water outline. The exposed mid-channel has no receiver.
   if(i==2 && (controls&4)==0 && z[0]>z[2]){
     float returnPath=sheet[0].a*(1.-sheet[2].a)*exp(-18.*abs(z[0]-z[2]));
     shade=mix(shade,decHDR(sheet[0].rgb),.68*returnPath);}
   radiance+=w*shade;sum+=w;weights+=(i==2?vec3(1,0,0):i==0?vec3(0,1,0):vec3(0,0,1))*w;}
 if(diagnostic==4){color=vec4(mintContact*sheet[0].a,sheet[0].a,sheet[2].a,1.);return;}
 if(diagnostic==1){color=vec4(weights/max(sum,.00001)*(1.-open),1.);return;}
 float silkA=clamp(1.-open,0.,1.);
 float orbA=clamp(silkA+open*waterA,0.,1.);
 vec3 silkLin=radiance/max(sum,1e-5);
 vec3 compLin=(silkA*silkLin+open*waterA*base)/max(orbA,1e-5);
 color=vec4(encHDR(compLin)*orbA,orbA);
}`,$=.785,yn=1/v;function bn(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));let i={};for(let t=0;t<e.getProgramParameter(r,e.ACTIVE_UNIFORMS);t++){let n=e.getActiveUniform(r,t);i[n.name.replace(`[0]`,``)]=e.getUniformLocation(r,n.name)}return{p:r,loc:i}}var xn=class{constructor(e,t={}){this.loadAssetUrl=typeof t?.loadAssetUrl==`function`?t.loadAssetUrl:null;let n=this.g=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!0,powerPreference:`high-performance`});if(!n)throw Error(`浏览器没有提供 WebGL 2。请启用图形加速，再重新打开。`);n.disable(n.DITHER),this.dep=bn(n,ln,un);let r=Qt(),i=r.filter(e=>e.kind===1||e.kind===2),a=[0,4,2].map(e=>({...i[e],slot:e})),o=[...r.filter(e=>e.kind===0||e.kind===3),...a],s=n.getExtension(`EXT_color_buffer_float`),c=s?n.getInternalformatParameter(n.RENDERBUFFER,n.RG16F,n.SAMPLES):[];this.clothDepthMetadata=!!s&&c.includes(4),this.blend=bn(n,hn,vn(a.length,this.clothDepthMetadata)),this.obj=bn(n,ln,pn),this.eyeProg=bn(n,ln,mn),this.eyeCompProg=bn(n,hn,_n),this.whip=bn(n,`#version 300 es
precision highp float;uniform vec4 trajectory;uniform float zoom;uniform vec3 whipState;uniform int droplets;out vec2 stamp;
void main(){float age=trajectory.x,lane=trajectory.y,dir=trajectory.z,seed=trajectory.w;
 float sl=.31+.13*sin(seed*.72)+lane*.085,tilt=-.15+lane*.19;
 vec3 A=normalize(vec3(1.,sl,0.)),B=normalize(vec3(-sl*tilt,tilt,1.)),U=normalize(cross(B,A));
 float t=droplets==0?float(gl_VertexID/2)/116.:float(gl_InstanceID+1)/6.;float speed=dir*whipState.y;float grow=max(0.,whipState.x),exit=1.-smoothstep(.89,1.,age);float theta=-.73+lane*.75+seed*.39+speed+(t-.48)*5.35*grow*exit;
 vec3 mid=A*cos(theta)*(1.10+lane*.016)+B*sin(theta)*(1.23+lane*.027);mid+=U*(.026*sin(theta*2.+age*4.)-.020*lane);
 float side=mod(float(gl_VertexID),2.)*2.-1.;float width=whipState.z*(lane<.5?.022:.008)*pow(max(0.,sin(t*3.14159)),1.4)*grow*exit*(.76+.24*sin(theta+1.));
 if(droplets==0){mid+=U*side*width;stamp=vec2(0);}else{vec2 v=vec2((gl_VertexID==1||gl_VertexID==3)?1.:-1.,gl_VertexID>=2?1.:-1.);float gap=.045+.043*sin(t*46.+seed);mid+=U*gap;mid.xy+=v*(.005+.003*t)*grow*exit;stamp=v;}
 gl_Position=vec4(mid.xy*zoom,-mid.z*.60,1.);}`,`#version 300 es
precision highp float;in vec2 stamp;out vec4 c;void main(){if(dot(stamp,stamp)>1.)discard;c=vec4(1.);}`),this.whipBackPass=new Mt(n,!0),this.wall=bn(n,hn,gn),this.backdrop=e.id===`orb`?e.ownerDocument?.getElementById(`fluidBgCanvas`):null,this.backdrop&&(this.studioHost=e.closest(`[data-env]`),this.fieldLiveUntil=performance.now()+850,this.field=document.createElement(`canvas`),this.field.width=this.field.height=256,this.fieldCtx=this.field.getContext(`2d`),this.fieldTexture=n.createTexture(),n.bindTexture(n.TEXTURE_2D,this.fieldTexture),n.texStorage2D(n.TEXTURE_2D,1+Math.log2(256),n.RGBA8,256,256),this.params(n.LINEAR_MIPMAP_LINEAR)),this.forms=o.map(e=>{let t=n.createVertexArray();n.bindVertexArray(t);let r=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,r),n.bufferData(n.ARRAY_BUFFER,e.v,n.STATIC_DRAW);for(let e=0;e<3;e++)n.enableVertexAttribArray(e),n.vertexAttribPointer(e,e===2?4:3,n.FLOAT,!1,40,e*12);let i=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,i),n.bufferData(n.ARRAY_BUFFER,e.tangent,n.STATIC_DRAW),n.enableVertexAttribArray(3),n.vertexAttribPointer(3,4,n.FLOAT,!1,0,0);let a=n.createBuffer();return n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,a),n.bufferData(n.ELEMENT_ARRAY_BUFFER,e.i,n.STATIC_DRAW),{...e,v:null,i:null,tangent:null,va:t,count:e.i.length}}),n.bindVertexArray(null),this.sf=n.createFramebuffer(),this.st=n.createTexture(),n.bindTexture(n.TEXTURE_2D,this.st),n.texImage2D(n.TEXTURE_2D,0,n.DEPTH_COMPONENT24,768,768,0,n.DEPTH_COMPONENT,n.UNSIGNED_INT,null),this.params(n.NEAREST),n.bindFramebuffer(n.FRAMEBUFFER,this.sf),n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,this.st,0),this.blocker=n.createTexture(),n.activeTexture(n.TEXTURE8),n.bindTexture(n.TEXTURE_2D,this.blocker),n.texStorage2D(n.TEXTURE_2D,10,n.RG8,768,768),this.params(n.LINEAR_MIPMAP_LINEAR),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,this.blocker,0),n.drawBuffers([n.COLOR_ATTACHMENT0]),n.activeTexture(n.TEXTURE0),n.readBuffer(n.NONE),this.check(),this.samples=Math.min(4,n.getParameter(n.MAX_SAMPLES)||0),this.fb=n.createFramebuffer(),this.msaaFB=n.createFramebuffer(),this.clothMsaaFB=n.createFramebuffer(),this.msaaColorRB=n.createRenderbuffer(),this.msaaDepthColorRB=n.createRenderbuffer(),this.eyeFB=n.createFramebuffer(),this.eyeTex=n.createTexture(),this.eyeDepthFB=n.createFramebuffer(),this.eyeDepthTex=n.createTexture(),this.p4SnapFB=n.createFramebuffer(),this.p4SnapTex=n.createTexture(),this.waterResolveFB=n.createFramebuffer(),this.waterTex=n.createTexture(),this.waterDepthRB=n.createRenderbuffer(),this.sheet=n.createTexture(),this.sheetZ=n.createTexture(),this.sheets=this.forms.filter(e=>e.kind===1||e.kind===2),this.sheetFBs=this.sheets.map(()=>n.createFramebuffer()),this.sheetDepthFBs=this.clothDepthMetadata?this.sheets.map(()=>n.createFramebuffer()):[],this.water=this.forms.filter(e=>e.kind===0),this.porcelain=this.forms.filter(e=>e.kind===3),this.rb=n.createRenderbuffer(),this.tex=n.createTexture(),this.size=0,this.lastDrawCalls=0,this.lastPosedEyes=null,this.lastScale=[1,1,1],n.bindFramebuffer(n.FRAMEBUFFER,null),n.enable(n.DEPTH_TEST),n.depthFunc(n.LEQUAL)}async loadVelvet(e=this.loadAssetUrl){let t=this.g,n=typeof e==`function`?e:typeof window<`u`&&window.__agPrismBorealisAssetBridge?.loadAssetObjectUrl?e=>window.__agPrismBorealisAssetBridge.loadAssetObjectUrl(e,`borealis`):null,r=await Promise.all([`velvet_micro_pile_2k`,`velvet_micro_normal_2k`].map(async e=>{let t=`${e}.webp`,r=n?await n(t):null;if(!r)throw Error(`borealis_asset_unavailable:${t}`);let i=new Image;return i.src=r,await i.decode(),i}));if(t.isContextLost())return;let i=t.getExtension(`EXT_texture_filter_anisotropic`);t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,t.NONE),this.velvet=r.map((e,n)=>{let r=t.createTexture();t.activeTexture(t.TEXTURE4+n),t.bindTexture(t.TEXTURE_2D,r),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,e),this.params(t.LINEAR_MIPMAP_LINEAR);for(let e of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,e,t.REPEAT);return i&&t.texParameterf(t.TEXTURE_2D,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(2,t.getParameter(i.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),t.generateMipmap(t.TEXTURE_2D),r}),t.activeTexture(t.TEXTURE0)}params(e,t=this.g.TEXTURE_2D){let n=this.g;n.texParameteri(t,n.TEXTURE_MIN_FILTER,e),n.texParameteri(t,n.TEXTURE_MAG_FILTER,e===n.NEAREST?n.NEAREST:n.LINEAR);for(let e of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(t,e,n.CLAMP_TO_EDGE)}check(){let e=this.g;if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error(`无法初始化图形缓冲区`)}resize(e){if(e===this.size)return;let t=this.g;t.canvas.width=e,t.canvas.height=e,this.size=e;let n=(n,r)=>{t.bindRenderbuffer(t.RENDERBUFFER,n),this.samples>1?t.renderbufferStorageMultisample(t.RENDERBUFFER,this.samples,r,e,e):t.renderbufferStorage(t.RENDERBUFFER,r,e,e)};n(this.rb,t.DEPTH_COMPONENT24),n(this.msaaColorRB,t.RGBA8);let r=this.clothDepthMetadata?t.RG16F:t.RGBA8;n(this.msaaDepthColorRB,r),t.bindRenderbuffer(t.RENDERBUFFER,this.waterDepthRB),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,e,e),t.bindFramebuffer(t.FRAMEBUFFER,this.fb),t.bindTexture(t.TEXTURE_2D,this.tex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,e,e,0,t.RGBA,t.UNSIGNED_BYTE,null),this.params(t.LINEAR),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,this.tex,0),this.check(),t.bindFramebuffer(t.FRAMEBUFFER,this.eyeFB),t.bindTexture(t.TEXTURE_2D,this.eyeTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,e,e,0,t.RGBA,t.UNSIGNED_BYTE,null),this.params(t.NEAREST),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,this.eyeTex,0),this.check(),t.bindFramebuffer(t.FRAMEBUFFER,this.eyeDepthFB),t.bindTexture(t.TEXTURE_2D,this.eyeDepthTex),t.texImage2D(t.TEXTURE_2D,0,r,e,e,0,this.clothDepthMetadata?t.RG:t.RGBA,this.clothDepthMetadata?t.HALF_FLOAT:t.UNSIGNED_BYTE,null),this.params(t.NEAREST),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,this.eyeDepthTex,0),this.check(),t.bindFramebuffer(t.FRAMEBUFFER,this.p4SnapFB),t.bindTexture(t.TEXTURE_2D,this.p4SnapTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,e,e,0,t.RGBA,t.UNSIGNED_BYTE,null),this.params(t.NEAREST),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,this.p4SnapTex,0),this.check(),t.bindFramebuffer(t.FRAMEBUFFER,this.waterResolveFB),t.bindTexture(t.TEXTURE_2D,this.waterTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,e,e,0,t.RGBA,t.UNSIGNED_BYTE,null),this.params(t.LINEAR),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,this.waterTex,0),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,this.waterDepthRB),this.check(),t.bindFramebuffer(t.FRAMEBUFFER,this.msaaFB),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,this.msaaColorRB),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT1,t.RENDERBUFFER,this.msaaDepthColorRB),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,this.rb),t.drawBuffers([t.COLOR_ATTACHMENT0,t.COLOR_ATTACHMENT1]),this.check(),t.bindFramebuffer(t.FRAMEBUFFER,this.clothMsaaFB),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,this.msaaColorRB),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,this.rb),this.clothDepthMetadata&&t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT1,t.RENDERBUFFER,this.msaaDepthColorRB),t.drawBuffers(this.clothDepthMetadata?[t.COLOR_ATTACHMENT0,t.COLOR_ATTACHMENT1]:[t.COLOR_ATTACHMENT0]),this.check();for(let[n,r,i,a]of[[this.sheet,t.RGBA8,t.UNSIGNED_BYTE,t.RGBA],[this.sheetZ,this.clothDepthMetadata?t.RG16F:t.DEPTH_COMPONENT24,this.clothDepthMetadata?t.HALF_FLOAT:t.UNSIGNED_INT,this.clothDepthMetadata?t.RG:t.DEPTH_COMPONENT]])t.bindTexture(t.TEXTURE_2D_ARRAY,n),t.texImage3D(t.TEXTURE_2D_ARRAY,0,r,e,e,this.sheets.length,0,a,i,null),this.params(n===this.sheet?t.LINEAR:t.NEAREST,t.TEXTURE_2D_ARRAY);t.bindTexture(t.TEXTURE_2D_ARRAY,null);for(let e=0;e<this.sheets.length;++e)t.bindFramebuffer(t.FRAMEBUFFER,this.sheetFBs[e]),t.framebufferTextureLayer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,this.sheet,0,e),this.clothDepthMetadata?(t.framebufferTextureLayer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT1,this.sheetZ,0,e),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,this.waterDepthRB),t.drawBuffers([t.COLOR_ATTACHMENT0,t.COLOR_ATTACHMENT1]),t.bindFramebuffer(t.FRAMEBUFFER,this.sheetDepthFBs[e]),t.framebufferTextureLayer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,this.sheetZ,0,e),this.check(),t.bindFramebuffer(t.FRAMEBUFFER,this.sheetFBs[e])):t.framebufferTextureLayer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,this.sheetZ,0,e),this.check(),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT);if(t.bindFramebuffer(t.FRAMEBUFFER,null),!this._whipWarmed&&this.whipBackPass){this._whipWarmed=!0,t.viewport(0,0,e,e),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.tex),this.whipBackPass.warmUp(0),t.enable(t.SCISSOR_TEST),t.scissor(0,0,1,1),t.colorMask(!1,!1,!1,!1),t.depthMask(!1),t.enable(t.DEPTH_TEST),t.depthFunc(t.ALWAYS),t.disable(t.BLEND),t.bindVertexArray(null);let{p:n,loc:r}=this.eyeCompProg;t.useProgram(n),t.activeTexture(t.TEXTURE9),t.bindTexture(t.TEXTURE_2D,this.eyeTex),t.activeTexture(t.TEXTURE11),t.bindTexture(t.TEXTURE_2D,this.eyeDepthTex),t.activeTexture(t.TEXTURE12),t.bindTexture(t.TEXTURE_2D,this.p4SnapTex),t.uniform1i(r.eyeTex,9),t.uniform1i(r.interior,0),t.uniform1i(r.eyeDepthTex,11),t.uniform1i(r.p4SnapTex,12),t.uniform1i(r.diagnostic,0),t.uniform1i(r.frontOnly,0),t.uniform1f(r.zoom,$),t.uniform3f(r.scaleXYZ,1,1,1),t.uniform3f(r.bg,0,0,0),t.drawArrays(t.TRIANGLES,0,3),t.activeTexture(t.TEXTURE0),t.colorMask(!0,!0,!0,!0),t.depthMask(!0),t.depthFunc(t.LEQUAL),t.disable(t.SCISSOR_TEST)}}projectStudio(){let e=this.g,t=this.backdrop;if(!this.fieldCtx||!t?.width||!t.height)return!1;let n=e.canvas.getBoundingClientRect(),r=t.getBoundingClientRect();if(!n.width||!n.height||!r.width||!r.height)return!1;let i=n.left+n.width*.5-r.left,a=n.top+n.height*.5-r.top,o=n.width*$*3,s=n.height*$*3,c=t.width/r.width,l=t.height/r.height,u=performance.now(),{env:d,drawer:f}=this.studioHost?.dataset??{},p=this.lastField;if(p&&p.env===d&&p.drawer===f||(this.fieldLiveUntil=u+850),p&&u>this.fieldLiveUntil&&u-p.time<72&&p.sx===c&&p.sy===l&&Math.abs(p.x-i)<.5&&Math.abs(p.y-a)<.5&&Math.abs(p.width-o)<.5&&Math.abs(p.height-s)<.5)return!0;this.lastField={env:d,drawer:f,time:u,sx:c,sy:l,x:i,y:a,width:o,height:s};let m=this.fieldCtx;return m.clearRect(0,0,256,256),m.drawImage(t,(i-o/2)*c,(a-s/2)*l,o*c,s*l,0,0,256,256),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D,this.fieldTexture),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,this.field),e.generateMipmap(e.TEXTURE_2D),e.activeTexture(e.TEXTURE0),!0}draw(e,t,n=null,r=0){let i=this.projectStudio(),a=this.g,o=this.size,s=0,l=e.face,p=e.renderScale||e.scale,h=e.skin||null,g=h?h.fromIdx:0,_=h?h.toIdx:0,y=h?h.prog:1,b=l.float[2].x?f([l.float[2].x,0,0]):null,x=(e,t)=>{let n=b?d(b,t):t;return e&&(e[0]||e[1]||e[2])?c(d(e,n)):n},S=x(l.headQ,e.shell),C=e.layers.map((e,t)=>x(l.headLag?.[t],e.q)),w=this.clockProbe||{},T=w.wet||[e.waterTravel??e.travel,e.deepTravel],E=l.macroGaze?l.macroGaze[0]:0,D=l.macroGaze?l.macroGaze[1]:0,O=l.ptrEyeVec||null,k=Jt.map((e,t)=>de(e,l.eyes[t].pose,E,D,S,p,O));this.lastPosedEyes=k,this.lastScale=p;let M=[],N=[],ee=[];for(let t=0;t<4;t++){let n=e.pulses[t];M.push(...n?m(S,n.n):[0,0,1],n?e.t-n.t:-1),N.push(...n?.dir?m(S,n.dir):[0,0,0],+!!n?.dir),ee.push(n?.strength||0)}let P=(n,r)=>{let{p:s,loc:c}=n;return a.useProgram(s),a.uniform1i(c.pass,r),a.uniform1i(c.blockerMap,8),a.uniform1i(c.behindWater,6),a.uniform1i(c.controls,this.controls||0),a.uniform1i(c.flatRay,+!!this.flatRay),a.uniform1i(c.diagnostic,this.probe||0),a.uniform1f(c.travel,w.slow??w.silk??e.travel),a.uniform1f(c.napTravel,w.fast??w.silk??e.travel),a.uniform1f(c.waterTravel,w.shallow??e.waterTravel??e.travel),a.uniform1f(c.deepTravel,w.deep??e.deepTravel),a.uniform2fv(c.wetPhases,T),a.uniform4fv(c.coreInv,u(C[3])),a.uniform3fv(c.bg,t),c.uStudio&&(a.uniform1i(c.uStudio,13),a.uniform1i(c.uHasStudio,i)),a.uniform3fv(c.scaleXYZ,p),a.uniform1f(c.zoom,$),c.invSize&&a.uniform2f(c.invSize,1/o,1/o),a.uniform4fv(c.hits,M),a.uniform4fv(c.wakeDir,N),a.uniform4fv(c.hitAmp,ee),a.uniform3fv(c.com,e.com),c.uSkinFrom!==void 0&&a.uniform1i(c.uSkinFrom,g),c.uSkinTo!==void 0&&a.uniform1i(c.uSkinTo,_),c.uSkinProg!==void 0&&a.uniform1f(c.uSkinProg,y),c.eyeC&&(a.uniform3fv(c.eyeC,k.flatMap(e=>e.c)),a.uniform3fv(c.eyeAxis,k.flatMap(e=>e.a)),a.uniform3fv(c.eyeAcross,k.flatMap(e=>e.x)),a.uniform4fv(c.shadowShape,k.flatMap(e=>e.shadowShape)),c.shadowReach&&a.uniform1fv(c.shadowReach,k.map(e=>e.shadowReach))),c.shadowTex&&(a.uniform1i(c.shadowTex,1),a.uniform1i(c.pileMap,4),a.uniform1i(c.normalMap,5)),c},te=(t,n)=>{a.uniform1i(t.sheetIndex,n.slot??0);let r=e.layers[n.layer];a.uniform4fv(t.q,n.layer>=0?C[n.layer]:S);let i=n.kind===3;if(a.uniform1i(t.eyeActive,+i),i){let e=Number(n.name.slice(-1)),r=k[e],i=r.rig,o=r.sym;a.uniform3fv(t.eyeFA,i.eyeFA),a.uniform3fv(t.eyeFU,i.eyeFU),a.uniform3fv(t.eyeFR,i.eyeFR),a.uniform4fv(t.eyeGen,i.eyeGen),a.uniform4fv(t.eyeBend,i.eyeBend),a.uniform4fv(t.eyeLid,i.eyeLid),a.uniform4fv(t.eyeLin,i.eyeLin),a.uniform1f(t.eyeR,i.eyeR),t.eyeHull&&a.uniform4fv(t.eyeHull,o?o.hull:[0,0,0,i.eyeR]),t.symCtrl&&(o&&o.morph>.001?(a.uniform3fv(t.symA,o.A),a.uniform3fv(t.symU,o.U),a.uniform3fv(t.symR,o.R),a.uniform4f(t.symCtrl,o.morph,o.id,o.side,o.spin),a.uniform4f(t.symScale,o.sx,o.sy,o.pulse,o.topCut)):a.uniform4f(t.symCtrl,0,0,e===0?-1:1,0))}a.uniform3fv(t.shear,r?r.lag:[0,0,0]),a.uniform1i(t.kind,n.kind),a.uniform1i(t.polar,0),a.bindVertexArray(n.va),a.drawElements(a.TRIANGLES,n.count,a.UNSIGNED_SHORT,0),s++},ne=(e,t,n)=>{let r=P(e,n);for(let e of t)te(r,e)};a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,null),a.bindFramebuffer(a.FRAMEBUFFER,this.sf),a.viewport(0,0,768,768),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),ne(this.dep,this.sheets,1),a.bindTexture(a.TEXTURE_2D,this.st),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,null),a.bindFramebuffer(a.FRAMEBUFFER,this.waterResolveFB),a.activeTexture(a.TEXTURE8),a.bindTexture(a.TEXTURE_2D,this.blocker),a.generateMipmap(a.TEXTURE_2D),a.viewport(0,0,o,o);let F=!this.probe||this.probe===10||this.probe===12,I=Math.max(0,Math.floor((.5-.5*$*1.045*p[0])*o)-4),L=Math.max(0,Math.floor((.5-.5*$*1.045*p[1])*o)-4),re=Math.min(o,Math.ceil((.5+.5*$*1.045*p[0])*o)+4),ie=Math.min(o,Math.ceil((.5+.5*$*1.045*p[1])*o)+4);F&&(a.enable(a.SCISSOR_TEST),a.scissor(I,L,re-I,ie-L)),a.activeTexture(a.TEXTURE6),a.bindTexture(a.TEXTURE_2D,null),this.sentinel?a.clearColor(1,0,1,0):a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),a.enable(a.DEPTH_TEST),a.depthMask(!0),a.enable(a.CULL_FACE),a.frontFace(a.CCW);let ae=P(this.obj,0);for(let e of this.water)te(ae,e);a.activeTexture(a.TEXTURE6),a.bindTexture(a.TEXTURE_2D,this.waterTex),a.clearColor(0,0,0,0),F&&a.disable(a.SCISSOR_TEST);for(let e=0;e<this.sheets.length;++e){let t=this.sheets[e],n=this.clothDepthMetadata&&(e===0||e===2);a.bindFramebuffer(a.FRAMEBUFFER,n?this.clothMsaaFB:this.sheetFBs[e]),this.clothDepthMetadata&&a.drawBuffers([a.COLOR_ATTACHMENT0,a.COLOR_ATTACHMENT1]),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),te(ae,t),n&&(a.bindFramebuffer(a.READ_FRAMEBUFFER,this.clothMsaaFB),a.readBuffer(a.COLOR_ATTACHMENT0),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,this.sheetFBs[e]),a.drawBuffers([a.COLOR_ATTACHMENT0]),a.blitFramebuffer(0,0,o,o,0,0,o,o,a.COLOR_BUFFER_BIT,a.NEAREST),a.readBuffer(a.COLOR_ATTACHMENT1),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,this.sheetDepthFBs[e]),a.blitFramebuffer(0,0,o,o,0,0,o,o,a.COLOR_BUFFER_BIT,a.NEAREST),a.readBuffer(a.COLOR_ATTACHMENT0))}a.disable(a.CULL_FACE);let R=!this.probe||this.probe===10||this.probe===12;F&&a.enable(a.SCISSOR_TEST),F&&a.scissor(I,L,re-I,ie-L),a.bindFramebuffer(a.FRAMEBUFFER,this.fb),a.clearColor(0,0,0,0),a.disable(a.DEPTH_TEST),a.bindVertexArray(null),a.useProgram(this.blend.p),a.uniform1i(this.blend.loc.controls,this.controls||0),a.uniform1i(this.blend.loc.diagnostic,this.probe||0),a.uniform1f(this.blend.loc.zoom,$),a.uniform1f(this.blend.loc.waterPhase,2*Math.PI*(w.shallow??T[0])),a.uniform3fv(this.blend.loc.scaleXYZ,p),this.blend.loc.uSkinFrom!==void 0&&a.uniform1i(this.blend.loc.uSkinFrom,g),this.blend.loc.uSkinTo!==void 0&&a.uniform1i(this.blend.loc.uSkinTo,_),this.blend.loc.uSkinProg!==void 0&&a.uniform1f(this.blend.loc.uSkinProg,y);for(let[e,t,n,r]of[[0,this.waterTex,a.TEXTURE_2D,this.blend.loc.water],[2,this.sheet,a.TEXTURE_2D_ARRAY,this.blend.loc.cloth],[3,this.sheetZ,a.TEXTURE_2D_ARRAY,this.blend.loc.clothZ]])a.activeTexture(a.TEXTURE0+e),a.bindTexture(n,t),a.uniform1i(r,e);a.drawArrays(a.TRIANGLES,0,3),s++,a.activeTexture(a.TEXTURE0),a.enable(a.DEPTH_TEST),F&&a.disable(a.SCISSOR_TEST),a.bindFramebuffer(a.FRAMEBUFFER,null),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),a.bindVertexArray(null),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.tex);let{p:z,loc:B}=this.wall;a.useProgram(z),a.uniform4fv(B.hits,M),a.uniform4fv(B.wakeDir,N),a.uniform4fv(B.hitAmp,ee),a.uniform3fv(B.scaleXYZ,p),a.uniform1i(B.interior,0);let oe=e.getStagePose();a.uniform2f(B.stageY,oe.orbStageY,oe.orbScaleY),a.uniform1i(B.diagnostic,this.probe||0),a.uniform1f(B.zoom,$),a.uniform3fv(B.bg,t),a.uniform1i(B.uStudio,13),a.uniform1i(B.uHasStudio,i);let se=Array.isArray(n)&&n.length>=3;if(B.uRimTint!==void 0){let e=se?n:[.55,.72,1];a.uniform3f(B.uRimTint,Number(e[0])||0,Number(e[1])||0,Number(e[2])||0)}if(B.uRimStrength!==void 0&&a.uniform1f(B.uRimStrength,se&&Number(r)||0),B.uSkinFrom!==void 0&&a.uniform1i(B.uSkinFrom,g),B.uSkinTo!==void 0&&a.uniform1i(B.uSkinTo,_),B.uSkinProg!==void 0&&a.uniform1f(B.uSkinProg,y),a.drawArrays(a.TRIANGLES,0,3),s++,e.whip){if(!this.probe&&this.ribbonProbe!==`off`&&e.whip.hasActiveContent){let t=[oe.orbStageX,oe.orbStageY,oe.orbScaleX,oe.orbScaleY];e.whip.buildGeometry(o,$,p,t),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.tex),s+=this.whipBackPass.draw(e.whip,$,p,2/(o*$),0,t),a.enable(a.DEPTH_TEST)}else e.whip.vertCount=0,e.whip.particleCount=0,e.whip.hasBackRibbons=!1,e.whip.hasFrontRibbons=!1,e.whip.hasBackParticles=!1,e.whip.hasFrontParticles=!1}if(R){let e=o,n=o,r=0,i=0,c=!0,u=Math.max(p[0],p[1]);for(let t of k){let a=t.c[2]/p[2],s=Math.hypot(t.c[0]/p[0],t.c[1]/p[1]);if(a-t.H<-j+.02&&(c=!1),a+t.H<0&&s+t.H<A-.01)continue;let l=Math.ceil(t.H*u/v*.5*$*o)+3,d=(t.c[0]*yn*$*.5+.5)*o,f=(t.c[1]*yn*$*.5+.5)*o;e=Math.min(e,Math.floor(d-l)),n=Math.min(n,Math.floor(f-l)),r=Math.max(r,Math.ceil(d+l)),i=Math.max(i,Math.ceil(f+l))}if(e=Math.max(0,e),n=Math.max(0,n),r=Math.min(o,r),i=Math.min(o,i),r>e&&i>n){let u=Math.max(0,e-2),d=Math.max(0,n-2),f=Math.min(o,r+2),m=Math.min(o,i+2),h=!l.events.length&&c;for(let e of[9,11,12])a.activeTexture(a.TEXTURE0+e),a.bindTexture(a.TEXTURE_2D,null);if(a.activeTexture(a.TEXTURE0),a.enable(a.SCISSOR_TEST),a.scissor(u,d,f-u,m-d),a.bindFramebuffer(a.FRAMEBUFFER,this.msaaFB),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),a.enable(a.DEPTH_TEST),a.depthMask(!0),a.depthFunc(a.LESS),a.frontFace(a.CW),a.enable(a.CULL_FACE),k.some(e=>e.sym&&e.sym.morph>.001)){let e=k[0].c[2]<=k[1].c[2]?[this.porcelain[0],this.porcelain[1]]:[this.porcelain[1],this.porcelain[0]],t=P(this.eyeProg,0);for(let n of e){let e=Number(n.name.slice(-1));k[e].sym&&k[e].sym.morph>.001?(a.disable(a.DEPTH_TEST),a.depthMask(!1),a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA)):(a.disable(a.BLEND),a.enable(a.DEPTH_TEST),a.depthMask(!0)),te(t,n)}a.disable(a.BLEND),a.enable(a.DEPTH_TEST),a.depthMask(!0)}else ne(this.eyeProg,this.porcelain,0);a.disable(a.CULL_FACE),a.frontFace(a.CCW),a.depthFunc(a.LEQUAL),a.bindFramebuffer(a.READ_FRAMEBUFFER,this.msaaFB),a.readBuffer(a.COLOR_ATTACHMENT0),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,this.eyeFB),a.blitFramebuffer(u,d,f,m,u,d,f,m,a.COLOR_BUFFER_BIT,a.NEAREST),h||(a.readBuffer(a.COLOR_ATTACHMENT1),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,this.eyeDepthFB),a.blitFramebuffer(u,d,f,m,u,d,f,m,a.COLOR_BUFFER_BIT,a.NEAREST),a.readBuffer(a.COLOR_ATTACHMENT0),a.bindFramebuffer(a.READ_FRAMEBUFFER,null),a.readBuffer(a.BACK),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,this.p4SnapFB),a.blitFramebuffer(u,d,f,m,u,d,f,m,a.COLOR_BUFFER_BIT,a.NEAREST)),a.bindFramebuffer(a.FRAMEBUFFER,null),a.bindVertexArray(null);let{p:g,loc:_}=this.eyeCompProg;a.useProgram(g),a.activeTexture(a.TEXTURE9),a.bindTexture(a.TEXTURE_2D,this.eyeTex),a.uniform1i(_.eyeTex,9),a.uniform1i(_.diagnostic,this.probe||0),a.uniform1i(_.frontOnly,+!!h),h?(a.disable(a.DEPTH_TEST),a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.drawArrays(a.TRIANGLES,0,3),s++,a.disable(a.BLEND),a.enable(a.DEPTH_TEST)):(a.enable(a.DEPTH_TEST),a.depthFunc(a.ALWAYS),a.depthMask(!0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.tex),a.activeTexture(a.TEXTURE11),a.bindTexture(a.TEXTURE_2D,this.eyeDepthTex),a.activeTexture(a.TEXTURE12),a.bindTexture(a.TEXTURE_2D,this.p4SnapTex),a.uniform1i(_.interior,0),a.uniform1i(_.eyeDepthTex,11),a.uniform1i(_.p4SnapTex,12),a.uniform1f(_.zoom,$),a.uniform3fv(_.scaleXYZ,p),a.uniform3fv(_.bg,t),a.drawArrays(a.TRIANGLES,0,3),s++,a.depthFunc(a.LEQUAL)),a.activeTexture(a.TEXTURE0),a.disable(a.SCISSOR_TEST)}}if(this.probe)this.lastDrawCalls=s;else{if(a.bindVertexArray(null),l.events.length&&this.ribbonProbe!==`off`){this.ribbonProbe===`through`&&a.disable(a.DEPTH_TEST);let{p:t,loc:n}=this.whip;a.useProgram(t),a.uniform1f(n.zoom,$);for(let t of l.events)for(let r=0;r<t.count;r++)a.uniform3fv(n.whipState,[t.opening.x,t.angle.x,t.weight]),a.uniform4fv(n.trajectory,[Math.min(1,(e.t-t.t)/1.02),r,t.dir,t.seed]),a.uniform1i(n.droplets,0),a.drawArrays(a.TRIANGLE_STRIP,0,234),s++,a.uniform1i(n.droplets,1),a.drawArraysInstanced(a.TRIANGLE_STRIP,0,4,5),s++;a.enable(a.DEPTH_TEST)}a.bindVertexArray(null),this.lastDrawCalls=s}}};let Sn={"#f6efe7":{aurora:[.94,.68,.62,.34],mint_sky:[.86,.8,.68,.32],amber_gold:[.98,.76,.46,.38]},"#f3eefa":{classic:[.72,.66,.98,.34],aurora:[.76,.62,.98,.36],mint_sky:[.66,.82,.96,.34],amber_gold:[.84,.72,.94,.3]},"#ecf7f2":{aurora:[.62,.8,.92,.32],mint_sky:[.46,.88,.78,.36],amber_gold:[.76,.86,.72,.3]},"#060810":{classic:[.22,.5,.94,.24],aurora:[.42,.38,.92,.24],mint_sky:[.18,.62,.82,.26],amber_gold:[.28,.5,.84,.22]}},Cn=1/.91;function wn(e){let t=e.replace(/^#/,``),n=parseInt(t.slice(0,2),16)/255,r=parseInt(t.slice(2,4),16)/255,i=parseInt(t.slice(4,6),16)/255;return[Number.isFinite(n)?n:.85,Number.isFinite(r)?r:.59,Number.isFinite(i)?i:.43]}function Tn(e){return`#`+e.slice(0,3).map(e=>Math.round(t(e,0,1)*255).toString(16).padStart(2,`0`)).join(``)}function En(e){let{orbCanvas:n,whipCanvas:r}=e,i=!!e.captureMode,a=1337,o=i?()=>(a=Math.imul(1664525,a)+0x3c6ef35f>>>0)/4294967296:Math.random,l=new St(o),u=new Dt(o,{autonomousLook:!0,dozeRange:[40,55],wakeNapRange:[15,22]}),p=new Ze;l.captureMode=i,l.canvasMotion=!i;let m=window.matchMedia(`(prefers-reduced-motion: reduce)`);l.reducedMotion(m.matches),e.initialSkin&&ut[e.initialSkin]?l.setSkin(e.initialSkin,{instant:!0,persist:!i}):i&&l.setSkin(`classic`,{instant:!0,persist:!1});let h=new ke(wn(e.initialBgHex)),g=wn(e.initialBgHex),_=e.initialBgHex,v=e.initialBgHex.toLowerCase(),y=e.initialRimTint?[e.initialRimTint[0],e.initialRimTint[1],e.initialRimTint[2]]:[.98,.66,.48],b=new ke(y),x=[...y],S=e.initialRimStrength??.42,C=S,w=[...y,S];function T(e,t){let[n,r,i,a]=Sn[_.toLowerCase()]?.[e]??w,o=[n,r,i];S=a,b.set(o,t),t&&(x=o,C=a)}T(l.skin.toId,!0),e.initialWhipTintRgb&&l.setWhipTintRgb(e.initialWhipTintRgb);let E=null,D=null,O=!1,k=!1,A=!1,j=i,M=!!e.initialSuspended,N=0,ee=0,P=0,te=0,ne=!1,F=0,I=-999,L=!1,re=0,ie=0,ae=null,R=null,z=null,B=null,oe=null,se=null,ce=-10,le=null,ue=!1,de=-1,pe={samples:[],lastSample:null,wasNearOrb:!1,pendingGentle:null},me=[0,0,0],he=[be(),be(),be()];function ge(e=null,t=!1){pe.samples=[],pe.lastSample=e,pe.wasNearOrb=!!t,pe.pendingGentle=null}function _e(){let e=n.getBoundingClientRect();if(!e.width||!e.height)return;let t=l.getStagePose(),r=Math.max(.1,t.zb*t.cssSx),i=Math.max(.1,t.zb*t.cssSy),a=e.width/r,o=e.height/i;ae={left:e.left+e.width*.5-(t.tx+t.shakeX)-a*.5,top:e.top+e.height*.5-(t.ty+t.shakeY)-o*.5,width:a,height:o},n.clientWidth>0&&(l.orbCssW=n.clientWidth)}function ve(){if((!ae||ae.width<=0)&&_e(),!ae){let e=n.getBoundingClientRect();return{left:e.left,top:e.top,width:e.width,height:e.height}}let e=l.getStagePose(),t=ae.width*e.zb*e.cssSx,r=ae.height*e.zb*e.cssSy;return{left:ae.left+ae.width*.5+(e.tx+e.shakeX)-t*.5,top:ae.top+ae.height*.5+(e.ty+e.shakeY)-r*.5,width:t,height:r}}function ye(e,t){let n=ve();if(!n.width||!n.height)return null;let r=l.renderScale||l.scale,i=(2*(e-n.left)/n.width-1)/$,a=(1-2*(t-n.top)/n.height)/$;i/=r[0],a/=r[1];let o=1-i*i-a*a;return o>=0?[i,a,Math.sqrt(o)]:null}function V(){let t=!!R||!!l.choreo.active||l.aiMode===`thinking`||l.whip.activeRibbonCount>0||l.whip.activeParticleCount>0||l.t<F;t!==ne&&(ne=t,e.onRetreatChange?.(ne))}function Se(e,t,n=!1){let r=ue;ue=!1,ce=l.t,le={x:e,y:t};let i=l.choreo.active,a=!!i&&Je.includes(i)&&i!==`look_caught_snap`;(r||a||u.state===`idle_act`||u.state===`dozing`||l.face.showSleep)&&(u.onUserWake(l,l.t,{surprise:!!n})||!r&&!a||l.reduced||l.choreo.active||l.face.blinkNow(l.t,!1,!1,`single`))}function H(){if(R||j)return;if(B){let e=ve();if(e.width>0&&e.height>0){let n=(2*(B.x-e.left)/e.width-1)/$,r=(1-2*(B.y-e.top)/e.height)/$;l.face.aimViewport(l.t,t(n,-2.4,2.4),t(r,-2.4,2.4),1.4);let i=Math.hypot(n,r,1.15);l.face.aim(l.t,[n/i,r/i,1.15/i]),me=[t(-r*.055,-.09,.09),t(n*.075,-.11,.11),0]}return}if(pe.pendingGentle&&performance.now()-pe.pendingGentle.atMs>=70){let e=pe.pendingGentle;ge({x:e.x,y:e.y,tMs:e.atMs},e.nearOrb),Se(e.x,e.y,!1),z={x:e.x,y:e.y,at:performance.now(),active:!0}}if(!z||!z.active)return;if(ce>=0&&l.t-ce>=3){ue||(ue=!0,me=[0,0,0],l.face.aim(l.t,null),l.face.aimViewport(l.t,null,null),p.leaveOrb());return}if(ue)return;let e=ve();if(!e.width||!e.height)return;let n=(2*(z.x-e.left)/e.width-1)/$,r=(1-2*(z.y-e.top)/e.height)/$,i=0,a=0,o=0;if(se){let t=Math.max(1,z.at-se.at);o=Math.hypot(z.x-se.x,z.y-se.y),a=o/t,i=o/(e.width*.5*$)/(t/1e3)}o>6&&!l.choreo.fadeOut&&(u.state===`idle_act`||u.state===`dozing`)&&u.onUserWake(l,l.t,{surprise:!1}),l.face.gazeFollowEnabled&&l.face.aimViewport(l.t,n,r,i);let s=ye(z.x,z.y);if(s){l.showing&&l.interrupt(),l.face.gazeFollowEnabled?(l.face.aim(l.t,s),me=[-s[1]*.058,s[0]*.077,0]):(l.face.aim(l.t,null),me=[0,0,0]);let e=p.onHoverOrb(l.t,s,a,o,vt);if(e.heartUpgrade)p.clearEyePokes(),u.onPet(l.t),l.choreo.stop(),l.face.heartLove(l.t),l.whip.triggerPetRibbon(!0),F=l.t+1;else if(e.pet){p.clearEyePokes();let{forgave:e}=u.onPet(l.t);e||l.choreo.active===`deflate_sigh`?(l.choreo.stop(),l.face.heartLove(l.t),l.whip.triggerPetRibbon(!0)):(l.face.pet(l.t),l.whip.triggerPetRibbon(!1)),F=l.t+.85}else e.tickle&&!l.choreo.active?(u.onTickle(l.t),l.face.tickle(l.t),l.whip.triggerTickleFlick(),F=l.t+.9):e.peekZoom&&!l.choreo.active&&!l.showing&&(l.playAction(`peek_zoom`),F=l.t+1.1);if(se&&a>.55&&l.t-de>.075){let e=z.x-se.x,t=se.y-z.y,n=[e,t,0],r=e*s[0]+t*s[1];l.poke(s,.78,[n[0]-s[0]*r,n[1]-s[1]*r,n[2]-s[2]*r]),de=l.t}}else me=[0,0,0],l.face.aim(l.t,null),p.leaveOrb();se={x:z.x,y:z.y,at:z.at}}function Ce(){H();let n=l.face.gazeFollowEnabled?me:[0,0,0];for(let e=0;e<3;e++)l.hover[e]=l.reduced?0:xe(he[e],n[e],155,1,vt);h.step(vt),g=[h.value[0],h.value[1],h.value[2]],b.step(vt),x=[b.value[0],b.value[1],b.value[2]],C+=(S-C)*.07916666666666666;let r=Tn(g);r!==v&&(v=r,e.onBgStep?.(r)),l.step(),u.step(l,l.t,{held:!!R,still:!1}),R&&(I=l.t);let i=2*Math.acos(t(Math.abs(l.base[3]),0,1))*180/Math.PI;!R&&(!l.choreo.active||l.choreo.autonomous)&&!l.coastRest&&i>8&&I>-100&&l.t-I>=4&&(l.choreo.active&&l.choreo.autonomous&&l.choreo.stop(),l.mode===`fling`&&(l.mode=`idle`,l.spin=[0,0,0]),l.coastRest=[0,0,0,1]);let a=L;!L&&!R&&!l.coastRest&&i>14?a=!0:L&&(R||l.coastRest||i<6)&&(a=!1),(a!==L||Math.abs(i-re)>2)&&(L=a,re=i,e.onTiltChange?.(L,Number(i.toFixed(1)))),V()}function we(){if(M||!O||k||A||!E)return;let e=Math.max(84,Math.round(n.clientWidth||320));l.orbCssW=e;let t=Math.min(window.devicePixelRatio||1,2),i=Math.max(1024,Math.min(1792,Math.round(e*Math.max(t,2)))),a=l.getStagePose(),o=[a.orbStageX,a.orbStageY,a.orbScaleX,a.orbScaleY];E.resize(i),E.draw(l,g,x,C),D&&(D.syncLayout(e,i,$),D.draw(l.whip,i,$,l.renderScale||l.scale,o)),N+=1;let s=(a.zb*a.cssSx).toFixed(4),c=(a.zb*a.cssSy).toFixed(4);n.style.transform=`translate3d(${(a.tx+a.shakeX).toFixed(2)}px,${(a.ty+a.shakeY).toFixed(2)}px,0) scale(${s},${c})`,r.style.transform=`translate3d(${a.shakeX.toFixed(2)}px,${a.shakeY.toFixed(2)}px,0)`}function Te(e){if(A||M){ee=0;return}if(ee=window.requestAnimationFrame(Te),!O||k||document.hidden){P=0;return}if(j){we(),P=0;return}let t=P?(e-P)/1e3:vt;for(P=e,te+=Math.min(t,.08334);te>=vt;)Ce(),te-=vt;we()}let Ee=e=>{if(M||A||!O||R||e.button!==0)return;_e();let t=l.mode===`fling`?s(l.spin):0,r=Math.sign(l.spin[1]||l.spin[0])||1,i=ye(e.clientX,e.clientY),a=fe(e.clientX,e.clientY,E?.lastPosedEyes,E?.lastScale||l.renderScale||l.scale,ve(),$);!i&&a<0||(n.setPointerCapture(e.pointerId),l.dragging=!0,R={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0,when:e.timeStamp,velocity:[0,0,0],downEye:a,abruptBrake:t>6.2&&p.shouldDizzyOnBrake(t),wasDeflate:l.choreo.active===`deflate_sigh`},u.input(l.t,l),l.interrupt(),l.face.aim(l.t,null),me=[0,0,0],R.abruptBrake?l.playAction(`dizzy_spin`):t>2.4&&l.whip.triggerBrakeRecoil(r),V())},De=e=>{if(M||A||!O||j)return;if(R&&R.id===e.pointerId){let r=e.clientX-R.x,i=e.clientY-R.y;if(R.dist+=Math.hypot(r,i),R.dist>3){let a=4.3/(ae?.width||n.clientWidth||320),o=[i*a,r*a,0],s=t((e.timeStamp-R.when)/1e3,.004,.09),c=1-Math.exp(-s/.03);R.velocity=[R.velocity[0]+(o[0]/s-R.velocity[0])*c,R.velocity[1]+(o[1]/s-R.velocity[1])*c,R.velocity[2]+(o[2]/s-R.velocity[2])*c],u.input(l.t,l),l.turn(o),R.when=e.timeStamp}R.x=e.clientX,R.y=e.clientY,V();return}let r=e.target;if(r&&typeof r.closest==`function`&&r.closest(`.hv4-rail, .v4-sidebar, .v4-settings-popover, .v4-settings-modal-backdrop, .hv4-topbar, .hv4-pixel-clock, .hv4-orb-reset-btn, .hv4-composer, .hv4-ruler-wrap, .hv4-detail-panel, .hv4-settings-popover, .hv4-model-popover`)){z&&(z.active=!1);return}let i=performance.now(),a=ae&&ae.width>0?ae:ve(),o=a.left+a.width*.5,s=a.top+a.height*.5,c=a.width*.5*$,d=Math.hypot(e.clientX-o,e.clientY-s),f=c>0&&d<=c*1.5,p=!pe.wasNearOrb&&f,m=pe.lastSample,h=m?Math.hypot(e.clientX-m.x,e.clientY-m.y):0,g=m?i-m.tMs:1e3,_=m?h>=25&&g>80?32:Math.max(g,8):1e3,v=m!=null&&d<Math.hypot(m.x-o,m.y-s)-1,y={x:e.clientX,y:e.clientY,tMs:i};pe.lastSample=y,pe.wasNearOrb=f,h>=.01&&pe.samples.push({x:e.clientX,y:e.clientY,tMs:i,segDist:h,segDtMs:_});let b=i-450;for(;pe.samples.length&&pe.samples[0].tMs<b;)pe.samples.shift();let x=0,S=0,C=0,w=0;for(let e=0;e<pe.samples.length;e++){let t=pe.samples[e];if(t.segDist<=0)continue;x+=t.segDist;let n=t.segDist/(Math.max(t.segDtMs,12)/1e3);C=w===0?n:C*.45+n*.55,w++,C>S&&(S=C)}let T=f&&x>=45&&(S>=280||p)||x>=85&&S>=1050,E=!T&&(f&&x>=26||x>=65),D=E&&(f&&x<45&&S>=280||!f&&x<85&&S>=1050||!f&&v&&c>0&&d<=c*2.2&&S>=280);if(T)ge(y,f),Se(e.clientX,e.clientY,!0),z={x:e.clientX,y:e.clientY,at:i,active:!0};else if(E&&!D)ge(y,f),Se(e.clientX,e.clientY,!1),z={x:e.clientX,y:e.clientY,at:i,active:!0};else if(D)pe.pendingGentle={x:e.clientX,y:e.clientY,atMs:i,nearOrb:f},ue||l.choreo.active&&l.choreo.autonomous||u.state===`idle_act`||u.state===`dozing`||l.face.showSleep||(z={x:e.clientX,y:e.clientY,at:i,active:!0});else{if(ue||l.choreo.active&&l.choreo.autonomous||u.state===`idle_act`||u.state===`dozing`||l.face.showSleep)return;(le?Math.hypot(e.clientX-le.x,e.clientY-le.y):1/0)>4&&(ce=l.t,le={x:e.clientX,y:e.clientY}),z={x:e.clientX,y:e.clientY,at:i,active:!0}}},Oe=e=>{if(!R||R.id!==e.pointerId)return;let t=R;u.input(l.t,l);let r=performance.now();if(t.dist<6){if(!t.abruptBrake){if(t.wasDeflate)u.onPet(l.t),l.face.heartLove(l.t),l.whip.triggerPetRibbon(!0),F=l.t+1;else{let t=fe(e.clientX,e.clientY,E?.lastPosedEyes,E?.lastScale||l.renderScale||l.scale,ve(),$);if(t>=0){u.onPokeEye(l.t);let e=p.onEyePoke(l.t);e===`surprised`?(l.face.pokeEye(l.t,t),l.whip.triggerPokeSnap([t===0?-.3:.3,.1,.95],.92)):e===`shy_hide`?l.playAction(`shy_hide`):e===`angry`||e===`flat`?l.face.grumpy(l.t,e):l.playAction(`shake_no`),F=l.t+.9}else{let t=ye(e.clientX,e.clientY);if(t){u.onPlay(l.t);let e=p.onOrbTap(r);e===`backflip`?(l.playAction(`backflip`),F=l.t+1.5):e===`wink`?(l.face.wink(l.t),l.poke(t,.45,[.5,.86,0]),F=l.t+.9):(l.poke(t),F=l.t+.75)}}}}}else{u.onManualPose(l.t);let n=Math.exp(-Math.max(0,e.timeStamp-t.when)/65);l.release([t.velocity[0]*n,t.velocity[1]*n,t.velocity[2]*n],{allowAlarm:t.dist>=150}),I=l.t,F=l.t+1.1}R=null,l.dragging=!1,n.hasPointerCapture(e.pointerId)&&n.releasePointerCapture(e.pointerId),V()},Ae=()=>{R=null,l.dragging=!1,V()},je=e=>{if(M||A||!O||e.isComposing)return;let t={ArrowLeft:[0,-.14,0],ArrowRight:[0,.14,0],ArrowUp:[-.14,0,0],ArrowDown:[.14,0,0]}[e.key];t?(e.preventDefault(),u.input(l.t,l),u.onManualPose(l.t),l.turn(t),I=l.t):e.code===`Space`&&(e.preventDefault(),u.input(l.t,l),l.poke([0,0,1]))},Me=()=>{z&&(z.active=!1),ge(null,!1),l.face.aim(l.t,null),me=[0,0,0],p.leaveOrb()},Ne=()=>{ae=null,!M&&O&&!k&&(_e(),we())};n.tabIndex=0,n.setAttribute(`aria-label`,`Borealis 3D 丝绒极光球，可拖拽旋转、轻戳或轻抚互动`),n.addEventListener(`pointerdown`,Ee),n.addEventListener(`pointerup`,Oe),n.addEventListener(`pointercancel`,Ae),n.addEventListener(`lostpointercapture`,Ae),n.addEventListener(`keydown`,je),window.addEventListener(`pointermove`,De,{passive:!0}),document.addEventListener(`pointerleave`,Me),window.addEventListener(`blur`,Me),window.addEventListener(`resize`,Ne,{passive:!0});let Pe=new ResizeObserver(()=>{ae=null,!M&&O&&!k&&(_e(),we())});Pe.observe(n);let Fe=e=>{e.preventDefault(),k=!0};return n.addEventListener(`webglcontextlost`,Fe),(async()=>{try{if(E=new xn(n,{loadAssetUrl:e.loadAssetUrl}),D=new Nt(r),await E.loadVelvet(e.loadAssetUrl),A)return;O=!0,k=!1;for(let e=0;e<6;e++)Ce();M||(_e(),we()),e.onReady?.()}catch(e){console.error(`[BorealisOrbHost] WebGL2 init failed:`,e)}})(),M||(ee=window.requestAnimationFrame(Te)),{setBgHex(t,n=!1,r=!1){let i=t.toLowerCase()!==_.toLowerCase();_=t;let a=wn(t);i&&r&&!l.reduced&&!j&&l.face.environment(l.t);let o=n||j||l.reduced;if(h.set(a,o),o){g=a;let t=Tn(a);v=t,e.onBgStep?.(t)}O&&!k&&we()},setRimTint(e,n=.42,r=!1){w=[t(e[0],0,1),t(e[1],0,1),t(e[2],0,1),t(n,0,1)],T(l.skin.toId,r||j||l.reduced),O&&!k&&we()},setWhipTintRgb(e){l.setWhipTintRgb(e),O&&!k&&we()},sampleOuterAlphaMax(){if(!O||k||!E)return-1;we();let e=E.g,t=E.size;if(t<16)return-1;e.bindFramebuffer(e.FRAMEBUFFER,null);let n=new Uint8Array(4),r=[[4,4],[t-5,4],[4,t-5],[t-5,t-5],[Math.floor(t*.5),t-5],[4,Math.floor(t*.5)],[t-5,Math.floor(t*.5)]],i=0;for(let[t,a]of r)e.readPixels(t,a,1,1,e.RGBA,e.UNSIGNED_BYTE,n),n[3]>i&&(i=n[3]);return i},setSkin(t,n={}){if(!ut[t])return l.skin.id;let r=l.skin.toId,i=!!n.instant||l.reduced||j&&n.instant!==!1;return l.setSkin(t,{instant:i,persist:n.persist!==!1})&&(T(t,i),n.fx!==!1&&!i&&!l.reduced&&t!==r&&(u.input(l.t,l),l.whip.triggerSkinTransform(ut[t].fxColors),l.playAction(`skin_shift`,{autonomous:!1,preserveAiMode:!0}),F=l.t+1.15,V()),e.onSkinChange?.(t),O&&!k&&we()),l.skin.id},getSkin(){return l.skin.id},setAiMode(e){u.input(l.t,l),e===`wake`&&(ie+=1);let t=l.setAiMode(e);return V(),O&&!k&&we(),t},setReducedMotion(e){l.reducedMotion(e),O&&!k&&we()},playAction(e){u.input(l.t,l);let t=l.playAction(e,{autonomous:!1});return t&&(F=l.t+1.8,V()),O&&!k&&we(),t},triggerWhip(e,t=null){if(e===`centrifugal_fling`){let e=t||{};l.whip.triggerCentrifugalFling(e.w??[0,3.8,.6],e.strength??1.2)}else if(e===`eye_sweep`)l.whip.triggerEyeSweep(typeof t==`number`?t:1);else if(e===`poke_snap`){let e=t||{};l.whip.triggerPokeSnap(e.p??[-.32,.12,.94],e.strength??1.05,null)}else e===`pet_ribbon`?l.whip.triggerPetRibbon(!!t):e===`brake_recoil`&&l.whip.triggerBrakeRecoil(typeof t==`number`?t:1.1);F=l.t+1.4,V(),O&&!k&&we()},setPose(n,r=0,i=0){let a=d(f([r*Math.PI/180,0,0]),f([0,n*Math.PI/180,0])),o=i?c(d(f([0,0,i*Math.PI/180]),a)):a;l.reset(o),u.reset(l.t),p.reset();let s=2*Math.acos(t(Math.abs(l.base[3]),0,1))*180/Math.PI;s>6?(I=l.t,u.onManualPose(l.t),s>14&&(L=!0,re=s,e.onTiltChange?.(!0,Number(s.toFixed(1))))):(L=!1,re=s,e.onTiltChange?.(!1,Number(s.toFixed(1)))),V(),O&&!k&&we()},resetOrientation(){u.input(l.t,l),l.choreo.stop(),(l.mode===`fling`||l.mode===`brake`)&&(l.mode=`idle`,l.spin=[0,0,0]),l.coastRest=[0,0,0,1],l.face.setExpression(l.t,`happy`,{pin:!1}),L=!1,e.onTiltChange?.(!1,Number((2*Math.acos(t(Math.abs(l.base[3]),0,1))*180/Math.PI).toFixed(1))),V(),O&&!k&&we()},setExpression(e,t=!0){u.input(l.t,l),l.choreo.stop(),l.face.setExpression(l.t,e,{pin:t}),O&&!k&&we()},setExternalLookTarget(e,t){oe!==null&&(window.clearTimeout(oe),oe=null),e===null||t===null?B=null:(B||(u.input(l.t,l),(u.state===`idle_act`||u.state===`dozing`||l.face.showSleep)&&u.onUserWake(l,l.t,{surprise:!1}),l.face.setExpression(l.t,`curious`,{pin:!1})),B={x:e,y:t},ce=l.t,ue=!1)},glanceAt(e,t,n=720){oe!==null&&(window.clearTimeout(oe),oe=null),u.input(l.t,l),(u.state===`idle_act`||u.state===`dozing`||l.face.showSleep)&&u.onUserWake(l,l.t,{surprise:!1}),B={x:e,y:t},ce=l.t,ue=!1,l.face.setExpression(l.t,Math.random()>.45?`happy`:`curious`,{pin:!1}),O&&!k&&we(),oe=window.setTimeout(()=>{oe=null,B=null},n)},triggerPropBump(e,n){u.input(l.t,l);let r=ve(),i=r.left+r.width*.5,a=r.top+r.height*.5,o=t((e-i)/Math.max(1,r.width*.5),-.95,.95),s=t((a-n)/Math.max(1,r.height*.5),-.95,.95),c=[o,s,Math.sqrt(Math.max(.08,1-Math.min(.92,o*o+s*s)))];l.poke(c,.96,null),l.whip.triggerPokeSnap(c,1.12,null),l.face.setExpression(l.t,Math.random()>.45?`surprised`:`happy`,{pin:!1}),F=l.t+1.05,V(),O&&!k&&we()},getEyeScreenPoints(){let e=E?.lastPosedEyes;if(!e||!e.length)return[];_e();let t=ve();return e.map((e,n)=>{let r=e.c[0]*Cn*$,i=e.c[1]*Cn*$;return{index:n,x:Number((t.left+(r*.5+.5)*t.width).toFixed(1)),y:Number((t.top+(.5-i*.5)*t.height).toFixed(1)),visible:e.c[2]>0}})},advance(e){let t=Math.max(0,Math.min(2e3,Math.round(e)));for(let e=0;e<t;e++)Ce();O&&!k&&we()},setPaused(e){j=e,P=0,!M&&O&&!k&&we()},setSuspended(e){M!==e&&(M=e,M?(ee&&=(window.cancelAnimationFrame(ee),0),oe!==null&&(window.clearTimeout(oe),oe=null),R=null,l.dragging=!1,B=null,z&&(z.active=!1),P=0,te=0):A||(P=0,te=0,ae=null,O&&!k&&(_e(),we()),ee||=window.requestAnimationFrame(Te)))},isSuspended(){return M},getDrawCount(){return N},paintNow:we,getSnapshot(){let e=`unavailable`,n=0;if(E){let t=E.g,r=t.getExtension(`WEBGL_debug_renderer_info`);e=String(r?t.getParameter(r.UNMASKED_RENDERER_WEBGL):t.getParameter(t.RENDERER)),n=Math.max(t.getError(),D?D.getError():0)}return{ready:O&&!k,skinId:l.skin.id,aiMode:l.aiMode,mood:l.face.mood,directorState:u.state,activeAction:l.choreo.active,whipRibbons:l.whip.activeRibbonCount,whipParticles:l.whip.activeParticleCount,orbSide:E?E.size:0,whipSide:D?D.size:0,whipPadCss:D?D.padCss:0,bgHex:Tn(g)||_,retreating:ne,tilted:L,tiltAngleDeg:Number((2*Math.acos(t(Math.abs(l.base[3]),0,1))*180/Math.PI).toFixed(2)),stageTy:Number(l.getStagePose().ty.toFixed(2)),wakeCallCount:ie,reduced:l.reduced,glError:n,rendererName:e}},isReady(){return O&&!k},destroy(){A=!0,ee&&window.cancelAnimationFrame(ee),Pe.disconnect(),n.removeEventListener(`pointerdown`,Ee),n.removeEventListener(`pointerup`,Oe),n.removeEventListener(`pointercancel`,Ae),n.removeEventListener(`lostpointercapture`,Ae),n.removeEventListener(`keydown`,je),n.removeEventListener(`webglcontextlost`,Fe),window.removeEventListener(`pointermove`,De),document.removeEventListener(`pointerleave`,Me),window.removeEventListener(`blur`,Me),window.removeEventListener(`resize`,Ne);try{E?.g?.getExtension?.(`WEBGL_lose_context`)?.loseContext?.()}catch{}try{D?.g?.getExtension?.(`WEBGL_lose_context`)?.loseContext?.()}catch{}E=null,D=null}}}function Dn(e){let t=e&&typeof e==`object`?{...e}:{},n=Math.max(0,Number(t.safeLeftInset||0)),r=En(t);return{...r,setThemeBg(e,t=!1,n=!1){return r.setBgHex(e,t,n)},setSafeLeftInset(e){return n=Math.max(0,Number(e)||0),typeof t.onSafeLeftInset==`function`&&t.onSafeLeftInset(n),n},getSafeLeftInset(){return n},pause(){r.setSuspended(!0)},resume(){r.setSuspended(!1)}}}let On=typeof window<`u`?window:globalThis;On.__agPrismBorealisOrbEngine=Object.freeze({version:`7.0`,SKINS:ut,SKIN_IDS:lt,AI_MODES:_t,DT:vt,createBorealisOrbHost:Dn})})();
