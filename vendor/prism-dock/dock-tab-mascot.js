// Obsidian Prism Dock tab: 'mascot' (optional hideable pixel mascot squad + on-demand Star Tavern stage).
(function(r,f){const m=f();r.__agPrismDockModules=r.__agPrismDockModules||{};r.__agPrismDockModules.mascot=m;if(typeof window!=='undefined'&&window&&window!==r){window.__agPrismDockModules=window.__agPrismDockModules||{};window.__agPrismDockModules.mascot=m;}if(typeof module==='object'&&module.exports)module.exports=m;})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this),function(){'use strict';
const BD='var(--hairline-strong,rgba(148,163,184,.26))',PK=['__agStar','Tavern','Panel'].join('');
const PS={off:{c:0,k:0,d:0,w:0,minis:false},crab:{c:1,k:1,d:0,w:0,minis:false},minis:{c:1,k:1,d:0,w:0,minis:true},quad:{c:1,k:1,d:1,w:1,minis:false},'quad-minis':{c:1,k:1,d:1,w:1,minis:true}};
PS.dual=PS.crab;
const SL='c|masRoleCrab|#d97757|249,115,22;k|masRoleCat|#947fd6|139,92,246;d|masRoleDragon|#d7dfef|226,232,240;w|masRoleWhale|#4e6fff|59,130,246;m|masRoleMinis|#fb923c|251,146,60'.split(';').map((s)=>{const[key,lk,hex,rayA]=s.split('|');return{key,lk,hex,rayA};});
let actCln=null,bondCln=null,hkC=null,llmC=null;
const HK_P=[['pet-hakimi','hakimi','Hakimi Lite','360\u00d7240 \u00b7 ~20 MB','Lite'],['pet-hakimi-hd','hakimi-hd','Hakimi Original HD','600\u00d7400 \u00b7 ~43 MB','HD']];
const nSp=(v)=>/^hakimi(?:-hd)?$|^gemini$/.test(v)?v:'off';
const gC=(c)=>gB(c)?.gCfg?gB(c).gCfg(c):/* CH20_ELIDE_START */(c?.state?.config||c?.state?.cfg||{})/* CH20_ELIDE_END */,gW=(c)=>c?.win||(typeof window!=='undefined'?window:null);
const gR=(c,k,pk)=>c?.[pk]||(typeof globalThis!=='undefined'?globalThis[k]:null)||gW(c)?.[k]||null;
const gK=(x)=>gR(x,'__agPrismDockUiKit','uiKit'),gB=(x)=>gR(x,'__agPrismDockBridges','bridges'),gSp=(x)=>gR(x,'__agPrismDockSpecimen','specimen');
const tr=(x,k,v)=>{let s=gB(x)?.tx?gB(x).tx(x,k,v):/* CH20_ELIDE_START */(typeof x?.t==='function'?x.t(k,v):k)/* CH20_ELIDE_END */;if(v&&typeof v==='object'&&typeof s==='string')for(const[a,b]of Object.entries(v))s=s.replaceAll(`{${a}}`,String(b??''));return s;};
const BOND_PETS=['clawd','cat','dragon','whale'],BOND_TH=[0,30,90,200,360];
const readBond=(x,ov)=>{
  const w=gW(x),bm=gR(x,'__agPrismMascotBond');let sp=ov&&typeof ov==='object'?ov:null,lv=1,done=0;
  if(!sp)try{sp=bm?.readSnapshot?.(w)||JSON.parse(w?.localStorage?.getItem?.('ag-prism:mascot-bond-v1')||'null');}catch{}
  const lvOf=(xp)=>{try{const r=bm?.resolveBondLevel?.(xp);if(r&&Number.isFinite(+r.lv))return+r.lv;}catch{}const v=Math.max(0,+xp||0);let l=1;for(let i=1;i<BOND_TH.length;i++)if(v>=BOND_TH[i])l=i+1;return l;};
  for(const k of BOND_PETS)lv=Math.max(lv,lvOf(sp?.pets?.[k]?.xp||0));
  if(sp?.codex&&typeof sp.codex==='object')for(const r of Object.values(sp.codex))if(r&&(r.p?.length||+r.n>0))done++;
  return{lv,done,total:bm?.CODEX_CATALOG?.length||18};
};
const err=(x,e)=>x?.showHumanError?x.showHumanError(e):gB(x)?.showHumanError?.(e,{ctx:x});
const norm=(v)=>v===false?'off':v==='dual'?'crab':typeof v==='string'&&v?v:'crab',isStd=(v)=>/^(?:crab|minis|quad|quad-minis|off)$/.test(norm(v));
const parse=(r)=>{const k=norm(r);if(PS[k])return{...PS[k]};const m=/^r:(?:([ckdw][0-4](?:,[ckdw][0-4])*)?(\+m)?)$/.exec(k);if(!m)return{c:1,k:1,d:0,w:0,minis:false};const o={c:0,k:0,d:0,w:0,minis:!!m[2]};if(m[1])for(const t of m[1].split(','))if('ckdw'.includes(t[0])&&+t.slice(1)>0)o[t[0]]=1;return o;};
const enc=(s={})=>{const c=s.c>0?1:0,k=s.k>0?1:0,d=s.d>0?1:0,w=s.w>0?1:0,m=!!s.minis;if(!c&&!k&&!d&&!w&&!m)return'off';if(c&&k&&!d&&!w)return m?'minis':'crab';if(c&&k&&d&&w)return m?'quad-minis':'quad';return'r:'+[['c1',c],['k1',k],['d1',d],['w1',w]].filter((p)=>p[1]).map((p)=>p[0]).join(',')+(m?'+m':'');};
const apply=(x,v,o={})=>{try{if(x?.patchConfig){const r=x.patchConfig({mascot:v},o);r?.catch?.((e)=>err(x,e));return;}/* CH20_ELIDE_START */gR(x,'__agPrismDockStore','store')?.setConfigKey?.('mascot',v,x);/* CH20_ELIDE_END */}catch(e){err(x,e);}};
const disp=(cm=false)=>{const f=actCln;actCln=null;try{f?.(cm);}catch{}};
const isHid=(rt,x)=>{
  if(!rt||rt.isConnected===false||x?.state?.open===false)return true;
  const dk=rt.closest?.('.prism-dock'),sh=dk?.getRootNode?.()?.host,he=x?.hostEl||rt.closest?.('[data-dock-open]');
  if(dk&&(dk.hidden||dk.classList?.contains?.('is-closed')||dk.classList?.contains?.('is-closing')||(sh&&(sh.isConnected===false||sh.getAttribute?.('data-dock-open')==='0'))))return true;
  return(he&&(he.isConnected===false||he.hidden||he.getAttribute?.('data-dock-open')==='0'))||(!!(x?.hostEl||x?.shadow)&&!dk);
};
const geo=(x,M,id)=>{
  const off=id==='off',mk=(c,w,h,r,bg)=>M(x,'span',{class:c,style:{display:'inline-block',width:w,height:h,borderRadius:r,background:bg}});
  const pips=(off?['#64748b']:id.startsWith('quad')?['#d97757','#947fd6','#d7dfef','#4e6fff']:['#d97757','#947fd6']).map((bg)=>mk('prism-geo-pip',off?'12px':'9px',off?'4px':'9px',off?'999px':'2px',bg));
  if(id.includes('minis'))for(let i=0;i<3;i++)pips.push(mk('prism-geo-mini','5px','5px','999px','#fb923c'));
  return M(x,'div',{class:`prism-mascot-badge prism-mascot-badge-${id}`,'aria-hidden':'true',style:{display:'inline-flex',alignItems:'center',gap:'4px',padding:'5px 8px',borderRadius:'8px'}},pips);
};
const liteStage=(x,ih,syncR,onCl)=>{
  const kit=gK(x),M=(a,b,c)=>kit.mk(x,a,b,c);
    const bs=SL.map((sl)=>M('button',{type:'button',class:'dock-btn',text:tr(x,sl.lk),'data-testid':`prism-tavern-slot-${sl.key}`,'data-tavern-slot':sl.key,style:{border:`1px solid ${BD}`,borderRadius:'9px',fontSize:'11px'},on:{click:(e)=>{e?.stopPropagation?.();const nx=parse(gC(x).mascot);if(sl.key==='m')nx.minis=!nx.minis;else nx[sl.key]=nx[sl.key]?0:1;const en=enc(nx);apply(x,en,{rerender:false});sy();syncR(en);}}}));
  const sy=()=>{const r=parse(gC(x).mascot);SL.forEach((sl,i)=>{const on=sl.key==='m'?r.minis:r[sl.key]>0,b=bs[i];b.setAttribute('aria-pressed',String(on));b.setAttribute('data-active',on?'1':'0');if(b.style)Object.assign(b.style,{borderColor:on?`rgba(${sl.rayA},.72)`:BD,background:on?`rgba(${sl.rayA},.16)`:'var(--recessed,rgba(148,163,184,.08))'});});};
  sy();
  const wr=M('div',{class:'prism-tavern-stage profile-list','data-testid':'prism-star-tavern-stage'},[M('div',{class:'prism-row-desc',text:tr(x,'masTavern2dNote')}),M('div',{class:'prism-tavern-slots','data-testid':'prism-star-tavern-slots',style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(84px,1fr))',gap:'6px'}},bs)]);
  let mh=null;
  const dp=(cm=false)=>{if(cm&&mh?.close){const m=mh;mh=null;try{m.close();}catch{}}if(wr.parentNode===ih)try{wr.remove?.();}catch{}if(actCln===dp)actCln=null;try{onCl?.();}catch{}};
  actCln=dp;
  if(x?.openModal)mh=x.openModal({title:tr(x,'masTavernTitle'),content:wr,actions:[{label:tr(x,'masTavernClose'),variant:'primary',onClick:(c)=>c(true)}],onClose:()=>dp(),onCancel:()=>dp()});
  else if(ih){kit.clr(ih);ih.appendChild(wr);ih.hidden=false;}
};
function renderMascot(ct,x){
  const kit=gK(x);if(!ct||!kit)return;disp(true);if(typeof bondCln==='function'){try{bondCln();}catch{}bondCln=null;}kit.clr(ct);
  const T=(k,v)=>tr(x,k,v),F=(k,f)=>{const v=T(k);return v&&v!==k?v:f;},M=(a,b,c)=>kit.mk(x,a,b,c),cur=()=>norm(gC(x).mascot),tc=kit.themeCaps?kit.themeCaps(x):/* CH20_ELIDE_START */{tid:'classic',mf:null,mas:true,hostLight:false}/* CH20_ELIDE_END */,tid=tc.tid,tmf=tc.mf,masSup=tc.mas;
  const rc=M('div',{class:'prism-roster-chips'}),rh=M('div',{class:'prism-row-desc',text:T('masRosterHint')});
  const rb=M('div',{class:'prism-roster-badge','data-testid':'prism-mascot-lineup'},[M('span',{class:'prism-row-label',text:T('masTavernLineup')}),rc,rh]);
  const ps='crab|masCrab|masCrabSub;minis|masMinis|masMinisSub;quad|masQuad|masQuadSub;quad-minis|masQuadMinis|masQuadMinisSub;off|masOff|masOffSub'.split(';').map((s)=>s.split('|'));
  const rst=kit.resetButton?kit.resetButton(x,{key:'mascot',defaultValue:'off',value:cur()}):/* CH20_ELIDE_START */x?.renderResetDot?.('mascot','off')/* CH20_ELIDE_END */;
  let cs=[];
  const syR=(raw)=>{
    const v=norm(raw),std=isStd(v),sp=parse(v);
    for(const c of cs){const a=std&&c.getAttribute('data-mascot-preset')===v;c.setAttribute('aria-checked',String(a));a?c.setAttribute('data-active','1'):c.removeAttribute('data-active');}
    kit.clr(rc);let n=0;
    for(const sl of SL){if(!(sl.key==='m'?sp.minis:sp[sl.key]>0))continue;n++;rc.appendChild(M('span',{class:'prism-roster-chip',text:T(sl.lk),'data-mascot-role':sl.key,style:{borderColor:sl.hex}}));}
    if(!n)rc.appendChild(M('span',{class:'prism-roster-chip',text:T('masOff'),'data-mascot-role':'off'}));
    rh.hidden=std;if(rst){const md=v!=='off';rst.hidden=!md;rst.classList?.toggle?.('is-modified',md);}
  };
  let syncEngineSel=()=>{};
  const killSp=()=>{try{gW(x)?.__agPrismSpritePet?.destroy?.();}catch{}};
  const applyBuiltIn=(id)=>{if(id!=='off'){killSp();syncEngineSel('builtin');patchSp({mascot:id,spritePet:'off'});}else{syncEngineSel('off');patchSp({mascot:'off',spritePet:'off'});}};
  cs=ps.map(([id,tk,sk])=>M('button',{type:'button',class:'prism-mascot-card',role:'radio','data-mascot-preset':id,'data-prism-key':`mascot-${id}`,'data-field-id':`mascot-${id}`,on:{click:(e)=>{e?.stopPropagation?.();if(!masSup)return;syR(id);applyBuiltIn(id);}}},[geo(x,kit.mk,id),M('span',{class:'prism-mascot-title',text:T(tk)}),M('span',{class:'prism-mascot-sub',text:T(sk)})]));
  const gr=M('div',{class:'mascot-grid',role:'radiogroup','aria-label':T('masGrpRoster'),'data-prism-key':'mascot','data-field-id':'mascot'},cs);
  syR(cur());
  const sec=(id,ti,ch,tid0)=>kit.section(x,{id,title:ti,children:ch,attrs:{'data-prism-group':id,'data-dock-section':id,...(tid0?{'data-testid':tid0}:{})}});
  const gS=sec('mascot-squad',T('masGrpRoster'),[rb,gr]);
  const patchSp=(p)=>{try{try{gW(x)?.__agPrismSpritePet?.sync?.(p);}catch{}if(x?.patchConfig){x.patchConfig(p,{rerender:false})?.catch?.((e)=>err(x,e));return;}const st=gR(x,'__agPrismDockStore','store');for(const[k,v]of Object.entries(p))st?.setConfigKey?.(k,v,x);}catch(e){err(x,e);}};
  const spPetCur=nSp(gC(x).spritePet),spOn=spPetCur!=='off',callD=gB(x)?.callD?(a,p)=>gB(x).callD(x,a,p):x?.callDock?(a,p)=>x.callDock(a,p):null;
  const hkM={hakimi:!!hkC?.['pet-hakimi'],['hakimi-hd']:!!hkC?.['pet-hakimi-hd']},hkB=M('div',{class:'profile-list','data-testid':'prism-hakimi-dlc-card'});
  let spPackRow=null,hkSig='';
  const sySeg=(r,v)=>r?.querySelectorAll?.('[role="radio"],button')?.forEach?.((b)=>{const a=(b.getAttribute('data-value')||b.dataset?.value)===v;b.setAttribute('aria-checked',String(a));b.classList?.toggle?.('is-active',a);});
  const swP=(v)=>{syR('off');patchSp({spritePet:v,mascot:'off'});syncEngineSel('gemini');sySeg(spPackRow,v);drawHk(hkC||{});};
  spPackRow=kit.segmentRow(x,{key:'spritePetPack',title:'Pack',value:spOn?spPetCur:'gemini',reset:false,options:[['gemini','Gemini'],['hakimi','Hakimi Lite'],['hakimi-hd','Hakimi HD']],onChange:(v)=>{
    if(v!=='gemini'&&!hkM[v]){const c0=nSp(gC(x).spritePet);sySeg(spPackRow,c0==='off'?'gemini':c0);x?.toast?.(T('dlcStateNotInstalled'),'info');return;}
    swP(v);
  }});
  const drawHk=(mp)=>{
    const curP=nSp(gC(x).spritePet),sig=HK_P.map(([id,pet])=>`${id}:${mp?.[id]?1:0}:${curP===pet?1:0}`).join('|');
    if(sig===hkSig&&hkB.childNodes.length)return;
    hkSig=sig;kit.clr(hkB);
    const di=F('dlcInstalling','Installing'),iL=F('dock.sys.install','Install'),uL=F('dock.sys.uninstall','Uninstall'),aL=F('modStateEnabled','Active'),eL=F('dock.sys.enable','Use');
    const fin=(r)=>{hkSig='';x?.refresh?.(r?.config?{config:r.config}:{});loadHk(1);},mkB=(c,t,f)=>M('button',{type:'button',class:c,text:t,on:{click:f}});
    for(const[id,pet,n,m,t]of HK_P){
      const ins=!!mp?.[id],act=ins&&curP===pet,acts=[];hkM[pet]=ins;
      if(!ins)acts.push(mkB('btn-primary',`\u2193 ${iL}`,(e)=>{
        const b=e.currentTarget;if(!callD)return;b.disabled=true;b.textContent=`${di} 0%`;let on=1,pt=0;const sp=()=>{on=0;clearTimeout(pt);},fl=(e2)=>{sp();b.disabled=false;b.textContent=`\u2193 ${iL}`;err(x,e2);};x?.onTabCleanup?.(sp);
        const pl=async()=>{if(!on)return;try{const st=await callD('dlc-install-status',{id});if(on&&st?.phase&&st.phase!=='idle')b.textContent=`${di} ${st.phase==='downloading'?Math.min(100,Math.round(+st.percent||0)):100}%`;}catch{}if(on)pt=setTimeout(pl,250);};
        pt=setTimeout(pl,250);
        void callD('dlc-install',{packId:id}).then((r)=>{if(!r?.ok)return fl(r);sp();b.disabled=false;hkC={...hkC,[id]:1};hkM[pet]=true;swP(pet);x?.toast?.(T('dock.sys.dlcInstalledToast')+(r.restartRequired?' (Restart)':''),'ok');fin(r);},fl);
      }));
      else acts.push(act?M('span',{class:'micro-badge is-ok',text:`\u25cf ${aL}`}):mkB('btn-subtle',eL,()=>swP(pet)),mkB('btn-danger-quiet',uL,(e)=>{
        const b=e.currentTarget;if(!callD)return;b.disabled=true;
        void callD('dlc-uninstall',{packId:id}).then((r)=>{b.disabled=false;if(!r?.ok)return err(x,r);hkC={...hkC,[id]:0};hkM[pet]=false;if(nSp(gC(x).spritePet)===pet){const o=HK_P.find(([i2,p2])=>i2!==id&&hkM[p2]);swP(o?o[1]:'gemini');}x?.toast?.(T('dock.sys.dlcRemoved'),'ok');fin(r);},(e2)=>{b.disabled=false;err(x,e2);});
      }));
      hkB.appendChild(M('div',{class:`dock-profile-item pd-dc${act?' on':''}`,'data-dlc-pack':id},[M('div',{class:'ctrl-label-wrap'},[M('div',{class:'dock-profile-title'},[M('strong',{text:n}),M('span',{class:`micro-badge${t==='HD'?' is-accent':''}`,text:t})]),M('span',{class:'dock-profile-meta',text:m})]),M('div',{class:'dock-profile-actions'},acts)]));
    }
  };
  const loadHk=(f)=>callD&&void callD('dlc-state',{showDownloadableContent:true}).then((d)=>{
    const ls=[...(d?.installed||[]),...(d?.packs||[])],o={};
    for(const[id]of HK_P){const p=ls.find((q)=>q?.id===id);o[id]=p?.installed&&!p.corrupted&&p.verified!==false?1:0;}
    hkC=o;if(f)hkSig='';drawHk(hkC);
  },()=>{if(!hkC)drawHk({});});
  drawHk(hkC||{});loadHk();
  const spScale=kit.segmentRow(x,{key:'spritePetScale',title:T('spPetScale'),value:gC(x).spritePetScale||'md',reset:false,options:[['sm','S'],['md','M'],['lg','L'],['xl','XL']],onChange:(v)=>patchSp({spritePetScale:v})});
  const spAudio=kit.toggleRow(x,{key:'spritePetAudio',title:T('spPetAudio'),checked:gC(x).spritePetAudio==='on'||gC(x).spritePetAudio===true,reset:false,onChange:(on)=>patchSp({spritePetAudio:on?'on':'off'})});
  const spDirRow=M('div',{class:'ctrl-row is-stacked'},[M('span',{class:'ctrl-label',text:T('spPetDir')}),M('input',{type:'text',class:'dock-input',value:String(gC(x).spritePetDir||''),placeholder:'assets/pets/gemini',on:{change:(e)=>patchSp({spritePetDir:String(e?.target?.value||'').trim()})}})]);
  const gSpPet=sec('sprite-pet',T('spPetTitle'),[M('p',{class:'ctrl-desc',text:T('spPetDesc')}),spPackRow,hkB,spScale,spAudio,spDirRow],'prism-sprite-pet-card');
  const mkRow=(cls,ctl,key,left,right)=>M('div',{class:`ctrl-row${cls?' '+cls:''}`,...(ctl?{'data-prism-control':ctl}:{}),...(key?{'data-prism-key':key,'data-field-id':key}:{})},[M('div',{class:'ctrl-label-wrap'},left),M('div',{class:'ctrl-action'},[right])]);
  const spAiBody=M('div',{class:'prism-sp-ai-body profile-list'});
  const gSpAi=sec('sprite-pet-ai',T('spPetAiTitle'),[spAiBody],'prism-sprite-pet-ai-card');
  const renderAiGate=(msg)=>{kit.clr(spAiBody);spAiBody.appendChild(mkRow('','','',[M('p',{class:'ctrl-desc',text:msg})],M('button',{type:'button',class:'btn-subtle dock-btn',text:T('spPetAiGoAi'),on:{click:(e)=>{e?.stopPropagation?.();x?.shuttle?.open?x.shuttle.open({tab:'ai'}):x?.switchTab?.('ai');}}})));};
  let aiSig='';
  const drawAi=(ps)=>{
    const sg=ps.map((p)=>`${p.id}:${p.name||''}:${p.defaultModel||''}`).join('|');if(sg===aiSig&&spAiBody.childNodes.length)return;
    aiSig=sg;kit.clr(spAiBody);
    const c2=gC(x),aiSw=kit.toggleRow(x,{key:'spritePetAi',title:T('spPetAiEnable'),checked:c2.spritePetAi==='on'||c2.spritePetAi===true,reset:false,onChange:(on)=>patchSp({spritePetAi:on?'on':'off'})});
    const mkSt=(lk,fb,el)=>M('div',{class:'ctrl-row is-stacked'},[M('div',{class:'ctrl-label-wrap'},[M('span',{class:'ctrl-label',text:F(lk,fb)})]),el]);
    const mkSel=(k,opts,val)=>{const s=M('select',{class:'dock-select','data-prism-key':k,on:{change:(e)=>patchSp({[k]:String(e?.target?.value||'')})}},opts.map(([v,t])=>M('option',{value:v,text:t})));s.value=val;return s;};
    const cp=String(c2.spritePetAiProfile||''),sel=mkSel('spritePetAiProfile',ps.map((p)=>[p.id,`${p.name||p.id}${p.defaultModel?` (${p.defaultModel})`:''}`]),ps.some((p)=>p.id===cp)?cp:ps[0].id);
    const mdlInp=M('input',{type:'text',class:'dock-input',value:String(c2.spritePetAiModel||''),placeholder:(ps.find((p)=>p.id===sel.value)||ps[0])?.defaultModel||F('aiModelPh','Model'),'data-prism-key':'spritePetAiModel',on:{change:(e)=>patchSp({spritePetAiModel:String(e?.target?.value||'').trim()})}});
    const intSel=mkSel('spritePetAiInterval',[['off',F('aiOff',F('masOff','Off'))],...'1 5 15 30 60'.split(' ').map((v)=>[v,`${v} min`])],String(c2.spritePetAiInterval||'off'));
    const prmInp=M('textarea',{class:'dock-input',rows:2,value:String(c2.spritePetAiPrompt||''),placeholder:'Pet companion...','data-prism-key':'spritePetAiPrompt',on:{change:(e)=>patchSp({spritePetAiPrompt:String(e?.target?.value||'').trim().slice(0,500)})}});
    for(const n of[aiSw,mkSt('aiBindAccount','Account',sel),mkSt('aiCustomModel','Model',mdlInp),mkSt('spPetAiInt','Interval',intSel),mkSt('spPetAiPrompt','Prompt',prmInp)])spAiBody.appendChild(n);
  };
  const cfgNow=gC(x),aiModOn=cfgNow?.features?.ai!==false&&!String(cfgNow?.hiddenDockTabs||'').split(',').map((s)=>s.trim()).includes('ai');
  if(!aiModOn)renderAiGate(T('spPetAiNeedAi'));
  else if(callD){
    if(llmC?.length)drawAi(llmC);
    const q=(+ct.__agSpAiSeq||0)+1;ct.__agSpAiSeq=q;
    void callD('llm-state',{}).then((r)=>{if(ct.__agSpAiSeq!==q)return;const ps=(r?.profiles||[]).filter((p)=>p&&p.enabled!==false);llmC=ps;if(!ps.length){aiSig='';renderAiGate(T('spPetAiNeedAi'));return;}drawAi(ps);},()=>{if(ct.__agSpAiSeq===q&&!aiSig)renderAiGate(T('spPetAiNeedAi'));});
  }else renderAiGate(T('spPetAiNeedAi'));
  const gh=gS.querySelector?.('.group-head'),gt=gh?.querySelector?.('.group-title');
  if(gh){const bb=M('span',{class:'micro-badge is-warn',text:'Beta'});if(gt&&gt.parentNode===gh){gt.remove?.();gh.appendChild(M('div',{class:'module-name-row'},[gt,bb]));}else gh.appendChild(bb);if(rst)gh.appendChild(rst);}

  let ld=false,oB=null;const ih=M('div',{class:'prism-tavern-inline',hidden:true,'data-testid':'prism-mascot-tavern-inline'});
  const syBtn=()=>{if(!oB)return;const on=actCln!==null;oB.textContent=T(on?'masTavernClose':'masTavernOpen');oB.classList?.toggle?.('is-active',on);oB.setAttribute('aria-pressed',String(on));};
  const closeSt=()=>{disp(true);kit.clr(ih);ih.hidden=true;syBtn();};
  const openSt=async(e,b)=>{
    e?.stopPropagation?.();if(!masSup||ld)return;
    if(actCln!==null)return closeSt();
    const bt=b||oB,gp=()=>gR(x,PK),ge=()=>gR(x,'__agStarTavernStage');
    if((!gp()?.openStage||!ge()?.createStage)&&x?.callDock){ld=true;if(bt){bt.disabled=true;bt.textContent=T('masTavernOpening');}try{await x.callDock('mascot-stage-open',{});}catch{}ld=false;if(bt)bt.disabled=false;}
    if(isHid(rt,x))return syBtn();
    const p=gp(),rstIh=()=>{kit.clr(ih);ih.hidden=true;syBtn();};
    if(p?.openStage){
      const w=gW(x),sw=w&&!w.requestAnimationFrame&&typeof setTimeout==='function'?new Proxy(w,{get(t0,p0){if(p0==='requestAnimationFrame')return(fn)=>{const id=setTimeout(()=>fn(Date.now()),33);id?.unref?.();return id;};if(p0==='cancelAnimationFrame')return clearTimeout;const v=Reflect.get(t0,p0);return typeof v==='function'?v.bind(t0):v;}}):w;
      const h=p.openStage(sw===w?x:{...x,win:sw},{tr:T,parseRosterSpec:parse,encodeRosterSpec:enc,applyMascotConfig:apply,onRosterUpdated:syR,inlineFallbackHost:ih,onDispose:(fn)=>{if(actCln===fn)actCln=null;rstIh();}});
      if(h?.dispose)actCln=h.dispose;
    }else liteStage(x,ih,syR,rstIh);
    syBtn();
  };
  oB=M('button',{type:'button',class:'btn-primary prism-tavern-btn',text:T('masTavernOpen'),'data-dock-action':'open-star-tavern','data-testid':'prism-mascot-tavern-open','aria-pressed':'false',on:{click:(e)=>void openSt(e,oB)}});
  const gT=sec('mascot-tavern',T('masTavernTitle'),[mkRow('prism-tavern-row','starTavernStage','mascot-tavern',[M('p',{class:'ctrl-desc',text:T('masTavernHint')})],oB),ih],'prism-mascot-tavern-card');
  const fmtBond=(sm)=>{const r=T('masCodexSummary',sm);return r==='masCodexSummary'?`Lv.${sm.lv} · ${sm.done}/${sm.total}`:r;};
  const cdxSum=M('div',{class:'prism-row-label prism-codex-summary',text:fmtBond(readBond(x)),'data-testid':'prism-mascot-codex-summary'});
  const cdxBtn=M('button',{type:'button',class:'btn-subtle dock-btn prism-codex-btn',text:T('masCodexBtn'),'data-dock-action':'open-mascot-codex','data-testid':'prism-mascot-codex-open',on:{click:(e)=>{e?.stopPropagation?.();if(!masSup)return;const u=gR(x,'__agPrismMascotCodexUi');if(u?.openCodex)u.openCodex({doc:x?.doc||ct?.ownerDocument,win:gW(x),openModal:x?.openModal,getLang:()=>x?.lang||gC(x).language||'en',uiText:(l)=>gR(x,'__agPrismDockI18n')?.packs?.[l]||null});else x?.toast?.(T('masCodexUnavailable'),'info');}}});
  const gCdx=sec('mascot-codex',T('masCodexTitle'),[mkRow('prism-codex-card','mascotCodex','mascot-codex',[cdxSum,M('p',{class:'ctrl-desc',text:T('masCodexDesc')})],cdxBtn)],'prism-mascot-codex-card');
  const wBond=gW(x);
  if(masSup&&wBond?.addEventListener){
    const onB=(ev)=>{cdxSum.textContent=fmtBond(readBond(x,ev?.detail?.snapshot));};
    wBond.addEventListener('ag-prism:mascot-bond-updated',onB);
    let cl=0;const rm=()=>{if(cl)return;cl=1;try{wBond.removeEventListener?.('ag-prism:mascot-bond-updated',onB);}catch{}if(bondCln===rm)bondCln=null;};
    bondCln=rm;x?.onTabCleanup?.(rm);
  }
  const db=M('button',{type:'button',class:'prism-btn-danger-ghost',text:T('masDisableBtn'),'data-prism-action':'disable-mascot','data-mascot-disable':'1',on:{click:(e)=>{e?.stopPropagation?.();if(!masSup)return;const end=()=>{closeSt();killSp();};end();const fn=x?.disableModuleWithUndo?(o)=>x.disableModuleWithUndo(o):/* CH20_ELIDE_START */(o)=>gB(x)?.disableModuleWithUndo?.({ctx:x,...o})/* CH20_ELIDE_END */;void fn({moduleId:'mascot',moduleLabel:T('tabMascot'),fallbackTab:x?.state?.lastCoreTab||'appearance',onAfterDisable:end});}}});
  const tpH=T('tpSwitchHint');
  const ft=M('footer',{class:'prism-quiet-strip','data-prism-group':'mascot-footer','data-dock-section':'mascot-footer','data-prism-key':'mascot-disable','data-field-id':'mascot-disable'},[M('p',{class:'prism-quiet-note',text:T('masFooterNote')+(tpH&&tpH!=='tpSwitchHint'?' · '+tpH:'')}),db]);
  const spM=gSp(x),bSnap=readBond(x),mCur=cur(),activeLabel=spPetCur==='hakimi-hd'?'Hakimi HD':spPetCur==='hakimi'?'Hakimi Lite':spOn?'Gemini':mCur==='off'?T('masOff'):T('masCrab');
  const mSt=spM?.renderSwissStatusHeader?.(x,{text:`${T('swStatMascotReady','Mascot Stage')} \u00b7 ${activeLabel}`,meta:`Lv.${bSnap.lv} \u00b7 ${bSnap.done}/${bSnap.total}`,active:spOn||mCur!=='off',testId:'prism-mascot-status-bar'})||null;
  const builtInPane=M('div',{class:'mascot-mode-pane profile-list','data-mascot-mode':'builtin'},[gS,gCdx,gT]),geminiPane=M('div',{class:'mascot-mode-pane profile-list','data-mascot-mode':'gemini'},[gSpPet,gSpAi]);
  const applyMode=(md)=>{
    const m=md==='gemini'?'gemini':'builtin',b=m==='builtin';if(x?.state)x.state.mascotMode=m;
    builtInPane.hidden=!b;builtInPane.style.display=b?'flex':'none';geminiPane.hidden=b;geminiPane.style.display=b?'none':'flex';
    for(const btn of modeBtns){const a=btn.getAttribute('data-mode-id')===m;btn.classList?.toggle?.('is-active',a);btn.setAttribute('aria-selected',String(a));}
  };
  const modeBtns=[['builtin',T('masGrpRoster')],['gemini',T('spPetTitle')]].map(([id,lbl])=>M('button',{type:'button',class:'dock-seg-btn',role:'tab',text:lbl,'data-mode-id':id,'data-testid':`prism-mascot-mode-${id}`,on:{click:(e)=>{e?.stopPropagation?.();applyMode(id);}}}));
  const engineRow=kit.segmentRow(x,{key:'mascotEngine',title:T('tabMascot'),value:spOn?'gemini':mCur!=='off'?'builtin':'off',reset:false,options:[['builtin',T('tabMascot')],['gemini','Gemini'],['off',F('aiOff',F('masOff','Off'))]],onChange:(v)=>{
    if(!masSup)return;
    if(v==='gemini'){const s=nSp(gC(x).spritePet);syR('off');patchSp({spritePet:s.startsWith('hakimi')?s:'gemini',mascot:'off'});applyMode('gemini');}
    else if(v==='builtin'){const nxt=cur()==='off'?'crab':cur();killSp();syR(nxt);patchSp({mascot:nxt,spritePet:'off'});applyMode('builtin');}
    else{killSp();syR('off');patchSp({mascot:'off',spritePet:'off'});}
  }});
  syncEngineSel=(v)=>sySeg(engineRow,v);
  const gEng=sec('mascot-engine',T('swStatMascotReady','Mascot Stage'),[engineRow],'prism-mascot-engine-card');
  const modeBar=M('div',{class:'dock-segment mascot-mode-bar',role:'tablist','data-testid':'prism-mascot-mode-bar'},modeBtns);
  applyMode(x?.state?.mascotMode||(spOn?'gemini':'builtin'));
  const rt=M('div',{class:'prism-tab-body','data-prism-tab':'mascot'},[mSt,gEng,modeBar,builtInPane,geminiPane,ft].filter(Boolean));
  if(!masSup&&kit.unsupportedStage){
    const u=kit.unsupportedStage(x,{prefix:'mascot',themeId:tid,themeName:tmf?.name||(tid==='borealis'?T('appThemeBorealis','Borealis'):tid),title:T('masUnsupportedTitle'),desc:T('masUnsupportedDesc'),cta:T('wpUnsupportedCta'),hostLight:tc.hostLight});
    u.underlay.appendChild(rt);ct.appendChild(u.stage);return;
  }
  x?.renderSlots?.(rt,'mascot');ct.appendChild(rt);
}
function getMascotSearchItems(x){
  const T=(k)=>tr(x,k),gRst=T('masGrpRoster'),mkI=(id,k,lb,dk,sel,kw)=>({id,tab:'mascot',key:k,fieldId:k,sectionId:k,sectionLabel:lb,section:lb,group:k,title:lb,description:T(dk),selector:sel,keywords:kw.split(' ')});
  return'crab|masCrab|masCrabSub|crab cat dual;minis|masMinis|masMinisSub|minis mini;quad|masQuad|masQuadSub|quad dragon whale;quad-minis|masQuadMinis|masQuadMinisSub|quad-minis full;off|masOff|masOffSub|off resting'.split(';').map((r)=>{const[id,tk,sk,kw]=r.split('|');return{...mkI(`mascot:${id}`,'mascot',T(tk),sk,`[data-mascot-preset="${id}"]`,`${kw} mascot ${id}`),fieldId:`mascot-${id}`,sectionId:'mascot-squad',sectionLabel:gRst,section:gRst,value:id,group:'mascot-squad'};}).concat([
    mkI('mascot:codex','mascot-codex',T('masCodexTitle'),'masCodexDesc','[data-testid="prism-mascot-codex-open"]','bond codex level xp mascot'),
    mkI('mascot:star-tavern','mascot-tavern',T('masTavernTitle'),'masTavernDesc','[data-testid="prism-mascot-tavern-open"]','tavern stage star pixel mascot'),
    mkI('mascot:disable-tab','mascot-disable',T('masDisableBtn'),'masFooterNote','[data-prism-action="disable-mascot"]','disable hide cache mascot'),
    {...mkI('mascot:sprite-pet','sprite-pet',T('spPetTitle'),'spPetDesc','[data-testid="prism-sprite-pet-card"]','gemini hakimi pet sprite webp mascot'),key:'spritePet',fieldId:'spritePet'},
  ]);
}
return{render:renderMascot,getSearchItems:getMascotSearchItems};
});
