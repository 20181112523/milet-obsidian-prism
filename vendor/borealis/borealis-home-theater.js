(function(root){
'use strict';
if(!root)return;
const mods=(root.__agPrismBorealisModules=root.__agPrismBorealisModules||{});
const hh=mods.homeHelpers||{},u=hh.u||{};
const SVG_NS='http://www.w3.org/2000/svg',OWNED=u.OWNED||'data-ag-prism-theme-pack-owned',fin=u.fin||Number.isFinite;
const T=u.T||((s)=>`[data-testid="${s}"]`),qs=u.qs,qsa=u.qsa,sa=u.sa,ga=u.ga,ra=u.ra,sp=u.sp,rect=u.rect,clamp=u.clamp,pnow=u.pnow,rAF=u.rAF,cAF=u.cAF,fx=u.fx,addAll=u.addAll,mkNode=u.mkNode;
const isOff=(h)=>Boolean(h?.isReduced?.()||h?.isSuspended?.()),clearT=(id)=>{if(id)root.clearTimeout?.(id);return 0;};
const hasR=()=>typeof root.requestAnimationFrame==='function',par=(n)=>n?.parentElement||null,has=(a,b)=>Boolean(a?.contains?.(b)),ap=(p,c)=>p.appendChild(c);
const WEEKDAYS_ZH=['周日','周一','周二','周三','周四','周五','周六'];
const DEFAULT_SUBTITLE='把想法丢给我，一起造出来',FOCUS_SUBTITLE='键入 / 唤起技能、@ 引用文件，或直接回车跃入工作台';
const CLOCK_SHAPE_KEY='borealis:v4:home-clock-shape',CLOCK_MODE_KEY='borealis:v4:home-clock-mode',SKIN_STORAGE_KEY='borealis:v4:skin',USAGE_CACHE_KEY='ag_br_last_real_usage_v1';
const ORB_RETRY_MS=[160,420,950];
const VELVET_FALLBACK_B64={pile:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg==',normal:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaPj/HwAGggL/s75RMwAAAABJRU5ErkJggg=='};
const PROP_HINTS={prism_star:'缎面陶瓷四芒星 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩',brace_sculpture:'陶瓷花括号 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩',torus_pair:'双色陶瓷双环 · 轻掠极光球安全圈可激起张力丝带',glass_keycap:'陶瓷指令键帽 · 轻点让极光球转眸致意'};
const BEADS=['#cc8a64','#6a8f85','#6aa89a','#957fd4'],WS_SKIP=/^(?:select|choose|no\s+|default|main\s+branch|this\s+(?:computer|pc|mac|device|machine)|local(?:\s+(?:machine|host|device))?|localhost|remote|ssh|wsl|此电脑|本机|本地(?:电脑|机器)?|当前设备|选择|新建|切换|工作区|分支|项目)/i,MACH_RE=/machine|computer|remote|host|device|target|env/i;
const cjkU=(s)=>{let w=0;for(const ch of String(s||''))w+=ch.charCodeAt(0)>127?1:0.56;return w;};
const fitU=(s,mx)=>{let out='',w=0;const arr=Array.from(String(s||''));for(let i=0;i<arr.length;i+=1){const cw=arr[i].charCodeAt(0)>127?1:0.56;if(w+cw>mx){while(out&&w+1>mx){const ch=Array.from(out).pop();out=out.slice(0,-ch.length);w-=ch.charCodeAt(0)>127?1:0.56;}return `${out.replace(/[\s·\-_/…]+$/,'')}…`;}out+=arr[i];w+=cw;}return out;};
const cleanLbl=(s,mx=24)=>{const t=String(s||'').replace(/\s+/g,' ').trim();return !t||WS_SKIP.test(t)?'':t.slice(0,mx);};
const cleanBr=(s)=>{const p=String(s||'').split(/\s*[·•|]\s*/).map((x)=>x.trim()).filter(Boolean),t=cleanLbl(p[p.length-1]||'',28).replace(/^(?:feat|fix|chore|refactor|release|hotfix)\//i,'').replace(/(?:\.\.\.|…)+$/,'').trim();return t&&!WS_SKIP.test(t)?t:'';};
function readWsCtx(doc,hEl){
const sc=hEl||doc;let proj='',br='';const qks=[];
if(!sc?.querySelector)return{proj,br,qks,sig:''};
proj=cleanLbl(qs(sc,'[data-testid*="project-selector"],[data-testid*="workspace-selector"]')?.textContent,24);
br=cleanBr(qs(sc,'[data-testid*="branch-selector"]')?.textContent);
if(!proj||!br)for(const b of qsa(qs(sc,'[data-ag-br-home-ws-bar="1"]'),'button,[role="combobox"],[role="button"]')){
if(MACH_RE.test(`${ga(b,'data-testid')} ${ga(b,'aria-label')}`))continue;
const raw=String(b.textContent||'').replace(/\s+/g,' ').trim(),tx=cleanLbl(raw,24);if(!tx)continue;
if(!proj)proj=tx;else if(!br&&tx!==proj){const cb=cleanBr(raw);if(cb&&cb!==proj){br=cb;break;}}
}
for(const n of qsa(sc,QUICK_SEL)){
if(n.closest?.('.ag-br-home-stage-layer'))continue;
const tx=String(n.textContent||'').replace(/\s+/g,' ').trim();
if(tx.length>=4&&tx.length<=80&&!qks.includes(tx)){qks.push(tx);if(qks.length>=4)break;}
}
return{proj,br,qks,sig:`${proj}|${br}|${qks.join('~')}`};
}
function buildSparks(ctx){
const p=ctx?.proj||'',b=ctx?.br||'',pShort=p&&p.length<=7&&cjkU(p)<=4?p:'',bShort=b&&b.length<=7&&cjkU(b)<=4?b:'',pAbr=p?fitU(p,4.4):'',pN=p||'当前仓库',bP=b?`（${b} 分支）`:'';
const base=[
['ws-diff',pShort?`梳理 ${pShort} 改动`:(p?`${pAbr} 改动`:'梳理近期改动'),`梳理 ${pN}${bP} 近期核心改动与回归风险，列出验收清单`],
['ws-perf',pShort?`体检 ${pShort} 性能`:'体检本仓性能',`对 ${pN} 进行模块依赖与渲染性能体检，给出优化清单`],
['ws-edge',bShort?`审 ${bShort} 边界`:(b?'审查当前分支':'审查边界用例'),`针对 ${pN}${bP} 补充边界条件与异常恢复测试`],
['ws-rel',pShort?`${pShort} 发版核对`:'生成发版核对',`汇总 ${pN}${bP} 本轮改动，生成变更日志与发版核对单`],
['craft-plan','拆解需求方案',`结合 ${pN} 架构，将接下来的目标拆解为最小风险分步方案`],
['craft-bug','定位 Bug 根因',`排查 ${pN}${bP} 中的异常现象，先溯源根因再给最小修复`],
['craft-ui','精修界面动效',`审视 ${pN} 的交互层级、配色耐看度与弹簧微动效，给精修建议`],
['craft-ref','重构高耦合模块',`找出 ${pN} 中高耦合模块，设计零破坏性的拆分重构路径`],
['auto-test','编写冒烟验证',`为 ${pN}${bP} 核心链路编写可重复运行的端到端冒烟验证`],
['auto-arch','调研竞品选型',`调研同类项目交互与工程实践，结合 ${pN} 给出主推方案`],
['auto-debt','清理技术债',`扫描 ${pN} 的冗余代码、重复样式与安全隐患，输出清理清单`],
['auto-doc','整理模块导览',`基于 ${pN} 真实代码结构，整理直白清晰的架构导览与排错手册`],
].map(([id,label,promptSeed],i)=>({id,label:fitU(label,9),bead:BEADS[i%4],promptSeed}));
const host=(ctx?.qks||[]).map((t,i)=>({id:`host-qk-${i}`,label:fitU(t,8),bead:BEADS[i%4],promptSeed:t}));
return host.length?[...host,...base]:base;
}
const INSPIRATION_BUBBLES=buildSparks(null).slice(0,4);
const CHIP_SEL=`${T('attached-context-pill')},${T('input-attachment')},${T('user-message-document-chip')},${T('quote-scope-pill')},[data-ag-attachment-chip="1"]`;
const MENU_SEL=`${T('slash-command-menu')},${T('mention-menu')},${T('at-mention-menu')},${T('borealis-model-picker-popover')}[data-open="true"],[role="listbox"]:not([hidden])`;
const ED_SEL='[data-lexical-editor="true"],[contenteditable="true"],textarea,input:not([type="file"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"])';
const SKIN_SW={classic:'linear-gradient(135deg,#c25e28 0%,#e8c29b 54%,#9ad6c4 100%)',aurora:'linear-gradient(135deg,#6254df 0%,#ca89ff 54%,#a8b4ff 100%)',mint_sky:'linear-gradient(135deg,#15aab7 0%,#94dce5 54%,#fff9e9 100%)',amber_gold:'#f7e86d'};
const resolveWhipTintRgb=(pol,sid)=>{const m=hh.SKIN_LIGHT_WHIP_RGB||{};return pol==='dark'?[1,1,1]:(m[sid]||m.classic||[0.32,0.59,1]);};
const readSt=(k)=>{try{return root.localStorage?.getItem?.(k)||null;}catch{return null;}};
const writeSt=(k,v)=>{try{root.localStorage?.setItem?.(k,String(v));}catch{}};
const readClockPrefs=(sh)=>{const ls=Array.isArray(sh)&&sh.length?sh:['Cookie7Sided','Clover4Leaf','Square'],raw=readSt(CLOCK_SHAPE_KEY),idx=raw?ls.indexOf(hh.normalizeClockShape?hh.normalizeClockShape(raw):raw):-1;return{shapeIdx:idx>=0?idx:null,analog:readSt(CLOCK_MODE_KEY)==='analog'};};
const writeClockShape=(s)=>{if(s)writeSt(CLOCK_SHAPE_KEY,s);},writeClockMode=(a)=>writeSt(CLOCK_MODE_KEY,a?'analog':'digital');
const readSavedSkin=()=>{const v=readSt(SKIN_STORAGE_KEY);return v&&Object.prototype.hasOwnProperty.call(SKIN_SW,v)?v:null;},writeSavedSkin=(s)=>{if(s)writeSt(SKIN_STORAGE_KEY,s);};
function readCachedUsage(){try{const d=JSON.parse(readSt(USAGE_CACHE_KEY)||'null'),s=+d?.sessions,t=+d?.totalTokens,ts=+d?.ts;return fin(s)&&s>0&&fin(t)&&t>0&&fin(ts)&&ts>0?{sessions:Math.round(s),totalTokens:Math.round(t),ts}:null;}catch{return null;}}
function writeCachedUsage(ses,tok,prev){const s=Math.round(+ses),t=Math.round(+tok);if(!fin(s)||s<=0||!fin(t)||t<=0)return prev||'';const sig=`${s}:${t}`;if(prev!==sig)writeSt(USAGE_CACHE_KEY,JSON.stringify({sessions:s,totalTokens:t,ts:Date.now()}));return sig;}
const findComposerEditor=(box)=>qs(box,'[data-lexical-editor="true"]')||qs(box,'[contenteditable="true"]')||qs(box,ED_SEL),ZW_RE=/[\u200B-\u200D\u2060\uFEFF]/g;
function readComposerText(box){
const ed=findComposerEditor(box);if(!ed)return'';let raw='';
try{const h=root.__agPrismComposerDraftsDom;raw=typeof h?.readEditorPlainText==='function'?h.readEditorPlainText(ed):(typeof ed.value==='string'?ed.value:String(ed.innerText??ed.textContent??''));}catch{raw=String(ed.textContent||'');}
return String(raw||'').replace(ZW_RE,'').trim();
}
const hasComposerPayload=(box)=>Boolean(box&&(readComposerText(box).length>0||qs(box,CHIP_SEL)));
function isCandidateMenuOpen(doc){
const cs=typeof root.getComputedStyle==='function'?(n)=>{try{return root.getComputedStyle(n);}catch{return null;}}:null;
for(const m of qsa(doc,MENU_SEL)){
if(!m||m.hidden||m.isConnected===false||ga(m,'aria-hidden')==='true'||m.style?.display==='none'||m.style?.visibility==='hidden')continue;
const st=cs?cs(m):null;if((st&&(st.display==='none'||st.visibility==='hidden'||st.opacity==='0'))||('offsetParent'in m&&m.offsetParent===null&&(!st||st.position!=='fixed')))continue;
const rs=m.getClientRects?.(),r=rect(m);if((rs&&!rs.length)||(r&&(r.width<=4||r.height<=4)))continue;
const rl=ga(m,'role');
if(rl==='listbox'||rl==='menu'){
const opt=qs(m,'[role="option"]:not([hidden]),[role="menuitem"]:not([hidden])'),oSt=opt&&cs?cs(opt):null,oR=opt?rect(opt):null;
const hasOpt=Boolean(opt&&ga(opt,'aria-hidden')!=='true'&&opt.style?.display!=='none'&&opt.style?.visibility!=='hidden'&&!(oSt&&(oSt.display==='none'||oSt.visibility==='hidden'))&&(!oR||(oR.width>0&&oR.height>0)));
if(!hasOpt&&!String(m.textContent||'').replace(ZW_RE,'').trim())continue;
}
return true;
}
return false;
}
const isValidHomeEnter=(doc,box,ev)=>Boolean(ev&&box&&ev.key==='Enter'&&!ev.shiftKey&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&!ev.isComposing&&ev.keyCode!==229&&!isCandidateMenuOpen(doc)&&(ev.target?.closest?.(ED_SEL)||box.contains?.(ev.target)));
function writeComposerDraft(doc,box,text){
const ed=findComposerEditor(box);if(!ed||typeof text!=='string'||!text)return false;
const foc=()=>{try{ed.focus?.({preventScroll:true});}catch{try{ed.focus?.();}catch{}}};
const sel=(end)=>{if(!doc?.createRange||!doc?.getSelection)return;try{const s=doc.getSelection(),r=doc.createRange();r.selectNodeContents(ed);if(end)r.collapse(false);s.removeAllRanges();s.addRange(r);}catch{}};
foc();
try{const h=root.__agPrismComposerDraftsDom;if(typeof h?.writeEditorPlainText==='function'&&h.writeEditorPlainText(root,doc,ed,text)){foc();sel(true);return true;}}catch{}
try{
const Ev=root.InputEvent||root.Event;
if(typeof ed.value==='string'){const pr=ed.tagName==='TEXTAREA'?root.HTMLTextAreaElement?.prototype:root.HTMLInputElement?.prototype,sv=pr?Object.getOwnPropertyDescriptor(pr,'value')?.set:null;if(sv)sv.call(ed,text);else ed.value=text;if(Ev)ed.dispatchEvent?.(new Ev('input',{bubbles:true,data:text,inputType:'insertText'}));return true;}
let ok=false;sel(false);
try{const DT=root.DataTransfer,CEv=root.ClipboardEvent;if(DT&&CEv&&typeof ed.dispatchEvent==='function'){const dt=new DT();dt.setData?.('text/plain',text);const ev=new CEv('paste',{bubbles:true,cancelable:true,clipboardData:dt});ed.dispatchEvent(ev);if(readComposerText(box).includes(text.trim())||ev.defaultPrevented)ok=true;}}catch{}
if(!ok&&typeof doc?.execCommand==='function'){try{sel(false);ok=Boolean(doc.execCommand('insertText',false,text));}catch{}}
if(!ok){ed.textContent=text;if(Ev)ed.dispatchEvent?.(new Ev('input',{bubbles:true,data:text,inputType:'insertReplacementText'}));}
sel(true);return true;
}catch{return false;}
}
function attachMagnetic6px(node,opts={}){
if(!node||typeof node.addEventListener!=='function')return;
const mx=Number(opts.maxPx)>0?Number(opts.maxPx):6,dis=typeof opts.isDisabled==='function'?opts.isDisabled:()=>false,addL=typeof opts.listen==='function'?opts.listen:(t,ev,fn,o)=>t.addEventListener(ev,fn,o);
addL(node,'pointermove',(ev)=>{if(dis())return;const r=rect(node);if(!r||!r.width||!r.height)return;sp(node,'--mag-x',`${fx(clamp(((ev.clientX-(r.left+r.width*0.5))/(r.width*0.5))*mx,-mx,mx),1)}px`);sp(node,'--mag-y',`${fx(clamp(((ev.clientY-(r.top+r.height*0.5))/(r.height*0.5))*mx,-mx,mx),1)}px`);},{passive:true});
addL(node,'pointerleave',()=>{sp(node,'--mag-x','0px');sp(node,'--mag-y','0px');},{passive:true});
}
function createInspirationRowController(doc,hooks={}){
const row=mkNode(doc,'div','hv4-inspire-row ag-br-inspire-row',{'data-testid':'borealis-home-inspire-row','data-bloom':'false'}),btns=[],lbls=[],beads=[];
let deck=buildSparks(null),page=0,ctxSig='',curDefs=[],spinT=0,swapT=0,dead=false;
for(let i=0;i<4;i+=1){
const b=mkNode(doc,'button','hv4-inspire-bubble ag-br-inspire-bubble',{type:'button'}),dot=mkNode(doc,'span','ag-br-inspire-bead',{'aria-hidden':'true'}),tx=mkNode(doc,'span','',null,'');
sp(b,'--idx',i);addAll(b,[dot,tx]);
attachMagnetic6px(b,{maxPx:6,isDisabled:hooks.isDisabled,listen:hooks.listen});
b.addEventListener('pointerdown',(ev)=>{ev.preventDefault();});
b.addEventListener('click',(ev)=>{ev.stopPropagation();if(curDefs[i])hooks.onSelect?.(curDefs[i]);});
btns.push(b);lbls.push(tx);beads.push(dot);row.appendChild(b);
}
const rfBtn=mkNode(doc,'button','ag-br-inspire-refresh',{type:'button','data-testid':'borealis-home-inspire-refresh','aria-label':'换一批灵感',title:'换一批'});
if(typeof doc?.createElementNS==='function'){
const sv=doc.createElementNS(SVG_NS,'svg');sa(sv,'viewBox','0 0 16 16');sa(sv,'width','13');sa(sv,'height','13');sa(sv,'fill','none');sa(sv,'aria-hidden','true');
const p1=doc.createElementNS(SVG_NS,'path');sa(p1,'d','M13.2 8a5.2 5.2 0 1 1-1.4-3.55');sa(p1,'stroke','currentColor');sa(p1,'stroke-width','1.6');sa(p1,'stroke-linecap','round');
const p2=doc.createElementNS(SVG_NS,'path');sa(p2,'d','M12.2 2.4v2.7h-2.7');sa(p2,'stroke','currentColor');sa(p2,'stroke-width','1.6');sa(p2,'stroke-linecap','round');sa(p2,'stroke-linejoin','round');
addAll(sv,[p1,p2]);rfBtn.appendChild(sv);
}
attachMagnetic6px(rfBtn,{maxPx:4,isDisabled:hooks.isDisabled,listen:hooks.listen});
rfBtn.addEventListener('pointerdown',(ev)=>{ev.preventDefault();});
const applyPage=()=>{
const pages=Math.max(1,Math.ceil(deck.length/4));page=((page%pages)+pages)%pages;
curDefs=[];
for(let i=0;i<4;i+=1){
const d=deck[(page*4+i)%deck.length]||INSPIRATION_BUBBLES[i];
curDefs.push(d);sa(btns[i],'data-inspire-id',d.id);beads[i].style.background=d.bead;lbls[i].textContent=d.label;
}
};
const rotate=()=>{
if(dead)return;
page+=1;
if(hooks.isDisabled?.()||typeof root.setTimeout!=='function'){applyPage();hooks.onRefresh?.(page);return;}
spinT=clearT(spinT);swapT=clearT(swapT);
sa(rfBtn,'data-spinning','true');sa(row,'data-swapping','true');
swapT=root.setTimeout(()=>{swapT=0;if(dead)return;applyPage();ra(row,'data-swapping');},115);
spinT=root.setTimeout(()=>{spinT=0;if(!dead)ra(rfBtn,'data-spinning');},450);
hooks.onRefresh?.(page);
};
rfBtn.addEventListener('click',(ev)=>{ev.stopPropagation();rotate();});
row.appendChild(rfBtn);applyPage();
return{
el:row,getCount:()=>btns.length,getPage:()=>page,getCurrentSparks:()=>curDefs.slice(),refresh:rotate,isVisible:()=>ga(row,'data-bloom')==='true',
syncContext(homeEl){if(dead)return;const ctx=readWsCtx(doc,homeEl);if(ctx.sig===ctxSig)return;ctxSig=ctx.sig;deck=buildSparks(ctx);applyPage();},
syncPosition(stg,box,bar){
if(!stg||!row.isConnected)return;const sr=rect(stg);if(!sr||sr.height<120)return;
const br=rect(box),bR=rect(bar),maxT=bR&&bR.top>sr.top?Math.max(24,bR.top-sr.top-42):Math.max(24,sr.height-96),s=row.style;
if(br&&br.height>10){s.top=`${fx(Math.min(br.bottom-sr.top+10,maxT),1)}px`;s.left=`${fx(br.left+br.width*0.5-sr.left,1)}px`;s.width=`${Math.min(692,Math.max(260,Math.round(br.width)))}px`;}
else{s.top=`${fx(maxT,1)}px`;s.left='50%';s.width='min(692px, calc(100% - 48px))';}
},
syncBloom({introReady,islandOpen,hasPayload,focused}={}){sa(row,'data-bloom',Boolean(introReady&&!islandOpen&&!hasPayload));sa(row,'data-composer-focused',Boolean(focused));},
destroy(){dead=true;spinT=clearT(spinT);swapT=clearT(swapT);row.remove?.();},
};
}
const createGlanceRowController=(doc,h)=>hh.createGlanceRowController?.(doc,h)||null;
function createHomeIntroController(doc,h={}){
const DUR=800;let raf=0,t0=0,done=false,cRdy=false,dead=false;
const eCub=(t)=>1-Math.pow(1-clamp(t,0,1),3),eBack=(t,ov=1.45)=>{const c=clamp(t,0,1);return 1+(ov+1)*Math.pow(c-1,3)+ov*Math.pow(c-1,2);},stop=()=>{cAF(raf);raf=0;};
function clear(){sa(h.getStage?.(),'data-intro','done');h.setFluidIntro?.({archScale:1,podiumScale:1,podiumRotDeg:0});for(const el of[h.getOrbDrop?.(),...(h.getComposerEls?.()||[])])if(el?.style){el.style.opacity='';el.style.transform='';}for(const el of h.getChromeEls?.()||[])if(el?.style)el.style.opacity='';h.clearPianoIntro?.();}
const finish=()=>{stop();done=true;clear();if(!cRdy){cRdy=true;h.onComposerReady?.();}h.onDone?.();};
function applyAt(ms){
if(dead)return;if(ms>=DUR)return finish();
sa(h.getStage?.(),'data-intro','active');const t=Math.max(0,ms),uF=clamp(t/340,0,1);
h.setFluidIntro?.({archScale:0.56+0.44*eCub(uF),podiumScale:0.08+0.92*eBack(uF,1.35),podiumRotDeg:-14*(1-eCub(uF))});
const od=h.getOrbDrop?.();
if(od?.style){const uO=clamp((t-150)/380,0,1);if(uO<=0){od.style.opacity='0';od.style.transform='translate3d(0,-84px,0) scale(0.72)';}else{const oe=eBack(uO,1.55);od.style.opacity=fx(Math.min(1,uO/0.24),3);od.style.transform=`translate3d(0,${fx(-84*(1-oe))}px,0) scale(${fx(0.72+0.28*oe,4)})`;}}
h.setPianoIntro?.(t,eCub);const eC=eCub((t-420)/340);for(const el of h.getComposerEls?.()||[])if(el?.style){el.style.opacity=fx(eC,3);el.style.transform=`translate3d(0,${fx(18*(1-eC))}px,0)`;}
if(!cRdy&&t>=480){cRdy=true;h.onComposerReady?.();}
const cOp=fx(eCub((t-480)/320),3);for(const el of h.getChromeEls?.()||[])if(el?.style)el.style.opacity=cOp;
}
function start(){if(dead)return;stop();done=cRdy=false;if(isOff(h)||doc?.hidden||!hasR())return finish();t0=pnow();applyAt(0);const tick=(now)=>{raf=0;if(dead)return;if(doc?.hidden||isOff(h))return finish();applyAt(now-t0);if(!done)raf=rAF(tick);};raf=rAF(tick);}
return{start,finish,applyAt,isDone:()=>done,getState:()=>({done,active:Boolean(raf),durationMs:DUR}),destroy(){dead=true;stop();clear();}};
}
function createHomeRailJellyController(doc,h={}){
const svg=doc.createElementNS(SVG_NS,'svg'),pe=doc.createElementNS(SVG_NS,'path'),f2=(n)=>fx(n);
sa(svg,'class','ag-br-rail-jelly-svg');sa(svg,OWNED,'1');sa(svg,'aria-hidden','true');sa(pe,'class','ag-br-rail-jelly-path');ap(svg,pe);
const ms=(p,w,z)=>({p,v:0,t:p,w,z}),tS=ms(56,11.4,0.64),mS=ms(56,15,0.61),bS=ms(56,10.6,0.66),rS=ms(24,12.6,0.7),sS=ms(0,9.8,0.68),cS=ms(0,14.2,0.68);
let raf=0,pMs=0,t0=0,exp=false,dead=false,sbEl=null,lB=0,mEB=0,mCB=0,mBr=1;
const st=(s,dt)=>{s.v+=(-s.w*s.w*(s.p-s.t)-2*s.z*s.w*s.v)*dt;s.p+=s.v*dt;if(Math.abs(s.p-s.t)<0.32&&Math.abs(s.v)<0.85){s.p=s.t;s.v=0;return 0;}return 1;};
const setV=(stg,x,sc,cx)=>{sp(stg,'--ag-br-stage-x',x);sp(stg,'--ag-br-stage-scale',sc);sp(stg,'--ag-br-clock-x',cx);};
function mkP(xt,xm,xb,rad,ht){const xT=Math.max(44,xt),xM=Math.max(36,xm),xB=Math.max(44,xb),H=Math.max(120,ht),r=Math.max(10,Math.min(rad,xT*0.49,xB*0.49,H*0.25)),yM=H*0.43,u0=Math.max(12,yM-r),d0=Math.max(12,H-r-yM);return`M 0,${f2(r)} Q 0,0 ${f2(r)},0 L ${f2(xT-r)},0 Q ${f2(xT)},0 ${f2(xT)},${f2(r)} C ${f2(xT)},${f2(r+u0*0.48)} ${f2(xM)},${f2(yM-u0*0.48)} ${f2(xM)},${f2(yM)} C ${f2(xM)},${f2(yM+d0*0.48)} ${f2(xB)},${f2(H-r-d0*0.48)} ${f2(xB)},${f2(H-r)} Q ${f2(xB)},${f2(H)} ${f2(xB-r)},${f2(H)} L ${f2(r)},${f2(H)} Q 0,${f2(H)} 0,${f2(H-r)} Z`;}
function clr(){if(sbEl?.style){try{sbEl.style.clipPath='';}catch{}}sbEl=null;sa(svg,'data-active','false');setV(h.getStage?.(),'0px','1','0px');}
const stop=()=>{cAF(raf);raf=0;clr();};
function trigger(nx){
if(dead||isOff(h)||doc?.hidden||(Number(root.innerWidth)||1280)<=820)return stop();
const stg=h.getStage?.();if(!stg)return;
const sb=qs(doc,`${T('sidebar-split')} > div:first-child`),sbW=rect(sb)?.width||0;exp=Boolean(nx);
const sW=sbW>20?sbW:(exp?56:252),tW=exp?Math.max(236,sbW>180?sbW:252):56,cfg=exp?[[11.4,0.64],[15,0.61],[10.6,0.66]]:[[11.8,0.66],[14.4,0.64],[11.2,0.67]];
[tS,mS,bS].forEach((s,i)=>{s.p=sW;s.v=0;s.t=tW;[s.w,s.z]=cfg[i];});
rS.p=exp?24:22;rS.v=0;rS.t=exp?22:24;sS.p=exp?-16:16;sS.v=exp?190:-190;sS.t=0;cS.p=exp?-20:20;cS.v=exp?220:-220;cS.t=0;
mBr=1;t0=pMs=pnow();sbEl=sb;if(!hasR())return stop();cAF(raf);
const tick=(now)=>{
raf=0;if(dead||doc?.hidden||isOff(h)||now-t0>860)return stop();
const dt=clamp((now-pMs)/1000,0.001,0.04);pMs=now;
let mv=st(tS,dt)|st(mS,dt)|st(bS,dt)|st(rS,dt);if(now-t0>=14)mv|=st(cS,dt);if(now-t0>=38)mv|=st(sS,dt);
lB=mS.p-0.5*(tS.p+bS.p);if(lB>mEB)mEB=lB;if(lB<mCB)mCB=lB;
const sr=rect(stg),sbr=rect(sbEl),ht=Math.max(160,sbr?.height||sr?.height||720),d=mkP(tS.p,mS.p,bS.p,rS.p,ht);
sa(svg,'viewBox',`0 0 360 ${Math.round(ht)}`);sa(pe,'d',d);
if(sr&&sbr){svg.style.left=`${fx(sbr.left-sr.left,1)}px`;svg.style.top=`${fx(sbr.top-sr.top,1)}px`;svg.style.height=`${fx(ht,1)}px`;}
sa(svg,'data-active',exp);if(sbEl?.style){try{sbEl.style.clipPath=exp?'':`path("${d}")`;}catch{}}
const br=1-0.008*Math.min(1,Math.abs(sS.v)/360);if(br<mBr)mBr=br;
setV(stg,`${f2(sS.p)}px`,fx(br,5),`${f2(cS.p)}px`);h.onStep?.();if(mv)raf=rAF(tick);else clr();
};
raf=rAF(tick);
}
return{el:svg,trigger,stop,getStats:()=>({active:Boolean(raf),lastBulgePx:Number(f2(lB)),maxExpandBulgePx:Number(f2(mEB)),minCollapseBulgePx:Number(f2(mCB)),minBreathScale:Number(fx(mBr,5))}),destroy(){dead=true;stop();svg.remove?.();}};
}
function createOrbGazeController(hooks={}){
const ORDER=['drag','popover','typing','hover','rail','idle'],slots=Object.create(null);let rTmr=0,locked=false,active=null,lx=null,ly=null;
function flush(){let ns=null,nx=null,ny=null;if(!locked)for(const k of ORDER){const e=slots[k];if(e&&fin(e.x)&&fin(e.y)){ns=k;nx=e.x;ny=e.y;break;}}active=ns;if(nx===lx&&ny===ly)return;lx=nx;ly=ny;hooks.applyTarget?.(nx,ny,ns);}
const setSource=(s,x,y)=>{if(x==null||y==null||!fin(x)||!fin(y))delete slots[s];else slots[s]={x,y};flush();};
return{setSource,guideComposer(box){if(!box)return setSource('typing',null,null);const r=rect(findComposerEditor(box)||box);if(r&&r.width>0&&r.height>0)setSource('typing',r.left+r.width*Math.min(0.84,0.16+Math.min(readComposerText(box).length,42)*0.016),r.top+Math.min(r.height*0.52,26));},triggerRailGlance(open,o){rTmr=clearT(rTmr);if(!o||!fin(o.cx)||!fin(o.cy))return;setSource('rail',o.cx+(open?245:-245),o.cy-14);if(typeof root.setTimeout==='function')rTmr=root.setTimeout(()=>{rTmr=0;setSource('rail',null,null);},400);},setLocked(f){locked=Boolean(f);flush();},getActiveSource:()=>active,clearAll(){rTmr=clearT(rTmr);for(const k of ORDER)delete slots[k];locked=false;flush();}};
}
function createVelvetAssetLoader({isAlive,after,markReq}={}){
let urls=[];
function fb(rel){const b64=String(rel).includes('normal')?VELVET_FALLBACK_B64.normal:VELVET_FALLBACK_B64.pile;try{if(typeof root.atob==='function'&&typeof root.Blob==='function'&&typeof root.URL?.createObjectURL==='function'){const bin=root.atob(b64),bs=new Uint8Array(bin.length);for(let i=0;i<bin.length;i+=1)bs[i]=bin.charCodeAt(i);const ur=root.URL.createObjectURL(new root.Blob([bs],{type:'image/png'}));urls.push(ur);return ur;}}catch{}return`data:image/png;base64,${b64}`;}
return{loadAssetUrl(rel){const alive=typeof isAlive==='function'?isAlive:()=>true;if(!alive())return new Promise(()=>{});markReq?.(rel);return new Promise((res)=>{const run=(n)=>{if(!alive())return;const rty=()=>{if(!alive())return;if(n<ORB_RETRY_MS.length&&typeof after==='function')return after(()=>run(n+1),ORB_RETRY_MS[n]);res(fb(rel));};const b=root.__agPrismBorealisAssetBridge;if(!b?.loadAssetObjectUrl)return rty();Promise.resolve().then(()=>b.loadAssetObjectUrl(rel,'borealis')).then((ur)=>{if(alive()){if(ur)res(ur);else rty();}},rty);};run(0);});},revokeFallbacks(){for(const ur of urls){try{root.URL?.revokeObjectURL?.(ur);}catch{}}urls=[];}};
}
function createIdleTheaterController(doc,hooks={}){
let dead=false,bCur=0,sCur=0,beats=0,last=null,gOn=false,gT=0,iv=0,lU=pnow(),lB=lU-4000;
function yieldActivity(){lU=pnow();if(gOn){gOn=false;gT=clearT(gT);hooks.orbLookAt?.(null,null);}}
function triggerIdleBeat(exp){
if(dead||isOff(hooks)||doc?.hidden)return null;
const b=typeof exp==='number'?((exp%3)+3)%3:(bCur%3);bCur=(b+1)%3;lB=pnow();beats+=1;
if(b===0){const t=hooks.spinSculpture?.(sCur);sCur=(sCur+1)%4;if(t&&fin(t.screenX)&&fin(t.screenY)){gOn=true;hooks.orbLookAt?.(t.screenX,t.screenY);hooks.orbHappy?.();gT=clearT(gT);if(typeof root.setTimeout==='function')gT=root.setTimeout(()=>{gT=0;if(gOn){gOn=false;if(!dead)hooks.orbLookAt?.(null,null);}},1850);return(last=`sculpture_glance:${t.id||'prop'}`);}}
if(b===1){hooks.sweepTitle?.(0.92,1.15);return(last='sunlit_wing_sweep');}
hooks.orbRibbonFlourish?.();return(last='orb_ribbon_flourish');
}
if(typeof root.setInterval==='function')iv=root.setInterval(()=>{if(!dead&&!doc?.hidden&&!isOff(hooks)&&!hooks.isBusy?.()){const t=pnow();if(t-lU>=8500&&t-lB>=8500)triggerIdleBeat();}},900);
return{yieldActivity,triggerIdleBeat,getStats:()=>({beatCount:beats,lastLabel:last}),destroy(){if(dead)return;dead=true;gT=clearT(gT);if(iv){root.clearInterval?.(iv);iv=0;}}};
}
function fillRuler(doc,btn,items,fb){
if(!btn)return false;
const sig=items.length?items.map((it)=>`${it.dot||''}|${it.valFirst?1:0}|${it.sepBefore?1:0}|${it.label||''}|${it.value||''}`).join(';'):`~${fb||''}`;
if(btn._agBrRulerSig===sig)return false;btn._agBrRulerSig=sig;
const mk=(t,c,txt)=>mkNode(doc,t,c,null,txt);btn.replaceChildren();
if(!items.length)btn.appendChild(mk('span','ag-br-home-stat-lbl',fb));
else for(let i=0;i<items.length;i+=1){const it=items[i];if(i>0&&it.sepBefore)btn.appendChild(mk('span','ag-br-ruler-sep','·'));const seg=mk('span','ag-br-home-stat-seg');if(it.dot)seg.appendChild(mk('span',`ag-br-home-stat-dot ${it.dot}`));const vE=it.value?mk('strong','ag-br-home-stat-val',it.value):null,lE=it.label?mk('span','ag-br-home-stat-lbl',it.label):null;for(const el of it.valFirst?[vE,lE]:[lE,vE])if(el)seg.appendChild(el);btn.appendChild(seg);}
btn.appendChild(mk('span','ag-br-ruler-chev','›'));return true;
}
const normClk=(n)=>hh.normalizeClockShape?hh.normalizeClockShape(n):(n==='Cookie7Sided'||n==='cookie7'?'Cookie7Sided':n==='Clover4Leaf'||n==='clover4'?'Clover4Leaf':'Square');
function clkRad(sn,a){const s=normClk(sn);return s==='Cookie7Sided'?(0.89+0.095*Math.cos(7*a))*44:s==='Clover4Leaf'?(0.82+0.175*Math.cos(4*a))*44:(0.92/Math.pow(Math.pow(Math.abs(Math.cos(a)),3.6)+Math.pow(Math.abs(Math.sin(a)),3.6),1/3.6))*44;}
function interpolateClockPath(fS,tS,t){
const aN=normClk(fS),bN=normClk(tS),p=clamp(t,0,1),kit=root.__agPrismBorealisKitEngine;
if(typeof kit?.getMorphPathD==='function'){try{const d=kit.getMorphPathD(aN,bN,p,100);if(d)return d;}catch{}}
const pts=[];for(let i=0;i<72;i+=1){const a=(i/72)*Math.PI*2-Math.PI*0.5,r0=clkRad(aN,a),r=r0+(clkRad(bN,a)-r0)*p;pts.push(`${(50+Math.cos(a)*r).toFixed(2)},${(50+Math.sin(a)*r).toFixed(2)}`);}
return`M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
}
function buildClockPath(sn){const s=normClk(sn),kit=root.__agPrismBorealisKitEngine;if(typeof kit?.getStaticShapePathD==='function'){try{const d=kit.getStaticShapePathD(s,100);if(d)return d;}catch{}}return interpolateClockPath(s,s,1);}
function computeAnalogDotAvoidDeg(hD,mD){const a=((hD%360)+360)%360,b=((mD%360)+360)%360,cw=(b-a+360)%360;return cw>=180?(a+cw*0.5)%360:(b+(360-cw)*0.5)%360;}
if(mods.homeHelpers)Object.assign(mods.homeHelpers,{buildClockPath,interpolateClockPath,computeAnalogDotAvoidDeg});
function createClockController(doc,h={}){
const sh=hh.CLOCK_SHAPES||['Cookie7Sided','Clover4Leaf','Square'],lbs=hh.CLOCK_SHAPE_LABELS||{},saved=readClockPrefs(sh);
let idx=saved.shapeIdx!==null?saved.shapeIdx:0,pin=saved.shapeIdx!==null,an=Boolean(saved.analog),raf=0,dir=1,dIdx=null,dAt=0,tmr=0,dead=false;
const mk=(t,c,a,txt)=>mkNode(doc,t,c,a,txt),ms=(t,a)=>{const n=doc.createElementNS(SVG_NS,t);if(a)for(const[k,v]of Object.entries(a))sa(n,k,v);return n;};
const mkSvg=(cls,kids)=>addAll(ms('svg',{class:cls,viewBox:'0 0 100 100','aria-hidden':'true'}),kids),rotG=(deg,child)=>addAll(ms('g',{transform:`rotate(${deg} 50 50)`}),[child]);
const btn=mk('button','ag-br-clock',{type:'button','data-testid':'borealis-living-clock','aria-label':'Living M3E clock',title:'单击切换 M3E 形状（7瓣曲奇 · 四叶瓣 · 柔方圆）· 双击切换模拟双针'});
const pEl=ms('path',{class:'ag-br-clock-body',d:buildClockPath?buildClockPath(sh[idx]):''}),sEl=mkSvg('ag-br-clock-svg',[addAll(ms('g',{class:'ag-br-clock-spin'}),[pEl])]);
const hhEl=mk('span','hv4-roll-num'),mmEl=mk('span','hv4-roll-num'),dayEl=mk('span','ag-br-clock-day');
const face=addAll(mk('div','ag-br-clock-face'),[addAll(mk('div','ag-br-clock-time'),[hhEl,mk('span','ag-br-clock-colon',null,':'),mmEl]),dayEl]);
const dG=rotG(180,ms('circle',{class:'ag-br-clock-analog-dot',cx:50,cy:20.5,r:3.8})),hG=rotG(0,ms('rect',{class:'ag-br-clock-analog-hour-rect',x:46.2,y:28.8,width:7.6,height:25,rx:3.8,ry:3.8})),mG=rotG(0,ms('rect',{class:'ag-br-clock-analog-minute-rect',x:47.3,y:17.5,width:5.4,height:35.2,rx:2.7,ry:2.7}));
addAll(btn,[sEl,face,mkSvg('ag-br-clock-analog',[dG,hG,mG,ms('circle',{class:'ag-br-clock-analog-pivot',cx:50,cy:50,r:3.1})])]);
const pad2=(n)=>String(n).padStart(2,'0'),r50=(el,deg)=>sa(el,'transform',`rotate(${fx(deg)} 50 50)`);
function roll(el,txt,force){if(!el)return;const prev=ga(el,'data-val')||el.textContent||'';if(prev===txt&&!force)return;sa(el,'data-val',txt);if(isOff(h)||(!prev&&!force)){el.textContent=txt;return;}el.replaceChildren();ap(el,addAll(mk('span','hv4-roll-slot'),[mk('span','hv4-roll-out',null,prev||txt),mk('span','hv4-roll-in',null,txt)]));h.after?.(()=>{if(ga(el,'data-val')===txt)el.textContent=txt;},340);}
function sync(force){if(dead)return;const now=new Date(),hr=now.getHours(),mn=now.getMinutes();roll(hhEl,pad2(hr),Boolean(force));roll(mmEl,pad2(mn),Boolean(force));dayEl.textContent=WEEKDAYS_ZH[now.getDay()];const hD=((hr%12)+mn/60)*30,mD=(mn+now.getSeconds()/60)*6,dD=typeof computeAnalogDotAvoidDeg==='function'?computeAnalogDotAvoidDeg(hD,mD):(mD+180)%360;r50(hG,hD);r50(mG,mD);r50(dG,dD);sa(btn,'data-clock-shape',sh[idx]);sa(btn,'data-clock-mode',an?'analog':'digital');}
const stopRaf=()=>{cAF(raf);raf=0;};
function morphTo(ti,inst){const from=sh[idx];idx=((ti%sh.length)+sh.length)%sh.length;const to=sh[idx];sa(btn,'data-clock-shape',to);stopRaf();if(!buildClockPath)return to;if(inst||from===to||isOff(h)||typeof interpolateClockPath!=='function'||!hasR()){sa(pEl,'d',buildClockPath(to));sEl.style.transform='';return to;}const t0=pnow();dir=-dir;const sgn=dir,step=(now)=>{if(dead){raf=0;return;}const u0=clamp((now-t0)/440,0,1);sa(pEl,'d',interpolateClockPath(from,to,1-Math.pow(1-u0,3)));const b=Math.sin(u0*Math.PI)*Math.exp(-u0*1.65),rot=Math.sin(u0*Math.PI)*18*sgn*(1-u0*0.42);sEl.style.transform=`scale(${fx(1+b*0.12,4)}) rotate(${fx(rot)}deg)`;if(u0<1)raf=rAF(step);else{raf=0;sa(pEl,'d',buildClockPath(to));sEl.style.transform='';}};raf=rAF(step);return to;}
btn.addEventListener('click',(ev)=>{ev.stopPropagation();const now=pnow();if(ev.detail>=2&&dIdx!==null&&now-dAt<650)return;dIdx=idx;dAt=now;pin=true;const ns=morphTo(idx+1,false);writeClockShape(ns);sync(!an);h.onInteract?.(rect(btn),true,`Pixel M3E 时钟已弹性形变为「${lbs[ns]||ns}」`);});
btn.addEventListener('dblclick',(ev)=>{ev.preventDefault();ev.stopPropagation();const now=pnow();if(dIdx!==null&&now-dAt<650&&idx!==dIdx)writeClockShape(morphTo(dIdx,false));dIdx=null;an=!an;writeClockMode(an);sync(false);h.onInteract?.(rect(btn),false,an?'Pixel M3E 时钟已切换为「极简模拟双针」表盘':'Pixel M3E 时钟已切换为「数字钟」表盘');});
sync(false);if(typeof root.setInterval==='function')tmr=root.setInterval(()=>{if(!doc?.hidden&&!dead&&!h.isSuspended?.())sync(false);},15000);
return{el:btn,sync,stopRaf,syncPresetDefault(di,inst){if(!an&&!pin&&typeof di==='number'){morphTo(di,inst);sync(false);}},getState:()=>({shape:sh[idx],analog:an}),destroy(){dead=true;stopRaf();if(tmr){root.clearInterval?.(tmr);tmr=0;}}};
}
const WS_TRIG_SEL='[data-testid*="project-selector"],[data-testid*="workspace-selector"],[data-testid*="branch-selector"]';
const WS_ITEM_SEL='button,[role="combobox"],select,[data-testid*="project-selector"],[data-testid*="workspace"],[data-testid*="branch"]';
const RAIL_KEEP_SEL=`${T('app-logo-menu-trigger')},${T('app-icon-new-conversation-button')},${T('sidebar-toggle')},${T('toggle-sidebar-button')}`;
const RAIL_HIDE_SEL=`[data-ag-br-nav-btn="1"],${T('nav-back-button')},${T('nav-forward-button')},${T('sidebar-search-button')},${T('conversation-filter-button')}`;
const RIGHT_GUARD_SEL=`${T('toggle-aux-sidebar')},${T('ag-prism-dock-trigger')},${T('titlebar-more-actions')},${T('toggle-overview-panel')},${T('toggle-maximize-pane')},${T('side-question-toolbar-button')},#ag-prism-theme-toggle,${T('conversation-list-sidebar')},${T('new-conversation-button')},${T('settings-button')},${T('open-settings-button')},${T('borealis-settings-trigger')}`;
const TOP_CHROME_SEL=`${T('title-menu-bar')},${T('pane-titlebar-toolbar')},.agy-titlebar,div.shrink-0[style*="height: 46px"],${T('sidebar-split')} > div:first-child`;
const RAIL_HIDE_LBL=/^(?:后退|前进|返回|back|forward|search|搜索|查找|筛选)/i,B_SEL='button,a,[role="button"]';
const setIf=(el,a,v='1')=>{if(el&&ga(el,a)!==v)sa(el,a,v);},isBtnHide=(b)=>b.matches?.(RAIL_HIDE_SEL)||RAIL_HIDE_LBL.test(`${ga(b,'aria-label')} ${ga(b,'title')}`.trim()),isWS=(n)=>n.matches?.(WS_ITEM_SEL)||qs(n,WS_ITEM_SEL);
function syncRailWidth(doc,ui,rw){const h=doc?.documentElement;if(!h||!ui)return;const col=ga(h,'data-ag-borealis-sidebar-collapsed')==='1'||ga(h,'data-ag-cs-sidebar-collapsed')==='1',nw=rw>=40?Math.round(rw):(col?56:0);if(ui.railW!==nw){sp(h,'--ag-br-home-rail-w',`${nw}px`);ui.railW=nw;}if(ui.railTop){if(nw>=40)setIf(ui.railTop,'data-ag-br-home-rail-top');else ra(ui.railTop,'data-ag-br-home-rail-top');}}
function syncAttrSet(prev,nextSet,attr){for(const n of prev||[])if(!nextSet.has(n))ra(n,attr);for(const n of nextSet)setIf(n,attr);return Array.from(nextSet);}
function clearHomeAuxDom(ui){if(!ui)return;ra(ui.greetWrap,'data-ag-br-home-greeting-wrap');ra(ui.wsBar,'data-ag-br-home-ws-bar');ra(ui.railTop,'data-ag-br-home-rail-top');const rs=ui.doc?.documentElement?.style;if(ui.railW!=null&&typeof rs?.removeProperty==='function')rs.removeProperty('--ag-br-home-rail-w');for(const n of ui.shells||[])ra(n,'data-ag-br-home-composer-shell');for(const n of ui.homeHidden||[])ra(n,'data-ag-br-home-hide');ui.shells=[];ui.homeHidden=[];ui.railTop=null;ui.railW=null;}
function tagHomeAuxDom(doc,homeEl,ui){
if(!homeEl||!ui)return;ui.doc=doc;
const rail=qs(doc,`${T('sidebar-split')} > div:first-child`),sr=rect(rail),rw=sr?.width||0,nSh=new Set(),nHd=new Set(),ib=qs(homeEl,T('agent-input-box'));
const card=qs(homeEl,'.surface-composer-card')||qs(ib,'.surface-composer-card'),anc=card||ib,gr=qs(homeEl,T('home-greeting'));
if(gr&&anc){let w=gr,p;while((p=par(w))&&p!==homeEl&&!has(p,anc))w=p;if(ui.greetWrap&&ui.greetWrap!==w)ra(ui.greetWrap,'data-ag-br-home-greeting-wrap');setIf(w,'data-ag-br-home-greeting-wrap');ui.greetWrap=w;}
let wsBar=null,cur=anc;
for(let d=0;cur&&cur!==homeEl&&d<8;d+=1){if(cur!==card&&cur!==ui.stage&&par(cur)!==homeEl)nSh.add(cur);if(!wsBar)for(let s=cur.previousElementSibling;s;s=s.previousElementSibling){if(s===ui.stage||s===ui.greetWrap||s.classList?.contains?.('ag-cs-home-panel-seat')||qs(s,`${T('home-greeting')},${T('agent-input-box')},.surface-composer-card`))continue;if(isWS(s)){wsBar=s;break;}}cur=par(cur);}
if(!wsBar){const tr=qs(homeEl,WS_TRIG_SEL);if(tr&&!tr.closest?.(`.agy-composer-footer,${T('input-box-bottom-toolbar')}`)){let row=par(tr)||tr;for(let h=0,p;h<3&&(p=par(row))&&p!==homeEl&&p!==card&&p!==ib&&par(p)!==homeEl&&!qs(p,ED_SEL);h+=1)row=p;if(row&&row!==homeEl&&row!==card&&!qs(row,ED_SEL))wsBar=row;}}
if(!wsBar)for(const host of[card,ib]){for(const k of host?.children||[]){if(k===card||qs(k,ED_SEL))break;if(!k.classList?.contains?.('agy-composer-footer')&&ga(k,'data-testid')!=='input-box-bottom-toolbar'&&isWS(k)){wsBar=k;break;}}if(wsBar)break;}
if(ui.wsBar&&ui.wsBar!==wsBar)ra(ui.wsBar,'data-ag-br-home-ws-bar');
if(wsBar){nSh.delete(wsBar);setIf(wsBar,'data-ag-br-home-ws-bar');ui.wsBar=wsBar;}else ui.wsBar=null;
ui.shells=syncAttrSet(ui.shells,nSh,'data-ag-br-home-composer-shell');
const list=qs(doc,T('conversation-list-sidebar')),nav=qs(doc,T('sidebar-navigation-items')),m=(el,s)=>Boolean(el?.matches?.(s)),g=(el,s)=>Boolean(m(el,s)||el?.closest?.(s)),skip=(el)=>!el||g(el,RAIL_KEEP_SEL)||g(el,RIGHT_GUARD_SEL)||has(list,el)||has(nav,el)||has(homeEl,el),addH=(el)=>{if(el&&!g(el,RAIL_KEEP_SEL)&&!g(el,RIGHT_GUARD_SEL))nHd.add(el);};
const brand=qs(doc,`${T('app-logo-menu-trigger')},${T('app-icon-new-conversation-button')}`),toggle=qs(doc,`${T('sidebar-toggle')},${T('toggle-sidebar-button')}`);
let topRow=null,lca=par(toggle||brand);if(brand&&toggle)while(lca&&lca!==doc.body&&lca!==doc.documentElement&&!has(lca,brand))lca=par(lca);
if(lca&&lca!==doc.body&&lca!==doc.documentElement){
if(!qs(lca,RIGHT_GUARD_SEL)&&!m(lca,`${T('sidebar-split')},.agy-home`)){
let cl=lca;for(let h=0,p;h<3&&(p=par(cl))&&p!==doc.body&&p!==rail;h+=1){if(qs(p,RIGHT_GUARD_SEL)||m(p,`${T('sidebar-split')},.agy-home`)||qsa(p,'button').length>8)break;cl=p;}
for(const b of qsa(cl,B_SEL))if(b!==brand&&b!==toggle&&!skip(b)&&!has(b,brand)&&!has(b,toggle)&&!has(brand,b)&&!has(toggle,b))addH(b);
for(const h of cl===lca?[lca]:[lca,cl])for(const ch of h.children||[]){if(ch===brand||ch===toggle||ch===lca||has(ch,brand)||has(ch,toggle))continue;const bs=Array.from(qsa(ch,B_SEL));if(bs.length&&bs.every((x)=>nHd.has(x)))addH(ch);}
topRow=lca;
}else{const maxL=Math.max(320,rw>140?rw+64:320);for(const b of qsa(lca,'button'))if(b!==brand&&b!==toggle&&!skip(b)){const r=rect(b);if(isBtnHide(b)||(r&&r.width>0&&r.left<maxL))addH(b);}}
}
for(const el of qsa(doc,RAIL_HIDE_SEL))if(!skip(el))addH(el);
for(const bar of qsa(doc,TOP_CHROME_SEL))for(const b of qsa(bar,'button'))if(b!==brand&&b!==toggle&&!skip(b)&&isBtnHide(b))addH(b);
ui.homeHidden=syncAttrSet(ui.homeHidden,nHd,'data-ag-br-home-hide');
if(ui.railTop&&ui.railTop!==topRow)ra(ui.railTop,'data-ag-br-home-rail-top');ui.railTop=topRow;syncRailWidth(doc,ui,sr?rw:0);
}
const SEND_SEL=`${T('send-button')},${T('input-send-button')},${T('borealis-action-orb')},.ag-br-orb-btn,.ag-br-action-orb-btn,button[type="submit"]`;
const QUICK_SEL='[data-testid*="prompt-card"],[data-testid*="starter"],[data-testid*="quick-start"],[data-testid*="suggestion-card"],[data-testid*="example-prompt"],[data-testid*="template-card"]';
const PROPS_UI_SEL='button,a,input,select,[role="combobox"],[contenteditable="true"],.ag-br-home-bar,.ag-br-clock,.ag-br-glance-row,.ag-br-home-orb-slot,.ag-br-inspire-row,.hv4-island-stack,.surface-composer,[data-testid="agent-input-box"],[data-ag-br-home-ws-bar="1"]';
const HOME_ATTRS=['data-ag-br-home-ready','data-island-open','data-retreating','data-prop-hover','data-prop-dragging','data-composer-focused'];
function isHomeVis(el){if(!el||el.isConnected===false||el.hidden||el.style?.display==='none'||el.style?.visibility==='hidden'||ga(el,'aria-hidden')==='true')return false;const r=rect(el);if(r&&(r.width<=0||r.height<=0))return false;const cs=typeof root.getComputedStyle==='function'?root.getComputedStyle(el):null;if(cs&&(cs.display==='none'||cs.visibility==='hidden'))return false;return!('offsetParent'in el&&el.offsetParent===null&&(!cs||cs.position!=='fixed'));}
mods.homeTheater={DEFAULT_SUBTITLE,FOCUS_SUBTITLE,USAGE_CACHE_KEY,ORB_RETRY_MS,PROP_HINTS,INSPIRATION_BUBBLES,SKIN_SW,SEND_SEL,QUICK_SEL,PROPS_UI_SEL,HOME_ATTRS,isHomeVis,resolveWhipTintRgb,readClockPrefs,writeClockShape,writeClockMode,readSavedSkin,writeSavedSkin,readCachedUsage,writeCachedUsage,findComposerEditor,readComposerText,hasComposerPayload,isCandidateMenuOpen,isValidHomeEnter,writeComposerDraft,attachMagnetic6px,fillRuler,syncRailWidth,tagHomeAuxDom,clearHomeAuxDom,createInspirationRowController,createGlanceRowController,createHomeIntroController,createHomeRailJellyController,createOrbGazeController,createClockController,createVelvetAssetLoader,createIdleTheaterController};
})(typeof window!=='undefined'?window:globalThis);
