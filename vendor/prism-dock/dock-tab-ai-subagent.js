// Obsidian Prism Dock -- AI Tab External Subagent Subtray (Direct-API)
(function(G){'use strict';if(!G)return;
function renderTray(opts){
  const{ux,K,E,t,callD,sErr,x,stale}=opts||{};
  if(!K||!E)return null;
  const st={permission:'workspace-write',effort:'',allowOverride:false};
  const wrap=E('div','dock-ai-subtray','',{'data-testid':'prism-ai-sa-prefs'});
  let permSeg=null,effSeg=null,ovSw=null,seq=0;
  const syncSeg=(seg,val)=>{
    if(!seg)return;
    for(const b of Array.from(seg.querySelectorAll?.('.seg-btn')||[])){
      const on=b.getAttribute?.('data-value')===val;
      b.classList?.toggle?.('is-active',on);
      b.setAttribute?.('aria-pressed',on?'true':'false');
      on?b.setAttribute?.('data-active','1'):b.removeAttribute?.('data-active');
    }
  };
  const syncDom=()=>{
    syncSeg(permSeg,st.permission);
    syncSeg(effSeg,st.effort);
    if(ovSw){ovSw.setAttribute('aria-checked',st.allowOverride?'true':'false');ovSw.classList?.toggle?.('is-on',st.allowOverride);}
  };
  const save=(patch)=>{
    const prev={...st},my=++seq;
    Object.assign(st,patch);syncDom();
    const rb=(e)=>{if(stale?.()||seq!==my)return;Object.assign(st,prev);syncDom();sErr?.(x,e||{code:'bridge_offline'});};
    return callD(x,'subagent-prefs-save',patch).then((r)=>{
      if(stale?.()||seq!==my)return;
      if(r&&r.ok!==false){
        if(r.permission)st.permission=r.permission;
        if(typeof r.effort==='string')st.effort=r.effort;
        if(typeof r.allowOverride==='boolean')st.allowOverride=r.allowOverride;
        syncDom();x?.toast?.(t('statusSaved'),'ok');
      }else rb(r);
    },rb);
  };
  const permRow=K.segmentRow(ux,{key:'externalSubagentPermission',fieldId:'externalSubagentPermission',reset:false,title:t('aiSubagentPerm'),value:st.permission,options:[['read-only',t('aiSubagentPermRo')],['workspace-write',t('aiSubagentPermWr')],['workspace-exec',t('aiSubagentPermEx')]],rowClass:'dock-row is-stacked',labelWrapClass:'dock-row-info',labelClass:'dock-row-label',segClass:'seg-group is-row-3',btnClass:'seg-btn',testIdPrefix:'prism-ai-sa-perm',attrs:{'data-testid':'prism-ai-sa-perm'},onChange:(v)=>{void save({permission:v});}});
  permSeg=permRow?.querySelector?.('.seg-group')||null;
  const effRow=K.segmentRow(ux,{key:'externalSubagentEffort',fieldId:'externalSubagentEffort',reset:false,title:t('aiSubagentEffort'),value:st.effort,options:[['',t('aiSubagentEffDef')],['low',t('aiSubagentEffLow')],['medium',t('aiSubagentEffMed')],['high',t('aiSubagentEffHigh')]],rowClass:'dock-row is-stacked',labelWrapClass:'dock-row-info',labelClass:'dock-row-label',segClass:'seg-group is-row-4',btnClass:'seg-btn',testIdPrefix:'prism-ai-sa-eff',attrs:{'data-testid':'prism-ai-sa-eff'},onChange:(v)=>{void save({effort:v});}});
  effSeg=effRow?.querySelector?.('.seg-group')||null;
  const ovRow=K.toggleRow(ux,{reset:false,key:'externalSubagentAllowOverride',fieldId:'externalSubagentAllowOverride',title:t('aiSubagentOverride'),desc:t('aiSubagentOverrideDesc'),checked:st.allowOverride,rowClass:'dock-row',labelWrapClass:'dock-row-info',labelClass:'dock-row-label',switchClass:'dock-switch',testId:'prism-ai-sa-override',onChange:(nv)=>{void save({allowOverride:nv});}});
  ovSw=ovRow?.querySelector?.('[role="switch"]')||null;
  for(const n of[permRow,effRow,ovRow,E('div','dock-muted',t('aiSubagentHint'))])if(n)wrap.appendChild(n);
  const gSeq=seq;
  void callD(x,'subagent-prefs-get',{}).then((r)=>{
    if(stale?.()||seq!==gSeq||!r||r.ok===false)return;
    if(r.permission)st.permission=r.permission;
    if(typeof r.effort==='string')st.effort=r.effort;
    if(typeof r.allowOverride==='boolean')st.allowOverride=r.allowOverride;
    syncDom();
  },()=>{});
  return wrap;
}
const mod=Object.freeze({
  renderTray,
  renderDrawer:(p)=>{const{cfg,st,mkFt,setCfg,x}=p,cS=cfg.externalSubagents,bS=st.bindings.subagent||{enabled:false,profileId:'',modelOverride:''},on=(cS==='on'||cS===true||(cS==null&&Boolean(bS.enabled)))&&bS.status!=='PAUSED_NEEDS_PROFILE';return mkFt('subagent','04','aiSubagentTitle','toggle-external-subagent',on,bS,[on?renderTray(p):0],{'data-field-id':'externalSubagents'},(en,pid)=>setCfg(x,'externalSubagents',en&&pid?'on':'off'));},
  searchStr:'ai-external-subagent|ai-bindings-section|aiSubagentTitle|external subagent direct api mcp worker|externalSubagents',
});
G.__agPrismDockAiSubagent=mod;
if(typeof window!=='undefined'&&window!==G)window.__agPrismDockAiSubagent=mod;
if(typeof module==='object'&&module.exports)module.exports=mod;
})(typeof globalThis!=='undefined'?globalThis:typeof window!=='undefined'?window:this);
