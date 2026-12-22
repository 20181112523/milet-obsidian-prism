// Obsidian Prism Dock — AI LLM Profile Center
(function(G){'use strict';if(!G)return;
const PS=['openai-compat','openai-responses','gemini','anthropic'],PL={'openai-compat':'OpenAI-Compat','openai-responses':'OpenAI Responses',gemini:'Gemini',anthropic:'Anthropic'},FL={thought:'dock.ai.thoughtTranslator',suggester:'dock.ai.promptSuggester',promptEnhancer:'dock.ai.promptEnhancer'};
const ZW=/[\u200B-\u200D\uFEFF]/g,LH=/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+|\/|$)/i,Fn=(v)=>typeof v==='function',S=String,EN='network_unreachable';
const sz=(r)=>S(r==null?'':r).replace(ZW,'').trim();
const nu=(r)=>{const s=sz(r);return s?(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s)?s:(LH.test(s)?'http://':'https://')+s).replace(/([^:/])\/+$/,'$1'):'';};
const isNLH=(u)=>{const n=nu(u);return/^http:\/\//i.test(n)&&!LH.test(n.slice(7));};
const ori=(u)=>{try{return new URL(nu(u)).origin.toLowerCase();}catch{return'';}};
const isRK=(r)=>!!(r&&(r.code==='ai_reenter_key_for_new_url'||r.humanError?.code==='ai_reenter_key_for_new_url'));
const mkK=(r)=>{const s=sz(r);return!s?'':(s.includes('...')||s.includes('****'))?s:s.length<=8?s.slice(0,2)+'...'+s.slice(-2):s.slice(0,3)+'...'+s.slice(-4);};
const kHash=(s)=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return s.length+':'+h;};
const bSan=(ip,u,fn)=>{const ap=(v)=>{const n=u?nu(v):sz(v);if(ip.value!==n)ip.value=n;fn?.(n);};ip.addEventListener('blur',()=>ap(ip.value));ip.addEventListener('paste',(e)=>{const p=e?.clipboardData?.getData?.('text');if(typeof p==='string'){e.preventDefault?.();ap(p);}else setTimeout(()=>ap(ip.value),0);});};
const gD=(ct,c)=>c?.doc||ct?.ownerDocument||(typeof document!=='undefined'?document:null);
const gB=(c)=>c?.bridges||G.__agPrismDockBridges||null,gK=(c)=>c?.uiKit||G.__agPrismDockUiKit||null;
const tx=(c,k,v)=>gB(c)?.tx?.(c,k,v)??k,callD=(c,a,p)=>gB(c).callD(c,a,p);
const sEr=(c,e,o)=>Fn(c?.showHumanError)?c.showHumanError(e,o):gB(c)?.showHumanError?.(e,{ctx:c,...o});
const shw=(el,on)=>{el.hidden=!on;on?el.removeAttribute('hidden'):el.setAttribute('hidden','');};
const bnd=(p,bs)=>{const o=[],s=new Set();if(Array.isArray(p?.usedBy))for(const k of p.usedBy)if(k&&!s.has(k)){s.add(k);o.push(k);}if(bs&&p?.id)for(const k of['thought','suggester','promptEnhancer'])if(bs[k]?.profileId===p.id&&!s.has(k)){s.add(k);o.push(k);}return o;};
const H=(d,c)=>{
  const k=gK(c),b=gB(c),T=(s,v)=>b?.tx?.(c,s,v)??s,cln=(n)=>k.clr(n);
  const E=(t,cl,s,at,ks)=>k.mk(d,t,{...(cl?{class:cl}:0),...(s!=null&&s!==''?{text:s}:0),...at},ks);
  const dv=(cl,ks,at)=>E('div',cl,'',at,ks);
  const B=(cl,s,at,fn)=>E('button','dock-btn'+(cl?' '+cl:''),s,{type:'button',...at,...(fn?{onClick:fn}:0)});
  const F=(lb,ct0,ht)=>E('label','dock-form-field','',0,[E('span','dock-form-label',lb),ct0,ht?E('span','dock-form-hint',ht):0]);
  const pEr=(h,e,ry)=>{cln(h);h.appendChild(Fn(k?.createHumanErrorCard)?k.createHumanErrorCard(c,e,(id)=>id==='retry'&&Fn(ry)?ry():b?.runHumanErrorAction?.(id,{ctx:c,onRetry:ry}),{onDismiss:()=>cln(h)}):/* CH20_ELIDE_START */E('div','dock-human-error',T('er.gen.w'),{role:'alert'})/* CH20_ELIDE_END */);};
  return{T,E,dv,cln,B,F,pEr};
};
const mkDirtyModal=(c,onDisc,onSav)=>c.openModal({title:tx(c,'dirtyLeaveTitle'),body:tx(c,'dirtyLeaveDesc'),actions:[{label:tx(c,'dirtyLeaveStay'),onClick:(cl)=>cl?.()},{label:tx(c,'dirtyLeaveDiscard'),danger:true,onClick:(cl)=>{cl?.();onDisc();}},{label:tx(c,'aiSaveAndLeave'),primary:true,onClick:async(cl)=>{const ok=await onSav();if(ok)cl?.();return ok;}}]});

