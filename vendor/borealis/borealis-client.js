(function (root) {
'use strict';
if (!root) return;
const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
const P_POL = Object.freeze({ terracotta: 'light', porcelain: 'light', lilac_mint: 'light', deep_night: 'dark' });
const MOTIONS = new Set(['off', 'subtle', 'standard', 'ultra']);
const TF_FONT = "'Google Sans Code', 'JetBrains Mono', 'Cascadia Code', Consolas, 'Microsoft YaHei UI', monospace";
const TF_LH = 1.32, TF_PUB = ['__agTerminal', 'terminal', '__xterm', '_xterm', 'xterm'];
const BR=(s)=>'data-ag-borealis-'+s,CS=(s)=>'data-ag-cs-'+s,AT_POL=BR('polarity'),AT_PRE=BR('preset'),AT_MOT=BR('motion'),AT_HM=BR('home-active'),AT_TH=CS('theme'),AT_OV=CS('theme-override'),AT_BL=CS('win-blur'),AT_CM=CS('motion'),AT_PM=CS('perf-mode'),CSS_ID='ag-prism-theme-pack-css',OWN='data-ag-prism-theme-pack-owned';
const PR_KEY='ag_br_preset_v1',HOME_CSS_ID='ag-prism-borealis-home-style',WS_CSS_ID='ag-prism-borealis-ws-style',SET_CSS_ID='ag-prism-borealis-set-style';
const HS_M='/*@BR_HOME_S*/',HE_M='/*@BR_HOME_E*/',WS_M='/*@BR_WS_S*/',WE_M='/*@BR_WS_E*/',SS_M='/*@BR_SET_S*/',SE_M='/*@BR_SET_E*/';
const SET_LIVE_SEL='[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"]:not(#ag-br-qs-popover,[data-state="closed"],[aria-hidden="true"]),[role="alertdialog"]:not([data-state="closed"],[aria-hidden="true"]),#ag-br-account-hero,[data-ag-cs-settings-dlg="1"]';
const SET_TRIG_SEL='[data-testid="settings-button"],[data-testid="open-settings-button"],[data-testid="borealis-qs-account-card"],[data-testid="borealis-open-full-settings"]';
const HM_HOST_SEL='[data-testid="sidebar-split"]>div:first-child,[data-main-content-header="true"],[data-testid="title-menu-bar"],.ag-br-status-tooltip';
const VT_FRZ_SEL='[data-testid="sidebar-split"]>div:first-child,[data-testid="pane-titlebar-toolbar"]';
const Z_HOME=1,Z_SB=2,Z_CV=4,Z_CP=8,Z_OV=16,Z_ST=32,Z_PL=64,Z_ALL=127;
let status='idle',destroyed=false,config=null,preset='terracotta',polarity='dark';
let motionTier='ultra',motionOff=false,suspended=false,supUntil=0,animUntil=0,setKeepUntil=0,setTimer=0,polLock=null,pendingPreset=null,pendingTimer=0;
let rTimer=0,pMask=0,pFull=false,fPend=false,fRaf=0,fFace=null,fLoad=false,fDone=false,hadBind=false,missBind=0,wdTimer=0,tfTimer=0,tfHook=false;
let lastCss='',hasHomeCss=false,hasWsCss=false,hasSetCss=false;
const obs=new Set(),lsns=[],fScopes=new Set(),pScopes=new Set(),rt={fullScans:0,zonedScans:0,fastFlushes:0};
const tfOrig=new WeakMap(),tfApplied=new WeakMap(),tfSet=new Set(),tfNudging=new WeakSet(),tfNudges=new Set();
let actionOrb=null,modelPicker=null,quickSettings=null,sessionMasthead=null,workspaceFx=null,homeStage=null;
let prismCompat=null,iconKit=null,iconsStatus=null,accountHero=null,composerAttachments=null,conversationFx=null,ceramicAudio=null,ambientStage=null,celebrateFx=null,dbgRun=null,lastRun=false;
let vtInFlight=false,vtSafetyTimer=0;
const isF=(v)=>typeof v==='function',isO=(v)=>Boolean(v&&typeof v==='object'),ga=(e,k)=>e?.getAttribute?.(k),sa=(e,k,v)=>ga(e,k)!==String(v)&&e?.setAttribute?.(k,String(v)),de=(d)=>d?.documentElement;
const clOf=(e,s)=>e?.closest?.(s),mtOf=(e,s)=>e?.matches?.(s),qsOf=(e,s)=>e?.querySelector?.(s),now=()=>Date.now(),ct=(t)=>t&&root.clearTimeout?.(t);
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
const isMotionAttrOff=(doc)=>{const h=de(doc);if(!h)return false;const bm=ga(h,AT_MOT),cm=ga(h,AT_CM),pm=ga(h,AT_PM);return bm==='off'||bm==='reduced'||cm==='off'||pm==='performance';};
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
const emitMotionEv=(doc,tier)=>emitEv(doc,'ag-br:motion-change',{motionLevel:tier,effectiveMotion:tier,off:tier==='off'});
const isRed=()=>suspended||motionOff;
const isHardRed=(doc)=>motionOff||isMotionAttrOff(doc);
const isSusp=(doc)=>motionOff||isMotionAttrOff(doc)||Boolean(doc?.hidden)||ga(de(doc),AT_BL)==='1';
const pullSlice=(src,sm,em)=>{
let out='',rest=src,pos=0,hit=false;
for(;;){
const i0=rest.indexOf(sm,pos);if(i0<0)break;
const i1=rest.indexOf(em,i0+sm.length);if(i1<0)break;
hit=true;const seg=rest.slice(i0+sm.length,i1);if(seg)out+=(out?'\n':'')+seg;
rest=rest.slice(0,i0)+rest.slice(i1+em.length);pos=i0;
}
return{hit,slice:out,rest};
};
const mountSubCss=(doc,id,text)=>{
let el=doc.getElementById?.(id);
if(!el&&isF(doc.createElement)){el=doc.createElement('style');el.id=id;sa(el,OWN,'1');(doc.head||de(doc))?.appendChild?.(el);}
if(!el)return false;
if(el.textContent!==text)el.textContent=text;
return true;
};
const syncRouteCss=(doc,homeHint,setHint)=>{
if(!doc)return;
const inHome=homeHint!==undefined?Boolean(homeHint):Boolean(ga(de(doc),AT_HM)==='1'||homeStage?.isHomeVisible?.()||qsOf(doc,'.agy-home'));
if(hasHomeCss){const hs=doc.getElementById?.(HOME_CSS_ID);if(hs)hs.disabled=!inHome;}
if(hasWsCss){const ws=doc.getElementById?.(WS_CSS_ID);if(ws)ws.disabled=inHome;}
if(hasSetCss){const ss=doc.getElementById?.(SET_CSS_ID);if(ss){const on=setHint===true||now()<setKeepUntil||Boolean(qsOf(doc,SET_LIVE_SEL));ss.disabled=!on;}}
try{for(const el of(doc.querySelectorAll?.(HM_HOST_SEL)||[])){if(inHome)sa(el,'data-ag-br-home','1');else el.removeAttribute?.('data-ag-br-home');}}catch{}
};
const applyCss=(doc,st,css)=>{
if(typeof css!=='string')return;
lastCss=css;
const hP=pullSlice(css,HS_M,HE_M),wP=pullSlice(hP.rest,WS_M,WE_M),sP=pullSlice(wP.rest,SS_M,SE_M);
let core=sP.rest;
if(hP.hit&&mountSubCss(doc,HOME_CSS_ID,hP.slice))hasHomeCss=true;
else{hasHomeCss=false;if(hP.hit)core+=(core?'\n':'')+hP.slice;doc.getElementById?.(HOME_CSS_ID)?.remove?.();}
if(wP.hit&&mountSubCss(doc,WS_CSS_ID,wP.slice))hasWsCss=true;
else{hasWsCss=false;if(wP.hit)core+=(core?'\n':'')+wP.slice;doc.getElementById?.(WS_CSS_ID)?.remove?.();}
if(sP.hit&&mountSubCss(doc,SET_CSS_ID,sP.slice))hasSetCss=true;
else{hasSetCss=false;if(sP.hit)core+=(core?'\n':'')+sP.slice;doc.getElementById?.(SET_CSS_ID)?.remove?.();}
if(st.textContent!==core)st.textContent=core;
};
const LIVE_RUN_SEL = '[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"],[data-ag-cs-spark-streaming="1"],[data-testid="input-cancel-button"],[data-streaming="true"],[data-ag-br-status="running"]';
const isLiveRun=(doc)=>Boolean(actionOrb?.hasActive?.()||qsOf(doc,LIVE_RUN_SEL)||root.__agPrismBorealisModules?.userProfile?.getSwarmLiveStats?.(doc)?.hasRunning);
const effRun=(doc)=>(dbgRun!==null?dbgRun:isLiveRun(doc));
const syncLivingRun=(doc,force)=>{if(destroyed||!doc)return false;const r=effRun(doc);if(force||r!==lastRun){lastRun=r;try{ambientStage?.setRunning?.(r);}catch{}}return r;};
const syncLiving=(doc)=>{if(destroyed||!doc)return;const r=effRun(doc);lastRun=r;const c={...(config||{}),preset,polarity,motionLevel:motionTier,reduced:isHardRed(doc),running:r};try{ambientStage?.sync?.(c);}catch{}try{ambientStage?.setRunning?.(r);}catch{}try{celebrateFx?.sync?.(c);}catch{}};
function setPause(doc){
const nx=isSusp(doc);
if(nx===suspended)return;
suspended=nx;
if(nx)actionOrb?.pause?.();else actionOrb?.resume?.();
homeStage?.setReducedMotion?.(nx);ceramicAudio?.sync?.();
for(const c of[homeStage,prismCompat,iconKit,iconsStatus,accountHero,conversationFx])c?.setSuspended?.(nx);
syncLiving(doc);
}
const setVtFrz=(doc,on)=>{try{for(const el of(doc?.querySelectorAll?.(VT_FRZ_SEL)||[])){if(on)sa(el,'data-ag-br-vt-freeze','1');else el.removeAttribute?.('data-ag-br-vt-freeze');}}catch{}};
function anchorReveal(origin,applyFn){
const doc=root.document,h=de(doc);
let applied=false;
const runApply=()=>{
if(applied)return undefined;applied=true;
const origSvt=doc&&isF(doc.startViewTransition)?doc.startViewTransition:null;
if(origSvt){try{doc.startViewTransition=(cb)=>{let p;try{p=Promise.resolve(isF(cb)?cb():undefined);}catch(e){p=Promise.reject(e).catch(()=>{});}return{updateCallbackDone:p,finished:p,skipTransition(){}};};}catch{}}
try{return isF(applyFn)?applyFn():undefined;}catch{return undefined;}finally{if(origSvt)try{doc.startViewTransition=origSvt;}catch{}}
};
if(destroyed||!h||vtInFlight||isSusp(doc)||!isF(doc.startViewTransition))return runApply();
const vw=Math.max(1,Number(root.innerWidth)||1280),vh=Math.max(1,Number(root.innerHeight)||800);
let x=vw*0.5,y=vh*0.5;
try{
if(origin&&typeof origin.clientX==='number'&&typeof origin.clientY==='number'&&(origin.clientX||origin.clientY)){x=origin.clientX;y=origin.clientY;}
else{
const el=origin?.currentTarget||origin?.target||(isF(origin?.getBoundingClientRect)?origin:null);
if(el&&isF(el.getBoundingClientRect)){const r=el.getBoundingClientRect();if(r&&(r.width>0||r.height>0)){x=r.left+r.width*0.5;y=r.top+r.height*0.5;}}
else if(origin&&typeof origin.x==='number'&&typeof origin.y==='number'){x=origin.x;y=origin.y;}
}
}catch{}
const maxR=Math.ceil(Math.hypot(Math.max(x,vw-x),Math.max(y,vh-y)));
vtInFlight=true;setVtFrz(doc,true);emitEv(doc,'ag-br:vt-pause');
const cleanup=()=>{ct(vtSafetyTimer);vtSafetyTimer=0;setVtFrz(doc,false);if(!applied)runApply();if(vtInFlight){vtInFlight=false;emitEv(doc,'ag-br:vt-resume');}};
if(isF(root.setTimeout))vtSafetyTimer=root.setTimeout(cleanup,2200);
try{
const vt=doc.startViewTransition(()=>new Promise((resolve)=>{
try{h.style?.setProperty?.('--vt-x',`${Math.round(x)}px`);h.style?.setProperty?.('--vt-y',`${Math.round(y)}px`);h.style?.setProperty?.('--vt-r',`${maxR}px`);}catch{}
let done=false,mObs=null,hardT=0;
const finish=()=>{if(done)return;done=true;ct(hardT);try{mObs?.disconnect?.();}catch{}mObs=null;if(isF(root.requestAnimationFrame))root.requestAnimationFrame(()=>resolve());else resolve();};
if(isF(root.setTimeout))hardT=root.setTimeout(finish,150);
const snap=()=>`${ga(h,AT_POL)}|${ga(h,AT_PRE)}|${ga(h,AT_TH)}|${h.className||''}`,before=snap();
if(isF(root.MutationObserver)){
try{mObs=new root.MutationObserver(()=>{if(snap()!==before)finish();});mObs.observe(h,{attributes:true,attributeFilter:[AT_POL,AT_PRE,AT_TH,AT_OV,'class']});if(doc.body)mObs.observe(doc.body,{attributes:true,attributeFilter:['class','data-agy-theme']});}catch{}
}
Promise.resolve(runApply()).then(()=>{if(snap()!==before)finish();else if(isF(root.setTimeout))root.setTimeout(finish,32);else finish();}).catch(()=>finish());
}));
Promise.resolve(vt?.finished).finally(cleanup);
}catch{runApply();cleanup();}
}
const OV_OPT={glyphsOnly:true},syncSw=()=>root.__agPrismBorealisModules?.syncTopbarSwarmPill?.();
const syncMh=(o)=>{if(sessionMasthead?.sync?.(polarity,suspended,o)?.swarmChanged)syncSw();};
const syncHomeStudio=(tp,pr)=>{if(!homeStage)return;if(homeStage.syncStudio)return homeStage.syncStudio(tp,pr);if(tp==='dark'){homeStage.setPreset?.(pr);homeStage.setPolarity?.(tp);}else{homeStage.setPolarity?.(tp);homeStage.setPreset?.(pr);}};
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
if((mask&(Z_PL|Z_HOME|Z_SB))||homeLeave){homeStage?.setPolarity?.(polarity);homeStage?.syncVisibility?.();syncRouteCss(doc);}
else if(mask&(Z_CV|Z_ST))syncRouteCss(doc);
if(mask&(Z_PL|Z_SB|Z_OV|Z_CV|Z_CP|Z_ST)){
if(mask===Z_ALL||!sc)iconKit?.sync?.(polarity,null);
else if(Array.isArray(sc)){const st=new Set(sc);for(const s of st){if(!s||s.isConnected===false)continue;let p=s.parentElement;while(p&&!st.has(p))p=p.parentElement;if(!p)iconKit?.sync?.(polarity,s);}}
else iconKit?.sync?.(polarity,sc.isConnected!==false?sc:null);
}
if(mask&(Z_PL|Z_SB|Z_OV))iconsStatus?.sync?.(polarity,suspended,mask===Z_OV);
if(mask&(Z_PL|Z_ST))accountHero?.sync?.(polarity,suspended);
if((mask&(Z_PL|Z_CP|Z_HOME))||((mask&Z_CV)&&actionOrb?.hasActive?.()))actionOrb?.syncDom?.();
if(mask&(Z_PL|Z_CP))composerAttachments?.sync?.();
if(mask&(Z_PL|Z_CV)){workspaceFx?.sync?.();conversationFx?.sync?.(polarity,suspended);if(!liv)syncLiving(doc);}
else if(mask&(Z_CP|Z_OV))syncLivingRun(doc);
if(mask&(Z_PL|Z_OV|Z_CV))syncMh(!(mask&(Z_PL|Z_CV))?OV_OPT:undefined);
if(mask===Z_ALL)syncTermFont(doc);
}
function flushFast(doc){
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
if(m&(Z_OV|Z_CP))syncLivingRun(doc);
if(m&Z_SB)iconsStatus?.sync?.(polarity,suspended);
}
function schedFast(doc,sc){
if(destroyed||!sc)return;
if(now()<animUntil){schedScan(doc,zoneOf(sc,doc)||Z_SB,sc);return;}
fScopes.add(sc);if(fPend)return;fPend=true;
const fn=()=>flushFast(doc);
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
function zoneOf(el, doc) {
if (!el || el.nodeType !== 1) return 0;
if (el === de(doc)) return Z_PL | Z_HOME | Z_ST;
if (el === doc?.body) return 0;
const cl = isF(el.closest) ? el.closest.bind(el) : null;
if (!cl) return Z_ALL;
if (cl(S_ST)) return Z_ST;
if (cl(S_CP)) return Z_CP;
if (cl('.agy-home')) return Z_HOME | Z_CP;
if (cl(S_CV)) return Z_CV;
if (cl(S_OV)) return Z_OV;
if (cl(S_SB)) return Z_SB;
if (cl('[data-testid="aux-pane-split"]')) return Z_OV;
return cl('[data-testid="sidebar-split"]') ? Z_SB : 0;
}
function schedScan(doc, mask = Z_ALL, sc = null) {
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
const delay = remAnim > 0 && !(pMask & (Z_PL | Z_HOME)) ? Math.min(260, remAnim + 16) : 80;
rTimer = root.setTimeout(run, delay);
}
const readPr = () => { try { const sv = root.localStorage?.getItem?.(PR_KEY); if (PRESETS.has(sv)) return sv; } catch {} return ''; };
const savePr = (p) => { if (!PRESETS.has(p)) return; try { root.localStorage?.setItem?.(PR_KEY, p); } catch {} };
const patchSet = (entries) => { if (!isF(root.__agPrismSetting)) return false; try { root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries })); return true; } catch { return false; } };
function loadFont() {
if (destroyed || fDone || fLoad) return;
const br = root.__agPrismBorealisAssetBridge, FC = root.FontFace, fs = root.document?.fonts;
if (!isF(br?.loadAssetObjectUrl) || !isF(FC) || !fs?.add) return;
fLoad = true;
Promise.resolve(br.loadAssetObjectUrl('google-sans-flex-latin-full-normal.woff2', 'borealis')).then((u) => (!u || destroyed ? null : new FC('Google Sans Flex', `url("${u}")`, { weight: '100 1000', style: 'normal', display: 'swap' }).load().then((ld) => { if (!destroyed) { fs.add(ld); fFace = ld; fDone = true; } }))).catch(() => {}).finally(() => { fLoad = false; });
}
function commitPresetVisuals(doc, np, tp, sp) {
if (destroyed) return;
preset = np; polarity = tp;
if (isO(config)) config = { ...config, borealisHomePreset: np, ...(sp ? { themeOverride: tp } : {}) };
const h = doc?.documentElement;
sa(h, 'data-ag-borealis-preset', np);
if (sp) sa(h, 'data-ag-borealis-polarity', tp);
syncHomeStudio(tp, np);
prismCompat?.sync?.(tp, suspended); iconKit?.sync?.(tp); iconsStatus?.sync?.(tp, suspended);
accountHero?.sync?.(tp, suspended); conversationFx?.sync?.(tp, suspended);
quickSettings?.sync?.(tp); sessionMasthead?.sync?.(tp, suspended);
modelPicker?.refreshPolarity?.(tp); actionOrb?.syncDom?.(); syncLiving(doc);
}
function applyPreset(doc, np, meta = null) {
if (destroyed || !PRESETS.has(np)) return false;
savePr(np);
const sp = meta?.syncPolarity === true, tp = sp ? (P_POL[np] || polarity) : polarity;
if (pendingTimer) { ct(pendingTimer); pendingTimer = 0; }
pendingPreset = null;
if (sp) {
polLock = { pol: tp, preset: np, until: now() + 1400 }; supUntil = now() + 700;
patchSet({ borealisHomePreset: np, themeOverride: tp });
if (isF(root.__agPrismToggleTheme)) {
if (isF(doc?.startViewTransition)) {
pendingPreset = { np, tp };
if (isF(root.setTimeout)) pendingTimer = root.setTimeout(() => { pendingTimer = 0; if (!destroyed && pendingPreset) { const pp = pendingPreset; pendingPreset = null; commitPresetVisuals(doc, pp.np, pp.tp, true); } }, 60);
try { root.__agPrismToggleTheme(tp, meta?.originX, meta?.originY); } catch {}
return true;
}
commitPresetVisuals(doc, np, tp, true);
try { root.__agPrismToggleTheme(tp, meta?.originX, meta?.originY); } catch {}
return true;
}
commitPresetVisuals(doc, np, tp, true); return true;
}
commitPresetVisuals(doc, np, tp, false); patchSet({ borealisHomePreset: np }); return true;
}
const useTermFont = (cfg) => { const v = String(cfg?.terminalFont || 'default').trim().toLowerCase(); return !v || v === 'default'; };
const isXtermObj = (o, xEl) => isO(o) && Boolean((() => { try { return o.options && isF(o.resize) && isF(o.refresh) && o.element && (!xEl || o.element === xEl); } catch { return false; } })());
const findXtermForEl = (xEl) => {
for (let cur = xEl, u = 0; cur && u < 5; u++, cur = cur.parentElement) for (const k of TF_PUB) {
let c = null; try { c = cur[k]; } catch { continue; }
if (isXtermObj(c, xEl)) return c;
if (isO(c)) { try { if (isXtermObj(c.current, xEl)) return c.current; } catch {} }
}
for (let el = xEl, u = 0; el && u < 4; u++, el = el.parentElement) {
let fb = null;
try { for (const k of Object.keys(el)) if (k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')) { fb = el[k]; break; } } catch {}
for (let d = 0; fb && d < 12; d++, fb = fb.return) {
try {
if (isXtermObj(fb.stateNode, xEl)) return fb.stateNode;
if (isO(fb.ref) && isXtermObj(fb.ref.current, xEl)) return fb.ref.current;
for (let hk = fb.memoizedState, s = 0; hk && s < 12; s++, hk = hk.next) {
const mv = hk.memoizedState;
if (isXtermObj(mv, xEl)) return mv;
if (isO(mv) && isXtermObj(mv.current, xEl)) return mv.current;
}
const mp = fb.memoizedProps;
if (isO(mp)) { if (isXtermObj(mp.terminal, xEl)) return mp.terminal; if (isXtermObj(mp.xterm, xEl)) return mp.xterm; }
} catch { break; }
}
}
return null;
};
const settleTfNudge = (ent, res) => {
if (!ent || ent.done) return; ent.done = true; tfNudges.delete(ent);
if (ent.id && isF(root.cancelAnimationFrame)) { try { root.cancelAnimationFrame(ent.id); } catch {} }
if (ent.tid) ct(ent.tid);
if (ent.host) { if (res && ent.mod) { try { if (ent.host.style?.width === 'calc(100% - 1px)') ent.host.style.width = ent.pw; } catch {} } tfNudging.delete(ent.host); }
};
const nudgeTermResize = (term) => {
const host = term?.element?.parentElement;
if (!host?.style || tfNudging.has(host) || !isF(root.requestAnimationFrame)) return;
tfNudging.add(host);
const ent = { id: 0, tid: 0, host, pw: host.style.width || '', mod: false, done: false };
tfNudges.add(ent);
if (isF(root.setTimeout)) { ent.tid = root.setTimeout(() => { ent.tid = 0; settleTfNudge(ent, true); }, 120); ent.tid?.unref?.(); }
try {
ent.id = root.requestAnimationFrame(() => {
if (ent.done) return;
try { host.style.width = 'calc(100% - 1px)'; ent.mod = true; } catch { settleTfNudge(ent, false); return; }
try { ent.id = root.requestAnimationFrame(() => settleTfNudge(ent, true)); } catch { settleTfNudge(ent, true); }
});
} catch { settleTfNudge(ent, false); }
};
function collectXterms(doc) {
const out = [], seen = new Set(), add = (t) => { if (isXtermObj(t) && t.element?.isConnected !== false && !seen.has(t)) { seen.add(t); out.push(t); } };
try { const reg = root.__agXtermInstances; if (reg) for (const t of (Array.isArray(reg) ? reg : Array.from(reg))) add(t); } catch {}
for (const el of (doc?.querySelectorAll?.('.xterm') || [])) add(findXtermForEl(el));
for (const t of Array.from(tfSet)) if (t.element?.isConnected === false) { tfSet.delete(t); tfOrig.delete(t); tfApplied.delete(t); }
return out;
}
function restoreTermFonts() {
tfTimer = ct(tfTimer) || 0;
for (const term of Array.from(tfSet)) {
const orig = tfOrig.get(term), ap = tfApplied.get(term);
tfSet.delete(term); tfOrig.delete(term); tfApplied.delete(term);
if (!orig || !term?.options || term.element?.isConnected === false) continue;
try {
let chg = false;
if ((!ap || term.options.fontFamily === ap.fontFamily) && term.options.fontFamily !== orig.fontFamily) { term.options.fontFamily = orig.fontFamily; chg = true; }
if (!ap || term.options.lineHeight === ap.lineHeight) {
if (orig.lineHeight === undefined) { if (term.options.lineHeight !== undefined) { delete term.options.lineHeight; chg = true; } }
else if (term.options.lineHeight !== orig.lineHeight) { term.options.lineHeight = orig.lineHeight; chg = true; }
}
if (chg) nudgeTermResize(term);
} catch {}
}
}
function syncTermFont(doc) {
if (destroyed || !doc) return;
if (!useTermFont(config)) { restoreTermFonts(); return; }
if (!tfHook && doc.fonts?.ready?.then) { tfHook = true; Promise.resolve(doc.fonts.ready).then(() => { if (!destroyed && useTermFont(config)) syncTermFont(doc); }).catch(() => {}); }
for (const term of collectXterms(doc)) {
if (!tfOrig.has(term)) {
let ff = 'monospace', lh; try { ff = typeof term.options.fontFamily === 'string' && term.options.fontFamily ? term.options.fontFamily : 'monospace'; lh = term.options.lineHeight; } catch {}
tfOrig.set(term, { fontFamily: ff, lineHeight: lh });
}
tfSet.add(term);
try {
const prev = tfApplied.get(term);
if (prev && term.options.fontFamily === TF_FONT && term.options.lineHeight === TF_LH) continue;
term.options.fontFamily = TF_FONT; term.options.lineHeight = TF_LH;
tfApplied.set(term, { fontFamily: TF_FONT, lineHeight: TF_LH }); nudgeTermResize(term);
} catch {}
}
}
function schedTf(doc) {
if (destroyed || tfTimer || !doc) return;
if (!isF(root.setTimeout)) { syncTermFont(doc); return; }
tfTimer = root.setTimeout(() => { tfTimer = 0; if (!destroyed) syncTermFont(doc); }, 50);
tfTimer?.unref?.();
}
function initSubs(doc) {
const m = root.__agPrismBorealisModules;
if (!m || !doc?.body) return;
const isS = isRed, gp = () => polarity, mkC = (cur, fn, ...a) => cur || (isF(fn) ? fn(...a) : null);
prismCompat = mkC(prismCompat, m.createPrismCompatController, doc);
iconKit = mkC(iconKit, m.createIconKitController, doc);
iconsStatus = mkC(iconsStatus, m.createIconsStatusController, doc, { isSuspended: isS });
accountHero = mkC(accountHero, m.createAccountHeroController, doc, { getPolarity: gp, isSuspended: isS });
workspaceFx = mkC(workspaceFx, m.createWorkspaceFxController, { isSuspended: isS, onHomeReturn: () => homeStage?.playReturnBloom?.() });
composerAttachments = mkC(composerAttachments, m.createComposerAttachmentsController, doc, { isSuspended: isS });
conversationFx = mkC(conversationFx, m.createConversationFxController, doc, { isSuspended: isS });
actionOrb = mkC(actionOrb, m.createActionOrbController, { isReducedMotion: () => motionOff, isSuspended: () => suspended, getPreset: () => preset, getPolarity: gp, triggerSendRipple: (b) => workspaceFx?.triggerSendRipple?.(b) });
modelPicker = mkC(modelPicker, m.createModelPickerController);
homeStage = mkC(homeStage, m.homeStage?.createHomeStageController, doc, { onPresetSelected: (np, mt) => applyPreset(doc, np, mt) });
quickSettings = mkC(quickSettings, m.createQuickSettingsController, doc, { persistSettingBatch: patchSet, toggleTheme: (p, x, y) => { supUntil = Date.now() + 360; if (isF(root.__agPrismToggleTheme)) try { root.__agPrismToggleTheme(p, x, y); } catch {} }, getPolarity: gp });
sessionMasthead = mkC(sessionMasthead, m.createSessionMastheadController, doc, { isSuspended: isS, getPolarity: gp, onSwarmCountChange: syncSw });
ceramicAudio = mkC(ceramicAudio, m.createCeramicAudioController, { isSuspended: () => suspended, isReducedMotion: () => motionOff || isMotionAttrOff(doc) });
const lctx = { doc, root, mods: m, getMotionLevel: () => motionTier, getPreset: () => preset, getPolarity: gp, isReduced: () => isHardRed(doc) };
ambientStage = mkC(ambientStage, m.ambientStage?.create, lctx);
celebrateFx = mkC(celebrateFx, m.celebrateFx?.create, lctx);
root.__agBrLiving = {
getAmbientState: () => ambientStage?.getState?.() || null, getCelebrateState: () => celebrateFx?.getState?.() || null,
triggerMoment: (k, el) => celebrateFx?.triggerMoment?.(k, el) ?? false,
setDebugRunning: (v) => { dbgRun = v == null ? null : Boolean(v); return syncLivingRun(doc, true); },
};
if (obs.size === 0 && isF(root.MutationObserver)) {
const hit = (n, s) => mtOf(n, s) || qsOf(n, s);
const isIgn = (n) => !n || n.nodeType !== 1 || mtOf(n, IGN_SEL);
const isMenuN = (n) => !!(n && !hit(n, S_ST) && hit(n, S_MENU));
const routeNode = (an, scoped) => {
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
const mountHomeNow = () => {
syncRouteCss(doc, true);
if (homeQueued || !isF(root.queueMicrotask)) return;
homeQueued = true;
root.queueMicrotask(() => { homeQueued = false; if (!destroyed) { homeStage?.syncVisibility?.(); syncRouteCss(doc); } });
};
const leaveHomeNow=(nodes)=>{
if(!homeStage||(ga(de(doc),AT_HM)!=='1'&&!homeStage.isHomeVisible?.()))return false;
for(let j=0;j<nodes.length;j++){const rn=nodes[j];if(!isIgn(rn)&&hit(rn,'.agy-home')){try{homeStage.syncVisibility?.();}catch{}if(!qsOf(doc,'.agy-home'))syncRouteCss(doc,false);return true;}}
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
const prevTier=motionTier,hEl=de(doc);
if(an===AT_MOT){const bm=String(ga(hEl,AT_MOT)||'').trim().toLowerCase();motionTier=normMotion(bm,ga(hEl,AT_PM),doc);if(bm==='full')sa(hEl,AT_MOT,motionTier);}
else{const pm=ga(hEl,AT_PM),cm=String(ga(hEl,AT_CM)||'').trim().toLowerCase();motionTier=pm==='performance'?'off':(MOTIONS.has(cm)?cm:normMotion(config?.motionLevel,config?.performanceMode,doc));if(ga(hEl,AT_MOT)!==motionTier)sa(hEl,AT_MOT,motionTier);}
motionOff=motionTier==='off'||isMotionAttrOff(doc);
if(isO(config))config.motionLevel=motionTier;
if(motionTier!==prevTier)emitMotionEv(doc,motionTier);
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
if(adds?.length&&!isIgn(an)&&isMenuN(an)){schedFast(doc,an);continue;}
const nz=routeNode(an);
if(nz){bz|=nz;addSc(an);if(adds?.length&&(nz&Z_HOME))mountHomeNow();if(adds?.length&&(nz&Z_ST))syncRouteCss(doc,undefined,true);if(adds?.length&&(nz&(Z_OV|Z_SB)))schedFast(doc,an);}
}
if(rems?.length&&leaveHomeNow(rems))bz|=Z_HOME|Z_CV;
if(bz)mk|=bz;continue;
}
if(mt.type==='attributes'&&(mt.attributeName==='class'||mt.attributeName==='style')&&clOf(t,S_CList)&&!mtOf(t,'button,a,[role="button"],[data-testid*="conversation-row"],[data-testid*="project-header"],.ag-prism-part-conv-row'))continue;
if(mt.type==='childList'&&(adds?.length||rems?.length)){
let real=false;
for(const lst of[adds,rems])if(!real&&lst?.length)for(let j=0;j<lst.length&&j<8;j++)if(!isIgn(lst[j])){real=true;break;}
if(!real)continue;
if(adds?.length&&useTermFont(config))for(let j=0;j<adds.length&&j<6;j++){const an=adds[j];if(an?.nodeType===1&&!isIgn(an)&&(mtOf(an,'.xterm')||qsOf(an,'.xterm'))){schedTf(doc);break;}}
}
if(clOf(t,S_MENU)&&!clOf(t,S_ST)){if(mt.type==='childList'&&adds?.length)schedFast(doc,t);continue;}
let z=zoneOf(t,doc);
if(adds?.length&&(!z||z===Z_OV||z===Z_SB)){
const scoped=z;
for(let j=0;j<adds.length&&j<4;j++){const an=adds[j];if(!scoped&&!isIgn(an)&&isMenuN(an)){schedFast(doc,an);continue;}const rz=routeNode(an,scoped);z|=rz;if(rz&Z_HOME)mountHomeNow();}
}
if(rems?.length&&leaveHomeNow(rems))z|=Z_HOME|Z_CV;
if(!z){if(mt.attributeName==='disabled')z=Z_CP;else continue;}
if(mt.type==='childList'){
if(z===Z_SB&&clOf(t,S_CList)){let sent=false;if(adds?.length)for(let j=0;j<adds.length&&j<6;j++)if(!isIgn(adds[j])){schedFast(doc,adds[j]);sent=true;}if(!sent&&rems?.length)for(let j=0;j<rems.length&&j<6;j++)if(!isIgn(rems[j])){schedFast(doc,t);break;}continue;}
if(adds?.length&&(z&Z_ST))syncRouteCss(doc,undefined,true);
if(adds?.length&&(z&(Z_OV|Z_SB)))schedFast(doc,t);
}
addSc(t);mk|=z;
}
if(mk){
if((mk&Z_PL)&&getPol(doc,config)!==polarity){ct(rTimer);rTimer=0;pMask=0;pFull=false;pScopes.clear();scan(doc);return;}
schedScan(doc,mk,scNull?null:(scs.size===1?[...scs][0]:(scs.size?[...scs]:null)));
}
});
try{
o.observe(de(doc),{attributes:true,attributeFilter:[AT_TH,AT_OV,AT_BL,AT_MOT,AT_CM,AT_PM,'data-agy-theme','data-has-browser-hole','class']});
o.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-agy-theme','data-has-browser-hole','data-has-drawer-browser-hole','disabled','data-selected','data-ag-cs-row-running','data-ag-sub-running','data-ag-br-thinking-live','data-streaming','data-state','data-status','aria-expanded','hidden']});
obs.add(o);
}catch{}
}
if(lsns.length===0){
const onP=()=>setPause(doc),onTog=(ev)=>{if(destroyed)return;if(clOf(ev?.target,'[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"],[data-testid="toggle-aux-sidebar"],[data-testid="toggle-overview-panel"]'))animUntil=now()+240;else if(clOf(ev?.target,SET_TRIG_SEL)){setKeepUntil=now()+650;syncRouteCss(doc,undefined,true);ct(setTimer);if(isF(root.setTimeout))setTimer=root.setTimeout(()=>{setTimer=0;if(!destroyed)syncRouteCss(doc);},680);}},onSw=(ev)=>{
if(destroyed)return;
const rt0=ev?.detail?.resolvedTheme||ev?.detail?.theme,np=rt0==='light'||rt0==='dark'?rt0:getPol(doc,config);
polLock={pol:np,preset:'',until:now()+1400};
if(pendingPreset){const pp=pendingPreset;pendingPreset=null;ct(pendingTimer);pendingTimer=0;polLock.preset=pp.np;commitPresetVisuals(doc,pp.np,pp.tp,true);return;}
if(now()<supUntil){polarity=np;sa(de(doc),AT_POL,np);return;}
const tp=preset||readPr()||(np==='dark'?'deep_night':'terracotta');
polLock.preset=tp;commitPresetVisuals(doc,tp,np,true);
},addL=(tg,nm,fn,cap)=>{if(isF(tg?.addEventListener)){tg.addEventListener(nm,fn,cap);lsns.push([tg,nm,fn,cap]);}};
addL(doc,'visibilitychange',onP);addL(doc,'click',onTog,true);
addL(root,'blur',onP);addL(root,'focus',onP);addL(root,'ag-prism-theme-switch',onSw);
}
const hasBind=()=>isF(root.__agPrismThemeAssetCall)||isF(root.__agPrismSetting);
if(hasBind())hadBind=true;
if(hadBind&&!wdTimer&&isF(root.setInterval)){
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
const prevTier=motionTier,firstMount=status==='idle',tier=normMotion(cfg.motionLevel,cfg.performanceMode,doc);
if(!firstMount&&cfg.cssText&&(cfg.cssText===lastCss||cfg.cssText===st?.textContent)&&pr===preset&&initPol===polarity&&tier===motionTier&&suspended===isSusp(doc)&&ga(h,'data-ag-theme-id')==='borealis'&&ga(h,AT_POL)===polarity&&ga(h,AT_PRE)===pr&&ga(h,AT_MOT)===tier&&['themeOverride','language','performanceMode','terminalFont'].every(k=>cfg[k]===config[k]))return{ok:true,status,preset,polarity,motionLevel:tier};
if(firstMount||pr!==preset)savePr(pr);
preset=pr;motionTier=tier;motionOff=tier==='off';
config={...cfg,borealisHomePreset:pr,motionLevel:tier};
if(!st){st=doc.createElement('style');st.id=CSS_ID;sa(st,OWN,'1');(doc.head||h).appendChild(st);}
applyCss(doc,st,cfg.cssText??root.__agPrismBorealisCss);
const prevPol=polarity;polarity=initPol;
sa(h,'data-ag-theme-id','borealis');sa(h,AT_PRE,pr);sa(h,AT_POL,polarity);sa(h,AT_MOT,motionTier);
if(!firstMount&&motionTier!==prevTier)emitMotionEv(doc,motionTier);
root.__agBrAnchorReveal=anchorReveal;
loadFont();initSubs(doc);
syncRouteCss(doc);syncHomeStudio(polarity,pr);scan(doc);status='mounted';
return{ok:true,status,preset:pr,polarity,motionLevel:motionTier};
}
const gd=(x)=>x?.getDebugState?.()||null;
const getDebugState=()=>({
destroyed,status,preset,polarity,motionLevel:motionTier,suspended,pendingFrames:Number(fPend),activeObservers:obs.size,activeListeners:lsns.length,
routeTelemetry:{...rt},assets:root.__agPrismBorealisAssetBridge?.getStats?.()||{cached:0,pending:0},
actionOrb:actionOrb?.getStateSummary?.()||null,modelPicker:gd(modelPicker),home:gd(homeStage),prismCompat:gd(prismCompat),iconKit:gd(iconKit),iconsStatus:gd(iconsStatus),
accountHero:gd(accountHero),quickSettings:gd(quickSettings),sessionMasthead:gd(sessionMasthead),composerAttachments:gd(composerAttachments),workspaceFx:gd(workspaceFx),
conversationFx:gd(conversationFx),ceramicAudio:gd(ceramicAudio),ambientStage:ambientStage?.getState?.()||null,celebrateFx:celebrateFx?.getState?.()||null,
});
function destroy(){
if(destroyed)return;
destroyed=true;status='destroyed';dbgRun=null;lastRun=false;
ct(rTimer);rTimer=0;ct(pendingTimer);pendingTimer=0;ct(vtSafetyTimer);vtSafetyTimer=0;ct(setTimer);setTimer=0;vtInFlight=false;
ct(tfTimer);tfTimer=0;restoreTermFonts();tfHook=false;pendingPreset=null;polLock=null;setKeepUntil=0;
if(wdTimer){root.clearInterval?.(wdTimer);wdTimer=0;}
if(fRaf&&isF(root.cancelAnimationFrame)){try{root.cancelAnimationFrame(fRaf);}catch{}}
fRaf=0;pMask=0;pFull=false;pScopes.clear();fPend=false;fScopes.clear();lastCss='';hasHomeCss=hasWsCss=hasSetCss=false;
for(const o of obs)o.disconnect?.();obs.clear();
for(const[tg,nm,fn,op]of lsns)tg.removeEventListener?.(nm,fn,op);lsns.length=0;
for(const c of[actionOrb,modelPicker,workspaceFx,composerAttachments,conversationFx,homeStage,iconsStatus,iconKit,accountHero,prismCompat,quickSettings,sessionMasthead,ceramicAudio,ambientStage,celebrateFx])try{c?.destroy?.();}catch{}
actionOrb=modelPicker=workspaceFx=composerAttachments=conversationFx=homeStage=iconsStatus=iconKit=accountHero=prismCompat=quickSettings=sessionMasthead=ceramicAudio=ambientStage=celebrateFx=null;
if(fFace&&root.document?.fonts?.delete)try{root.document.fonts.delete(fFace);}catch{}
fFace=null;fDone=false;fLoad=false;root.__agPrismBorealisAssetBridge?.revokeAll?.();
const doc=root.document;for(const id of[CSS_ID,HOME_CSS_ID,WS_CSS_ID,SET_CSS_ID])doc?.getElementById?.(id)?.remove?.();
try{for(const n of(doc?.querySelectorAll?.(`[${OWN}="1"]`)||[]))n.remove?.();for(const n of(doc?.querySelectorAll?.('[data-ag-br-home],[data-ag-br-rail],[data-ag-br-vt-freeze]')||[])){n.removeAttribute?.('data-ag-br-home');n.removeAttribute?.('data-ag-br-rail');n.removeAttribute?.('data-ag-br-vt-freeze');}}catch{}
const h=de(doc);h?.removeAttribute?.('data-ag-theme-id');
try{h?.classList?.remove?.('ag-th-sw');for(const p of['--vt-x','--vt-y','--vt-r'])h?.style?.removeProperty?.(p);}catch{}
if(h?.attributes)for(const a of Array.from(h.attributes))if(a.name.startsWith('data-ag-borealis-')||a.name.startsWith('data-ag-br-'))h.removeAttribute(a.name);
for(const k of['__agBrAnchorReveal','__agBrLiving','__agPrismBorealisModules'])try{delete root[k];}catch{}
}
const api = {
init: sync, sync, syncConfig: sync, getStatus: () => ({ status: destroyed ? 'destroyed' : status }), getDebugState,
setHomePreset: (p, m = null) => applyPreset(root.document, p, m || { syncPolarity: false }),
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
