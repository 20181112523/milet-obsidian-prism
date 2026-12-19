(function(root){
'use strict';
if(!root)return;
const mods=(root.__agPrismBorealisModules=root.__agPrismBorealisModules||{});
const NS='http://www.w3.org/2000/svg',OWN='data-ag-prism-theme-pack-owned',SID='ag-br-dock-slot-css',AKEY='ag-br-ceramic-audio',MKEY='ag-br-last-motion',AB='data-ag-borealis-',CS='data-ag-cs-',TD='data-testid',BP='borealis-dock-';
const MTIERS=[['ultra',9,12],['subtle',10,13],['off',11,14]];
const PRS=[['terracotta','陶土暖阳','Terracotta'],['porcelain','清透净瓷','Porcelain'],['lilac_mint','丁香薄荷','Lilac Mint'],['deep_night','深海夜','Deep Night']];
const PSET=new Set(PRS.map((p)=>p[0])),PITCH=[0.94,1.06,1.18,1.30],PK='sh cv sf wl hv bu sa sai ac ai i1 i2 i3 o1 o3'.split(' ');
const PALS=[
  ['dark','terracotta','151211 1c1816 25201d 191513 2c2522 27211e 35251c f9d7bf e6915c f5b88f f5efea aea29a 8a7e76 fbe0c8 9a4f26','4a3124'],
  ['dark','porcelain','101514 161d1b 1e2724 131a18 242f2b 202926 1a302a bceee0 5ec4a6 9be2cd edf5f2 9cb0a9 788e86 cbf7ea 1d7a62','1e3b33'],
  ['dark','lilac_mint','131118 1a1721 231f2c 17141d 2a2535 252030 2b2240 e0d3ff a98ef5 cbb8ff f2eff9 a49cb7 827a96 7aece0 6a4ec4','34284f'],
  ['dark','deep_night','101318 171b22 1f242e 141820 252c38 212834 1c2d3d bfe7ff 4fc3e8 9ee0f8 f0f4f8 9ba8b8 7b8899 aef0ff 1c6e9e','1c2d3d'],
  ['light','terracotta','f1ece6 f8f5f0 fff eee8e0 e6ddd3 eae2d9 f3e2d3 8a4319 c25e28 8a4319 241d19 584c44 786b61 f5c39c 8a4319','f3e2d3'],
  ['light','porcelain','eaf1ee f4f8f6 fff e6efeb dbe7e2 e0ebe6 d9efe7 115e4b 1d836b 115e4b 162420 465b54 657a72 9ae3cd 115e4b','d9efe7'],
  ['light','lilac_mint','efecf6 f7f5fb fff ece7f5 e2dbf0 e6e0f2 e8dff9 58369e 7350c4 58369e 201a2e 534968 736889 68dfd4 4a2d8f','e8dff9'],
  ['light','deep_night','ebf0f5 f4f7fa fff e6edf4 dbe5f0 e0e9f2 dceaf6 1a5276 2b76a8 1a5276 15202b 47586b 66788c 9ecbe8 1a5276','dceaf6'],
];
const PAL_CSS=PALS.map(([p,k,r,b])=>{const c=r.split(' ');return`.ag-br-dts[data-polarity="${p}"][data-preset="${k}"]{${c.map((h,i)=>`--${PK[i]}:#${h}`).join(';')}}.ag-br-dts[data-polarity="${p}"] .d-sw[data-preset="${k}"]{--a:#${c[8]};--b:#${b}}`;}).join('');
const CM={B:'background:var(--',C:'color:var(--',R:'border-radius:',W:'width:',H:'height:',P:'padding:',G:'gap:',T:'transform:',O:'opacity:',S:'box-shadow:',D:'.d-',A:'[aria-pressed="true"]',I:'!important',F:'font:',V:'var(--',X:'transition:',M:'transition-duration:.001ms!important;animation-duration:.001ms!important;animation-iteration-count:1!important'};
const exp=(s)=>s.replace(/\$([A-Z])/g,(_,k)=>CM[k]);
const SLOT_CSS=exp('@keyframes ag-br-dts-in{from{$O0;$Ttranslate3d(0,4px,0)}to{$O1;$Tnone}}'
  +'@keyframes ag-br-dts-p{0%,100%{$Tscale(1);$O.88}50%{$Tscale(1.16);$O1}}'
  +'@keyframes ag-br-dts-pop{0%{$Tscale(.86)}55%{$Tscale(1.12)}100%{$Tscale(1)}}'
  +'.ag-br-dts{--sp:$Vag-borealis-spring-fast,cubic-bezier(.38,1.28,.22,1));--ef:cubic-bezier(.34,.8,.34,1);--t1:background .18s $Vef),color .18s $Vef);--t2:background .16s $Vef),color .16s $Vef),border-radius .28s $Vsp),transform .24s $Vsp),box-shadow .18s $Vef);--is:0 2px 10px #00000038,0 1px 2px #00000024;--e1:0 5px 14px -4px #00000052,0 1px 3px #0000002e;--os:0 2px 6px #00000030;display:flex;flex-direction:column;$G4px;$W100%;min-width:0;box-sizing:border-box;font-family:$Vfont-sans,"Google Sans Flex","Google Sans","Inter","Noto Sans SC","PingFang SC","Microsoft YaHei UI",sans-serif);$Ci1);user-select:none;animation:ag-br-dts-in .22s $Vef) both}'
  +'.ag-br-dts[data-polarity="light"]{--is:0 2px 12px -4px #18191c12,0 1px 3px #18191c09;--e1:0 5px 14px -4px #161a241a,0 1px 3px #161a240e;--os:0 2px 6px #18191c1c}')
  +PAL_CSS
  +exp('.ag-br-dts{div,span,button{box-sizing:border-box}button{appearance:none;border:0;outline:0;cursor:pointer;font-family:inherit}button:focus-visible{outline:1.5px solid $Vi1);outline-offset:1px}'
  +'.fl{display:flex;align-items:center}.fc{display:flex;flex-direction:column}.fn{flex:none}.m0{min-width:0}.rp{$R999px}.t1{$X$Vt1)}.t2{$X$Vt2)}'
  +'$Dst,$Dsu,$Dct{$Bsf);$S$Vis)}$Dst{$R18px 18px 6px 6px;$P10px}$Dsu{$R6px;$P9px 10px}$Dct{$R6px 6px 18px 18px;$P8px 10px 9px;display:flex;flex-direction:column;$G7px}'
  +'$Dhd,$Dsh,$Dds,$Dmt,$Dcp{justify-content:space-between}$Dhd,$Dsh{$G8px;$P0 2px}$Dhd{margin-bottom:8px}$Dsh{margin-bottom:6px}'
  +'$Dtl,$Dlb,$Dtt,$Dsb1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'$Dpl,$Dsw,$Dms3,$Dac,$Dat{$Bwl)}$Dsw:hover,$Dmb:hover,$Dac:hover,$Dat:hover{$Bhv)}$Dmb$A,$Dac$A,&[data-audio="on"] $Dat{$Bsa);$Csai)}'
  +'$Dbr{$G6px}$Dld{$W7px;$H7px;$Bac);animation:ag-br-dts-p 2.8s ease-in-out infinite}$Dtl{$F620 11.5px/1.2 inherit;$Ci1)}'
  +'$Dpl{$H22px;$P0 8px;$Ci2);$F550 10.5px/1 inherit;$G4px}$Dpl:hover{$Bsa);$Csai)}$Dpl:active{$Tscale(.94);$R8px}'
  +'$Dmn{display:flex;$H110px;$R12px;overflow:hidden;$Bcv);$S$Vis);$X$Vt1),transform .28s $Vsp)}$Dmn[data-beat="1"]{$Tscale(.986)}'
  +'$Dsb{$W58px;$Bsh);$P7px 6px;$G5px}$Dds{$P0 2px 2px}$Dd1{$W11px;$H4px;$Bi2);$O.45}$Dd2{$W6px;$H6px;$R3px;$Bi3);$O.38}'
  +'$Drw{$H12px;$R6px;$P0 5px;$G4px}$Drw.is-act{$H16px;$Bsa)}$Drd{$W4px;$H4px;$Bac)}$Drb{$H3.5px;flex:1;$Bi3);$O.32}$Drw.is-act $Drb{$Bsai);$O.85}$Drb.is-s{max-width:72%;$O.22}'
  +'$Dma{margin-top:auto;$G4px;$P2px 2px 0}$Dav{$W10px;$H10px;$Bac);$O.88}$Dmm{flex:1;$P6px 8px 7px;$G5px}$Dmt{$H14px;$G6px}$Dtt0{$W42%;$H4.5px;$Bi2);$O.44}'
  +'$Dsm,$Dch{$H14px;$P0 6px;$Bsa);$G3.5px}$Dch{align-self:flex-start;$H13px;margin-top:1px}$Dsd{$W4.5px;$H4.5px;$Bac)}$Dsb0{$W20px;$H3.5px;$Bsai);$O.85}$Dch $Dsb0{$W26px}'
  +'$Dms{flex:1;min-height:0;justify-content:center;$G6px}$Dmu{align-self:flex-end;$W54%;$P5px 7px;$R9px 9px 3px 9px;$Bbu);$G3px}'
  +'$Dln{$H3.5px;$Bi1);$O.62}$Dln.is-m{$W70%;$O.36}$Dai{display:flex;align-items:flex-start;$G5px}$Dsp0{$W10px;$H10px;$Cac);margin-top:1px}$Dab{flex:1;$G3.5px}'
  +'$Dcp{$H22px;$P0 3px 0 7px;$Bsf);$S$Vis);$G6px}$Dcl{$G5px;flex:1}$Dmd{$W30px;$H10px;$Bwl)}$Din{$W46%;$H3.5px;$Bi3);$O.36}'
  +'$Dob{$P0;$W16px;$H16px;background:radial-gradient(circle at 34% 32%,$Vo1),$Vac) 62%,$Vo3));$S$Vos);$Xtransform .26s $Vsp)}$Dob:hover{$Tscale(1.12)}$Dob:active{$Tscale(.88)}$Dob[data-ring="1"],$Dat[data-ring="1"]{animation:ag-br-dts-pop .32s $Vsp)}'
  +'$Dsl{$F560 11px/1.2 inherit;$Ci2)}$Dsv{$F620 11px/1.2 inherit;$Cai)}$Dsws{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));$G5px}'
  +'$Dsw{$P7px 3px 6px;$R12px;$Ci2);align-items:center;$G5px}$Dsw:hover{$Ci1)}$Dsw[data-active="1"]{$Bsa);$Csai);$R14px;$S$Ve1)}$Dsw:active{$Tscale(.94);$R9px}'
  +'$Ddt{position:relative;$W22px;$H22px;background:linear-gradient(135deg,$Va) 50%,$Vb) 50%);$S0 1px 3px #00000024;$Xtransform .24s $Vsp)}$Ddt::after{content:"";position:absolute;inset:0;margin:auto;$W6px;$H6px;$R50%;background:#fff;$S0 1px 2px #0004;$O0;$Tscale(.4);$Xopacity .16s $Vef),transform .24s $Vsp)}$Dsw:hover $Ddt{$Tscale(1.08)}$Dsw[data-active="1"] $Ddt::after{$O1;$Tscale(1)}'
  +'$Dlb{$F520 10.5px/1.15 inherit;max-width:100%}$Dsw[data-active="1"] $Dlb{font-weight:620}'
  +'$Dms3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));$G3px;$P3px;$R12px}$Dmb{$H28px;$P0 6px;$R9px;background:0 0;$Ci2);$F550 11px/1 inherit;justify-content:center;$G4px}$Dmb:hover{$Ci1)}$Dmb$A{$R999px;font-weight:620;$S$Vos)}$Dmb:active{$Tscale(.95);$R8px}'
  +'$Dag{display:flex;align-items:stretch;$G2px;$H38px}$Dac{flex:1 1 auto;$P0 8px 0 10px;$R12px 5px 5px 12px;$G7px;$Ci1);text-align:left}$Dac$A{$R999px 5px 5px 999px}$Dac:active{$Tscale(.96);$R10px 5px 5px 10px}'
  +'$Dat{$W44px;$P0;$R5px 12px 12px 5px;$Ci2);align-items:center;justify-content:center;$G1px}&[data-audio="on"] $Dat{$R5px 999px 999px 5px}$Dat:hover{$Ci1)}&[data-audio="on"] $Dat:hover{$O.92}$Dat:active{$Tscale(.92);$R10px}'
  +'$Dpl:active,$Dsw:active,$Dmb:active,$Dac:active,$Dat:active{transition-duration:75ms}'
  +'$Dal{$F580 9.5px/1 inherit}$Dic{$W16px;$H16px;justify-content:center}$Dtx{flex:1;$G1.5px}$Dtt{$F580 11.5px/1.2 inherit}$Dsb1{$F460 10px/1.15 inherit;$Ci2)}$Dac$A $Dsb1{$Csai);$O.82}}'
  +'.pd-theme-ext-slot[data-theme-slot-id]:not(.is-detail) .ag-br-dts{$G5px;$Dst{$R11px 11px 5px 5px;$Snone}$Dsu{$Snone}$Dct{$R5px 5px 11px 11px;$Snone}}'
  +'.ag-br-dts[data-motion="off"],.ag-br-dts[data-motion="off"] $Dan{$M}'
  +'@media (prefers-reduced-motion:reduce){:host-context(html:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-borealis-motion="standard"]):not([data-ag-borealis-motion="ultra"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"])) .ag-br-dts,:host-context(html:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-borealis-motion="standard"]):not([data-ag-borealis-motion="ultra"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"])) .ag-br-dts $Dan,html:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-borealis-motion="standard"]):not([data-ag-borealis-motion="ultra"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"]) .ag-br-dts,html:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-borealis-motion="standard"]):not([data-ag-borealis-motion="ultra"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"]) .ag-br-dts $Dan{$M}}');