const pMds=(r)=>{const s=new Set(),o=[];const ls=Array.isArray(r)?r:S(r==null?'':r).split(/[\r\n,]+/);for(const x of ls){const v=sz(x);if(v&&!s.has(v)){s.add(v);o.push(v);}}return o;};
function mkEd(d,c,ex0,o={}){
  const ex=ex0&&typeof ex0==='object'?ex0:0,ed=!!ex?.id,{T,E,dv,cln,B,F,pEr}=H(d,c);
  const bs={protocol:ex?.protocol||'openai-compat',name:ex?.name||'',baseUrl:nu(ex?.baseUrl||''),apiKey:'',defaultModel:ex?.defaultModel||'',models:pMds([...(Array.isArray(ex?.models)?ex.models:[]),ex?.defaultModel||'']).join(', '),timeoutMs:+ex?.timeoutMs||60000,useProxy:ex?ex.useProxy!==false:true,allowInsecureHttp:!!ex?.allowInsecureHttp,allowPrivateIp:ex?.allowPrivateIp!==false};
  const dr={...bs};let sv=0,fS=0,fB=0,ts=0,tS=0,cl=0,kV=0,cpT=0,mLs=[],aSig='',pendAF=false;
  const isD=()=>!cl&&(dr.protocol!==bs.protocol||sz(dr.name)!==bs.name||nu(dr.baseUrl)!==bs.baseUrl||sz(dr.apiKey)!==''||sz(dr.defaultModel)!==bs.defaultModel||pMds(dr.models).join(',')!==pMds(bs.models).join(',')||+dr.timeoutMs!==bs.timeoutMs||!!dr.useProxy!==!!bs.useProxy||!!dr.allowInsecureHttp!==!!bs.allowInsecureHttp||!!dr.allowPrivateIp!==!!bs.allowPrivateIp);
  const uB=E('span','micro-badge is-warn',T('inputUnsaved'),{'data-testid':'prism-ai-unsaved-badge',hidden:true}),syD=()=>shw(uB,isD());
  let aF=()=>{};
  const pS=E('select','prism-select dock-input','',{'data-dock-field':'protocol',onChange:()=>{dr.protocol=pS.value||'openai-compat';syD();aF();}},PS.map((p)=>E('option','',PL[p]||p,{value:p,attrs:{value:p},...(dr.protocol===p?{selected:true}:0)})));
  pS.value=dr.protocol;
  const ip=(tp,f,at,val,onI,san)=>{const x=E('input','dock-input','',{type:tp,'data-dock-field':f,...at});if(val!==void 0)x.value=val;if(onI)x.addEventListener('input',()=>onI(x.value));if(san!==void 0)bSan(x,san&1,(v)=>{onI?.(v);if(san&2)aF();});return x;};
  const nI=ip('text','name',{placeholder:T('dock.ai.profileNamePh')},dr.name,(v)=>{dr.name=v;syD();},0);
  const htC=E('input','','',{type:'checkbox','data-dock-field':'allowInsecureHttp',checked:dr.allowInsecureHttp,onChange:()=>{dr.allowInsecureHttp=!!htC.checked;syD();}});
  const htRow=E('label','dock-check-row is-warn','',{'data-testid':'prism-ai-insecure-http-row',hidden:true},[htC,E('span','',T('aiAllowInsecureHttp'))]);
  const syHttp=()=>shw(htRow,isNLH(uI.value));
  const uI=ip('url','baseUrl',{placeholder:'https://api.openai.com/v1'},dr.baseUrl,(v)=>{dr.baseUrl=v;syHttp();syD();},3);
  syHttp();
  const eM=ex?.hasApiKey?mkK(ex.apiKey||'****'):'',kH=T('dock.ai.keepKeyPh');
  const kI=ip('password','apiKey',{autocomplete:'off',placeholder:ed?(eM?`${eM} - ${kH}`:kH):'sk-...'});
  const mKE=(on)=>{kI.classList?.toggle?.('is-error-highlight',!!on);if(on){kI.setAttribute('aria-invalid','true');try{kI.focus?.();}catch{}}else kI.removeAttribute('aria-invalid');};
  const kM=E('span','dock-badge-key dock-mono',eM||T('dock.ai.noKey'),{'data-testid':'prism-ai-key-mask'});
  const eyB=B('dock-btn-sm',T('aiShowKey'),{'data-dock-action':'toggle-key-visibility','aria-pressed':'false'},()=>{kV=!kV;kI.type=kV?'text':'password';kI.setAttribute('type',kI.type);eyB.setAttribute('aria-pressed',kV?'true':'false');eyB.textContent=T(kV?'aiHideKey':'aiShowKey');});
  const cpB=B('dock-btn-sm',T('aiCopyKey'),{'data-dock-action':'copy-api-key'},async()=>{const v=sz(kI.value);if(!v)return c?.toast?.(T('aiCopyNewKeyOnly'),'warn');try{const x=c?.win?.navigator?.clipboard||(typeof navigator!=='undefined'?navigator.clipboard:0);if(Fn(x?.writeText))await x.writeText(v);}catch{}cpB.textContent='\u2713 '+T('aiCopied');cpB.classList?.add?.('is-copied');if(cpT)clearTimeout(cpT);cpT=setTimeout(()=>{cpT=0;cpB.textContent=T('aiCopyKey');cpB.classList?.remove?.('is-copied');},1500);});
  const syK=()=>{const v=sz(kI.value),h=!!v;kM.textContent=h?mkK(v):(eM||T('dock.ai.noKey'));cpB.disabled=!!sv||!h;const tp=h?T('aiCopyKey'):T('aiCopyNewKeyOnly');cpB.setAttribute('title',tp);cpB.setAttribute('aria-label',tp);};
  syK();kI.addEventListener('input',()=>{dr.apiKey=kI.value;mKE(0);syK();syD();});bSan(kI,0,(v)=>{dr.apiKey=v;syK();syD();aF();});
  const mI=ip('text','defaultModel',{placeholder:T('dock.ai.modelPh')},dr.defaultModel,(v)=>{dr.defaultModel=v;syD();},0);
  const mListI=ip('text','models',{placeholder:'gpt-4o-mini, gpt-5-mini'},dr.models,(v)=>{dr.models=v;syD();},0);
  const fBtn=B('dock-btn-sm',T('aiFetchModels'),{'data-dock-action':'llm-fetch-models'},()=>{void doF();});
  const mBx=dv('dock-model-picker',0,{'data-testid':'prism-ai-model-picker',hidden:true}),eH=dv('dock-form-error',0,{'data-testid':'prism-ai-editor-error'});
  const tI=ip('number','timeoutMs',{min:'1000',max:'120000',step:'500'},S(dr.timeoutMs),(v)=>{dr.timeoutMs=+v||60000;syD();});
  const pxC=E('input','','',{type:'checkbox','data-dock-field':'useProxy',checked:dr.useProxy,onChange:()=>{dr.useProxy=!!pxC.checked;syD();}});
  const prC=E('input','','',{type:'checkbox','data-dock-field':'allowPrivateIp',checked:dr.allowPrivateIp,onChange:()=>{dr.allowPrivateIp=!!prC.checked;syD();}});
  const snap=()=>{const nm=sz(nI.value),ur=nu(uI.value),md=sz(mI.value),ky=sz(kI.value),ms=pMds([...pMds(mListI.value),md]);nI.value=dr.name=nm;uI.value=dr.baseUrl=ur;mI.value=dr.defaultModel=md;mListI.value=dr.models=ms.join(', ');dr.apiKey=ky;const x={protocol:pS.value||'openai-compat',name:nm,baseUrl:ur,defaultModel:md,models:ms,timeoutMs:+tI.value||60000,useProxy:!!pxC.checked,allowInsecureHttp:isNLH(ur)?!!htC.checked:false,allowPrivateIp:!!prC.checked};if(ed)x.id=ex.id;if(ky||!ed)x.apiKey=ky;return x;};
  const fEr=(e,m)=>{const er=e||{code:EN},ry=()=>void doF();pEr(eH,er,m===2?doS:(m===3?doT:ry));if(m===1)sEr(c,er,{onRetry:ry});};
  const mkSig=(pr,ur,ky)=>{const ks=ky?kHash(ky):((ed&&ex?.hasApiKey&&ori(ur)&&ori(ur)===ori(bs.baseUrl))?'kept':'');return`${pr||'openai-compat'}|${ur}|${ks}`;};
  const reqP=(a,d0)=>callD(c,a,{...(ed?{id:ex.id}:null),profile:d0,draft:d0,timeoutMs:d0.timeoutMs});
  const doT=async()=>{
    if(ts||sv)return;const d0=snap(),sq=++tS;cln(eH);mKE(0);if(!d0.baseUrl)return fEr({humanError:{code:'invalid_url',what:T('dock.ai.errUrlRequired'),why:'',action:'',actionId:'review-url'}},3);
    ts=1;tBtn.disabled=true;tBtn.textContent=T('aiValidating');
    try{const r=await reqP('llm-test-profile',d0);if(cl||sq!==tS)return;if(!r?.ok){if(isRK(r))mKE(1);return fEr(r,3);}c?.toast?.(T('aiDiagHealthy',{ms:Number(r.latencyMs)||0}),'ok');}
    catch(e){if(!cl&&sq===tS)fEr(e,3);}
    finally{if(sq===tS){ts=0;if(!sv)tBtn.disabled=false;tBtn.textContent=T('aiTestConn');}}
  };
  const doF=async(fo)=>{
    if(fB||sv)return;const si=!!fo?.silent,d0=snap(),sq=++fS;fB=1;aSig=mkSig(d0.protocol,d0.baseUrl,d0.apiKey);mLs=[];if(mBx){cln(mBx);shw(mBx,0);}fBtn.disabled=true;fBtn.textContent=T('aiFetchingModels');mKE(0);if(!si)cln(eH);
    try{
      const r=await reqP('llm-fetch-models',d0);
      if(cl||sq!==fS)return;
      if(!r||r.ok===false){const rk=isRK(r);if(rk)mKE(1);if(!si||rk)fEr(r,si?0:1);return;}
      const ls=Array.isArray(r.models)?r.models.filter(Boolean):[];mLs=ls;cln(mBx);shw(mBx,1);
      if(!ls.length)return mBx.appendChild(E('span','dock-muted',T('aiModelsEmpty')));
      const addM=(ids)=>{mListI.value=dr.models=pMds([...pMds(mListI.value),...ids]).join(', ');if(!sz(mI.value)&&ids[0])mI.value=dr.defaultModel=ids[0];syD();};
      let vis=[];const mtB=B('dock-btn-sm','+'+T('wpFilterAll'),{'data-dock-action':'llm-select-matching',disabled:!!sv},()=>vis.length&&addM(vis));
      const sl=E('select','prism-select dock-input','',{'data-testid':'prism-ai-model-select',disabled:!!sv,onChange:()=>{if(sl.value){mI.value=dr.defaultModel=sl.value;addM([sl.value]);}}});
      const fl=(qs)=>{cln(sl);const q=S(qs||'').trim().toLowerCase(),hs=q?ls.filter((m)=>S(m).toLowerCase().includes(q)):ls;vis=hs;mtB.disabled=!!sv||!hs.length;if(si&&!dr.defaultModel)sl.appendChild(E('option','',T('dock.ai.modelPh'),{value:'',attrs:{value:''},selected:true}));for(const m of hs)sl.appendChild(E('option','',S(m),{value:S(m),attrs:{value:S(m),'data-model-option':S(m)},...(S(m)===dr.defaultModel?{selected:true}:0)}));if(!si&&hs.length&&!dr.defaultModel){mI.value=dr.defaultModel=hs[0];syD();}if(dr.defaultModel&&hs.includes(dr.defaultModel))sl.value=dr.defaultModel;else if(si&&!dr.defaultModel)sl.value='';};
      const fI=E('input','dock-input','',{type:'search','data-testid':'prism-ai-model-filter',placeholder:T('aiModelFilterPh'),disabled:!!sv,onInput:()=>fl(fI.value)});
      fl('');for(const x of[dv('dock-inline-group',[E('span','dock-muted',T('aiModelsLoaded',{count:ls.length})),mtB]),fI,sl])mBx.appendChild(x);
    }catch(e){if(!cl&&sq===fS&&!si)fEr(e,1);}
    finally{if(sq===fS){fB=0;if(!sv)fBtn.disabled=false;fBtn.textContent=T('aiFetchModels');if(!cl&&!sv&&pendAF){pendAF=false;aF();}}}
  };
  aF=()=>{if(cl||sv)return;const u=nu(uI.value),k=sz(kI.value);if(!u)return;if(!(k||(ed&&ex?.hasApiKey&&ori(u)&&ori(u)===ori(bs.baseUrl))))return;const sg=mkSig(pS.value,u,k);if(sg===aSig)return;if(fB){pendAF=true;return;}aSig=sg;void doF({silent:true});};
  const tBtn=B('dock-btn-sm',T('aiTestConn'),{'data-dock-action':'llm-test-profile','data-testid':'prism-ai-test-conn'},()=>{void doT();});
  const svB=B('dock-btn-primary',T('aiValidateSave'),{'data-dock-action':'llm-validate-and-save'},()=>{void doS();});
  const cnB=B('',T('dock.common.cancel'),{'data-dock-action':'llm-cancel-editor'},()=>askC());
  const fCs=[pS,nI,uI,htC,kI,eyB,cpB,mI,mListI,fBtn,tBtn,tI,pxC,prC,svB,cnB],sLk=(on)=>{const dis=!!on;for(const x of[...fCs,mBx.querySelector?.('[data-testid="prism-ai-model-filter"]'),mBx.querySelector?.('[data-testid="prism-ai-model-select"]')])if(x)x.disabled=dis;if(!dis){syK();if(fB)fBtn.disabled=true;if(ts)tBtn.disabled=true;}};
  let disp=()=>{};
  const sDB=(on)=>dBr&&shw(dBr,on);
  const doS=async()=>{
    if(sv)return false;const d0=snap();cln(eH);sDB(0);mKE(0);
    const req=(cd,wk,aid)=>{pEr(eH,{humanError:{code:cd,what:T(wk),why:'',action:'',...(aid?{actionId:aid}:0)}});return false;};
    if(!d0.name)return req('config_write_failed','dock.ai.errNameRequired');
    if(!d0.baseUrl)return req('invalid_url','dock.ai.errUrlRequired','review-url');
    if(isNLH(d0.baseUrl)&&!d0.allowInsecureHttp)return req('invalid_url','aiAllowInsecureHttpErr','review-url');
    sv=1;sLk(1);svB.textContent=T('aiValidating');
    try{
      const r=await callD(c,'llm-validate-and-save',{profile:d0,timeoutMs:d0.timeoutMs,...(ed&&d0.defaultModel!==bs.defaultModel?{clearStaleOverrides:true}:0)});
      if(!r||r.ok===false){if(isRK(r))mKE(1);fEr(r,2);return false;}
      disp();const cr=Fn(o.onSaved)?await Promise.resolve(o.onSaved(r,r.profile)).catch(()=>0):0;
      o.onClose?.();if(!cr?.toastHandled)c?.toast?.(T('dock.ai.profileSaved'),'ok');return true;
    }catch(e){fEr(e,2);return false;}
    finally{sv=0;if(!cl){sLk(0);svB.textContent=T('aiValidateSave');}}
  };
  const dg=()=>isD();dg.save=doS;
  const uG=Fn(c?.registerDirtyGuard)?c.registerDirtyGuard('ai',dg):()=>{};let uT=0;
  disp=()=>{cl=1;try{uG?.();}catch{}if(uT){try{uT();}catch{}uT=0;}if(cpT){clearTimeout(cpT);cpT=0;}};
  if(!o.inModal&&Fn(c?.onTabCleanup))uT=c.onTabCleanup(disp);
  const cls=()=>{disp();o.onClose?.();};
  const dBr=/* CH20_ELIDE_START */dv('dock-dirty-confirm-bar',[E('span','dock-dirty-confirm-text',T('dirtyLeaveDesc')),dv('dock-btn-row',[B('dock-btn-sm dock-btn-primary',T('aiSaveAndLeave'),{'data-dock-action':'dirty-save-leave'},()=>{void doS();}),B('dock-btn-sm dock-btn-danger',T('dirtyLeaveDiscard'),{'data-dock-action':'dirty-discard-leave'},cls),B('dock-btn-sm',T('dirtyLeaveStay'),{'data-dock-action':'dirty-stay'},()=>sDB(0))])],{role:'alert','data-testid':'prism-ai-modal-dirty-confirm',hidden:true})/* CH20_ELIDE_END */;
  const askC=()=>{if(!isD())return cls();/* CH20_ELIDE_START */if(o.inModal)return sDB(1);/* CH20_ELIDE_END */;if(Fn(c?.openModal))mkDirtyModal(c,cls,doS);else cls();};
  const fm=dv('dock-form dock-profile-editor',[
    dBr,dv('dock-unsaved-bar',[E('strong','',T(ed?'dock.ai.editProfile':'dock.ai.addProfileModal')),uB]),
    F(T('dock.ai.protocol'),pS),F(T('dock.ai.profileName'),nI),F(T('dock.ai.baseUrl'),uI),htRow,
    F(T('dock.ai.apiKey'),dv('dock-key-ergo',[kI,dv('dock-btn-row',[kM,eyB,cpB])]),ed?T('dock.ai.leaveBlankKeep'):''),
    F(T('dock.ai.defaultModel'),dv('dock-model-row',[dv('dock-inline-group',[mI,fBtn]),mBx])),
    F(T('aiSavedModels'),mListI),
    F(T('dock.ai.timeoutMs'),tI),E('label','dock-check-row','',0,[pxC,E('span','',T('dock.ai.useProxy'))]),E('label','dock-check-row','',{'data-testid':'prism-ai-private-ip-row'},[prC,E('span','',T('aiAllowPrivateIp')==='aiAllowPrivateIp'?'允许内网 / 私有 IP（企业内网域名）':T('aiAllowPrivateIp'))]),
    eH,o.hideFooter?/* CH20_ELIDE_START */dv('dock-btn-row',[tBtn])/* CH20_ELIDE_END */:dv('dock-modal-actions',[tBtn,cnB,svB]),
  ],{'data-testid':'prism-ai-profile-editor',onKeydown:(e)=>{if(!e||e.isComposing||e.keyCode===229)return;if((e.ctrlKey||e.metaKey)&&S(e.key||'').toLowerCase()==='s'){e.preventDefault?.();e.stopPropagation?.();void doS();}else if(e.key==='Escape'||e.code==='Escape'){e.preventDefault?.();e.stopPropagation?.();askC();}}});
  return{el:fm,profileId:ex?.id||'',isDirty:isD,save:doS,requestClose:askC,dispose:disp};
}

