// Upstream: ATtacK030130/antigrative-dashboard v0.9.1 (MIT License — Copyright (c) 2026 AG Pulse contributors)
// Integrated & adapted for Obsidian Prism under GPL-3.0-only compatibility terms.
// Background task accounting. Every source remains an independent conversation;
// only numeric request projections are combined, never timing or context windows.
import {setImmediate as yieldLoop} from 'node:timers/promises';
import {delegatedIds,normalizeConversationId} from './delegation.mjs';
import {taskRecords,mergeTaskRecords,aggregateTaskUsage,safeTaskUsage} from './task-usage.mjs';
import {trajectoryMetrics} from './metrics.mjs';

const SETTLED_STATUS_RE = /IDLE|DONE|COMPLETED|CANCELLED|CANCELED|STOPPED|FAILED|ERROR/i;
function isSettledDelegatedStatus(status) {
  if (status === 1 || status === 'CASCADE_RUN_STATUS_1') return true;
  return SETTLED_STATUS_RE.test(String(status || ''));
}
function delegatedSummaryStamp(summary) {
  if (!summary || typeof summary !== 'object') return '';
  const lm = summary.lastModifiedTime;
  const lmStr = typeof lm === 'string' || typeof lm === 'number' || typeof lm === 'bigint'
    ? String(lm)
    : lm && typeof lm === 'object' ? `${lm.seconds ?? ''}:${lm.nanos ?? 0}` : '';
  const sc = summary.stepCount ?? summary.numTotalSteps ?? '';
  return lmStr || sc !== '' ? `${lmStr}|${sc}` : '';
}

