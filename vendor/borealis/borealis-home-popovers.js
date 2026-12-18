(function(root){
'use strict';
if(!root)return;
const mods=(root.__agPrismBorealisModules=root.__agPrismBorealisModules||{});
const OWNED='data-ag-prism-theme-pack-owned',HOLE_SEL='[data-has-browser-hole="true"],[data-has-drawer-browser-hole="true"]',MAIN_HOLE_SEL='[data-has-browser-hole="true"]',fin=Number.isFinite;
const T=(s)=>`[data-testid="${s}"]`,Ts=(...ks)=>ks.map(T).join(','),isFn=(x)=>typeof x==='function',tr=(v)=>String(v||'').trim(),qs=(n,s)=>n?.querySelector?.(s)||null,qsa=(n,s)=>n?.querySelectorAll?.(s)||[];
const sa=(n,k,v)=>n?.setAttribute?.(k,String(v)),ga=(n,k)=>n?.getAttribute?.(k)||'',ra=(n,k)=>n?.removeAttribute?.(k);
const sp=(n,k,v)=>n?.style?.setProperty?.(k,String(v)),rect=(n)=>n?.getBoundingClientRect?.()||null;
const clamp=(v,lo,hi)=>(v<lo?lo:v>hi?hi:v),pnow=()=>root.performance?.now?.()??Date.now();
const rAF=(fn)=>(isFn(root.requestAnimationFrame)?root.requestAnimationFrame(fn):0),cAF=(id)=>{if(id)root.cancelAnimationFrame?.(id);};
const fx=(v,d=2)=>Number(v).toFixed(d),sT=(n,v)=>{if(n)n.textContent=v;return n;};
const addAll=(p,ks)=>{for(const k of ks)p.appendChild(k);return p;};
const mkNode=(doc,t,c,a,txt)=>{const n=doc.createElement(t);if(c)n.className=c;sa(n,OWNED,'1');if(a)for(const[k,v]of Object.entries(a))sa(n,k,v);if(txt!=null)n.textContent=txt;return n;};
const hasH=(n)=>ga(n,'data-has-browser-hole')==='true'||ga(n,'data-has-drawer-browser-hole')==='true';
const hasHole=(d)=>Boolean(d&&(hasH(d.documentElement)||hasH(d.body)||qs(d,HOLE_SEL)));
const hasMainHole=(d)=>Boolean(d&&(ga(d.documentElement,'data-has-browser-hole')==='true'||ga(d.body,'data-has-browser-hole')==='true'||qs(d,MAIN_HOLE_SEL)));
const isMOff=(d)=>{const h=d?.documentElement;return Boolean(h&&(ga(h,'data-ag-borealis-motion')==='off'||ga(h,'data-ag-cs-motion')==='off'||ga(h,'data-ag-cs-perf-mode')==='performance'));};
const bindTpSurge=(getP)=>{const tp=root.__agPrismThemePack;if(tp&&!tp.getHomeSurgeState){tp.getHomeSurgeState=()=>mods.homeSurge?.getDebugState?.()||null;tp.triggerHomeSurge=(m,x,y,p,o)=>{const pr=p||getP?.();return m==='return'?mods.homeSurge?.playReturnBloom?.(pr,{x,y,...(o||{})}):mods.homeSurge?.triggerSendBreakthrough?.(x,y,pr,o);};}};
const u={OWNED,fin,T,qs,qsa,sa,ga,ra,sp,rect,clamp,pnow,rAF,cAF,fx,sT,addAll,mkNode,hasH,hasHole,hasMainHole,isMOff,bindTpSurge};
const PERIOD_LABELS={'7d':'近 7 天','30d':'近 30 天','26w':'近 26 周'},P_ORD=['7d','30d','26w'],WK_S=['周一','周二','周三','周四','周五','周六','周日'],SLOTS=['晨间','午后','傍晚','夜间'],W5_MS=18e6;
const Q_CL_RE=/claude|anthropic|gpt|openai|codex|o[134]-/i,Q_GM_RE=/gemini|google|neon|carbon|hydrogen|argon|helium|flash|orchestrator|wtu/i;
const isoDateOffset=(dAgo,bMs)=>{const d=new Date((bMs??Date.now())-dAgo*864e5);return{iso:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,label:`${d.getMonth()+1}月${d.getDate()}日`,dowMon0:(d.getDay()+6)%7};};
const formatTok=(n)=>mods.prismCompat?.formatCompactTokens?.(n)||(!fin(n)||n<=0?'0':String(Math.round(n)));
const poolStatusLabel=(p)=>(p==null?'等待同步':p>=50?'充裕':p>=20?'适中':'偏紧');
const parseResetMsRaw=(r)=>(typeof r==='number'&&fin(r)?(r>1e11?r:r*1e3):typeof r==='string'&&r.trim()?(fin(Date.parse(r))?Date.parse(r):NaN):NaN);
function parseEtaMs(s){
const t=tr(s);if(!t)return NaN;
let tot=0,hit=0;
for(const[re,m]of[[/(\d+)\s*d/i,864e5],[/(\d+)\s*h/i,36e5],[/(\d+)\s*m/i,6e4]]){const x=re.exec(t);if(x){tot+=+x[1]*m;hit=1;}}
return hit?tot:NaN;
}
function resolve5hCountdownRatio(_k,q,h5){
if(!q||h5==null)return{r:0,ok:false};
const rr=parseResetMsRaw(q.resetAt5h??q.resetMs5h??q.resetAt),rm=fin(rr)?Math.max(0,rr-Date.now()):parseEtaMs(q.eta5h);
return fin(rm)?{r:clamp(rm/W5_MS,0,1),ok:true}:{r:0,ok:false};
}
function readPoolModels(kind,usage){
const out=[],seen=new Set(),rx=kind==='partner'?Q_CL_RE:Q_GM_RE,alt=kind==='partner'?Q_GM_RE:Q_CL_RE;
const push=(v)=>{const s=tr(typeof v==='string'?v:(v?.displayName||v?.label||v?.name||v?.id));if(!s||s.length>42||/^(?:5h|weekly|quota|shared|pool|default|other)$/i.test(s))return;const k=s.toLowerCase();if(!seen.has(k)&&out.length<4){seen.add(k);out.push(s);}};
let sn=null;try{sn=root.__agPrismTelemetry?.getLatestSnapshot?.()||null;}catch{}
if(!sn?.groups?.length&&isFn(root.__agPrismMetricsLast?.values)){let at0=-1;try{for(const e of root.__agPrismMetricsLast.values()){const s=e&&typeof e==='object'?(e.snap||e):null;if(s?.groups?.length&&+(e.at||s.at||0)>=at0){at0=+(e.at||s.at||0);sn=s;}}}catch{}}
const cls=(g)=>{let k='';try{k=String(root.__agCsUsageCore?.quotaGroupKind?.(g)||'').toLowerCase();}catch{}if(k==='claude'||k==='partner'||k==='gpt')return'partner';if(k==='gemini')return'gemini';const t=[g?.id,g?.groupId,g?.name,g?.label,g?.displayName,g?.description].filter(Boolean).join(' ');return Q_CL_RE.test(t)?'partner':Q_GM_RE.test(t)?'gemini':'other';};
if(Array.isArray(sn?.groups))for(const g of sn.groups){if(cls(g)!==kind)continue;const ls=g.models||g.modelNames||g.modelIds||g.items;if(Array.isArray(ls))for(const m of ls)push(m);if(!out.length&&Array.isArray(sn.models))for(const m of sn.models)if(cls(m)===kind||(g.id&&m?.groupId===g.id))push(m);const gn=g.displayName||g.label||g.name;if(!out.length&&gn&&!/共享池|shared\s*pool/i.test(String(gn)))push(gn);}
if(!out.length&&Array.isArray(usage?.models))for(const m of usage.models){const nm=tr(m?.name||m?.id);if(nm&&rx.test(nm)&&!alt.test(nm))push(nm);}
return out.length?out:(kind==='partner'?['Claude','GPT']:['Gemini','Orchestrator']);
}
function buildHeatmapSpecs(period,nowMs){
const today=isoDateOffset(0,nowMs),cells=[];
const push=(col,row,d,wd,slot=-1,inWin=true)=>{
if(d<0)return cells.push({col,row,iso:'',lbl:WK_S[row]||'',fut:true,slot,inWin:false});
const i=isoDateOffset(d,nowMs),lbl=slot>=0?`${i.label} · ${SLOTS[slot]}`:(wd?`${i.label} · ${WK_S[wd===1?i.dowMon0:row]}`:i.label);
cells.push({col,row,iso:i.iso,lbl,fut:false,slot,inWin});
};
if(period==='7d'){for(let r=0;r<4;r+=1)for(let c=0;c<7;c+=1)push(c,r,6-c,0,r,true);return{cols:7,rows:4,waveStepMs:24,cells};}
if(period==='26w'){for(let r=0;r<7;r+=1)for(let c=0;c<26;c+=1)push(c,r,(25-c)*7+(today.dowMon0-r),2,-1,true);return{cols:26,rows:7,waveStepMs:9,cells};}
for(let r=0;r<5;r+=1)for(let c=0;c<10;c+=1){const d=49-(c*5+r);push(c,r,d,0,-1,d<30);}
return{cols:10,rows:5,waveStepMs:16,cells};
}
function createHomeStatsPopoversController(doc,opts={}){
const eng=root.__agPrismBorealisFluidEngine;
if(!isFn(eng?.createHomeV4StatsPopovers)||!opts.hostEl)return null;
let dead=false,act=null,dGuard=false,pIdx=1,lQSig='';
const lsns=[],tmrs=new Set(),qRafs=[],vw=()=>Number(root.innerWidth)||1280;
const isCap=()=>Boolean(opts.isCaptureMode?.()||isMOff(doc)||ga(doc?.documentElement,'data-ag-borealis-motion')==='reduced');
const noAnim=()=>Boolean(opts.isReducedMotion?.()||isCap());
const clrQ=()=>{while(qRafs.length)cAF(qRafs.pop());};
const addL=(t,ev,fn,cap)=>{if(t?.addEventListener){t.addEventListener(ev,fn,cap);lsns.push([t,ev,fn,cap]);}};
const later=(fn,ms)=>{if(!isFn(root.setTimeout))return;const id=root.setTimeout(()=>{tmrs.delete(id);if(!dead)fn();},ms);tmrs.add(id);};
const rollNum=(el,val,dir,inst)=>{
if(!el)return;
const prev=el.dataset?.rollVal??el.textContent??'';
if(el.dataset)el.dataset.rollVal=val;
if(inst||noAnim()||!prev||prev===val||!isFn(doc?.createElement)){el.textContent=val;return;}
el.replaceChildren?.();
el.appendChild(addAll(mkNode(doc,'span','hv4-roll-slot',{'data-dir':dir<0?-1:1}),[mkNode(doc,'span','hv4-roll-out',null,prev),mkNode(doc,'span','hv4-roll-in',null,val)]));
later(()=>{if(el.dataset?.rollVal===val)el.textContent=val;},340);
};
const blurSwap=(el,val,dir,inst)=>{
if(!el)return;
const prev=el.textContent||'';el.textContent=val;
if(inst||noAnim()||!prev||prev===val||!isFn(el.animate))return;
try{el.animate([{opacity:.25,transform:`translate3d(0,${dir<0?-4:4}px,0)`},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:220,easing:'cubic-bezier(0.2,0,0,1)'});}catch{}
};
const animPct=(el,tg,dur=540)=>{
if(!el)return;
const finT=`${tg}%`;
if(noAnim()||!isFn(root.requestAnimationFrame)){el.textContent=finT;if(el.dataset)el.dataset.rollVal=finT;return;}
const t0=pnow(),fr=Math.max(0,tg-36);
const step=(now)=>{if(dead)return;const u0=clamp((now-t0)/dur,0,1);el.textContent=`${Math.round(fr+(tg-fr)*(1-Math.pow(1-u0,3)))}%`;if(u0<1)qRafs.push(rAF(step));else{if(el.dataset)el.dataset.rollVal=finT;el.textContent=finT;}};
qRafs.push(rAF(step));
};
const raw=eng.createHomeV4StatsPopovers({
hostEl:opts.hostEl,getStageCenterX:isFn(opts.getStageCenterX)?opts.getStageCenterX:()=>vw()*0.5,
isReducedMotion:isFn(opts.isReducedMotion)?opts.isReducedMotion:()=>false,
isCaptureMode:()=>Boolean(dGuard||isCap()),
onRequestClose(){close();opts.onStateChange?.(null);},
});
const qDock=qs(opts.hostEl,'.hv4-island-stack.is-quotas'),oDock=qs(opts.hostEl,'.hv4-island-stack.is-overview');
const tipEl=qs(opts.hostEl,'.hv4-island-tooltip'),tipT=qs(tipEl,'.hv4-island-tooltip-title'),tipS=qs(tipEl,'.hv4-island-tooltip-sub');
for(const n of[qDock,oDock,tipEl])sa(n,OWNED,'1');
let tKey='',tW=168,tH=42,tRaf=0,tAnc=null,tTop=0;
const posTip=(x,y)=>{tipEl.style.left=`${fx(clamp(x,tW*0.5+12,vw()-tW*0.5-12),1)}px`;tipEl.style.top=`${fx(Math.max(tH+14,y-12),1)}px`;};
function showTip(title,sub,x,y){
if(!tipEl||dead)return;
const k=`${title||''}\0${sub||''}`,chg=k!==tKey;
if(chg){tKey=k;sT(tipT,title||'');sT(tipS,sub||'');}
sa(tipEl,'data-visible','true');posTip(x,y);
if(chg&&isFn(root.requestAnimationFrame)){cAF(tRaf);tRaf=rAF(()=>{tRaf=0;if(dead||!tipEl||ga(tipEl,'data-visible')!=='true')return;const r=rect(tipEl);if(r&&r.width>20){const nw=Math.max(r.width,148),nh=r.height||42;if(Math.abs(nw-tW)>2||Math.abs(nh-tH)>2){tW=nw;tH=nh;posTip(x,y);}}});}
}
const hideTip=()=>{cAF(tRaf);tRaf=0;tAnc=null;sa(tipEl,'data-visible','false');};
function bindTip(dk){
if(!dk)return;
const hit=(t)=>t?.closest?.('.hv4-m3e-wavy-bar,.hv4-pixel-dot')||null,stp=(ev)=>{ev.stopImmediatePropagation?.();ev.stopPropagation?.();};
const onS=(ev,ck)=>{const el=hit(ev?.target);if(!el)return;stp(ev);const ti=ga(el,'data-real-tip-title'),sb=ga(el,'data-real-tip-sub');if(!ti&&!sb)return hideTip();const hasX=ev&&typeof ev.clientX==='number'&&ev.clientX>0;let r=null;if(el!==tAnc||!hasX){r=rect(el);tAnc=el;tTop=r?r.top:(ev?.clientY||200);}const cx=hasX?ev.clientX:(r?r.left+r.width*0.5:vw()*0.5);showTip(ti,sb,cx,tTop);if(ck&&el.classList?.contains?.('hv4-m3e-wavy-bar')){sa(el,'data-tapped','true');later(()=>ra(el,'data-tapped'),240);}};
const onO=(ev)=>{if(!hit(ev?.target))return;stp(ev);hideTip();};
for(const e of'pointerenter pointerover pointermove focus focusin'.split(' '))addL(dk,e,(ev)=>onS(ev,false),true);
addL(dk,'click',(ev)=>onS(ev,true),true);
for(const e of'pointerleave pointerout blur focusout'.split(' '))addL(dk,e,onO,true);
}
bindTip(qDock);bindTip(oDock);
function syncGeom(){
// Opening always measures the current stage, including after a parked Home returns.
if(dead || !act)return;
raw.syncPosition?.();
const sr=rect(opts.hostEl);if(!sr||sr.width<120)return;
const cx=`${fx(sr.left+sr.width*0.5,1)}px`,w=`${Math.min(692,Math.max(280,Math.floor(sr.width-28)))}px`;
for(const d of[qDock,oDock])if(d){d.style.left=cx;d.style.width=w;}
}
const toPct=(v)=>(v!=null&&fin(Number(v))?`${clamp(Number(v),0,100)}%`:'0%');
function hydrateQuotas(anim=false){
if(!qDock||dead)return;
clrQ();
const quotas=mods.prismCompat?.readLiveQuotas?.(null)||{gemini:null,partner:null},usage=mods.prismCompat?.readRealUsageBreakdown?.()||null;
const gM=readPoolModels('gemini',usage),pM=readPoolModels('partner',usage);
const visible=act==='quotas';
const lm=visible&&qs(qDock,'.hv4-island-live-meta span:last-child');
if(lm)lm.textContent=(quotas.gemini||quotas.partner)?'5h / 周双窗 · 实时同步':'5h / 周双窗 · 等待配额快照';
const cards=visible?qsa(qDock,'.hv4-island-card.is-pool'):[],specs=[['gemini','Gemini 共享池',quotas.gemini,gM,'cobalt'],['partner','Claude / GPT 共享池',quotas.partner,pM,'sage']];
const snap={updatedAt:Date.now(),hasLive:Boolean(quotas.gemini||quotas.partner),gemini:null,partner:null},aB=[];
for(let i=0;i<specs.length;i+=1){
const card=cards[i],[key,title,q,names,tone]=specs[i];
const h5=q&&q.pct5h!=null?clamp(Number(q.pct5h),0,100):null,wk=q&&q.pctWeek!=null?clamp(Number(q.pctWeek),0,100):null,stL=poolStatusLabel(h5!=null?h5:wk);
if(q)snap[key]={label:title,status:stL,pct:q.pct??(h5!=null?h5:wk),pct5h:h5,eta5h:q.eta5h||'',resetMs5h:q.resetMs5h??null,pctWeek:wk,etaWeek:q.etaWeek||'',resetMsWeek:q.resetMsWeek??null,models:names.slice()};
// The account panel and Home subtitle consume the snapshot even when closed.
if(!card)continue;
const setT=(sel,txt)=>{const n=qs(card,sel);if(n)n.textContent=txt;return n;};
setT('.hv4-pool-name',title);setT('.hv4-pool-status span:last-child',stL);
setT('.hv4-pool-reset-short',h5!=null?(q.eta5h?`${q.eta5h} 后重置`:'5h 窗口活跃'):(wk!=null?'仅周窗可用':'—'));
setT('.hv4-pool-win-tag',h5!=null?'5h 滑动窗剩余':(wk!=null?'5h 窗暂不可用':'5h 滑动窗剩余'));
const rf=qs(card,'.hv4-ring-fill'),rh=qs(card,'.hv4-ring-hand'),r=Number(ga(rf,'r'))||10.5,cx=Number(ga(rf,'cx'))||14,cy=Number(ga(rf,'cy'))||14,circ=2*Math.PI*r,cd=resolve5hCountdownRatio(key,q,h5);
if(rf){sa(rf,'stroke-dasharray',fx(circ));sa(rf,'stroke-dashoffset',fx(circ*(1-cd.r)));}
if(rh)sa(rh,'transform',`rotate(${fx(cd.ok?(1-cd.r)*360:0,1)} ${cx} ${cy})`);
const pctT=h5!=null?`${h5}%`:'—',pctEl=qs(card,'.hv4-pool-hero-pct'),wF=qs(card,'.hv4-wavy-fill'),wkF=qs(card,'.hv4-week-fill');
if(anim&&!noAnim()&&h5!=null){sp(wF,'--pct','8%');if(wk!=null)sp(wkF,'--pct','8%');animPct(pctEl,h5,540);aB.push([wF,toPct(h5),wkF,toPct(wk)]);}
else{if(pctEl){pctEl.textContent=pctT;if(pctEl.dataset)pctEl.dataset.rollVal=pctT;}sp(wF,'--pct',toPct(h5));sp(wkF,'--pct',toPct(wk));}
const bar=qs(card,'.hv4-m3e-wavy-bar');
if(bar){const tips=[];if(h5!=null){tips.push(`5h 剩余 ${h5}%`);if(q?.eta5h)tips.push(`${q.eta5h} 后重置`);}else if(wk!=null)tips.push('5h 滑动窗暂不可用');if(wk!=null)tips.push(`周余量 ${wk}%${q?.etaWeek?` (${q.etaWeek} 后重置)`:''}`);const ts=tips.length?tips.join(' · '):'等待 Antigravity 实时配额同步';sa(bar,'aria-label',`${title} ${ts}`);sa(bar,'data-real-tip-title',title);sa(bar,'data-real-tip-sub',ts);}
setT('.hv4-pool-week-label',q?.etaWeek?`周累计窗 · ${q.etaWeek} 后重置`:'周累计窗');setT('.hv4-pool-week-pct',wk!=null?`${wk}%`:'—');
const mBox=qs(card,'.hv4-pool-models');let pills=Array.from(qsa(card,'.hv4-pool-models .hv4-pool-model-pill'));
while(mBox&&pills.length<names.length&&isFn(doc?.createElement)){const pl=addAll(mkNode(doc,'span',`hv4-pool-model-pill is-${tone}`),[mkNode(doc,'span','hv4-pool-model-dot'),mkNode(doc,'span','',null,'')]);mBox.appendChild(pl);pills.push(pl);}
for(let m=0;m<pills.length;m+=1){pills[m].hidden=m>=names.length;const l=qs(pills[m],'span:last-child');if(m<names.length&&l)l.textContent=names[m];}
}
if(aB.length&&isFn(root.requestAnimationFrame))qRafs.push(rAF(()=>{if(!dead)qRafs.push(rAF(()=>{if(!dead)for(const[wf,wp,kf,kp]of aB){sp(wf,'--pct',wp);sp(kf,'--pct',kp);}}));}));
root.__agBrQuotaSnapshot=snap;
const sig=`${snap.gemini?.pct5h??'-'}|${snap.gemini?.pctWeek??'-'}|${snap.partner?.pct5h??'-'}|${snap.partner?.pctWeek??'-'}|${gM.join(',')}|${pM.join(',')}`;
if(sig!==lQSig){lQSig=sig;try{if(isFn(root.CustomEvent)&&isFn(root.dispatchEvent))root.dispatchEvent(new root.CustomEvent('ag-br:quota-snapshot',{detail:snap}));}catch{}}
}
function hydrateOverview(o={}){
if(!oDock||dead||act!=='overview')return;
const period=raw.getOverviewPeriod?.()||'30d',pLbl=PERIOD_LABELS[period]||'近 30 天',dir=o.dir<0?-1:1,aRoll=Boolean(o.animateRoll),aWave=Boolean(o.animateWave&&!noAnim());
const usage=mods.prismCompat?.readRealUsageBreakdown?.()||null,gSpec=buildHeatmapSpecs(period,Date.now());
const rn=(v)=>(fin(Number(v))?Math.max(0,Number(v)):0),pick=(ob,a,b,c)=>rn(ob?.[a]??ob?.[b]??ob?.[c]);
const sumT=(ob)=>pick(ob,'total','totalTokens','tokens')||(pick(ob,'input','inputTokens')+pick(ob,'output','outputTokens')+pick(ob,'cacheRead','cacheReadTokens')+pick(ob,'cacheWrite','cacheWriteTokens')),rmt=(v)=>(typeof v==='number'?rn(v):sumT(v));
let wTok=0,wIn=0,wCr=0,sumSes=0,maxTok=0,actDays=0,hasIds=false;
const sesSet=new Set(),mMap=new Map(),seenIso=new Set(),cData=[];
const hasDaily=Boolean(isFn(usage?.dailyMap?.get)&&usage.dailyMap.size>0);
for(const spec of gSpec.cells){
const rec=(!spec.fut&&hasDaily)?(usage.dailyMap.get(spec.iso)||null):null,inp=pick(rec,'input','inputTokens'),cr=pick(rec,'cacheRead','cacheReadTokens'),tok=rec?sumT(rec):0;
let ses=rn(rec?.sessions);
if(rec?.sessionIds){const ids=Array.isArray(rec.sessionIds)?rec.sessionIds:(rec.sessionIds?.[Symbol.iterator]?[...rec.sessionIds]:[]);if(ids.length)ses=ids.length;if(spec.inWin!==false&&spec.iso&&!seenIso.has(spec.iso)){hasIds=true;for(const id of ids)sesSet.add(String(id));}}
if(tok>maxTok)maxTok=tok;
if(spec.inWin!==false&&spec.iso&&!seenIso.has(spec.iso)){seenIso.add(spec.iso);if(rec?.models&&typeof rec.models==='object')for(const[k,v]of(rec.models instanceof Map?[...rec.models.entries()]:Object.entries(rec.models))){const nm=tr(k),mt=rmt(v);if(nm&&mt>0)mMap.set(nm,(mMap.get(nm)||0)+mt);}if(tok>0||ses>0)actDays+=1;sumSes+=ses;wTok+=tok;wIn+=inp;wCr+=cr;}
cData.push({sp:spec,s:ses,t:tok,sv:spec.slot>=0&&Array.isArray(rec?.slots)?rn(rec.slots[spec.slot]):null});
}
const cumS=rn(usage?.sessions),cumT=pick(usage,'totalTokens','tokens','total'),hasCum=cumS>0||cumT>0;
const wSes=hasIds?sesSet.size:(cumS>0?Math.min(sumSes,cumS):sumSes),hasPer=wSes>0||wTok>0,cDen=wIn+wCr,pCache=cDen>0?Math.round((wCr/cDen)*100):null;
let kpi,hSub,mTag,mItems=[],empLbl=`${pLbl}暂无模型用量`,empPct='0%';
if(!usage){kpi=[['—','等待同步'],['—','等待同步'],['—','等待同步']];hSub=empLbl='等待本地用量同步';mTag='等待同步';empPct='—';}
else if(hasPer){kpi=[[String(wSes),pLbl],[formatTok(wTok),pLbl],[pCache!=null?`${pCache}%`:'—',pCache!=null?'实测命中':'暂无']];hSub=`活跃 ${actDays} 天 · 共 ${formatTok(wTok)} tokens`;if(mMap.size>0){mTag=pLbl;mItems=[...mMap.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([name,tokens])=>({name,tokens}));}else{mTag=`${pLbl} · 无明细`;empLbl='当前周期无分模型明细';empPct='—';}}
else if(hasDaily){kpi=[['0',`${pLbl} · 零活动`],['0',`${pLbl} · 零活动`],['—','零活动']];hSub=hasCum?`${pLbl}无活跃记录 · 累计 ${cumS} 次会话`:`${pLbl}无活跃记录`;mTag=`${pLbl} · 零活动`;}
else if(hasCum){kpi=[[cumS>0?String(cumS):'—','全部累计'],[cumT>0?formatTok(cumT):'—','全部累计'],[usage.cachePct!=null?`${usage.cachePct}%`:'—',usage.cachePct!=null?'累计命中':'暂无']];hSub='暂无按日明细 · 仅汇总累计';mItems=Array.isArray(usage.models)?usage.models.map((m)=>({name:tr(m?.name||m?.id),tokens:rmt(m)})).filter((m)=>m.name&&m.tokens>0).slice(0,4):[];mTag=mItems.length?'全部累计':'全部累计 · 无明细';empLbl='暂无分模型明细';empPct='—';}
else{kpi=[['0',pLbl],['0',pLbl],['—','暂无']];hSub=`${pLbl}无活跃记录`;mTag=`${pLbl} · 零活动`;}
const kV=qsa(oDock,'.hv4-kpi-val'),kD=qsa(oDock,'.hv4-kpi-delta');
for(let i=0;i<kV.length&&i<kpi.length;i+=1){rollNum(kV[i],kpi[i][0],dir,!aRoll);blurSwap(kD[i],kpi[i][1],dir,!aRoll);}
const ht=qs(oDock,'.is-heatmap .hv4-subcard-title'),hs=qs(oDock,'.is-heatmap .hv4-subcard-sub');
if(ht)ht.textContent=`${pLbl}活跃脉搏`;blurSwap(hs,hSub,dir,!aRoll);
const grid=qs(oDock,'.hv4-pixel-heat-grid');
if(grid&&isFn(doc?.createElement)){
sa(grid,'data-period',period);sp(grid,'--heat-cols',gSpec.cols);sp(grid,'--heat-rows',gSpec.rows);
const frag=isFn(doc.createDocumentFragment)?doc.createDocumentFragment():null,out=[];
for(const cd of cData){
const spc=cd.sp,dot=mkNode(doc,'button',aWave?'hv4-pixel-dot is-wave-in':'hv4-pixel-dot',{type:'button','data-col':spc.col,'data-row':spc.row});
if(aWave)sp(dot,'--wave-delay',`${(spc.col+spc.row)*gSpec.waveStepMs}ms`);
if(spc.iso)sa(dot,'data-date',spc.iso);
let lv=0,ts='0 次本地会话';
if(spc.fut){sa(dot,'data-future','true');ts='未来日期';}
else if(!usage)ts='等待本地用量同步';else if(!hasDaily)ts='暂无按日明细';
else if(cd.t>0&&maxTok>0){const rt=cd.t/maxTok,bL=rt>0.75?4:rt>0.45?3:rt>0.2?2:1;if(spc.slot>=0){lv=cd.sv!=null?(cd.sv>0?clamp(Math.ceil((cd.sv/maxTok)*4),1,4):0):clamp(Math.round(bL*[0.75,1,0.9,0.65][(spc.slot+spc.col)%4]),cd.s>1?1:(spc.slot===spc.col%4?1:0),4);ts=`当日 ${cd.s} 次会话 · ${formatTok(cd.t)} tokens`;}else{lv=bL;ts=`${cd.s} 次会话 · ${formatTok(cd.t)} tokens`;}}
else if(cd.s>0){lv=spc.slot>=0?(spc.slot===spc.col%4?1:0):1;ts=spc.slot>=0?`当日 ${cd.s} 次会话`:`${cd.s} 次会话`;}
sa(dot,'data-lv',lv);sa(dot,'aria-label',`${spc.lbl}：${ts}`);sa(dot,'data-real-tip-title',spc.lbl);sa(dot,'data-real-tip-sub',ts);
if(frag)frag.appendChild(dot);else out.push(dot);
}
if(frag&&isFn(grid.replaceChildren))grid.replaceChildren(frag);else grid.replaceChildren?.(...out);
}
const mtEl=qs(oDock,'.hv4-subcard-pill');if(mtEl)mtEl.textContent=mTag;
const rows=qsa(oDock,'.hv4-model-bar-row'),mSum=mItems.reduce((a,m)=>a+(m.tokens||0),0);
const setRow=(row,hid,nm,pct,w)=>{row.hidden=hid;const nEl=qs(row,'.hv4-model-bar-name'),pEl=qs(row,'.hv4-model-bar-pct');if(nEl)nEl.textContent=nm;rollNum(pEl,pct,dir,!aRoll);sp(qs(row,'.hv4-model-bar-fill'),'--pct',w);};
for(let i=0;i<rows.length;i+=1){const it=mItems[i]||null;if(it&&mSum>0){const p=`${Math.max(1,Math.round((it.tokens/mSum)*100))}%`;setRow(rows[i],false,it.name,p,p);}else if(i===0&&!mItems.length)setRow(rows[i],false,empLbl,empPct,'0%');else setRow(rows[i],true,'','','0%');}
}
function refreshActive(entering=false){
  if(dead)return;
  hydrateQuotas(entering);
  if(act==='overview')hydrateOverview({animateWave:entering});
  syncGeom();
}
if(oDock){
addL(oDock,'click',(ev)=>{if(!ev?.target?.closest?.('.hv4-period-btn'))return;pIdx=P_ORD.indexOf(raw.getOverviewPeriod?.()||'30d');dGuard=true;},true);
addL(oDock,'click',(ev)=>{if(!ev?.target?.closest?.('.hv4-period-btn'))return;dGuard=false;const nx=P_ORD.indexOf(raw.getOverviewPeriod?.()||'30d');root.__agBrAudio?.play?.('tap');hydrateOverview({animateWave:true,animateRoll:true,dir:nx>=pIdx?1:-1});},false);
}
function open(kind){
if(dead)return;
const prev=act;act=kind===act?null:kind;hideTip();clrQ();
dGuard=true;try{raw.open(act);}finally{dGuard=false;}
refreshActive(prev!==act);
if(act==='overview')mods.prismCompat?.requestUsageSummary?.(()=>hydrateOverview({animateRoll:true}));
opts.onStateChange?.(act);
}
function close(){if(dead||act===null)return;act=null;hideTip();clrQ();dGuard=true;try{raw.open(null);}finally{dGuard=false;}opts.onStateChange?.(null);}
hydrateQuotas();
return{
open,close,getActive:()=>act,getTopCenterAnchor:()=>raw.getTopCenterAnchor?.()||null,
refresh(){refreshActive();},syncPosition:syncGeom,contains:(t)=>Boolean(t&&(qDock?.contains?.(t)||oDock?.contains?.(t))),
destroy(){if(dead)return;dead=true;act=null;hideTip();clrQ();for(const id of tmrs)root.clearTimeout?.(id);tmrs.clear();for(const[el,ev,fn,cap]of lsns){try{el?.removeEventListener?.(ev,fn,cap);}catch{}}lsns.length=0;try{raw.destroy?.();}catch{}},
};
}
const PRESET_IDS=['terracotta','lilac_mint','porcelain','deep_night'];
const PRESET_ALIASES={terracotta:'terracotta',porcelain:'porcelain',mint:'porcelain',mint_frost:'porcelain',lilac_mint:'lilac_mint',lilac:'lilac_mint',lilac_mist:'lilac_mint',deep_night:'deep_night',midnight:'deep_night'};
const CLOCK_SHAPES=['Cookie7Sided','Clover4Leaf','Square'],CLOCK_SHAPE_LABELS={Cookie7Sided:'7 瓣曲奇',Clover4Leaf:'四叶瓣',Square:'柔方圆'};
const SKIN_LIGHT_WHIP_RGB={classic:[.32,.59,1],aurora:[.56,.45,1],mint_sky:[.15,.82,.71],amber_gold:[1,.66,.21]};
const normalizePresetId=(id)=>PRESET_ALIASES[String(id||'').trim()]||'terracotta';
const mkPreset=(id,label,swatch,dSkin,dClk,sid,bg,lArch,sMid,rimTint,rimStrength,wRest,wDye,s3,sRim,rot=22)=>{
const polarity=id==='deep_night'?'dark':'light',surgeM3E=[swatch,sMid,s3||lArch],surgeRim=sRim||'rgba(255,255,255,0.72)';
const fluid={studioId:sid,baseBg:bg,polarity,leftArch:lArch,leftArchRotDeg:rot,podiumColor:swatch,surgeM3E,surgeRim};
return{id,label,swatch,polarity,defaultSkin:dSkin,defaultClockShape:dClk,studioId:sid,propsEnv:sid,leftArchRotDeg:rot,baseBg:bg,leftArch:lArch,podiumColor:swatch,surgeM3E,surgeRim,rimTint,rimStrength,wingRestRgba:wRest,wingDyeRgb:wDye,fluid};
};
const PRESET_SPECS={
terracotta:mkPreset('terracotta','暖陶阳光','#ee9b6b','classic',0,'terracotta','#f6efe7','#efd7b2','#c25e28',[.96,.72,.56],.36,[34,26,23,.98],[194,94,40],0,'rgba(255,251,245,.72)'),
lilac_mint:mkPreset('lilac_mint','晴空丁香','#b399f4','mint_sky',1,'lilac','#f3eefa','#ecc8dd','#1da9a0',[.72,.66,.98],.34,[30,23,51,.98],[29,169,160],0,0,24),
porcelain:mkPreset('porcelain','冰霜薄荷','#6acbae','classic',2,'mint','#ecf7f2','#eccdb8','#1d836b',[.52,.86,.84],.34,[19,43,37,.98],[29,131,107]),
deep_night:mkPreset('deep_night','深海极光夜','#2654f0','mint_sky',0,'midnight','#060810','#113250','#1ec2d6',[.22,.54,.92],.26,[244,247,255,.98],[30,194,214],'#705cf2','rgba(190,238,255,.36)'),
};
const hexRgb=(h)=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];};
const POL_OV={'dark:terracotta':['#151211','#3a261c','#e6915c','#c25e28'],'dark:porcelain':['#101514','#19332b','#5ec4a6','#24967b'],'dark:lilac_mint':['#131118','#281f3d','#a98ef5','#7c5ee2'],'light:deep_night':['#edf4fa','#cfe4f5','#9ecbe8','#5ba4d6','#1e5f8f']};
const resolveStudio=(id,pol)=>{
const base=PRESET_SPECS[normalizePresetId(id)]||PRESET_SPECS.terracotta,t=pol?POL_OV[`${pol}:${base.id}`]:null;
if(!t)return base;
const rgb=hexRgb(t[2]),dye=t[4]?hexRgb(t[4]):rgb,s3=[t[2],t[3],t[1]],sRim=pol==='dark'?'rgba(240,246,255,0.36)':'rgba(255,255,255,0.72)';
const wRest=pol==='dark'?[244,245,250,0.98]:[21,32,43,0.98],rt=rgb.map((v)=>+(v/255).toFixed(2));
const ov={baseBg:t[0],leftArch:t[1],podiumColor:t[2],polarity:pol,wingRestRgba:wRest,wingDyeRgb:dye,surgeM3E:s3,surgeRim:sRim,rimTint:rt};
return{...base,...ov,fluid:{...base.fluid,baseBg:t[0],leftArch:t[1],podiumColor:t[2],polarity:pol,surgeM3E:s3,surgeRim:sRim}};
};
const normalizeClockShape=(n)=>(n==='Cookie7Sided'||n==='cookie7'?'Cookie7Sided':n==='Clover4Leaf'||n==='clover4'?'Clover4Leaf':'Square');
function createWingPianoController(doc,titleEl,hooks){
const cs=[],rps=[];
let px=null,py=null,cur=0,sw0=-99999,swA=0,swD=0.95,raf=0,pMs=0,dead=false,dirty=true;
const txt='Make it real';
for(let i=0;i<txt.length;i+=1){
if(txt[i]===' '){titleEl.appendChild(mkNode(doc,'span','ag-br-word-gap',{'aria-hidden':'true'}));continue;}
const ch=mkNode(doc,'span',i===txt.length-1?'ag-br-wing-char is-tail':'ag-br-wing-char',null,txt[i]);
titleEl.appendChild(ch);cs.push({el:ch,i:cs.length,a:0,sl:-1,op:1,ly:0,cx:0,cy:0,hr:false,st:false});
}
const stop=()=>{cAF(raf);raf=0;pMs=0;};
function measure(){dirty=false;for(const c of cs){const r=rect(c.el);if(r&&r.width>0&&r.height>0){c.cx=r.left+r.width*0.5;c.cy=r.top+r.height*0.5+c.a*6-c.ly;c.hr=true;}else c.hr=false;}}
function step(now,snap){
if(dead||!cs.length)return false;
const dt=pMs?clamp((now-pMs)/1000,0.001,0.05):0.016;pMs=now;
const spc=hooks.getSpec(),red=hooks.isReduced(),[rr,rg,rb,ra0]=spc.wingRestRgba,[dr,dg,db]=spc.wingDyeRgb;
const sig=(Number(root.innerWidth)||1280)<=820?58:86,ts2=2*sig*sig;
for(let i=rps.length-1;i>=0;i-=1)if((now-rps[i].t0)/1000>rps[i].d)rps.splice(i,1);
const swE=(now-sw0)/1000,swOn=!red&&swE>=0&&swE<swD,swF=(swE/swD)*9.6-0.8;
if(!snap&&!red&&px!==null&&py!==null&&dirty)measure();
let live=rps.length>0||swOn||(px!==null&&!red);
for(const c of cs){
let tg=0,sl=-1;
if(!snap&&!red&&px!==null&&py!==null&&c.hr){const dx=px-c.cx,dy=(py-c.cy)*1.15,g=Math.exp(-(dx*dx+dy*dy)/ts2);if(g>tg){tg=g;sl=dx>=0?-1:-0.82;}}
if(!snap&&!red){
for(const rp of rps){const el=(now-rp.t0)/1000;if(el<0||el>rp.d)continue;const p=el/rp.d,env=p<0.14?p/0.14:Math.pow(1-(p-0.14)/0.86,1.35),w=0.72+p*0.95,dI=c.i-rp.c,gk=Math.exp(-(dI*dI)/(2*w*w))*rp.a*env;if(gk>tg){tg=gk;sl=dI>=0?-1:-0.78;}}
if(swOn){const dI=c.i-swF,gs=Math.exp(-(dI*dI)/1.55)*swA*(0.35+0.65*Math.sin((swE/swD)*Math.PI));if(gs>tg)tg=gs;}
}
c.a+=(tg-c.a)*(snap?1:Math.min(1,dt*(tg>c.a?16:7.5)));c.sl+=(sl-c.sl)*Math.min(1,dt*10);
const rest=c.a<=0.004&&tg===0&&c.op>=0.999&&Math.abs(c.ly)<0.01;
if(!rest)live=true;if(rest&&c.st&&!snap)continue;
c.st=rest;const a=rest?0:clamp(c.a,0,1),dye=Math.pow(a,0.85),s=c.el.style;
s.fontVariationSettings=`"wght" ${fx(620+a*52,1)}, "ROND" ${fx(20+a*76,1)}, "slnt" ${fx(a*6*c.sl)}, "wdth" 99, "GRAD" ${fx(a*128,1)}, "opsz" 144`;
s.transform=`translate3d(0,${fx(-a*6+c.ly)}px,0)`;
s.color=`rgba(${Math.round(rr+(dr-rr)*dye)},${Math.round(rg+(dg-rg)*dye)},${Math.round(rb+(db-rb)*dye)},${fx(ra0+(1-ra0)*dye,3)})`;
if(c.op<0.999)s.opacity=fx(c.op,3);else if(s.opacity)s.opacity='';
}
return live;
}
function loop(){if(dead||hooks.isSuspended()||hooks.isReduced()||raf)return;if(!isFn(root.requestAnimationFrame))return void step(Date.now(),false);const tick=(ts)=>{raf=0;if(dead||hooks.isSuspended()||hooks.isReduced())return;if(step(ts,false))raf=rAF(tick);else pMs=0;};raf=rAF(tick);}
return{
getCount:()=>cs.length,invalidateLayout(){dirty=true;},setPointer(x,y){px=x;py=y;if(x!==null)loop();},
setIntroAt(ms,easeFn){if(dead)return;const ease=isFn(easeFn)?easeFn:(v)=>1-Math.pow(1-v,3);for(const c of cs){const e=ease(clamp((ms-(280+c.i*22))/220,0,1));c.op=e;c.ly=24*(1-e);c.st=false;}step(pnow(),false);},
clearIntro(){dirty=true;for(const c of cs){c.op=1;c.ly=0;c.st=false;c.el.style.opacity='';}step(pnow(),true);},
triggerKey(a=1){if(dead||hooks.isSuspended()||hooks.isReduced())return;rps.push({c:cur,t0:pnow(),a,d:0.62});cur=(cur+1)%cs.length;if(rps.length>6)rps.shift();loop();},
triggerSweep(a=0.85,d=0.95){if(dead||hooks.isSuspended()||hooks.isReduced())return;sw0=pnow();swA=Math.max(swA,a);swD=d;loop();},
snapRest(){stop();dirty=true;for(const c of cs)c.st=false;step(pnow(),true);},stop,destroy(){dead=true;stop();rps.length=0;cs.length=0;},
};
}
function createHomeSurgeController(getDoc){
const docRef=()=>(isFn(getDoc)?getDoc():root.document),LY=[[0,8,0.095,0.2],[0.14,6,0.088,1.1],[0.28,10,0.072,2]];
const ease=(t)=>(t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2);
let cv=null,ctx=null,raf=0,anim=null,lastPreset='terracotta',lastOrigin=null,triggers=0,lastSurgeAt=0,lastClip=null;
const blocked=(d)=>!d?.body||d.hidden||isMOff(d)||hasMainHole(d);
function stageClip(d,vw,vh){
let lx=0,ty=46;
const sr=rect(qs(d,`${T('sidebar-split')} > div:first-child`));if(sr&&sr.width>12&&sr.width<vw*0.6)lx=Math.max(0,Math.round(sr.right>0?sr.right:sr.width));
const tr=rect(qs(d,`${T('sidebar-split')} > div:last-child div.shrink-0[style*="height: 46px"]`)||qs(d,T('pane-titlebar-toolbar'))||qs(d,T('title-menu-bar')));if(tr&&tr.height>=24&&tr.height<=64)ty=Math.round(tr.bottom>0?tr.bottom:tr.height);
const hr=rect(qs(d,'.agy-home')||qs(d,T('conversation-view')));if(hr&&hr.width>160&&hr.height>160){if(!lx&&hr.left>12&&hr.left<vw*0.6)lx=Math.round(hr.left);if(hr.top>=24&&hr.top<=64)ty=Math.round(hr.top);}
if(vw<=820&&lx>72)lx=0;
return{x:lx,y:ty,w:Math.max(120,vw-lx),h:Math.max(120,vh-ty)};
}
function prep(d,rev){
if(!d?.body)return null;
if(!cv||cv.ownerDocument!==d){cv?.remove?.();cv=mkNode(d,'canvas','ag-br-home-surge-global',{id:'ag-br-home-surge-canvas','aria-hidden':'true'});cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147482920;display:none;';ctx=cv.getContext?.('2d',{alpha:true})||null;}
if(!cv.isConnected)d.body.appendChild(cv);
const vw=Math.max(320,Number(root.innerWidth)||1280),vh=Math.max(240,Number(root.innerHeight)||800),dprMax=Math.min(Number(root.devicePixelRatio) || 1, 1.5),dpr=rev?Math.min(dprMax,1):dprMax;
const pw=Math.round(vw*dpr),ph=Math.round(vh*dpr);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;}
return{vw,vh,dpr,clip:stageClip(d,vw,vh)};
}
function paintPetals(c,t,cols,finalBg,cx,cy,cl,rev){
const maxR=Math.hypot(Math.max(cx-cl.x,cl.x+cl.w-cx),Math.max(cy-cl.y,cl.y+cl.h-cy))+160,N=20,lys=rev?LY:[...LY,[0.42,8,0.052,2.9]];
for(let li=0;li<lys.length;li+=1){
const[dl,pet,amp,rot]=lys[li],raw=clamp((t-dl)/(1-dl),0,1),lu=rev?1-raw:raw;if(lu<=0.005)continue;
const rad=(rev?0.14+0.86*ease(lu):ease(lu))*maxR,aS=(1-lu*0.62)*amp,ph=rev?-raw*1.2:lu*1.4,pts=[];
for(let i=0;i<N;i+=1){const a=(i/N)*Math.PI*2,pw=Math.pow(Math.abs(Math.cos(a*pet*0.5+rot+ph)),0.65),r=rad*(1-aS*0.55+aS*1.25*pw);pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}
c.fillStyle=li<3?(cols[li]||cols[0]):finalBg;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
for(let i=0;i<N;i+=1){const p0=pts[(i+N-1)%N],p1=pts[i],p2=pts[(i+1)%N],p3=pts[(i+2)%N];c.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]);}
c.closePath();c.fill();
}
}
function clear(){cAF(raf);raf=0;anim=null;if(ctx&&cv){try{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);}catch{}}if(cv?.style)cv.style.display='none';const d=docRef();if(d?.documentElement)ra(d.documentElement,'data-ag-br-surge');}
const finish=()=>{const cb=anim?.cb;clear();cb?.();return false;};
function draw(nowMs,forceU,initial){
if(!anim)return false;const d=docRef();if(blocked(d))return finish();const dim=initial||anim.dim||prep(d,anim.rev);if(!dim){clear();return false;}
const t=typeof forceU==='number'?forceU:clamp((nowMs-anim.t0)/anim.dur,0,1),cl=(lastClip=dim.clip);
if(ctx){
ctx.save();ctx.setTransform(dim.dpr,0,0,dim.dpr,0,0);ctx.clearRect(0,0,dim.vw,dim.vh);
if(ctx.rect&&ctx.clip){ctx.beginPath();ctx.rect(cl.x,cl.y,cl.w,cl.h);ctx.clip();}
if(anim.rev){ctx.globalAlpha=(1-ease(t))*0.94;paintPetals(ctx,t,anim.cols,anim.finalBg,anim.ox,anim.oy,cl,true);}
else if(t<0.58){const bU=clamp(t/0.58,0,1);ctx.globalAlpha=0.72+0.28*clamp(bU/0.35,0,1);ctx.fillStyle=anim.finalBg;ctx.fillRect?.(cl.x,cl.y,cl.w,cl.h);ctx.globalAlpha=1;paintPetals(ctx,Math.max(0.16,bU),anim.cols,anim.finalBg,anim.ox,anim.oy,cl,false);}
else{ctx.globalAlpha=1-ease(clamp((t-0.58)/0.42,0,1));ctx.fillStyle=anim.finalBg;ctx.fillRect?.(cl.x,cl.y,cl.w,cl.h);paintPetals(ctx,1,anim.cols,anim.finalBg,anim.ox,anim.oy,cl,false);}
ctx.restore();
}
return t>=1?finish():true;
}
function kick(rev,ox,oy,preset,opts){
const o=preset&&typeof preset==='object'?preset:(opts||{}),pIn=typeof preset==='string'?preset:o.preset,d=docRef(),h=d?.documentElement,isDark=ga(h,'data-ag-borealis-polarity')==='dark';
const pid=normalizePresetId(pIn||ga(h,'data-ag-borealis-preset')||lastPreset);lastPreset=pid;
if(blocked(d)){o.onComplete?.();return false;}
const dim=prep(d,rev);if(!dim){o.onComplete?.();return false;}
const cl=(lastClip=dim.clip),s=resolveStudio(pid,isDark?'dark':'light');
const cx=fin(ox)?ox:(fin(o.x)?o.x:cl.x+cl.w*0.56),cy=fin(oy)?oy:(fin(o.y)?o.y:cl.y+cl.h*0.34);
lastOrigin={x:Math.round(cx),y:Math.round(cy)};triggers+=1;lastSurgeAt=Date.now();
cAF(raf);raf=0;cv.style.display='block';sa(h,'data-ag-br-surge',rev?'return':'send');
const finalBg=o.finalBg||s.baseBg||(isDark?'#0e111a':'#faf9f7');
anim={rev,ox:cx,oy:cy,dim,t0:pnow(),dur:Math.max(200,Number(o.durationMs)||(rev?440:580)),cols:rev?[s.fluid.leftArch,s.fluid.podiumColor,s.fluid.baseBg]:s.fluid.surgeM3E,finalBg,cb:isFn(o.onComplete)?o.onComplete:null};
draw(anim.t0,rev?0.02:0.08,dim);
if(isFn(root.requestAnimationFrame)){let first=rev;const tick=(ts)=>{raf=0;if(first&&anim){anim.t0=ts;first=false;}if(draw(ts))raf=rAF(tick);};raf=rAF(tick);}else{clear();o.onComplete?.();}
return true;
}
return{triggerSendBreakthrough:(x,y,preset,opts)=>kick(false,x,y,preset,opts),playReturnBloom:(preset,opts)=>kick(true,opts?.x,opts?.y,preset,opts),clear,isActive:()=>Boolean(anim),getDebugState:()=>({active:Boolean(anim),mode:anim?(anim.rev?'return':'send'):null,lastPreset,lastOrigin,lastClip,triggerCount:triggers,surgeCount:triggers,lastSurgeAt,canvasMounted:Boolean(cv&&cv.isConnected)}),destroy(){clear();cv?.remove?.();cv=null;ctx=null;}};
}
const RUN_ROW_SEL=`${T('conversation-row-sidebar')},.ag-prism-part-conv-row`;
const RUN_IND_SEL=`[data-ag-sub-running="1"],[data-running="true"],[data-state="running"],[aria-busy="true"],.ag-br-status-slot[data-state="thinking"],.ag-br-status-slot[data-state="task"],.ag-br-status-slot[data-state="tool"],${Ts('status-loading-spinner','status-task-running','task-running-spinner')},.animate-spin`;
function createGlanceRowController(doc,h={}){
const wrap=mkNode(doc,'div','ag-br-glance-row',{'data-testid':'borealis-home-glance'}),grEl=mkNode(doc,'span','ag-br-glance-greet',{'data-testid':'borealis-home-glance-greet'},'');
const liveBtn=mkNode(doc,'button','ag-br-glance-live-pill',{type:'button','data-testid':'borealis-home-live-pill','data-active':'false'}),lTxt=mkNode(doc,'span','ag-br-glance-live-txt',null,'');
addAll(liveBtn,[mkNode(doc,'span','ag-br-glance-dot',{'aria-hidden':'true'}),lTxt]);liveBtn.hidden=true;addAll(wrap,[grEl,liveBtn]);
let dead=false,iv=0,lCnt=0,hasFb=false,hasRx=false,tRow=null,lGr='';
const tod=(hr)=>hr>=5&&hr<9?'早安':hr>=9&&hr<12?'上午好':hr>=12&&hr<14?'午间好':hr>=14&&hr<18?'午后好':hr>=18&&hr<23?'晚上好':'夜深了';
const readNm=()=>{
try{const pr=mods.userProfile?.getProfile?.(doc);if(pr)return pr.privacyHidden?'':(pr.name?tr(String(pr.name).replace(/@.*$/,'')).slice(0,16):'');}catch{}
try{const m=tr(qs(doc,`${T('home-greeting')}:not(.ag-prism-hero-h1)`)?.textContent).match(/[，,]\s*([^\s？?!！。]{1,20})[？?!！。]?$/);if(m?.[1])return m[1].slice(0,16);}catch{}
return'';
};
const probe=()=>{
let rxC=0,rxRun=false,rxSw=false,rxAuth=false,fbC=0;
const cids=[],pushId=(id)=>{const s=tr(id);if(s&&!cids.includes(s))cids.push(s);};
try{const rs=mods.userProfile?.getSwarmLiveStats?.(doc);if(rs&&typeof rs==='object'){rxAuth=Boolean(rs.hasStore);const ids=Array.isArray(rs.activeIds)?rs.activeIds:[];rxC=Math.max(0,+rs.activeCount||0,ids.length);rxRun=Boolean(rs.hasRunning||rxC>0);rxSw=rxC>0||(rxRun&&+rs.totalCount>0);ids.forEach(pushId);if(rxRun&&rs.cascadeId)pushId(rs.cascadeId);}}catch{}
if(!rxAuth)try{const fb=root.__agPrismHostEnhancer?.getActiveFiberSubagents?.(doc)||root.__agPrismHostEnhancer?._activeFiberSubagents;if(fb){const fIds=Array.isArray(fb.activeRootIds)?fb.activeRootIds:[];fbC=+fb.activeCount||fIds.length;fIds.forEach(pushId);if(fbC>0&&fb.cascadeId)pushId(fb.cascadeId);}}catch{}
const rows=Array.from(qsa(doc,RUN_ROW_SEL)).filter((r)=>r?.isConnected!==false&&(r.matches?.(RUN_IND_SEL)||qs(r,RUN_IND_SEL)));
const pan=Array.from(qsa(doc,`${T('running-items-panel')} ${T('running-row')}`)).filter((n)=>n?.isConnected!==false);
let pick=null;
for(const id of cids){const esc=id.replace(/["\\]/g,'');pick=qs(doc,`[data-cascade-id="${esc}"],a[href*="/c/${esc}"]`);if(pick)break;}
return{cnt:Math.max(rxC,fbC,rows.length,pan.length,rxRun?1:0),fb:rxSw||fbC>0,rx:rxRun,pick:pick||rows[0]||pan[0]||null};
};
function sync(){
if(dead)return;
const nm=readNm(),gt=nm?`${tod(new Date().getHours())}，${nm}`:`${tod(new Date().getHours())}，灵感在线`;
if(gt!==lGr){lGr=gt;grEl.textContent=gt;}
const lv=probe();lCnt=lv.cnt;hasFb=lv.fb;hasRx=lv.rx;tRow=lv.pick;
liveBtn.hidden=!(lCnt>0);sa(liveBtn,'data-active',lCnt>0?'true':'false');
if(lCnt>0){const t=hasFb?`Swarm · ${lCnt} 运行中 · 点我直达`:(lCnt>1?`${lCnt} 个任务运行中 · 点我直达`:'运行中 · 点我直达');if(lTxt.textContent!==t)lTxt.textContent=t;}
}
liveBtn.addEventListener('click',(ev)=>{ev.stopPropagation();root.__agBrAudio?.play?.('tap');const tg=(tRow?.isConnected!==false?tRow:null)||probe().pick||qs(doc,T('toggle-aux-sidebar'));h.onJump?.(tg);if(tg){try{(qs(tg,'a,button')||tg).click?.();}catch{}}});
sync();if(isFn(root.setInterval))iv=root.setInterval(()=>{if(!dead&&!doc?.hidden&&!h.isSuspended?.()&&wrap.isConnected)sync();},4000);
return{el:wrap,sync,getState:()=>({greet:lGr,liveCount:lCnt,hasFiber:hasFb,hasRedux:hasRx}),destroy(){dead=true;if(iv){root.clearInterval?.(iv);iv=0;}wrap.remove?.();}};
}
mods.homeHelpers={u,PRESET_IDS,PRESET_SPECS,CLOCK_SHAPES,CLOCK_SHAPE_LABELS,SKIN_LIGHT_WHIP_RGB,normalizePresetId,normalizeClockShape,resolveStudio,createWingPianoController,createHomeSurgeController,createGlanceRowController};
mods.homeSurge=mods.homeSurge||createHomeSurgeController();
mods.createHomeStatsPopoversController=createHomeStatsPopoversController;
root.__agPrismBorealisHomeSurge=mods.homeSurge;
bindTpSurge();
})(typeof window!=='undefined'?window:globalThis);
