// Obsidian Prism Dock -- System Tab
(function(G){'use strict';
const P=Promise,UE='unknown_error',BO='bridge_offline',CWF='config_write_failed',MD='dock-modal-stack',DG='dock-btn-danger',JS=JSON.stringify;
const LANGS='auto|Auto;zh-CN|简体中文;zh-TW|繁體中文;en|English;ja|日本語;ko|한국어;es|Español;fr|Français;de|Deutsch;tr|Türkçe;vi|Tiếng Việt;pt-BR|Português (BR)'.split(';').map((x)=>{const[v,l]=x.split('|');return[v,v==='auto'?l:`${l} (${v})`];});
const gB=(x)=>x?.bridges||G.__agPrismDockBridges,gK=(x)=>x?.uiKit||G.__agPrismDockUiKit;
const tx=(x,k,v)=>(gB(x)?.tx||/* CH20_ELIDE_START */((a,b,c)=>{try{const r=a?.t?.(b,c);if(typeof r==='string'&&r&&r!==b)return r;}catch{}return typeof c==='string'?c:b;})/* CH20_ELIDE_END */)(x,k,v);
const clr=(n,x)=>(gK(x)?.clr||gB(x)?.clearNode||/* CH20_ELIDE_START */((e)=>{if(e)e.textContent='';})/* CH20_ELIDE_END */)(n);
const mkE=(k,d)=>(tg,o,ks)=>k?.mk?k.mk(d,tg,o,ks):/* CH20_ELIDE_START */Object.assign(d.createElement(tg),typeof o==='string'?{className:o,textContent:typeof ks==='string'?ks:''}:{className:o?.class||'',textContent:o?.text||''})/* CH20_ELIDE_END */;
const sm=(nm,rp)=>G['__agPrismDockSystem'+nm]||(/* CH20_ELIDE_START */(()=>{if(typeof require==='function')try{return require('./dock-tab-system-'+rp+'.js');}catch{}return 0;})()/* CH20_ELIDE_END */||null);

function renderGen(ph,d,ctx,st,stale){
  clr(ph,ctx);const cfg=ctx?.state?.config||ctx?.state?.cfg||ctx?.cfg||ctx?.config||{},k=gK(ctx),b=gB(ctx),ux=ctx?.doc?ctx:{...ctx,doc:d};
  const T=(k0,v)=>tx(ctx,k0,v),s=(k0)=>T('dock.sys.'+k0),cm=(k0)=>T('dock.common.'+k0);
  const dk=(a,p)=>(b?.callD||/* CH20_ELIDE_START */((c,m,q)=>P.resolve(c?.callDock?c.callDock(m,q||{}):{ok:false,offline:true}))/* CH20_ELIDE_END */)(ctx,a,p);
  const rp=(a,p)=>(b?.callR||/* CH20_ELIDE_START */((c,m,q)=>P.resolve(c?.callRepo?c.callRepo(m,q||{}):{ok:false,offline:true}))/* CH20_ELIDE_END */)(ctx,a,p);
  const shE=(e,cb)=>ctx?.showHumanError?ctx.showHumanError(e,cb?{onRetry:cb}:{}):/* CH20_ELIDE_START */b?.showHumanError?.(e,{ctx,onRetry:cb})/* CH20_ELIDE_END */;
  const say=(m,tn)=>ctx?.toast?.(m,tn||'info'),om=(o)=>ctx?.openModal?.({cancelText:cm('cancel'),...o}),E=mkE(k,d);
  const dv=(cl,ks,at)=>E('div',at?{class:cl,...at}:cl,ks),sp=(cl,t0)=>E('span',cl,t0),mu=(t0)=>E('p','dock-muted',t0);
  const sc=(id,tit,ks,at)=>E('section',{class:'dock-card',...at,'data-dock-section':id},[tit?E('h3','dock-card-title',tit):0,...ks]);
  const rw=(l,ct,ky)=>dv('dock-row',[sp('dock-row-label',l),ct],{'data-prism-control':ky,'data-field-id':ky});
  const bt=(l,a,fn,c,at)=>E('button',{type:'button',class:'dock-btn dock-btn-sm'+(c?' '+c:''),text:l,...(a?{'data-dock-action':a}:null),...at,...(fn?{on:{click:fn}}:null)});
  const opt=(ls,cur)=>ls.map(([v,l])=>E('option',{text:l,value:v,selected:cur===v,attrs:{value:v}}));
  const fTs=(i,n)=>{try{return(typeof i==='string'&&i?i:(n?new Date(n).toISOString():'')).replace('T',' ').slice(0,19);}catch{return'';}};
  const setC=(ky,v)=>b?.setCfg?b.setCfg(ctx,ky,v):/* CH20_ELIDE_START */(()=>{const p=ctx?.patchConfig,f=ctx?.setSetting||ctx?.updateSetting||ctx?.saveSetting;try{if(p)return P.resolve(p.call(ctx,{[ky]:v})).catch(()=>({ok:false}));cfg[ky]=v;return P.resolve(f?f.call(ctx,ky,v):{ok:true}).catch(()=>({ok:false}));}catch{return P.resolve({ok:false});}})()/* CH20_ELIDE_END */;
  const onD=(n,a,p,okF,erF)=>{n.disabled=true;void dk(a,p||{}).then((r)=>{n.disabled=false;if(r?.ok||(r?.navigated===false&&r?.openedSettings===true))okF?.(r);else if(!r||(!r.ok&&!r.openedSettings))shE(erF?erF(r):r||{code:UE});},(e)=>{n.disabled=false;shE(erF?erF(e):e);});};
  const cfmDk=async(a,p,m)=>{const r=await dk(a,p);if(r?.ok){say(typeof m==='function'?m(r):m,r.rejectedKeys?.length?'warn':'ok');ctx?.refresh?.(r.config?{config:r.config}:void 0);return!0;}shE(r||{code:CWF});return!1;};
  const seg=(key,tk,val,options,def,ex)=>k?.segmentRow?.(ux,{key,fieldId:key,title:s(tk),value:val,options,defaultValue:def,skipSame:1,rowClass:'dock-row',segClass:'dock-segment',btnClass:'dock-seg-btn',role:'radiogroup',itemRole:'radio',settingAttr:key,onChange:(v)=>void setC(key,v),onReset:()=>void setC(key,def),...ex});
  const tog=(key,tk,checked,def,onChange,onReset,ex)=>k?.toggleRow?.(ux,{key,fieldId:key,title:s(tk),checked,defaultValue:def,rowClass:'dock-row',switchClass:'dock-switch',onChange,onReset:onReset||(()=>void setC(key,def)),...ex});
  const mkHb=(l,a,tid,cl)=>{const n=bt(l,a,()=>{((ctx?.win?.__agPrismDock)||G.__agPrismDock)?.close?.({restoreFocus:!1});onD(n,a,{},(r)=>{if(r?.navigated===false&&r?.openedSettings===true)say(T('dock.ai.bridgeFallbackToast'),'info');},(r)=>r||{code:'host_bridge_unavailable'});},cl,{'data-testid':tid});return n;};

  const curL=cfg.language||cfg.lang||'auto',nL=(v)=>b?.normalizeLang?.(v,d,ctx?.win)||(/* CH20_ELIDE_START */(String(v||'').toLowerCase().startsWith('tr')?'tr':String(v||'').toLowerCase().startsWith('vi')?'vi':String(v||'').toLowerCase().startsWith('pt')?'pt-BR':(/^zh-(?:tw|hk|mo|hant)(?:-|$)/i.test(String(v||'').replace(/_/g,'-'))?'zh-TW':(/^zh(?:-|$)/i.test(String(v||''))?'zh-CN':'en')))/* CH20_ELIDE_END */||'en');
  const nav=ctx?.win?.navigator,sysRaw=curL==='auto'?[st.resolvedHostLocale,nav?.languages?.[0],nav?.language].find((v)=>typeof v==='string'&&v.trim()&&!/^auto$/i.test(v.trim())):'';
  const effL=curL==='auto'?(sysRaw?nL(sysRaw):(b?.normalizeLang?.('auto',d,ctx?.win)||'en')):nL(curL),locOk=effL==='zh-CN'||effL==='zh-TW'||effL==='tr'||effL==='vi'||effL==='pt-BR';
  const lS=E('select',{class:'prism-select dock-input','data-dock-setting':'language',on:{change:()=>{void setC('language',lS.value).then((r)=>{if(!r||r.ok!==false)say(s('langUpdated'),'ok');if(!stale())renderGen(ph,d,ctx,st,stale);});}}},opt(LANGS,curL));
  lS.value=curL;

  const fl=s('proxyFollowSystem'),dl=s('proxyDirect'),pb=sp('dock-badge',fl),pM=(x)=>x==='direct'||x==='custom'?x:'auto',setPb=(m,u)=>{pb.textContent=m==='custom'&&u?u:m==='direct'?dl:fl;};
  const gc=st._sysGenCache||(st._sysGenCache={}),folds=st.sysFolds||(st.sysFolds={}),hl=String(st.highlightSection||'').trim();
  const mkFold=(fk,num,tit,rC,body,ex,hlRe)=>{
    const io=Boolean(folds[fk]||(hlRe&&hlRe.test(hl)));
    const dt=E('details',{class:'prism-fold swiss-drawer dock-sys-drawer',...ex,'data-dock-fold':'sys-'+fk,'data-testid':'prism-sys-fold-'+fk,...(io?{open:''}:null)},[
      E('summary','prism-fold-summary',[E('span','swiss-drawer-title',[E('span','swiss-idx-num',num),sp('','/ '+tit)]),E('span','swiss-drawer-right',[rC||0,E('span',{class:'prism-fold-chevron','aria-hidden':'true',text:'\u25be'})])]),
      dv('prism-fold-body',body),
    ]);
    dt.open=io;dt.addEventListener?.('toggle',()=>{folds[fk]=Boolean(dt.open);});return dt;
  };
  let pDrt=0,pSv=0,stDrawer=null;
  const pm=E('select',{class:'prism-select dock-input','data-dock-field':'proxyMode',on:{change:()=>{pDrt=1;}}},opt([['auto',fl],['direct',dl],['custom',s('proxyCustom')]]));
  const pu=E('input',{class:'dock-input',type:'text','data-dock-field':'proxyUrl',placeholder:'http://127.0.0.1:7890',on:{input:()=>{pDrt=1;},change:()=>{pDrt=1;}}});
  if(gc.proxy){pm.value=gc.proxy.m;pu.value=gc.proxy.u;setPb(gc.proxy.m,gc.proxy.u);}
  const ps=bt(cm('save'),'proxy-save',()=>{const m=pm.value||'auto',u=String(pu.value||'').trim();pDrt=1;pSv=1;ps.disabled=!0;void dk('proxy-save',{proxyMode:m,customProxyUrl:u}).then((r)=>{pSv=0;ps.disabled=!1;if(r&&r.ok!==!1){const nm=pM(r.proxyMode||m),nu=r.customProxyUrl!==void 0?String(r.customProxyUrl||'').trim():u;gc.proxy={m:nm,u:nu};pm.value=nm;pu.value=nu;setPb(nm,nu);say(s('proxySaved'),'ok');}else shE(r||{code:BO});},(e)=>{pSv=0;ps.disabled=!1;shE(e||{code:BO});});});
  const onG=()=>!stale()&&st.activeSubtab==='general';
  void dk('proxy-get',{}).then((r)=>{const ae=ctx?.shadow?.activeElement||d.activeElement;if(!onG()||pDrt||pSv||ae===pu||ae===pm||!r||r.ok===!1)return;const tc=r.config||r,m=pM(tc.proxyMode),u=String(tc.customProxyUrl||'').trim();gc.proxy={m,u};pm.value=m;pu.value=u;setPb(m,u);}).catch(()=>{});

  const rstSw=(r,on)=>{const w=r?.querySelector?.('[role="switch"]');if(w){w.setAttribute('aria-checked',on?'true':'false');w.classList?.toggle?.('is-on',!!on);}};
  const setArc=(nx)=>ctx?.patchConfig||/* CH20_ELIDE_START */ctx?.setSetting/* CH20_ELIDE_END */?void setC('autoArchiveOnExit',nx):void rp('storage-auto-exit',{autoArchiveOnExit:nx});
  const aaRow=tog('autoArchiveOnExit','autoArchive',cfg.autoArchiveOnExit===true,false,setArc,()=>{rstSw(aaRow,0);setArc(false);});
  const sgOn=cfg.storageGuard!=='off'&&cfg.storageGuard!==false;
  const sgRow=tog('storageGuard','storageGuard',sgOn,'on',(nx)=>void setC('storageGuard',nx?'on':'off'),()=>{rstSw(sgRow,1);void setC('storageGuard','on');},{desc:s('storageGuardDesc')});
  const AR='archive-and-restart',aL=s('archiveNow'),an=bt(aL,AR,()=>{
    if(!ctx?.openModal)return shE({code:UE});
    om({title:aL,body:T('sysArchiveConfirmDesc'),confirmText:T('sysArchiveConfirmBtn'),onConfirm:async(cls)=>{
      an.disabled=true;const r=await dk(AR,{confirm:true}).catch((e)=>({_e:e}));an.disabled=false;
      if(!r._e&&r?.ok&&!r.watcherRequired&&r.scheduled!==false){say(T('sysArchiveStarted'),'ok');return true;}
      let out=r._e?(r._e?.humanError||r._e?.code?r._e:{code:BO}):(r&&typeof r==='object'?r:{code:UE});
      if(!r._e&&!out.humanError?.what){const rc=(out.reason||'')+'|'+(out.code||''),isW=out.watcherRequired||/watcher_required_win32_sidecar/i.test(rc),isU=/watcher_handoff_unclaimed/i.test(rc),isB=/host_busy/i.test(rc),msg=String(out.error||out.message||'').trim();if(isW||isU||isB||(msg&&!out.offline&&out.code!==BO))out={...out,humanError:{code:isW?'watcher_required_win32_sidecar':isU?'watcher_handoff_unclaimed':isB?'host_busy':(out.code||UE),what:T('er.gen.w'),why:msg||(isW?'Watcher required':isU?'Watcher unclaimed':'Host busy'),action:T('er.gen.a')}};}
      if(/host_busy|watcher_required_win32_sidecar|watcher_handoff_unclaimed|archive_spawn_failed|spawn_failed/i.test(String(out.humanError?.code||out.code||''))){if(stDrawer&&!stDrawer.open){stDrawer.open=!0;stDrawer.setAttribute?.('open','');folds.storage=!0;}if(!stFold.open){stFold.open=!0;stFold.setAttribute?.('open','');!detLoaded&&loadDet();}}
      cls?.(true);shE(out);return true;
    }});
  },'',{'data-testid':'prism-sys-archive-now','data-field-id':AR});
  const OA='open_archive_dir_failed',od=bt(s('openDir'),'open-archive-dir',()=>onD(od,'open-archive-dir',{},(r)=>say(r.archiveDir||s('openDir'),'ok'),(r)=>r&&!(r instanceof Error)?{...r,code:r.code||OA,archiveDir:r.archiveDir||''}:{code:OA,error:String(r?.message||r||'')}),'',{'data-testid':'prism-sys-open-archive-dir','data-field-id':'open-archive-dir'});

  // Language Server & Storage Health + GOMEMLIMIT + Restore Archive + Storage Detail Workbench
  const fmtMb=(v)=>{const n=Number(v)||0;return n>=1024?`${(n/1024).toFixed(2)} GB`:`${Math.round(n)} MB`;};
  const stSum=sp('',T('sysHealthProbe'));
  const hBadge=sp('dock-badge',T('sysHealthProbe'));hBadge.setAttribute?.('data-testid','prism-sys-storage-health-badge');
  const lastArcTag=sp('micro-badge is-warn',T('sysLastArchiveFail')),lastArcTs=sp('dock-muted dock-mono',''),lastArcMsg=mu(''),lastArcBlk=E('p','dock-muted dock-mono','');
  const lastArcEl=dv('dock-notice-soft',[dv('dock-row-info',[dv('dock-row',[lastArcTag,lastArcTs]),lastArcMsg,lastArcBlk])],{'data-testid':'prism-sys-last-archive-error',role:'status',hidden:true});
  const applyHealth=(r)=>{
    if(!r||r.ok===false||r.offline)return;
    gc.health=r;
    const tot=fmtMb(r.totalMb),sum=T('sysHealthSum',{total:tot,main:r.mainCount||0,sub:r.subagentCount||0,subMb:fmtMb(r.subagentMb)});
    const mem=Number(r.lsMemoryMb)>0?` · ${T('sysLsMem',{mem:fmtMb(r.lsMemoryMb)})}`:'';
    stSum.textContent=tot;
    hBadge.textContent=sum+mem;
    hBadge.classList?.toggle?.('is-warn',Boolean(r.warn));
    const lr=r.lastArchiveResult;
    if(lr&&lr.ok===false&&(lr.error||lr.code)){
      const bk=(Array.isArray(lr.blockers)?lr.blockers:[]).map((x)=>x?.imageName?(x.pid?`${x.imageName} (${x.pid})`:x.imageName):'').filter(Boolean).slice(0,3).join(', '),ts=fTs(lr.recordedAt);
      lastArcTs.textContent=ts;lastArcTs.hidden=!ts;lastArcMsg.textContent=lr.error||lr.code;lastArcBlk.textContent=bk;lastArcBlk.hidden=!bk;lastArcEl.hidden=!1;
    }else lastArcEl.hidden=!0;
  };
  const loadHealth=(force)=>{
    if(force||!gc.health)hRef.disabled=true;
    void rp('storage-health',{lang:curL,...(force?{force:true}:null)}).then((r)=>{
      if(!onG())return;hRef.disabled=!1;applyHealth(r);
    }).catch(()=>{if(!stale())hRef.disabled=false;});
  };
  const hRef=bt(T('sysRefresh'),'storage-health-refresh',()=>loadHealth(true),'',{'data-testid':'prism-sys-storage-refresh'});
  if(gc.health)applyHealth(gc.health);
  loadHealth();

  const gmBadge=sp('dock-badge',T('sysGoMemUnset'));gmBadge.setAttribute?.('data-testid','prism-sys-gomemlimit-badge');
  const gmVals=['2GiB','2500MiB','3GiB','4GiB'];
  const gmSel=E('select',{class:'prism-select dock-input','data-dock-field':'goMemLimit','data-testid':'prism-sys-gomemlimit-select'},opt(gmVals.map((v)=>[v,v==='2GiB'?'2GiB \u2605':v]),'2GiB'));
  gmSel.value='2GiB';
  const applyGm=(r)=>{
    if(!r||r.offline)return;
    if(r.ok===false){shE(r);return;}
    gc.gm=r;
    const val=r.appliedValue||(r.configured?r.currentValue:'');
    if(val){gmBadge.textContent=T('sysGoMemApplied',{val});if(gmVals.includes(val))gmSel.value=val;}
    else gmBadge.textContent=T('sysGoMemUnset');
  };
  const runGm=(act,pay,btn)=>{btn.disabled=true;void rp(act,pay||{}).then((r)=>{if(stale())return;btn.disabled=false;applyGm(r);if(r&&r.ok!==false&&act!=='gomemlimit-status')say(T('statusSaved'),'ok');}).catch((e)=>{if(!stale()){btn.disabled=false;shE(e);}});};
  const gmAp=bt(T('sysGoMemApply'),'gomemlimit-set',()=>runGm('gomemlimit-set',{value:gmSel.value},gmAp),'dock-btn-primary',{'data-testid':'prism-sys-gomemlimit-apply'});
  const gmCl=bt(T('sysGoMemClear'),'gomemlimit-clear',()=>runGm('gomemlimit-clear',{},gmCl),'',{'data-testid':'prism-sys-gomemlimit-clear'});
  if(gc.gm)applyGm(gc.gm);
  void rp('gomemlimit-status',{}).then((r)=>{onG()&&applyGm(r);}).catch(()=>{});

  const cpOk=(r,k0)=>{const cp=r.clipPath||r[k0]||'';if(cp)try{navigator?.clipboard?.writeText?.(cp)?.catch?.(()=>{});}catch{}say(r.chipText||T('sysScriptReady'),'ok');};
  const rsArch=bt(T('sysRestoreBtn'),'restore-archive',()=>{
    if(!ctx?.openModal)return shE({code:UE});
    const bSel=E('select',{class:'prism-select dock-input','data-dock-field':'restoreBatch','data-testid':'prism-sys-restore-batch-select'});
    const bHint=mu(T('sysHealthProbe'));
    const expBtn=bt(T('sysRestoreScript'),'prepare-restore',()=>{
      const bn=bSel.value;if(!bn)return;expBtn.disabled=!0;
      void rp('prepare-restore',{batchName:bn,lang:curL}).then((r)=>{
        expBtn.disabled=!1;
        if(r&&r.ok!==false)cpOk(r,'restoreScriptPath');else shE(r||{code:UE});
      }).catch((e)=>{expBtn.disabled=!1;shE(e);});
    },'',{disabled:!0,'data-testid':'prism-sys-prepare-restore'});
    bSel.hidden=true;
    om({
      title:T('sysRestoreTitle'),
      content:dv(MD,[bHint,bSel,dv('dock-btn-row',[expBtn])]),
      confirmText:T('sysRestoreRun'),
      onConfirm:async()=>{
        const bn=bSel.value;if(!bn){say(T('sysRestoreEmpty'),'warn');return false;}
        const r=await rp('restore-archive',{confirm:true,batchName:bn}).catch((e)=>({ok:false,error:String(e?.message||e)}));
        if(r&&r.ok!==false){say(T('sysArchiveStarted'),'ok');return true;}
        shE(r||{code:UE});return false;
      },
    });
    void rp('restore-archive',{listOnly:true}).then((r)=>{
      const ls=Array.isArray(r?.batches)?r.batches:[],setB=(ok)=>{bSel.hidden=!ok;expBtn.disabled=!ok;};
      clr(bSel,ctx);
      if(!ls.length){setB(0);bHint.textContent=T('sysRestoreEmpty');return;}
      for(const b of ls){if(!b?.batchName)continue;const lb=b.movedCount!==void 0?`${b.batchName} (${b.movedCount}/${fmtMb(b.movedMb)})`:b.batchName;bSel.appendChild(E('option',{text:lb,value:b.batchName,attrs:{value:b.batchName}}));}
      bSel.value=ls[0].batchName;setB(1);bHint.textContent=`${ls.length} ${T('sysRestoreBtn')}`;
    }).catch(()=>{bHint.textContent=T('loadFailed');});
  },'',{'data-testid':'prism-sys-restore-archive','data-field-id':'restoreArchive'});

  let detLoaded=0;
  const detPre=E('pre',{class:'dock-diff-box dock-mono',text:'','data-testid':'prism-sys-storage-detail'});
  const loadDet=(force)=>{
    detRef.disabled=true;if(!detLoaded)detPre.textContent=T('sysHealthProbe');
    void rp('storage-detail',{lang:curL,...(force?{force:true}:null)}).then((r)=>{
      if(stale())return;detRef.disabled=false;
      if(r&&typeof r.detailText==='string'){detPre.textContent=r.detailText;detLoaded=1;applyHealth(r);}
      else if(r&&r.ok===false)shE(r);
    }).catch((e)=>{if(!stale()){detRef.disabled=false;shE(e);}});
  };
  const runPrep=(btn,pay)=>{
    btn.disabled=!0;
    void rp('prepare-archive',{lang:curL,...pay}).then((r)=>{
      if(stale())return;btn.disabled=!1;
      if(r&&r.ok!==false)cpOk(r,'archiveScriptPath');else shE(r||{code:UE});
    }).catch((e)=>{if(!stale()){btn.disabled=!1;shE(e);}});
  };
  const detRef=bt(T('sysRefresh'),'storage-detail-refresh',()=>loadDet(true),'',{'data-testid':'prism-sys-detail-refresh'});
  const prepSub=bt(T('sysPrepSub'),'prepare-archive',()=>runPrep(prepSub,{}),'',{'data-testid':'prism-sys-prepare-archive','data-field-id':'prepareArchive'});
  const prepOld=bt(T('sysPrepOldMain'),'prepare-archive-old-main',()=>{
    const go=()=>runPrep(prepOld,{mode:'subagents+old-main',oldMain:!0,confirm:!0});
    ctx?.openModal?om({title:T('sysPrepOldMain'),body:T('sysArchiveConfirmDesc'),confirmText:T('confirmOk'),onConfirm:async()=>(go(),!0)}):go();
  },'',{'data-testid':'prism-sys-prepare-old-main'});
  const stFold=E('details',{class:'dock-fold','data-dock-section':'storage-workbench','data-field-id':'storageWorkbench',on:{toggle:()=>{stFold.open&&!detLoaded&&loadDet();}}},[
    E('summary','dock-fold-summary',T('sysStorageTools')),
    dv('dock-fold-body',[detPre,dv('dock-btn-row',[detRef,prepSub,prepOld])]),
  ]);

  const healthRow=dv('dock-row is-stacked',[dv('dock-row',[sp('dock-row-label',T('sysHealthTitle')),hRef]),hBadge,lastArcEl],{'data-dock-section':'storage-health','data-field-id':'storageHealth'});
  const goMemRow=dv('dock-row is-stacked',[dv('dock-row-info',[sp('dock-row-label',T('sysGoMemTitle')),E('p','ctrl-desc',T('sysGoMemDesc')),gmBadge]),dv('dock-inline-group',[gmSel,gmAp,gmCl])],{'data-prism-control':'goMemLimit','data-field-id':'goMemLimit'});

  const sl=dv('dock-snapshot-list'),snC=sp('dock-badge','0/5'),SI='data-snapshot-id',snM=(sn)=>`${sn.reason||'manual'} · ${fTs(sn.createdAt,sn.timestampMs)}`,snD=T('snapDel'),snT=s('createSnapshot');
  const snRun=async(a,p,m)=>{const r=await dk(a,p);if(r?.ok){say(m,'ok');rfSnap();return!0;}shE(r||{code:CWF});return!1;};
  const openDiff=(sn)=>void dk('snapshot-diff',{id:sn.id}).then((r)=>{
    if(stale())return;if(!r?.ok||!r.diff)return shE(r||{code:UE});
    const df=r.diff,ls=[...(df.changed||[]).map((c)=>`~ ${c.key}: ${JS(c.after)} -> ${JS(c.before)}`),...[['removed','+'],['added','-']].flatMap(([k0,sg])=>(df[k0]||[]).map((i)=>`${sg} ${i.key}: ${JS(i.value)}`))];
    om({title:s('previewRestoreTitle'),content:dv(MD,[dv('dock-muted',snM(sn)),dv('dock-diff-box',ls.length?ls.map((ln)=>dv('dock-diff-line dock-mono',ln)):[mu(s('diffNoChanges'))])]),confirmText:s('restoreConfirm'),onConfirm:()=>cfmDk('snapshot-restore',{id:sn.id},s('restoredToast'))});
  });
  const openDel=(sn)=>om({title:snD,content:dv(MD,[E('p','',T('snapDelConfirm')),dv('dock-muted',snM(sn))]),confirmText:snD,danger:!0,onConfirm:()=>snRun('snapshot-delete',{id:sn.id},T('snapDeleted'))});
  const snapKey=(ls)=>ls.map((x)=>`${x?.id||''}|${x?.reason||''}|${x?.createdAt||x?.timestampMs||''}`).join('\n');
  const renderSnaps=(ls)=>{
    clr(sl,ctx);snC.textContent=`${ls.length}/5`;
    if(!ls.length)return sl.appendChild(mu(s('noSnapshots')));
    for(const sn of ls)sl.appendChild(dv('dock-row dock-snapshot-row',[dv('dock-row-info',[sp('dock-row-label',sn.reason||'manual'),sp('dock-muted',fTs(sn.createdAt,sn.timestampMs))]),dv('dock-btn-row',[bt(s('previewRestore'),'snapshot-diff',()=>openDiff(sn),'',{[SI]:sn.id}),bt(snD,'snapshot-delete',()=>openDel(sn),DG,{[SI]:sn.id})])],{[SI]:sn.id}));
  };
  let lastSnapK='';
  if(Array.isArray(gc.snaps)){renderSnaps(gc.snaps);lastSnapK=snapKey(gc.snaps);}
  else sl.appendChild(mu(s('noSnapshots')));
  const rfSnap=()=>void dk('snapshot-list',{}).then((r)=>{
    if(!onG())return;const ls=Array.isArray(r?.snapshots)?r.snapshots.slice(0,5):[],k0=snapKey(ls);
    gc.snaps=ls;
    if(k0!==lastSnapK||!sl.childNodes?.length){renderSnaps(ls);lastSnapK=k0;}
  }).catch(()=>{});
  const cs=bt(snT,'snapshot-create',()=>{
    const nm=E('input',{class:'dock-input',type:'text',maxlength:'40',placeholder:T('snapNamePh')});
    om({title:snT,content:dv(MD,[nm]),confirmText:snT,onConfirm:()=>snRun('snapshot-create',{reason:(nm.value||'').trim()||'manual'},s('snapCreated'))});
    setTimeout(()=>nm.focus?.(),40);
  },'dock-btn-primary');
  rfSnap();

  const ex=bt(s('exportCfg'),'config-export',()=>onD(ex,'config-export',{},async(r)=>{
    const body=JS({version:r.version||1,exportedAt:r.exportedAt||new Date().toISOString(),config:r.config||{}},null,2);
    let cp=0;
    try{const clp=(ctx?.win?.navigator||navigator)?.clipboard;if(clp?.writeText)cp=await clp.writeText(body).then(()=>1,()=>0);}catch{}
    if(!r.exportedPath&&r.writeFile===!1){try{const u=URL?.createObjectURL?.(new Blob([body],{type:'application/json'}));if(u){const a=E('a',{href:u,download:r.fileName||'obsidian-prism-config.json'});d.body?.appendChild?.(a);a.click?.();a.remove?.();setTimeout(()=>URL.revokeObjectURL(u),1500);}}catch{}}
    say(r.exportedPath?T(cp?'sysExportedTo':'sysExportedSaved',{path:r.exportedPath,file:r.fileName||''}):s('exportedToast'),'ok');
  },(r)=>r instanceof Error?r:{...(r&&typeof r==='object'?r:null),code:r?.code||CWF}));
  const im=bt(s('importCfg'),'config-import',()=>{
    let mh=0,ok0=0;
    const ta=E('textarea',{class:'dock-textarea dock-mono',rows:'8','data-dock-field':'importJson',placeholder:'{"config":{...}}'});
    const setH=(v)=>{db.hidden=v;v?db.setAttribute('hidden',''):db.removeAttribute('hidden');};
    const db=dv('dock-dirty-confirm-bar',[sp('dock-dirty-confirm-text',T('dirtyLeaveDesc')),dv('dock-btn-row',[bt(T('dirtyLeaveDiscard'),0,()=>{ok0=1;mh?.close?.();},DG),bt(T('dirtyLeaveStay'),0,()=>setH(true))])],{role:'alert',hidden:true});
    mh=om({title:s('importCfg'),content:dv(MD,[db,mu(s('importHint')),ta]),confirmText:s('importApply'),onBeforeClose:()=>{if(!ok0&&String(ta.value||'').trim()){setH(false);return false;}return true;},onConfirm:async()=>{const raw=String(ta.value||'').trim();if(!raw){say(s('importEmpty'),'warn');return false;}if(await cfmDk('config-import',{json:raw},(r)=>r.rejectedKeys?.length?T('sysImportPartial',{count:r.rejectedKeys.length}):s('importedToast'))){ok0=1;return true;}return false;}});
  });
  const rs=bt(s('resetDefaults'),'config-reset',()=>om({title:T('sysResetTitle'),content:dv(MD,[E('p','',T('sysResetProtectLead')),E('ul','dock-reset-keep-list','Ai Wp Dlc Mascot'.split(' ').map((x)=>E('li','',T('sysResetKeep'+x))))]),confirmText:s('resetConfirm'),danger:true,onConfirm:()=>cfmDk('config-reset',{},s('resetDone'))}),DG);

  const piV=Number(cfg.pollIntervalMs)||2500,piLb=sp('',`${piV}ms`),pR=k?.resetButton?.(ux,{key:'pollIntervalMs',value:piV,defaultValue:2500,onReset:()=>{pi.value='2500';piLb.textContent='2500ms';void setC('pollIntervalMs',2500);}});
  const pi=E('input',{class:'dock-input dock-input-sm',type:'number',min:'500',max:'60000',step:'100',value:String(piV),'data-dock-setting':'pollIntervalMs',on:{change:()=>{const n=Math.round(+pi.value),cl=Number.isFinite(n)?Math.max(500,Math.min(60000,n)):2500;pi.value=String(cl);piLb.textContent=`${cl}ms`;if(pR){const m=cl!==2500;pR.hidden=!m;pR.classList?.toggle?.('is-modified',m);}void setC('pollIntervalMs',cl);}}});
  const langLb=String((LANGS.find(([v])=>v===curL)||LANGS[0])[1]).replace(/\s*\([^)]+\)\s*$/,'');
  stDrawer=mkFold('storage','03',s('storageTitle'),stSum,[healthRow,aaRow,sgRow,dv('dock-btn-row',[an,rsArch,od]),goMemRow,stFold,dv('dock-row dock-snap-head',[dv('dock-inline-group',[sp('dock-row-title',s('snapshotsTitle')),snC]),cs]),sl,dv('dock-btn-row dock-cfg-ops',[ex,im,rs])],{'data-dock-section':'storage-snapshots'},/^(?:storage-snapshots|storageHealth|goMemLimit|restoreArchive|storageWorkbench|autoArchiveOnExit|storageGuard|archive-and-restart|open-archive-dir)$/);
  const ah=dv('dock-slot');sm('About','about')?.renderAbout?.(ah,ctx);

  for(const n of[
    sc('host-appearance-shortcut',0,[dv('dock-row is-stacked',[dv('dock-row-info',[sp('dock-card-title',T('appNativeAppearBtn')),E('p','ctrl-desc',T('appNativeAppearDesc'))]),dv('dock-btn-row',[mkHb(T('appNativeAppearBtn'),'host-bridge-open-appearance','prism-sys-open-native-appearance','dock-btn-primary'),mkHb(T('dock.ai.openNativeSettings'),'host-bridge-open-settings','prism-sys-open-native-settings')])])],{id:'host-appearance-shortcut','data-field-id':'host-appearance-shortcut'}),
    mkFold('language','01',s('langTitle'),sp('',langLb),[rw(s('language'),lS,'language'),seg('hostLocalization','hostLoc',cfg.hostLocalization||'auto',[['auto',cm('auto')],['on',cm('on')],['off',cm('off')]],'auto',{disabled:!locOk,desc:(()=>{const tpH=T('tpSwitchHint'),x=tpH&&tpH!=='tpSwitchHint'?tpH:'';return!locOk?[T('sysHostLocHint'),x].filter(Boolean).join(' · '):x;})()})],{'data-dock-section':'language'},/^(?:language|hostLocalization)$/),
    mkFold('proxy','02',s('proxyTitle'),pb,[dv('dock-inline-group',[pm,pu,ps])],{id:'sys-proxy-section','data-dock-section':'network-proxy','data-field-id':'sys-proxy-section'},/^(?:network-proxy|sys-proxy-section|proxy)$/),
    stDrawer,
    mkFold('advanced','04',s('advTitle'),piLb,[tog('hostPerf','hostPerf',cfg.hostPerf!=='off'&&cfg.hostPerf!==false,'on',(nx)=>void setC('hostPerf',nx?'on':'off'),0,{desc:s('hostPerfDesc')}),tog('autoPromptCdpRelaunch','autoPromptRelaunch',cfg.autoPromptCdpRelaunch!==false&&cfg.autoPromptCdpRelaunch!=='off',true,(nx)=>void setC('autoPromptCdpRelaunch',Boolean(nx)),0,{desc:s('autoPromptRelaunchDesc')}),rw(s('pollInterval'),pR?dv('dock-inline-group',[pi,pR]):pi,'pollIntervalMs'),dv('dock-managed-update',[tog('autoUpdate','autoUpdate',cfg.autoUpdate==='on'||cfg.autoUpdate===true,'off',(nx)=>void setC('autoUpdate',nx?'on':'off')),seg('updateChannel','updateChannel',cfg.updateChannel==='beta'?'beta':'stable',[['stable',s('channelStable')],['beta',s('channelBeta')]],'stable')],{'data-ag-prism-managed-hide':'update'})],{'data-dock-section':'engine-advanced'},/^(?:engine-advanced|hostPerf|autoPromptCdpRelaunch|pollIntervalMs|autoUpdate|updateChannel)$/),
    ah,
  ])ph.appendChild(n);
}

const GSRCH='native-appearance|host-appearance-shortcut|!appNativeAppearBtn|native theme||;language|language|language|locale zh en||=;host-loc|language|hostLoc|sync localization||hostLocalization;proxy|sys-proxy-section|proxyTitle|proxy http||;storage-health|storageHealth|!sysHealthTitle|health db memory ram||;gomemlimit|goMemLimit|!sysGoMemTitle|gomemlimit go memory cap||;restore-archive|restoreArchive|!sysRestoreBtn|restore batch rollback||;storage-workbench|storageWorkbench|!sysStorageTools|detail offline script old||;storage|storage-snapshots|autoArchive|archive snapshot export import reset||autoArchiveOnExit;storage-guard|storage-snapshots|storageGuard|guard reminder notify||storageGuard;archive-now|archive-and-restart|archiveNow|archive restart||;open-archive|open-archive-dir|openDir|archive folder||;advanced|engine-advanced|pollInterval|interval poll||pollIntervalMs;host-perf|engine-advanced|hostPerf|perf accelerator animation||hostPerf;relaunch-prompt|engine-advanced|autoPromptRelaunch|relaunch reconnect bare||autoPromptCdpRelaunch;update-channel|engine-advanced|autoUpdate|update|1|=;channel|engine-advanced|updateChannel|stable beta|1|='.split(';');
const MS='modules dlc showDownloadableContent hiddenDockTabs dlc-offline-import periodic-keyboard-3d wallpaper-scene-engine'.split(' ');
const GS=['host-bridge-open-settings','network-proxy','about-version','acknowledgements',...GSRCH.flatMap((r)=>{const a=r.split('|');return[a[1],a[5]==='='?a[2]:a[5]];}).filter(Boolean)];

function render(ct,ctx){
  const d=ctx?.doc||ct?.ownerDocument||(typeof document!=='undefined'?document:null);if(!ct||!d)return;
  const seq=(Number(ct.__agDockSysSeq)||0)+1;ct.__agDockSysSeq=seq;const stale=()=>ct.__agDockSysSeq!==seq;
  if(ctx&&!ctx.state)ctx.state={};const st=(ctx&&ctx.state)||{},rs=String(st.activeSubtab||'').trim(),hl=String(st.highlightSection||'').trim();
  let sub=MS.includes(hl)?'modules':(/^(?:general|manage|about)$/.test(rs)||GS.includes(hl)?'general':'modules');
  st.activeSubtab=sub;clr(ct,ctx);
  const k=gK(ctx),E=mkE(k,d),ph=E('div','dock-subtab-pane'),its=[{id:'modules',label:tx(ctx,'sysSubModules')},{id:'general',label:tx(ctx,'sysSubGeneral')}];
  const draw=()=>{if(sub==='modules'){const m=sm('Modules','modules');if(m?.renderModules)m.renderModules(ph,ctx);else{clr(ph,ctx);ph.appendChild(E('p','dock-muted',tx(ctx,'dock.sys.noModules')));}}else renderGen(ph,d,ctx,st,stale);};
  const onC=(id)=>{sub=id==='general'?'general':'modules';st.activeSubtab=sub;ctx?.onSubtabChange?.(sub);draw();};
  const bar=k?.createSubTabs?k.createSubTabs(its,sub,onC,ctx):/* CH20_ELIDE_START */E('div',{class:'dock-subtabs',role:'tablist'},its.map((x)=>E('button',{type:'button',class:'dock-subtab-btn'+(sub===x.id?' is-active':''),text:x.label,role:'tab','data-subtab':x.id,'aria-selected':sub===x.id?'true':'false',on:{click:()=>onC(x.id)}})))/* CH20_ELIDE_END */;
  const tpD=(()=>{try{return(ctx?.win?.__agPrism||G?.__agPrism||ctx?.io)?.getState?.()?.thirdPartyDiagnostics||st?.thirdPartyDiagnostics;}catch{return st?.thirdPartyDiagnostics;}})();
  const tpIds=[...new Set([...(Array.isArray(tpD?.mutex)?tpD.mutex:[]),...(Array.isArray(tpD?.heavyThemes)?tpD.heavyThemes:[])].map((x)=>typeof x==='string'?x:x?.id).filter(Boolean))];
  const tpBanner=tpIds.length?E('div',{class:'dock-dirty-confirm-bar dock-tp-mutex-banner',role:'status','data-dock-note':'1','data-testid':'prism-tp-mutex-banner','data-tp-ids':tpIds.join(',')},[E('span',{class:'dock-dirty-confirm-text',text:(()=>{const ids=tpIds.join(', '),m=tx(ctx,'tpMutexWarn',{list:ids}),r=m&&m!=='tpMutexWarn'?m.replaceAll('{list}',ids):'';return r?(r.includes(ids)?r:`${r} (${ids})`):ids;})()})]):null;
  ct.appendChild(E('div',{class:'dock-tab-panel dock-tab-system','data-dock-tab':'system'},[bar,tpBanner,ph].filter(Boolean)));draw();
}

function getSearchItems(ctx){
  const mc=sm('Modules','modules'),am=sm('About','about'),gL=tx(ctx,'sysSubGeneral');
  return[...(mc?.getModulesSearchItems?mc.getModulesSearchItems(ctx):[]),...GSRCH.map((r)=>{const[id,sec,k,kw,mh,rk]=r.split('|'),key=rk==='='?k:rk,lbl=k[0]==='!'?tx(ctx,k.slice(1)):tx(ctx,'dock.sys.'+k),o={id:'sys-'+id,tab:'system',subtab:'general',subTab:'general',section:sec,sectionId:sec,sectionLabel:gL,fieldId:key||sec,label:lbl,keywords:kw};if(mh)o.managedHide='update';if(key)o.key=key;return o;}),...(am?.getAboutSearchItems?am.getAboutSearchItems(ctx):[])];
}
const api=Object.freeze({id:'system',render,getSearchItems});
(G.__agPrismDockModules=G.__agPrismDockModules||{}).system=api;
if(typeof window!=='undefined'&&window!==G)window.__agPrismDockModules=G.__agPrismDockModules;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