export class DelegatedUsage {
  constructor(client,{onSource=async()=>{},onUpdate=async()=>{},owns=()=>true,now=Date.now,
    budgetBytes=2*1024*1024,maxAgents=32,maxEntries=2,refreshMs=15000,maxPerPass=null}={}) {
    Object.assign(this,{client,onSource,onUpdate,owns,now,budgetBytes,maxAgents,maxEntries,refreshMs,maxPerPass});
    // A Promise is truthy but is never proof of ownership. Callers must supply
    // the synchronous cached predicate, not the asynchronous marker verifier.
    this.owns=()=>owns()===true;
  }
  tasks=new Map();epoch=0;scope=null;running=null;bytes=0;disposed=false;
  reset(){this.epoch++;this.tasks.clear();this.bytes=0;this.scope=null;}
  dispose(){this.disposed=true;this.reset();}
  links(id,raw){return delegatedIds(id,raw,this.client.reader?.summaries||{});}
  request(scope,id,raw,{saved=null,knownIds=[],force=false,isCurrent=()=>true}={}) {
    if(this.disposed||!scope||!this.owns())return safeTaskUsage(saved);
    id=normalizeConversationId(id);if(!id)return null;
    if(scope!==this.scope){this.reset();this.scope=scope;}
    const ids=[...new Set([...this.links(id,raw),...knownIds.map(normalizeConversationId).filter(Boolean)])].filter(child=>child!==id);
    let task=this.tasks.get(id);
    if(!ids.length&&!task)return safeTaskUsage(saved);
    if(!task){
      while(this.tasks.size>=this.maxEntries){const oldest=this.tasks.keys().next().value;this.bytes-=this.tasks.get(oldest).bytes;this.tasks.delete(oldest);}
      task={id,scope,children:new Set(),labels:new Map(),sources:new Map(),meta:new Map(),settledChildren:new Set(),childStamps:new Map(),failures:new Map(),staleSources:new Set(),attempted:new Map(),order:0,bytes:0,lastAt:-Infinity,requested:false,force:false,result:safeTaskUsage(saved),truncated:false};
      this.tasks.set(id,task);
    }
    this.tasks.delete(id);this.tasks.set(id,task);
    task.isCurrent=isCurrent;
    const oldSize=task.children.size;
    this.addChildren(task,ids);
    if(task.raw?.deref()!==raw){
      task.raw=new WeakRef(raw);
      this.recordLabels(task,raw);
      const rows=taskRecords(raw,id);
      if(!this.put(task,id,rows))task.truncated=true;
      task.result=this.result(task,task.lastAt===-Infinity?'loading':task.result?.state||'loading');
    }
    if(force||!task.collecting&&(oldSize!==task.children.size||this.now()-task.lastAt>=this.refreshMs)){task.requested=true;task.force||=force;this.schedule();}
    return task.result||this.result(task,'loading');
  }
  recordLabels(task,raw){
    const steps=raw?.trajectory?.steps??raw?.steps;
    if(!Array.isArray(steps)||!task?.labels)return;
    const putLb=(cid,lb)=>{
      const k=normalizeConversationId(cid),t=typeof lb==='string'?lb.trim().slice(0,64):'';
      if(k&&t&&!task.labels.has(k))task.labels.set(k,t);
    };
    for(const st of steps){
      const inv=st?.invokeSubagent;
      if(!inv||typeof inv!=='object')continue;
      const base=inv.role||inv.typeName;
      if(inv.conversationId&&base)putLb(inv.conversationId,base);
      if(Array.isArray(inv.results))for(const r of inv.results)if(r?.conversationId)putLb(r.conversationId,r.role||r.typeName||base);
    }
  }
  addChildren(task,ids){
    for(const id of ids){
      if(id===task.id||task.children.has(id))continue;
      if(task.children.size>=this.maxAgents){task.truncated=true;break;}
      task.children.add(id);
    }
  }
  resolveTitle(task,id,summary,raw=null){
    const clean=(v)=>{const s=typeof v==='string'?v.trim():'';return s&&!/^untitled\s+conversation$/i.test(s)?s:'';};
    const rSpec=raw?.trajectory?.metadata?.subagentSpec,sSpec=summary?.trajectoryMetadata?.subagentSpec;
    const t=clean(rSpec?.role)||clean(sSpec?.role)||clean(task?.labels?.get(id))||clean(raw?.trajectory?.metadata?.subagentName)||clean(summary?.subagentName)||clean(summary?.trajectoryMetadata?.subagentName)||clean(summary?.summary)||clean(rSpec?.typeName)||clean(sSpec?.typeName)||clean(summary?.title)||clean(summary?.name);
    return t?t.slice(0,64):'';
  }
  getSubagentItems(id){return [...(this.tasks.get(normalizeConversationId(id))?.meta?.values()||[])].slice(0,24);}
  put(task,id,rows){
    const merged=mergeTaskRecords(task.sources.get(id)?.rows||[],rows);rows=merged.rows;
    if(merged.restored)task.staleSources.add(id);else task.staleSources.delete(id);
    const size=Buffer.byteLength(JSON.stringify(rows)),old=task.sources.get(id)?.bytes||0;
    if(this.bytes-old+size>this.budgetBytes){
      for(const [key,other] of this.tasks){if(other===task)continue;this.bytes-=other.bytes;this.tasks.delete(key);if(this.bytes-old+size<=this.budgetBytes)break;}
    }
    if(this.bytes-old+size>this.budgetBytes)return false;
    this.bytes+=size-old;task.bytes+=size-old;task.sources.set(id,{rows,bytes:size});return true;
  }
  result(task,state){
    const childRows=[...task.children].filter(id=>task.sources.has(id)).map(id=>task.sources.get(id).rows);
    const result=aggregateTaskUsage(task.sources.get(task.id)?.rows||[],childRows,{
      subagents:task.children.size,loadedSubagents:childRows.length,state:task.truncated||task.staleSources.size?'partial':state,
    });
    // On restart, numeric saved task totals remain visible until the first pass
    // can account for every known child. They are never treated as fresh/complete.
    const savedTotal=task.result?.tokens?.totalTokens;
    if(Number.isSafeInteger(savedTotal)&&(result.tokens?.totalTokens===null||savedTotal>result.tokens?.totalTokens))
      return {...task.result,tokens:{...task.result.tokens,complete:false},cache:{...task.result.cache,complete:false},subagents:Math.max(task.children.size,task.result.subagents),state:state==='loading'?'loading':'partial',complete:false};
    return result;
  }
  schedule(){
    if(this.running||this.disposed)return;
    this.running=Promise.resolve().then(async()=>{
      for(;;){
        const task=[...this.tasks.values()].find(t=>t.requested);if(!task||this.disposed||!this.owns())break;
        task.requested=false;const force=task.force;task.force=false;
        const epoch=this.epoch,current=()=>!this.disposed&&this.owns()&&epoch===this.epoch&&task.scope===this.scope&&this.tasks.get(task.id)===task&&task.isCurrent();
        task.collecting=true;try{await this.collect(task,force,current);}finally{task.collecting=false;}
      }
    }).finally(()=>{this.running=null;});
  }
  async collect(task,force,current){
    const isProxy=this.client?.server?.mode==='renderer-proxy';
    const perPassLimit=Number.isInteger(this.maxPerPass)&&this.maxPerPass>0?this.maxPerPass:(isProxy?6:12);
    const deadline=this.now()+12000;let failed=false,fetchedThisPass=0,resolvedSinceFlush=0,halted=false;
    const CONCURRENCY=4;
    const findSum=(id)=>{
      const summaries=this.client.reader?.summaries||{};
      return summaries[id]||Object.entries(summaries).find(([key])=>key.toLowerCase()===id)?.[1]||{};
    };
    const isActiveSum=(sm)=>Boolean(sm?.status&&!isSettledDelegatedStatus(sm.status));
    try{
      // Prioritize actively running and least-recently-attempted subagents so visible rows appear fast without starving older ones.
      const queue=[...task.children].sort((a,b)=>{
        const ra=isActiveSum(findSum(a))?1:0,rb=isActiveSum(findSum(b))?1:0;
        if(ra!==rb)return rb-ra;
        return (task.attempted.get(a)||0)-(task.attempted.get(b)||0);
      }),queued=new Set(queue);
      let cursor=0;
      const runOne=async(id)=>{
        if(!current()||halted)return;
        const summary=findSum(id);
        const curStamp=delegatedSummaryStamp(summary);
        if(!force&&task.sources.has(id)&&task.settledChildren.has(id)){
          const summaryReopened=summary.status!==undefined&&summary.status!==''&&!isSettledDelegatedStatus(summary.status);
          const prevStamp=task.childStamps.get(id)||'';
          const stampUnchanged=(!curStamp&&!prevStamp)||(Boolean(curStamp)&&curStamp===prevStamp);
          if(!summaryReopened&&stampUnchanged){
            const prevMeta=task.meta.get(id);
            if(prevMeta&&(!prevMeta.title||prevMeta.title==='Subagent'||prevMeta.title.toLowerCase()===id.slice(0,8))){
              const healed=this.resolveTitle(task,id,summary,null);
              if(healed)task.meta.set(id,{...prevMeta,title:healed});
            }
            return;
          }
          task.settledChildren.delete(id);
        }
        const failure=task.failures.get(id);
        if(!force&&failure?.retryAt>this.now()){failed=true;return;}
        if(this.now()>deadline||fetchedThisPass>=perPassLimit){failed=true;halted=true;return;}
        task.attempted.set(id,++task.order);
        fetchedThisPass+=1;
        try{
          const raw=await this.client.trajectory(id,{summary,force,isCurrent:current});
          if(!current())return;
          if(!raw?.trajectory||!Array.isArray(raw.trajectory.generatorMetadata)||
            !raw.trajectory.generatorMetadata.length&&!raw.trajectory.steps?.length&&!Object.keys(summary).length)throw Error('Delegated statistics unavailable');
          const hasAuthStatus=raw.status!==undefined&&raw.status!==null&&raw.status!=='';
          const settledNow=hasAuthStatus?isSettledDelegatedStatus(raw.status):isSettledDelegatedStatus(summary.status);
          if(settledNow){
            task.settledChildren.add(id);
            if(curStamp)task.childStamps.set(id,curStamp);
          }else{
            task.settledChildren.delete(id);
            task.childStamps.delete(id);
          }
          this.recordLabels(task,raw);
          this.addChildren(task,this.links(id,raw));
          for(const child of task.children)if(!queued.has(child)){queued.add(child);queue.push(child);}
          if(!this.put(task,id,taskRecords(raw,id))){task.truncated=true;failed=true;halted=true;return;}
          try{
            const m=trajectoryMetrics(raw);
            const routed=String(m.routedModel||m.model||'');
            const title=this.resolveTitle(task,id,summary,raw)||'Subagent';
            task.meta.set(id,{id,title,status:settledNow?'done':'running',model:routed,usedTokens:m.context?.usedTokens??null,maxTokens:m.context?.maxTokens??null,usedPct:m.context?.usedFraction!=null?Math.round(m.context.usedFraction*1000)/10:null,totalTokens:m.tokens?.totalTokens??null,cacheRate:m.avgCacheRate!=null?Math.round(m.avgCacheRate*1000)/10:null,tps:m.tps!=null?Math.round(m.tps*10)/10:null,requests:m.requests||0,toolCalls:m.counts?.toolCalls||0,costUsd:m.costUsd??null,compactions:m.context?.compactedCount||0,routingBadge:/tiered/i.test(routed)?'tiered':''});
          }catch{}
          await this.onSource(task.scope,id,raw,{isCurrent:current,guardKey:task});
          if(!current())return;
          task.failures.delete(id);
          resolvedSinceFlush+=1;
          if(resolvedSinceFlush>=3&&current()){
            resolvedSinceFlush=0;
            task.result=this.result(task,'loading');
            await this.onUpdate(task.scope,task.id,task.result,[...task.children],this.getSubagentItems(task.id));
          }
        }catch{
          if(!current())return;failed=true;
          const failures=(failure?.failures||0)+1;
          task.failures.set(id,{failures,retryAt:this.now()+Math.min(300000,5000*2**Math.min(failures-1,6))});
        }
        await yieldLoop();
      };
      const worker=async()=>{
        while(!halted&&current()&&cursor<queue.length){
          const id=queue[cursor++];
          await runOne(id);
        }
      };
      const workerCount=Math.min(CONCURRENCY,queue.length||1);
      await Promise.all(Array.from({length:workerCount},()=>worker()));
      if(!current())return;
      task.lastAt=this.now();task.result=this.result(task,failed?'partial':'ready');
      await this.onUpdate(task.scope,task.id,task.result,[...task.children],this.getSubagentItems(task.id));
    }catch{if(current()){task.lastAt=this.now();task.result=this.result(task,'partial');}}
  }
  async idle(){while(this.running)await this.running;}
}
