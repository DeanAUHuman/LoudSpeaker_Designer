(() => { const st = document.createElement('style'); st.textContent = `/* v0.532 panels and the graph together */
.sidepane{--sp-bg:var(--panel);}
#side-toggle{display:none!important;}
body.ws .sidepane > .ws-head{padding:12px 16px 4px;}
.sidepane > .sidetop{margin-top:0;top:0;padding:4px 12px 6px;}
.sidepane > .sidetop .histrow{display:flex;flex-wrap:wrap;gap:6px;} .sidepane > .sidetop .histrow > .btn{flex:1 1 0;min-width:max-content;padding-left:4px;padding-right:4px;}
body.ws[data-ws-step="checks"] .sidepane > .ws-head{order:-4;} body.ws[data-ws-step="checks"] .sidepane > .ui-find{order:-3;} body.ws[data-ws-step="checks"] .sidepane > .sidetop{order:-2;}
/* wide: menu, panel, model, graph */
body.ws-desk #app{grid-template-columns:var(--rail-w) var(--pw,320px) minmax(0,1fr);}
body.ws-desk.swap #app{grid-template-columns:var(--rail-w) var(--pw,320px) minmax(0,1fr) var(--gw);}
body.ws-desk.pane-off #app{grid-template-columns:var(--rail-w) 0px minmax(0,1fr);}
body.ws-desk.pane-off.swap #app{grid-template-columns:var(--rail-w) 0px minmax(0,1fr) var(--gw);}
body.ws-desk .tabpane > .mainpane{grid-column:3;grid-row:2;min-width:0;}
body.ws-desk .tabpane > .sidepane{grid-column:2;grid-row:2;position:relative;left:auto;top:auto;bottom:auto;width:auto;transform:none;transition:none;box-shadow:none;z-index:5;border-left:0;border-right:1px solid var(--border);}
body.ws-desk #side-back, body.ws-mob #side-back{display:none!important;}
body.ws-desk.pane-off .tabpane > .sidepane:not(.pn-out){display:none!important;}
body.ws-desk .tabpane > .sidepane.pn-out{position:fixed;left:var(--rail-w);top:var(--hdr-h);bottom:0;width:var(--pw);box-sizing:border-box;pointer-events:none;animation:pn-out .28s ease forwards;}
body.ws-desk .tabpane > .sidepane.pn-in{animation:pn-in .28s ease;}
body.ws-desk .mainpane.pn-mv > [id$="viewport"]{animation:pn-mv .28s ease;}
@keyframes pn-in{from{transform:translateX(-100%);}} @keyframes pn-out{to{transform:translateX(-100%);}} @keyframes pn-mv{from{transform:translateX(var(--pn-dx,0));}}
/* an upright phone: the panel comes up from the bottom and may cover the graph */
body.ws-mob .tabpane > .sidepane{left:0;right:0;width:auto;top:auto;bottom:58px;height:max(300px,42vh);height:max(300px,42dvh);max-height:calc(100vh - var(--hdr-h) - 90px);box-sizing:border-box;border-right:0;border-top:1px solid var(--border);border-radius:16px 16px 0 0;transform:translateY(calc(100% + 60px));transition:transform .28s ease;box-shadow:none;}
body.ws-mob.side-open .tabpane > .sidepane{transform:none;}
@media (prefers-reduced-motion:reduce){ body.ws-mob .tabpane > .sidepane{transition:none;} }

/* the graph: a bar, the curve buttons, the plot with its key in the lower right */
.mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel){padding:0;box-shadow:none;height:max(31%,176px);min-height:0;overflow:hidden;cursor:default;}
.mainpane > #meh-freqpanel{height:max(31%,176px);}
.mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel) > svg{order:3;flex:1 1 0;min-height:0;width:calc(100% - 14px);height:auto;margin:2px 6px 5px 8px;padding:0!important;box-sizing:border-box;overflow:hidden!important;cursor:pointer;}
html body .mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel) > .fp-head{order:0;position:static;flex:none;display:flex;align-items:center;justify-content:flex-start;gap:2px;height:28px;box-sizing:border-box;margin:0;padding:0 6px 0 12px;background:var(--panel-2);border-bottom:1px solid var(--border);}
.mainpane > .p2d-has > .fp-head > .fp-title{display:none!important;}
.fp-head > :is(.grid-btn,.fp-pos,.gv-open,.fp-toggle):not(#_){position:relative;z-index:7;flex:none;display:inline-flex;align-items:center;justify-content:center;width:34px;height:26px;margin:0!important;padding:0;border:0;border-radius:6px;background:none;color:var(--accent);cursor:pointer;}
.fp-head > :is(.grid-btn,.fp-pos,.gv-open,.fp-toggle):not(#_):is(:hover,:focus-visible){background:var(--lit);outline:none;}
.fp-head > .grid-btn:not(#_){order:90!important;margin-left:auto!important;color:var(--text-dim);} .fp-head > .fp-pos:not(#_){order:91!important;} .fp-head > .gv-open:not(#_){order:92!important;} .fp-head > .fp-toggle:not(#_){order:93!important;color:var(--text);font-size:13px!important;}
.fp-head > .fp-pos[hidden]:not(#_){display:none;}
.fp-pos i{position:relative;display:block;width:17px;height:14px;box-sizing:border-box;border:1.6px solid currentColor;border-radius:3px;} .fp-pos i::after{content:'';position:absolute;background:currentColor;border-radius:1px;} .fp-pos[data-to=bottom] i::after{left:1.5px;right:1.5px;bottom:1.5px;height:4px;} .fp-pos[data-to=right] i::after{right:1.5px;top:1.5px;bottom:1.5px;width:5px;}
body.swap .fp-toggle:not(#_){transform:rotate(-90deg);width:26px;margin-right:4px!important;}
.p2d-rail{order:1;flex:none;display:flex;flex-flow:row wrap;align-items:center;gap:3px;padding:4px 6px 1px;box-sizing:border-box;}
.p2d-rail button{box-sizing:border-box;flex:0 0 auto;height:calc(var(--rh,22px)*var(--rt,1));min-height:0;display:flex;align-items:center;justify-content:center;margin:0;padding:0 var(--rp,8px);border:1px solid var(--line);border-radius:5px;background:transparent;color:var(--text-dim);font-family:inherit;font-weight:500;font-size:calc(11.5px*var(--rf,1));line-height:1;white-space:nowrap;cursor:pointer;}
.p2d-rail button b{display:none;} .p2d-rail button:disabled{opacity:.4;cursor:default;}
.p2d-rail button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);}
.p2d-rail button:focus-visible{outline:2px solid var(--accent);outline-offset:1px;}
body.ws-mob .mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel){height:max(41%,200px);}
body.ws-mob .p2d-rail{--rh:28px;gap:4px;padding:5px 6px 2px;} body.ws-mob .p2d-rail button{flex:1 0 auto;}
.p2d-area{left:0;right:0;background:none!important;}   /* a painted background on this scrolled area made Chrome cut off the top of the 3D view above it */
.p2d-tall > .p2d-area.p2d-area > .ls-src:first-child:not(#_):not(:last-child){display:block!important;}
.p2d-area .fq-axis-text{font-size:11px;}
html body .mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel) > .fp-head .fp-legend{position:absolute;z-index:2;right:16px;bottom:var(--lgb,24px);left:auto;flex:none;display:flex!important;flex-wrap:wrap!important;justify-content:safe flex-end;gap:2px 10px;width:max-content;max-width:calc(100% - 62px);max-height:46%;overflow:hidden auto;margin:0;padding:3px 8px;border-radius:7px;background:color-mix(in srgb,var(--panel) 84%,transparent);color:var(--text-dim);font-size:10.5px;}
html body .mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel) > .fp-head .fp-legend:not(:has(> span)){display:none!important;}
.fp-head .fp-legend > span:first-child{margin-left:0;} .fp-head .fp-legend > span.leg-tog{margin:0;padding:1px 2px;}
.fp-head .fp-legend > span[data-s]::after{font-size:10.5px;}
/* its handle: the bar when it is at the bottom, the left edge when it is on the right */
.fp-grip{height:28px;z-index:1;align-items:center;} .fp-grip::after{width:44px;height:4px;margin:0;border-radius:3px;}
@media (pointer:coarse){ .fp-grip{height:34px;top:-6px;padding-top:6px;box-sizing:border-box;} .fp-grip::after{margin:0;} }
/* folded: only the bar */
body.fp-min:not(.swap) .mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel):not(#_){height:28px!important;min-height:0!important;padding:0!important;}
body.fp-min .fp-head > .grid-btn:not(#_){display:inline-flex;} body.fp-min .fp-head > .gv-open:not(#_){display:inline-flex!important;}
body.fp-min .fp-head .fp-legend:not(#_):not(#_):not(#_){display:none!important;}
/* on the right */
body.ws-desk.swap.swap .mainpane > :is(#freqpanel,#meh-freqpanel,.g-fp){padding-top:0!important;padding-left:0!important;padding-right:0!important;position:fixed!important;left:auto!important;right:0!important;top:var(--hdr-h)!important;bottom:0!important;width:var(--gw)!important;height:auto!important;border-top:0;border-left:1px solid var(--border);}
body.ws-desk.swap .fp-grip{right:auto;bottom:0;width:11px;height:auto;top:0;padding:0;z-index:8;cursor:ew-resize;justify-content:flex-start;}
body.ws-desk.swap .fp-grip::after{width:4px;height:44px;margin:0 0 0 2px;}
body.ws-desk.swap .g-schem{bottom:8px!important;}
body.ws-desk.swap #meh-busy{bottom:14px!important;}
body.ws-desk.swap #vcube-wrap{bottom:50px;} .mainpane.mn #vcube-wrap{transform:scale(.55);transform-origin:100% 100%;right:4px!important;bottom:10px!important;}
body.ws-desk.swap.fp-min .fp-head.fp-head.fp-head{flex-direction:column;height:auto!important;padding:1px 0!important;gap:4px;border-bottom:0!important;background:none!important;} body.ws-desk.swap.fp-min .fp-head > :is(.grid-btn,.fp-pos,.gv-open,.fp-toggle):not(#_){width:28px;height:28px;margin:0!important;} body.ws-desk.swap.fp-min .fp-head > .fp-toggle:not(#_){order:0!important;}
body.ws-desk.swap.fp-min .fp-head > .fp-title{display:none!important;}
/* v0.536 the Graphs button is the name of the folded bar, and runs down it */
body.ws-desk.swap.fp-min .fp-head > .g-lev:not(#_):not(#_){display:none!important;} body.ws-desk.swap.fp-min .p2d-has > .fp-head > .fp-gb:not(#_){display:flex!important;writing-mode:vertical-rl;text-orientation:upright;width:28px;height:auto;flex:none;padding:10px 0;margin:4px 0 2px;border:0;background:none;letter-spacing:.04em;} body.ws-desk.swap.fp-min .fp-head > .fp-gb > i{display:none;}
/* a drawing in place of the model ends where the graph starts */
.g-schem{bottom:max(31%,176px);} body.fp-min .g-schem{bottom:28px;}
/* little room for the model: one column of buttons at the right, the readouts under each other at the left */
.mainpane.mn :is(.g-hud,#hud,#meh-hud):not(#_){left:4px!important;right:auto!important;top:6px!important;bottom:auto!important;width:auto!important;max-width:calc(100% - 76px)!important;flex-flow:column nowrap!important;align-items:flex-start!important;gap:3px!important;overflow:hidden!important;}
.mainpane.mn .stat{min-width:0!important;max-width:100%;padding:2px 5px!important;box-sizing:border-box;} .mainpane.mn .stat :is(.k,.v){white-space:normal!important;overflow-wrap:anywhere;} .mainpane.mn .stat .k{font-size:7.5px!important;} .mainpane.mn .stat .v{font-size:11px!important;} .mainpane.mn .stat.acc .v{font-size:14px!important;}
.mainpane.mn :is(.edm-layer,.edm-lead){display:none;}
@media (max-height:450px){ .mainpane.mn :is(.g-hud,#hud,#meh-hud) > .stat:nth-child(n+4){display:none!important;} }
@media (max-height:450px){ body:not(.swap):not(.fp-min) .mainpane > .p2d-tall:is(.g-fp,#freqpanel,#meh-freqpanel):not(#_){height:74%!important;} }

.sidepane .cutwrap{overflow-x:auto;}
.hd-x #hsum b{letter-spacing:-.03em;}
.mainpane.mainpane.pn-mv{overflow:visible!important;}
`; (document.body || document.head).appendChild(st); })();