const fn=(v)=>typeof v==='function',ok=(f)=>{try{return f();}catch{return null;}};
const ga=(n,k)=>n?.getAttribute?.(k)??null,sa=(n,k,v)=>ok(()=>n?.setAttribute?.(k,String(v))),ra=(n,k)=>ok(()=>n?.removeAttribute?.(k));
const app=(p,...cs)=>{for(const c of cs)if(c)p?.appendChild?.(c);return p;};
const tip=(n,s)=>{sa(n,'title',s);sa(n,'aria-label',s);},prs=(n,on)=>{sa(n,'aria-pressed',on?'true':'false');sa(n,'data-active',on?'1':'0');};
const mk=(d,t,c,x,a)=>{const n=d.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=String(x);if(a)for(const[k,v]of Object.entries(a)){if(v==null||v===false)continue;if(k==='id')n.id=String(v);else if(k==='type')n.type=String(v);else sa(n,k,v===true?'':v);}return n;};
const mks=(d,t,a)=>{const n=fn(d.createElementNS)?d.createElementNS(NS,t):d.createElement(t);if(a)for(const[k,v]of Object.entries(a))if(v!=null)sa(n,k,v);return n;};
const F={fill:'currentColor',stroke:'none'};
const svg=(d,z,w,ks,ex)=>app(mks(d,'svg',{width:z,height:z,viewBox:'0 0 20 20',fill:'none',stroke:'currentColor','stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',...ex}),...ks.map(([t,a])=>mks(d,t,a)));
const polSvg=(d,dk)=>svg(d,11,1.8,dk?[['path',{d:'M15.6 12.1A6 6 0 0 1 7.9 4.4A6.4 6.4 0 1 0 15.6 12.1Z',...F}]]:[['circle',{cx:10,cy:10,r:3.4}],['path',{d:'M10 2.2V4.1M10 15.9V17.8M2.2 10H4.1M15.9 10H17.8M4.5 4.5L5.8 5.8M14.2 14.2L15.5 15.5M15.5 4.5L14.2 5.8M5.8 14.2L4.5 15.5'}]]);
const spkSvg=(d,on)=>{const b='M9.6 4.7L6.2 7.6H3.6a.9.9 0 0 0-.9.9v3a.9.9 0 0 0 .9.9h2.6l3.4 2.9a.7.7 0 0 0 1.15-.54V5.24a.7.7 0 0 0-1.15-.54Z';return svg(d,15,1.65,on?[['path',{d:b,...F}],['path',{d:'M13.2 7.5a3.7 3.7 0 0 1 0 5M15.4 5.4a6.6 6.6 0 0 1 0 9.2'}]]:[['path',{d:b}],['path',{d:'M13.2 8L17 11.8M17 8L13.2 11.8'}]]);};

