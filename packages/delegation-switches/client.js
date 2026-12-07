window.__ModuleLoader__.load({id:`@local/dsh-delegation-switches`,factory:require=>{
var module={exports:{}};var exports=module.exports;Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});
let react_jsx_runtime=require("react/jsx-runtime");
let React=require("react");
let _p=require("@deepseek-ai/dsh-client-ui-primitives");
const createSnapshotStore=require(`@deepseek-ai/dsh-client-store`).createSnapshotStore;
const en={title:`External delegation`,description:`Authorize external subagents. Each switch is independent; delegation only happens when you enable it.`,codex:`Allow Codex subagent`,antigravity:`Allow Antigravity subagent`,codexHint:`When on, the agent may delegate suitable tasks to Codex. Requires a signed-in Codex account with available quota.`,antigravityHint:`When on, the agent may delegate suitable tasks to Antigravity over native ACP.`,overridden:`Overridden`,reset:`Reset to default`,readOnly:`This deployment stores settings read-only.`,unavailable:`This plugin is not loaded, so it cannot be configured right now.`,save:`Save`,saving:`Saving…`,saveFailed:`Could not save changes; reverted to the previous setting.`,model:`Model`,effort:`Effort`,quota:`Quota`,quotaHint:`Live Antigravity quota (share the Gemini limit with Neon/Carbon).`,quotaLoading:`Loading…`,quotaFailed:`Could not load quota.`,quotaRefresh:`Refresh`,quotaRefreshing:`Refreshing…`,quotaStaleError:`Refresh failed, showing cached`,quotaNoBuckets:`No quota data returned.`,quotaLeft:`left`,quotaReset:`resets`,quotaRetry:`Retry`,codexModelHint:`Codex model used for each delegated task.`,antigravityModelHint:`Antigravity model + effort used for each delegated task.`,subagentsConfig:`Subagent config`,subagentsConfigTitle:`Subagent configuration`,subagentsConfigDesc:`Enable/delegate, pick models and view live quota for each backend.`,close:`Close`,back:`Back`,noneEnabled:`Off`,codexModelTitle:`Codex · Model`,codexEffortTitle:`Codex · Effort`,agyModelTitle:`Antigravity · Model`};
const zh={title:`外部委派`,description:`授权外部子代理。两个开关互相独立；只有你开启后才会发生委派。`,codex:`允许 Codex 子代理`,antigravity:`允许 Antigravity 子代理`,codexHint:`开启后，智能体可把合适的任务委派给 Codex。需要已登录的 Codex 账号与可用额度。`,antigravityHint:`开启后，智能体可通过原生 ACP 把合适的任务委派给 Antigravity。`,overridden:`已覆盖`,reset:`恢复默认`,readOnly:`本部署的设置为只读。`,unavailable:`该插件当前未加载，暂时无法配置。`,save:`保存`,saving:`保存中…`,saveFailed:`写入失败，已恢复上次设置。`,model:`模型`,effort:`强度`,quota:`额度`,quotaHint:`Antigravity 实时额度（Neon/Carbon 共享 Gemini 额度）。`,quotaLoading:`加载中…`,quotaFailed:`额度加载失败。`,quotaRefresh:`刷新`,quotaRefreshing:`刷新中…`,quotaStaleError:`刷新失败，显示上次数据`,quotaNoBuckets:`未返回额度数据。`,quotaLeft:`剩余`,quotaReset:`重置`,quotaRetry:`重试`,codexModelHint:`每次委派任务时使用的 Codex 模型。`,antigravityModelHint:`每次委派任务时使用的 Antigravity 模型和强度。`,subagentsConfig:`子代理配置`,subagentsConfigTitle:`子代理配置`,subagentsConfigDesc:`分别开启委派、选择模型并查看实时额度。`,close:`关闭`,back:`返回`,noneEnabled:`已关闭`,codexModelTitle:`Codex · 模型`,codexEffortTitle:`Codex · 强度`,agyModelTitle:`Antigravity · 模型`};
const CODEX_MODELS=[{value:`gpt-6.2-sol`,label:`gpt-6.2-sol`},{value:`gpt-6.2-astra`,label:`gpt-6.2-astra`}];
const CODEX_EFFORTS=[{value:`low`,label:`low`},{value:`medium`,label:`medium`},{value:`high`,label:`high`}];
const AGY_MODELS=[{value:`gemini-4-neon-high`,label:`Gemini 4 Neon (High)`},{value:`gemini-4-carbon-high`,label:`Gemini 4 Carbon (High)`}];
function formLabels(t){return{unavailable:t(`unavailable`),readOnly:t(`readOnly`),saveFailed:t(`saveFailed`),save:t(`save`),saving:t(`saving`)}}
function labelOf(options,value){const hit=options.find(o=>o.value===value);return hit?hit.label:value}
function includeSelected(options,value){return options.some(o=>o.value===value)?options:[{value,label:value},...options]}
const STYLE_TAG_ID=`@local/dsh-delegation-switches/panel.css`;
const PANEL_CSS=`
.dsw-del-menu{box-sizing:border-box;position:absolute;bottom:calc(100% + 4px);right:0;left:auto;z-index:100;display:flex;flex-direction:column;width:min(320px,100%);min-width:min(260px,100%);max-width:min(360px,100%);max-height:320px;overflow:hidden;padding:4px;border:0;outline:none;--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);color:var(--dsw-alias-label-primary);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}
.dsw-del-scroll{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto}
.dsw-del-cell{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;height:34px;padding:0 8px;border:none;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;cursor:pointer;text-align:left;outline:none}
.dsw-del-cell:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}
@media (hover:hover){.dsw-del-cell:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}
.dsw-del-cell:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.dsw-del-cellLabel{flex:0 0 auto;white-space:nowrap}
.dsw-del-cellValue{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;color:var(--dsw-alias-label-tertiary)}
.dsw-del-cellChevron{flex:0 0 auto;width:12px;height:12px;color:var(--dsw-alias-menu-icon)}
.dsw-del-switchRow{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:34px;padding:0 8px;border-radius:var(--dsw-radius-md);font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary)}
.dsw-del-option{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;min-height:34px;padding:5px 7px;border:none;border-radius:var(--dsw-radius-md);outline:none;background:transparent;color:inherit;text-align:left;cursor:pointer;font-size:13px;line-height:18px}
.dsw-del-option:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}
@media (hover:hover){.dsw-del-option:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}
.dsw-del-option:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.dsw-del-optionCopy{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsw-del-check{display:grid;place-items:center;flex:0 0 14px;color:var(--dsw-alias-label-primary)}
.dsw-del-check svg{width:14px;height:14px}
.dsw-del-back{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;height:32px;padding:0 8px;margin-bottom:2px;border:none;border-bottom:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md) var(--dsw-radius-md) 0 0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500;cursor:pointer;text-align:left;outline:none}
@media (hover:hover){.dsw-del-back:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.dsw-del-headrow{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 8px 6px;margin-bottom:2px;font-size:12px;line-height:20px;color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.dsw-del-headLabel{flex:0 0 auto;white-space:nowrap}
.dsw-del-headTime{flex:0 0 auto;color:var(--dsw-alias-label-tertiary)}
.dsw-del-refreshBtn{display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);font-size:11px;cursor:pointer}
@media (hover:hover){.dsw-del-refreshBtn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.dsw-del-refreshBtn:disabled{opacity:.6;cursor:default}
.dsw-del-frame{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}
.dsw-del-title{flex:0 0 auto;padding:6px 8px 4px;font-size:12px;line-height:18px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.dsw-del-pane{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}
.dsw-del-quota{padding:4px 8px 6px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}
.dsw-del-barBg{height:4px;border-radius:2px;background:var(--dsw-alias-bg-tertiary);overflow:hidden;margin:2px 0 5px}
.dsw-del-back:focus-visible,.dsw-del-refreshBtn:focus-visible{outline:2px solid var(--dsw-alias-label-primary);outline-offset:1px}
.dsw-del-readonly{padding:6px 8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.dsw-del-error{display:flex;align-items:flex-start;justify-content:space-between;gap:6px;margin:2px 4px 4px;padding:6px 7px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:16px}
`;
function ensureStyles(){if(typeof document===`undefined`)return()=>{};let tag=document.querySelector(`style[data-plugin-css="${STYLE_TAG_ID}"]`);if(!tag){tag=document.createElement(`style`);tag.dataset.plugin=`@local/dsh-delegation-switches`;tag.dataset.pluginCss=STYLE_TAG_ID;document.head.appendChild(tag)}tag.textContent=PANEL_CSS;return()=>{tag?.remove()}}
const QUOTA_STORAGE_KEY=`dsh:delegation-quota-v1`;
const CLIENT_STALE_MS=30000;
function readStoredQuota(){try{const raw=typeof sessionStorage!==`undefined`?sessionStorage.getItem(QUOTA_STORAGE_KEY):null;if(!raw)return null;const p=JSON.parse(raw);if(p&&(p.agy||p.codex))return p}catch{}return null}
class QuotaCacheController{
  store;inflight=null;inflightForce=false;gen=0;
  constructor(){const cached=readStoredQuota();this.store=createSnapshotStore({agy:cached?.agy??null,codex:cached?.codex??null,fetchedAt:cached?.fetchedAt??null,refreshing:false,error:null,agyError:cached?.agyError??null,codexError:cached?.codexError??null})}
  hasAnyData(){const s=this.store.getSnapshot();return !!(s.agy||s.codex)}
  isStale(){const at=this.store.getSnapshot().fetchedAt;if(!at)return true;const ts=Date.parse(at);return Number.isNaN(ts)||(Date.now()-ts)>=CLIENT_STALE_MS}
  async ensureFresh(){if(!this.isStale()&&this.hasAnyData())return;return this.refresh({force:false})}
  async refresh({force=false}={}){
    if(this.inflight)return this.inflight
    const generation=++this.gen;
    const prev=this.store.getSnapshot();
    this.store.set({...prev,refreshing:true,error:null});
    const url=force?`api/delegation-quota?force=1`:`api/delegation-quota`;
    const task=(async()=>{
      try{
        const res=await fetch(url,{cache:`no-store`,headers:{Accept:`application/json`}});
        if(!res.ok)throw new Error(`HTTP ${res.status}`);
        const json=await res.json();
        if(generation!==this.gen)return;
        const cur=this.store.getSnapshot();
        const nextAgy=json?.agy?.ok?json.agy:cur.agy;
        const nextCodex=json?.codex?.ok?json.codex:cur.codex;
        const agyError=json?.agy?.ok?null:(json?.agy?.message||json?.agy?.code||`failed`);
        const codexError=json?.codex?.ok?null:(json?.codex?.message||json?.codex?.code||`failed`);
        const anyOk=agyError===null||codexError===null;
        const nextFetchedAt=anyOk?(json.fetchedAt||new Date().toISOString()):cur.fetchedAt;
        const snapshot={agy:nextAgy,codex:nextCodex,fetchedAt:nextFetchedAt,agyError,codexError};
        this.store.set({...snapshot,refreshing:false,error:null});
        if(nextAgy||nextCodex){try{sessionStorage.setItem(QUOTA_STORAGE_KEY,JSON.stringify(snapshot))}catch{}}
      }catch(e){if(generation!==this.gen)return;const cur=this.store.getSnapshot();this.store.set({...cur,refreshing:false,error:String(e?.message||e||`failed`)})}
      finally{if(this.inflight===task){this.inflight=null;this.inflightForce=false}}
    })();
    this.inflight=task;this.inflightForce=force;return task
  }
}
const quotaCache=new QuotaCacheController();
function ToggleRow(props){
  const rowStyle={display:`flex`,justifyContent:`space-between`,alignItems:`flex-start`,gap:`16px`,padding:`12px 0`,fontSize:`13px`,lineHeight:1.5,color:`var(--dsw-alias-label-primary)`};
  const labelStyle={flex:`1`,minWidth:`0`,display:`grid`,gap:`2px`};
  const hintStyle={margin:`0`,fontSize:`12px`,lineHeight:1.5,color:`var(--dsw-alias-label-tertiary)`};
  return react_jsx_runtime.jsxs(`div`,{style:rowStyle,children:[
    react_jsx_runtime.jsxs(`span`,{style:labelStyle,children:[
      react_jsx_runtime.jsx(`span`,{children:props.label}),
      react_jsx_runtime.jsx(`p`,{style:hintStyle,children:props.hint})
    ]}),
    react_jsx_runtime.jsx(_p.Switch,{checked:props.checked,label:props.label,disabled:props.disabled,onChange:props.onChange})
  ]})
}
function SelectRow(props){
  const rowStyle={display:`flex`,justifyContent:`space-between`,alignItems:`center`,gap:`16px`,padding:`8px 0 12px 0`,fontSize:`13px`,lineHeight:1.5,color:`var(--dsw-alias-label-primary)`};
  const labelStyle={flex:`1`,minWidth:`0`,display:`grid`,gap:`2px`};
  const hintStyle={margin:`0`,fontSize:`12px`,lineHeight:1.5,color:`var(--dsw-alias-label-tertiary)`};
  const selStyle={background:`var(--dsw-alias-bg-secondary)`,color:`var(--dsw-alias-label-primary)`,border:`1px solid var(--dsw-alias-border-secondary)`,borderRadius:`var(--dsw-radius-md)`,padding:`4px 8px`,fontSize:`12px`,minWidth:`150px`};
  return react_jsx_runtime.jsxs(`div`,{style:rowStyle,children:[
    react_jsx_runtime.jsxs(`span`,{style:labelStyle,children:[
      react_jsx_runtime.jsx(`span`,{children:props.label}),
      props.hint&&react_jsx_runtime.jsx(`p`,{style:hintStyle,children:props.hint})
    ]}),
    react_jsx_runtime.jsx(`select`,{value:props.value,disabled:props.disabled,onChange:props.onChange,style:selStyle,children:includeSelected(props.options,props.value).map(o=>react_jsx_runtime.jsx(`option`,{value:o.value,children:o.label},o.value))})
  ]})
}
function QuotaSection(props){
  const{t,backend,compact}=props;
  const quota=props.useDelegationQuota(v=>v);
  const src=backend?quota[backend]:null;
  const data=src&&src.ok?src:null;
  const backendError=backend===`agy`?quota.agyError:quota.codexError;
  const error=quota.error||backendError;
  const refreshing=quota.refreshing;
  const fetchedAt=data?.fetchedAt;
  const boxStyle={margin:`8px 0 4px 0`,padding:compact?`4px 8px 6px`:`12px`,border:compact?`none`:`1px solid var(--dsw-alias-border-secondary)`,borderRadius:`var(--dsw-radius-md)`,background:compact?`transparent`:`var(--dsw-alias-bg-secondary)`,fontSize:compact?`11px`:`12px`,lineHeight:1.6,color:`var(--dsw-alias-label-secondary)`};
  const btnStyle={background:`transparent`,border:`none`,borderRadius:`var(--dsw-radius-sm)`,color:`var(--dsw-alias-label-tertiary)`,padding:`2px 6px`,fontSize:`11px`,cursor:`pointer`};
  const barBg={height:compact?`4px`:`6px`,borderRadius:compact?`2px`:`3px`,background:`var(--dsw-alias-bg-tertiary)`,overflow:`hidden`,marginTop:`2px`};
  const barColor=remaining=>remaining<=15?`var(--dsw-alias-state-error-primary)`:remaining<=35?`var(--dsw-alias-state-warning-primary,#d97706)`:`var(--dsw-alias-state-success-primary)`;
  const retry=react_jsx_runtime.jsx(`button`,{type:`button`,style:btnStyle,disabled:refreshing,onClick:()=>void props.refreshQuota(true),children:t(`quotaRetry`)});
  let body;
  if(!data&&refreshing)body=react_jsx_runtime.jsx(`span`,{children:t(`quotaLoading`)});
  else if(!data&&error)body=react_jsx_runtime.jsxs(`div`,{children:[
    react_jsx_runtime.jsx(`div`,{children:t(`quotaFailed`)}),
    react_jsx_runtime.jsx(`div`,{style:{fontSize:`11px`,color:`var(--dsw-alias-label-tertiary)`},children:error}),
    retry
  ]});
  else if(data)body=react_jsx_runtime.jsxs(`div`,{children:[
    ...(data.buckets||[]).map((b,i)=>{
      const remaining=Number.isFinite(b.remaining)?Math.max(0,Math.min(100,b.remaining)):null;
      return react_jsx_runtime.jsxs(`div`,{style:{marginBottom:`6px`},children:[
      react_jsx_runtime.jsxs(`div`,{style:{display:`flex`,justifyContent:`space-between`,gap:`8px`},children:[
        react_jsx_runtime.jsx(`span`,{style:{minWidth:0,overflow:`hidden`,textOverflow:`ellipsis`,whiteSpace:`nowrap`},children:`${b.group} · ${b.name}`}),
        react_jsx_runtime.jsx(`span`,{style:{flex:`0 0 auto`},children:`${remaining==null?`—`:remaining+`%`} ${t(`quotaLeft`)}`})
      ]}),
      remaining!==null&&react_jsx_runtime.jsx(`div`,{style:barBg,role:`progressbar`,'aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':remaining,'aria-label':`${b.group} ${b.name} ${t(`quotaLeft`)}`,children:react_jsx_runtime.jsx(`div`,{style:{height:`100%`,width:`${remaining}%`,background:barColor(remaining)}})}),
      b.resetTime&&react_jsx_runtime.jsx(`div`,{style:{fontSize:`10px`,color:`var(--dsw-alias-label-tertiary)`,marginTop:`2px`},children:`${t(`quotaReset`)} ${new Date(b.resetTime).toLocaleString()}`})
    ]},i)}),
    data.buckets&&data.buckets.length===0&&react_jsx_runtime.jsx(`div`,{children:t(`quotaNoBuckets`)}),
    error&&react_jsx_runtime.jsxs(`div`,{style:{fontSize:`11px`,color:`var(--dsw-alias-state-error-primary)`,marginTop:`4px`,display:`flex`,gap:`6px`,alignItems:`center`},children:[
      react_jsx_runtime.jsx(`span`,{children:[t(`quotaStaleError`),` · `,error]}),
      retry
    ]}),
    !compact&&react_jsx_runtime.jsx(`div`,{style:{marginTop:`6px`,fontSize:`11px`,color:`var(--dsw-alias-label-tertiary)`},children:fetchedAt?new Date(fetchedAt).toLocaleTimeString():``})
  ]});
  else body=null;
  const head=react_jsx_runtime.jsxs(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,marginBottom:`6px`,fontWeight:600,color:`var(--dsw-alias-label-primary)`},children:[
    react_jsx_runtime.jsx(`span`,{children:t(`quota`)}),
    react_jsx_runtime.jsxs(`span`,{style:{display:`flex`,alignItems:`center`,gap:`6px`},children:[
      react_jsx_runtime.jsx(`span`,{style:{fontWeight:400,fontSize:`11px`,color:`var(--dsw-alias-label-tertiary)`},children:fetchedAt?new Date(fetchedAt).toLocaleTimeString():``}),
      react_jsx_runtime.jsx(`button`,{type:`button`,style:btnStyle,disabled:refreshing,onClick:()=>void props.refreshQuota(true),children:refreshing?t(`quotaRefreshing`):t(`quotaRefresh`)})
    ]})
  ]});
  return react_jsx_runtime.jsxs(`div`,{style:boxStyle,children:[head,body]})
}
function DelegationMenuOptions(props){
  const{t,dismiss,useDelegationSwitchesCard}=props;
  const state=useDelegationSwitchesCard(v=>v);
  const summary=state.codexEnabled&&state.antigravityEnabled?`Codex · Antigravity`:state.codexEnabled?`Codex`:state.antigravityEnabled?`Antigravity`:t(`noneEnabled`);
  const open=()=>{if(typeof dismiss===`function`)dismiss();props.openPanel(props.reportFailure)};
  return react_jsx_runtime.jsxs(`button`,{type:`button`,role:`menuitem`,className:`dsw-del-cell`,onClick:open,children:[
    react_jsx_runtime.jsx(`span`,{className:`dsw-del-cellLabel`,children:t(`subagentsConfig`)}),
    react_jsx_runtime.jsx(`span`,{className:`dsw-del-cellValue`,children:summary}),
    react_jsx_runtime.jsx(_p.IconChevronRightOutlineRegular,{className:`dsw-del-cellChevron`})
  ]})
}
function DelegationCard(props){
  const{t}=props;
  const state=props.useDelegationSwitchesCard(snapshot=>snapshot);
  React.useEffect(()=>{if(props.view===`summary`)return;if(typeof props.ensureQuotaFresh===`function`)props.ensureQuotaFresh();if(typeof props.ensureSettingsLoaded===`function`)void props.ensureSettingsLoaded()},[props.view]);
  if(props.view===`summary`)return t(`description`);
  const disabled=!state.writable||state.saving;
  return react_jsx_runtime.jsxs(`div`,{children:[
    !state.available&&react_jsx_runtime.jsx(`p`,{style:{margin:`0 0 8px`,fontSize:`12px`,color:`var(--dsw-alias-label-tertiary)`},children:t(`unavailable`)}),
    state.available&&!state.writable&&react_jsx_runtime.jsx(`p`,{style:{margin:`0 0 8px`,fontSize:`12px`,color:`var(--dsw-alias-label-tertiary)`},children:t(`readOnly`)}),
    react_jsx_runtime.jsx(ToggleRow,{label:t(`codex`),hint:t(`codexHint`),checked:state.codexEnabled,disabled,onChange:()=>props.toggleCodex(props.reportFailure)}),
    react_jsx_runtime.jsx(SelectRow,{label:t(`model`),hint:t(`codexModelHint`),value:state.codexModel,disabled:disabled||!state.codexEnabled,options:CODEX_MODELS,onChange:e=>void props.setCodexModel(e.target.value)}),
    react_jsx_runtime.jsx(SelectRow,{label:t(`effort`),value:state.codexEffort,disabled:disabled||!state.codexEnabled,options:CODEX_EFFORTS,onChange:e=>void props.setCodexEffort(e.target.value)}),
    react_jsx_runtime.jsx(ToggleRow,{label:t(`antigravity`),hint:t(`antigravityHint`),checked:state.antigravityEnabled,disabled,onChange:()=>props.toggleAntigravity(props.reportFailure)}),
    react_jsx_runtime.jsx(SelectRow,{label:t(`model`),hint:t(`antigravityModelHint`),value:state.antigravityModelId,disabled:disabled||!state.antigravityEnabled,options:AGY_MODELS,onChange:e=>void props.setAntigravityModel(e.target.value)}),
    react_jsx_runtime.jsx(QuotaSection,{t,backend:`codex`,useDelegationQuota:props.useDelegationQuota,refreshQuota:props.refreshQuota}),
    react_jsx_runtime.jsx(QuotaSection,{t,backend:`agy`,useDelegationQuota:props.useDelegationQuota,refreshQuota:props.refreshQuota}),
    state.failed&&react_jsx_runtime.jsx(`p`,{role:`alert`,style:{color:`var(--dsw-alias-state-error-primary)`,fontSize:`12px`},children:t(`saveFailed`)})
  ]})
}
function PanelCell(props){return react_jsx_runtime.jsxs(`button`,{type:`button`,role:`menuitem`,className:`dsw-del-cell`,disabled:props.disabled,onClick:props.onClick,children:[
  react_jsx_runtime.jsx(`span`,{className:`dsw-del-cellLabel`,children:props.label}),
  react_jsx_runtime.jsx(`span`,{className:`dsw-del-cellValue`,children:props.value}),
  react_jsx_runtime.jsx(_p.IconChevronRightOutlineRegular,{className:`dsw-del-cellChevron`})
]})}
function OptionListPane(props){
  const{t,pane,state}=props;
  let title=``,options=[],value=``,field=``;
  if(pane===`codex-model`){title=t(`codexModelTitle`);options=CODEX_MODELS;value=state.codexModel;field=`codexModel`}
  else if(pane===`codex-effort`){title=t(`codexEffortTitle`);options=CODEX_EFFORTS;value=state.codexEffort;field=`codexEffort`}
  else{title=t(`agyModelTitle`);options=AGY_MODELS;value=state.antigravityModelId;field=`antigravityModelId`}
  const pending=state.pendingFields&&state.pendingFields[field];
  return react_jsx_runtime.jsxs(`div`,{className:`dsw-del-pane`,children:[
    react_jsx_runtime.jsxs(`button`,{type:`button`,className:`dsw-del-back`,'aria-label':`${t(`back`)}: ${title}`,onClick:()=>props.setPane(`root`),children:[
      react_jsx_runtime.jsx(_p.IconChevronRightOutlineRegular,{className:`dsw-del-cellChevron`,style:{transform:`rotate(180deg)`}}),
      react_jsx_runtime.jsx(`span`,{children:title})
    ]}),
    react_jsx_runtime.jsx(`div`,{className:`dsw-del-scroll`,role:`menu`,children:includeSelected(options,value).map(o=>react_jsx_runtime.jsxs(`button`,{type:`button`,role:`menuitemradio`,'aria-checked':o.value===value,className:`dsw-del-option`,disabled:!!pending||!state.writable,onClick:()=>{void props.setField(field,o.value);props.setPane(`root`)},children:[
      react_jsx_runtime.jsx(`span`,{className:`dsw-del-optionCopy`,children:o.label}),
      react_jsx_runtime.jsx(`span`,{className:`dsw-del-check`,children:pending?react_jsx_runtime.jsx(_p.StateDot,{state:`ongoing`}):o.value===value?react_jsx_runtime.jsx(_p.IconCheckOutlineRegular,{}):null})
    ]},o.value))})
  ]})
}
function DelegationOverlay(props){
  const{t}=props;
  const panel=props.useDelegationPanel(v=>v);
  const quota=props.useDelegationQuota(v=>v);
  const state=props.useDelegationSwitchesCard(v=>v);
  const cardRef=React.useRef(null);
  const scrollRef=React.useRef(null);
  const open=panel.open&&panel.sessionId===props.sessionId;
  // Hook must be called unconditionally (same as PopupSelectView).
  const maxHeight=typeof _p.useAnchoredMaxHeight===`function`?_p.useAnchoredMaxHeight(cardRef,320,[open,panel.pane,quota.fetchedAt]):320;
  React.useEffect(()=>{
    if(!open)return;
    // Close only when a pointer press lands outside the panel. Deferred to
    // pointerup so a row's own click handler still runs first.
    const onPointerUp=(ev)=>{if(cardRef.current&&ev.target instanceof Node&&cardRef.current.contains(ev.target))return;props.closePanel()};
    const onKeyDown=(ev)=>{if(ev.isComposing)return;if(ev.key===`Escape`){ev.preventDefault();ev.stopPropagation();if(panel.pane!==`root`)props.setPane(`root`);else props.closePanel()}};
    document.addEventListener(`pointerup`,onPointerUp,true);
    document.addEventListener(`keydown`,onKeyDown,true);
    return()=>{document.removeEventListener(`pointerup`,onPointerUp,true);document.removeEventListener(`keydown`,onKeyDown,true)}
  },[open,panel.pane,props]);
  React.useEffect(()=>{
    if(!open)return;
    const id=setInterval(()=>{void props.ensureQuotaFresh()},60000);
    return()=>clearInterval(id)
  },[open,props]);
  React.useEffect(()=>{
    if(!open)return;
    if(scrollRef.current)scrollRef.current.scrollTop=0;
    const raf=requestAnimationFrame(()=>{if(scrollRef.current)scrollRef.current.scrollTop=0});
    return()=>cancelAnimationFrame(raf)
  },[open,panel.pane]);
  React.useEffect(()=>{if(open&&scrollRef.current&&typeof _p.observeStickyMenuGroups===`function`)return _p.observeStickyMenuGroups(scrollRef.current)},[open,quota.fetchedAt]);
  if(!open)return null;
  const refresh=()=>void props.refreshQuota(true);
  const root=react_jsx_runtime.jsxs(`div`,{className:`dsw-del-scroll`,ref:scrollRef,children:[
    state.failed&&react_jsx_runtime.jsx(`div`,{className:`dsw-del-error`,role:`alert`,children:t(`saveFailed`)}),
    react_jsx_runtime.jsxs(_p.MenuGroup,{label:`Codex`,children:[
      react_jsx_runtime.jsxs(`div`,{className:`dsw-del-switchRow`,children:[
        react_jsx_runtime.jsx(`span`,{children:t(`codex`)}),
        react_jsx_runtime.jsx(_p.Switch,{checked:state.codexEnabled,label:t(`codex`),disabled:!state.writable||state.saving,onChange:()=>props.setField(`codexEnabled`,!state.codexEnabled)})
      ]}),
      react_jsx_runtime.jsx(PanelCell,{label:t(`model`),value:labelOf(CODEX_MODELS,state.codexModel),disabled:!state.writable||!state.codexEnabled||state.saving,onClick:()=>props.setPane(`codex-model`)}),
      react_jsx_runtime.jsx(PanelCell,{label:t(`effort`),value:labelOf(CODEX_EFFORTS,state.codexEffort),disabled:!state.writable||!state.codexEnabled||state.saving,onClick:()=>props.setPane(`codex-effort`)}),
      react_jsx_runtime.jsx(QuotaSection,{t,backend:`codex`,compact:true,useDelegationQuota:props.useDelegationQuota,refreshQuota:props.refreshQuota})
    ]}),
    react_jsx_runtime.jsxs(_p.MenuGroup,{label:`Antigravity`,children:[
      react_jsx_runtime.jsxs(`div`,{className:`dsw-del-switchRow`,children:[
        react_jsx_runtime.jsx(`span`,{children:t(`antigravity`)}),
        react_jsx_runtime.jsx(_p.Switch,{checked:state.antigravityEnabled,label:t(`antigravity`),disabled:!state.writable||state.saving,onChange:()=>props.setField(`antigravityEnabled`,!state.antigravityEnabled)})
      ]}),
      react_jsx_runtime.jsx(PanelCell,{label:t(`model`),value:labelOf(AGY_MODELS,state.antigravityModelId),disabled:!state.writable||!state.antigravityEnabled||state.saving,onClick:()=>props.setPane(`agy-model`)}),
      react_jsx_runtime.jsx(QuotaSection,{t,backend:`agy`,compact:true,useDelegationQuota:props.useDelegationQuota,refreshQuota:props.refreshQuota})
    ]})
  ]});
  return react_jsx_runtime.jsx(_p.MenuSurface,{ref:cardRef,className:`dsw-del-menu`,style:{maxHeight},role:`dialog`,'aria-label':t(`subagentsConfigTitle`),tabIndex:-1,children:react_jsx_runtime.jsxs(`div`,{className:`dsw-del-frame`,children:[
    panel.pane===`root`&&react_jsx_runtime.jsx(`div`,{className:`dsw-del-title`,children:t(`subagentsConfigTitle`)}),
    state.available&&!state.writable&&react_jsx_runtime.jsx(`div`,{className:`dsw-del-readonly`,children:t(`readOnly`)}),
    panel.pane===`root`?root:react_jsx_runtime.jsx(OptionListPane,{t,pane:panel.pane,state,setPane:props.setPane,setField:props.setField})
  ]})})
}
const NS=`delegation-switches`;
const SELF=`delegation-switches`;
var DelegationSwitchesCardController=class{
  scope;t;optimistic={};pending={};failed=false;store;unsubscribe;persistedSettings=null;settingsInflight=null;settingsRevision=0;
  constructor(scope,t){this.scope=scope;this.t=t;this.store=createSnapshotStore(this.projection());this.unsubscribe=scope.subscribe(()=>{this.publish()})}
  dispose(){this.unsubscribe()}
  current(){const v=this.scope.getSnapshot().value??{};const p=this.persistedSettings||{};return{codexEnabled:v.codexEnabled===true,antigravityEnabled:v.antigravityEnabled===true,codexModel:p.codexModel||v.codexModel||`gpt-6.2-sol`,codexEffort:p.codexEffort||v.codexEffort||`high`,antigravityModelId:p.antigravityModelId||v.antigravityModelId||`gemini-4-neon-high`}}
  async ensureSettingsLoaded(){
    if(this.settingsInflight)return this.settingsInflight;
    const revision=this.settingsRevision;
    const task=(async()=>{
      try{
        const res=await fetch(`api/delegation-settings`,{cache:`no-store`,headers:{Accept:`application/json`}});
        if(!res.ok)return;
        const json=await res.json();
        if(revision===this.settingsRevision&&json?.ok&&json.settings&&typeof json.settings===`object`){this.persistedSettings={...this.persistedSettings,...json.settings};this.publish()}
      }catch{}
    })();
    this.settingsInflight=task;
    try{return await task}finally{if(this.settingsInflight===task)this.settingsInflight=null}
  }
  async setField(field,next,reportFailure){
    const s=this.scope.getSnapshot();
    if(s.status!==`ready`||!s.writable)return false;
    // Model fields are persistent config; the settings UI only accepts
    // volatile writes, so persist them through the host's profile editor.
    if(field===`codexModel`||field===`codexEffort`||field===`antigravityModelId`){
      const currentVal=this.optimistic[field]??this.current()[field];
      if(currentVal===next)return true;
      const seq=(this.pending[field]||0)+1;
      this.pending[field]=seq;this.optimistic[field]=next;this.failed=false;this.publish();
      let ok=false;let saved=null;
      try{
        const res=await fetch(`api/delegation-settings`,{method:`POST`,headers:{'Content-Type':`application/json`,Accept:`application/json`},body:JSON.stringify({[field]:next})});
        const json=await res.json();
        saved=json?.settings?.[field];
        ok=res.ok&&json?.ok===true&&typeof saved===`string`&&saved.length>0;
      }catch{ok=false}
      if(this.pending[field]===seq){
        if(ok){this.settingsRevision++;this.persistedSettings={...this.persistedSettings,[field]:saved}}
        delete this.pending[field];delete this.optimistic[field];this.failed=!ok;
        if(!ok&&typeof reportFailure===`function`)reportFailure(this.t(`saveFailed`));
        this.publish()
      }
      return ok
    }
    const currentVal=this.optimistic[field]??this.current()[field];
    if(currentVal===next)return true;
    const seq=(this.pending[field]||0)+1;
    this.pending[field]=seq;this.optimistic[field]=next;this.failed=false;this.publish();
    let ok=false;
    try{ok=await this.scope.set(field,next)}catch{ok=false}
    if(this.pending[field]===seq){delete this.pending[field];delete this.optimistic[field];this.failed=!ok;if(!ok&&typeof reportFailure===`function`)reportFailure(this.t(`saveFailed`));this.publish()}
    return ok
  }
  projection(){const s=this.scope.getSnapshot();const c=this.current();return{available:s.status===`ready`,writable:s.writable,saving:Object.keys(this.pending).length>0,pendingFields:{...this.pending},failed:this.failed,codexEnabled:this.optimistic.codexEnabled??c.codexEnabled,antigravityEnabled:this.optimistic.antigravityEnabled??c.antigravityEnabled,codexModel:this.optimistic.codexModel??c.codexModel,codexEffort:this.optimistic.codexEffort??c.codexEffort,antigravityModelId:this.optimistic.antigravityModelId??c.antigravityModelId}}
  publish(){this.store.set(this.projection())}
  inject(){const rfArg=(rf)=>typeof rf===`function`?rf:undefined;return{hooks:{delegationSwitchesCard:this.store},ensureSettingsLoaded:()=>this.ensureSettingsLoaded(),toggleCodex:(rf)=>this.setField(`codexEnabled`,!this.projection().codexEnabled,rfArg(rf)),toggleAntigravity:(rf)=>this.setField(`antigravityEnabled`,!this.projection().antigravityEnabled,rfArg(rf)),setCodexModel:(v,rf)=>this.setField(`codexModel`,v,rfArg(rf)),setCodexEffort:(v,rf)=>this.setField(`codexEffort`,v,rfArg(rf)),setAntigravityModel:(v,rf)=>this.setField(`antigravityModelId`,v,rfArg(rf))}}
};
const inject=[`slots`,`locale`,`configForms`];
const CLOSED_PANEL={open:false,sessionId:null,pane:`root`};
function apply(ctx){
  ctx.effect(()=>{const off=ensureStyles();return off},`ui-delegation-switches: styles`);
  ctx.effect(()=>ctx.locale.register(NS,{zh,en}),`ui-delegation-switches: dictionaries`);
  const t=ctx.locale.bind(NS);
  const card=new DelegationSwitchesCardController(ctx.configForms.get(SELF),t);
  const panelStore=createSnapshotStore(CLOSED_PANEL);
  const reportFailureRef={current:null};
  ctx.effect(()=>()=>{card.dispose();panelStore.set(CLOSED_PANEL)},`ui-delegation-switches: cleanup`);
  ctx.effect(()=>ctx.configForms.whileServed([SELF],()=>ctx.slots.inject(`plugins.item`,()=>ctx.slots.register({name:`plugins.item`,id:`delegation-switches`,order:40,label:()=>t(`title`),locale:NS,inject:()=>{const cardInject=card.inject();return{...cardInject,hooks:{...cardInject.hooks,delegationQuota:quotaCache.store},refreshQuota:(force)=>{void quotaCache.refresh({force:!!force})},ensureQuotaFresh:()=>{void quotaCache.ensureFresh()}}}},DelegationCard))),`ui-delegation-switches: page`);
  ctx.effect(()=>ctx.configForms.whileServed([SELF],()=>{
    const makeSharedInject=(sessionId)=>{
      const cardInject=card.inject();
      return{...cardInject,sessionId,
        hooks:{...cardInject.hooks,delegationPanel:panelStore,delegationQuota:quotaCache.store},
        openPanel:(rf)=>{reportFailureRef.current=typeof rf===`function`?rf:null;panelStore.set({open:true,sessionId,pane:`root`});void quotaCache.ensureFresh();void card.ensureSettingsLoaded()},
        closePanel:()=>panelStore.set(CLOSED_PANEL),
        setPane:(pane)=>{const cur=panelStore.getSnapshot();if(cur.open)panelStore.set({...cur,pane})},
        setField:(field,val)=>card.setField(field,val,reportFailureRef.current),
        refreshQuota:(force)=>{void quotaCache.refresh({force:!!force})},
        ensureQuotaFresh:()=>{void quotaCache.ensureFresh()}
      }
    };
    const offOptions=ctx.slots.inject(`conversation.input.model.options`,()=>ctx.slots.register({name:`conversation.input.model.options`,id:`delegation-switches`,order:60,locale:NS,inject:(sid)=>makeSharedInject(sid)},DelegationMenuOptions));
    const offOverlay=ctx.slots.inject(`conversation.input.overlay`,()=>ctx.slots.register({name:`conversation.input.overlay`,id:`delegation-switches.panel`,order:20,locale:NS,inject:(sid)=>makeSharedInject(sid)},DelegationOverlay));
    return()=>{panelStore.set(CLOSED_PANEL);offOverlay();offOptions()}
  }),`ui-delegation-switches: composer menu`);
}
exports.NS=NS;exports.apply=apply;exports.inject=inject;return module.exports}});