function openProfileModal(c,ex,onSv,extra){
  return /* CH20_ELIDE_START */(()=>{const d=gD(extra?.container,c);if(!d)return null;let h=0;const ed=mkEd(d,c,ex,{hideFooter:true,inModal:true,onSaved:onSv,onClose:()=>{try{h?.close?.();}catch{}}});if(Fn(c?.openModal))return(h=c.openModal({title:tx(c,ex?.id?'dock.ai.editProfile':'dock.ai.addProfileModal'),content:ed.el,body:ed.el,onBeforeClose:()=>{if(ed.isDirty()){ed.requestClose();return false;}return true;},actions:[{label:tx(c,'dock.common.cancel'),onClick:(cl)=>{if(ed.isDirty())ed.requestClose();else{ed.dispose();cl?.();}}},{label:tx(c,'aiValidateSave'),primary:true,onClick:async(cl)=>{const ok=await ed.save();if(ok)cl?.();return ok;}}],onClose:()=>ed.dispose()}));(extra?.container||d.body)?.appendChild?.(ed.el);return{close:()=>{ed.dispose();ed.el.remove?.();}};})()/* CH20_ELIDE_END */;
}

function renderProfilesGroup(ct,c,lS,opts){
  if(!ct)return;const d=gD(ct,c);if(!d)return;
  const {T,E,dv,cln,B}=H(d,c),o=opts&&typeof opts==='object'?opts:{},st=lS&&typeof lS==='object'?lS:{profiles:[],bindings:{}};
  const ps=Array.isArray(st.profiles)?st.profiles:[],bs=st.bindings||{},stl=Fn(o.isStale)?o.isStale:()=>false;
  const onSv=(r)=>Fn(o.onStateChange)?o.onStateChange(r?.state||r,{action:'save',res:r}):(r?.state&&renderProfilesGroup(ct,c,r.state,o));
  const prevEd=ct.__agAiEditor,prevHost=ct.querySelector?.('[data-testid="prism-ai-editor-host"]'),prevList=ct.querySelector?.('.profile-list');
  const keepEd=o.forceDispose!==true&&prevEd&&Fn(prevEd.isDirty)&&prevEd.isDirty(),keepDom=!!(keepEd&&prevHost&&prevList);
  let eH,ls;
  if(keepDom){eH=prevHost;ls=prevList;cln(ls);}
  else{
    if(Fn(ct.__agAiEditorDispose)){try{ct.__agAiEditorDispose();}catch{}ct.__agAiEditorDispose=0;}ct.__agAiEditor=0;
    cln(ct);
    eH=dv('dock-profile-editor-host',0,{'data-testid':'prism-ai-editor-host'});
    ls=dv('profile-list');
  }
  const mnt=(p,ov)=>{if(Fn(ct.__agAiEditorDispose))try{ct.__agAiEditorDispose();}catch{}ct.__agAiEditor=ct.__agAiEditorDispose=0;cln(eH);const ed=mkEd(d,c,p,{onSaved:ov||onSv,onClose:()=>{cln(eH);ct.__agAiEditor=ct.__agAiEditorDispose=0;}});ct.__agAiEditor=ed;ct.__agAiEditorDispose=ed.dispose;eH.appendChild(ed.el);try{ed.el.scrollIntoView?.({behavior:'smooth',block:'nearest'});}catch{}return ed;};
  const opEd=(p,ov)=>{
    const cr=ct.__agAiEditor;
    if(cr&&Fn(cr.isDirty)&&cr.isDirty()){
      const go=()=>Fn(ct.__agOpenInlineEditor)&&ct.__agOpenInlineEditor!==opEd?ct.__agOpenInlineEditor(p,ov):mnt(p,ov);
      const disc=()=>{try{cr.dispose?.();}catch{}go();};
      if(Fn(c?.openModal)){mkDirtyModal(c,disc,async()=>{const ok=await cr.save();if(ok)go();return ok;});return cr;}
      /* CH20_ELIDE_START */if(Fn(c?.checkDirtyLeave)){c.checkDirtyLeave(disc);return cr;}/* CH20_ELIDE_END */
    }
    return mnt(p,ov);
  };
  ct.__agOpenInlineEditor=opEd;
  if(!keepDom)ct.appendChild(dv('dock-card-head',[E('h3','dock-card-title',T('dock.ai.profilesTitle')),B('dock-btn-primary',T('dock.ai.addProfile'),{'data-dock-action':'llm-add-profile'},()=>ct.__agOpenInlineEditor?.(null))]));
  if(!ps.length)ls.appendChild(E('p','dock-muted',T('dock.ai.noProfiles')));
  for(const p of ps){
    const dis=p.enabled===false,ur=bnd(p,bs);
    const mut=(cl,s,ac,a,py,op)=>{const b=B(cl,s,{'data-dock-action':ac,'data-profile-id':p.id},async()=>{if(b.disabled)return;b.disabled=true;try{const r=await callD(c,a,py);if(stl())return;if(!r||r.ok===false){b.disabled=false;return sEr(c,r||{code:'config_write_failed'});}if(Fn(o.onProfileMutated))o.onProfileMutated(op,p,r);else o.onStateChange?.(r.state||r,{action:op,res:r});}catch(e){if(!stl()){b.disabled=false;sEr(c,e||{code:'bridge_offline'});}}});return b;};
    ls.appendChild(dv('dock-profile-item'+(dis?' is-disabled':''),[
      dv('dock-profile-head',[dv('dock-profile-title',[E('strong','',p.name||p.id),E('span','dock-badge',PL[p.protocol]||p.protocol||'openai-compat'),dis?E('span','dock-badge is-muted',T('aiDisabledBadge')):0]),dv('dock-profile-actions',[B('dock-btn-sm',T('dock.common.edit'),{'data-dock-action':'llm-edit-profile','data-profile-id':p.id},()=>opEd(p)),mut('dock-btn-sm',T(dis?'aiEnableProfile':'aiDisableProfile'),'llm-toggle-profile','llm-set-profile-enabled',{id:p.id,enabled:dis},dis?'enable':'disable'),mut('dock-btn-sm dock-btn-danger',T('dock.common.delete'),'llm-delete-profile','llm-delete-profile',{id:p.id},'delete')])]),
      dv('dock-profile-meta',[E('span','dock-mono',p.baseUrl||'-'),p.defaultModel?E('span','dock-badge-subtle',p.defaultModel):0,(p.models?.length>1)?E('span','dock-badge-subtle',p.models.length+'\u00d7'):0,E('span','dock-badge-key',p.hasApiKey?mkK(p.apiKey||'****'):T('dock.ai.noKey'))]),
      ur.length?dv('dock-profile-badges',ur.map((k)=>E('span','dock-badge dock-badge-active',T(FL[k]||k)))):0,
    ],{'data-profile-id':p.id,'data-profile-enabled':dis?'0':'1'}));
  }
  if(!keepDom)ct.appendChild(dv('dock-card-body',[eH,ls]));
}
const mod=Object.freeze({renderProfilesGroup,openProfileModal,stripZeroWidth:sz,normalizeBaseUrl:nu,maskApiKey:mkK});
G.__agPrismDockAiProfiles=mod;
if(typeof window!=='undefined'&&window!==G)window.__agPrismDockAiProfiles=mod;
if(typeof module==='object'&&module.exports)module.exports=mod;
})(typeof globalThis!=='undefined'?globalThis:typeof window!=='undefined'?window:this);