const mnt=new WeakMap(),sRefs=new WeakMap(),act=new Set();
const findSt=(b)=>ok(()=>b?.getElementById?.(SID))||ok(()=>b?.querySelector?.(`#${SID}`))||null;
const boxOf=(el,ctx)=>{const rn=fn(el?.getRootNode)?ok(()=>el.getRootNode()):null;if(rn&&rn!==el&&(rn.host||rn.nodeType===11))return{box:rn,det:false,host:rn.host||null};if(rn&&rn.nodeType===9)return{box:rn.head||rn.documentElement||el,det:false,host:null};if(ctx?.shadow&&fn(ctx.shadow.appendChild))return{box:ctx.shadow,det:false,host:ctx.shadow.host||null};return{box:el,det:true,host:null};};
const bindSt=(b,d)=>{if(!b||!d)return null;let s=findSt(b);if(!s){s=mk(d,'style','',SLOT_CSS,{id:SID,[OWN]:'1'});app(b,s);}else{if(s.textContent!==SLOT_CSS)s.textContent=SLOT_CSS;if(s.parentNode!==b)app(b,s);}sRefs.set(b,(sRefs.get(b)||0)+1);return s;};
const dropSt=(b,s)=>{if(!b)return;const nx=Math.max(0,(sRefs.get(b)||1)-1);if(nx>0){sRefs.set(b,nx);return;}sRefs.delete(b);ok(()=>(s||findSt(b))?.remove?.());};
const isZh=(d,h,c)=>{const v=[ga(h,'data-lang'),c?.lang,c?.config?.language,ga(d?.documentElement,CS+'lang'),d?.documentElement?.lang].find((x)=>typeof x==='string'&&x.trim()&&x.trim().toLowerCase()!=='auto');return v?v.toLowerCase().startsWith('zh'):/[\u4e00-\u9fff]/.test(String(ok(()=>d?.querySelector?.('[data-testid="new-conversation-button"]')?.textContent)||''));};
const getPr=(d,c)=>{const v=ok(()=>(fn(c?.getPreset)?c.getPreset():c?.config?.borealisHomePreset));if(PSET.has(v))return v;const a=ga(d?.documentElement,AB+'preset');return PSET.has(a)?a:'terracotta';};
const getDk=(d,h,c)=>{if(fn(c?.isDark)){const v=ok(()=>c.isDark());if(typeof v==='boolean')return v;}for(const v of[ga(h,'data-theme'),ga(d?.documentElement,AB+'polarity'),ga(d?.documentElement,CS+'theme')])if(v==='light'||v==='dark')return v==='dark';return c?.config?.themeOverride!=='light';};
const normM=(v)=>(v==='off'||v==='reduced'?'off':v==='subtle'?'subtle':v==='standard'?'standard':v==='ultra'||v==='full'?'ultra':'');
const remM=(m)=>{if(m==='ultra'||m==='standard'||m==='subtle'){root.__agBrLastMotion=m;ok(()=>root.localStorage?.setItem?.(MKEY,m));}};
const getMot=(d,h,c)=>{const r=d?.documentElement;if(ga(r,CS+'perf-mode')==='performance'||c?.config?.performanceMode==='performance')return'off';return normM(ga(r,AB+'motion'))||normM(ga(r,CS+'motion'))||normM(ga(h,'data-motion'))||normM(c?.config?.motionLevel)||'ultra';};
const getAud=(d)=>(fn(root.__agBrAudio?.isEnabled)?Boolean(ok(()=>root.__agBrAudio.isEnabled())):((a)=>(a==='on'||a==='off'?a==='on':ok(()=>root.localStorage?.getItem?.(AKEY))==='on'))(ga(d?.documentElement,'data-ag-br-audio')));
const emitEv=(name,detail)=>fn(root.dispatchEvent)&&ok(()=>{const E=root.CustomEvent||root.Event;if(fn(E))root.dispatchEvent(new E(name,{detail}));});
const emitAud=(on)=>emitEv('ag-br:audio-change',{enabled:Boolean(on)});
const emitMot=(m,prev)=>emitEv('ag-br:motion-change',{motionLevel:m,prevLevel:prev});
const saveCfg=(c,e)=>(fn(c?.patchConfig)?(ok(()=>c.patchConfig(e)),true):fn(root.__agPrismSetting)?(ok(()=>root.__agPrismSetting(JSON.stringify({action:'patch-batch',entries:e}))),true):false);
const reveal=(o,f)=>{if(fn(root.__agBrAnchorReveal))ok(()=>root.__agBrAnchorReveal(o,f));else f();};
const ZH='Borealis 实时画室与试听台|Borealis 实时画室|深色|浅色|切换到浅色极性|切换到深色极性|轻触极光球试听|画室色调|氛围动效|全开|精简|静默|全开完整流体与微生命动效|精简聚焦核心反馈，暂停点阵与底流体|0ms 全站静默省电|标准|陶瓷轻音|已试听·仍关|已试听|已开启|已静音|点击关闭陶瓷轻音|点击开启陶瓷轻音|试听|试听一声瓷器轻响'.split('|');
const EN='Borealis live studio and audio console|Borealis Studio|Dark|Light|Switch to light polarity|Switch to dark polarity|Tap mini aurora orb|Studio|Atmosphere|Full|Subtle|Silent|Full ambient life and fluid motion|Subtle focus mode, pauses ambient dot-grid & fluid|0ms silent power saver|Standard|Ceramic|Sampled·Off|Chime!|On|Off|Mute ceramic sound|Enable ceramic sound|Try|Audition ceramic chime'.split('|');

