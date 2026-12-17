// Obsidian Prism Dock -- Themes Tab
(function(G){'use strict';if(!G)return;
const F=Object.freeze,BC=F({palette:false,lightPreset:false,darkAura:false,accentTone:false,cornerStyle:false,logoInk:1,supportsWallpaper:false}),CC=F({palette:1,lightPreset:1,darkAura:1,accentTone:1,cornerStyle:1,logoInk:1,supportsWallpaper:1});
const gR=(x,ck,gk)=>x?.[ck]||G[gk]||(typeof window!=='undefined'?window[gk]:null)||null;
const gK=(x)=>gR(x,'uiKit','__agPrismDockUiKit'),gB=(x)=>gR(x,'bridges','__agPrismDockBridges'),gS=(x)=>gR(x,'store','__agPrismDockStore');
const gW=(x)=>x?.win||(typeof window!=='undefined'?window:G),dEl=(x)=>(x?.doc||(typeof document!=='undefined'?document:null))?.documentElement;
const DF=F({themeId:'classic',themeOverride:'auto',borealisHomePreset:'terracotta',palette:'obsidian',preAstraPalette:'',...(G.__agPrismDockStore?.DEFAULT_CONFIG||null)});
const dF=(x)=>{const s=gS(x)?.DEFAULT_CONFIG;return s?{...DF,...s}:DF;};
const C={mt:'',m:null,mp:'',dl:0,dp:0,ep:-1,ps:[]};
const tx=(x,k,fb)=>gB(x)?.tx?gB(x).tx(x,k,fb):/* CH20_ELIDE_START */(typeof x?.t==='function'?x.t(k,fb):fb||k)/* CH20_ELIDE_END */;
const gC=(x)=>gB(x)?.gCfg?gB(x).gCfg(x):/* CH20_ELIDE_START */(x?.state?.config&&typeof x.state.config==='object'?x.state.config:(x?.state||{}))/* CH20_ELIDE_END */;
const vO=(c,k,df=DF)=>{const r=c?.[k];return r==null?df[k]:(typeof df[k]==='boolean'?(typeof r==='boolean'?r:r==='on'||r==='true'||r==='1'):String(r));};
const hasAstra=(x)=>{try{return Boolean(dEl(x)?.hasAttribute?.('data-astra-engine'));}catch{return false;}};
const rTh=(x,c)=>{const o=vO(c,'themeOverride');if(o==='dark'||o==='light')return o;const s=x?.state||{},cd=s.resolvedTheme||s.effectiveTheme||s.hostTheme||s.activeTheme||s.theme;if(cd==='light'||cd==='dark')return cd;try{const a=dEl(x)?.getAttribute?.('data-ag-cs-theme');if(a==='light'||a==='dark')return a;}catch{}return'dark';};
const okT=(p)=>p?.kind==='theme'&&p.installed!==false&&p.verified!==false&&p.corrupted!==true&&p.sleeping!==true&&p.enabled!==false;
const lTh=(x)=>{const ls=[{id:'classic',value:'classic',label:tx(x,'appThemeClassic')},{id:'borealis',value:'borealis',label:tx(x,'appThemeBorealis','Borealis')}],sn=new Set(['classic','borealis','lithos-demo']),dl=x?.state?.dlcState||x?.state?.dlc,ep=+(x?.state?.dlcEpoch||0),src=dl?[...(dl.installed||[]),...(dl.packs||[])]:(C.ep===ep?C.ps:[]);for(const p of src){const id=typeof p?.id==='string'?p.id.trim():'';if(!id||sn.has(id)||!okT(p))continue;sn.add(id);ls.push({id,value:id,label:typeof p.name==='string'&&p.name.trim()?p.name.trim():id});}return ls;};
const pt=(x,o)=>typeof x?.patchConfig==='function'?Promise.resolve(x.patchConfig(o)).catch((e)=>{x.showHumanError?x.showHumanError(e||{code:'config_write_failed'}):/* CH20_ELIDE_START */x.toast?.(tx(x,'statusOffline'),'err')/* CH20_ELIDE_END */;return null;}):Promise.resolve(null);
const syT=(x,tid)=>{
  const st=x.state&&typeof x.state==='object'?x.state:null;
  if(tid==='borealis'){C.mt=tid;C.m={id:'borealis',name:'Borealis',builtin:true,kind:'theme',capabilities:{...BC}};if(st)st.themeManifest=C.m;}
  else if(tid==='classic'){C.mt='classic';C.m={id:'classic',name:'Classic Obsidian',capabilities:{...CC}};}
  if(typeof x?.callDock!=='function')return;const ep=+(st?.dlcEpoch||0);
  if(C.ep!==ep){C.ep=ep;C.dl=0;C.ps=[];}
  if(tid!=='classic'&&tid!=='borealis'){
    if(st?.themeManifest?.id===tid){C.mt=tid;C.m=st.themeManifest;}
    else if(C.mt!==tid&&C.mp!==tid){C.mp=tid;void Promise.resolve(x.callDock('dlc-theme-manifest',{themeId:tid})).then((r)=>{if(C.mp===tid)C.mp='';if(r?.ok&&r.manifest){C.mt=tid;C.m=r.manifest;if(st)st.themeManifest=r.manifest;x.refresh?.();}},()=>{if(C.mp===tid)C.mp='';});}
  }
  if(!st?.dlcState&&!st?.dlc&&!C.dl&&!C.dp){
    const had=C.ps.some(okT);C.dp=1;
    void Promise.resolve(x.callDock('dlc-state',{})).then((r)=>{C.dp=0;C.dl=1;C.ep=+(st?.dlcEpoch||0);if(r?.ok){const ps=Array.isArray(r.installed)?r.installed:(Array.isArray(r.packs)?r.packs:[]);C.ps=ps;if(st&&!st.dlcState)st.dlcState=r;if(ps.some(okT)||had)x.refresh?.();}},()=>{C.dp=0;});
  }
};
function render(ct,x){
  const K=gK(x);if(!ct||!x||!K)return;K.clr(ct);
  const M=K.mk,cfg=gC(x),df=dF(x),t=(k)=>tx(x,k),o=(k)=>t('ao.'+k),ths=lTh(x),rTid=vO(cfg,'themeId',df)||'classic',tid=ths.some((z)=>z.id===rTid)?rTid:'classic';
  syT(x,tid);
  const onT=(nx)=>void pt(x,{themeId:nx}).then(()=>{if(nx==='classic'||nx==='borealis'){C.mt=nx;C.m=nx==='borealis'?{id:'borealis',name:'Borealis',builtin:true,kind:'theme',capabilities:{...BC}}:{id:'classic',name:'Classic Obsidian',capabilities:{...CC}};if(x.state)x.state.themeManifest=C.m;x.refresh?.();return;}if(typeof x.callDock==='function')void Promise.resolve(x.callDock('dlc-theme-manifest',{themeId:nx})).then((r)=>{if(r?.ok&&r.manifest){C.mt=nx;C.m=r.manifest;if(x.state)x.state.themeManifest=r.manifest;}x.refresh?.();},()=>x.refresh?.());});
  const sel=(k,lk,v,its,onP)=>K.selectRow(x,{key:k,title:t(lk),value:v,defaultValue:df[k],options:its,attrs:{'data-testid':`prism-dock-ctrl-${k}`},onChange:onP||((n)=>void pt(x,{[k]:n}))});
  const slotEl=M(x,'div',{class:'pd-theme-ext-slot','data-theme-slot':tid,'data-testid':'prism-dock-theme-ext-slot'});
  const sApi=gW(x)?.__agPrismThemeDockSlots?.[tid];
  if(typeof sApi?.mount==='function'){
    const slotCtx={config:cfg,patchConfig:(p)=>pt(x,p),getThemeId:()=>tid,getPreset:()=>vO(cfg,'borealisHomePreset',df)||'terracotta',setPreset:(p)=>pt(x,{borealisHomePreset:p}),isDark:()=>rTh(x,cfg)==='dark',closeDock:()=>x.close?.()};
    try{sApi.mount(slotEl,slotCtx);}catch{}
    x.onTabCleanup?.(()=>{try{sApi.unmount?.(slotEl);}catch{}});
  }
  const hasSlot=Boolean(slotEl.childNodes?.length||slotEl.children?.length);
  const brFallback=tid==='borealis'&&!hasSlot?sel('borealisHomePreset','appBorealisHomePreset',vO(cfg,'borealisHomePreset',df),[['terracotta',o('borealisTerracotta')],['porcelain',o('borealisPorcelain')],['lilac_mint',o('borealisLilacMint')],['deep_night',o('borealisDeepNight')]]):null;
  const extHint=!hasSlot&&tid!=='borealis'?M(x,'div',{class:'dock-notice-soft',text:t('themesExtHint'),'data-testid':'prism-dock-themes-ext-hint'}):null;
  const g1=K.section(x,{id:'themes-pack',className:'dock-group is-spacious',title:`01 / ${t('tabThemes')}`,children:[sel('themeId','appThemeId',tid,ths,onT),brFallback,slotEl,extHint].filter(Boolean)});
  const rootH=dEl(x),MO=gW(x)?.MutationObserver;
  if(rootH&&typeof MO==='function'){
    let prevA=hasAstra(x);
    const mo=new MO(()=>{const curA=hasAstra(x);if(curA!==prevA){prevA=curA;x.refresh?.();}});
    try{mo.observe(rootH,{attributes:true,attributeFilter:['data-astra-engine']});x.onTabCleanup?.(()=>mo.disconnect());}catch{}
  }
  let gAstra=null;
  if(hasAstra(x)){
    const curPal=vO(cfg,'palette',df),syOn=curPal==='host';
    const aRow=K.toggleRow(x,{
      key:'astraSynergy',fieldId:'astraSynergy',title:t('appAstraToggle'),desc:t('appAstraDesc'),checked:syOn,reset:false,
      testId:'prism-astra-synergy-switch',attrs:{'data-testid':'prism-dock-ctrl-astraSynergy'},
      onChange:(nx)=>{
        if(nx){
          const prev=vO(cfg,'palette',df),saved=(prev==='obsidian'||prev==='warm'||prev==='claude')?prev:(vO(cfg,'preAstraPalette',df)||'obsidian');
          void pt(x,{preAstraPalette:saved,palette:'host'}).then((r)=>{if(r!==null)x.toast?.(t('appAstraEnabledToast'),'ok');});
        }else{
          const prev=vO(cfg,'preAstraPalette',df),restored=(prev==='obsidian'||prev==='warm'||prev==='claude')?prev:'obsidian';
          void pt(x,{palette:restored,preAstraPalette:''}).then((r)=>{if(r!==null)x.toast?.(t('appAstraDisabledToast'),'ok');});
        }
      },
    });
    gAstra=M(x,'section',{class:'dock-group prism-card-featured','data-dock-section':'themes-astra-synergy','data-testid':'prism-astra-synergy-card'},[
      M(x,'div',{class:'group-head'},[M(x,'h3',{class:'group-title',text:t('appAstraTitle')}),M(x,'span',{class:'micro-badge',text:t('appAstraBadge'),'data-testid':'prism-astra-badge'})]),
      aRow,
    ]);
  }
  for(const n of[g1,gAstra])if(n)ct.appendChild(n);
}
const SRCH='themeId|0|appThemeId|theme pack borealis classic;borealisHomePreset|0|appBorealisHomePreset|borealis preset terracotta porcelain lilac mint deep night;astraSynergy|1|appAstraTitle|ad astra external theme synergy host palette'.split(';');
const SIDS=['themes-pack','themes-astra-synergy'];
function getSearchItems(x){
  const secs=['tabThemes','appAstraTitle'].map((k)=>tx(x,k)),cfg=gC(x),df=dF(x);
  const hd={astraSynergy:!hasAstra(x),borealisHomePreset:vO(cfg,'themeId',df)!=='borealis'};
  return SRCH.map((r)=>r.split('|')).filter(([k])=>!hd[k]).map(([k,i,tk,kw])=>{const l=tx(x,tk);return{id:`themes:${k}`,key:k,fieldId:k,tab:'themes',sectionId:SIDS[+i],section:SIDS[+i],sectionLabel:secs[+i],title:l,label:l,collapsed:false,keywords:kw.split(' ')};});
}
const mod={render,getSearchItems};G.__agPrismDockModules=G.__agPrismDockModules||{};G.__agPrismDockModules.themes=mod;
if(typeof module==='object'&&module&&module.exports)module.exports=mod;
})(typeof globalThis!=='undefined'?globalThis:typeof window!=='undefined'?window:this);
