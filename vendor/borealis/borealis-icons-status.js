(function(root){
'use strict';
if(!root)return;
const mods =(root.__agPrismBorealisModules = root.__agPrismBorealisModules ||{});
const SVG_NS = 'http://www.w3.org/2000/svg';
const A =(s)=> 'data-ag-br-' + s, T =(s)=> `[data-testid="${s}"]`, Ts =(...a)=> a.map(T).join(',');
const BR =(s)=> 'data-ag-borealis-' + s, CS =(s)=> 'data-ag-cs-' + s;
const OWNED = 'data-ag-prism-theme-pack-owned', OWN_S = `[${OWNED}="1"]`, KIT_SVG = A('kit-svg'), REP_SP = A('status-replaced');
const ROW_ACT = A('row-active-status'), ROW_TM = A('row-time'), M_RDY = A('mercury-ready'), WS_HI = A('ws-highlight'), SET_OP = A('settings-open'), SET_AV = A('settings-avatar');
const R_TIP = A('rail-tip'), R_TIER = A('rail-tier'), COL_A = BR('sidebar-collapsed'), BR_HOME = BR('home-active'), BR_MOT = BR('motion');
const CS_COL = CS('sidebar-collapsed'), CS_RES = CS('resizing'), CS_BLUR = CS('win-blur'), CS_MOT = CS('motion'), CS_IGRM = CS('ignore-rm'), ROW_ERR = CS('row-error'), ROW_RUN = CS('row-running');
const KEEP_A='data-ag-sb-aux-keep',KEEP_W='--ag-sb-keep-w',KEEP_WV='clamp(216px, 24vw, 256px)',SB_ACT='sideBar/setIsOpenInternal',AUX_DUAL=CS('aux-dual'),MIN_KW=768,MUTEX_W=1024,SP_BODY='[data-side-panel-body]';
const AG_ST = 'data-agent-state', DSEL = 'data-selected', DACT = 'data-active', SUB_RUN = 'data-ag-sub-running', DST_A = 'data-status', AL = 'aria-label';
const PP_W = 'data-ag-pp-waiting', PP_Q = 'data-ag-pp-question', PP_A = 'data-ag-pp-approval';
const VIS = 'data-visible', DST = 'data-state', AEXP = 'aria-expanded', AHID = 'aria-hidden', TID = 'data-testid', DINST = 'data-instant';
const SLOT_CLS = 'ag-br-status-slot', SLOT_S = '.' + SLOT_CLS, EX_S = `${SLOT_S},${OWN_S}`, PP = 'ag-prism-part-', RL = 'ag-br-rail-', SS = 'data-sidebar-section-';
const ROW_SB = T('conversation-row-sidebar'), ROW_PP = `.${PP}conv-row`, PROJ_HDR = T('project-header');
const TOGGLE_SEL = Ts('sidebar-toggle', 'toggle-sidebar-button'), SET_SEL = Ts('settings-button', 'open-settings-button');
const LIST_SEL = T('conversation-list-sidebar'), SB_ROOT = `${T('sidebar-split')}>div:first-child`;
const ACT_ROW = `${ROW_SB}[${DSEL}="true"],.agy-sidebar-row[${DSEL}="true"],${ROW_PP}[${DSEL}="true"],${ROW_PP}.is-active`;
const SP_TASK = T('status-task-running'), NAT_SP = Ts('status-loading-spinner', 'status-task-running', 'task-running-spinner');
const OV_BG = T('background-task-row'), SUB_H = Ts('subagent-node', 'running-row', 'background-task-row');
const OV_ROOT = `${T('overview-panel')},[data-side-panel-body]`, OV_SP = `${NAT_SP},${OV_BG} .animate-spin`, OV_BGR = `${OV_BG}[${SUB_RUN}="1"]`;
const HC_SEL = '[data-hover-card-popup],[data-radix-popper-content-wrapper]', HC_SP = `${NAT_SP},[${AG_ST}-dot],.animate-spin`;
const NAT_DOT = `.ag-pp-ud,.ag-prism-sb-amber,[${AG_ST}-dot],[${TID}*="unread" i],[${TID}*="status-dot" i]`;
const WAIT_Q = `svg:not([${KIT_SVG}="1"]),[${AG_ST}],[${DST_A}],.ag-prism-sb-amber,[${TID}],[${AL}],[title]`;
const LIST_ATTRS =[DSEL, DACT, 'class', ROW_RUN, SUB_RUN, ROW_ERR, AG_ST, DST_A, PP_W, PP_Q, PP_A, AL, 'title'];
const W_APPR = /approval|approve|confirm|permission|action.?required|input.?needed|\bwaiting\b|\bpending\b|等待|审批|批准|确认|待处理|拦截/i;
const W_QUES = /question|reply|\bask\b|提问|回复|追问/i;
const R_TIP_S = `.${RL}mono-btn,${Ts('new-conversation-button', 'automations-button', 'plugins-button')},${SET_SEL},.ag-cs-sb-more-btn`;
const SET_DLG = '#ag-br-qs-popover[data-open="true"],[data-ag-cs-settings-dlg="1"],div[role="dialog"][aria-label*="Settings" i],div[role="dialog"][aria-label*="设置"]';
const CLK_SYNC = `${TOGGLE_SEL},${ROW_SB},${ROW_PP},${PROJ_HDR},.${PP}proj-btn,${SET_SEL}`;
const AUX_BTN = T('toggle-aux-sidebar'), AUX_SP = T('aux-pane-split'), AUX_EXCL = `${SP_BODY},${AUX_SP},${T('overview-panel')}`;
const WS_ATTRS =['data-project-id', `${SS}drop-id`, `${SS}id`, 'data-workspace-id', 'data-path'];
const TIME_RE = /^(?:刚刚|今天|昨天|now|just\s*now|today|yesterday|\d+\s*(?:s(?:ecs?|econds?)?|m(?:ins?|inutes?|os?)?|hrs?|hours?|days?|wks?|weeks?|months?|yrs?|years?|h|d|w|y|秒|分钟?|小时|天|周|星期|个月|月|年)(?:\s*(?:ago|前))?)$/i, RM_RE = /^(?:standard|ultra)$/;
const TRANK ={none:0, unread:1, waiting:2, running:3, error:4};
const{S:ST_LBL, T:TIER_LBL, R:RAIL_LBL}= JSON.parse('{"S":{"thinking":["正在思考","Thinking"],"task":["后台任务运行中","Running task"],"approval":["等待你的批准","Waiting for approval"],"question":["等待你的回复","Waiting for reply"],"error":["执行异常 · 点击查看","Needs attention"],"done-unread":["已完成 · 未读","Completed · Unread"],"settling":["正在收尾","Finishing up"]},"T":{"running":["运行中","Running"],"waiting":["待处理","Waiting"],"error":["异常","Error"],"unread":["未读","Unread"]},"R":{"new-conversation-button":["新建会话","New conversation"],"automations-button":["自动化","Automations"],"plugins-button":["插件","Plugins"],"settings-button":["设置","Settings"],"open-settings-button":["设置","Settings"]}}');
const S =(v)=> String(v || ''), isFn =(v)=> typeof v === 'function', nowMs =()=> Date.now();
const ga =(n, k)=> n?.getAttribute?.(k)?? null, g1 =(n, k)=> ga(n, k)=== '1', gt =(n, k)=> ga(n, k)=== 'true', gf =(n, k)=> ga(n, k)=== 'false';
const hasC =(n, c)=> !!n?.classList?.contains?.(c), chN =(n)=>(n?.children ? n.children.length:-1), pOf =(n)=> n?.parentElement || n?.parentNode || null;
const sa =(n, k, v)=>{try{n?.setAttribute?.(k, String(v));}catch{}}, ra =(n, k)=>{try{n?.removeAttribute?.(k);}catch{}};
const s1 =(n, k, on)=>{if(on){if(!g1(n, k))sa(n, k, '1');}else if(n?.hasAttribute?.(k))ra(n, k);};
const qs =(n, s)=>{try{return n?.querySelector?.(s)|| null;}catch{return null;}}, qsa =(n, s)=>{try{return n?.querySelectorAll?.(s)||[];}catch{return[];}};
const cl =(n, s)=>{try{return n?.closest?.(s)|| null;}catch{return null;}}, rm =(n)=>{try{n?.remove?.();}catch{}}, ok =(fn)=>{try{return fn();}catch{return null;}};
const sp =(n, k, v, p)=> ok(()=>(v == null ? n?.style?.removeProperty?.(k):n?.style?.setProperty?.(k, v, p)));
const off =(o)=> ok(()=> o?.disconnect?.()), dead =(n)=> !n || n.isConnected === false;
const app =(p, ...cs)=>{for(const c of cs)if(c)p?.appendChild?.(c);return p;};
const ins0 =(p, c)=>(p.firstChild ? p.insertBefore(c, p.firstChild):p.appendChild(c));
const isSel =(el)=> gt(el, DSEL)|| g1(el, DACT)|| hasC(el, 'is-active');
const toTier =(st)=>(st === 'error' ? 'error':(st === 'thinking' || st === 'task' || st === 'settling')? 'running':(st === 'approval' || st === 'question')? 'waiting':st === 'done-unread' ? 'unread':'none');
const isZh =(doc)=> S(doc?.documentElement?.lang).toLowerCase().startsWith('zh')|| /[\u4e00-\u9fff]/.test(S(qs(doc, T('new-conversation-button'))?.textContent));
const fmtLbl =(st, ms, zh)=>{const p = ST_LBL[st];return !p ? '':(st === 'thinking' || st === 'task' ? `${p[zh ? 0:1]} · ${Math.max(0.1, ms / 1000).toFixed(1)}s`:p[zh ? 0:1]);};
const mk =(doc, tag, cls, attrs, own)=>{const el = doc.createElement(tag);if(cls)el.className = cls;if(own)sa(el, OWNED, '1');if(attrs)for(const[k, v]of Object.entries(attrs))sa(el, k, v);return el;};
const tagKit =(n)=>{if(!n)return;if(S(n.tagName).toLowerCase()=== 'svg')sa(n, KIT_SVG, '1');for(const s of qsa(n, 'svg'))sa(s, KIT_SVG, '1');};
const isEdit =(el)=> !!(el &&(/^(?:INPUT|TEXTAREA|SELECT)$/i.test(S(el.tagName))|| gt(el, 'contenteditable')|| cl(el, '[contenteditable="true"],[data-lexical-editor="true"]')));
const cleanId =(v)=>{const s = S(v).trim();return !s || s === 'main-section-header' || s === 'standalone' ? '':s;};
const wsName =(h)=> S((qs(h, `${T('project-header-label')},.${PP}proj-name`)|| h)?.textContent).trim().replace(/\s+/g, ' ');
const isRedDoc =(h, d, s, f)=> d || s || f()|| ga(h, BR_MOT)=== 'off' || ga(h, CS_MOT)=== 'off' || g1(h, CS_BLUR)
||(!g1(h, CS_IGRM)&& ga(h, BR_MOT)!== 'full' && !RM_RE.test(S(ga(h, CS_MOT)))&& !!ok(()=> isFn(root.matchMedia)&& root.matchMedia('(prefers-reduced-motion: reduce)').matches));
const wsId =(h)=>{for(let c = h, d = 0;d < 7 && c;d += 1, c = pOf(c)){for(const k of WS_ATTRS){const v = cleanId(ga(c, k));if(v)return v;}if(ga(c, TID)=== 'conversation-list-sidebar')break;}return '';};
const inEx =(el, stop)=>{for(let c = el;c && c !== stop;c = pOf(c))if(g1(c, OWNED)|| hasC(c, SLOT_CLS)|| hasC(c, 'agy-row-actions')|| hasC(c, 'ag-br-kit-icon'))return true;return false;};
function detectWaiting(row){
let kind = '';const nodes =[];
if(g1(row, PP_Q)|| ga(row, DST_A)=== 'question')kind = 'question';
if(g1(row, PP_W)|| g1(row, PP_A)|| ga(row, DST_A)=== 'approval' || ga(row, AG_ST)=== 'waiting')kind = 'approval';
for(const el of qsa(row, WAIT_Q)){
if(!el || g1(el, KIT_SVG)|| g1(el, OWNED)|| inEx(el, row))continue;
const cls = S(ga(el, 'class')|| el.className), sig = `${ga(el, TID)|| ''} ${ga(el, AL)|| ''} ${ga(el, 'title')|| ''} ${ga(el, AG_ST)|| ''} ${ga(el, DST_A)|| ''}`;
const hit = /lucide-(?:circle-help|help-circle|message-circle-question)\b/i.test(cls)|| W_QUES.test(sig)? 'question'
:(hasC(el, 'ag-prism-sb-amber')|| /lucide-(?:shield-alert|shield-question|hand|bell-ring|alert-circle)\b/i.test(cls)|| W_APPR.test(sig)? 'approval':'');
if(!hit)continue;
if(hit === 'approval' || !kind)kind = hit;
const p = el.parentElement;
nodes.push(S(el.tagName).toLowerCase()=== 'svg' && p && p !== row && !S(p.textContent).trim()&& !inEx(p, row)? p:el);
}
return{kind, nodes};
}
function inferState(row, spEl, prev, fl, w){
if(g1(row, ROW_ERR)|| qs(row, `[${AG_ST}="error"],[${DST_A}="error"]`))return 'error';
if(fl === 2 || w?.kind === 'approval')return 'approval';
if(w?.kind === 'question')return 'question';
if(g1(row, ROW_RUN)|| !!spEl)return ga(spEl, TID)=== 'status-task-running' || g1(row, SUB_RUN)|| qs(row, `[${SUB_RUN}="1"],${OV_BG},${SP_TASK}`)? 'task':'thinking';
if(prev === 'thinking' || prev === 'task')return 'begin-settle';
if(prev === 'settling')return 'keep-settling';
return !isSel(row)&&(fl === 1 || prev === 'done-unread')? 'done-unread':'idle';
}
function createIconsStatusController(doc, opts){
const isSuspFn = isFn(opts?.isSuspended)? opts.isSuspended:()=> false;
let deadF = false, pol = 'dark', sus = false, col = false, rInit = false, lHome = false;
let lDirty = true, pDirty = true, eng = null, wid = 1, rSig = '', pKey = '', pCss = '';
let rBox = null, mPill = null, mList = null, lRow = null, mRaf = 0, pRaf = 0, hRaf = 0, tipT = 0;
let tipEl = null, tipTxt = null, tipAnc = null, tipM = '', tipSv = null, hiEl = null;
let obsTb = null, hObs = null, tObs = null, lRo = null, lObs = null, oList = null, bObs = null;
let wExp=true,mColAt=0,keepA=false,foldCool=0,unsubSt=null,subSt=null,lastSbRef=null,lastSpRef=null,lastSp2Ref=null,lastSbOpen=null,lastKdEv=null;
const Tms={},mCar=new Map(),mAv=new Map(),slots=new Map(),ovMem=new Map(),pIds=new Set();
const repSp=new Set(),mRows=new Set(),mTms=new Set(),rowIds=new WeakMap(),slotTid=new WeakMap(),lsns=[];
const brOf=n=>n?.getBoundingClientRect?.()||null,raf=fn=>(isFn(root.requestAnimationFrame)?root.requestAnimationFrame(fn):0),pn=n=>n?.parentNode||null;
const kitOf=()=>root.__agPrismBorealisKitEngine||null,de=()=>doc?.documentElement;
const gL=()=>qs(doc,LIST_SEL),gTb=()=>{for(const b of qsa(doc,TOGGLE_SEL))if(!cl(b,AUX_EXCL))return b;return null;},gSb=()=>qs(doc,SB_ROOT)||doc;
const vw=()=>Number(root.innerWidth||de()?.clientWidth||0),isB=v=>typeof v==='boolean';
const getSt=()=>{const s=mods.userProfile?.getCachedStore?.(doc);return isFn(s?.getState)?s:null;};
const getSb=s=>ok(()=>s?.getState?.()?.sideBar)||null;
const isAuxOpen=()=>{const sh=qs(doc,'.agy-sheet');return!!((sh&&(gt(sh,'data-side-panel-docked')||gt(sh,'data-side-panel-maximized')))||gt(qs(doc,AUX_BTN),AEXP)||g1(qs(doc,AUX_SP),AUX_DUAL));};
const isAuxMutex=()=>{const w=vw();return w>=MIN_KW&&w<MUTEX_W&&isAuxOpen();};
const shouldKeep=sb=>{const h=de();return!!(h&&!g1(h,CS_COL)&&isAuxMutex()&&(sb!==undefined?sb:getSb(getSt()))?.isOpen===true);};
const setKeep=on=>{const h=de(),nx=!!on;if(!h||nx===keepA)return;keepA=nx;if(nx){sa(h,KEEP_A,'1');sp(h,KEEP_W,KEEP_WV);}else{ra(h,KEEP_A);sp(h,KEEP_W,null);}};
const dispSb=open=>{const st=getSt();if(!isFn(st?.dispatch))return false;ok(()=>st.dispatch({type:SB_ACT,payload:!!open}));return true;};
const isHome=()=>g1(de(),BR_HOME),isRed=()=>isRedDoc(de(),deadF,sus,isSuspFn);
const isNatMo=isFn(root.MutationObserver)&&/\[native code\]/.test(S(root.MutationObserver));
const isColNow=kp=>{const h=de();if(!h)return false;if(g1(h,CS_COL))return true;if(kp)return false;const sb=getSb(getSt());if(isB(sb?.isOpen)&&!isAuxMutex())return !sb.isOpen;return gf(gTb(),AEXP);};
const mkObs=(el,o,fn)=>(isFn(root.MutationObserver)&&el?ok(()=>{const x=new root.MutationObserver(fn);x.observe(el,o);return x;}):null);
const hideSp=el=>{if(!el)return;s1(el,REP_SP,1);sp(el,'display','none','important');repSp.add(el);};
const setT=(k,fn,ms,f)=>{if(deadF||(!f&&Tms[k]))return;if(Tms[k])root.clearTimeout?.(Tms[k]);if(!isFn(root.setTimeout)){Tms[k]=0;fn();return;}let dn=0;const id=root.setTimeout(()=>{dn=1;Tms[k]=0;if(!deadF)fn();},ms);Tms[k]=dn?0:id;};
const tx =(e, v)=>{if(e)e.textContent = v;};
const pruneRefs =()=>{
for(const[k, v]of[...mCar])if(dead(k)|| dead(v)){rm(v);mCar.delete(k);}
for(const[k, v]of[...mAv])if(dead(k)|| dead(v.wrap)){rm(v.wrap);mAv.delete(k);}
for(const s of[repSp, mRows, mTms])for(const el of[...s])if(dead(el))s.delete(el);
if(lRow && dead(lRow)){lRow = null;pKey = '';}
if(tipAnc && dead(tipAnc))hideTip();
if(hiEl && dead(hiEl))hiEl = null;
};
const syncSet =(sc, carets)=>{
sc = sc || doc;if(!sc?.querySelectorAll)return;
const up = mods.userProfile?.getProfile?.(doc), hid = !!up?.privacyHidden, kit = carets ? kitOf():null;
const url = hid ? '':S(up?.effectiveAvatarUrl), ch = hid ? 'U':S(up?.initial1 || up?.initials || 'A'), tone = hid || !(up?.name || up?.email)? '':S(up?.tone);
const ns =(t, a)=>{const n = isFn(doc.createElementNS)? doc.createElementNS(SVG_NS, t):doc.createElement(t);for(const[k, v]of Object.entries(a))sa(n, k, v);return n;};
for(const btn of qsa(sc, SET_SEL)){
if(!btn || cl(btn, OWN_S))continue;
let r = mAv.get(btn);
if(!r || dead(r.wrap)|| r.wrap.parentNode !== btn){
if(r?.wrap)rm(r.wrap);
const wrap = mk(doc, 'span', 'ag-br-settings-avatar',{[AHID]:'true'}, 1);
const img = mk(doc, 'img', 'ag-br-settings-av-img',{alt:'', referrerpolicy:'no-referrer'});
img.addEventListener?.('error',()=> ra(wrap, 'data-has-img'));
const core = mk(doc, 'span', 'ag-br-settings-av-core');
app(wrap, img, core);sa(btn, SET_AV, '1');ra(btn, 'data-ag-br-icon-swapped');ins0(btn, wrap);
r ={wrap, img, core, n:-1, ch:'', tone:null, url:null};mAv.set(btn, r);
}
if(r.n !== chN(btn)){
for(const k of qsa(btn, '.ag-br-kit-icon'))rm(k);
for(const s of qsa(btn, 'svg'))if(!g1(s, KIT_SVG)&& !cl(s, OWN_S))hideSp(s);
r.n = chN(btn);
}
if(r.ch !== ch){tx(r.core, ch);r.ch = ch;}
if(r.tone !== tone){sp(r.core, '--av-bg', tone || null);sp(r.core, '--av-fg', tone ? '#fff':null);r.tone = tone;}
if(r.url !== url){if(url){sa(r.img, 'src', url);sa(r.wrap, 'data-has-img', '1');}else{ra(r.wrap, 'data-has-img');ra(r.img, 'src');}r.url = url;}
if(carets && !mCar.has(btn)){
const cSvg = ok(()=> kit?.iconChevronDown?.(12))|| app(ns('svg',{width:12, height:12, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', 'stroke-width':2}), ns('path',{d:'M6 9l6 6 6-6'}));
tagKit(cSvg);
const caret = app(mk(doc, 'span', 'ag-br-settings-caret',{[AHID]:'true'}, 1), cSvg);
app(btn, caret);mCar.set(btn, caret);
}
}
};
const syncCaretSt =()=>{
if(!mCar.size || !doc)return;
const open = gt(doc.getElementById?.('ag-br-qs-popover'), 'data-open')|| !!qs(doc, SET_DLG);
for(const btn of mCar.keys())s1(btn, SET_OP, open || gt(btn, AEXP)|| ga(btn, DST)=== 'open');
};
const rowTid =(el, pfx)=>{
const cid = ga(el, 'data-cascade-id')|| ga(el, 'data-conversation-id')|| ga(el, 'data-conv-id');
if(cid)return `${pfx}:${cid}`;
let id = rowIds.get(el);if(!id){id = `${pfx}:w${wid++}`;rowIds.set(el, id);}
return id;
};
const syncRowAttr =(row, st)=>{
if(!row?.setAttribute)return;
if(st && st !== 'idle'){
sa(row, ROW_ACT, '1');mRows.add(row);
for(const el of qsa(row, `span,time,.${PP}pin`)){
if(!el || g1(el, ROW_TM)|| inEx(el, row)|| cl(el, '.agy-row-shortcut-badge'))continue;
if(hasC(el, `${PP}pin`)|| hasC(el, `${PP}conv-time`)){sa(el, ROW_TM, '1');mTms.add(el);continue;}
if(el.children?.length > 0)continue;
const t = S(el.textContent).trim();
if(t && t.length <= 18 && TIME_RE.test(t)){sa(el, ROW_TM, '1');mTms.add(el);}
}
}else{s1(row, ROW_ACT, 0);mRows.delete(row);}
};
const unreg =(e, tid, rec)=>{
const r = rec || slots.get(tid)|| null;
ok(()=>{if(e?.unregisterThread)e.unregisterThread(tid);else if(e){e.setThreadState?.(tid, 'idle');const x = e.entries?.get?.(tid);if(x){ok(()=> e.clearSettleTimer?.(x));x.canvas = x.ctx = x.slotEl = null;e.entries.delete(tid);}e.syncRafLoop?.();}});
if(r?.slot){if(tipAnc === r.slot)hideTip();rm(r.slot);}
if(r?.host)syncRowAttr(r.host, 'idle');
slots.delete(tid);
};
const ensureEng =()=>{
if(eng || deadF)return eng;
const kit = kitOf();if(!isFn(kit?.SidebarStatusEngine))return null;
eng = ok(()=> new kit.SidebarStatusEngine({
theme:pol, isReducedMotion:isRed,
onSettleComplete(tid){
if(deadF || !eng)return;
const rec = slots.get(tid);
if(!rec || dead(rec.host)|| isSel(rec.host))return unreg(eng, tid, rec);
eng.setThreadState(tid, 'done-unread');rec.state = 'done-unread';syncRowAttr(rec.host, 'done-unread');
},
}));
ok(()=> eng?.refreshReducedMotion?.());
return eng;
};
const hideNat =(host, kept, wn)=>{
const ex = `${EX_S},.agy-row-actions`;
for(const s of qsa(host, `${NAT_SP},.${PP}spinner,.ag-prism-sb-spin,${NAT_DOT}`))if(s && s !== kept && !cl(s, ex))hideSp(s);
for(const d of qsa(host, '.bg-emerald-500,.bg-green-500,.bg-amber-500'))if(d && d !== kept && !S(d.textContent).trim()&& !cl(d, ex))hideSp(d);
if(wn)for(const n of wn)if(n && n !== kept)hideSp(n);
};
const ensureSlot =(tid, host, spEl, e, wn)=>{
let rec = slots.get(tid);
if(!rec || !rec.slot || rec.host !== host){
if(rec?.slot){if(tipAnc === rec.slot)hideTip();rm(rec.slot);}
const slot = mk(doc, 'span', SLOT_CLS,{[TID]:'borealis-status-badge',[DST]:'idle',[AHID]:'true'}, 1);
const mem = S(tid).startsWith('ov:') ? ovMem.get(tid) : null;
const t0 = mem && nowMs() - mem.at < 600000 ? mem.t0 : nowMs();
if (mem) ovMem.delete(tid);
rec ={host, slot, state:'idle', t0};
slots.set(tid, rec);slotTid.set(slot, tid);e.registerThread(tid, slot, 'idle');
}
const anc = pn(spEl)? spEl:(pn(wn?.[0])? wn[0]:null);
if(anc){hideSp(anc);hideNat(host, anc, wn);if(pn(rec.slot)!== pn(anc))pn(anc).insertBefore(rec.slot, anc);}
else{hideNat(host, null, wn);const last = host.lastElementChild, tg = qs(host, `.${PP}conv-meta`)||(last && S(last.className).includes('shrink-0')? last:host);if(pn(rec.slot)!== tg)app(tg, rec.slot);}
return rec;
};
const applyStatus =(tid, row, spEl, e, fl)=>{
const w = detectWaiting(row), prev = e.getThreadState(tid), des = inferState(row, spEl, prev, fl, w);
if(des === 'idle'){if(slots.has(tid)|| e.entries?.has?.(tid))unreg(e, tid, slots.get(tid));return syncRowAttr(row, 'idle');}
const rec = ensureSlot(tid, row, spEl, e, w.nodes);
let fs = prev;
if(des === 'begin-settle'){e.beginSettle(tid, prev === 'task' ? 'task':'thinking');fs = 'settling';}
else if(des !== 'keep-settling' && des !== prev){e.setThreadState(tid, des);fs = des;if(des === 'thinking' || des === 'task')rec.t0 = nowMs();}
rec.state = fs;syncRowAttr(row, fs);
};
const syncStatuses =(list)=>{
const e = ensureEng();if(!e || !doc?.querySelectorAll)return;
const alive = new Set(), sbSc = list || doc;
const skipSb = !lDirty && isNatMo && !!(lObs && list && list === oList && !qs(doc, '.ag-prism-sb-row'));
if(skipSb){
for(const[tid, rec]of slots)if(/^(?:sb|pp|st):/.test(tid)&& !dead(rec.host)&& !dead(rec.slot))alive.add(tid);
}else{
lDirty = false;
const scan =(sc, sel, pfx, spSel, fn)=>{for(const r of qsa(sc, sel)){const tid = rowTid(r, pfx);alive.add(tid);applyStatus(tid, r, qs(r, spSel), e, fn(r));}};
scan(sbSc, ROW_SB, 'sb', NAT_SP,(r)=>(qs(r, `[${TID}*="unread" i],.bg-emerald-500,.bg-green-500`)? 1:0));
scan(sbSc, ROW_PP, 'pp', `.${PP}spinner`,(r)=>(qs(r, '.ag-pp-ud')? 1:0));
scan(doc, '.ag-prism-sb-row', 'st', '.ag-prism-sb-spin',(r)=>(qs(r, '.ag-prism-sb-amber')? 2:0));
}
const setSt =(tid, host, spEl, kind, wn)=>{alive.add(tid);const r = ensureSlot(tid, host, spEl, e, wn);if(e.getThreadState(tid)!== kind){e.setThreadState(tid, kind);r.t0 = nowMs();}r.state = kind;};
const hasSwarm =(h)=> g1(h, A('swarm-glyph'))|| !!ga(h, A('member-kind'))|| !!qs(h, `.ag-br-swarm-glyph,.ag-br-swarm-glyph-slot,${T('borealis-swarm-glyph')},[${A('swarm-glyph')}]`)||(ga(h, TID)=== 'subagent-node' &&(isFn(mods.createSessionMastheadController)|| isFn(mods.createSwarmGlyphsController)));
const isTask =(spEl, h)=>{const t = ga(spEl, TID);return t === 'status-task-running' || t === 'task-running-spinner' || ga(h, TID)=== 'background-task-row';};
for(const ov of qsa(doc, OV_ROOT)){
const inSide=!!((ov.matches?.(SP_BODY)||cl(ov,SP_BODY))&&!cl(ov,T('overview-panel')));
for(const spEl of qsa(ov, OV_SP)){
if(!spEl || cl(spEl, `${ROW_SB},${EX_S},.agy-hover-actions`))continue;
const host = cl(spEl, SUB_H)||(inSide ? null:spEl.parentElement);if(!host)continue;
if(cl(spEl, `[${A('swarm-glyph')}="1"],${T('subagent-node')}`)|| hasSwarm(host)){hideSp(spEl);continue;}
setSt(rowTid(host, 'ov'), host, spEl, isTask(spEl, host)? 'task':'thinking', null);
}
for(const row of qsa(ov, OV_BGR)){
if(!row || cl(row, ROW_SB))continue;
const tid = rowTid(row, 'ov');if(alive.has(tid))continue;
let spEl = qs(row, `${NAT_SP},.animate-spin`);
if(!spEl)for(const sv of qsa(row, 'svg'))if(!g1(sv, KIT_SVG)&& !cl(sv, `${EX_S},.agy-hover-actions,button`)){spEl = sv;break;}
if(spEl)setSt(tid, row, spEl, 'task', null);
}
}
for(const hc of qsa(doc, HC_SEL)){
for(const spEl of qsa(hc, HC_SP)){
if(!spEl || cl(spEl, EX_S))continue;
if(spEl.hasAttribute?.(`${AG_ST}-dot`)&& cl(spEl.parentElement, NAT_SP)){hideSp(spEl);continue;}
const host = cl(spEl, `${ROW_SB},${SUB_H}`)|| spEl.parentElement;if(!host)continue;
const stA = ga(spEl, AG_ST)|| ga(host, AG_ST)|| '', w = detectWaiting(host);
setSt(rowTid(spEl, 'hc'), host, spEl, stA === 'error' ? 'error':(w.kind ||(stA === 'waiting' ? 'approval':(isTask(spEl, host)? 'task':'thinking'))), w.nodes);
}
}
const ovOpen=!!qs(doc,T('overview-panel')),fbRun=!!ok(()=>root.__agPrismHostEnhancer?.getActiveFiberSubagents?.(doc)?.hasActive||root.__agPrismHostEnhancer?._activeFiberSubagents?.hasActive);
for(const[tid, rec]of[...slots])if(!alive.has(tid)|| dead(rec.host)|| dead(rec.slot)){
if(S(tid).startsWith('ov:') && !ovOpen && (rec.state === 'thinking' || rec.state === 'task' || rec.state === 'approval' || rec.state === 'question')){
if(ovMem.size >= 32) ovMem.delete(ovMem.keys().next().value);
ovMem.set(tid, { state: rec.state, t0: rec.t0, at: nowMs() });
}
unreg(e, tid, rec);
}
if(ovMem.size && !ovOpen && !fbRun){const now = nowMs();for(const[k, v]of ovMem)if(now - v.at > 30000)ovMem.delete(k);}
if(e.entries?.entries)for(const[tid, x]of[...e.entries])if(!slots.has(tid)|| dead(x?.slotEl))unreg(e, tid, slots.get(tid)|| null);
};
const hideTip =()=>{if(tipT){root.clearInterval?.(tipT);tipT = 0;}if(tipSv){sa(tipSv[0], 'title', tipSv[1]);tipSv = null;}tipAnc = null;tipM = '';if(tipEl)sa(tipEl, VIS, '0');};
const resRailTip =(el)=>{
if(!el)return null;
const zh = isZh(doc), idx = zh ? 0:1;
if(hasC(el, `${RL}mono-btn`)){
const name = S(ga(el, R_TIP)|| ga(el, AL)).trim();if(!name)return null;
const tier = ga(el, R_TIER)|| 'none';
return{text:name +(TIER_LBL[tier]? ` · ${TIER_LBL[tier][idx]}`:''), state:tier === 'none' ? 'rail':tier};
}
if(!col)return null;
const id = ga(el, TID)|| '', fb = RAIL_LBL[id]? RAIL_LBL[id][idx]:(hasC(el, 'ag-cs-sb-more-btn')?(zh ? '更多':'More'):'');
const text = fb || S(ga(el, AL)||(tipSv?.[0]=== el ? tipSv[1]:ga(el, 'title'))).trim();
return text ?{text, state:'rail'}:null;
};
const updTip =()=>{
if(!tipEl || dead(tipAnc))return hideTip();
if(tipM === 'rail'){const i = resRailTip(tipAnc);if(!i)return hideTip();sa(tipEl, DST, i.state);if(tipTxt)tipTxt.textContent = i.text;return;}
const tid = slotTid.get(tipAnc), rec = tid ? slots.get(tid):null, st = rec?.state || ga(tipAnc, DST)|| 'idle';
const lbl = st && st !== 'idle' ? fmtLbl(st, nowMs()-(rec?.t0 || nowMs()), isZh(doc)):'';
if(!lbl)return hideTip();
sa(tipEl, DST, st);if(tipTxt)tipTxt.textContent = lbl;
};
const showTip =(anc, mode)=>{
if(deadF || !anc?.getBoundingClientRect || !doc?.body ||(mode !== 'rail' && ga(anc, DST)=== 'idle'))return;
if(tipSv && tipSv[0]!== anc){sa(tipSv[0], 'title', tipSv[1]);tipSv = null;}
if(mode === 'rail' && !tipSv && anc.hasAttribute?.('title')){const t = ga(anc, 'title');if(t !== null){tipSv =[anc, t];ra(anc, 'title');}}
if(!tipEl || !tipEl.isConnected){tipTxt = mk(doc, 'span');tipEl = app(mk(doc, 'div', 'ag-br-status-tooltip',{role:'tooltip',[VIS]:'0'}, 1), mk(doc, 'span', 'ag-br-status-tooltip-dot'), tipTxt);doc.body.appendChild(tipEl);}
tipAnc = anc;tipM = mode || 'status';updTip();if(!tipAnc)return;
const r=brOf(anc),tw=tipEl.offsetWidth||112,th=tipEl.offsetHeight||26,w0=root.innerWidth||1280,vh=root.innerHeight||800;
let lf=r.right+10;if(lf+tw+10>w0)lf=Math.max(8,r.left-tw-10);
tipEl.style.left = `${Math.round(lf)}px`;tipEl.style.top = `${Math.round(Math.max(8, Math.min(vh - th - 8, r.top +(r.height - th)/ 2)))}px`;
sa(tipEl, VIS, '1');if(tipT){root.clearInterval?.(tipT);tipT = 0;}
if(tipM === 'status'){const st = ga(anc, DST);if((st === 'thinking' || st === 'task')&& isFn(root.setInterval)&& !isRed())tipT = root.setInterval(updTip, 200);}
};
const onScroll =()=>{if(tipAnc)hideTip();};
const detachL =()=>{off(lRo);off(lObs);ok(()=> oList?.removeEventListener?.('scroll', onScroll, false));lRo = lObs = oList = null;lDirty = pDirty = true;};
const schedPRaf =()=>{
if(deadF)return;pDirty = true;
if(!isFn(root.requestAnimationFrame))return syncPill(true);
if(!pRaf)pRaf = raf(()=>{pRaf = 0;if(!deadF)syncPill(true);});
};
const obsList =(list)=>{
if(list === oList)return;
detachL();oList = list;if(!list)return;
if(isFn(root.ResizeObserver))lRo = ok(()=>{const x = new root.ResizeObserver(()=>{if(!deadF)schedPRaf();});x.observe(list);return x;});
const isSbIgn =(n)=> !n || n.nodeType !== 1 || cl(n, `${OWN_S},[data-testid*="overlay-scrollbar"]`);
lObs = mkObs(list,{childList:true, subtree:true, attributes:true, attributeFilter:LIST_ATTRS},(muts)=>{
let dirtyL = false, dirtyP = false;
for(const m of muts){
const t = m.target;
if(isSbIgn(t))continue;
if(m.type === 'attributes'){
if(m.attributeName === 'class' && !ok(()=> t.matches?.(`${ROW_SB},${ROW_PP},${PROJ_HDR},${TOGGLE_SEL},.ag-prism-sb-row,button,a`)))continue;
dirtyL = true;
if(m.attributeName === DSEL || m.attributeName === DACT || !lRow || dead(lRow)|| t === lRow || t === list ||(m.attributeName === 'class' && t.contains?.(lRow))|| cl(t, `${PROJ_HDR},.${PP}proj-btn,.${PP}sec-toggle,${TOGGLE_SEL}`))dirtyP = true;
}else if(m.type === 'childList'){
if(m.addedNodes?.length || m.removedNodes?.length){
let real = false;
for(const n of m.addedNodes ||[])if(!isSbIgn(n)){real = true;break;}
if(!real)for(const n of m.removedNodes ||[])if(!isSbIgn(n)){real = true;break;}
if(!real)continue;
}
dirtyL = true;
if(!lRow || dead(lRow)||(t !== lRow && !lRow.contains?.(t)))dirtyP = true;
}
}
if(dirtyL || dirtyP){if(dirtyL)lDirty = true;if(dirtyP)pDirty = true;schedSync(64);}
});
ok(()=> list.addEventListener?.('scroll', onScroll,{passive:true}));
};
const readPill=(list,c,h,f)=>{
if(!list?.getBoundingClientRect)return{m:0};
const row=c||h?null:qs(list,ACT_ROW);
if(!row?.getBoundingClientRect)return{m:1,clr:1,imm:!!(c||h)};
if(!f&&!pDirty&&isNatMo&&lRo&&lObs&&list===mList&&row===lRow&&pn(mPill)===list&&g1(mPill,VIS)&&pKey)return{m:2};
const lr=brOf(list),rr=brOf(row);
if(rr.width<8||rr.height<8||lr.width<20)return{m:1,clr:0,imm:false};
return{m:3,row,px:Math.round(rr.left-lr.left+(list.scrollLeft||0)),py:Math.round(rr.top-lr.top+(list.scrollTop||0)),pw:Math.round(rr.width),ph:Math.round(rr.height)};
};
const clrPill=(list,clr)=>{if(mPill)sa(mPill,VIS,'0');if(list)ra(list,M_RDY);if(clr)lRow=null;pKey='';};
const applyPill=(list,s,f)=>{
if(deadF||!doc)return;
if(!list){if(hRaf){root.cancelAnimationFrame?.(hRaf);hRaf=0;}if(mList){ra(mList,M_RDY);mList=null;}pKey='';return detachL();}
obsList(list);
if(!list.getBoundingClientRect){if(mList){ra(mList,M_RDY);mList=null;}return;}
if(mList!==list){if(mList)ra(mList,M_RDY);if(mPill&&pn(mPill)!==list){rm(mPill);mPill=null;}mList=list;pKey='';}
if(!mPill||pn(mPill)!==list){mPill=mk(doc,'div','ag-br-side-pill-indicator',{[AHID]:'true',[VIS]:'0'},1);ins0(list,mPill);}
pDirty=false;if(!s||s.m===2)return;
if(s.m!==3){
if(!s.imm&&g1(list,M_RDY)&&isFn(root.requestAnimationFrame)){
if(!hRaf)hRaf=raf(()=>{hRaf=0;if(deadF)return;const cl0=gL(),rs=readPill(cl0,col,isHome(),true);if(rs.m===3)applyPill(cl0,rs,false);else{clrPill(cl0,rs.clr);if(mList&&mList!==cl0)ra(mList,M_RDY);}});
return;
}
if(hRaf){root.cancelAnimationFrame?.(hRaf);hRaf=0;}
return clrPill(list,s.clr);
}
if(hRaf){root.cancelAnimationFrame?.(hRaf);hRaf=0;}
const{row,px,py,pw,ph}=s,pk=`${pw}:${ph}:${px}:${py}:${row===lRow?1:0}`;
if(!f&&pk===pKey&&g1(mPill,VIS))return;
pKey=pk;
const sn=!!(f||!lRow||lRow===row||isRed());
s1(mPill,DINST,sn);
mPill.style.width=`${pw}px`;mPill.style.height=`${ph}px`;mPill.style.transform=`translate3d(${px}px,${py}px,0)`;
sa(mPill,VIS,'1');sa(list,M_RDY,'1');lRow=row;
if(sn&&isFn(root.requestAnimationFrame)){if(mRaf)root.cancelAnimationFrame?.(mRaf);mRaf=raf(()=>{mRaf=0;if(!deadF&&mPill)ra(mPill,DINST);});}
};
const syncPill =(f)=>{if(!deadF && doc){const l = gL();applyPill(l, readPill(l, col, isHome(), f), f);}};
const refPartIds =()=>{
const txt = S(doc?.getElementById?.('ag-prism-partitions-hide-css')?.textContent);
if(txt === pCss)return;
pCss = txt;pIds.clear();
const re = /data-sidebar-section(?:-drop)?-id="([^"]+)"/g;
let m;while((m = re.exec(txt)))pIds.add(m[1].replace(/\\(.)/g, '$1'));
};
const isHdrHid =(hdr, list)=>{
if(dead(hdr))return true;
const isP = hasC(hdr, `${PP}proj-btn`);
const cG = isP ?(cl(hdr, `.${PP}grid[data-collapsed="1"]`)||(cl(hdr, `.${PP}section[data-collapsed="true"]`)? cl(hdr, `.${PP}grid`):null)):null;
for(let inG = !!cG, cur = hdr;cur && cur !== list && cur !== doc && cur !== de();cur = pOf(cur)){
if(cur.hidden === true || gt(cur, AHID)|| g1(cur, 'data-ch17-hidden')|| g1(cur, 'data-ag-pp-hidden'))return true;
if(!isP && pIds.size){const sid = ga(cur, `${SS}drop-id`)|| ga(cur, `${SS}id`);if(sid && pIds.has(sid))return true;}
const st = cur.style;
if(st?.display === 'none' ||(!inG &&(st?.visibility === 'hidden' || st?.pointerEvents === 'none')))return true;
if(cur === cG)inG = false;
}
return false;
};
const wsHdrs =(l)=>{if(!l?.querySelectorAll)return[];refPartIds();return[...qsa(l, `.${PP}proj-btn`), ...qsa(l, PROJ_HDR)].filter((h)=> !isHdrHid(h, l));};
const collectWs =(list)=>{
const out =[], sI = new Set(), sN = new Set();
for(const hdr of wsHdrs(list)){
if(out.length >= 14)break;
const name = wsName(hdr), id = wsId(hdr), norm = name.toLowerCase();
if(!name ||(id ? sI.has(id):sN.has(norm)))continue;
if(id)sI.add(id);sN.add(norm);
const grp = cl(hdr, `.${PP}project`)|| cl(hdr, `[${SS}drop-id],[${SS}id]`)|| cl(hdr, T('project-header-container'))?.parentElement || hdr.parentElement?.parentElement;
let active = false, tier = 'none';
for(const row of qsa(grp, `${ROW_SB},${ROW_PP}`)){
if(isSel(row))active = true;
const t = toTier(ga(qs(row, SLOT_S), DST)||(g1(row, ROW_RUN)? 'thinking':'idle'));
if(TRANK[t]> TRANK[tier])tier = t;
}
out.push({id, name, norm, active, tier});
}
return out;
};
const expandWs =(id, norm)=>{
wExp = true;mColAt = 0;
const html = de(), tb = gTb();ra(html, CS_COL);
if(isAuxMutex()&&dispSb(true))schedSync(0);
else if(gf(tb,AEXP))ok(()=>tb.click());
schedSync(20);
setT('exp',()=>{
const hs = wsHdrs(gL()), live =(id && hs.find((h)=> wsId(h)=== id))|| hs.find((h)=> wsName(h).toLowerCase()=== norm)|| null;
if(dead(live))return;
const sec = cl(live, `.${PP}section[data-collapsed="true"]`);
if(sec)ok(()=> qs(sec, `.${PP}sec-toggle`)?.click?.());
if(gf(live, AEXP))ok(()=> live.click());
ok(()=> live.scrollIntoView?.({block:'nearest', behavior:isRed()? 'auto':'smooth'}));
if(hiEl && hiEl !== live)ra(hiEl, WS_HI);
hiEl = live;sa(live, WS_HI, '1');
if(isFn(root.setTimeout))setT('hi',()=>{if(hiEl)ra(hiEl, WS_HI);hiEl = null;}, 700, 1);
}, 95, 1);
};
const syncRail =(la, na, kp)=>{
const html = de();if(!html)return;
const keep = typeof kp === 'boolean' ? kp:shouldKeep();
setKeep(keep);
const next = typeof na === 'boolean' ? na:isColNow(keep);
if(!rInit){rInit = true;wExp = !next;}
const chg = next !== col;
if(chg && !next)wExp = true;
col = next;s1(html, COL_A, next);
if(chg){
pDirty = true;hideTip();
const dt ={expanded:!next, collapsed:next};
ok(()=>{if(isFn(root.CustomEvent))root.dispatchEvent?.(new root.CustomEvent('ag-borealis-sidebar-toggle',{detail:dt}));root.__agPrismBorealis?.onSidebarToggle?.(dt);});
}
const list = la !== undefined ? la:gL();if(!list)return;
if(!rBox || pn(rBox)!== list){rm(rBox);rBox = mk(doc, 'div', `${RL}monograms`,{role:'list'}, 1);app(list, rBox);rSig = '';}
if(!next)return;
const wsList = collectWs(list), sig = wsList.map((w)=> `${w.id || w.norm}:${w.name}:${w.active ? 1:0}:${w.tier}`).join('|');
if(sig === rSig)return;
rSig = sig;
while(rBox.firstChild)rBox.removeChild(rBox.firstChild);
if(!wsList.length)return;
app(rBox, mk(doc, 'div', `${RL}divider`,{[AHID]:'true'}));
const kit = kitOf();
for(const ws of wsList){
const btn = mk(doc, 'button', `${RL}mono-btn`,{role:'listitem',[R_TIP]:ws.name,[R_TIER]:ws.tier,[AL]:ws.name});
btn.type = 'button';if(ws.id)sa(btn, 'data-project-id', ws.id);if(ws.active)sa(btn, DACT, '1');
const f = ok(()=> kit?.iconWorkspaceFolder?.(16));
if(f){tagKit(f);app(btn, f);}else tx(btn, ws.name.slice(0, 1).toUpperCase());
if(ws.tier !== 'none')app(btn, mk(doc, 'span', `${RL}status-dot`,{'data-tier':ws.tier,[AHID]:'true'}));
btn.addEventListener('click',()=>{hideTip();expandWs(ws.id, ws.norm);});
app(rBox, btn);
}
};
const runBatch=(full)=>{
const list=gL(),kp=shouldKeep(),nc=isColNow(kp),hm=isHome();
if(nc!==col||hm!==lHome||kp!==keepA)pDirty=true;
lHome=hm;
if(full){pruneRefs();syncSet(gSb(),1);syncStatuses(list);}
syncRail(list,nc,kp);syncCaretSt();
if(!nc&&!hm&&(pDirty||list!==mList)&&isNatMo&&isFn(root.requestAnimationFrame)){
if(!pRaf)pRaf=raf(()=>{pRaf=0;syncPill(false);});
return;
}
applyPill(list,readPill(list,nc,hm,false),false);
};
const schedSync =(ms)=> setT('loc',()=> runBatch(false), ms == null ? 16:ms);
const hasHc =()=>{for(const k of slots.keys())if(k.startsWith('hc:'))return true;return false;};
const bindStore=()=>{
const st=getSt();if(!st||!isFn(st.subscribe)||(unsubSt&&subSt===st))return;
if(unsubSt){ok(unsubSt);unsubSt=subSt=null;}
const init=ok(()=>st.getState?.())||null;
lastSbRef=init?.sideBar||null;lastSpRef=init?.sidePanel||null;lastSp2Ref=init?.sidePanelV2||null;lastSbOpen=isB(lastSbRef?.isOpen)?lastSbRef.isOpen:null;subSt=st;
unsubSt=ok(()=>st.subscribe(()=>{
if(deadF)return;
const cur=ok(()=>st.getState?.())||null,sb=cur?.sideBar||null,sp0=cur?.sidePanel||null,sp2=cur?.sidePanelV2||null;
if(sb===lastSbRef&&sp0===lastSpRef&&sp2===lastSp2Ref)return;
const spChg=sp0!==lastSpRef||sp2!==lastSp2Ref;lastSbRef=sb;lastSpRef=sp0;lastSp2Ref=sp2;
const op=isB(sb?.isOpen)?sb.isOpen:null,prev=lastSbOpen;lastSbOpen=op;
if(prev===true&&op===false&&sb?.wasAutoClosed!==true){
const now=nowMs();
if(now-mColAt>600&&vw()>=MIN_KW&&now>=foldCool&&isFn(st.dispatch)){
foldCool=now+1200;wExp=true;
const run=()=>{if(deadF||nowMs()-mColAt<=600||vw()<MIN_KW)return;const s2=getSb(st);if(s2?.isOpen===false&&s2?.wasAutoClosed!==true){ok(()=>st.dispatch({type:SB_ACT,payload:true}));schedSync(0);}};
if(typeof Promise==='function')Promise.resolve().then(run);else run();
return;
}
}
if(prev!==op||(spChg&&vw()>=MIN_KW&&vw()<MUTEX_W)){pDirty=true;schedSync(0);}
}))||null;
};
const interceptMutex=e=>{
if(!isAuxMutex())return false;
const st=getSt();if(!isFn(st?.dispatch))return false;
const wantOpen=g1(de(),CS_COL)?true:getSb(st)?.isOpen!==true;
ok(()=>{e.preventDefault?.();e.stopPropagation?.();e.stopImmediatePropagation?.();});
if(wantOpen){wExp=true;mColAt=0;ra(de(),CS_COL);}else{wExp=false;mColAt=nowMs();}
ok(()=>st.dispatch({type:SB_ACT,payload:wantOpen}));setKeep(shouldKeep());pDirty=true;schedSync(0);return true;
};
const setupWatchers=()=>{
bindStore();
if(!lsns.length&&doc?.addEventListener){
const addL=(t,ev,fn,cap)=>{if(t?.addEventListener){t.addEventListener(ev,fn,cap);lsns.push([t,ev,fn,cap]);}};
const flipM=()=>{const cur=getSb(getSt()),exp=isB(cur?.isOpen)?cur.isOpen&&!g1(de(),CS_COL):!col;if(exp){wExp=false;mColAt=nowMs();}else{wExp=true;mColAt=0;}};
addL(doc,'pointerover',e=>{
const s=cl(e.target,SLOT_S);if(s){if(s!==tipAnc)showTip(s,'status');return;}
if(col){const rb=cl(e.target,R_TIP_S);if(rb&&rb!==tipAnc)showTip(rb,'rail');}
else if(cl(e.target,`${ROW_SB},${ROW_PP}`))setT('hc2',()=>{if(qs(doc,HC_SEL))syncStatuses(gL());},340,1);
},true);
addL(doc,'pointerout',e=>{if(tipAnc&&(!e.relatedTarget||!tipAnc.contains?.(e.relatedTarget))&&(e.target===tipAnc||tipAnc.contains?.(e.target)))hideTip();},true);
addL(doc,'pointerdown',()=>{if(tipAnc)hideTip();},true);
addL(doc,'click',e=>{
const tbHit=cl(e.target,TOGGLE_SEL);
if(tbHit&&!cl(tbHit,AUX_EXCL)){if(!interceptMutex(e))flipM();}
if(cl(e.target,CLK_SYNC)){lDirty=pDirty=true;schedSync(18);}
},true);
const onKd=e=>{
if(!e||e===lastKdEv||e.defaultPrevented||isEdit(e.target))return;
const k=S(e.key),isBr=k==='['&&!e.ctrlKey&&!e.metaKey&&!e.altKey,isModB=(e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&k.toLowerCase()==='b';
if(!isBr&&!isModB)return;
lastKdEv=e;if(isModB&&interceptMutex(e))return;flipM();
};
if(root!==doc&&isFn(root.addEventListener))addL(root,'keydown',onKd,true);
addL(doc,'keydown',onKd,true);addL(root,'blur',hideTip,false);
addL(root,'resize',()=>{hideTip();const kp=shouldKeep();if(kp!==keepA)setKeep(kp);pDirty=true;schedSync(24);},false);
}
if(!hObs&&de())hObs=mkObs(de(),{attributes:true,attributeFilter:[CS_COL,CS_RES,BR_HOME,CS_BLUR,BR_MOT,CS_MOT,CS_IGRM]},muts=>{
let lay=false,mot=false;for(const m of muts||[]){const a=m?.attributeName;if(!a||a===CS_COL||a===CS_RES||a===BR_HOME)lay=true;else mot=true;}
if(mot)ok(()=>eng?.refreshReducedMotion?.());
if(lay){const kp=shouldKeep();if(kp!==keepA)setKeep(kp);pDirty=true;schedSync(0);}
});
const tb=gTb();
if(tb!==obsTb){off(tObs);tObs=null;obsTb=tb;if(tb)tObs=mkObs(tb,{attributes:true,attributeFilter:[AEXP]},()=>{const kp=shouldKeep();if(kp!==keepA){setKeep(kp);runBatch(false);return;}pDirty=true;schedSync(0);});}
if(!bObs&&doc?.body)bObs=mkObs(doc.body,{childList:true},()=>{if(!deadF&&(qs(doc,HC_SEL)||hasHc()))setT('hc',()=>syncStatuses(gL()),16);});
};
const sync=(np,ns,overviewOnly=false)=>{
if(deadF)return;
const norm=np==='light'?'light':'dark',chg=norm!==pol;
pol=norm;if(isB(ns))sus=ns;if(chg)lDirty=true;
if(overviewOnly&&!chg&&!lDirty&&!pDirty&&oList&&oList===gL())return syncStatuses(oList);
setupWatchers();runBatch(true);
if(eng){if(chg)eng.setTheme(pol);eng.refreshReducedMotion();}
};
const setSuspended=f=>{const n=!!f;if(n===sus)return;sus=n;if(n)hideTip();eng?.refreshReducedMotion?.();};
const destroy=()=>{
if(deadF)return;deadF=true;hideTip();
for(const k in Tms)if(Tms[k]){root.clearTimeout?.(Tms[k]);Tms[k]=0;}
for(const r of[mRaf,pRaf,hRaf])if(r)root.cancelAnimationFrame?.(r);mRaf=pRaf=hRaf=0;
if(hiEl){ra(hiEl,WS_HI);hiEl=null;}
for(const o of[hObs,tObs,bObs])off(o);hObs=tObs=obsTb=bObs=null;detachL();
for(const[t,ev,fn,cap]of lsns)ok(()=>t.removeEventListener?.(ev,fn,cap));
lsns.length=0;ok(unsubSt);unsubSt=subSt=lastSbRef=lastSpRef=lastSp2Ref=lastSbOpen=lastKdEv=null;
ok(()=>eng?.destroy?.());eng=null;
if(keepA||g1(de(),KEEP_A)){ra(de(),KEEP_A);sp(de(),KEEP_W,null);}keepA=false;
ra(de(),COL_A);ra(mList,M_RDY);for(const n of[mPill,rBox,tipEl])rm(n);
mList=mPill=rBox=tipEl=tipTxt=lRow=null;pKey='';pIds.clear();ovMem.clear();
const clrM=(m,attr,fn)=>{for(const[k,v]of m){if(attr)ra(k,attr);rm(fn?fn(v):v);}m.clear();};
const clrS=(s,attr,prop)=>{for(const el of s){ra(el,attr);if(prop)sp(el,prop,null);}s.clear();};
clrM(mCar,SET_OP);clrM(mAv,SET_AV,v=>v.wrap);clrM(slots,null,v=>v.slot);
clrS(mRows,ROW_ACT);clrS(mTms,ROW_TM);clrS(repSp,REP_SP,'display');
};
return{
sync, setSuspended, destroy,
getDebugState:()=>({polarity:pol, suspended:sus, isCollapsed:col, userWantedExp:wExp, auxKeepActive:keepA, storeBound:!!unsubSt, mountedCaretCount:mCar.size, mountedAvatarCount:mAv.size, statusSlotCount:slots.size, engineEntryCount:eng?.entries?.size ?? 0, mercuryReady:g1(mList, M_RDY), rafActive:!!eng?.isRafActive?.()}),
};
}
mods.createIconsStatusController = createIconsStatusController;
})(typeof window !== 'undefined' ? window:globalThis);