function mount(slotEl,ctx={}){
  if(!slotEl||typeof slotEl!=='object')return false;
  const doc=slotEl.ownerDocument||ctx?.doc||root.document;
  if(!doc||!fn(doc.createElement))return false;
  if(mnt.has(slotEl))unmount(slotEl);

  let dead=false,aCtx=null,aHp=null,pIdx=0,audN=0,hT=0,rT=0,bT=0,hMode='';
  const tm=new Set(),ls=[],obs=[],H=doc.documentElement,t0=boxOf(slotEl,ctx);
  let sBox=t0.box,sEl=bindSt(sBox,doc),sHost=t0.host,curPr=getPr(doc,ctx),curDk=getDk(doc,sHost,ctx),curMot=getMot(doc,sHost,ctx),curAud=getAud(doc);
  if(curMot!=='off')remM(curMot);

  const sch=(f,ms)=>{if(!fn(root.setTimeout))return 0;const id=root.setTimeout(()=>{tm.delete(id);if(!dead)f();},ms);ok(()=>id?.unref?.());tm.add(id);return id;};
  const clr=(id)=>{if(!id)return 0;tm.delete(id);ok(()=>root.clearTimeout?.(id));return 0;};
  const on=(t,e,f)=>{if(fn(t?.addEventListener)){t.addEventListener(e,f);ls.push([t,e,f]);}};
  const sfx=(k,o)=>Boolean(ok(()=>root.__agBrAudio?.play?.(k,o)));
  const setK=(n,...ks)=>{if(!n)return;while(n.firstChild)n.removeChild(n.firstChild);app(n,...ks);};
  const chime=(pitch)=>{
    const AC=root.AudioContext||root.webkitAudioContext;if(!fn(AC))return false;
    try{
      if(!aCtx){aCtx=new AC();aHp=aCtx.createBiquadFilter();aHp.type='highpass';aHp.frequency.value=240;aHp.Q.value=0.72;aHp.connect(aCtx.destination);}
      if(aCtx.state==='suspended'&&fn(aCtx.resume))ok(()=>aCtx.resume().catch(()=>{}));
      const m=Math.max(0.75,Math.min(1.45,Number(pitch)||1));
      for(const[f0,f1,du,gn,wv]of[[2217,1906,0.016,0.24,'sine'],[2770,2217,0.010,0.11,'triangle']]){
        const s0=aCtx.currentTime,osc=aCtx.createOscillator(),g=aCtx.createGain(),j=1+(Math.random()*2-1)*0.03;
        osc.type=wv;osc.frequency.setValueAtTime(Math.min(3600,Math.max(1400,f0*m*j)),s0);osc.frequency.exponentialRampToValueAtTime(Math.min(3600,Math.max(1300,f1*m*j)),s0+du);
        g.gain.setValueAtTime(0.0001,s0);g.gain.linearRampToValueAtTime(gn,s0+0.0015);g.gain.exponentialRampToValueAtTime(0.0001,s0+du);
        osc.connect(g);g.connect(aHp);osc.start(s0);osc.stop(s0+du+0.002);
      }
      return true;
    }catch{return false;}
  };

  const el=(t,c,x,a)=>mk(doc,t,c,x,a),hid={'aria-hidden':'true'},dv=(c,...k)=>app(el('div',c),...k),sp=(c,...k)=>app(el('span',c),...k);
  const bt=(c,tid,ex,...k)=>app(el('button',c,null,{type:'button',[TD]:BP+tid,...ex}),...k);
  const rootEl=el('section','ag-br-dts',null,{[OWN]:'1',[TD]:BP+'themes-slot'});
  const ttl=sp('d-tl'),polIc=el('span','',null,hid),polTx=sp(''),polBtn=bt('d-pl fl fn rp t2 d-an','polarity-toggle',null,polIc,polTx),orbBtn=bt('d-ob fn rp d-an','mini-orb');
  const mSb=app(el('div','d-sb fc fn t1 d-an',null,hid),dv('d-ds fl',sp('d-d1 rp'),sp('d-d2')),dv('d-rw fl is-act t1 d-an',sp('d-rd fn rp'),sp('d-rb rp')),dv('d-rw fl',sp('d-rb rp')),dv('d-rw fl',sp('d-rb rp is-s')),dv('d-ma fl',sp('d-av fn rp'),sp('d-rb rp is-s')));
  const mMain=dv('d-mm fc m0',
    app(el('div','d-mt fl',null,hid),sp('d-tt0 rp'),sp('d-sm fl rp t1 d-an',sp('d-sd fn rp'),sp('d-sb0 rp'))),
    app(el('div','d-ms fc',null,hid),dv('d-mu fc t1 d-an',sp('d-ln rp'),sp('d-ln rp is-m')),dv('d-ai',svg(doc,10,0,[['path',{d:'M8 1.2C8.7 5.2 10.8 7.3 14.8 8C10.8 8.7 8.7 10.8 8 14.8C7.3 10.8 5.2 8.7 1.2 8C5.2 7.3 7.3 5.2 8 1.2Z',...F}]],{class:'d-sp0 fn t1 d-an',viewBox:'0 0 16 16'}),dv('d-ab fc m0',sp('d-ln rp'),sp('d-ln rp is-m'),sp('d-ch fl rp t1 d-an',sp('d-sd fn rp'),sp('d-sb0 rp'))))),
    dv('d-cp fl rp t1 d-an',app(el('span','d-cl fl m0',null,hid),sp('d-md fn rp'),sp('d-in rp')),orbBtn)
  );
  const miniEl=app(el('div','d-mn d-an',null,{[TD]:BP+'mini-sandbox'}),mSb,mMain);
  const stageEl=dv('d-st t1 d-an',dv('d-hd fl',sp('d-br fl m0',el('span','d-ld fn rp d-an',null,hid),ttl),polBtn),miniEl);

  const sLbl=sp('d-sl'),sVal=sp('d-sv'),swGrid=el('div','d-sws',null,{role:'radiogroup'}),swBtns=new Map();
  for(const[pid,zn,en]of PRS){
    const lb=sp('d-lb'),b=bt('d-sw fc m0 t2 d-an',`preset-${pid}`,{'data-preset':pid},el('span','d-dt fn rp d-an',null,hid),lb);
    b.addEventListener('click',(ev)=>onPr(pid,b,ev));swBtns.set(pid,{bt:b,lb,zn,en});app(swGrid,b);
  }
  const studioEl=dv('d-su t1 d-an',dv('d-sh fl',sLbl,sVal),swGrid);

  const motLbl=sp('d-sl'),motVal=sp('d-sv'),motSeg=el('div','d-ms3',null,{role:'radiogroup',[TD]:BP+'motion-seg'}),motBtns=new Map();
  const onMot=(tier)=>{
    if(dead||!tier)return;const prev=curMot;
    if(tier==='off'){remM(prev);sfx('toggle_off');}else remM(tier);
    curMot=tier;sa(H,AB+'motion',tier);sa(H,CS+'motion',tier);
    saveCfg(ctx,{motionLevel:tier});emitMot(tier,prev);
    if(tier!=='off')sfx(tier==='ultra'?'toggle_on':'tap');
    render();
  };
  for(const[tier]of MTIERS){
    const b=bt('d-mb fl m0 t2 d-an',`motion-${tier}`,{'data-motion-tier':tier});
    b.addEventListener('click',()=>onMot(tier));motBtns.set(tier,b);app(motSeg,b);
  }
  const audIc=el('span','d-ic fl fn',null,hid),audT=sp('d-tt'),audS=sp('d-sb1'),audBtn=bt('d-ac fl m0 t2 d-an','audio-toggle',null,audIc,sp('d-tx fc m0',audT,audS));
  const tstL=sp('d-al'),tstBtn=bt('d-at fc fn t2 d-an','audio-audition',{'data-audition-count':'0'},svg(doc,11,1.8,[['path',{d:'M6.4 4.8L15.4 10L6.4 15.2Z',...F}]]),tstL);
  app(rootEl,stageEl,studioEl,dv('d-ct t1 d-an',dv('d-mr fc',dv('d-sh fl',motLbl,motVal),motSeg),dv('d-ag m0',audBtn,tstBtn)));

  const beat=()=>{if(curMot==='off')return;bT=clr(bT);sa(miniEl,'data-beat','1');bT=sch(()=>ra(miniEl,'data-beat'),190);};
  const pop=(b)=>{rT=clr(rT);sa(b,'data-ring','1');sa(orbBtn,'data-ring','1');rT=sch(()=>{ra(b,'data-ring');ra(orbBtn,'data-ring');},340);};

  const render=()=>{
    if(dead)return;const zh=isZh(doc,sHost,ctx),T=zh?ZH:EN,ar=PRS.find((p)=>p[0]===curPr)||PRS[0];
    const actTier=curMot==='off'?'off':curMot==='subtle'?'subtle':'ultra';
    sa(rootEl,'data-preset',curPr);sa(rootEl,'data-polarity',curDk?'dark':'light');sa(rootEl,'data-motion',curMot);sa(rootEl,'data-audio',curAud?'on':'off');
    sa(rootEl,'aria-label',T[0]);ttl.textContent=T[1];setK(polIc,polSvg(doc,curDk));polTx.textContent=curDk?T[2]:T[3];
    tip(polBtn,curDk?T[4]:T[5]);tip(orbBtn,T[6]);sLbl.textContent=T[7];sa(swGrid,'aria-label',T[7]);sVal.textContent=zh?ar[1]:ar[2];
    for(const[pid,r]of swBtns){const lb=zh?r.zn:r.en;r.lb.textContent=lb;prs(r.bt,pid===curPr);tip(r.bt,lb);}
    motLbl.textContent=T[8];sa(motSeg,'aria-label',T[8]);motVal.textContent=curMot==='standard'?T[15]:curMot==='subtle'?T[10]:curMot==='off'?T[11]:T[9];
    for(const[tier,li,ti]of MTIERS){const b=motBtns.get(tier);if(!b)continue;b.textContent=T[li];prs(b,tier===actTier);tip(b,T[ti]);}
    prs(audBtn,curAud);setK(audIc,spkSvg(doc,curAud));audT.textContent=T[16];audS.textContent=hMode==='m'?T[17]:hMode==='l'?T[18]:(curAud?T[19]:T[20]);tip(audBtn,curAud?T[21]:T[22]);
    tstL.textContent=T[23];tip(tstBtn,T[24]);sa(tstBtn,'data-audition-count',audN);
  };

  const br=()=>root.__agPrismBorealis,onPr=(pid,b,ev)=>{
    if(dead||!PSET.has(pid))return;sfx('tap');
    reveal(ev||b,()=>{
      curPr=pid;sa(H,AB+'preset',pid);
      if(fn(ctx?.setPreset))ok(()=>ctx.setPreset(pid));
      else if(fn(br()?.setHomePreset))ok(()=>br().setHomePreset(pid,{syncPolarity:false}));
      else saveCfg(ctx,{borealisHomePreset:pid});
      if(fn(br()?.rescan))ok(()=>br().rescan());
      render();beat();
    });
  };
  on(polBtn,'click',(ev)=>{
    if(dead)return;const np=curDk?'light':'dark';sfx(np==='dark'?'toggle_on':'toggle_off');
    reveal(ev||polBtn,()=>{
      curDk=np==='dark';sa(H,AB+'polarity',np);
      const r=ok(()=>polBtn.getBoundingClientRect?.()),cx=r?Math.round(r.left+r.width/2):undefined,cy=r?Math.round(r.top+r.height/2):undefined;
      if(fn(root.__agPrismToggleTheme))ok(()=>root.__agPrismToggleTheme(np,cx,cy));
      saveCfg(ctx,{themeOverride:np});render();beat();
    });
  });
  on(audBtn,'click',()=>{if(dead)return;const nx=!curAud;curAud=nx;hMode='';hT=clr(hT);if(fn(root.__agBrAudio?.setEnabled))ok(()=>root.__agBrAudio.setEnabled(nx));else{sa(H,'data-ag-br-audio',nx?'on':'off');ok(()=>root.localStorage?.setItem?.(AKEY,nx?'on':'off'));}emitAud(nx);if(nx)sfx('toggle_on');render();});
  const onAud=(b)=>{if(dead)return;const p=PITCH[pIdx++%PITCH.length];audN+=1;curAud=getAud(doc);if(!(curAud?sfx('toy',{pitch:p}):false))chime(p);hMode=curAud?'l':'m';hT=clr(hT);hT=sch(()=>{hMode='';render();},1500);pop(b||tstBtn);render();};
  on(tstBtn,'click',()=>onAud(tstBtn));on(orbBtn,'click',()=>onAud(orbBtn));

  const shAt=['data-theme','data-lang','data-motion'];
  const sync=()=>{if(dead)return;const ap=ga(H,AB+'preset'),hp=ga(sHost,'data-theme')||ga(H,AB+'polarity')||ga(H,CS+'theme');if(PSET.has(ap))curPr=ap;if(hp==='light'||hp==='dark')curDk=hp==='dark';curMot=getMot(doc,sHost,ctx);if(curMot!=='off')remM(curMot);curAud=getAud(doc);render();};
  const watch=(n,at)=>{if(n&&fn(root.MutationObserver)){const o=new root.MutationObserver(sync);ok(()=>o.observe(n,{attributes:true,attributeFilter:at}));obs.push(o);}};
  watch(H,[AB+'preset',AB+'polarity',CS+'theme',AB+'motion',CS+'motion',CS+'perf-mode','data-ag-br-audio',CS+'lang']);
  if(sHost&&sHost!==H)watch(sHost,shAt);
  on(root,'ag-br:audio-change',()=>{if(!dead){curAud=getAud(doc);render();}});
  on(root,'ag-br:motion-change',(ev)=>{if(dead)return;const nm=normM(ev?.detail?.motionLevel)||getMot(doc,sHost,ctx);curMot=nm;if(nm!=='off')remM(nm);render();});
  on(root,'ag-prism-theme-switch',sync);

  if(slotEl.childNodes)for(const ch of Array.from(slotEl.childNodes))if(ch!==sEl)ok(()=>(fn(ch?.remove)?ch.remove():slotEl.removeChild?.(ch)));
  app(slotEl,rootEl);render();

  if(t0.det){
    const mig=()=>{if(dead)return;const nt=boxOf(slotEl,ctx);if(!nt.det&&nt.box&&nt.box!==sBox){const ob=sBox,os=sEl;dropSt(ob,os);sBox=nt.box;sHost=nt.host||sHost;sEl=bindSt(sBox,doc);if(sHost&&sHost!==H)watch(sHost,shAt);sync();}};
    if(fn(root.queueMicrotask))root.queueMicrotask(mig);else sch(mig,0);
  }

  mnt.set(slotEl,{
    unmount(){
      if(dead)return;dead=true;
      for(const id of tm)ok(()=>root.clearTimeout?.(id));tm.clear();
      for(const[t,e,f]of ls)ok(()=>t.removeEventListener?.(e,f));ls.length=0;
      for(const o of obs)ok(()=>o.disconnect?.());obs.length=0;
      if(aCtx){ok(()=>aCtx.close?.().catch?.(()=>{}));aCtx=aHp=null;}
      ok(()=>rootEl.remove?.());dropSt(sBox,sEl);
      const st=findSt(slotEl);if(st&&st!==sEl)ok(()=>st.remove?.());
      sBox=sEl=null;mnt.delete(slotEl);act.delete(slotEl);
    },
    getState:()=>({preset:curPr,dark:curDk,motionLevel:curMot,silentPower:curMot==='off',audioEnabled:curAud,auditionCount:audN,styleInjected:Boolean(sEl&&sEl.isConnected!==false)}),
  });
  act.add(slotEl);return true;
}

function unmount(slotEl){
  if(!slotEl){for(const s of Array.from(act))unmount(s);return true;}
  const r=mnt.get(slotEl);if(r){r.unmount();return true;}
  const st=findSt(slotEl);if(st)ok(()=>st.remove?.());
  return false;
}

const slotApi={mount,unmount,getDebugState:()=>({mountedCount:act.size,slots:Array.from(act).map((s)=>mnt.get(s)?.getState?.()||null).filter(Boolean)})};
const reg=(root.__agPrismThemeDockSlots=root.__agPrismThemeDockSlots||{});
reg.borealis=slotApi;
if(typeof globalThis!=='undefined'&&globalThis&&globalThis!==root){
  globalThis.__agPrismThemeDockSlots=globalThis.__agPrismThemeDockSlots||reg;
  globalThis.__agPrismThemeDockSlots.borealis=slotApi;
}
mods.dockThemesSlot=slotApi;
emitEv('ag-prism-theme-slot-ready',{themeId:'borealis'});
})(typeof window!=='undefined'?window:globalThis);
