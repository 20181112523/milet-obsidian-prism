(function (root) {
'use strict';
if (!root) return;
const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
const P_POL = Object.freeze({ terracotta: 'light', porcelain: 'light', lilac_mint: 'light', deep_night: 'dark' });
const MOTIONS = new Set(['off', 'subtle', 'standard', 'ultra']);
const TF_FONT = "'Google Sans Code', 'JetBrains Mono', 'Cascadia Code', Consolas, 'Microsoft YaHei UI', monospace";
const TF_LH = 1.32, TF_PUB = ['__agTerminal', 'terminal', '__xterm', '_xterm', 'xterm'];
const BR=(s)=>'data-ag-borealis-'+s,CS=(s)=>'data-ag-cs-'+s,AT_POL=BR('polarity'),AT_PRE=BR('preset'),AT_MOT=BR('motion'),AT_HM=BR('home-active'),AT_TH=CS('theme'),AT_OV=CS('theme-override'),AT_BL=CS('win-blur'),AT_CM=CS('motion'),AT_PM=CS('perf-mode'),CSS_ID='ag-prism-theme-pack-css',OWN='data-ag-prism-theme-pack-owned';
const PR_KEY='ag_br_preset_v1',HOME_CSS_ID='ag-prism-borealis-home-style',WS_CSS_ID='ag-prism-borealis-ws-style',SET_CSS_ID='ag-prism-borealis-set-style',AUX_CSS_ID='ag-prism-borealis-aux-style',POP_CSS_ID='ag-prism-borealis-pop-style';
const HS_M='/*@BR_HOME_S*/',HE_M='/*@BR_HOME_E*/',WS_M='/*@BR_WS_S*/',WE_M='/*@BR_WS_E*/',SS_M='/*@BR_SET_S*/',SE_M='/*@BR_SET_E*/',AS_M='/*@BR_AUX_S*/',AE_M='/*@BR_AUX_E*/',PS_M='/*@BR_POP_S*/',PE_M='/*@BR_POP_E*/';
const SET_LIVE_SEL='[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"]:not(#ag-br-qs-popover,.animate-overview-panel,[data-state="closed"],[aria-hidden="true"]),[role="alertdialog"]:not([data-state="closed"],[aria-hidden="true"]),#ag-br-account-hero,[data-ag-cs-settings-dlg="1"]';
const SET_TRIG_SEL='[data-testid="settings-button"],[data-testid="open-settings-button"],[data-testid="borealis-qs-account-card"],[data-testid="borealis-open-full-settings"]';
const HM_HOST_SEL='[data-testid="sidebar-split"]>div:first-child,[data-main-content-header="true"],[data-testid="title-menu-bar"],.ag-br-status-tooltip';
const VT_FRZ_SEL='[data-testid="sidebar-split"]>div:first-child,[data-testid="conversation-list-sidebar"],[data-testid="pane-titlebar-toolbar"]';
const Z_HOME=1,Z_SB=2,Z_CV=4,Z_CP=8,Z_OV=16,Z_ST=32,Z_PL=64,Z_ALL=127;
let status='idle',destroyed=false,config=null,preset='terracotta',polarity='dark';
let mT='ultra',motionOff=false,suspended=false,supUntil=0,animUntil=0,setKU=0,setTimer=0,polLock=null,pPr=null,pTm=0;
let rTimer=0,pMask=0,pFull=false,fPend=false,fRaf=0,fFace=null,fLoad=false,fDone=false,hadB=false,missBind=0,wdTimer=0,tfTimer=0,tfHook=false;
let lastCss='',hasHomeCss=false,hasWsCss=false,hasSetCss=false,hasAuxCss=false,hasPopCss=false;
const obs=new Set(),lsns=[],fScopes=new Set(),pScopes=new Set(),rt={fullScans:0,zonedScans:0,fastFlushes:0};
const tfOrig=new WeakMap(),tfApplied=new WeakMap(),tfSet=new Set(),tfNudging=new WeakSet(),tfNudges=new Set();
let actionOrb=null,modelPicker=null,quickSettings=null,sessionMasthead=null,workspaceFx=null,homeStage=null;
let prismCompat=null,busRouter=null,iconKit=null,iconsStatus=null,accountHero=null,composerAttachments=null,conversationFx=null,ceramicAudio=null,ambientStage=null,celebrateFx=null,dbgRun=null,lastRun=false;
let vtInFlight=false,vtST=0,vtSynT=0,pVtS=null;
const isF=(v)=>typeof v==='function',isO=(v)=>Boolean(v&&typeof v==='object'),ga=(e,k)=>e?.getAttribute?.(k),sa=(e,k,v)=>ga(e,k)!==String(v)&&e?.setAttribute?.(k,String(v)),de=(d)=>d?.documentElement;
const clOf=(e,s)=>e?.closest?.(s),mtOf=(e,s)=>e?.matches?.(s),qsOf=(e,s)=>e?.querySelector?.(s),now=()=>Date.now(),ct=(t)=>t&&root.clearTimeout?.(t),sT=(f,m)=>root.setTimeout?.(f,m),caf=(id)=>id&&isF(root.cancelAnimationFrame)&&root.cancelAnimationFrame(id);
const emitEv=(doc,n,d)=>{if(!isF(root.CustomEvent))return;const o=d!==undefined?{detail:d}:undefined;for(const t of[root,doc])try{t?.dispatchEvent?.(new root.CustomEvent(n,o));}catch{}};
function getPol(doc,cfg){
if(polLock&&now()<polLock.until&&(polLock.pol==='light'||polLock.pol==='dark'))return polLock.pol;
const h=de(doc),b=doc?.body;
const o=ga(h,AT_OV);if(o==='light'||o==='dark')return o;
const c=ga(h,AT_TH);if(c==='light'||c==='dark')return c;
const cl=`${String(h?.className||'')} ${String(b?.className||'')}`;
if(/(?:^|\s)(?:theme-light|light-theme|light|vs)(?:\s|$)/.test(cl))return'light';
if(/(?:^|\s)(?:theme-dark|dark-theme|dark|vs-dark)(?:\s|$)/.test(cl))return'dark';
const ah=ga(h,'data-agy-theme'),ab=ga(b,'data-agy-theme');
if(ah==='light'||ah==='dark')return ah;
if(ab==='light'||ab==='dark')return ab;
try{if(isF(root.getComputedStyle)&&h){const cs=String(root.getComputedStyle(h)?.colorScheme||'').toLowerCase();if(cs.includes('light')&&!cs.includes('dark'))return'light';if(cs.includes('dark')&&!cs.includes('light'))return'dark';}}catch{}
return cfg?.themeOverride==='light'||cfg?.themeOverride==='dark'?cfg.themeOverride:'dark';
}
const iMAO=(doc)=>{const h=de(doc);if(!h)return false;const bm=ga(h,AT_MOT),cm=ga(h,AT_CM),pm=ga(h,AT_PM);return bm==='off'||bm==='reduced'||cm==='off'||pm==='performance';};
const nmT=(v)=>(v==='full'?'ultra':v==='reduced'?'subtle':v);
const normMotion=(raw,perf,doc)=>{
if(perf===true||perf==='performance')return'off';
const s=nmT(String(raw||'').trim().toLowerCase());
if(MOTIONS.has(s))return s;
const h=de(doc);
if(ga(h,AT_PM)==='performance')return'off';
const cm=String(ga(h,AT_CM)||'').trim().toLowerCase();
if(MOTIONS.has(cm))return cm;
const bm=nmT(String(ga(h,AT_MOT)||'').trim().toLowerCase());
return MOTIONS.has(bm)?bm:'ultra';
};
const eME=(doc,tier)=>emitEv(doc,'ag-br:motion-change',{motionLevel:tier,effectiveMotion:tier,off:tier==='off'});
const isRed=()=>suspended||motionOff;
const isHardRed=(doc)=>motionOff||iMAO(doc);
const isSusp=(doc)=>motionOff||iMAO(doc)||Boolean(doc?.hidden)||ga(de(doc),AT_BL)==='1';
const pSl=(src,sm,em)=>{
let out='',rest=src,pos=0,hit=false;
for(;;){
const i0=rest.indexOf(sm,pos);if(i0<0)break;
const i1=rest.indexOf(em,i0+sm.length);if(i1<0)break;
hit=true;const seg=rest.slice(i0+sm.length,i1);if(seg)out+=(out?'\n':'')+seg;
rest=rest.slice(0,i0)+rest.slice(i1+em.length);pos=i0;
}
return{hit,slice:out,rest};
};
const mSC=(doc,id,text)=>{
let el=doc.getElementById?.(id);
if(!el&&isF(doc.createElement)){el=doc.createElement('style');el.id=id;sa(el,OWN,'1');(doc.head||de(doc))?.appendChild?.(el);}
if(!el)return false;
if(el.textContent!==text)el.textContent=text;
return true;
};
const sRC=(doc,homeHint,setHint)=>{
if(!doc)return;
const inHome=homeHint!==undefined?Boolean(homeHint):Boolean(ga(de(doc),AT_HM)==='1'||homeStage?.isHomeVisible?.()||qsOf(doc,'.agy-home'));
if(busRouter?.syncSheets)busRouter.syncSheets(doc,inHome,setHint===true?{set:true}:null);
else{const hs=hasHomeCss&&doc.getElementById?.(HOME_CSS_ID),ws=hasWsCss&&doc.getElementById?.(WS_CSS_ID),ss=hasSetCss&&doc.getElementById?.(SET_CSS_ID);if(hs)hs.disabled=!inHome;if(ws)ws.disabled=inHome;if(ss)ss.disabled=!(setHint===true||now()<setKU||qsOf(doc,SET_LIVE_SEL));}
try{for(const el of(doc.querySelectorAll?.(HM_HOST_SEL)||[])){if(inHome)sa(el,'data-ag-br-home','1');else el.removeAttribute?.('data-ag-br-home');}}catch{}
};
const aCs=(doc,st,css)=>{
if(typeof css!=='string')return;lastCss=css;
if(busRouter?.applySheets){const r=busRouter.applySheets(doc,st,css);if(r){hasHomeCss=r.home;hasWsCss=r.ws;hasSetCss=r.set;hasAuxCss=r.aux;hasPopCss=r.pop;return;}}
const hP=pSl(css,HS_M,HE_M),wP=pSl(hP.rest,WS_M,WE_M),sP=pSl(wP.rest,SS_M,SE_M),aP=pSl(sP.rest,AS_M,AE_M),pP=pSl(aP.rest,PS_M,PE_M);let core=pP.rest;
const m=(p,id)=>{const ok=p.hit&&mSC(doc,id,p.slice);if(!ok){if(p.hit)core+=(core?'\n':'')+p.slice;doc.getElementById?.(id)?.remove?.();}return ok;};
hasHomeCss=m(hP,HOME_CSS_ID);hasWsCss=m(wP,WS_CSS_ID);hasSetCss=m(sP,SET_CSS_ID);hasAuxCss=m(aP,AUX_CSS_ID);hasPopCss=m(pP,POP_CSS_ID);
if(st.textContent!==core)st.textContent=core;
};
const LIVE_RUN_SEL='[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"],[data-ag-cs-spark-streaming="1"],[data-testid="input-cancel-button"],[data-streaming="true"],[data-ag-br-status="running"]';
const isLiveRun=(doc)=>Boolean(actionOrb?.hasActive?.()||qsOf(doc,LIVE_RUN_SEL)||root.__agPrismBorealisModules?.userProfile?.getSwarmLiveStats?.(doc)?.hasRunning);
const effRun=(doc)=>(dbgRun!==null?dbgRun:isLiveRun(doc));
const sLR=(doc,force)=>{if(destroyed||!doc)return false;const r=effRun(doc);if(force||r!==lastRun){lastRun=r;try{ambientStage?.setRunning?.(r);}catch{}}return r;};
const sLv=(doc)=>{if(destroyed||!doc)return;const r=effRun(doc);lastRun=r;const c={...(config||{}),preset,polarity,motionLevel:mT,reduced:isHardRed(doc),running:r};try{ambientStage?.sync?.(c);}catch{}try{ambientStage?.setRunning?.(r);}catch{}try{celebrateFx?.sync?.(c);}catch{}};
function setPause(doc){
const nx=isSusp(doc);
if(nx===suspended)return;
suspended=nx;
if(nx)actionOrb?.pause?.();else actionOrb?.resume?.();
homeStage?.setReducedMotion?.(nx);ceramicAudio?.sync?.();
for(const c of[homeStage,prismCompat,iconKit,iconsStatus,accountHero,conversationFx])c?.setSuspended?.(nx);
sLv(doc);
}
const setVfCss=(doc,on)=>{try{let e=doc?.getElementById?.('ag-br-vt-freeze-style');if(!e&&on&&isF(doc?.createElement)){e=doc.createElement('style');e.id='ag-br-vt-freeze-style';e.textContent='button,a,svg,span{transition:none!important}';(doc.head||de(doc))?.appendChild?.(e);}if(e)e.disabled=!on;}catch{}};
const setVtFrz=(doc,on)=>{try{const h=de(doc);if(h){if(on)sa(h,'data-ag-br-vt-freeze','1');else h.removeAttribute?.('data-ag-br-vt-freeze');}for(const el of(doc?.querySelectorAll?.(VT_FRZ_SEL)||[])){if(on)sa(el,'data-ag-br-vt-freeze','1');else el.removeAttribute?.('data-ag-br-vt-freeze');}setVfCss(doc,on);}catch{}};
function aRv(origin,applyFn){
const doc=root.document,h=de(doc);let applied=false;
const runApply=()=>{
if(applied)return;applied=true;const sv=doc&&isF(doc.startViewTransition)?doc.startViewTransition:null;
if(sv)try{doc.startViewTransition=(cb)=>{let p;try{p=Promise.resolve(isF(cb)?cb():undefined);}catch(e){p=Promise.reject(e).catch(()=>{});}return{updateCallbackDone:p,finished:p,skipTransition(){}};};}catch{}
try{return isF(applyFn)?applyFn():undefined;}catch{}finally{if(sv)try{doc.startViewTransition=sv;}catch{}}
};
if(destroyed||!h||vtInFlight||isSusp(doc)||!isF(doc.startViewTransition))return runApply();
const vw=Math.max(1,Number(root.innerWidth)||1280),vh=Math.max(1,Number(root.innerHeight)||800);let x=vw*0.5,y=vh*0.5;
try{
if(origin&&typeof origin.clientX==='number'&&typeof origin.clientY==='number'&&(origin.clientX||origin.clientY)){x=origin.clientX;y=origin.clientY;}
else{const el=origin?.currentTarget||origin?.target||(isF(origin?.getBoundingClientRect)?origin:null);
if(isF(el?.getBoundingClientRect)){const r=el.getBoundingClientRect();if(r&&(r.width>0||r.height>0)){x=r.left+r.width*0.5;y=r.top+r.height*0.5;}}
else if(origin&&typeof origin.x==='number'&&typeof origin.y==='number'){x=origin.x;y=origin.y;}}
}catch{}
const maxR=Math.ceil(Math.hypot(Math.max(x,vw-x),Math.max(y,vh-y)));
vtInFlight=true;setVtFrz(doc,true);emitEv(doc,'ag-br:vt-pause');
const cleanup=()=>{ct(vtST);vtST=0;setVtFrz(doc,false);if(!applied)runApply();if(vtInFlight){vtInFlight=false;emitEv(doc,'ag-br:vt-resume');if(pVtS){const fn=pVtS;pVtS=null;ct(vtSynT);if(isF(root.setTimeout))vtSynT=sT(()=>{vtSynT=0;if(!destroyed)fn();},0);else fn();}}};
if(isF(root.setTimeout))vtST=sT(cleanup,2200);
try{
const vt=doc.startViewTransition(()=>new Promise((resolve)=>{
try{h.style?.setProperty?.('--vt-x',`${Math.round(x)}px`);h.style?.setProperty?.('--vt-y',`${Math.round(y)}px`);h.style?.setProperty?.('--vt-r',`${maxR}px`);}catch{}
let done=false,mObs=null,hardT=0;
const finish=()=>{if(done)return;done=true;ct(hardT);try{mObs?.disconnect?.();}catch{}mObs=null;resolve();};
if(isF(root.setTimeout))hardT=sT(finish,150);
const snap=()=>`${ga(h,AT_POL)}|${ga(h,AT_PRE)}|${ga(h,AT_TH)}|${h.className||''}`,before=snap();
if(isF(root.MutationObserver))try{mObs=new root.MutationObserver(()=>{if(snap()!==before)finish();});mObs.observe(h,{attributes:true,attributeFilter:[AT_POL,AT_PRE,AT_TH,AT_OV,'class']});if(doc.body)mObs.observe(doc.body,{attributes:true,attributeFilter:['class','data-agy-theme']});}catch{}
Promise.resolve(runApply()).then(()=>{if(snap()!==before)finish();else if(isF(root.setTimeout))sT(finish,32);else finish();}).catch(finish);
}));
Promise.resolve(vt?.finished).finally(cleanup);
}catch{runApply();cleanup();}
}
const OV_OPT={glyphsOnly:true},syncSw=()=>root.__agPrismBorealisModules?.syncTopbarSwarmPill?.();
const syncMh=(o)=>{if(sessionMasthead?.sync?.(polarity,suspended,o)?.swarmChanged)syncSw();};
const sHS=(tp,pr)=>{if(!homeStage)return;if(homeStage.syncStudio)return homeStage.syncStudio(tp,pr);if(tp==='dark'){homeStage.setPreset?.(pr);homeStage.setPolarity?.(tp);}else{homeStage.setPolarity?.(tp);homeStage.setPreset?.(pr);}};
function scan(doc,mask=Z_ALL,sc=null){
if(destroyed||!doc)return;
let liv=false;
if(mask&Z_PL){
const np=getPol(doc,config);
if(np!==polarity){polarity=np;sa(de(doc),AT_POL,np);mask=Z_ALL;sc=null;}
else if(mask!==Z_ALL)mask&=~Z_PL;
if(mask&Z_PL){const ps=suspended;modelPicker?.refreshPolarity?.(polarity);quickSettings?.sync?.(polarity);setPause(doc);liv=suspended!==ps;}
}
if(!mask)return;
if(mask===Z_ALL)rt.fullScans+=1;else rt.zonedScans+=1;
if(mask&(Z_PL|Z_CP|Z_ST))prismCompat?.sync?.(polarity,suspended);
const homeLeave=(mask&Z_CV)&&(ga(de(doc),AT_HM)==='1'||homeStage?.isHomeVisible?.()||now()-root.__agPrismBorealisLastHomeActiveAt<2500);
if((mask&(Z_PL|Z_HOME|Z_SB))||homeLeave){homeStage?.setPolarity?.(polarity);homeStage?.syncVisibility?.();sRC(doc);}
else if(mask&(Z_CV|Z_ST))sRC(doc);
if(mask&(Z_PL|Z_SB|Z_OV|Z_CV|Z_CP|Z_ST)){
if(mask===Z_ALL||!sc)iconKit?.sync?.(polarity,null);
else if(Array.isArray(sc)){const st=new Set(sc);for(const s of st){if(!s||s.isConnected===false)continue;let p=s.parentElement;while(p&&!st.has(p))p=p.parentElement;if(!p)iconKit?.sync?.(polarity,s);}}
else iconKit?.sync?.(polarity,sc.isConnected!==false?sc:null);
}
if(mask&(Z_PL|Z_SB|Z_OV))iconsStatus?.sync?.(polarity,suspended,mask===Z_OV);
if(mask&(Z_PL|Z_ST))accountHero?.sync?.(polarity,suspended);
if((mask&(Z_PL|Z_CP|Z_HOME))||((mask&Z_CV)&&actionOrb?.hasActive?.()))actionOrb?.syncDom?.();
if(mask&(Z_PL|Z_CP))composerAttachments?.sync?.();
if(mask&(Z_PL|Z_CV)){workspaceFx?.sync?.();conversationFx?.sync?.(polarity,suspended);if(!liv)sLv(doc);}
else if(mask&(Z_CP|Z_OV))sLR(doc);
if(mask&(Z_PL|Z_OV|Z_CV))syncMh(!(mask&(Z_PL|Z_CV))?OV_OPT:undefined);
if(mask===Z_ALL)sTF(doc);
}
function fFa(doc){
fPend=false;fRaf=0;
if(destroyed||!doc){fScopes.clear();return;}
rt.fastFlushes+=1;
const scs=new Set(fScopes);fScopes.clear();
let m=0;
for(const sc of scs){
if(!sc||sc.isConnected===false)continue;
let p=sc.parentElement;
while(p&&!scs.has(p))p=p.parentElement;
if(!p)iconKit?.sync?.(polarity,sc);
if(clOf(sc,S_OV)||clOf(sc,'[data-testid="aux-pane-split"]')){m|=Z_OV;if(mtOf(sc,S_CP)||qsOf(sc,CP_IN))m|=Z_CP;}
else if(!clOf(sc,S_MENU)&&clOf(sc,S_SB))m|=Z_SB;
}
if(m&Z_CP){prismCompat?.sync?.(polarity,suspended);actionOrb?.syncDom?.();}
if(m&Z_OV)syncMh(OV_OPT);
if(m&(Z_OV|Z_CP))sLR(doc);
if(m&Z_SB){let allCl=true;for(const sc of scs){if(sc?.isConnected!==false&&!clOf(sc,S_CList)){allCl=false;break;}}iconsStatus?.sync?.(polarity,suspended,false,allCl);}
}
function sFa(doc,sc){
if(destroyed||!sc)return;
if(now()<animUntil){sSc(doc,zoneOf(sc,doc)||Z_SB,sc);return;}
fScopes.add(sc);if(fPend)return;fPend=true;
const fn=()=>fFa(doc);
if(isF(root.requestAnimationFrame))fRaf=root.requestAnimationFrame(fn);else Promise.resolve().then(fn);
}
const S_CList = '[data-testid="conversation-list-sidebar"]';
const S_ST = '[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"],[role="alertdialog"]';
const S_OV = '[data-testid="overview-panel"],[data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-side-panel-body]';
const S_MENU = '[data-base-ui-portal],[role="menu"],[data-radix-menu-content],[data-testid*="context-menu"],.ag-cs-ctx-menu,.ag-prism-part-popup';
const S_SB = `[data-testid="sidebar-split"]>div:first-child,${S_CList},[data-testid="title-menu-bar"],.ag-prism-partitions-root,[data-hover-card-popup],[data-radix-popper-content-wrapper]`;
const CP_IN = '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox';
const S_CP = `[data-testid="agent-input-box"],.surface-composer,[data-testid="model-selector-trigger"],${CP_IN}`;
const S_CV = '[data-testid="conversation-view"],[data-testid="autoscroll-viewport"],[data-testid="subagent-tab-conversation"]';
const IGN_SEL = '[data-ag-prism-theme-pack-owned="1"],[data-testid*="overlay-scrollbar"]';
const SC_SEL = `${S_OV},${S_SB},${S_CV},${S_CP},${S_ST}`;
function zoneOf(el,doc){if(!el||el.nodeType!==1)return 0;if(el===de(doc))return Z_PL|Z_HOME|Z_ST;if(el===doc?.body)return 0;const cl=isF(el.closest)?el.closest.bind(el):null;if(!cl)return Z_ALL;if(cl(S_ST))return Z_ST;if(cl(S_CP))return Z_CP;if(cl('.agy-home'))return Z_HOME|Z_CP;if(cl(S_CV))return Z_CV;if(cl(S_OV))return Z_OV;if(cl(S_SB))return Z_SB;if(cl('[data-testid="aux-pane-split"]'))return Z_OV;return cl('[data-testid="sidebar-split"]')?Z_SB:0;}
function sSc(doc, mask = Z_ALL, sc = null) {
if (destroyed) return;
pMask |= (mask || Z_ALL);
if (mask === Z_ALL || !sc) { pFull = true; pScopes.clear(); }
else if (!pFull) {
const list = Array.isArray(sc) ? sc : [sc];
for (const s of list) { if (pScopes.size >= 4) { pFull = true; pScopes.clear(); break; } pScopes.add(s); }
}
if (rTimer) return;
const run = () => {
rTimer = 0;
const m = pMask || Z_ALL, sr = pFull ? null : (pScopes.size === 1 ? [...pScopes][0] : (pScopes.size ? [...pScopes] : null));
pMask = 0; pFull = false; pScopes.clear();
scan(doc, m, sr);
};
if (!isF(root.setTimeout)) { run(); return; }
const remAnim = animUntil - now();
if(busRouter?.isDragResizing?.()){pMask|=mask||Z_ALL;if(mask===Z_ALL||!sc){pFull=true;pScopes.clear();}return;}
const delay=busRouter?.isStreamBurst?.()&&!(pMask&(Z_PL|Z_HOME|Z_ST))?160:(remAnim>0&&!(pMask&(Z_PL|Z_HOME))?Math.min(260,remAnim+16):80);
rTimer=root.setTimeout(run,delay);
}
const readPr=()=>{try{const sv=root.localStorage?.getItem?.(PR_KEY);if(PRESETS.has(sv))return sv;}catch{}return'';};
const savePr=(p)=>{if(!PRESETS.has(p))return;try{root.localStorage?.setItem?.(PR_KEY,p);}catch{}};
const patchSet=(e)=>{if(!isF(root.__agPrismSetting))return false;try{root.__agPrismSetting(JSON.stringify({action:'patch-batch',entries:e}));return true;}catch{return false;}};
function loadFont(){
if(destroyed||fDone||fLoad)return;
const br=root.__agPrismBorealisAssetBridge,FC=root.FontFace,fs=root.document?.fonts;
if(!isF(br?.loadAssetObjectUrl)||!isF(FC)||!fs?.add)return;
fLoad=true;
Promise.resolve(br.loadAssetObjectUrl('google-sans-flex-latin-full-normal.woff2','borealis')).then((u)=>(!u||destroyed?null:new FC('Google Sans Flex',`url("${u}")`,{weight:'100 1000',style:'normal',display:'swap'}).load().then((ld)=>{if(!destroyed){fs.add(ld);fFace=ld;fDone=true;}}))).catch(()=>{}).finally(()=>{fLoad=false;});
}
function sPD(doc,np,tp,sp){preset=np;polarity=tp;if(isO(config))config={...config,borealisHomePreset:np,...(sp?{themeOverride:tp}:{})};const h=de(doc);sa(h,AT_PRE,np);if(sp)sa(h,AT_POL,tp);sHS(tp,np);quickSettings?.sync?.(tp);modelPicker?.refreshPolarity?.(tp);}
function sPH(doc,tp){if(destroyed)return;for(const c of[prismCompat,iconsStatus,accountHero,conversationFx,sessionMasthead])c?.sync?.(tp,suspended);iconKit?.sync?.(tp);actionOrb?.syncDom?.();sLv(doc);}
function cPV(doc,np,tp,sp,df){if(destroyed)return;sPD(doc,np,tp,sp);if(df){pVtS=()=>sPH(doc,polarity);ct(vtSynT);if(isF(root.setTimeout))vtSynT=sT(()=>{vtSynT=0;if(!destroyed&&pVtS){const fn=pVtS;pVtS=null;fn();}},1200);return;}pVtS=null;ct(vtSynT);vtSynT=0;sPH(doc,tp);}
function aPr(doc,np,m=null){if(destroyed||!PRESETS.has(np))return false;savePr(np);const sp=m?.syncPolarity===true,tp=sp?(P_POL[np]||polarity):polarity;ct(pTm);pTm=0;pPr=null;if(sp){polLock={pol:tp,preset:np,until:now()+1400};supUntil=now()+700;patchSet({borealisHomePreset:np,themeOverride:tp});if(isF(root.__agPrismToggleTheme)){if(isF(doc?.startViewTransition)){pPr={np,tp};if(isF(root.setTimeout))pTm=sT(()=>{pTm=0;if(!destroyed&&pPr){const q=pPr;pPr=null;cPV(doc,q.np,q.tp,true);}},60);try{root.__agPrismToggleTheme(tp,m?.originX,m?.originY);}catch{}return true;}cPV(doc,np,tp,true);try{root.__agPrismToggleTheme(tp,m?.originX,m?.originY);}catch{}return true;}}cPV(doc,np,tp,sp);if(!sp)patchSet({borealisHomePreset:np});return true;}
const uTF = (cfg) => { const v = String(cfg?.terminalFont || 'default').trim().toLowerCase(); return !v || v === 'default'; };
const iXO=(o,xEl)=>isO(o)&&Boolean((()=>{try{return o.options&&isF(o.resize)&&isF(o.refresh)&&o.element&&(!xEl||o.element===xEl);}catch{return false;}})());
const fXE=(x)=>{const p=(o)=>iXO(o,x)?o:(isO(o)&&iXO(o.current,x)?o.current:null);for(let c=x,u=0;c&&u<5;u++,c=c.parentElement)for(const k of TF_PUB){let v;try{v=p(c[k]);}catch{continue;}if(v)return v;}for(let el=x,u=0;el&&u<4;u++,el=el.parentElement){let f=null;try{const k=Object.keys(el).find(n=>n.startsWith('__reactFiber$')||n.startsWith('__reactInternalInstance$'));if(k)f=el[k];}catch{}for(let d=0;f&&d<12;d++,f=f.return){try{let v=p(f.stateNode)||p(f.ref)||p(f.memoizedProps?.terminal)||p(f.memoizedProps?.xterm);if(v)return v;for(let h=f.memoizedState,s=0;h&&s<12;s++,h=h.next)if((v=p(h.memoizedState)))return v;}catch{break;}}}return null;};
const sTN=(e,r)=>{if(!e||e.done)return;e.done=true;tfNudges.delete(e);try{caf(e.id);}catch{}if(e.tid)ct(e.tid);if(e.host){if(r&&e.mod)try{if(e.host.style?.width==='calc(100% - 1px)')e.host.style.width=e.pw;}catch{}tfNudging.delete(e.host);}};
const nTR=(t)=>{const h=t?.element?.parentElement;if(!h?.style||tfNudging.has(h)||!isF(root.requestAnimationFrame))return;tfNudging.add(h);const e={id:0,tid:0,host:h,pw:h.style.width||'',mod:false,done:false};tfNudges.add(e);if(isF(root.setTimeout)){e.tid=sT(()=>{e.tid=0;sTN(e,true);},120);e.tid?.unref?.();}try{e.id=root.requestAnimationFrame(()=>{if(e.done)return;try{h.style.width='calc(100% - 1px)';e.mod=true;}catch{sTN(e,false);return;}try{e.id=root.requestAnimationFrame(()=>sTN(e,true));}catch{sTN(e,true);}});}catch{sTN(e,false);}};
function cXT(d){const o=[],s=new Set(),a=(t)=>{if(iXO(t)&&t.element?.isConnected!==false&&!s.has(t)){s.add(t);o.push(t);}};try{const g=root.__agXtermInstances;if(g)for(const t of(Array.isArray(g)?g:Array.from(g)))a(t);}catch{}for(const e of(d?.querySelectorAll?.('.xterm')||[]))a(fXE(e));for(const t of Array.from(tfSet))if(t.element?.isConnected===false){tfSet.delete(t);tfOrig.delete(t);tfApplied.delete(t);}return o;}
function rTF(){tfTimer=ct(tfTimer)||0;for(const t of Array.from(tfSet)){const o=tfOrig.get(t),p=tfApplied.get(t),op=t?.options;tfSet.delete(t);tfOrig.delete(t);tfApplied.delete(t);if(!o||!op||t.element?.isConnected===false)continue;try{let c=0;if((!p||op.fontFamily===p.fontFamily)&&op.fontFamily!==o.fontFamily){op.fontFamily=o.fontFamily;c=1;}if(!p||op.lineHeight===p.lineHeight){if(o.lineHeight===undefined){if(op.lineHeight!==undefined){delete op.lineHeight;c=1;}}else if(op.lineHeight!==o.lineHeight){op.lineHeight=o.lineHeight;c=1;}}if(c)nTR(t);}catch{}}}
function sTF(d){if(destroyed||!d)return;if(!uTF(config))return rTF();if(!tfHook&&d.fonts?.ready?.then){tfHook=true;Promise.resolve(d.fonts.ready).then(()=>{if(!destroyed&&uTF(config))sTF(d);}).catch(()=>{});}for(const t of cXT(d)){const op=t.options;if(!tfOrig.has(t)){let ff='monospace',lh;try{ff=typeof op.fontFamily==='string'&&op.fontFamily?op.fontFamily:'monospace';lh=op.lineHeight;}catch{}tfOrig.set(t,{fontFamily:ff,lineHeight:lh});}tfSet.add(t);try{if(tfApplied.get(t)&&op.fontFamily===TF_FONT&&op.lineHeight===TF_LH)continue;op.fontFamily=TF_FONT;op.lineHeight=TF_LH;tfApplied.set(t,{fontFamily:TF_FONT,lineHeight:TF_LH});nTR(t);}catch{}}}
function schedTf(d){if(destroyed||tfTimer||!d)return;if(!isF(root.setTimeout))return sTF(d);tfTimer=sT(()=>{tfTimer=0;if(!destroyed)sTF(d);},50);tfTimer?.unref?.();}
function iSb(doc){
const m=root.__agPrismBorealisModules;
if(!m||!doc?.body)return;
const isS=isRed,gp=()=>polarity,mkC=(c,fn,...a)=>c||(isF(fn)?fn(...a):null);
prismCompat=mkC(prismCompat,m.createPrismCompatController,doc);
busRouter=mkC(busRouter,m.createBusRouter,doc,{onRouteTransitionStart:(ms)=>{animUntil=Math.max(animUntil,now()+ms);},isSetLive:(d)=>Boolean(qsOf(d,SET_LIVE_SEL))});
iconKit=mkC(iconKit,m.createIconKitController,doc);
iconsStatus=mkC(iconsStatus,m.createIconsStatusController,doc,{isSuspended:isS});
accountHero=mkC(accountHero,m.createAccountHeroController,doc,{getPolarity:gp,isSuspended:isS});
workspaceFx=mkC(workspaceFx,m.createWorkspaceFxController,{isSuspended:isS,onHomeReturn:()=>homeStage?.playReturnBloom?.()});
composerAttachments=mkC(composerAttachments,m.createComposerAttachmentsController,doc,{isSuspended:isS});
conversationFx=mkC(conversationFx,m.createConversationFxController,doc,{isSuspended:isS});
actionOrb=mkC(actionOrb,m.createActionOrbController,{isReducedMotion:()=>motionOff,isSuspended:()=>suspended,getPreset:()=>preset,getPolarity:gp,triggerSendRipple:(b)=>workspaceFx?.triggerSendRipple?.(b)});
modelPicker=mkC(modelPicker,m.createModelPickerController);
homeStage=mkC(homeStage,m.homeStage?.createHomeStageController,doc,{onPresetSelected:(np,mt)=>aPr(doc,np,mt)});
quickSettings=mkC(quickSettings,m.createQuickSettingsController,doc,{persistSettingBatch:patchSet,toggleTheme:(p,x,y)=>{supUntil=Date.now()+360;if(isF(root.__agPrismToggleTheme))try{root.__agPrismToggleTheme(p,x,y);}catch{}},getPolarity:gp});
sessionMasthead=mkC(sessionMasthead,m.createSessionMastheadController,doc,{isSuspended:isS,getPolarity:gp,onSwarmCountChange:syncSw});
ceramicAudio=mkC(ceramicAudio,m.createCeramicAudioController,{isSuspended:()=>suspended,isReducedMotion:()=>motionOff||iMAO(doc)});
const lctx={doc,root,mods:m,getMotionLevel:()=>mT,getPreset:()=>preset,getPolarity:gp,isReduced:()=>isHardRed(doc)};
ambientStage=mkC(ambientStage,m.ambientStage?.create,lctx);
celebrateFx=mkC(celebrateFx,m.celebrateFx?.create,lctx);
root.__agBrLiving = {
getAmbientState: () => ambientStage?.getState?.() || null, getCelebrateState: () => celebrateFx?.getState?.() || null,
triggerMoment: (k, el) => celebrateFx?.triggerMoment?.(k, el) ?? false,
setDebugRunning: (v) => { dbgRun = v == null ? null : Boolean(v); return sLR(doc, true); },
};
if (obs.size === 0 && isF(root.MutationObserver)) {
const hit = (n, s) => mtOf(n, s) || qsOf(n, s);
const isIgn = (n) => !n || n.nodeType !== 1 || mtOf(n, IGN_SEL);
const isMenuN = (n) => !!(n && !hit(n, S_ST) && hit(n, S_MENU));
const rNd = (an, scoped) => {
if (isIgn(an)) return 0;
if (mtOf(an, '.agy-home')) return Z_HOME | Z_CV | Z_CP | Z_SB;
if (mtOf(an, '[data-testid="conversation-view"]')) return Z_CV | Z_CP | Z_OV;
if (scoped) return 0;
if (hit(an, S_ST)) return Z_ST;
if (hit(an, S_OV)) {
let m = Z_OV;
if (mtOf(an, S_CP) || qsOf(an, CP_IN)) m |= Z_CP;
if (hit(an, S_CV)) m |= Z_CV;
return m;
}
if (hit(an, S_SB)) return Z_SB;
return zoneOf(an, doc);
};
let homeQueued = false;
const mHN = () => {
sRC(doc, true);
if (homeQueued || !isF(root.queueMicrotask)) return;
homeQueued = true;
root.queueMicrotask(() => { homeQueued = false; if (!destroyed) { homeStage?.syncVisibility?.(); sRC(doc); } });
};
const lHN=(nodes)=>{
if(!homeStage||(ga(de(doc),AT_HM)!=='1'&&!homeStage.isHomeVisible?.()))return false;
for(let j=0;j<nodes.length;j++){const rn=nodes[j];if(!isIgn(rn)&&hit(rn,'.agy-home')){try{homeStage.syncVisibility?.();}catch{}if(!qsOf(doc,'.agy-home'))sRC(doc,false);return true;}}
return false;
};
const o=new root.MutationObserver((muts)=>{
let mk=0,scNull=false;const scs=new Set();
const addSc=(n)=>{if(scNull)return;const r=clOf(n,SC_SEL)||null;if(!r||scs.size>=4){scNull=true;scs.clear();return;}scs.add(r);};
for(let i=0;i<muts.length;i++){
const mt=muts[i],t=mt.target,adds=mt.addedNodes,rems=mt.removedNodes;
if(!t||t.nodeType!==1||clOf(t,IGN_SEL))continue;
if(t===de(doc)){
const an=mt.attributeName;
if(an===AT_BL||an===AT_MOT||an===AT_CM||an===AT_PM){
if(an!==AT_BL){
const prevTier=mT,hEl=de(doc);
if(an===AT_MOT){const bm=String(ga(hEl,AT_MOT)||'').trim().toLowerCase();mT=normMotion(bm,ga(hEl,AT_PM),doc);if(bm==='full')sa(hEl,AT_MOT,mT);}
else{const pm=ga(hEl,AT_PM),cm=String(ga(hEl,AT_CM)||'').trim().toLowerCase();mT=pm==='performance'?'off':(MOTIONS.has(cm)?cm:normMotion(config?.motionLevel,config?.performanceMode,doc));if(ga(hEl,AT_MOT)!==mT)sa(hEl,AT_MOT,mT);}
motionOff=mT==='off'||iMAO(doc);
if(isO(config))config.motionLevel=mT;
if(mT!==prevTier)eME(doc,mT);
}
setPause(doc);continue;
}
if(an==='data-has-browser-hole'){mk|=Z_HOME;continue;}
if(an==='class'&&getPol(doc,config)===polarity)continue;
if((an===AT_OV||an===AT_TH)&&polLock&&now()>=supUntil){const hv=ga(de(doc),an);if((hv==='light'||hv==='dark')&&hv!==polLock.pol)polLock=null;}
mk|=Z_PL;scNull=true;continue;
}
if(t===doc.body){
if(mt.type==='attributes'){
const an=mt.attributeName;
if(an==='data-has-browser-hole'||an==='data-has-drawer-browser-hole')mk|=Z_HOME;
else if(an==='data-agy-theme'&&getPol(doc,config)!==polarity){mk|=Z_PL;scNull=true;}
continue;
}
const ns=adds?.length?adds:rems;let bz=0;
if(ns?.length)for(let j=0;j<ns.length&&j<4;j++){
const an=ns[j];
if(adds?.length&&!isIgn(an)&&isMenuN(an)){sFa(doc,an);continue;}
const nz=rNd(an);
if(nz){bz|=nz;addSc(an);if(adds?.length&&(nz&Z_HOME))mHN();if(adds?.length&&(nz&Z_ST))sRC(doc,undefined,true);if(adds?.length&&(nz&(Z_OV|Z_SB)))sFa(doc,an);}
}
if(rems?.length&&lHN(rems))bz|=Z_HOME|Z_CV;
if(bz)mk|=bz;continue;
}
if(mt.type==='attributes'&&(mt.attributeName==='class'||mt.attributeName==='style')&&clOf(t,S_CList)&&!mtOf(t,'button,a,[role="button"],[data-testid*="conversation-row"],[data-testid*="project-header"],.ag-prism-part-conv-row'))continue;
if(mt.type==='childList'&&(adds?.length||rems?.length)){
let real=false;
for(const lst of[adds,rems])if(!real&&lst?.length)for(let j=0;j<lst.length&&j<8;j++)if(!isIgn(lst[j])){real=true;break;}
if(!real)continue;
if(adds?.length)for(let j=0;j<adds.length&&j<6;j++){const an=adds[j];if(an?.nodeType===1&&!isIgn(an))busRouter?.syncOnAdded?.(an);}
if(rems?.length)for(let j=0;j<rems.length&&j<6;j++){const rn=rems[j];if(rn?.nodeType===1&&!isIgn(rn))busRouter?.syncOnRemoved?.(rn);}
}
if(adds?.length&&uTF(config))for(let j=0;j<adds.length&&j<6;j++){const an=adds[j];if(an?.nodeType===1&&!isIgn(an)&&(mtOf(an,'.xterm')||qsOf(an,'.xterm'))){schedTf(doc);break;}}
if(clOf(t,S_MENU)&&!clOf(t,S_ST)){if(mt.type==='childList'&&adds?.length)sFa(doc,t);continue;}
let z=zoneOf(t,doc);
if(adds?.length&&(!z||z===Z_OV||z===Z_SB)){
const scoped=z;
for(let j=0;j<adds.length&&j<4;j++){const an=adds[j];if(!scoped&&!isIgn(an)&&isMenuN(an)){sFa(doc,an);continue;}const rz=rNd(an,scoped);z|=rz;if(rz&Z_HOME)mHN();}
}
if(rems?.length&&lHN(rems))z|=Z_HOME|Z_CV;
if(!z){if(mt.attributeName==='disabled')z=Z_CP;else continue;}
if(mt.type==='childList'){
if(z===Z_SB&&clOf(t,S_CList)){let sent=false;if(adds?.length)for(let j=0;j<adds.length&&j<6;j++)if(!isIgn(adds[j])){sFa(doc,adds[j]);sent=true;}if(!sent&&rems?.length)for(let j=0;j<rems.length&&j<6;j++)if(!isIgn(rems[j])){sFa(doc,t);break;}continue;}
if(adds?.length&&(z&Z_ST))sRC(doc,undefined,true);
if(adds?.length&&(z&(Z_OV|Z_SB)))sFa(doc,t);
}
addSc(t);mk|=z;
}
if(mk){
if(!vtInFlight&&(mk&Z_PL)&&getPol(doc,config)!==polarity){ct(rTimer);rTimer=0;pMask=0;pFull=false;pScopes.clear();scan(doc);return;}
sSc(doc,mk,scNull?null:(scs.size===1?[...scs][0]:(scs.size?[...scs]:null)));
}
});
try{
o.observe(de(doc),{attributes:true,attributeFilter:[AT_TH,AT_OV,AT_BL,AT_MOT,AT_CM,AT_PM,'data-agy-theme','data-has-browser-hole','class']});
o.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-agy-theme','data-has-browser-hole','data-has-drawer-browser-hole','disabled','data-selected','data-ag-cs-row-running','data-ag-sub-running','data-ag-br-thinking-live','data-streaming','data-state','data-status','aria-expanded','hidden']});
obs.add(o);
}catch{}
}
if(lsns.length===0){
const onP=()=>setPause(doc),onVtP=()=>{if(destroyed||vtInFlight)return;vtInFlight=true;ct(vtST);if(isF(root.setTimeout))vtST=sT(()=>{vtST=0;if(!destroyed&&vtInFlight){vtInFlight=false;if(pVtS){const fn=pVtS;pVtS=null;ct(vtSynT);fn();}}},2200);},onVtR=()=>{if(destroyed)return;ct(vtST);vtST=0;vtInFlight=false;if(pVtS){const fn=pVtS;pVtS=null;ct(vtSynT);if(isF(root.setTimeout))vtSynT=sT(()=>{vtSynT=0;if(!destroyed)fn();},0);else fn();}},onTog=(ev)=>{if(!destroyed&&clOf(ev?.target,SET_TRIG_SEL)){setKU=now()+560;busRouter?.warmSheet?.('set',560);busRouter?.warmSheet?.('pop',560);sRC(doc,undefined,true);ct(setTimer);if(isF(root.setTimeout))setTimer=root.setTimeout(()=>{setTimer=0;if(!destroyed)sRC(doc);},580);}},onSw=(ev)=>{
if(destroyed)return;
const rt0=ev?.detail?.resolvedTheme||ev?.detail?.theme,np=rt0==='light'||rt0==='dark'?rt0:getPol(doc,config),df=Boolean(vtInFlight||ev?.detail?.deferHeavy||ga(de(doc),'data-ag-br-vt-freeze')==='1');
polLock={pol:np,preset:'',until:now()+1400};
if(pPr){const pp=pPr;pPr=null;ct(pTm);pTm=0;polLock.preset=pp.np;cPV(doc,pp.np,pp.tp,true,df);return;}
if(now()<supUntil){polarity=np;sa(de(doc),AT_POL,np);return;}
const tp=preset||readPr()||(np==='dark'?'deep_night':'terracotta');
polLock.preset=tp;cPV(doc,tp,np,true,df);
},addL=(tg,nm,fn,cap)=>{if(isF(tg?.addEventListener)){tg.addEventListener(nm,fn,cap);lsns.push([tg,nm,fn,cap]);}};
addL(doc,'visibilitychange',onP);addL(doc,'click',onTog,true);
addL(root,'blur',onP);addL(root,'focus',onP);addL(root,'ag-prism-theme-switch',onSw);addL(root,'ag-br:vt-pause',onVtP);addL(root,'ag-br:vt-resume',onVtR);addL(root,'ag-br:drag-end',()=>{if(!destroyed&&pMask)sSc(doc,pMask,pFull?null:[...pScopes]);});
}
const hasBind=()=>isF(root.__agPrismThemeAssetCall)||isF(root.__agPrismSetting);
if(hasBind())hadB=true;
if(hadB&&!wdTimer&&isF(root.setInterval)){
missBind=0;
wdTimer=root.setInterval(()=>{if(destroyed){root.clearInterval?.(wdTimer);wdTimer=0;return;}if(hasBind()){missBind=0;return;}if(++missBind >= 2){root.clearInterval?.(wdTimer);wdTimer=0;try{root.__agPrismThemePack?.destroy?.();}catch{}}},2500);
wdTimer?.unref?.();
}
}
function sync(cfg={}){
if(destroyed)return{ok:false,status:'destroyed'};
const doc=root.document,h=de(doc);
if(polLock&&(now()>=polLock.until||(cfg.themeOverride&&(cfg.themeOverride===polLock.pol||(now()>=supUntil&&(cfg.themeOverride==='light'||cfg.themeOverride==='dark'))))))polLock=null;
const initPol=getPol(doc,cfg);
let pr=PRESETS.has(cfg.borealisHomePreset)?cfg.borealisHomePreset:(readPr()||preset||(initPol==='dark'?'deep_night':'terracotta'));
if(polLock&&now()<polLock.until&&polLock.preset&&cfg.themeOverride&&cfg.themeOverride!==polLock.pol)pr=polLock.preset;
if(!h)return{ok:false,status:'no-document'};
let st=doc.getElementById?.(CSS_ID);
const prevTier=mT,firstMount=status==='idle',tier=normMotion(cfg.motionLevel,cfg.performanceMode,doc);
if(!firstMount&&cfg.cssText&&(cfg.cssText===lastCss||cfg.cssText===st?.textContent)&&pr===preset&&initPol===polarity&&tier===mT&&suspended===isSusp(doc)&&ga(h,'data-ag-theme-id')==='borealis'&&ga(h,AT_POL)===polarity&&ga(h,AT_PRE)===pr&&ga(h,AT_MOT)===tier&&['themeOverride','language','performanceMode','terminalFont'].every(k=>cfg[k]===config[k]))return{ok:true,status,preset,polarity,motionLevel:tier};
if(firstMount||pr!==preset)savePr(pr);
preset=pr;mT=tier;motionOff=tier==='off';
config={...cfg,borealisHomePreset:pr,motionLevel:tier};
if(!st){st=doc.createElement('style');st.id=CSS_ID;sa(st,OWN,'1');(doc.head||h).appendChild(st);}
if(!busRouter&&isF(root.__agPrismBorealisModules?.createBusRouter))busRouter=root.__agPrismBorealisModules.createBusRouter(doc,{onRouteTransitionStart:(ms)=>{animUntil=Math.max(animUntil,now()+ms);},isSetLive:(d)=>Boolean(qsOf(d,SET_LIVE_SEL))});
aCs(doc,st,cfg.cssText??root.__agPrismBorealisCss);
const prevPol=polarity;polarity=initPol;
sa(h,'data-ag-theme-id','borealis');sa(h,AT_PRE,pr);sa(h,AT_POL,polarity);sa(h,AT_MOT,mT);
if(!firstMount&&mT!==prevTier)eME(doc,mT);
root.__agBrAnchorReveal=aRv;
loadFont();iSb(doc);busRouter?.tagHotHost?.(doc);
sRC(doc);sHS(polarity,pr);scan(doc);status='mounted';
return{ok:true,status,preset:pr,polarity,motionLevel:mT};
}
const gd=(x)=>x?.getDebugState?.()||null;
const getDebugState=()=>({
destroyed,status,preset,polarity,motionLevel:mT,suspended,pendingFrames:Number(fPend),activeObservers:obs.size,activeListeners:lsns.length,
routeTelemetry:{...rt},assets:root.__agPrismBorealisAssetBridge?.getStats?.()||{cached:0,pending:0},
actionOrb:actionOrb?.getStateSummary?.()||null,modelPicker:gd(modelPicker),home:gd(homeStage),prismCompat:gd(prismCompat),iconKit:gd(iconKit),iconsStatus:gd(iconsStatus),
accountHero:gd(accountHero),quickSettings:gd(quickSettings),sessionMasthead:gd(sessionMasthead),composerAttachments:gd(composerAttachments),workspaceFx:gd(workspaceFx),
conversationFx:gd(conversationFx),ceramicAudio:gd(ceramicAudio),ambientStage:ambientStage?.getState?.()||null,celebrateFx:celebrateFx?.getState?.()||null,
});
function destroy(){
if(destroyed)return;
destroyed=true;status='destroyed';dbgRun=null;lastRun=false;
ct(rTimer);rTimer=0;ct(pTm);pTm=0;ct(vtST);vtST=0;ct(vtSynT);vtSynT=0;pVtS=null;ct(setTimer);setTimer=0;vtInFlight=false;
ct(tfTimer);tfTimer=0;rTF();tfHook=false;pPr=null;polLock=null;setKU=0;
if(wdTimer){root.clearInterval?.(wdTimer);wdTimer=0;}
if(fRaf&&isF(root.cancelAnimationFrame)){try{root.cancelAnimationFrame(fRaf);}catch{}}
fRaf=0;pMask=0;pFull=false;pScopes.clear();fPend=false;fScopes.clear();lastCss='';hasHomeCss=hasWsCss=hasSetCss=hasAuxCss=hasPopCss=false;
for(const o of obs)o.disconnect?.();obs.clear();
for(const[tg,nm,fn,op]of lsns)tg.removeEventListener?.(nm,fn,op);lsns.length=0;
for(const c of[actionOrb,modelPicker,workspaceFx,composerAttachments,conversationFx,homeStage,iconsStatus,iconKit,accountHero,prismCompat,busRouter,quickSettings,sessionMasthead,ceramicAudio,ambientStage,celebrateFx])try{c?.destroy?.();}catch{}
actionOrb=modelPicker=workspaceFx=composerAttachments=conversationFx=homeStage=iconsStatus=iconKit=accountHero=prismCompat=busRouter=quickSettings=sessionMasthead=ceramicAudio=ambientStage=celebrateFx=null;
if(fFace&&root.document?.fonts?.delete)try{root.document.fonts.delete(fFace);}catch{}
fFace=null;fDone=false;fLoad=false;root.__agPrismBorealisAssetBridge?.revokeAll?.();
const doc=root.document;for(const id of[CSS_ID,HOME_CSS_ID,WS_CSS_ID,SET_CSS_ID,AUX_CSS_ID,POP_CSS_ID,'ag-br-vt-freeze-style'])doc?.getElementById?.(id)?.remove?.();
try{for(const n of(doc?.querySelectorAll?.(`[${OWN}="1"]`)||[]))n.remove?.();for(const n of(doc?.querySelectorAll?.('[data-ag-br-home],[data-ag-br-rail],[data-ag-br-vt-freeze]')||[])){n.removeAttribute?.('data-ag-br-home');n.removeAttribute?.('data-ag-br-rail');n.removeAttribute?.('data-ag-br-vt-freeze');}}catch{}
const h=de(doc);h?.removeAttribute?.('data-ag-theme-id');
try{h?.classList?.remove?.('ag-th-sw');for(const p of['--vt-x','--vt-y','--vt-r'])h?.style?.removeProperty?.(p);}catch{}
if(h?.attributes)for(const a of Array.from(h.attributes))if(a.name.startsWith('data-ag-borealis-')||a.name.startsWith('data-ag-br-'))h.removeAttribute(a.name);
for(const k of['__agBrAnchorReveal','__agBrLiving','__agPrismBorealisModules'])try{delete root[k];}catch{}
}
const api = {
init: sync, sync, syncConfig: sync, getStatus: () => ({ status: destroyed ? 'destroyed' : status }), getDebugState,
setHomePreset: (p, m = null) => aPr(root.document, p, m || { syncPolarity: false }),
setOrbSkin: (id, o) => homeStage?.setOrbSkin?.(id, o) || false,
pokeHomeOrb: () => homeStage?.pokeOrb?.(),
triggerHomeOrbAction: (n) => homeStage?.triggerOrbAction?.(n) || false,
triggerHomePropSpin: (i) => homeStage?.triggerPropSpin?.(i) || null,
rescan: () => scan(root.document),
loadAssetObjectUrl: (p) => root.__agPrismBorealisAssetBridge?.loadAssetObjectUrl?.(p, 'borealis'),
destroy,
};
root.__agPrismThemePack = api;
root.__agPrismBorealis = api;
})(typeof window !== 'undefined' ? window : globalThis);
