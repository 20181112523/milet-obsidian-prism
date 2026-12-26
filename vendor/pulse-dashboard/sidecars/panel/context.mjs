// Antigravity host metadata & provider context capacity definitions.
// The current request's host-reported capacity is the occupancy denominator;
// when host metadata omits maxContextTokens, fall back cleanly to verified model reference capacity.
const count=value=>(typeof value==='number'||typeof value==='string'&&/^\d+$/.test(value))&&Number.isSafeInteger(Number(value))&&Number(value)>=0?Number(value):null;
const aliases=new Map([
 ['model_placeholder_m318','Gemini 3.8 Flash (High)'],
 ['model_placeholder_m319','Gemini 3.8 Flash (Medium)'],
 ['model_placeholder_m320','Gemini 3.8 Flash (Low)'],
 ['model_placeholder_m381','Gemini Flash Next'],
 ['model_placeholder_m400','Claude Opus 5.5 (Low)'],
 ['model_placeholder_m401','Claude Opus 5.5 (Medium)'],
 ['model_placeholder_m402','Claude Opus 5.5 (High)'],
 ['model_placeholder_m403','Claude Sonnet 5.5 (Low)'],
 ['model_placeholder_m404','Claude Sonnet 5.5 (Medium)'],
 ['model_placeholder_m405','Claude Sonnet 5.5 (High)'],
 ['model_placeholder_m427','Gemini Carbon (High)'],
 ['model_placeholder_m437','Gemini Carbon (Medium)'],
 ['model_placeholder_m438','Gemini Carbon (Low)'],
 ['model_placeholder_m525','Gemini Hydrogen (High)'],
 ['model_placeholder_m526','Gemini Hydrogen (Medium)'],
 ['model_placeholder_m527','Gemini Hydrogen (Low)'],
 ['model_placeholder_m528','Gemini Hydrogen (XHigh)'],
 ['model_placeholder_m532','Gemini Neon (High)'],
 ['model_placeholder_m533','Gemini Neon (Medium)'],
 ['model_placeholder_m534','Gemini Neon (Low)'],
 ['model_placeholder_m535','Gemini Neon (XHigh)'],
 ['model_placeholder_m537','Orchestrator (Neon)'],
 ['model_placeholder_m556','Gemini Helium (High)'],
 ['model_placeholder_m557','Gemini Helium (Medium)'],
 ['model_placeholder_m558','Gemini Helium (Low)'],
 ['model_placeholder_m559','Gemini Helium (XHigh)'],
 ['model_placeholder_m667','Orchestrator (Carbon)'],
 ['model_placeholder_m35','Claude Sonnet 4.6 (Thinking)'],
 ['model_placeholder_m26','Claude Opus 4.6 (Thinking)'],
 ['model_openai_gpt_oss_120b_medium','GPT-OSS 120B (Medium)'],
]);
function fmtEffort(raw){
 if(!raw||raw==='n'||raw==='default')return '';
 const clean=raw.toLowerCase();
 if(clean==='xhigh')return 'XHigh';
 if(clean==='extra-high')return 'Extra High';
 return clean[0].toUpperCase()+clean.slice(1);
}
function parseExplicitCapacity(raw){
 const bracketRe=/\[\s*(\d+(?:\.\d+)?)\s*([km])(?:-context)?\s*\]/i;
 const ctxSuffixRe=/(?:^|[\s_-])(\d+(?:\.\d+)?)\s*([km])-context(?=$|[\s_(-])/i;
 const bareCapRe=/(?:^|[\s_-])(?:(100|128|200|256|400|512|1000|1024)(k)|(1|2)(m))(?=$|[\s_(-])/i;
 const m=bracketRe.exec(raw)||ctxSuffixRe.exec(raw)||bareCapRe.exec(raw);
 if(!m)return null;
 const num=Number(m[1]||m[3]);
 const unit=(m[2]||m[4]||'').toLowerCase();
 if(!Number.isFinite(num)||num<=0)return null;
 const tokens=Math.round(num*(unit==='m'?1000000:1000));
 if(!Number.isSafeInteger(tokens)||tokens<=0)return null;
 return {tokens,label:tokens.toLocaleString('en-US')};
}
function identify(model){
 if(typeof model!=='string')return null;
 let name=model.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,256);
 if(!name)return null;name=aliases.get(name.toLowerCase())||name;
 const explicit=parseExplicitCapacity(name);
 const cleaned=name
  .replace(/\s*\[\s*\d+(?:\.\d+)?\s*[km](?:-context)?\s*\]/ig,'')
  .replace(/(?:^|[\s_-])\d+(?:\.\d+)?\s*[km]-context(?=$|[\s_(-])/ig,' ')
  .replace(/(?:^|[\s_-])(?:(?:100|128|200|256|400|512|1000|1024)k|[12]m)(?=$|[\s_(-])/ig,' ')
  .replace(/\s+/g,' ').trim();
 const normalized=cleaned.toLowerCase().replace(/(\d)[._-](\d)/g,'$1.$2').replace(/[\s()_]+/g,'-').replace(/(?:^|-)tiered(?=-|$)/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'');
 let match=normalized.match(/^gemini-(3(?:\.\d+)?)-(flash-lite|flash|pro|ultra|lite)(?:-(n|xhigh|extra-high|extra|high|medium|low|thinking|default))?(?:-([a-z]))?$/);
 if(match){const fam=match[2].split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');const eff=fmtEffort(match[3]);return {key:`gemini-${match[1]}-${match[2]}`,explicit,display:`Gemini ${match[1]} ${fam}`+(eff?` (${eff})`:'')};}
 match=normalized.match(/^gemini-(2\.5)-(flash-lite|flash|pro)(?:-(n|xhigh|extra-high|extra|high|medium|low|thinking|default))?(?:-([a-z]))?$/);
 if(match){const fam=match[2].split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');const eff=fmtEffort(match[3]);return {key:`gemini-2.5-${match[2]}`,explicit,display:`Gemini 2.5 ${fam}`+(eff?` (${eff})`:'')};}
 match=normalized.match(/^gemini-(?:4-)?(neon|carbon|argon|hydrogen|helium|pro|flash|ultra|lite)(?:-(?:[a-z]-)?(xhigh|extra-high|extra|high|medium|low|thinking|default|n)(?:-[a-z])?|-[a-z])?$/);
 if(match){const fam=match[1][0].toUpperCase()+match[1].slice(1);const eff=fmtEffort(match[2]);return {key:`gemini-${match[1]}`,explicit,display:`Gemini ${fam}`+(eff?` (${eff})`:'')};}
 match=normalized.match(/^gemini-4(?:\.\d+)?(?:-(n|xhigh|extra-high|extra|high|medium|low|thinking|default))?$/);
 if(match){const eff=fmtEffort(match[1]);return {key:'gemini-4',explicit,display:'Gemini 4'+(eff?` (${eff})`:'')};}
 match=normalized.match(/^(?:gemini-pro-)?orchestrator(?:-(neon|carbon|argon|hydrogen|helium))?$/);
 if(match)return {key:'orchestrator',explicit,display:'Orchestrator'+(match[1]?` (${match[1][0].toUpperCase()+match[1].slice(1)})`:'')};
 match=normalized.match(/^claude-(sonnet|opus|haiku)-(\d+(?:\.\d+)?)(?:-(thinking|extra-high|xhigh|high|medium|low|max))?(?:-\d{8})?$/);
 if(match){const tier=match[1][0].toUpperCase()+match[1].slice(1);const eff=fmtEffort(match[3]);return {key:`claude-${match[1]}-${match[2]}`,explicit,display:`Claude ${tier} ${match[2]}`+(eff?` (${eff})`:'')};}
 match=normalized.match(/^gpt-oss-120b(?:-(high|medium|low))?$/);
 if(match)return {key:'gpt-oss-120b',explicit,display:'GPT-OSS 120B'+(match[1]?` (${match[1][0].toUpperCase()+match[1].slice(1)})`:'')};
 match=normalized.match(/^(gpt-(?:4o|4\.1|5(?:\.\d+)?|6(?:\.\d+)?)(?:-(?:codex(?:-mini)?|mini|nano|pro|sol|astra))?|codex-mini|codex|o(?:1|3|4)(?:-mini|-pro)?)(?:-(xhigh|extra-high|high|medium|low))?$/);
 if(match)return {key:match[1],explicit,display:name};
 match=normalized.match(/^(minimax-m\d+|deepseek-[a-z0-9.]+)$/);
 if(match)return {key:match[1],explicit,display:name};
 return {key:null,explicit,display:name};
}
export function formatModelName(model){return identify(model)?.display||null;}
const PH_RE=/^model_placeholder_/i;
export function resolveDisplayModel(value,fallback=''){
 const n=v=>String(v||'').replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,120);
 const s=n(value),f=s?(formatModelName(s)||s):'';if(f&&!PH_RE.test(f))return f.slice(0,120);
 const b=n(fallback),bf=b?(formatModelName(b)||b):'';return bf&&!PH_RE.test(bf)?bf.slice(0,120):'Unknown';
}
function familyReference(key){
 if(key==='gemini-3.8-flash')return {tokens:1048576,label:'1,048,576',kind:'provider-input-limit',source:'https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash',checkedAt:'2026-10-14'};
 if(/^gemini-(?:helium|neon|carbon|argon|hydrogen|pro|flash|ultra|lite|4|3(?:\.\d+)?|2\.5)(?:-|$)/.test(key)||key==='orchestrator'){
  return {tokens:1048576,label:'1,048,576',kind:'provider-input-limit',source:'https://ai.google.dev/gemini-api/docs/long-context',checkedAt:'2026-12-01'};
 }
 if(key==='gpt-oss-120b')return {tokens:131072,label:'131,072',kind:'provider-context-window',source:'https://developers.openai.com/api/docs/models/gpt-oss-120b',checkedAt:'2026-10-14'};
 const claudeMatch=key.match(/^claude-(sonnet|opus|haiku)-(\d+(?:\.\d+)?)$/);
 if(claudeMatch){
  const ver=Number(claudeMatch[2]);
  const is1m=(claudeMatch[1]==='sonnet'||claudeMatch[1]==='opus')&&(claudeMatch[2]==='4.6'||ver>=5);
  return is1m
   ? {tokens:1000000,label:'1,000,000',kind:'provider-context-window',source:`https://platform.claude.com/docs/en/models/${key.slice(7).replace('.','-')}/overview`,checkedAt:'2026-12-01'}
   : {tokens:200000,label:'200,000',kind:'provider-context-window',source:'https://platform.claude.com/docs/en/about-claude/models/overview',checkedAt:'2026-12-01'};
 }
 if(/^gpt-4\.1(?:-|$)/.test(key))return {tokens:1047576,label:'1,047,576',kind:'provider-context-window',source:'https://platform.openai.com/docs/models',checkedAt:'2026-12-01'};
 if(/^gpt-4o(?:-|$)/.test(key))return {tokens:128000,label:'128,000',kind:'provider-context-window',source:'https://platform.openai.com/docs/models',checkedAt:'2026-12-01'};
 if(/^(?:o1|o3|o4|codex-mini)(?:-|$)/.test(key))return {tokens:200000,label:'200,000',kind:'provider-context-window',source:'https://platform.openai.com/docs/models',checkedAt:'2026-12-01'};
 if(/^(?:gpt-(?:5|6)|codex)(?:\.|-|$)/.test(key))return {tokens:400000,label:'400,000',kind:'provider-context-window',source:'https://platform.openai.com/docs/models',checkedAt:'2026-12-01'};
 if(/^minimax-m/.test(key))return {tokens:1000000,label:'1,000,000',kind:'provider-context-window',source:'https://platform.minimax.io/docs',checkedAt:'2026-12-01'};
 if(/^deepseek-/.test(key))return {tokens:128000,label:'128,000',kind:'provider-context-window',source:'https://api-docs.deepseek.com/',checkedAt:'2026-12-01'};
 return null;
}
export function modelContextReference(model){
 const info=identify(model);
 if(!info)return null;
 const fam=info.key?familyReference(info.key):null;
 if(info.explicit){
  return {
   tokens:info.explicit.tokens,
   label:info.explicit.label,
   kind:fam?.kind||'provider-context-window',
   source:fam?.source||'model-explicit-tag',
   checkedAt:fam?.checkedAt||'2026-12-01',
   capacitySource:'model-explicit',
  };
 }
 return fam?{...fam,capacitySource:'model-reference'}:null;
}
export function modelContextCapacity(model){return modelContextReference(model)?.tokens??null;}
export function modelCompressionLimit(_model){
 // The inspected host schema has no compaction-threshold field. Neither the
 // provider's capacity nor the host's maxContextTokens proves a trigger value.
 return null;
}
const CONTEXT_SOURCES=new Set([
 'Antigravity context window metadata',
 'Antigravity context window usage',
 'Antigravity post-compaction estimate',
]);
const CAPACITY_SOURCES=new Set([
 'host-reported',
 'model-explicit',
 'model-reference',
 'default-fallback',
]);
const cleanRouteTag=v=>typeof v==='string'&&v.trim()?v.trim().replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,256):null;
export function contextMetrics(metadata,{model=null,sampledAt=null,compacted=false,estimatedAfterCompaction=false,compactedCount=0,source=null,capacitySource=null,routedModel=null,selectedModel=null,modelEnum=null,routeMismatch=false}={}){
 if(!metadata||typeof metadata!=='object'||Array.isArray(metadata))return null;
 const usedTokens=count(metadata.estimatedTokensUsed),rawMax=count(metadata.maxContextTokens);
 if(usedTokens===null)return null;
 const reference=modelContextReference(model);
 const refTokens=reference?.tokens>0?reference.tokens:null;
 const hasHostMax=rawMax!==null&&rawMax>0;
 const maxTokens=hasHostMax?rawMax:refTokens;
 const explicitCapSource=typeof capacitySource==='string'&&CAPACITY_SOURCES.has(capacitySource)?capacitySource:null;
 const resolvedCapacitySource=hasHostMax?(explicitCapSource||'host-reported'):(maxTokens!==null?(reference?.capacitySource||'model-reference'):null);
 const keepExplicitRef=resolvedCapacitySource==='model-explicit'&&hasHostMax;
 const providerMaxTokens=keepExplicitRef?rawMax:(reference?.tokens??null);
 const providerCapacityLabel=keepExplicitRef?rawMax.toLocaleString('en-US'):(reference?.label??null);
 const isCompacted=compacted===true||estimatedAfterCompaction===true;
 const cmpCount=Number.isFinite(Number(compactedCount))&&Number(compactedCount)>0?Math.floor(Number(compactedCount)):(isCompacted?1:0);
 const resolvedSource=typeof source==='string'&&CONTEXT_SOURCES.has(source)?source:'Antigravity context window metadata';
 const rm=cleanRouteTag(routedModel),sm=cleanRouteTag(selectedModel),me=cleanRouteTag(modelEnum);
 return {
  usedTokens,maxTokens,remainingTokens:maxTokens===null?null:Math.max(0,maxTokens-usedTokens),
  usedFraction:maxTokens===null?null:usedTokens/maxTokens,
  remainingFraction:maxTokens===null?null:Math.max(0,1-usedTokens/maxTokens),
  capacitySource:resolvedCapacitySource,
  providerMaxTokens,providerCapacityLabel,
  providerCapacitySource:reference?.source??(keepExplicitRef?'model-explicit-tag':null),providerCapacityKind:reference?.kind??(keepExplicitRef?'provider-context-window':null),
  providerCapacityCheckedAt:reference?.checkedAt??(keepExplicitRef?'2026-12-01':null),
  compressionLimit:null,compressionFraction:null,compressionSource:null,
  model:formatModelName(model),
  sampledAt:typeof sampledAt==='string'&&Number.isFinite(Date.parse(sampledAt))?new Date(sampledAt).toISOString():null,
  source:resolvedSource,estimated:true,
  ...(isCompacted?{compacted:true,estimatedAfterCompaction:true,compactedCount:cmpCount}:(cmpCount>0?{compactedCount:cmpCount}:{})),
  ...(rm?{routedModel:rm}:{}),...(sm?{selectedModel:sm}:{}),...(me?{modelEnum:me}:{}),
  ...(routeMismatch===true?{routeMismatch:true}:{}),
 };
}
export function safeContext(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 // Recalculate all derived fields and provider references. Never trust ratios,
 // arbitrary source URLs, unsupported limits or additional saved properties.
 const isCompacted=value.compacted===true||value.estimatedAfterCompaction===true;
 const cmpCount=Number.isFinite(Number(value.compactedCount))&&Number(value.compactedCount)>0?Math.floor(Number(value.compactedCount)):(isCompacted?1:0);
 const source=typeof value.source==='string'&&CONTEXT_SOURCES.has(value.source)?value.source:null;
 const capacitySource=typeof value.capacitySource==='string'&&CAPACITY_SOURCES.has(value.capacitySource)?value.capacitySource:null;
 const out=contextMetrics(
  {estimatedTokensUsed:value.usedTokens,maxContextTokens:value.maxTokens},
  {model:value.model,sampledAt:value.sampledAt,compacted:isCompacted,estimatedAfterCompaction:isCompacted,compactedCount:cmpCount,source,capacitySource,
   routedModel:value.routedModel,selectedModel:value.selectedModel,modelEnum:value.modelEnum,routeMismatch:value.routeMismatch===true}
 );
 if(!out)return null;
 if(Array.isArray(value.categories)){
  const cats=value.categories.filter(c=>c&&typeof c.k==='string'&&Number.isFinite(c.tokens)&&c.tokens>=0).slice(0,12).map(c=>{
   const item={k:c.k.slice(0,12),...(typeof c.label==='string'&&c.label?{label:c.label.slice(0,64)}:{}),tokens:Math.round(c.tokens),pct:Number.isFinite(c.pct)?Math.round(c.pct*10)/10:0};
   if(Array.isArray(c.children)&&c.children.length){
    const kids=c.children.filter(ch=>ch&&typeof ch.label==='string'&&ch.label.trim()&&Number.isFinite(ch.tokens)&&ch.tokens>0).slice(0,24).map(ch=>({label:ch.label.trim().slice(0,120),tokens:Math.round(ch.tokens),pct:Number.isFinite(ch.pct)?Math.round(ch.pct*10)/10:0}));
    if(kids.length)item.children=kids;
   }
   return item;
  });
  if(cats.length)out.categories=cats;
 }
 if(Array.isArray(value.models)){
  const mods=value.models.filter(m=>m&&typeof m.name==='string'&&Number.isFinite(m.usedTokens)).slice(0,4).map(m=>({
   key:String(m.key||m.name).slice(0,48),name:m.name.slice(0,48),...(typeof m.fullName==='string'&&m.fullName?{fullName:m.fullName.slice(0,64)}:{}),role:m.role==='planner'||m.role==='execution'?m.role:'',
   usedTokens:Math.round(m.usedTokens),maxTokens:count(m.maxTokens),usedPct:Number.isFinite(m.usedPct)?Math.round(m.usedPct*10)/10:null,
   compactions:count(m.compactions)||0,isCurrent:m.isCurrent===true
  }));
  if(mods.length)out.models=mods;
 }
 return out;
}

function apportionCounts(weights, targetTotal) {
  const sum = weights.reduce((a, w) => a + Math.max(0, w), 0);
  if (!(sum > 0) || !(targetTotal > 0)) return weights.map(() => 0);
  const exact = weights.map((w) => targetTotal * Math.max(0, w) / sum);
  const counts = exact.map(Math.floor);
  const order = exact.map((v, idx) => ({ idx, rem: v - counts[idx] })).sort((a, b) => b.rem - a.rem);
  const rem = targetTotal - counts.reduce((a, c) => a + c, 0);
  for (let i = 0; i < rem; i++) counts[order[i % order.length].idx]++;
  return counts;
}
const CAT_ORDER = { msg: 0, sys: 1, stool: 2, skill: 3, rule: 4, sub: 5, plug: 6, mcp: 7 };
const hostCatKey = (label) => {
  const s = String(label || '').trim().toLowerCase();
  if (/^(?:chat\s+)?messages$/.test(s)) return 'msg';
  if (/^system[\s_-]*prompt$/.test(s)) return 'sys';
  if (/^(?:system[\s_-]*)?tools$/.test(s)) return 'stool';
  if (/^skills$/.test(s)) return 'skill';
  if (/^rules$/.test(s)) return 'rule';
  if (/^subagents?$/.test(s)) return 'sub';
  if (/^plugins?$/.test(s)) return 'plug';
  if (/^mcp[\s_-]*tools$/.test(s)) return 'mcp';
  return s.replace(/[^a-z0-9_]+/g, '_').slice(0, 12) || 'other';
};
const tbLabel = (x) => (typeof x?.name === 'string' && x.name.trim()) || (typeof x?.label === 'string' && x.label.trim()) || '';
const tbTokens = (x) => { for (const v of [x?.numTokens, x?.estimatedTokens, x?.tokens]) { const n = Number(v); if (Number.isFinite(n) && n > 0) return n; } return 0; };
export function normalizeHostCategories(rawGroups, usedTokens, maxTokens) {
  if (!Array.isArray(rawGroups) || !rawGroups.length || !(usedTokens > 0)) return [];
  const expanded = rawGroups.flatMap((g) => {
    if (!g || typeof g !== 'object') return [];
    const lbl = tbLabel(g), tok = tbTokens(g);
    const rawKids = Array.isArray(g.items) && g.items.length ? g.items : (Array.isArray(g.children) ? g.children : []);
    if (/^system[\s_-]*prompt$/i.test(lbl) && rawKids.length) {
      const skillKids = rawKids.filter((c) => /^skills$/i.test(tbLabel(c)) && tbTokens(c) > 0);
      if (skillKids.length) {
        const sTok = skillKids.reduce((a, c) => a + tbTokens(c), 0);
        const remKids = rawKids.filter((c) => !/^skills$/i.test(tbLabel(c)));
        return [{ label: lbl, tokens: Math.max(0, tok - sTok), children: remKids }, { label: 'Skills', tokens: sTok, children: [] }];
      }
    }
    return [{ label: lbl, tokens: tok, children: rawKids }];
  }).filter((g) => g.label && g.tokens > 0);
  if (!expanded.length) return [];
  const counts = apportionCounts(expanded.map((g) => g.tokens), Math.round(usedTokens));
  const den = maxTokens > 0 ? maxTokens : usedTokens;
  const pctOf = (t) => Math.round((t / den) * 1000) / 10;
  return expanded.map((g, i) => {
    const tok = counts[i], k = hostCatKey(g.label), pNorm = g.label.toLowerCase();
    const validKids = g.children.map((c) => ({ label: tbLabel(c).slice(0, 120), tokens: tbTokens(c) })).filter((c) => c.label && c.tokens > 0);
    const effKids = validKids.length === 1 && validKids[0].label.toLowerCase() === pNorm ? [] : validKids;
    let children = [];
    if (effKids.length && tok > 0) {
      const kCounts = apportionCounts(effKids.map((c) => c.tokens), tok);
      children = effKids.map((c, j) => ({ label: c.label, tokens: kCounts[j], pct: pctOf(kCounts[j]) })).filter((c) => c.tokens > 0).sort((a, b) => b.tokens - a.tokens).slice(0, 24);
      if (children.length === 1 && children[0].label.toLowerCase() === pNorm) children = [];
    }
    return { k, label: g.label.slice(0, 64), tokens: tok, pct: pctOf(tok), ...(children.length ? { children } : {}) };
  }).filter((c) => c.tokens > 0).sort((a, b) => ((CAT_ORDER[a.k] ?? 10) - (CAT_ORDER[b.k] ?? 10)) || (b.tokens - a.tokens));
}
export function buildContextCategories(steps, usedTokens, maxTokens) {
  if (!(usedTokens > 0)) return [];
  let msg = 0, mcp = 0, sub = 0, skill = 0, rule = 0, plug = 0, stool = 0;
  for (const st of steps) {
    const t = String(st?.type || ''), tc = st?.metadata?.toolCall;
    const sz = (st?.plannerResponse?.response?.length || 0) + (st?.plannerResponse?.thinking?.length || 0) + (st?.userInput?.text?.length || 0) + (st?.userInput?.prompt?.length || 0) + (tc?.arguments?.length || 0);
    if (/MCP/i.test(t) || /mcp_/i.test(String(tc?.name || ''))) mcp += sz || 400;
    else if (/SUBAGENT|TASK|DELEGAT/i.test(t)) sub += sz || 600;
    else if (/SKILL/i.test(t)) skill += sz || 400;
    else if (/RULE/i.test(t)) rule += sz || 400;
    else if (/PLUGIN/i.test(t)) plug += sz || 400;
    else if (/USER_INPUT|PLANNER_RESPONSE/i.test(t)) msg += sz || 300;
    else if (tc || /TOOL|COMMAND|READ|WRITE|EDIT|SEARCH|BROWSE|GREP|VIEW|FIND/i.test(t)) stool += sz || 400;
  }
  const sysBase = 4500, stoolBase = stool > 0 ? 12000 : 8000, skillBase = skill > 0 ? 3200 : 2400, ruleBase = rule > 0 ? 2800 : 1800, plugBase = plug > 0 ? 1400 : 900;
  const raw = [['msg', Math.max(800, msg / 3.8)], ['sys', sysBase], ['stool', stoolBase + stool / 4.2], ['skill', skillBase + skill / 4], ['rule', ruleBase + rule / 4], ['sub', sub / 4], ['plug', plugBase + plug / 4], ['mcp', mcp / 4]];
  const sum = raw.reduce((a, [, v]) => a + v, 0);
  if (!(sum > 0)) return [];
  const den = maxTokens > 0 ? maxTokens : usedTokens;
  return raw.filter(([, v]) => v > 0).map(([k, v]) => { const tok = Math.round(usedTokens * v / sum); return { k, tokens: tok, pct: Math.round((tok / den) * 1000) / 10 }; }).filter(c => c.tokens > 0);
}
export function calibrateContextModels(modelCtxMap, actK, ctxObj, steps, cmpRaw) {
  const mods = [...modelCtxMap.values()].slice(-4);
  let latestCmpStep = Array.isArray(cmpRaw) && cmpRaw.length ? Math.max(...cmpRaw.map(v => Number.isSafeInteger(Number(v)) && Number(v) >= 0 ? Number(v) : -1)) : -1;
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i], cp = s?.checkpoint;
    if ((/CHECKPOINT|COMPACT/i.test(String(s?.type || '')) || s?.stepCase === 'checkpoint' || cp) && cp?.intentOnly !== true && !/INVALID|CLEARED|CANCEL|ERROR|ABORT|FAIL/i.test(String(s?.status || ''))) {
      if (i > latestCmpStep) latestCmpStep = i;
      break;
    }
  }
  if (latestCmpStep < 0) latestCmpStep = null;
  for (const m of mods) {
    m.isCurrent = m.key === actK;
    m.compactions = m.isCurrent ? (ctxObj.compactedCount || 0) : 0;
    if (ctxObj.usedTokens > 0 && m.usedTokens > ctxObj.usedTokens && (ctxObj.estimatedAfterCompaction === true || (latestCmpStep !== null && m._ls !== null && m._ls < latestCmpStep))) {
      m.usedTokens = ctxObj.usedTokens;
      m.maxTokens = ctxObj.maxTokens ?? m.maxTokens;
      m.usedPct = m.maxTokens ? Math.round((m.usedTokens / m.maxTokens) * 1000) / 10 : null;
    }
    delete m._ls;
  }
  if (!mods.some(m => m.isCurrent)) mods[mods.length - 1].isCurrent = true;
  return mods;
}
