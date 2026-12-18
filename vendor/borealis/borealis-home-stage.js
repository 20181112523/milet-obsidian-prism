(function(root){
'use strict';
if(!root)return;
const mods=root.__agPrismBorealisModules||(root.__agPrismBorealisModules={});
if(mods.homeStage)return;
const isFn=(f)=>typeof f==='function';
function createHomeStageController(doc,{onPresetSelected}={}){
const hh=mods.homeHelpers||{},ht=mods.homeTheater||{},u=hh.u||{};
const PRESET_IDS=hh.PRESET_IDS||['terracotta','lilac_mint','porcelain','deep_night'],PRESET_SPECS=hh.PRESET_SPECS||{};
const normPreset=hh.normalizePresetId||((id)=>(PRESET_SPECS[id]?id:'terracotta')),resolveStudio=hh.resolveStudio;
const{T,qs,sa,ga,ra,rect,addAll,hasHole,isMOff,bindTpSurge,rAF,cAF}=u;
const mk=(t,c,a,txt)=>u.mkNode(doc,t,c,a,txt),vw=()=>Number(root.innerWidth)||1280,nowMs=()=>Date.now();
const IB_SEL=T('agent-input-box'),CV_SEL=T('conversation-view'),TB_SEL=`${T('sidebar-toggle')},${T('toggle-sidebar-button')}`,NAV_SEL=`${T('sidebar-split')}>div:first-child,${T('conversation-row-sidebar')},.ag-prism-part-conv-row,.ag-pp-cw,a[href*="/c/"],${T('nav-back-button')},${T('nav-forward-button')}`,ACT_A='data-ag-borealis-home-active',PR_A='data-ag-borealis-preset',PAS={passive:true};
const ui={},st={presetId:'terracotta',polarity:ga(doc?.documentElement,'data-ag-borealis-polarity')==='dark'?'dark':'light'};
let ef=null,eo=null,ep=null,epop=null,epi=null,ecl=null,egl=null,eth=null,eas=null,eit=null,eis=null,ejl=null,egz=null,elv=null;
let appPr='',appPol='',skinId=ht.readSavedSkin?.()||'classic',whipRgb=[0.32,0.59,1];
let susp=false,extSusp=false,visSusp=false,vtSusp=false,vtTimer=0,pendShake=false,red=false,extRed=false,pHid=!!doc?.hidden,dead=false;
let cFoc=false,compF=false,navOut=false,cRdy=false,wasAct=false,lOrb=null,lConv=false,lSbClick=0;
let lastDraftAt=0,leftHomeAt=0,cached=false,rCalm=0,rPend=0,rCol='',oRdy=false,oHeal=false;
let gen=0,homeW=0,uReqAt=0,sAt=0,uSig='',subIdle=0,subSwap=0,ro=null,tx=-999,ty=-999;
let layRaf=0,layProps=false,laySnap=false,wakeRaf1=0,wakeRaf2=0,wakeRaf3=0;
const vReq={pile:false,normal:false};
let pBtns=[],sBtns=[],lsns=[],vtLsns=[];
const tmrs=new Set(),asTmrs=new Set();
const htmlEl=()=>doc?.documentElement,dSub=()=>elv?.getRestSubtitle?.()||ht.DEFAULT_SUBTITLE,yld=()=>{eth?.yieldActivity?.();elv?.noteActivity?.();};
const nextFrame=(fn)=>(rAF&&isFn(root.requestAnimationFrame)?rAF(fn):(fn(),0));
const aliveGen=(g0)=>!dead&&gen===g0&&isLive()&&!visSusp;
const addT=(s,fn,ms)=>{if(!isFn(root.setTimeout))return 0;const id=root.setTimeout(()=>{s.delete(id);if(!dead)fn();},ms);s.add(id);return id;};
const after=(fn,ms)=>addT(tmrs,fn,ms),afterAs=(fn,ms)=>addT(asTmrs,fn,ms),clrSet=(s)=>{for(const id of s)root.clearTimeout?.(id);s.clear();},clrT=(id)=>{if(id){tmrs.delete(id);root.clearTimeout?.(id);}};
const listen=(t,ev,fn,o)=>{if(t?.addEventListener){t.addEventListener(ev,fn,o);lsns.push([t,ev,fn,o]);}};
const getRail=()=>qs(doc,`${T('sidebar-split')} > div:first-child`),getIB=()=>qs(ui.hh,IB_SEL);
const estRailW=()=>ui.railW>=40?ui.railW:(getCol()==='1'?56:252),isRailExp=()=>getCol()!=='1'&&estRailW()>120,effPreset=()=>st.presetId,curStudio=()=>(resolveStudio?resolveStudio(effPreset(),st.polarity):null);
const getCol=()=>ga(htmlEl(),'data-ag-borealis-sidebar-collapsed')||ga(htmlEl(),'data-ag-cs-sidebar-collapsed')||'0';
const isRed=()=>!!(extRed||isMOff(doc)||ga(htmlEl(),'data-ag-borealis-motion')==='reduced');
const pushRed=()=>{red=isRed();for(const x of[ef,eo,ep])x?.setReducedMotion?.(red);elv?.syncMotion?.();};
const stopAnims=()=>{eit?.finish?.();ejl?.stop?.();};
const syncAttrs=(s)=>{if(!s)return;const h=htmlEl();if(h&&ga(h,PR_A)!==st.presetId)sa(h,PR_A,st.presetId);if(ui.stage){sa(ui.stage,'data-env',s.studioId);sa(ui.stage,'data-drawer',isRailExp()?'open':'closed');}};
const isLive=()=>!!ui.stage?.isConnected,tagAux=(el,width)=>ht.tagHomeAuxDom?.(doc,el,ui,width),surg=()=>mods.homeSurge;
const fireSurge=(cx,cy,p)=>surg()?.triggerSendBreakthrough?.(cx,cy,p),whip=(n,a)=>eo?.triggerWhip?.(n,a);
const pntO=()=>eo?.paintNow?.(),setM=(m)=>eo?.setAiMode?.(m),popA=()=>epop?.getActive?.()||null,popP=()=>epop?.syncPosition?.();
const pLay=()=>ep?.syncLayout?.(),onClk=(el,fn)=>el.addEventListener('click',fn),setGaze=(k,x,y)=>egz?.setSource?.(k,x,y),isOff=()=>red||susp;
const setSk=(s,i,p,f)=>eo?.setSkin?.(s,{instant:!!i,persist:!!p,fx:!!f}),playToy=(p)=>root.__agBrAudio?.play?.('toy',{pitch:p});
const P_PITCH={terracotta:.88,lilac_mint:1,porcelain:1.12,deep_night:1.24},S_PITCH={classic:.92,aurora:1.04,mint_sky:1.16,amber_gold:1.28},PROP_PITCH={prism_star:1.22,brace_sculpture:.94,torus_pair:1.08,glass_keycap:1.3};
function syncWhip(){const pol=curStudio()?.polarity||st.polarity;whipRgb=ht.resolveWhipTintRgb?ht.resolveWhipTintRgb(pol,skinId):(pol==='dark'?[1,1,1]:[0.32,0.59,1]);if(ui.wc?.style)ui.wc.style.filter='none';eo?.setWhipTintRgb?.(whipRgb);}
const paintOnce=(h)=>{if(!h||dead||doc?.hidden)return;try{if(h.isSuspended?.()){h.setSuspended?.(false);h.setSuspended?.(true);}else h.paintNow?.();}catch{}};
const snapFrames=()=>{if(dead||doc?.hidden)return;const s=curStudio();if(s)ef?.setPalette?.(s.fluid,true);if(ef?.isSuspended?.())paintOnce(ef);paintOnce(eo);paintOnce(ep);};
const syncSubPos=(wR=false,sr=rect(ui.stage),ib=getIB(),br0=null,bar0=null)=>{
if(!ui.sw||!sr)return;
const br=br0||rect(ib),bar=bar0||(wR&&eis?rect(ui.br):null);let topY=Infinity;
const probe=(el)=>{const r=el===ib?br:rect(el);if(r&&r.width>10&&r.height>8&&r.top>sr.top+40&&r.top<topY)topY=r.top;};
probe(ui.wsBar||qs(ui.hh,'[data-ag-br-home-ws-bar="1"]'));
if(ui.hh){for(const el of u.qsa(ui.hh,'[data-testid*="project-selector"],[data-testid*="workspace-selector"],[data-testid*="branch-selector"]'))probe(el);const pv=ib?.previousElementSibling;if(pv&&pv!==ui.stage&&pv!==ui.greetWrap&&pv!==ui.wsBar)probe(pv);}
probe(ib);if(wR)eis?.syncPosition(sr,br,bar);
if(sr.height>=160&&topY<Infinity)ui.sw.style.setProperty('--ag-br-sub-bottom',`${Math.max(220,Math.min(Math.round(sr.height-96),Math.round(sr.bottom-topY+16)))}px`);
};
const setSub=(text,holdMs=3400,pos=false)=>{
if(!ui.sw||!ui.sb||dead)return;
clrT(subIdle);clrT(subSwap);subIdle=subSwap=0;
if(!text)return sa(ui.sw,'data-idle','true');
if(!pos)schedLay();sa(ui.sw,'data-idle','false');
const swC=(on)=>ui.sb?.classList?.toggle?.('ag-br-sub-swap',on);
if(ui.sb.textContent&&ui.sb.textContent!==text&&!red&&!susp){sa(ui.sb,'data-swapping','true');swC(true);subSwap=after(()=>{subSwap=0;if(ui.sb){schedLay();ui.sb.textContent=text;ra(ui.sb,'data-swapping');swC(false);}},120);}
else{ra(ui.sb,'data-swapping');swC(false);ui.sb.textContent=text;}
if(holdMs>0)subIdle=after(()=>{subIdle=0;elv?restSub():sa(ui.sw,'data-idle','true');},holdMs);
};
const restSub=()=>(cFoc&&ht.FOCUS_SUBTITLE?setSub(ht.FOCUS_SUBTITLE,0):setSub(dSub(),elv?0:3400));
const getOrbC=()=>{const r=rect(ui.os);if(r&&r.width>10)return(lOrb={cx:r.left+r.width*.5,cy:r.top+r.height*.5,r:r.width*.5});const sr=rect(ui.stage);return(lOrb={cx:(sr?.left||0)+(sr?.width||1180)*.62,cy:(sr?.top||0)+(sr?.height||860)*.34,r:68});};
const syncExcl=(ocR)=>{const r=ocR||(ef?.setExclusionZone&&ui.oc?rect(ui.oc):null);if(r?.width>0&&r.height>0)ef?.setExclusionZone?.({cx:r.left+r.width*.5,cy:r.top+r.height*.5,halfW:r.width*.5,halfH:r.height*.5});};
const runLay=(wp=false,ws=false)=>{if(!ui.stage||dead||!isLive()||visSusp)return;const sr=rect(ui.stage),ib=getIB(),br=rect(ib),bar=eis?rect(ui.br):null,ocR=ef?.setExclusionZone&&ui.oc?rect(ui.oc):null,osR=ui.os?rect(ui.os):null;if(osR&&osR.width>10)lOrb={cx:osR.left+osR.width*.5,cy:osR.top+osR.height*.5,r:osR.width*.5};epi?.invalidateLayout?.();if(ocR)syncExcl(ocR);syncSubPos(true,sr,ib,br,bar);eis?.syncContext?.(ui.hh);eis?.syncBloom({introReady:cRdy,islandOpen:!!popA(),hasPayload:!!ht.hasComposerPayload?.(ib),focused:cFoc});popP();if(wp)pLay();if(ws&&susp)snapFrames();};
const schedLay=(wp=false,ws=false)=>{if(wp)layProps=true;if(ws)laySnap=true;if(layRaf||dead)return;layRaf=nextFrame(()=>{const p=layProps,s=laySnap;layRaf=0;layProps=laySnap=false;runLay(p,s);});};
const syncInsp=()=>schedLay(),syncLay=syncInsp;
const getPodium=()=>{const sr=rect(ui.stage);if(!sr||sr.width<10)return null;const o=getOrbC(),b=rect(getIB());return{cx:o.cx-sr.left,cy:o.cy-sr.top,diameter:Math.max(220,Math.min(sr.width<820?256:392,o.r*5.72)),composerX:b?b.left+b.width*.5-sr.left:sr.width*.5,composerY:b?b.top+b.height*.5-sr.top:sr.height*.78};};
const trigJelly=(btn)=>{if(!btn||red||susp)return;ra(btn,'data-jelly');nextFrame(()=>{if(!dead&&btn.isConnected){sa(btn,'data-jelly','true');after(()=>ra(btn,'data-jelly'),380);}});};
const noteDraft=(b)=>{if(b)lastDraftAt=ht.hasComposerPayload?.(b)?nowMs():0;};
const hasDraft=(b)=>Boolean(ht.hasComposerPayload?.(b)||(lastDraftAt>0&&nowMs()-lastDraftAt<1800));
function syncDock(deferLayout=false){
const eff=effPreset(),curSk=skinId||'classic';
for(const b of pBtns)sa(b,'aria-pressed',ga(b,'data-preset')===eff);
for(const b of sBtns)sa(b,'aria-pressed',ga(b,'data-skin')===curSk);
const ap=popA();
sa(ui.qb,'data-expanded',ap==='quotas');sa(ui.ob,'data-expanded',ap==='overview');sa(ui.hh,'data-island-open',!!ap);
ef?.setForegroundFocus?.(!!ap);if(deferLayout!==true)syncInsp();
if(ap){yld();nextFrame(()=>{if(dead||popA()!==ap)return;const a=epop?.getTopCenterAnchor?.();if(a)setGaze('popover',a.x,a.y);});}
else setGaze('popover',null,null);
}
const pushRailWave=(exp)=>{const x=!!exp;if(ui.stage)sa(ui.stage,'data-drawer',x?'open':'closed');ejl?.trigger?.(x);ef?.triggerRailPushWave?.(x);ep?.triggerRailTideWave?.(x);epi?.invalidateLayout?.();if(!red&&!susp&&!navOut)egz?.triggerRailGlance?.(x,getOrbC());};
const pauseRailStorm=()=>{const until=nowMs()+220;if(until>rCalm)rCalm=until;clrT(rPend);const g=gen;rPend=after(()=>{rPend=0;if(!aliveGen(g)||!ui.hh)return;rCol=getCol();tagAux(ui.hh,estRailW());schedLay(true,true);},220);};
function refreshStats(){
if(dead||!ui.qb||!ui.ob)return false;
const pc=mods.prismCompat,snap=pc?.readHomeTelemetry?.()||{quotas:{},usage:null},qI=[],oI=[];
if(snap.quotas?.gemini)qI.push({dot:'is-cobalt',label:'Gemini',value:`${snap.quotas.gemini.pct}%`});
if(snap.quotas?.partner)qI.push({dot:'is-sage',label:'Claude',value:`${snap.quotas.partner.pct}%`,sepBefore:qI.length>0});
const qCh=ht.fillRuler?.(doc,ui.qb,qI,'配额池'),live=snap.usage||pc?.readRealUsageBreakdown?.()||null;
const lS=+live?.sessions||0,lT=+(live?.totalTokens??live?.tokens??live?.total)||0,hasLive=lS>0||lT>0;
if(lS>0&&lT>0&&ht.writeCachedUsage)uSig=ht.writeCachedUsage(lS,lT,uSig);
const src=hasLive?{sessions:lS,totalTokens:lT}:(ht.readCachedUsage?.()||null),tok=src?.totalTokens>0?(pc?.formatCompactTokens?.(src.totalTokens)||''):'';
if(src?.sessions>0)oI.push({dot:'',value:String(src.sessions),label:'会话',valFirst:true});
if(tok)oI.push({dot:'',value:tok,label:'',sepBefore:oI.length>0});
const oCh=ht.fillRuler?.(doc,ui.ob,oI,'本地脉搏');
if(qCh!==false||oCh!==false||popA())epop?.refresh?.();
if(!hasLive){const b=root.__agPrismUsageBridge;if(b?.listSummaries&&(!isFn(b.isOnline)||b.isOnline())&&nowMs()-uReqAt>1200){uReqAt=nowMs();const g=gen;pc?.requestUsageSummary?.(()=>{if(!dead&&gen===g)refreshStats();});}}
return hasLive;
}
const bindMag=(node,maxPx=6)=>ht.attachMagnetic6px?.(node,{maxPx,isDisabled:isOff});
function buildBar(){
const bar=mk('div','ag-br-home-bar',{'data-testid':'borealis-home-dock'}),mkB=(c,a)=>mk('button',c,{type:'button',...a});
const mkP=(p)=>{const b=mkB('ag-br-ruler-btn',{'data-panel':p,'data-testid':`borealis-home-${p}-btn`,'data-expanded':'false'});onClk(b,(ev)=>{ev.stopPropagation();root.__agBrAudio?.play?.('tap');trigJelly(b);epop?.open?.(p);});bindMag(b,6);return b;};
ui.qb=mkP('quotas');ui.ob=mkP('overview');
const controls=mk('div','ag-br-ruler-controls'),pGrp=mk('div','ag-br-home-dock-group');
for(const pid of PRESET_IDS){
const sp=PRESET_SPECS[pid];if(!sp)continue;
const btn=mkB('ag-br-swatch-btn',{'data-preset':pid,'aria-label':`Studio preset ${sp.label}`,title:sp.label});
btn.style.background=sp.swatch;bindMag(btn,4);
onClk(btn,(ev)=>{playToy(P_PITCH[pid]||1);const r=rect(btn),apply=()=>{setPreset(pid);if(!elv)setSub(`已切换至「${sp.label}」画室`);onPresetSelected?.(pid,{originX:r?Math.round(r.left+r.width*.5):undefined,originY:r?Math.round(r.top+r.height*.5):undefined,syncPolarity:false});};if(isFn(root.__agBrAnchorReveal))root.__agBrAnchorReveal(ev||btn,apply);else apply();});
pBtns.push(btn);pGrp.appendChild(btn);
}
const sGrp=mk('div','ag-br-home-dock-group'),oE=root.__agPrismBorealisOrbEngine,sk=oE?.SKINS||{},swM=ht.SKIN_SW||{};
for(const sid of oE?.SKIN_IDS||['classic','aurora','mint_sky','amber_gold']){
const ss=sk[sid],btn=mkB('ag-br-swatch-btn is-pearl',{'data-skin':sid,'aria-label':`Orb skin ${ss?.en||sid}`,title:ss?.name||sid});
btn.style.background=ss?.swatch||swM[sid]||'#c25e28';bindMag(btn,4);
onClk(btn,()=>{playToy(S_PITCH[sid]||1);skinId=sid;ht.writeSavedSkin?.(sid);setSk(sid,isOff(),1,!isOff());syncWhip();if(susp)paintOnce(eo);const o=getOrbC();ef?.triggerRadialPulse?.(o.cx,o.cy,.78);setSub(`极光球已换装「${ss?.name||sid}」丝绒皮肤`);syncDock();});
sBtns.push(btn);sGrp.appendChild(btn);
}
addAll(controls,[pGrp,mk('span','ag-br-group-sep'),sGrp]);
addAll(bar,[ui.qb,mk('span','ag-br-ruler-divider'),ui.ob,mk('span','ag-br-ruler-divider'),controls]);
ui.br=bar;refreshStats();return bar;
}
const stopWake=()=>{cAF?.(wakeRaf1);cAF?.(wakeRaf2);cAF?.(wakeRaf3);wakeRaf1=wakeRaf2=wakeRaf3=0;};
function detachHost(){
gen+=1;cFoc=compF=navOut=false;ra(htmlEl(),ACT_A);clrSet(tmrs);subIdle=subSwap=rPend=0;
cAF?.(layRaf);layRaf=0;layProps=laySnap=false;stopWake();
for(const[t,ev,fn,o]of lsns){try{t?.removeEventListener?.(ev,fn,o);}catch{}}lsns=[];
try{ro?.disconnect?.();}catch{}ro=null;
stopAnims();epi?.stop?.();ecl?.stopRaf?.();epop?.close?.();egz?.clearAll?.();elv?.disarm?.();ht.clearHomeAuxDom?.(ui);
if(ui.hh)for(const a of ht.HOME_ATTRS||[])ra(ui.hh,a);
ra(ui.stage,'data-composer-focused');ui.hh=ui.rr=null;
}
const parkStage=()=>{if(!ui.stage)return;detachHost();visSusp=true;applySusp(false);ui.stage.remove?.();cached=true;};
function unmount(){
detachHost();clrSet(asTmrs);cRdy=cached=oRdy=oHeal=pendShake=false;appPr=appPol='';
for(const x of[eit,ejl,eis,eth,ecl,egl,epi,epop,ef,eo,ep,elv]){try{x?.destroy?.();}catch{}}
ef=eo=ep=epop=epi=ecl=egl=eth=eit=eis=ejl=egz=elv=null;
try{eas?.revokeFallbacks?.();}catch{}eas=null;ui.stage?.remove?.();
for(const k of Object.keys(ui))ui[k]=null;pBtns=[];sBtns=[];
}
const syncFoc=(box,on)=>{const c=qs(box,'.surface-composer-card')||qs(ui.hh,'.surface-composer-card');for(const el of[box,c])if(el)on?sa(el,'data-ag-borealis-focused','1'):ra(el,'data-ag-borealis-focused');for(const el of[ui.hh,ui.stage])if(el)on?sa(el,'data-composer-focused','1'):ra(el,'data-composer-focused');};
function fireSend(boxEl){
const now=nowMs();if(now-sAt<350)return;
sAt=now;lastDraftAt=0;const box=boxEl||getIB();root.__agPrismBorealisLastHomeSendAt=now;
try{if(isFn(root.CustomEvent)&&isFn(root.dispatchEvent))root.dispatchEvent(new root.CustomEvent('ag-borealis-home-send',{detail:{at:now,box}}));}catch{}
epop?.close?.();yld();navOut=true;egz?.setLocked?.(true);after(()=>{navOut=false;egz?.setLocked?.(false);},900);
if(red||susp)return;
setM('thinking');whip('centrifugal_fling',{w:[2.2,4.4,3.4],strength:2.1});whip('eye_sweep',1);
epi?.triggerSweep?.(.92,.72);ep?.gentleLiftAll?.(1.6);ef?.triggerSendMorph?.();
const orb=getOrbC();
if(surg()?.triggerSendBreakthrough)fireSurge(orb.cx,orb.cy,effPreset());
else if(ef?.triggerSendBreakthrough)ef.triggerSendBreakthrough((curStudio()?.polarity||st.polarity)==='dark'?'#0e111a':'#faf9f7',orb.cx,orb.cy,()=>{ef?.clearSurge?.();},580);
}
function bindHost(homeEl,g0){
const fireRail=(exp)=>{
const duplicate=rPend && ga(ui.stage,'data-drawer')===(exp?'open':'closed');
pauseRailStorm();
if(!duplicate)pushRailWave(exp);
};
const kickUsage=()=>{if(!dead&&gen===g0&&!refreshStats())mods.prismCompat?.requestUsageSummary?.(()=>{if(!dead&&gen===g0)refreshStats();});};
kickUsage();for(const ms of[220,620,1400,2600,4200])after(kickUsage,ms);
listen(root,'ag-prism-usage-updated',kickUsage,false);
listen(root,'storage',(ev)=>{if(!ev?.key||String(ev.key).includes('usage'))kickUsage();},false);
const aL=(ev,fn,op)=>listen(homeEl,ev,fn,op),dL=(ev,fn,op)=>listen(doc,ev,fn,op),boxOf=(ev)=>ev?.target?.closest?.(IB_SEL);
aL('pointermove',(ev)=>{if(dead||susp)return;epi?.setPointer?.(ev.clientX,ev.clientY);ef?.setPointer?.(ev.clientX,ev.clientY);elv?.onPointerMove?.(ev);if(Math.hypot(ev.clientX-tx,ev.clientY-ty)>6){tx=ev.clientX;ty=ev.clientY;yld();}},PAS);
aL('pointerdown',()=>!dead&&!susp&&yld(),PAS);
aL('pointerleave',()=>{epi?.setPointer?.(null,null);ef?.setPointer?.(null,null);elv?.onPointerLeave?.();},PAS);
elv?.bindHost?.(homeEl,listen);
aL('input',(ev)=>{const b=boxOf(ev);if(dead||!b)return;noteDraft(b);syncInsp();if(susp)return;yld();ef?.pulseTypingBeat?.(.9);epi?.triggerKey?.(1);egz?.guideComposer?.(b);},true);
aL('compositionend',(ev)=>{const b=boxOf(ev);if(!dead&&b){noteDraft(b);syncInsp();if(!susp)egz?.guideComposer?.(b);}},true);
aL('focusin',(ev)=>{const b=boxOf(ev);if(!b)return;cFoc=true;noteDraft(b);yld();syncFoc(b,true);ef?.setComposerActive?.(true);if(ht.FOCUS_SUBTITLE)setSub(ht.FOCUS_SUBTITLE,0);if(!compF&&!susp&&!navOut){compF=true;if(eo?.getSnapshot?.()?.aiMode==='idle')setM('wake');}if(!susp)egz?.guideComposer?.(b);syncInsp();},true);
aL('focusout',(ev)=>{const b=boxOf(ev);if(!b||(ev.relatedTarget&&b.contains?.(ev.relatedTarget)))return;cFoc=compF=false;syncFoc(b,false);ef?.setComposerActive?.(false);setGaze('typing',null,null);if(!navOut){setM('idle');restSub();}syncInsp();},true);
const onEnter=(ev)=>{if(dead||susp||!ui.hh?.isConnected)return;const t=ev?.target;if(!t||(t!==ui.hh&&!ui.hh.contains?.(t)))return;yld();const b=t.closest?.(IB_SEL)||getIB();if(!b)return;if(ev?.key!=='Enter')return noteDraft(b);if(!ht.isValidHomeEnter?.(doc,b,ev))return;if(!hasDraft(b))return void whip('eye_sweep',1);fireSend(b);};
const onHomeClick=(ev)=>{
if(dead||susp||!ui.hh?.isConnected)return;const t=ev?.target;if(!t||!ui.hh.contains?.(t))return;
const btn=t.closest?.(ht.SEND_SEL);
if(btn){if(btn.disabled||ga(btn,'aria-disabled')==='true')return;const oSt=ga(btn.closest?.('[data-orb-state]'),'data-orb-state');if(oSt==='running'||oSt==='waiting'||oSt==='settling')return;const b=btn.closest?.(IB_SEL)||getIB();if(b&&hasDraft(b))fireSend(b);return;}
const qk=t.closest?.(ht.QUICK_SEL);if(qk&&!qk.closest?.('.ag-br-home-stage-layer'))fireSend(getIB());
};
const addTop=(ev,fn)=>{listen(root,ev,fn,true);dL(ev,fn,true);};
addTop('keydown',(ev)=>{if(!ev._agBrHkd){ev._agBrHkd=1;onEnter(ev);}});
addTop('click',(ev)=>{if(!ev._agBrHcl){ev._agBrHcl=1;onHomeClick(ev);}});
const markNav=(t)=>{if(t?.closest?.(NAV_SEL)&&!t.closest?.(TB_SEL)){lSbClick=nowMs();lastDraftAt=0;return true;}return false;};
dL('click',(ev)=>{if(dead||susp)return;const t=ev?.target;if(markNav(t))return;const tb=t?.closest?.(TB_SEL);if(tb)fireRail(ga(tb,'aria-expanded')!=='true');},true);
listen(root,'ag-borealis-sidebar-toggle',(ev)=>{if(!dead&&!susp)fireRail(!!ev?.detail?.expanded);},false);
dL('pointerdown',(ev)=>{const t=ev?.target;markNav(t);if(popA()&&!epop.contains(t)&&!ui.qb?.contains(t)&&!ui.ob?.contains(t))epop.close();},true);
dL('keydown',(ev)=>{if(ev?.key==='Escape'&&popA())epop.close();},true);
const onReveal=()=>{if(dead||gen!==g0)return;pHid=!!doc?.hidden;if(pHid){elv?.disarm?.();return stopAnims();}elv?.syncMotion?.();ecl?.sync?.(false);egl?.sync?.();refreshStats();schedLay(false,true);};
dL('visibilitychange',onReveal,false);listen(root,'focus',onReveal,false);
if(isFn(root.ResizeObserver)){
const rail=getRail();ui.rr=rail;homeW=0;rCol=getCol();
ro=new root.ResizeObserver((entries)=>{
if(dead||gen!==g0)return;
const col=getCol();if(col!==rCol){rCol=col;return pauseRailStorm();}
if(nowMs()<rCalm)return pauseRailStorm();
let visCh=false,railOnly=entries.length>0;
for(const en of entries){
if(en.target===ui.rr){if(!visSusp&&en.contentRect)ht.syncRailWidth?.(doc,ui,en.contentRect.width||0);continue;}
railOnly=false;
if(en.target===homeEl){const w=en.contentRect?.width||0,h=en.contentRect?.height||0;if(w<=0||h<=0||visSusp){visCh=true;continue;}if(!susp&&w>20&&homeW>20&&Math.abs(w-homeW)>=28)fireRail(w<homeW);if(w>20)homeW=w;}
}
if(visCh){syncVisibility();if(visSusp)return;}
if(visSusp||railOnly)return;
tagAux(homeEl,estRailW());
schedLay(false,true);
});
try{ro.observe(homeEl);const ib=getIB();if(ib)ro.observe(ib);if(ui.wsBar)ro.observe(ui.wsBar);if(rail)ro.observe(rail);}catch{}
}
}
function beginHost(homeEl){
const h=htmlEl(),pa=ga(h,'data-ag-borealis-polarity');
if((pa==='dark'||pa==='light')&&pa!==st.polarity){st.polarity=pa;const ns=curStudio();if(ns?.defaultSkin){skinId=ns.defaultSkin;ht.writeSavedSkin?.(skinId);}}
const g0=++gen,spec=curStudio(),railWidth=estRailW(),railOpen=getCol()!=='1'&&railWidth>120;
pHid=!!doc?.hidden;red=isRed();rCol=getCol();ui.hh=homeEl;
bindTpSurge?.(effPreset);root.__agBrTriggerHomeSend=(b)=>fireSend(b);
sa(homeEl,'data-ag-br-home-ready','1');sa(h,ACT_A,'1');sa(h,PR_A,st.presetId);
return{g0,spec,railOpen,railWidth};
}
const postLay=(homeEl,g0,snap)=>after(()=>{if(!aliveGen(g0))return;tagAux(homeEl,estRailW());schedLay(true,!!snap);},160);
const glLost=()=>Boolean(ui.oc?.getContext?.('webgl2')?.isContextLost?.());
const orbLost=()=>Boolean(!eo||glLost()||(oRdy&&!eo.isReady?.()));
const mkOrbCvs=()=>{ui.oc=mk('canvas','ag-br-home-orb-canvas',{id:'orb','aria-label':'Borealis 3D Velvet Orb'});ui.oc.addEventListener?.('pointerdown',()=>playToy(1.02),PAS);ui.wc=mk('canvas','ag-br-home-whip-canvas');};
const fbPx=(rel)=>`data:image/png;base64,${String(rel).includes('normal')?'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaPj/HwAGggL/s75RMwAAAABJRU5ErkJggg==':'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg=='}`;
const deferIdle=(g0,ms,fn)=>after(()=>{if(!aliveGen(g0))return;const go=()=>{if(aliveGen(g0))fn();};if(isFn(root.requestIdleCallback))root.requestIdleCallback(go,{timeout:140});else go();},ms);
const bootEngines=(g0,spec,recOrb)=>{
if(!ef)after(()=>{if(aliveGen(g0)){initFluid(curStudio()||spec,isRailExp());schedLay(false,susp);}},16);
if(recOrb?orbLost():!eo)deferIdle(g0,recOrb?120:160,()=>{if(recOrb?orbLost():!eo){mountOrb(curStudio()||spec,recOrb);watchOrb(g0);}});
if(!ep)deferIdle(g0,recOrb?200:240,()=>{if(!ep){initProps(curStudio()||spec);schedLay(true,susp);}});
};
const wakeEngines=()=>{
stopWake();
const ok=()=>!dead&&!susp&&isLive()&&!doc?.hidden;
if(!ok())return;
if(ui.od?.style)ui.od.style.opacity=ui.od.style.transform='';
const s3=()=>{wakeRaf3=0;if(ok()&&ep){ep.setSuspended?.(false);pLay();}};
const s2=()=>{wakeRaf2=0;if(!ok())return;if(eo){eo.setSuspended?.(false);setM('idle');pntO();}wakeRaf3=nextFrame(s3);};
wakeRaf1=nextFrame(()=>{wakeRaf1=0;if(!ok())return;ef?.setSuspended?.(false);pushRed();ecl?.sync?.(false);elv?.syncMotion?.();schedLay(false);wakeRaf2=nextFrame(s2);});
};
const wrapBgCtx=(cv)=>{if(!cv||cv._agBrPodW||!isFn(cv.getContext))return;const og=cv.getContext.bind(cv);cv._agBrPodW=1;cv.getContext=function(tp,...a){const c=og(tp,...a);if(tp!=='2d'||!c||c._agBrPodC)return c;c._agBrPodC=1;let fl=0;const oR=isFn(c.fillRect)?c.fillRect.bind(c):null,oF=isFn(c.fill)?c.fill.bind(c):null;if(oR)c.fillRect=function(...x){fl=0;return oR(...x);};if(oF)c.fill=function(...x){fl+=1;if(fl===2&&st.polarity==='light'&&effPreset()==='deep_night'){const pc=curStudio()?.podiumColor;if(pc)c.fillStyle=pc;}return oF(...x);};return c;};};
function initFluid(spec,railOpen){const fE=root.__agPrismBorealisFluidEngine;if(ef||!fE?.createFluidBackdrop||!ui.bg||!ui.sg)return;try{wrapBgCtx(ui.bg);ef=fE.createFluidBackdrop(ui.bg,ui.sg,spec.fluid,false,railOpen,susp);ef?.setPodiumAnchorProvider?.(getPodium);ef?.setPalette?.(spec.fluid,true);ef?.setReducedMotion?.(red);ef?.setSuspended?.(susp);if(susp)paintOnce(ef);}catch{ef=null;}}
function initProps(spec){const pE=root.__agPrismBorealisProps3DEngine,hints=ht.PROP_HINTS||{};if(ep||!pE?.createProps3DStage||!ui.pr||!ui.stage)return;try{const lb=(q)=>q?.label||'陶瓷雕塑';ep=pE.createProps3DStage({canvas:ui.pr,stageEl:ui.stage,initialEnv:spec.propsEnv,getOrbCircle:getOrbC,initialSuspended:susp,interactiveUiSelector:ht.PROPS_UI_SEL,onDragLook(cx,cy,q){setGaze('drag',cx,cy);ef?.setSculptureProximity?.(cx,cy);if(cx!=null&&q)setSub(`极光球正盯着手中 360° 翻滚的「${lb(q)}」，松手感受失重流体阻尼！`,0);else restSub();},onSculptureHover(q){sa(ui.hh,'data-prop-hover',!!q);if(q){setSub(`${lb(q)} · ${hints[q.id]||q.hint||'轻弹失重自转 · 按住 360° 悬浮翻滚把玩'}`,0);if(u.fin(q.screenX)&&u.fin(q.screenY))setGaze('hover',q.screenX,q.screenY);}else{setGaze('hover',null,null);ef?.setSculptureProximity?.(null,null);restSub();}},onSculptureTap(q,x,y){yld();playToy(PROP_PITCH[q?.id]||1.06);eo?.glanceAt?.(x,y,760);ef?.triggerRadialPulse?.(x,y,0.55);setSub(`「${lb(q)}」在失重空间里轻盈旋身，极光球正好奇地瞥向它`,3200);},onOrbGraze(cx,cy,q){playToy(1.32);eo?.triggerPropBump?.(cx,cy);setSub(`${lb(q)} 轻掠极光球安全圈，激起一缕清透张力丝带`,3400);}});ep?.setReducedMotion?.(red);ep?.setSafeLeftInset?.(0,true);if(susp)paintOnce(ep);}catch{ep=null;}}
function mountOrb(spec,rec){
const oE=root.__agPrismBorealisOrbEngine;if(!oE?.createBorealisOrbHost||!ui.oa)return;
try{eo?.destroy?.();}catch{}eo=null;oRdy=false;
if(rec||glLost()){ui.oc?.remove?.();ui.wc?.remove?.();mkOrbCvs();addAll(ui.oa,[ui.oc,ui.wc]);}
if(!eas)eas=ht.createVelvetAssetLoader?.({isAlive:()=>!dead&&!!ui.stage,after:afterAs,markReq(rel){const s=String(rel);if(s.includes('pile'))vReq.pile=true;if(s.includes('normal'))vReq.normal=true;}})||null;
const loadUrl=(rel)=>(!eas?Promise.reject(new Error('no_asset_loader')):!rec?eas.loadAssetUrl(rel):new Promise((res)=>{let ok=0;const t=afterAs(()=>{if(!ok){const u0=fbPx(rel);if(u0){ok=1;res(u0);}}},900);Promise.resolve(eas.loadAssetUrl(rel)).then((ur)=>{if(!ok){ok=1;asTmrs.delete(t);root.clearTimeout?.(t);res(ur);}});}));
try{
eo=oE.createBorealisOrbHost({orbCanvas:ui.oc,whipCanvas:ui.wc,initialSkin:skinId,initialBgHex:spec.baseBg,initialRimTint:spec.rimTint,initialRimStrength:spec.rimStrength,initialSuspended:susp,loadAssetUrl:loadUrl,
onReady(){if(dead||!eo)return;oRdy=true;oHeal=false;const cur=curStudio();red=isRed();eo.setReducedMotion?.(red);if(skinId)setSk(skinId,1,0,0);eo.setBgHex?.(cur.baseBg,true,false);eo.setRimTint?.(cur.rimTint,cur.rimStrength,true);syncWhip();if(!doc?.hidden&&isLive()){if(susp)paintOnce(eo);else pntO();}syncDock();},
onSkinChange:()=>{syncWhip();syncDock();},onTiltChange:(v)=>sa(ui.or,'data-visible',!!v),onRetreatChange:(v)=>sa(ui.hh,'data-retreating',!!v)});
eo?.setReducedMotion?.(red);
}catch{eo=null;}
}
const watchOrb=(g0)=>after(()=>{if(!aliveGen(g0)||doc?.hidden)return;if(eo?.isReady?.()){if(!susp&&eo.getDrawCount?.()===0)wakeEngines();}else if(!oHeal){oHeal=true;mountOrb(curStudio(),true);}},1400);
function mount(homeEl){
if(dead||!homeEl||!resolveStudio||(ui.hh===homeEl&&isLive()))return;
if(cached&&ui.stage){
const{g0,spec,railOpen,railWidth}=beginHost(homeEl);
cached=false;cRdy=true;
sa(ui.stage,'data-env',spec.studioId);sa(ui.stage,'data-drawer',railOpen?'open':'closed');
homeEl.insertBefore(ui.stage,homeEl.firstChild||null);tagAux(homeEl,railWidth);
bindHost(homeEl,g0);visSusp=false;applySusp(false);bootEngines(g0,spec,true);
if(eo&&skinId&&eo.getSkin?.()!==skinId)setSk(skinId,1,0,0);
if(appPr!==effPreset()||appPol!==st.polarity){ecl?.syncPresetDefault?.(spec.defaultClockShape,true);applyStudio(true,false);}
else{pushRed();syncWhip();syncDock(true);epi?.snapRest?.();}
ecl?.sync?.(false);egl?.sync?.();schedLay(true,susp);
if(!susp){elv?.onHomeEnter?.(true);setSub(dSub(),elv?0:4200,true);}
watchOrb(g0);return postLay(homeEl,g0,0);
}
if(ui.stage)unmount();
const{g0,spec,railOpen,railWidth}=beginHost(homeEl);
appPr=effPreset();appPol=st.polarity;
ui.stage=mk('section','ag-br-home-stage-layer',{'data-testid':'borealis-home-stage','data-env':spec.studioId,'data-drawer':railOpen?'open':'closed'});
ui.bg=mk('canvas','ag-br-home-bg-canvas',{id:'fluidBgCanvas'});
ui.sg=mk('canvas','ag-br-home-surge-canvas');ui.pr=mk('canvas','ag-br-home-props-canvas');
addAll(ui.stage,[ui.bg,ui.sg,ui.pr]);
const rd=()=>red,sp=()=>susp;
ejl=ht.createHomeRailJellyController?.(doc,{getStage:()=>ui.stage,isReduced:rd,isSuspended:sp,onSettled(){schedLay(false);}})||null;
if(ejl?.el)ui.stage.appendChild(ejl.el);
egz=ht.createOrbGazeController?.({applyTarget:(x,y)=>eo?.setExternalLookTarget?.(x,y)})||null;
const titleEl=mk('h1','ag-br-home-title',{'aria-label':'Make it real'}),hLv=mods.homeLiving,tOpt={getSpec:curStudio,isSuspended:sp,isReduced:rd,onFlip(t,i,m){yld();schedLay();if(m)elv?.onTitleFlip?.();}};
epi=hLv?.createLivingTitleController?.(doc,titleEl,tOpt)||hh.createWingPianoController?.(doc,titleEl,tOpt)||null;
elv=hLv?.createHomeLivingController?.(doc,{getPreset:effPreset,getOrbC,isBusy:()=>!!(cFoc||popA()||navOut),isFocused:()=>cFoc,isSuspended:sp,isReduced:rd,setGaze,getOrb:()=>eo,setSub,getTitleCtrl:()=>epi,sendSel:ht.SEND_SEL})||null;
ui.os=mk('span','ag-br-home-orb-slot',{'data-testid':'borealis-home-orb'});
mkOrbCvs();
ui.or=mk('button','ag-br-orb-reset-btn',{type:'button','data-visible':'false','aria-label':'Reset orb orientation'},'↺ 回正');
bindMag(ui.or,5);
onClk(ui.or,(ev)=>{ev.stopPropagation();playToy(0.86);eo?.resetOrientation?.();if(susp)paintOnce(eo);sa(ui.or,'data-visible','false');setSub('3D 丝绒极光球已轻盈回正');});
ui.oa=addAll(mk('span','ag-br-orb-anchor'),[ui.oc,ui.wc]);
ui.od=addAll(mk('span','ag-br-orb-drop'),[ui.oa,ui.or]);
ui.os.appendChild(ui.od);
const heroRow=addAll(mk('div','ag-br-home-hero'),[titleEl,ui.os]);
ui.sb=mk('p','ag-br-home-subtitle');ui.sw=addAll(mk('div','ag-br-home-subtitle-wrap',{'data-idle':'true'}),[ui.sb]);
ecl=ht.createClockController?.(doc,{isReduced:rd,isSuspended:sp,after,onInteract(r,m,msg){yld();playToy(m?1.16:0.84);if(r){ef?.triggerRadialPulse?.(r.left+r.width*0.5,r.top+r.height*0.5,m?0.85:0.65);if(m)ef?.pulseTypingBeat?.(0.5);}if(m)ep?.gentleLiftAll?.(0.7);setSub(msg);}})||null;
ecl?.syncPresetDefault?.(spec.defaultClockShape,true);
egl=ht.createGlanceRowController?.(doc,{isReduced:rd,isSuspended:sp,onJump(){lSbClick=nowMs();lastDraftAt=0;}})||null;
eis=ht.createInspirationRowController?.(doc,{isDisabled:isOff,onSelect(def){const box=getIB();yld();root.__agBrAudio?.play?.('tap');if(box&&ht.writeComposerDraft?.(doc,box,def.promptSeed)){cFoc=true;noteDraft(box);syncFoc(box,true);ef?.setComposerActive?.(true);egz?.guideComposer?.(box);}ep?.gentleLiftAll?.(1.4);whip('poke_snap',{p:[0.15,-0.25,0.94],strength:1.05});ef?.pulseTypingBeat?.(0.85);epi?.triggerKey?.(1);setSub('已填入起步灵感，可直接补充细节或回车发送',3600);syncInsp();},onRefresh(){playToy(1.18);yld();setSub('已换一批工作区起手灵感',2600);}})||null;
addAll(ui.stage,[heroRow,ui.sw,ecl?.el,egl?.el,eis?.el,buildBar()].filter(Boolean));
homeEl.insertBefore(ui.stage,homeEl.firstChild||null);tagAux(homeEl,railWidth);
if(isFn(mods.createHomeStatsPopoversController)){try{epop=mods.createHomeStatsPopoversController(doc,{hostEl:ui.stage,getStageCenterX:()=>{const sr=rect(ui.stage);return sr&&sr.width>10?sr.left+sr.width*0.5:vw()*0.5;},isReducedMotion:isOff,onStateChange:()=>syncDock()});}catch{epop=null;}}
bootEngines(g0,spec,false);
eth=ht.createIdleTheaterController?.(doc,{isSuspended:sp,isReduced:rd,isBusy:()=>!!(cFoc||popA()||navOut),spinSculpture:(idx)=>ep?.triggerShowcaseSpin?.(idx)||null,orbLookAt:(x,y)=>setGaze('idle',x,y),orbHappy:()=>eo?.setExpression?.('happy',false),sweepTitle:(a,d)=>epi?.triggerSweep?.(a,d),orbRibbonFlourish:()=>{whip('pet_ribbon',false);whip('eye_sweep',1);}})||null;
bindHost(homeEl,g0);pushRed();epi?.snapRest?.();syncDock();
eit=ht.createHomeIntroController?.(doc,{getStage:()=>ui.stage,getOrbDrop:()=>ui.od,setFluidIntro:(s)=>ef?.setIntroState?.(s),setPianoIntro:(t,ez)=>epi?.setIntroAt?.(t,ez),clearPianoIntro:()=>epi?.clearIntro?.(),getComposerEls:()=>[getIB(),ui.wsBar,ui.sw].filter(Boolean),getChromeEls:()=>[ui.br,ecl?.el,egl?.el].filter(Boolean),isReduced:rd,isSuspended:sp,onComposerReady:()=>{cRdy=true;syncInsp();},onDone:()=>{cRdy=true;syncLay();}})||null;
if(eit)eit.start();else{cRdy=true;syncInsp();}
if(!susp){elv?.onHomeEnter?.(false);setSub(dSub(),elv?0:5200);}
postLay(homeEl,g0,1);
}
const shakeStudio=()=>{if(dead||red||susp||!isLive())return;ep?.gentleLiftAll?.(1.45);ep?.triggerShowcaseSpin?.();const o=getOrbC();ef?.triggerRadialPulse?.(o.cx,o.cy,0.72);};
function applyStudio(instant,changed){
const s=curStudio();if(!s)return;
appPr=effPreset();appPol=st.polarity;syncAttrs(s);const snap=!!(instant||susp||red);
eo?.setBgHex?.(s.baseBg,snap,!snap);eo?.setRimTint?.(s.rimTint,s.rimStrength,snap);syncWhip();
(ep?.setStudioEnv||ep?.setEnv)?.call(ep,s.propsEnv,snap);
if(snap){if(changed&&vtSusp&&!red)pendShake=true;ef?.setPalette?.(s.fluid,true);schedLay(false,susp);}
else{if(changed)shakeStudio();ef?.transitionToStudio?.(s.fluid,false,syncLay);}
epi?.snapRest?.();if(!snap)epi?.triggerSweep?.(0.72,0.85);syncDock(instant);
}
const syncStudioSkin=(s,persist,snap)=>{if(!s?.defaultSkin)return;skinId=s.defaultSkin;if(persist)ht.writeSavedSkin?.(skinId);setSk(skinId,snap||isOff(),persist,0);};
// Commit both inputs before touching the engines.
function syncStudio(p,nextId){
const pid=normPreset(nextId),np=p==='light'?'light':'dark';
if(!PRESET_SPECS[pid])return;
const changed=pid!==st.presetId,polChanged=np!==st.polarity;
if(!changed&&!polChanged)return;
st.presetId=pid;st.polarity=np;
const s=curStudio(),live=!!ui.stage&&!cached;
if(changed||(polChanged&&np==='dark'))syncStudioSkin(s,true,!live);
ecl?.syncPresetDefault?.(s.defaultClockShape,!live);
if(live){applyStudio(false,true);if(changed){elv?.onStudioSwitch?.();if(!cFoc&&!susp)restSub();}}
}
const setPreset=id=>syncStudio(st.polarity,id),setPolarity=p=>syncStudio(p,effPreset());
function applySusp(clearSurge){
const next=!!(extSusp||visSusp||vtSusp),wasH=pHid;pHid=!!doc?.hidden;
if(next===susp){if(next&&!visSusp&&!vtSusp&&!pHid&&isLive()&&(wasH||eo?.getDrawCount?.()===0||ep?.getDrawCount?.()===0))snapFrames();return;}
susp=next;
if(susp){stopWake();for(const x of[eo,ep,ef])x?.setSuspended?.(true);stopAnims();epi?.stop?.();ecl?.stopRaf?.();elv?.disarm?.();if(clearSurge)surg()?.clear?.();}
else wakeEngines();
}
function setVtSusp(flag){
if(dead)return;
if(vtTimer){asTmrs.delete(vtTimer);root.clearTimeout?.(vtTimer);vtTimer=0;}
const nx=!!flag;
if(nx)vtTimer=afterAs(()=>{vtTimer=0;setVtSusp(false);},1200);
if(vtSusp===nx)return;
vtSusp=nx;applySusp(false);
if(!nx&&pendShake){pendShake=false;if(!dead&&!red&&!susp&&isLive()){shakeStudio();epi?.triggerSweep?.(0.72,0.85);}}
}
const onVtP=()=>setVtSusp(true),onVtR=()=>setVtSusp(false);
for(const t of(doc&&doc!==root?[root,doc]:[root])){if(t?.addEventListener){t.addEventListener('ag-br:vt-pause',onVtP,false);vtLsns.push([t,'ag-br:vt-pause',onVtP]);t.addEventListener('ag-br:vt-resume',onVtR,false);vtLsns.push([t,'ag-br:vt-resume',onVtR]);}}
function fireLeaveFallback(){
const now=nowMs(),hasCv=!!qs(doc,CV_SEL),hasIntent=lastDraftAt>0&&now-lastDraftAt<3500,navGuard=now-lSbClick<3500;
if(wasAct){
leftHomeAt=now;wasAct=false;
if(!hasCv&&hasIntent&&!navGuard)for(const ms of[120,450])afterAs(()=>{const h0=qs(doc,'.agy-home');if(leftHomeAt>0&&(!h0||!ht.isHomeVis?.(h0))&&qs(doc,CV_SEL))fireLeaveFallback();},ms);
}
if(!hasCv||!hasIntent||navGuard||!(leftHomeAt>0&&now-leftHomeAt<=900)||red||extSusp||now-sAt<1800||surg()?.isActive?.())return;
leftHomeAt=0;lastDraftAt=0;sAt=now;root.__agPrismBorealisLastHomeSendAt=now;
const o=lOrb||getOrbC();fireSurge(o.cx,o.cy,effPreset());
}
const maybeBloom=(fromConv)=>{if(fromConv&&!red&&!susp)nextFrame(()=>{if(!dead&&isLive()&&!susp){setM('wake');epi?.triggerSweep?.(0.68,0.72);}});};
function syncVisibility(){
if(dead)return;
bindTpSurge?.(effPreset);
const html=htmlEl(),homeEl=qs(doc,'.agy-home');
if(!homeEl){fireLeaveFallback();lConv=!!qs(doc,CV_SEL);if(ui.stage&&!cached)parkStage();return;}
if(hasHole(doc)){wasAct=false;leftHomeAt=0;if(ui.stage&&!cached)parkStage();return;}
if(homeEl!==ui.hh&&root.location?.pathname==='/'&&!homeEl.hidden&&ga(homeEl,'aria-hidden')!=='true'&&!qs(doc,CV_SEL))sa(html,ACT_A,'1');
if(!(ht.isHomeVis?ht.isHomeVis(homeEl):true)){
fireLeaveFallback();lConv=!!qs(doc,CV_SEL);
if(!visSusp||ga(html,ACT_A)==='1'){visSusp=true;ra(html,ACT_A);ht.clearHomeAuxDom?.(ui);}
applySusp(false);return;
}
const wasV=visSusp,fromConv=lConv;visSusp=false;lConv=false;leftHomeAt=0;
if(ui.hh!==homeEl||!isLive()){if(!cached)applySusp(false);mount(homeEl);maybeBloom(fromConv);}
else{
if(ga(html,ACT_A)!=='1')sa(html,ACT_A,'1');
pushRed();
const col=getCol();if(col!==rCol){rCol=col;pauseRailStorm();}
const r=getRail();if(r!==ui.rr&&ro){if(ui.rr)ro.unobserve?.(ui.rr);ui.rr=r;if(r)ro.observe(r);}
if(wasV){
applySusp(false);bootEngines(gen,curStudio(),true);
if(eo&&skinId&&eo.getSkin?.()!==skinId)setSk(skinId,1,0,0);
if(appPr!==effPreset()||appPol!==st.polarity)applyStudio(true,false);else{epi?.snapRest?.();syncDock(true);}
ecl?.sync?.(false);
}
refreshStats();egl?.sync?.();
if(wasV){tagAux(homeEl,estRailW());schedLay(true,susp);maybeBloom(fromConv);}
else if(nowMs()>=rCalm){tagAux(homeEl,estRailW());schedLay(false,false);}
}
wasAct=true;root.__agPrismBorealisLastHomeActiveAt=nowMs();
}
function setReducedMotion(f){extRed=!!f;pushRed();if(red){stopAnims();epi?.snapRest?.();surg()?.clear?.();}}
function setSuspended(f){extSusp=!!f;applySusp(!!f);}
const warmV=(n)=>{const b=root.__agPrismBorealisAssetBridge;if(!b?.loadAssetObjectUrl)return n<2&&afterAs(()=>warmV(n+1),600);for(const f of['velvet_micro_pile_2k.webp','velvet_micro_normal_2k.webp']){try{Promise.resolve(b.loadAssetObjectUrl(f,'borealis')).catch(()=>!n&&afterAs(()=>warmV(1),800));}catch{}}};
afterAs(()=>warmV(0),450);
return{
syncVisibility,syncStudio,setPreset,setPolarity,setReducedMotion,setSuspended,
isHomeVisible:()=>!!(ui.hh&&!visSusp),
setOrbSkin:(sid,opts)=>{skinId=sid||'classic';ht.writeSavedSkin?.(skinId);const res=eo?.setSkin?.(skinId,opts)||skinId;syncWhip();if(susp)paintOnce(eo);syncDock();return res;},
pokeOrb:()=>{playToy(1.02);return whip('poke_snap');},triggerOrbAction:(n)=>eo?.playAction?.(n)||false,
triggerPropSpin:(i)=>ep?.triggerShowcaseSpin?.(i)||null,triggerIdleBeat:(i)=>eth?.triggerIdleBeat?.(i)||null,
triggerPianoKeyRipple:(a)=>epi?.triggerKey?.(a),playIntro:()=>eit?.start?.(),triggerRailPushWave:pushRailWave,
playReturnBloom(){if(dead||susp||red)return;navOut=false;egz?.setLocked?.(false);setSub(dSub(),elv?0:4200,true);setM('wake');eo?.setExpression?.('happy',false);ef?.playReturnBloom?.(370);ep?.playReturnBloom?.();epi?.triggerSweep?.(0.7,0.74);ef?.pulseTypingBeat?.(0.5);syncInsp();},
openStatsPopover:(k)=>epop?.open?.(k),
getDebugState(){
const os=eo?.getSnapshot?.()||null,sp=curStudio(),th=eth?.getStats?.()||{beatCount:0,lastLabel:null},cs=ecl?.getState?.()||{shape:'Cookie7Sided',analog:false};
return{mounted:isLive(),cached,homeVisible:!!(ui.hh&&!visSusp),presetId:effPreset(),studioEnv:sp?.studioId||null,polarity:sp?.polarity||st.polarity,suspended:susp,vtSuspended:vtSusp,reducedMotion:red,backdropEngine:ef?'fluid-1d-verbatim':'none',backdropDraws:ef?.getDrawCount?.()??0,wingCharCount:epi?.getCount?.()??0,activeStatsPopover:popA(),clockShape:cs.shape,clockAnalog:cs.analog,intro:eit?.getState?.()||{done:true,active:false,durationMs:800},inspireCount:eis?.getCount?.()??0,inspireVisible:!!eis?.isVisible?.(),inspirePage:eis?.getPage?.()??0,glance:egl?.getState?.()||null,gazeSource:egz?.getActiveSource?.()||null,railJelly:ejl?.getStats?.()||null,idleTheater:th,living:elv?.getState?.()||null,whipTintRgb:whipRgb,homeSurge:surg()?.getDebugState?.()||null,orb:eo?{engine:'v7-verbatim',ready:!!eo.isReady?.(),skinId:eo.getSkin?.()||skinId,glError:os?os.glError:0,drawCount:eo.getDrawCount?.()??0,suspended:!!eo.isSuspended?.(),velvetAssetsRequested:{...vReq},snapshot:os}:null,props:ep?{engine:'r21-three-verbatim',webgl2:true,glError:ep.getGlError?.()??0,drawCount:ep.getDrawCount?.()??0,suspended:!!ep.isSuspended?.(),sculptures:ep.getSnapshots?.()||[]}:null};
},
destroy(){if(dead)return;dead=true;vtSusp=false;if(vtTimer){asTmrs.delete(vtTimer);root.clearTimeout?.(vtTimer);vtTimer=0;}for(const[t,ev,fn]of vtLsns){try{t?.removeEventListener?.(ev,fn,false);}catch{}}vtLsns=[];unmount();surg()?.destroy?.();try{delete root.__agPrismBorealisHomeSurge;delete root.__agPrismBorealisLastHomeActiveAt;delete root.__agBrTriggerHomeSend;}catch{}},
};
}
mods.homeStage={createHomeStageController,PRESET_IDS:mods.homeHelpers?.PRESET_IDS||['terracotta','lilac_mint','porcelain','deep_night']};
})(typeof window!=='undefined'?window:globalThis);
