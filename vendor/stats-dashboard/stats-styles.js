// Obsidian Prism Stats Dashboard Styles (isolated Shadow DOM CSS)
(function (G) {
  'use strict';
  if (!G) return;

  const CSS = `
:host{
  all:initial;
  position:fixed;
  top:var(--st-top,36px);
  left:var(--st-left,260px);
  right:var(--st-right,0px);
  bottom:0;
  z-index:9985;
  pointer-events:auto;
  font-family:var(--font-sans,Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif);
  font-size:13px;
  line-height:1.45;
  color:var(--st-fg);
  --st-bg:#0d0e13;
  --st-card:#14161e;
  --st-card-hover:#181b25;
  --st-elev:#1b1e29;
  --st-border:rgba(255,255,255,0.08);
  --st-border-strong:rgba(255,255,255,0.14);
  --st-fg:#eef1f7;
  --st-mu:#8c96ab;
  --st-dim:#5c6578;
  --st-ac:#4f8bff;
  --st-ac-soft:rgba(79,139,255,0.16);
  --st-ok:#34d399;
  --st-ok-soft:rgba(52,211,153,0.16);
  --st-wn:#f59e0b;
  --st-er:#ef4444;
  --st-cell-0:rgba(255,255,255,0.04);
  --st-cell-1:rgba(79,139,255,0.22);
  --st-cell-2:rgba(79,139,255,0.42);
  --st-cell-3:rgba(79,139,255,0.68);
  --st-cell-4:#5b95ff;
  --st-shadow:0 8px 32px rgba(0,0,0,0.42);
  font-variant-numeric:tabular-nums;
}
:host([hidden]){display:none!important}
:host([data-theme="light"]){
  --st-bg:#f6f7fb;
  --st-card:#ffffff;
  --st-card-hover:#f8fafc;
  --st-elev:#eef1f6;
  --st-border:rgba(15,23,42,0.09);
  --st-border-strong:rgba(15,23,42,0.16);
  --st-fg:#0f172a;
  --st-mu:#475569;
  --st-dim:#94a3b8;
  --st-ac:#2563eb;
  --st-ac-soft:rgba(37,99,235,0.12);
  --st-ok:#059669;
  --st-ok-soft:rgba(5,150,105,0.12);
  --st-cell-0:rgba(15,23,42,0.05);
  --st-cell-1:rgba(37,99,235,0.18);
  --st-cell-2:rgba(37,99,235,0.38);
  --st-cell-3:rgba(37,99,235,0.64);
  --st-cell-4:#2563eb;
  --st-shadow:0 8px 24px rgba(15,23,42,0.10);
}
*{box-sizing:border-box}
.st-shell{
  width:100%;height:100%;
  background:var(--st-bg);
  color:var(--st-fg);
  display:flex;flex-direction:column;
  overflow:hidden;
  border-left:1px solid var(--st-border);
}
.st-scroll{
  flex:1;min-height:0;
  overflow-y:auto;overflow-x:hidden;
  padding:20px 28px 40px;
}
.st-scroll::-webkit-scrollbar{width:7px;height:7px}
.st-scroll::-webkit-scrollbar-thumb{background:var(--st-border-strong);border-radius:999px}
.st-scroll::-webkit-scrollbar-track{background:transparent}
.st-wrap{max-width:1040px;margin:0 auto;display:flex;flex-direction:column;gap:14px}

/* Header */
.st-head{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:14px 28px 10px;
  border-bottom:1px solid var(--st-border);
  background:var(--st-bg);
  flex-shrink:0;
}
.st-head-inner{
  width:100%;max-width:1040px;margin:0 auto;
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
}
.st-brand{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600;letter-spacing:-0.01em}
.st-brand-ico{
  width:26px;height:26px;border-radius:7px;
  background:var(--st-ac-soft);color:var(--st-ac);
  display:inline-flex;align-items:center;justify-content:center;
}
.st-nav{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.st-tab{
  appearance:none;border:1px solid transparent;background:transparent;
  color:var(--st-mu);font:inherit;font-size:12.5px;font-weight:500;
  padding:5px 11px;border-radius:7px;cursor:pointer;
  transition:background .14s,color .14s,border-color .14s;
}
.st-tab:hover{color:var(--st-fg);background:var(--st-elev)}
.st-tab.is-active{
  color:var(--st-fg);background:var(--st-elev);
  border-color:var(--st-border-strong);font-weight:600;
}
.st-icon-btn{
  appearance:none;border:1px solid transparent;background:transparent;
  color:var(--st-mu);width:28px;height:28px;border-radius:7px;
  display:inline-flex;align-items:center;justify-content:center;
  cursor:pointer;transition:background .14s,color .14s;
}
.st-icon-btn:hover{background:var(--st-elev);color:var(--st-fg)}
.st-icon-btn.is-spin svg{animation:stSpin .75s linear infinite}
@keyframes stSpin{to{transform:rotate(360deg)}}

/* Period bar */
.st-period{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:2px}
.st-select{
  appearance:none;background:var(--st-card);color:var(--st-fg);
  border:1px solid var(--st-border-strong);border-radius:8px;
  padding:5px 28px 5px 11px;font:inherit;font-size:12.5px;cursor:pointer;
  background-image:linear-gradient(45deg,transparent 50%,var(--st-mu) 50%),linear-gradient(135deg,var(--st-mu) 50%,transparent 50%);
  background-position:calc(100% - 14px) 50%,calc(100% - 9px) 50%;
  background-size:5px 5px,5px 5px;background-repeat:no-repeat;
}
.st-select:focus{outline:2px solid var(--st-ac);outline-offset:1px}
.st-period-meta{font-size:12px;color:var(--st-mu)}

/* Cards */
.st-card{
  background:var(--st-card);border:1px solid var(--st-border);
  border-radius:12px;padding:16px 18px;
  display:flex;flex-direction:column;gap:12px;
}
.st-card-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.st-card-title{font-size:13px;font-weight:600;color:var(--st-fg)}
.st-card-sub{font-size:12px;color:var(--st-mu)}

/* KPI 3-col */
.st-kpi-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media (max-width:760px){.st-kpi-grid{grid-template-columns:1fr}}
.st-kpi{
  background:var(--st-card);border:1px solid var(--st-border);
  border-radius:12px;padding:15px 16px 10px;
  display:flex;flex-direction:column;gap:6px;min-width:0;
}
.st-kpi-top{display:flex;align-items:center;justify-content:space-between;color:var(--st-mu);font-size:12px}
.st-kpi-ico{
  width:24px;height:24px;border-radius:6px;
  background:var(--st-ac-soft);color:var(--st-ac);
  display:inline-flex;align-items:center;justify-content:center;
}
.st-kpi-val{font-size:26px;font-weight:700;letter-spacing:-0.02em;line-height:1.15;color:var(--st-fg)}
.st-kpi-sub{font-size:11.5px;color:var(--st-mu);display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:18px}
.st-kpi-ok{color:var(--st-ok);font-weight:500}
.st-kpi-spark{width:100%;height:34px;margin-top:4px;overflow:visible}

/* Segmented pills */
.st-seg{
  display:inline-flex;align-items:center;gap:2px;
  padding:2px;border-radius:8px;background:var(--st-elev);
  border:1px solid var(--st-border);
}
.st-seg-btn{
  appearance:none;border:0;background:transparent;color:var(--st-mu);
  font:inherit;font-size:11.5px;padding:3px 9px;border-radius:6px;cursor:pointer;
}
.st-seg-btn:hover{color:var(--st-fg)}
.st-seg-btn.is-active{background:var(--st-card);color:var(--st-fg);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,0.2)}

/* Heatmap */
.st-hm-wrap{display:flex;flex-direction:column;gap:8px;overflow-x:auto}
.st-hm-grid{display:grid;gap:3px;align-items:center}
.st-hm-grid.is-single-day{grid-template-columns:repeat(24,minmax(14px,1fr));gap:4px}
.st-hm-cell{
  aspect-ratio:1;min-width:10px;max-height:18px;border-radius:3px;
  background:var(--st-cell-0);transition:transform .1s,filter .1s;cursor:default;
}
.st-hm-grid.is-single-day .st-hm-cell{aspect-ratio:auto;height:28px;max-height:28px;border-radius:5px}
.st-hm-cell[data-lv="1"]{background:var(--st-cell-1)}
.st-hm-cell[data-lv="2"]{background:var(--st-cell-2)}
.st-hm-cell[data-lv="3"]{background:var(--st-cell-3)}
.st-hm-cell[data-lv="4"]{background:var(--st-cell-4)}
.st-hm-cell:hover{transform:scale(1.2);filter:brightness(1.18)}
.st-hm-axis{display:flex;justify-content:space-between;font-size:11px;color:var(--st-dim);padding-top:2px}

/* Model Health Timeline */
.st-hl-list{display:flex;flex-direction:column;gap:8px}
.st-hl-row{display:grid;grid-template-columns:150px 1fr 44px;align-items:center;gap:10px}
@media (max-width:640px){.st-hl-row{grid-template-columns:110px 1fr 40px}}
.st-hl-name{font-size:12px;color:var(--st-fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-hl-blocks{display:grid;gap:3px}
.st-hl-blk{height:12px;border-radius:3px;background:var(--st-cell-0)}
.st-hl-blk.is-ok{background:#34a86e}
.st-hl-blk.is-warn{background:var(--st-wn)}
.st-hl-blk.is-err{background:var(--st-er)}
.st-hl-pct{font-size:11.5px;color:var(--st-mu);text-align:right}

/* Donuts 2-col */
.st-donut-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:760px){.st-donut-grid{grid-template-columns:1fr}}
.st-donut-body{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.st-donut-svg-wrap{position:relative;width:128px;height:128px;flex-shrink:0}
.st-donut-center{
  position:absolute;inset:0;display:flex;flex-direction:column;
  align-items:center;justify-content:center;pointer-events:none;text-align:center;
}
.st-donut-center strong{font-size:15px;font-weight:700;color:var(--st-fg)}
.st-donut-center span{font-size:10.5px;color:var(--st-mu)}
.st-legend{flex:1;min-width:170px;display:flex;flex-direction:column;gap:7px}
.st-leg-row{display:flex;align-items:center;gap:8px;font-size:12px}
.st-dot{width:8px;height:8px;border-radius:999px;flex-shrink:0}
.st-leg-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--st-fg)}
.st-leg-val{color:var(--st-fg);font-weight:500;white-space:nowrap}
.st-leg-pct{color:var(--st-mu);width:42px;text-align:right;white-space:nowrap}

/* Projects */
.st-proj-body{display:grid;grid-template-columns:150px 1fr;gap:22px;align-items:center}
@media (max-width:700px){.st-proj-body{grid-template-columns:1fr}}
.st-proj-list{display:flex;flex-direction:column;gap:12px;min-width:0}
.st-proj-item{display:flex;flex-direction:column;gap:5px}
.st-proj-top{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px}
.st-proj-left{display:flex;align-items:center;gap:8px;min-width:0}
.st-proj-name{font-weight:600;color:var(--st-fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-proj-share{font-size:11.5px;color:var(--st-mu)}
.st-proj-right{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--st-mu);white-space:nowrap}
.st-proj-right strong{color:var(--st-fg);font-weight:600}
.st-proj-bars{display:grid;gap:3px}
.st-proj-bar{height:8px;border-radius:2px;background:var(--st-cell-0)}
.st-proj-bar[data-lv="1"]{background:var(--st-cell-1)}
.st-proj-bar[data-lv="2"]{background:var(--st-cell-2)}
.st-proj-bar[data-lv="3"]{background:var(--st-cell-3)}
.st-proj-bar[data-lv="4"]{background:var(--st-cell-4)}

/* Table (Request Events & Pricing) */
.st-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.st-input{
  background:var(--st-elev);color:var(--st-fg);
  border:1px solid var(--st-border-strong);border-radius:8px;
  padding:6px 10px;font:inherit;font-size:12.5px;min-width:180px;
}
.st-input:focus{outline:2px solid var(--st-ac);outline-offset:1px}
.st-num-input{width:84px;min-width:0;text-align:right;padding:4px 7px;font-size:12px}
.st-table-wrap{overflow-x:auto}
.st-table{width:100%;border-collapse:collapse;font-size:12px}
.st-table th{
  text-align:left;font-weight:600;color:var(--st-mu);
  padding:8px 10px;border-bottom:1px solid var(--st-border-strong);white-space:nowrap;
}
.st-table td{
  padding:8px 10px;border-bottom:1px solid var(--st-border);
  color:var(--st-fg);white-space:nowrap;
}
.st-table tr:hover td{background:var(--st-card-hover)}
.st-num{text-align:right!important}
.st-badge{
  display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;
  font-size:11px;font-weight:500;background:var(--st-elev);color:var(--st-mu);
}
.st-badge.is-ok{background:var(--st-ok-soft);color:var(--st-ok)}
.st-badge.is-ac{background:var(--st-ac-soft);color:var(--st-ac)}
.st-badge.is-wn{background:rgba(245,158,11,0.16);color:var(--st-wn)}

/* Quota cards */
.st-quota-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:740px){.st-quota-grid{grid-template-columns:1fr}}
.st-qbar-track{height:8px;border-radius:999px;background:var(--st-elev);overflow:hidden}
.st-qbar-fill{height:100%;border-radius:999px;background:var(--st-ac);transition:width .25s ease}
.st-qbar-fill.is-ok{background:var(--st-ok)}
.st-qbar-fill.is-wn{background:var(--st-wn)}
.st-qbar-fill.is-er{background:var(--st-er)}

/* Buttons & Settings */
.st-btn{
  appearance:none;border:1px solid var(--st-border-strong);background:var(--st-elev);
  color:var(--st-fg);font:inherit;font-size:12px;font-weight:500;
  padding:6px 12px;border-radius:8px;cursor:pointer;
  transition:background .14s,border-color .14s;
}
.st-btn:hover{background:var(--st-card-hover)}
.st-btn.is-primary{background:var(--st-ac);border-color:var(--st-ac);color:#fff}
.st-btn.is-primary:hover{filter:brightness(1.08)}
.st-btn.is-danger{background:var(--st-er);border-color:var(--st-er);color:#fff}
.st-btn.is-danger:hover:not(:disabled){filter:brightness(1.08)}
.st-btn.is-danger-ghost{border-color:rgba(239,68,68,0.35);background:rgba(239,68,68,0.10);color:#f87171}
.st-btn.is-danger-ghost:hover:not(:disabled){background:rgba(239,68,68,0.20)}
.st-btn:disabled{opacity:0.42;cursor:not-allowed}
.st-btn-sm{padding:4px 9px;font-size:11.5px;border-radius:6px}
.st-set-row{
  display:flex;align-items:center;justify-content:space-between;gap:14px;
  padding:10px 0;border-bottom:1px solid var(--st-border);
}
.st-set-row:last-child{border-bottom:0}
.st-set-desc{font-size:11.5px;color:var(--st-mu);margin-top:2px}
.st-empty{padding:36px 16px;text-align:center;color:var(--st-mu);font-size:13px}
.st-toast{
  position:fixed;bottom:20px;right:24px;z-index:20;
  padding:8px 14px;border-radius:8px;background:var(--st-elev);
  border:1px solid var(--st-border-strong);color:var(--st-fg);
  font-size:12px;box-shadow:var(--st-shadow);
}

/* Archived Sessions Tab */
.st-arch-root,.st-arch-list{display:flex;flex-direction:column;gap:12px}
.st-chip-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.st-chip{
  appearance:none;display:inline-flex;align-items:center;gap:6px;
  padding:4px 10px;border-radius:999px;font:inherit;font-size:12px;font-weight:500;
  border:1px solid var(--st-border-strong);background:var(--st-elev);color:var(--st-mu);
  cursor:pointer;transition:background .14s,color .14s,border-color .14s;
}
.st-chip:hover{color:var(--st-fg);background:var(--st-card-hover)}
.st-chip.is-active{background:var(--st-ac-soft);border-color:var(--st-ac);color:var(--st-ac);font-weight:600}
.st-chip-cnt{font-size:11px;opacity:0.85}
.st-cb{width:14px;height:14px;margin:0;accent-color:var(--st-ac);cursor:pointer;flex-shrink:0}
.st-cb-lbl{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--st-mu);cursor:pointer;user-select:none}
.st-arch-acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.st-arch-group{padding:12px 16px;gap:8px}
.st-arch-grp-hd{display:flex;align-items:center;gap:10px}
.st-arch-grp-toggle{
  appearance:none;border:0;background:transparent;color:var(--st-fg);
  font:inherit;font-size:13px;font-weight:600;padding:2px 0;
  display:inline-flex;align-items:center;gap:8px;cursor:pointer;flex:1;min-width:0;text-align:left;
}
.st-arch-chev{color:var(--st-mu);font-size:12px;width:12px;text-align:center}
.st-arch-grp-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-arch-rows{display:flex;flex-direction:column;border-top:1px solid var(--st-border);padding-top:4px}
.st-arch-row{
  display:flex;align-items:center;gap:10px;
  padding:8px 8px;border-radius:8px;transition:background .12s;
}
.st-arch-row:hover{background:var(--st-card-hover)}
.st-arch-row.is-selected{background:var(--st-ac-soft)}
.st-arch-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.st-arch-title{font-size:12.5px;font-weight:500;color:var(--st-fg);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-arch-meta{font-size:11px;color:var(--st-mu)}
.st-arch-row-acts{display:flex;align-items:center;gap:6px;flex-shrink:0}

/* Confirmation Modal (stable dimensions) */
.st-modal-backdrop{
  position:fixed;inset:0;z-index:30;
  background:rgba(0,0,0,0.56);backdrop-filter:blur(4px);
  display:flex;align-items:center;justify-content:center;padding:16px;
}
.st-modal{
  width:440px;max-width:100%;
  background:var(--st-card);border:1px solid var(--st-border-strong);
  border-radius:14px;padding:18px 20px;box-shadow:var(--st-shadow);
  display:flex;flex-direction:column;gap:12px;
}
.st-modal-title{font-size:14.5px;font-weight:600;color:var(--st-fg)}
.st-modal-desc{font-size:12.5px;color:var(--st-mu);line-height:1.5}
.st-modal-list{
  list-style:none;margin:0;padding:8px 10px;
  border-radius:8px;background:var(--st-elev);border:1px solid var(--st-border);
  display:flex;flex-direction:column;gap:6px;max-height:180px;overflow-y:auto;
}
.st-modal-list li{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}
.st-modal-item-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--st-fg);flex:1;min-width:0}
.st-modal-more{color:var(--st-mu);font-size:11.5px;justify-content:flex-start!important}
.st-modal-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:4px}
`;

  G.__agPrismStatsCss = CSS;
  if (typeof window !== 'undefined' && window !== G) window.__agPrismStatsCss = CSS;
  if (typeof module === 'object' && module.exports) module.exports = { CSS };
})(typeof globalThis !== 'undefined' ? globalThis : window);
