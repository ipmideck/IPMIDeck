const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/proliant-DiDDBZ9q.js","assets/index-CbjHECL9.js","assets/index-rJI3Vzbq.css","assets/poweredge-r710-Bq8XvBFY.js","assets/supermicro-846-v__4jlr2.js","assets/poweredge-r510-CXCOQlOU.js","assets/poweredge-r620-Bz76xYo8.js","assets/proliant-dl360-BuW45Fa1.js","assets/supermicro-826-xp3kosHZ.js"])))=>i.map(i=>d[i]);
import{Ct as e,Et as t,Nt as n,Wt as r,Xt as i,d as a,ht as o,jt as s,nt as c,on as l,p as u,qt as d,t as f,un as p,v as m,wt as h,x as g}from"./index-CbjHECL9.js";import{t as _}from"./octagon-alert-DHDXoI5C.js";import{t as v}from"./rotate-ccw-BXztw0Iu.js";import{d as y,l as b,n as x,o as S,t as C,u as w}from"./partReadings-CM-d8mC1.js";import{i as T,n as E}from"./models-zHOinr-E.js";import{t as D}from"./Switch-ClxVRh8d.js";import{r as O}from"./ModelFields-C59QpCH_.js";var k=h(`arrow-left`,[[`path`,{d:`m12 19-7-7 7-7`,key:`1l729n`}],[`path`,{d:`M19 12H5`,key:`x3x0zl`}]]),A=h(`maximize-2`,[[`path`,{d:`M15 3h6v6`,key:`1q9fwt`}],[`path`,{d:`m21 3-7 7`,key:`1l2asr`}],[`path`,{d:`m3 21 7-7`,key:`tjx5ai`}],[`path`,{d:`M9 21H3v-6`,key:`wtvkvv`}]]),j=h(`minimize-2`,[[`path`,{d:`m14 10 7-7`,key:`oa77jy`}],[`path`,{d:`M20 10h-6V4`,key:`mjg0md`}],[`path`,{d:`m3 21 7-7`,key:`tjx5ai`}],[`path`,{d:`M4 14h6v6`,key:`rmj7iw`}]]),ee=h(`undo-2`,[[`path`,{d:`M9 14 4 9l5-5`,key:`102s5s`}],[`path`,{d:`M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11`,key:`f3b9sd`}]]),M=h(`zoom-in`,[[`circle`,{cx:`11`,cy:`11`,r:`8`,key:`4ej97u`}],[`line`,{x1:`21`,x2:`16.65`,y1:`21`,y2:`16.65`,key:`13gj7c`}],[`line`,{x1:`11`,x2:`11`,y1:`8`,y2:`14`,key:`1vmskp`}],[`line`,{x1:`8`,x2:`14`,y1:`11`,y2:`11`,key:`durymu`}]]),te=h(`zoom-out`,[[`circle`,{cx:`11`,cy:`11`,r:`8`,key:`4ej97u`}],[`line`,{x1:`21`,x2:`16.65`,y1:`21`,y2:`16.65`,key:`13gj7c`}],[`line`,{x1:`8`,x2:`14`,y1:`11`,y2:`11`,key:`durymu`}]]),N=p(l(),1),P=r(),ne={warning:{Icon:c,tone:`text-warning`,edge:`border-warning`,labelKey:`widget.statusWarning`},critical:{Icon:_,tone:`text-danger`,edge:`border-danger`,labelKey:`widget.statusCritical`}},re=e=>e?ne[e]?.edge:void 0;function ie({status:e,className:t,children:r}){let{t:a}=i(),o=e?ne[e]:void 0;return P.jsxs(`span`,{className:n(`inline-flex items-center gap-1`,o?.tone,t),children:[o&&P.jsx(o.Icon,{className:`h-3.5 w-3.5 shrink-0`,role:`img`,"aria-label":a(o.labelKey)}),r]})}var ae=`inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9`,oe=(e,t)=>{let n=e.flatMap(e=>t[e]?.value??[]);return n.length>0?Math.round(n.reduce((e,t)=>e+t,0)/n.length):null},se=[`critical`,`warning`];function ce({fans:t,readings:r,group:i,pressed:a,onToggle:s}){let c=oe(t,r),l=se.find(e=>t.some(t=>r[t]?.status===e)),u=P.jsxs(P.Fragment,{children:[P.jsx(a?e:o,{className:n(`mt-0.5 h-4 w-4 shrink-0`,a?`text-link`:`text-cyan-ink`),"aria-hidden":`true`}),P.jsxs(`span`,{className:`min-w-0`,children:[P.jsx(`span`,{className:`block break-words font-medium`,children:t.join(`, `)}),P.jsx(ie,{status:l,className:n(`font-mono text-xs tabular-nums`,!l&&`text-muted-foreground`),children:c===null?`—`:`${c} RPM`}),i&&P.jsxs(`span`,{className:`flex items-center gap-1.5 text-xs text-muted-foreground`,children:[P.jsx(b,{color:i.color}),P.jsx(`span`,{className:`min-w-0 truncate`,children:i.name})]})]})]}),d=`flex min-h-(--control-min) items-start gap-2 rounded-md border px-2.5 py-1.5 text-left text-sm`;return s?P.jsx(`button`,{type:`button`,"aria-pressed":a,onClick:s,className:n(d,`transition-colors`,a?`border-link bg-link/10`:`border-border hover:bg-muted`),children:u}):P.jsx(`div`,{className:n(d,`border-border`),children:u})}function le({control:e,readings:t,online:r}){let{t:a}=i(),{possible:o,layout:s,status:l,choices:d,chosen:f,separable:p,groups:m,groupOf:h,oneFan:g}=e,_=s?.detection,v=x(t).flat().filter(e=>!d.some(t=>t.fans.includes(e))),b=d.length===1&&!p,S=l?.mode===`fanpilot`&&l.profile?`${u(a,l.profile.name)}${l.current_speed_pct===null?``:` · ${l.current_speed_pct}%`}`:l?.mode===`manual`?`${a(`fanpilot.fixedAt`)} ${l.current_speed_pct??`—`}%`:a(l?.mode===`groups`?`fanpilot.groupsTitle`:`fanpilot.bmcControlling`);return P.jsxs(`section`,{"aria-labelledby":`rack-fans`,children:[P.jsxs(`div`,{className:`flex min-h-9 items-center justify-between gap-3`,children:[P.jsx(`h3`,{id:`rack-fans`,className:`text-sm font-semibold`,children:a(`widget.titleFans`)}),p&&!_?.running&&P.jsx(`button`,{type:`button`,onClick:()=>e.select(e.all?[]:d.map(e=>e.id)),className:n(`inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9`,`-mr-3 text-link hover:underline`),children:a(e.all?`rack.selectNone`:`rack.selectAll`)})]}),o&&l&&P.jsxs(`div`,{className:`mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm`,children:[P.jsx(`p`,{className:`min-w-0 text-muted-foreground`,children:S}),l.mode!==`auto`&&P.jsxs(`button`,{type:`button`,onClick:e.backToAuto,disabled:!r||e.busy,className:n(`inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9`,`-mr-3 text-muted-foreground hover:text-foreground`),children:[P.jsx(ee,{className:`h-4 w-4`,"aria-hidden":`true`}),a(`rack.backToAuto`)]})]}),l?.hot&&P.jsxs(`p`,{role:`status`,className:`mb-3 flex items-start gap-1.5 text-sm font-medium text-danger`,children:[P.jsx(c,{className:`mt-0.5 h-4 w-4 shrink-0`,"aria-hidden":`true`}),a(`fanpilot.groupsHot`)]}),m.length>0&&P.jsx(`ul`,{className:`mb-3 space-y-1`,children:m.map((t,n)=>P.jsx(`li`,{children:P.jsx(ue,{group:t,control:e,speed:l?.groups?.[n]?.speed_pct})},t.name))}),P.jsx(`div`,{className:`grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2`,children:p?d.map(n=>P.jsx(ce,{fans:n.fans,readings:t,group:h(n.control),pressed:f.includes(n),onToggle:()=>e.toggle(n.id)},n.id)):x(t).map(n=>P.jsx(ce,{fans:n,readings:t,group:h(null),pressed:b?f.length>0:void 0,onToggle:b?()=>e.toggle(`all`):void 0},n[0]))}),p&&v.length>0&&P.jsx(`p`,{className:`mt-3 text-sm text-muted-foreground`,children:a(`fanpilot.otherFans`,{names:v.join(`, `)})}),!o&&e.moduleOn&&P.jsx(`p`,{className:`mt-3 text-sm text-muted-foreground`,children:a(`rack.noFanControl`)}),_?.running?P.jsx(`div`,{className:`mt-4`,children:P.jsx(w,{detection:_.running,onStop:e.stopDetecting})}):P.jsxs(P.Fragment,{children:[o&&p&&f.length===0&&P.jsx(`p`,{className:`mt-3 text-sm text-muted-foreground`,children:a(`rack.pickFans`)}),o&&s&&!p&&P.jsxs(`div`,{className:`mt-3 space-y-3`,children:[P.jsx(`p`,{className:`text-sm text-muted-foreground`,children:a(g?`fanpilot.oneFan`:s.supported?`fanpilot.groupsIntro`:`rack.oneSpeed`)}),_?.error&&P.jsxs(`p`,{role:`alert`,className:`flex items-start gap-1.5 text-sm text-danger`,children:[P.jsx(c,{className:`mt-0.5 h-4 w-4 shrink-0`,"aria-hidden":`true`}),a(`fanpilot.detectError.${_.error}`)]}),s.supported&&!g&&P.jsxs(`button`,{type:`button`,onClick:e.detect,disabled:!r,title:r?void 0:a(`header.backendDisconnected`),className:n(`inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9`,`border border-border hover:bg-muted`),children:[P.jsx(y,{className:`h-4 w-4`,"aria-hidden":`true`}),a(`fanpilot.detectFans`)]})]})]})]})}function ue({group:e,control:t,speed:r}){let{t:a}=i(),o=t.choices.filter(n=>t.groupOf(n.control)===e).map(e=>e.id),s=t.profiles.find(t=>t.id===String(e.profile_id)),c=o.length===t.chosen.length&&t.chosen.every(e=>o.includes(e.id));return P.jsxs(`button`,{type:`button`,"aria-pressed":c,onClick:()=>c?t.clear():t.select(o),className:n(`flex min-h-(--control-min) w-full items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-left text-sm transition-colors`,c?`border-link bg-link/10`:`border-border hover:bg-muted`),children:[P.jsx(b,{color:e.color}),P.jsxs(`span`,{className:`min-w-0 flex-1`,children:[P.jsx(`span`,{className:`block truncate font-medium`,children:e.name}),P.jsx(`span`,{className:`block break-words text-xs text-muted-foreground`,children:s?`${u(a,s.name)} · ${t.follows(e).join(`, `)}`:a(`fanpilot.fixedSpeed`)})]}),r!==void 0&&P.jsxs(`span`,{className:`shrink-0 font-mono font-semibold tabular-nums`,children:[r,`%`]})]})}function de({control:e,readings:t,online:r,followable:a,folded:o,onFold:s}){let{t:c}=i(),{chosen:l,all:u,separable:d,setting:f,others:p,status:m,busy:h,heat:g}=e,_=u||!d?c(`rack.allFans`):l.flatMap(e=>e.fans).join(`, `),v=P.jsx(`button`,{type:`button`,onClick:e.clear,className:n(ae,`shrink-0 text-muted-foreground hover:text-foreground`,!o&&`-mr-3 -mt-1`),children:c(`common.cancel`)});return l.length===0?P.jsxs(`div`,{className:`flex items-center gap-3 p-4`,children:[P.jsx(`p`,{className:`min-w-0 flex-1 text-sm`,children:c(`rack.pickFansFor`,{name:g.join(`, `)})}),v]}):o?P.jsxs(`div`,{className:`flex items-center gap-3 p-4`,children:[P.jsx(`h3`,{className:`min-w-0 flex-1 truncate text-sm font-semibold`,children:_}),v,P.jsx(`button`,{type:`button`,onClick:()=>s(!1),className:n(ae,`shrink-0 bg-primary text-primary-foreground hover:bg-primary/90`),children:c(`fanpilot.setSpeed`)})]}):P.jsxs(P.Fragment,{children:[P.jsxs(`div`,{className:`min-h-0 space-y-3 overflow-y-auto p-4 pb-3`,children:[P.jsxs(`div`,{className:`flex items-start justify-between gap-3`,children:[P.jsx(`h3`,{className:`min-w-0 pt-1.5 text-sm font-semibold`,children:_}),v]}),P.jsx(S,{group:{name:_,...f},live:m?.current_speed_pct??void 0,profiles:e.profiles,readings:t,online:r,startOpen:!0,onChange:e.setSetting}),a&&g.length===0&&P.jsx(`p`,{className:`text-sm text-muted-foreground`,children:c(`rack.pickProcessor`)}),p&&P.jsxs(`div`,{className:`space-y-2 border-t border-border pt-3`,children:[P.jsx(`h4`,{className:`text-sm font-semibold`,children:c(`rack.otherFans`)}),P.jsx(`p`,{className:`text-sm text-muted-foreground`,children:c(`rack.otherFansHint`)}),P.jsx(S,{group:{name:c(`rack.otherFans`),...p},live:void 0,profiles:e.profiles,readings:t,online:r,onChange:e.setOthers})]})]}),P.jsxs(`div`,{className:`flex shrink-0 items-center justify-between gap-3 border-t border-border px-4 py-3`,children:[P.jsx(`p`,{className:`min-w-0 text-xs text-muted-foreground`,children:u&&`speed`in f?c(`fanpilot.modeManualDesc`):!u&&c(`fanpilot.groupsSafety`)}),P.jsx(`button`,{type:`button`,onClick:async()=>{await e.apply()&&s(!0)},disabled:!r||h,title:r?void 0:c(`header.backendDisconnected`),className:n(ae,`shrink-0 bg-primary px-5 text-primary-foreground hover:bg-primary/90`),children:c(h?`fanpilot.applying`:`fanpilot.apply`)})]})]})}var fe=s()(a(e=>({shown:!1,toggle:()=>e(e=>({shown:!e.shown}))}),{name:`ipmideck-front-bezels`}));function pe({stage:e,anchor:t,className:r,children:i}){let a=N.useRef(null),o=JSON.stringify(t);return N.useEffect(()=>e.track(a.current,JSON.parse(o)),[e,o]),P.jsx(`div`,{ref:a,className:`group/label pointer-events-none invisible absolute left-0 top-0`,children:P.jsx(`div`,{className:n(`absolute w-max`,r),children:i})})}function F({view:e,id:t,name:r,details:i}){let{stage:a,several:o,hoveredUnit:s}=e,c=s===t,l=e.wide&&!o;return P.jsx(pe,{stage:a,anchor:{unit:t,at:l?`side`:`front`},className:n(`-translate-y-1/2`,!l&&`-translate-x-1/2`),children:P.jsxs(`div`,{className:n(`max-w-44 rounded-md border bg-card/90 px-2 py-0.5 text-xs shadow-sm transition-colors group-data-[lines=1]/label:py-0`,c?`border-ring`:o?`hidden`:`border-border group-data-[lines=0]/label:hidden`),children:[P.jsx(`span`,{className:`flex items-center gap-1.5 font-semibold`,children:r}),l&&i&&P.jsx(`span`,{className:`block truncate text-muted-foreground group-data-[lines=0]/label:hidden group-data-[lines=1]/label:hidden`,children:i})]})})}function me({spec:e,partId:t,children:n}){let{t:r}=i(),a=e.parts.find(e=>e.id===t);return a?.kind?P.jsxs(`div`,{className:`space-y-1.5 rounded-lg border border-border bg-card/95 p-3 text-sm shadow-md`,children:[P.jsx(`h3`,{className:`font-semibold`,children:[r(`rack.part.${a.kind}`),a.tag].filter(Boolean).join(` `)}),n,a.specs&&P.jsx(`ul`,{className:`text-xs leading-relaxed text-muted-foreground`,children:a.specs.map(e=>P.jsx(`li`,{children:e},e))})]}):null}var he=`flex overflow-hidden rounded-md border border-border bg-card/95 shadow-sm`;function ge({icon:e,label:t,onClick:n}){return P.jsx(`button`,{type:`button`,onClick:n,"aria-label":t,title:t,className:`inline-flex min-h-(--control-min) min-w-(--control-min) items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:min-h-9 md:min-w-9`,children:P.jsx(e,{className:`h-4 w-4`,"aria-hidden":`true`})})}function I(){let{t:e}=i(),{shown:t,toggle:n}=fe();return P.jsxs(`label`,{className:`flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card/95 pl-2.5 pr-1 text-xs font-medium shadow-sm md:gap-2 md:py-1 md:pr-2`,children:[e(`rack.bezels`),P.jsx(D,{checked:t,onClick:n})]})}function _e({view:e,full:t,label:r,open:a,onBack:o,notes:s,footer:c,className:l,children:u}){let{t:d}=i(),{stage:f,ready:p,failed:m,opening:h,wide:g,bezels:_,holder:y}=e,b=t&&P.jsx(ge,{icon:t.on?j:A,label:d(t.on?`rack.exitFullScreen`:`rack.fullScreen`),onClick:t.toggle}),x=!g&&b;return P.jsxs(`div`,{className:n(`relative shrink-0 overflow-hidden rounded-lg border border-border bg-[radial-gradient(120%_90%_at_50%_40%,var(--color-card),var(--color-background))]`,l),children:[P.jsx(`div`,{ref:y,role:`img`,"aria-label":r,className:`absolute inset-0`}),(!p||h)&&P.jsx(`p`,{role:`status`,className:`pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted-foreground`,children:p?P.jsx(`span`,{className:`rounded-md border border-border bg-card/95 px-3 py-2 shadow-sm`,children:d(`rack.opening`)}):d(m?`rack.no3d`:`rack.preparing`)}),f&&p&&u,a&&P.jsxs(`div`,{className:`pointer-events-none absolute inset-x-2 top-2 flex flex-col items-start gap-2 sm:inset-x-3 sm:top-3 sm:w-52`,children:[P.jsxs(`button`,{type:`button`,onClick:o,className:n(`inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9`,`pointer-events-auto border border-border bg-card/95 shadow-sm hover:bg-muted`),children:[P.jsx(k,{className:`h-4 w-4`,"aria-hidden":`true`}),d(`rack.back`)]}),p&&s]}),p&&(_||x||a&&c)&&P.jsxs(`div`,{className:`pointer-events-none absolute inset-x-2 bottom-2 flex flex-col items-start gap-2 sm:inset-x-3 sm:bottom-3`,children:[(_||x)&&P.jsxs(`div`,{className:`flex w-full items-end *:pointer-events-auto`,children:[_&&P.jsx(I,{}),x&&P.jsx(`div`,{className:n(he,`ml-auto`),children:x})]}),a&&c&&P.jsx(`div`,{className:`w-full`,children:c})]}),f&&p&&P.jsxs(`div`,{className:n(he,`absolute right-2 top-2 sm:bottom-3 sm:right-3 sm:top-auto sm:flex-col`),children:[P.jsx(ge,{icon:M,label:d(`rack.zoomIn`),onClick:()=>f.zoom(.8)}),P.jsx(ge,{icon:te,label:d(`rack.zoomOut`),onClick:()=>f.zoom(1.25)}),P.jsx(ge,{icon:v,label:d(`rack.resetView`),onClick:()=>f.resetView()}),g&&b]})]})}var L={product:null,names:[]},R=[`Product Name`,`Product Part Number`,`Chassis Part Number`,`Board Product`,`Board Part Number`],ve=new Map;function ye(e){let n=ve.get(e);return n||((n=t(`/api/modules/fru/${e}`).then(({sections:t})=>{let n=Object.values(t??{}).flat(),r=e=>n.find(t=>t.field===e&&t.value)?.value??``,i=R.map(r).filter(Boolean);return t||ve.delete(e),{product:r(`Product Name`)||r(`Board Product`)||i[0]||null,names:i}})).catch(()=>ve.delete(e)),ve.set(e,n)),n}var be=1500,xe={fans:4,cpus:2,psus:2};function Se(e){let t=m(e=>e.isEnabled(`fru`)),n=g(e=>e.readings),{chosen:r,hydrated:i,hydrate:a}=O(),[o,s]=N.useState({}),[c,l]=N.useState(!1),u=N.useRef(new Map),d=e.map(e=>e.id).join();N.useEffect(()=>void a(),[a]),N.useEffect(()=>{let e=!1;for(let n of t?d.split(`,`).filter(Boolean):[])ye(n).catch(()=>L).then(t=>{e||s(e=>({...e,[n]:t}))});let n=setTimeout(()=>l(!0),be);return()=>{e=!0,clearTimeout(n)}},[d,t]);let f=JSON.stringify(e.map(({id:e})=>n[e]&&Object.keys(n[e]).length>0?C(n[e]):xe));return N.useMemo(()=>{let e=d.split(`,`).filter(Boolean);if(!c&&(!i||t&&e.some(e=>!(e in o))))return null;let n=JSON.parse(f);return Object.fromEntries(e.map((e,t)=>{let{product:i,names:a}=o[e]??L,s=r[e],c=typeof s==`object`?s:null,l=E(a,s),d=l?null:T(n[t],c?.units);return d&&!u.current.has(d.id)&&u.current.set(d.id,d),[e,{product:c?.name||i,spec:l??u.current.get(d.id),drawn:!!l}]}))},[d,f,o,r,i,t,c])}var Ce=12,we=42;function Te(e,t){let n=0,r=t;return e.map(e=>(e>r&&(n++,r=t),r-=e,{rack:n,unit:r}))}var Ee=e=>(e[e.length-1]?.rack??0)+1;function et(e){let t=e.reduce((e,t)=>e+t,0),n=Ee(Te(e,we)),r=Math.max(Ce,Math.ceil(t/n));for(;Ee(Te(e,r))>n;)r++;let i=Te(e,r),a=Array.from({length:n},(t,n)=>{let a=new Set(i.flatMap((t,r)=>t.rack===n?Array.from({length:e[r]},(e,n)=>t.unit+n):[]));return Array.from({length:r},(e,t)=>t).filter(e=>!a.has(e))});return{units:r,racks:n,places:i,empty:a}}var tt=1e3,nt=1001,rt=1002,it=1003,at=1004,ot=1005,st=1006,ct=1007,lt=1008,ut=1009,dt=1010,ft=1011,pt=1012,mt=1013,ht=1014,gt=1015,_t=1016,vt=1017,yt=1018,bt=1020,xt=35902,St=1021,Ct=1022,wt=1023,Tt=1024,Et=1025,en=1026,tn=1027,nn=1028,rn=1029,an=1030,on=1031,sn=1033,cn=33776,ln=33777,un=33778,dn=33779,fn=35840,pn=35841,mn=35842,hn=35843,gn=36196,_n=37492,vn=37496,yn=37808,bn=37809,xn=37810,Sn=37811,Cn=37812,wn=37813,Tn=37814,En=37815,er=37816,tr=37817,nr=37818,rr=37819,ir=37820,ar=37821,or=36492,sr=36494,cr=36495,lr=36283,ur=36284,dr=36285,fr=36286,pr=2300,mr=2301,hr=2302,gr=2400,_r=2401,vr=2402,yr=3200,br=3201,xr=`srgb`,Sr=`srgb-linear`,Cr=`linear`,wr=`srgb`,Tr=7680,Er=35044,ei=35048,ti=2e3,ni=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},ri=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ii=Math.PI/180,ai=180/Math.PI;function oi(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(ri[e&255]+ri[e>>8&255]+ri[e>>16&255]+ri[e>>24&255]+`-`+ri[t&255]+ri[t>>8&255]+`-`+ri[t>>16&15|64]+ri[t>>24&255]+`-`+ri[n&63|128]+ri[n>>8&255]+`-`+ri[n>>16&255]+ri[n>>24&255]+ri[r&255]+ri[r>>8&255]+ri[r>>16&255]+ri[r>>24&255]).toLowerCase()}function si(e,t,n){return Math.max(t,Math.min(n,e))}function ci(e,t){return(e%t+t)%t}function li(e,t,n){return(1-n)*e+n*t}function ui(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function di(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var z=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(si(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},B=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(fi.makeScale(e,t)),this}rotate(e){return this.premultiply(fi.makeRotation(-e)),this}translate(e,t){return this.premultiply(fi.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},fi=new B;function pi(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function mi(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function hi(){let e=mi(`canvas`);return e.style.display=`block`,e}var gi={};function _i(e){e in gi||(gi[e]=!0,console.warn(e))}function vi(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}function yi(e){let t=e.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function bi(e){let t=e.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var V={enabled:!0,workingColorSpace:Sr,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=xi(e.r),e.g=xi(e.g),e.b=xi(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Si(e.r),e.g=Si(e.g),e.b=Si(e.b))),e},fromWorkingColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Cr:this.spaces[e].transfer},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}};function xi(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Si(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Ci=[.64,.33,.3,.6,.15,.06],wi=[.2126,.7152,.0722],Ti=[.3127,.329],Ei=new B().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ea=new B().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);V.define({[Sr]:{primaries:Ci,whitePoint:Ti,transfer:Cr,toXYZ:Ei,fromXYZ:ea,luminanceCoefficients:wi,workingColorSpaceConfig:{unpackColorSpace:xr},outputColorSpaceConfig:{drawingBufferColorSpace:xr}},[xr]:{primaries:Ci,whitePoint:Ti,transfer:wr,toXYZ:Ei,fromXYZ:ea,luminanceCoefficients:wi,outputColorSpaceConfig:{drawingBufferColorSpace:xr}}});var ta,na=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{ta===void 0&&(ta=mi(`canvas`)),ta.width=e.width,ta.height=e.height;let n=ta.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=ta}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=mi(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=xi(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(xi(t[e]/255)*255):t[e]=xi(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ra=0,ia=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ra++}),this.uuid=oi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(aa(r[t].image)):e.push(aa(r[t]))}else e=aa(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function aa(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?na.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var oa=0,sa=class e extends ni{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=nt,i=nt,a=st,o=lt,s=wt,c=ut,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:oa++}),this.uuid=oi(),this.name=``,this.source=new ia(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new z(0,0),this.repeat=new z(1,1),this.center=new z(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new B,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case tt:e.x-=Math.floor(e.x);break;case nt:e.x=e.x<0?0:1;break;case rt:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case tt:e.y-=Math.floor(e.y);break;case nt:e.y=e.y<0?0:1;break;case rt:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};sa.DEFAULT_IMAGE=null,sa.DEFAULT_MAPPING=300,sa.DEFAULT_ANISOTROPY=1;var ca=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},la=class extends ni{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new ca(0,0,e,t),this.scissorTest=!1,this.viewport=new ca(0,0,e,t);let r={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:st,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let i=new sa(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);i.flipY=!1,i.generateMipmaps=n.generateMipmaps,i.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let e=0;e<a;e++)this.textures[e]=i.clone(),this.textures[e].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++)this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new ia(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},ua=class extends la{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},da=class extends sa{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=it,this.minFilter=it,this.wrapR=nt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},fa=class extends sa{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=it,this.minFilter=it,this.wrapR=nt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pa=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(si(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ha.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ha.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ma.copy(this).projectOnVector(e),this.sub(ma)}reflect(e){return this.sub(ma.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(si(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ma=new H,ha=new pa,ga=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(va.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(va.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=va.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,va):va.fromBufferAttribute(r,t),va.applyMatrix4(e.matrixWorld),this.expandByPoint(va);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ya.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ya.copy(e.boundingBox)),ya.applyMatrix4(e.matrixWorld),this.union(ya)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,va),va.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ea),eo.subVectors(this.max,Ea),ba.subVectors(e.a,Ea),xa.subVectors(e.b,Ea),Sa.subVectors(e.c,Ea),Ca.subVectors(xa,ba),wa.subVectors(Sa,xa),Ta.subVectors(ba,Sa);let t=[0,-Ca.z,Ca.y,0,-wa.z,wa.y,0,-Ta.z,Ta.y,Ca.z,0,-Ca.x,wa.z,0,-wa.x,Ta.z,0,-Ta.x,-Ca.y,Ca.x,0,-wa.y,wa.x,0,-Ta.y,Ta.x,0];return!ro(t,ba,xa,Sa,eo)||(t=[1,0,0,0,1,0,0,0,1],!ro(t,ba,xa,Sa,eo))?!1:(to.crossVectors(Ca,wa),t=[to.x,to.y,to.z],ro(t,ba,xa,Sa,eo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,va).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(va).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(_a[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_a[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_a[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_a[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_a[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_a[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_a[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_a[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_a)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},_a=[new H,new H,new H,new H,new H,new H,new H,new H],va=new H,ya=new ga,ba=new H,xa=new H,Sa=new H,Ca=new H,wa=new H,Ta=new H,Ea=new H,eo=new H,to=new H,no=new H;function ro(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){no.fromArray(e,a);let o=i.x*Math.abs(no.x)+i.y*Math.abs(no.y)+i.z*Math.abs(no.z),s=t.dot(no),c=n.dot(no),l=r.dot(no);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var io=new ga,ao=new H,oo=new H,so=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?io.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ao.subVectors(e,this.center);let t=ao.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ao,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(oo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ao.copy(e.center).add(oo)),this.expandByPoint(ao.copy(e.center).sub(oo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},co=new H,lo=new H,uo=new H,fo=new H,po=new H,mo=new H,ho=new H,go=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,co)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=co.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(co.copy(this.origin).addScaledVector(this.direction,t),co.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){lo.copy(e).add(t).multiplyScalar(.5),uo.copy(t).sub(e).normalize(),fo.copy(this.origin).sub(lo);let i=e.distanceTo(t)*.5,a=-this.direction.dot(uo),o=fo.dot(this.direction),s=-fo.dot(uo),c=fo.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(lo).addScaledVector(uo,d),f}intersectSphere(e,t){co.subVectors(e.center,this.origin);let n=co.dot(this.direction),r=co.dot(co)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,co)!==null}intersectTriangle(e,t,n,r,i){po.subVectors(t,e),mo.subVectors(n,e),ho.crossVectors(po,mo);let a=this.direction.dot(ho),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;fo.subVectors(this.origin,e);let s=o*this.direction.dot(mo.crossVectors(fo,mo));if(s<0)return null;let c=o*this.direction.dot(po.cross(fo));if(c<0||s+c>a)return null;let l=-o*fo.dot(ho);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},U=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/_o.setFromMatrixColumn(e,0).length(),i=1/_o.setFromMatrixColumn(e,1).length(),a=1/_o.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(yo,e,bo)}lookAt(e,t,n){let r=this.elements;return Co.subVectors(e,t),Co.lengthSq()===0&&(Co.z=1),Co.normalize(),xo.crossVectors(n,Co),xo.lengthSq()===0&&(Math.abs(n.z)===1?Co.x+=1e-4:Co.z+=1e-4,Co.normalize(),xo.crossVectors(n,Co)),xo.normalize(),So.crossVectors(Co,xo),r[0]=xo.x,r[4]=So.x,r[8]=Co.x,r[1]=xo.y,r[5]=So.y,r[9]=Co.y,r[2]=xo.z,r[6]=So.z,r[10]=Co.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],N=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*N,i[12]=a*w+o*O+s*ee+c*P,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*N,i[13]=l*w+u*O+d*ee+f*P,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*N,i[14]=p*w+m*O+h*ee+g*P,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*N,i[15]=_*w+v*O+y*ee+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=_o.set(r[0],r[1],r[2]).length(),a=_o.set(r[4],r[5],r[6]).length(),o=_o.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],vo.copy(this);let s=1/i,c=1/a,l=1/o;return vo.elements[0]*=s,vo.elements[1]*=s,vo.elements[2]*=s,vo.elements[4]*=c,vo.elements[5]*=c,vo.elements[6]*=c,vo.elements[8]*=l,vo.elements[9]*=l,vo.elements[10]*=l,t.setFromRotationMatrix(vo),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=ti){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=ti){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},_o=new H,vo=new U,yo=new H(0,0,0),bo=new H(1,1,1),xo=new H,So=new H,Co=new H,wo=new U,To=new pa,Eo=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(si(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-si(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(si(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-si(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(si(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-si(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return wo.makeRotationFromQuaternion(e),this.setFromRotationMatrix(wo,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return To.setFromEuler(this),this.setFromQuaternion(To,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Eo.DEFAULT_ORDER=`XYZ`;var es=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ts=0,ns=new H,rs=new pa,is=new U,as=new H,os=new H,ss=new H,cs=new pa,ls=new H(1,0,0),us=new H(0,1,0),ds=new H(0,0,1),fs={type:`added`},ps={type:`removed`},ms={type:`childadded`,child:null},hs={type:`childremoved`,child:null},gs=class e extends ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ts++}),this.uuid=oi(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new H,n=new Eo,r=new pa,i=new H(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new U},normalMatrix:{value:new B}}),this.matrix=new U,this.matrixWorld=new U,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new es,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return rs.setFromAxisAngle(e,t),this.quaternion.multiply(rs),this}rotateOnWorldAxis(e,t){return rs.setFromAxisAngle(e,t),this.quaternion.premultiply(rs),this}rotateX(e){return this.rotateOnAxis(ls,e)}rotateY(e){return this.rotateOnAxis(us,e)}rotateZ(e){return this.rotateOnAxis(ds,e)}translateOnAxis(e,t){return ns.copy(e).applyQuaternion(this.quaternion),this.position.add(ns.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ls,e)}translateY(e){return this.translateOnAxis(us,e)}translateZ(e){return this.translateOnAxis(ds,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(is.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?as.copy(e):as.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),os.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?is.lookAt(os,as,this.up):is.lookAt(as,os,this.up),this.quaternion.setFromRotationMatrix(is),r&&(is.extractRotation(r.matrixWorld),rs.setFromRotationMatrix(is),this.quaternion.premultiply(rs.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(fs),ms.child=e,this.dispatchEvent(ms),ms.child=null):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ps),hs.child=e,this.dispatchEvent(hs),hs.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),is.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),is.multiply(e.parent.matrixWorld)),e.applyMatrix4(is),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(fs),ms.child=e,this.dispatchEvent(ms),ms.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(os,e,ss),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(os,cs,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};gs.DEFAULT_UP=new H(0,1,0),gs.DEFAULT_MATRIX_AUTO_UPDATE=!0,gs.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _s=new H,vs=new H,ys=new H,bs=new H,xs=new H,Ss=new H,Cs=new H,ws=new H,Ts=new H,Es=new H,ec=new ca,tc=new ca,nc=new ca,rc=class e{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),_s.subVectors(e,t),r.cross(_s);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){_s.subVectors(r,t),vs.subVectors(n,t),ys.subVectors(e,t);let a=_s.dot(_s),o=_s.dot(vs),s=_s.dot(ys),c=vs.dot(vs),l=vs.dot(ys),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,bs)!==null&&bs.x>=0&&bs.y>=0&&bs.x+bs.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,bs)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,bs.x),s.addScaledVector(a,bs.y),s.addScaledVector(o,bs.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ec.setScalar(0),tc.setScalar(0),nc.setScalar(0),ec.fromBufferAttribute(e,t),tc.fromBufferAttribute(e,n),nc.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ec,i.x),a.addScaledVector(tc,i.y),a.addScaledVector(nc,i.z),a}static isFrontFacing(e,t,n,r){return _s.subVectors(n,t),vs.subVectors(e,t),_s.cross(vs).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _s.subVectors(this.c,this.b),vs.subVectors(this.a,this.b),_s.cross(vs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;xs.subVectors(r,n),Ss.subVectors(i,n),ws.subVectors(e,n);let s=xs.dot(ws),c=Ss.dot(ws);if(s<=0&&c<=0)return t.copy(n);Ts.subVectors(e,r);let l=xs.dot(Ts),u=Ss.dot(Ts);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(xs,a);Es.subVectors(e,i);let f=xs.dot(Es),p=Ss.dot(Es);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ss,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Cs.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Cs,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(xs,a).addScaledVector(Ss,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ic={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ac={h:0,s:0,l:0},oc={h:0,s:0,l:0};function sc(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var W=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=xr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,V.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=V.workingColorSpace){return this.r=e,this.g=t,this.b=n,V.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=V.workingColorSpace){if(e=ci(e,1),t=si(t,0,1),n=si(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=sc(i,r,e+1/3),this.g=sc(i,r,e),this.b=sc(i,r,e-1/3)}return V.toWorkingColorSpace(this,r),this}setStyle(e,t=xr){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=xr){let n=ic[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=xi(e.r),this.g=xi(e.g),this.b=xi(e.b),this}copyLinearToSRGB(e){return this.r=Si(e.r),this.g=Si(e.g),this.b=Si(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=xr){return V.fromWorkingColorSpace(cc.copy(this),e),Math.round(si(cc.r*255,0,255))*65536+Math.round(si(cc.g*255,0,255))*256+Math.round(si(cc.b*255,0,255))}getHexString(e=xr){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=V.workingColorSpace){V.fromWorkingColorSpace(cc.copy(this),t);let n=cc.r,r=cc.g,i=cc.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=V.workingColorSpace){return V.fromWorkingColorSpace(cc.copy(this),t),e.r=cc.r,e.g=cc.g,e.b=cc.b,e}getStyle(e=xr){V.fromWorkingColorSpace(cc.copy(this),e);let t=cc.r,n=cc.g,r=cc.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ac),this.setHSL(ac.h+e,ac.s+t,ac.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ac),e.getHSL(oc);let n=li(ac.h,oc.h,t),r=li(ac.s,oc.s,t),i=li(ac.l,oc.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},cc=new W;W.NAMES=ic;var lc=0,uc=class extends ni{static get type(){return`Material`}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lc++}),this.uuid=oi(),this.name=``,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new W(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Tr,this.stencilZFail=Tr,this.stencilZPass=Tr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn(`Material: onBuild() has been removed.`)}},dc=class extends uc{static get type(){return`MeshBasicMaterial`}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new W(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Eo,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},fc=new H,pc=new z,mc=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Er,this.updateRanges=[],this.gpuType=gt,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)pc.fromBufferAttribute(this,t),pc.applyMatrix3(e),this.setXY(t,pc.x,pc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.applyMatrix3(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.applyMatrix4(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.applyNormalMatrix(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.transformDirection(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ui(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=di(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ui(t,this.array)),t}setX(e,t){return this.normalized&&(t=di(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ui(t,this.array)),t}setY(e,t){return this.normalized&&(t=di(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ui(t,this.array)),t}setZ(e,t){return this.normalized&&(t=di(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ui(t,this.array)),t}setW(e,t){return this.normalized&&(t=di(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=di(t,this.array),n=di(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=di(t,this.array),n=di(n,this.array),r=di(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=di(t,this.array),n=di(n,this.array),r=di(r,this.array),i=di(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},hc=class extends mc{constructor(e,t,n){super(new Uint16Array(e),t,n)}},gc=class extends mc{constructor(e,t,n){super(new Uint32Array(e),t,n)}},_c=class extends mc{constructor(e,t,n){super(new Float32Array(e),t,n)}},vc=0,yc=new U,bc=new gs,xc=new H,Sc=new ga,Cc=new ga,wc=new H,Tc=class e extends ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:vc++}),this.uuid=oi(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(pi(e)?gc:hc)(e,1):e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new B().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return yc.makeRotationFromQuaternion(e),this.applyMatrix4(yc),this}rotateX(e){return yc.makeRotationX(e),this.applyMatrix4(yc),this}rotateY(e){return yc.makeRotationY(e),this.applyMatrix4(yc),this}rotateZ(e){return yc.makeRotationZ(e),this.applyMatrix4(yc),this}translate(e,t,n){return yc.makeTranslation(e,t,n),this.applyMatrix4(yc),this}scale(e,t,n){return yc.makeScale(e,t,n),this.applyMatrix4(yc),this}lookAt(e){return bc.lookAt(e),bc.updateMatrix(),this.applyMatrix4(bc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(xc).negate(),this.translate(xc.x,xc.y,xc.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new _c(t,3))}else{for(let n=0,r=t.count;n<r;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn(`THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ga);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Sc.setFromBufferAttribute(n),this.morphTargetsRelative?(wc.addVectors(this.boundingBox.min,Sc.min),this.boundingBox.expandByPoint(wc),wc.addVectors(this.boundingBox.max,Sc.max),this.boundingBox.expandByPoint(wc)):(this.boundingBox.expandByPoint(Sc.min),this.boundingBox.expandByPoint(Sc.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new so);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new H,1/0);else if(e){let n=this.boundingSphere.center;if(Sc.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Cc.setFromBufferAttribute(n),this.morphTargetsRelative?(wc.addVectors(Sc.min,Cc.min),Sc.expandByPoint(wc),wc.addVectors(Sc.max,Cc.max),Sc.expandByPoint(wc)):(Sc.expandByPoint(Cc.min),Sc.expandByPoint(Cc.max))}Sc.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)wc.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(wc));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)wc.fromBufferAttribute(a,t),o&&(xc.fromBufferAttribute(e,t),wc.add(xc)),r=Math.max(r,n.distanceToSquared(wc))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new mc(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new H,s[e]=new H;let c=new H,l=new H,u=new H,d=new z,f=new z,p=new z,m=new H,h=new H;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new H,y=new H,b=new H,x=new H;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new mc(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new H,i=new H,a=new H,o=new H,s=new H,c=new H,l=new H,u=new H;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)wc.fromBufferAttribute(e,t),wc.normalize(),e.setXYZ(t,wc.x,wc.y,wc.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new mc(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},Ec=new U,el=new go,tl=new so,nl=new H,rl=new H,il=new H,al=new H,ol=new H,sl=new H,cl=new H,ll=new H,ul=class extends gs{constructor(e=new Tc,t=new dc){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){sl.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(ol.fromBufferAttribute(s,e),a?sl.addScaledVector(ol,r):sl.addScaledVector(ol.sub(t),r))}t.add(sl)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),tl.copy(n.boundingSphere),tl.applyMatrix4(i),el.copy(e.ray).recast(e.near),tl.containsPoint(el.origin)===!1&&(el.intersectSphere(tl,nl)===null||el.origin.distanceToSquared(nl)>(e.far-e.near)**2)||(Ec.copy(i).invert(),el.copy(e.ray).applyMatrix4(Ec),(n.boundingBox===null||el.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,el)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=fl(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=fl(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=fl(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=fl(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function dl(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;ll.copy(s),ll.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(ll);return c<n.near||c>n.far?null:{distance:c,point:ll.clone(),object:e}}function fl(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,rl),e.getVertexPosition(c,il),e.getVertexPosition(l,al);let u=dl(e,t,n,r,rl,il,al,cl);if(u){let e=new H;rc.getBarycoord(cl,rl,il,al,e),i&&(u.uv=rc.getInterpolatedAttribute(i,s,c,l,e,new z)),a&&(u.uv1=rc.getInterpolatedAttribute(a,s,c,l,e,new z)),o&&(u.normal=rc.getInterpolatedAttribute(o,s,c,l,e,new H),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new H,materialIndex:0};rc.getNormal(rl,il,al,t.normal),u.face=t,u.barycoord=e}return u}var pl=class e extends Tc{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new _c(c,3)),this.setAttribute(`normal`,new _c(l,3)),this.setAttribute(`uv`,new _c(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new H;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ml(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function hl(e){let t={};for(let n=0;n<e.length;n++){let r=ml(e[n]);for(let e in r)t[e]=r[e]}return t}function gl(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function _l(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:V.workingColorSpace}var vl={clone:ml,merge:hl},yl=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,bl=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,xl=class extends uc{static get type(){return`ShaderMaterial`}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=yl,this.fragmentShader=bl,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ml(e.uniforms),this.uniformsGroups=gl(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Sl=class extends gs{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new U,this.projectionMatrix=new U,this.projectionMatrixInverse=new U,this.coordinateSystem=ti}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Cl=new H,wl=new z,Tl=new z,El=class extends Sl{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ai*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ii*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ai*2*Math.atan(Math.tan(ii*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Cl.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Cl.x,Cl.y).multiplyScalar(-e/Cl.z),Cl.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Cl.x,Cl.y).multiplyScalar(-e/Cl.z)}getViewSize(e,t){return this.getViewBounds(e,wl,Tl),t.subVectors(Tl,wl)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ii*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},eu=-90,tu=1,nu=class extends gs{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new El(eu,tu,e,t);r.layers=this.layers,this.add(r);let i=new El(eu,tu,e,t);i.layers=this.layers,this.add(i);let a=new El(eu,tu,e,t);a.layers=this.layers,this.add(a);let o=new El(eu,tu,e,t);o.layers=this.layers,this.add(o);let s=new El(eu,tu,e,t);s.layers=this.layers,this.add(s);let c=new El(eu,tu,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ru=class extends sa{constructor(e,t,n,r,i,a,o,s,c,l){e=e===void 0?[]:e,t=t===void 0?301:t,super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},iu=class extends ua{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ru(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter===void 0?st:t.minFilter}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new pl(5,5,5),i=new xl({name:`CubemapFromEquirect`,uniforms:ml(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new ul(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=st),new nu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},au=new H,ou=new H,su=new B,cu=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=au.subVectors(n,t).cross(ou.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(au),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||su.getNormalMatrix(e),r=this.coplanarPoint(au).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},lu=new so,uu=new H,du=class{constructor(e=new cu,t=new cu,n=new cu,r=new cu,i=new cu,a=new cu){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ti){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],g=r[12],_=r[13],v=r[14],y=r[15];if(n[0].setComponents(s-i,d-c,h-f,y-g).normalize(),n[1].setComponents(s+i,d+c,h+f,y+g).normalize(),n[2].setComponents(s+a,d+l,h+p,y+_).normalize(),n[3].setComponents(s-a,d-l,h-p,y-_).normalize(),n[4].setComponents(s-o,d-u,h-m,y-v).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,y+v).normalize();else if(t===2001)n[5].setComponents(o,u,m,v).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),lu.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),lu.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(lu)}intersectsSprite(e){return lu.center.set(0,0,0),lu.radius=.7071067811865476,lu.applyMatrix4(e.matrixWorld),this.intersectsSphere(lu)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(uu.x=r.normal.x>0?e.max.x:e.min.x,uu.y=r.normal.y>0?e.max.y:e.min.y,uu.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(uu)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function fu(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function pu(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var mu=class e extends Tc{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new _c(p,3)),this.setAttribute(`normal`,new _c(m,3)),this.setAttribute(`uv`,new _c(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},G={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},K={common:{diffuse:{value:new W(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new B}},envmap:{envMap:{value:null},envMapRotation:{value:new B},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new B}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new B}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new B},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new B},normalScale:{value:new z(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new B},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new B}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new B}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new B}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new W(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new W(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0},uvTransform:{value:new B}},sprite:{diffuse:{value:new W(0xffffff)},opacity:{value:1},center:{value:new z(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}}},hu={basic:{uniforms:hl([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.fog]),vertexShader:G.meshbasic_vert,fragmentShader:G.meshbasic_frag},lambert:{uniforms:hl([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new W(0)}}]),vertexShader:G.meshlambert_vert,fragmentShader:G.meshlambert_frag},phong:{uniforms:hl([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new W(0)},specular:{value:new W(1118481)},shininess:{value:30}}]),vertexShader:G.meshphong_vert,fragmentShader:G.meshphong_frag},standard:{uniforms:hl([K.common,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.roughnessmap,K.metalnessmap,K.fog,K.lights,{emissive:{value:new W(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:G.meshphysical_vert,fragmentShader:G.meshphysical_frag},toon:{uniforms:hl([K.common,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.gradientmap,K.fog,K.lights,{emissive:{value:new W(0)}}]),vertexShader:G.meshtoon_vert,fragmentShader:G.meshtoon_frag},matcap:{uniforms:hl([K.common,K.bumpmap,K.normalmap,K.displacementmap,K.fog,{matcap:{value:null}}]),vertexShader:G.meshmatcap_vert,fragmentShader:G.meshmatcap_frag},points:{uniforms:hl([K.points,K.fog]),vertexShader:G.points_vert,fragmentShader:G.points_frag},dashed:{uniforms:hl([K.common,K.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:G.linedashed_vert,fragmentShader:G.linedashed_frag},depth:{uniforms:hl([K.common,K.displacementmap]),vertexShader:G.depth_vert,fragmentShader:G.depth_frag},normal:{uniforms:hl([K.common,K.bumpmap,K.normalmap,K.displacementmap,{opacity:{value:1}}]),vertexShader:G.meshnormal_vert,fragmentShader:G.meshnormal_frag},sprite:{uniforms:hl([K.sprite,K.fog]),vertexShader:G.sprite_vert,fragmentShader:G.sprite_frag},background:{uniforms:{uvTransform:{value:new B},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:G.background_vert,fragmentShader:G.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new B}},vertexShader:G.backgroundCube_vert,fragmentShader:G.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:G.cube_vert,fragmentShader:G.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:G.equirect_vert,fragmentShader:G.equirect_frag},distanceRGBA:{uniforms:hl([K.common,K.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:G.distanceRGBA_vert,fragmentShader:G.distanceRGBA_frag},shadow:{uniforms:hl([K.lights,K.fog,{color:{value:new W(0)},opacity:{value:1}}]),vertexShader:G.shadow_vert,fragmentShader:G.shadow_frag}};hu.physical={uniforms:hl([hu.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new B},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new B},clearcoatNormalScale:{value:new z(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new B},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new B},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new B},sheen:{value:0},sheenColor:{value:new W(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new B},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new B},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new B},transmissionSamplerSize:{value:new z},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new B},attenuationDistance:{value:0},attenuationColor:{value:new W(0)},specularColor:{value:new W(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new B},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new B},anisotropyVector:{value:new z},anisotropyMap:{value:null},anisotropyMapTransform:{value:new B}}]),vertexShader:G.meshphysical_vert,fragmentShader:G.meshphysical_frag};var gu={r:0,b:0,g:0},_u=new Eo,vu=new U;function yu(e,t,n,r,i,a,o){let s=new W(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t,n){t.getRGB(gu,_l(e)),r.buffers.color.setClear(gu.r,gu.g,gu.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:function(t){let n=!1,i=m(t);i===null?h(s,c):i&&i.isColor&&(h(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new ul(new pl(1,1,1),new xl({name:`BackgroundCubeMaterial`,uniforms:ml(hu.backgroundCube.uniforms),vertexShader:hu.backgroundCube.vertexShader,fragmentShader:hu.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),_u.copy(n.backgroundRotation),_u.x*=-1,_u.y*=-1,_u.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(_u.y*=-1,_u.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(vu.makeRotationFromEuler(_u)),u.material.toneMapped=V.getTransfer(r.colorSpace)!==wr,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new ul(new mu(2,2),new xl({name:`BackgroundMaterial`,uniforms:ml(hu.background.uniforms),vertexShader:hu.background.vertexShader,fragmentShader:hu.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=V.getTransfer(r.colorSpace)!==wr,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))}}}function bu(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function xu(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function Su(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reverseDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reverseDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function Cu(e){let t=this,n=null,r=0,i=!1,a=!1,o=new cu,s=new B,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function wu(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new iu(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var Tu=class extends Sl{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Eu=4,ed=[.125,.215,.35,.446,.526,.582],td=20,nd=new Tu,rd=new W,id=null,ad=0,od=0,sd=!1,cd=(1+Math.sqrt(5))/2,ld=1/cd,ud=[new H(-cd,ld,0),new H(cd,ld,0),new H(-ld,0,cd),new H(ld,0,cd),new H(0,cd,-ld),new H(0,cd,ld),new H(-1,1,-1),new H(1,1,-1),new H(-1,1,1),new H(1,1,1)],dd=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){id=this._renderer.getRenderTarget(),ad=this._renderer.getActiveCubeFace(),od=this._renderer.getActiveMipmapLevel(),sd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let i=this._allocateTargets();return i.depthBuffer=!0,this._sceneToCubeUV(e,n,r,i),t>0&&this._blur(i,0,0,t),this._applyPMREM(i),this._cleanup(i),i}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_d(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(id,ad,od),this._renderer.xr.enabled=sd,e.scissorTest=!1,md(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),id=this._renderer.getRenderTarget(),ad=this._renderer.getActiveCubeFace(),od=this._renderer.getActiveMipmapLevel(),sd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:st,minFilter:st,generateMipmaps:!1,type:_t,format:wt,colorSpace:Sr,depthBuffer:!1},r=pd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pd(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=fd(r)),this._blurMaterial=hd(r,e,t)}return r}_compileMaterial(e){let t=new ul(this._lodPlanes[0],e);this._renderer.compile(t,nd)}_sceneToCubeUV(e,t,n,r){let i=new El(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],s=this._renderer,c=s.autoClear,l=s.toneMapping;s.getClearColor(rd),s.toneMapping=0,s.autoClear=!1;let u=new dc({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),d=new ul(new pl,u),f=!1,p=e.background;p?p.isColor&&(u.color.copy(p),e.background=null,f=!0):(u.color.copy(rd),f=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(i.up.set(0,a[t],0),i.lookAt(o[t],0,0)):n===1?(i.up.set(0,0,a[t]),i.lookAt(0,o[t],0)):(i.up.set(0,a[t],0),i.lookAt(0,0,o[t]));let c=this._cubeSize;md(r,n*c,t>2?c:0,c,c),s.setRenderTarget(r),f&&s.render(d,i),s.render(e,i)}d.geometry.dispose(),d.material.dispose(),s.toneMapping=l,s.autoClear=c,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=_d()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=gd());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new ul(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;md(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,nd)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=ud[(r-t-1)%ud.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new ul(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):td;m>td&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${td}`);let h=[],g=0;for(let e=0;e<td;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];md(t,3*v*(r>_-Eu?r-_+Eu:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,nd)}};function fd(e){let t=[],n=[],r=[],i=e,a=e-Eu+1+ed.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-Eu?s=ed[o-e+Eu-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new Tc;h.setAttribute(`position`,new mc(f,3)),h.setAttribute(`uv`,new mc(p,2)),h.setAttribute(`faceIndex`,new mc(m,1)),t.push(h),i>Eu&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function pd(e,t,n){let r=new ua(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function md(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function hd(e,t,n){let r=new Float32Array(td),i=new H(0,1,0);return new xl({name:`SphericalGaussianBlur`,defines:{n:td,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:vd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function gd(){return new xl({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:vd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function _d(){return new xl({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:vd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function vd(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function yd(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new dd(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new dd(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function bd(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&_i(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function xd(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);for(let e in s.morphAttributes){let n=s.morphAttributes[e];for(let e=0,r=n.length;e<r;e++)t.remove(n[e])}s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(pi(n)?gc:hc)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER);let i=n.morphAttributes;for(let n in i){let r=i[n];for(let n=0,i=r.length;n<i;n++)t.update(r[n],e.ARRAY_BUFFER)}},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function Sd(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function Cd(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function wd(e,t,n){let r=new WeakMap,i=new ca;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new da(h,p,m,u);g.type=gt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new z(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function Td(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var Ed=class extends sa{constructor(e,t,n,r,i,a,o,s,c,l=en){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);n===void 0&&l===1026&&(n=ht),n===void 0&&l===1027&&(n=bt),super(null,r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o===void 0?it:o,this.minFilter=s===void 0?it:s,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ef=new sa,tf=new Ed(1,1),nf=new da,rf=new fa,af=new ru,of=[],sf=[],cf=new Float32Array(16),lf=new Float32Array(9),uf=new Float32Array(4);function df(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=of[i];if(a===void 0&&(a=new Float32Array(i),of[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ff(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function pf(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function mf(e,t){let n=sf[t];n===void 0&&(n=new Int32Array(t),sf[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function hf(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function gf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ff(n,t))return;e.uniform2fv(this.addr,t),pf(n,t)}}function _f(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ff(n,t))return;e.uniform3fv(this.addr,t),pf(n,t)}}function vf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ff(n,t))return;e.uniform4fv(this.addr,t),pf(n,t)}}function yf(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ff(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),pf(n,t)}else{if(ff(n,r))return;uf.set(r),e.uniformMatrix2fv(this.addr,!1,uf),pf(n,r)}}function bf(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ff(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),pf(n,t)}else{if(ff(n,r))return;lf.set(r),e.uniformMatrix3fv(this.addr,!1,lf),pf(n,r)}}function xf(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ff(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),pf(n,t)}else{if(ff(n,r))return;cf.set(r),e.uniformMatrix4fv(this.addr,!1,cf),pf(n,r)}}function Sf(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Cf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ff(n,t))return;e.uniform2iv(this.addr,t),pf(n,t)}}function wf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ff(n,t))return;e.uniform3iv(this.addr,t),pf(n,t)}}function Tf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ff(n,t))return;e.uniform4iv(this.addr,t),pf(n,t)}}function Ef(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function ep(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ff(n,t))return;e.uniform2uiv(this.addr,t),pf(n,t)}}function tp(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ff(n,t))return;e.uniform3uiv(this.addr,t),pf(n,t)}}function np(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ff(n,t))return;e.uniform4uiv(this.addr,t),pf(n,t)}}function rp(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(tf.compareFunction=515,a=tf):a=ef,n.setTexture2D(t||a,i)}function ip(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||rf,i)}function ap(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||af,i)}function op(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||nf,i)}function sp(e){switch(e){case 5126:return hf;case 35664:return gf;case 35665:return _f;case 35666:return vf;case 35674:return yf;case 35675:return bf;case 35676:return xf;case 5124:case 35670:return Sf;case 35667:case 35671:return Cf;case 35668:case 35672:return wf;case 35669:case 35673:return Tf;case 5125:return Ef;case 36294:return ep;case 36295:return tp;case 36296:return np;case 35678:case 36198:case 36298:case 36306:case 35682:return rp;case 35679:case 36299:case 36307:return ip;case 35680:case 36300:case 36308:case 36293:return ap;case 36289:case 36303:case 36311:case 36292:return op}}function cp(e,t){e.uniform1fv(this.addr,t)}function lp(e,t){let n=df(t,this.size,2);e.uniform2fv(this.addr,n)}function up(e,t){let n=df(t,this.size,3);e.uniform3fv(this.addr,n)}function dp(e,t){let n=df(t,this.size,4);e.uniform4fv(this.addr,n)}function fp(e,t){let n=df(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function pp(e,t){let n=df(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function mp(e,t){let n=df(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function hp(e,t){e.uniform1iv(this.addr,t)}function gp(e,t){e.uniform2iv(this.addr,t)}function _p(e,t){e.uniform3iv(this.addr,t)}function vp(e,t){e.uniform4iv(this.addr,t)}function yp(e,t){e.uniform1uiv(this.addr,t)}function bp(e,t){e.uniform2uiv(this.addr,t)}function xp(e,t){e.uniform3uiv(this.addr,t)}function Sp(e,t){e.uniform4uiv(this.addr,t)}function Cp(e,t,n){let r=this.cache,i=t.length,a=mf(n,i);ff(r,a)||(e.uniform1iv(this.addr,a),pf(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||ef,a[e])}function wp(e,t,n){let r=this.cache,i=t.length,a=mf(n,i);ff(r,a)||(e.uniform1iv(this.addr,a),pf(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||rf,a[e])}function Tp(e,t,n){let r=this.cache,i=t.length,a=mf(n,i);ff(r,a)||(e.uniform1iv(this.addr,a),pf(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||af,a[e])}function Ep(e,t,n){let r=this.cache,i=t.length,a=mf(n,i);ff(r,a)||(e.uniform1iv(this.addr,a),pf(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||nf,a[e])}function em(e){switch(e){case 5126:return cp;case 35664:return lp;case 35665:return up;case 35666:return dp;case 35674:return fp;case 35675:return pp;case 35676:return mp;case 5124:case 35670:return hp;case 35667:case 35671:return gp;case 35668:case 35672:return _p;case 35669:case 35673:return vp;case 5125:return yp;case 36294:return bp;case 36295:return xp;case 36296:return Sp;case 35678:case 36198:case 36298:case 36306:case 35682:return Cp;case 35679:case 36299:case 36307:return wp;case 35680:case 36300:case 36308:case 36293:return Tp;case 36289:case 36303:case 36311:case 36292:return Ep}}var tm=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=sp(t.type)}},nm=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=em(t.type)}},rm=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},im=/(\w+)(\])?(\[|\.)?/g;function am(e,t){e.seq.push(t),e.map[t.id]=t}function om(e,t,n){let r=e.name,i=r.length;for(im.lastIndex=0;;){let a=im.exec(r),o=im.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){am(n,l===void 0?new tm(s,e,t):new nm(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new rm(s),am(n,e)),n=e}}}var sm=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);om(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function cm(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var lm=37297,um=0;function dm(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var fm=new B;function pm(e){V._getMatrix(fm,V.workingColorSpace,e);let t=`mat3( ${fm.elements.map(e=>e.toFixed(4))} )`;switch(V.getTransfer(e)){case Cr:return[t,`LinearTransferOETF`];case wr:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function mm(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=e.getShaderInfoLog(t).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+dm(e.getShaderSource(t),r)}return i}function hm(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var gm=new H;function _m(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function vm(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ym(e){return e!==``}function bm(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function xm(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Sm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cm(e){return e.replace(Sm,Tm)}var wm=new Map;function Tm(e,t){let n=G[t];if(n===void 0){let e=wm.get(t);if(e!==void 0)n=G[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return Cm(n)}var Em=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function eh(e){return e.replace(Em,th)}function th(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function nh(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function rh(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function ih(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function ah(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function oh(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function sh(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=rh(n),d=ih(n),f=ah(n),p=oh(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ym).join(`
`),h=_m(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(ym).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(ym).join(`
`)).length>0&&(v+=`
`)):(_=[nh(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ym).join(`
`),v=[nh(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:G.tonemapping_pars_fragment,n.toneMapping===0?``:hm(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,G.colorspace_pars_fragment,function(e,t){let n=pm(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(V.getLuminanceCoefficients(gm),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${gm.x.toFixed(4)}, ${gm.y.toFixed(4)}, ${gm.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(ym).join(`
`)),s=Cm(s),s=bm(s,n),s=xm(s,n),c=Cm(c),c=bm(c,n),c=xm(c,n),s=eh(s),c=eh(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=cm(a,a.VERTEX_SHADER,b),C=cm(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g).trim(),r=a.getShaderInfoLog(S).trim(),i=a.getShaderInfoLog(C).trim(),o=!0,s=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(o=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=mm(a,S,`vertex`),r=mm(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+n+`
`+e+`
`+r)}}else n===``?(r===``||i===``)&&(s=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,n);s&&(t.diagnostics={runnable:o,programLog:n,vertexShader:{log:r,prefix:_},fragmentShader:{log:i,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new sm(a,g),E=vm(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,lm)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=um++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var ch=0,lh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new uh(e),t.set(e,n)),n}},uh=class{constructor(e){this.id=ch++,this.code=e,this.usedTimes=0}};function dh(e,t,n,r,i,a,o){let s=new es,c=new lh,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reverseDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=hu[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=_.isInstancedMesh===!0,te=_.isBatchedMesh===!0,N=!!a.map,P=!!a.matcap,ne=!!x,re=!!a.aoMap,ie=!!a.lightMap,ae=!!a.bumpMap,oe=!!a.normalMap,se=!!a.displacementMap,ce=!!a.emissiveMap,le=!!a.metalnessMap,ue=!!a.roughnessMap,de=a.anisotropy>0,fe=a.clearcoat>0,pe=a.dispersion>0,F=a.iridescence>0,me=a.sheen>0,he=a.transmission>0,ge=de&&!!a.anisotropyMap,I=fe&&!!a.clearcoatMap,_e=fe&&!!a.clearcoatNormalMap,L=fe&&!!a.clearcoatRoughnessMap,R=F&&!!a.iridescenceMap,ve=F&&!!a.iridescenceThicknessMap,ye=me&&!!a.sheenColorMap,be=me&&!!a.sheenRoughnessMap,xe=!!a.specularMap,Se=!!a.specularColorMap,Ce=!!a.specularIntensityMap,we=he&&!!a.transmissionMap,Te=he&&!!a.thicknessMap,Ee=!!a.gradientMap,et=!!a.alphaMap,tt=a.alphaTest>0,nt=!!a.alphaHash,rt=!!a.extensions,it=0;a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(it=e.toneMapping);let at={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:te,batchingColor:te&&_._colorsTexture!==null,instancing:M,instancingColor:M&&_.instanceColor!==null,instancingMorph:M&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Sr,alphaToCoverage:!!a.alphaToCoverage,map:N,matcap:P,envMap:ne,envMapMode:ne&&x.mapping,envMapCubeUVHeight:S,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:oe,displacementMap:f&&se,emissiveMap:ce,normalMapObjectSpace:oe&&a.normalMapType===1,normalMapTangentSpace:oe&&a.normalMapType===0,metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:ge,clearcoat:fe,clearcoatMap:I,clearcoatNormalMap:_e,clearcoatRoughnessMap:L,dispersion:pe,iridescence:F,iridescenceMap:R,iridescenceThicknessMap:ve,sheen:me,sheenColorMap:ye,sheenRoughnessMap:be,specularMap:xe,specularColorMap:Se,specularIntensityMap:Ce,transmission:he,transmissionMap:we,thicknessMap:Te,gradientMap:Ee,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:et,alphaTest:tt,alphaHash:nt,combine:a.combine,mapUv:N&&h(a.map.channel),aoMapUv:re&&h(a.aoMap.channel),lightMapUv:ie&&h(a.lightMap.channel),bumpMapUv:ae&&h(a.bumpMap.channel),normalMapUv:oe&&h(a.normalMap.channel),displacementMapUv:se&&h(a.displacementMap.channel),emissiveMapUv:ce&&h(a.emissiveMap.channel),metalnessMapUv:le&&h(a.metalnessMap.channel),roughnessMapUv:ue&&h(a.roughnessMap.channel),anisotropyMapUv:ge&&h(a.anisotropyMap.channel),clearcoatMapUv:I&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:_e&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:L&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:R&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:ve&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:be&&h(a.sheenRoughnessMap.channel),specularMapUv:xe&&h(a.specularMap.channel),specularColorMapUv:Se&&h(a.specularColorMap.channel),specularIntensityMapUv:Ce&&h(a.specularIntensityMap.channel),transmissionMapUv:we&&h(a.transmissionMap.channel),thicknessMapUv:Te&&h(a.thicknessMap.channel),alphaMapUv:et&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(oe||de),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(N||et),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:ee,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:it,decodeVideoTexture:N&&a.map.isVideoTexture===!0&&V.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&a.emissiveMap.isVideoTexture===!0&&V.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:rt&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(rt&&a.extensions.multiDraw===!0||te)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return at.vertexUv1s=l.has(1),at.vertexUv2s=l.has(2),at.vertexUv3s=l.has(3),l.clear(),at},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=hu[t];n=vl.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new sh(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function fh(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function ph(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function mh(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function hh(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||ph),r.length>1&&r.sort(t||mh),i.length>1&&i.sort(t||mh)}}}function gh(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new hh,e.set(t,[i])):n>=r.length?(i=new hh,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function _h(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new H,color:new W};break;case`SpotLight`:n={position:new H,direction:new H,color:new W,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new W,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new W,groundColor:new W};break;case`RectAreaLight`:n={color:new W,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}function vh(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var yh=0;function bh(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function xh(e){let t=new _h,n=vh(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new H);let i=new H,a=new U,o=new U;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(bh);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=K.LTC_FLOAT_1,r.rectAreaLTC2=K.LTC_FLOAT_2):(r.rectAreaLTC1=K.LTC_HALF_1,r.rectAreaLTC2=K.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=yh++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function Sh(e){let t=new xh(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function Ch(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Sh(e),t.set(n,[a])):r>=i.length?(a=new Sh(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var wh=class extends uc{static get type(){return`MeshDepthMaterial`}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=yr,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Th=class extends uc{static get type(){return`MeshDistanceMaterial`}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Eh=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,eg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function tg(e,t,n){let r=new du,i=new z,a=new z,o=new ca,s=new wh({depthPacking:br}),c=new Th,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new xl({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new z},radius:{value:4}},vertexShader:Eh,fragmentShader:eg}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Tc;m.setAttribute(`position`,new mc(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new ul(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==3&&this.type===3,m=_===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:it,magFilter:it};d.map!==null&&d.map.dispose(),d.map=new ua(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),b(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new ua(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)b(c[e],i,a,o,s)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var ng={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function rg(e,t){let n=new function(){let t=!1,n=new ca,r=null,i=new ca(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let e=t.get(`EXT_clip_control`);r?e.clipControlEXT(e.LOWER_LEFT_EXT,e.ZERO_TO_ONE_EXT):e.clipControlEXT(e.LOWER_LEFT_EXT,e.NEGATIVE_ONE_TO_ONE_EXT);let n=o;o=null,this.setClear(n)}r=e},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):oe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ng[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):oe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new W(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),k=A>=1);let ee=null,M={},te=e.getParameter(e.SCISSOR_BOX),N=e.getParameter(e.VIEWPORT),P=new ca().fromArray(te),ne=new ca().fromArray(N);function re(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ie={};ie[e.TEXTURE_2D]=re(e.TEXTURE_2D,e.TEXTURE_2D,1),ie[e.TEXTURE_CUBE_MAP]=re(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ie[e.TEXTURE_2D_ARRAY]=re(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ie[e.TEXTURE_3D]=re(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ae(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),ae(e.CULL_FACE),le(0);function ae(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function oe(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let se={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};se[103]=e.MIN,se[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(oe(e.BLEND),f=!1);else if(f===!1&&(ae(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(se[n],se[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function ue(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function de(t){t===0?oe(e.CULL_FACE):(ae(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function fe(t,n,r){t?(ae(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):oe(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ae,disable:oe,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?oe(e.CULL_FACE):ae(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):oe(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:fe,setScissorTest:function(t){t?ae(e.SCISSOR_TEST):oe(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),ee!==t&&(e.activeTexture(t),ee=t)},bindTexture:function(t,n,r){r===void 0&&(r=ee===null?e.TEXTURE0+O-1:ee);let i=M[r];i===void 0&&(i={type:void 0,texture:void 0},M[r]=i),(i.type!==t||i.texture!==n)&&(ee!==r&&(e.activeTexture(r),ee=r),e.bindTexture(t,n||ie[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=M[ee];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){P.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),P.copy(t))},viewport:function(t){ne.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ne.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},ee=null,M={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new W(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,P.set(0,0,e.canvas.width,e.canvas.height),ne.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function ig(e,t,n,r){let i=ag(r);switch(n){case St:case Tt:return e*t;case Et:return e*t*2;case nn:case rn:return e*t/i.components*i.byteLength;case an:case on:return e*t*2/i.components*i.byteLength;case Ct:return e*t*3/i.components*i.byteLength;case wt:case sn:return e*t*4/i.components*i.byteLength;case cn:case ln:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case un:case dn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case pn:case hn:return Math.max(e,16)*Math.max(t,8)/4;case fn:case mn:return Math.max(e,8)*Math.max(t,8)/2;case gn:case _n:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case vn:case yn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case bn:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case xn:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Sn:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Cn:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case wn:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Tn:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case En:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case er:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case tr:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case nr:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case rr:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case ir:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case ar:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case or:case sr:case cr:return Math.ceil(e/4)*Math.ceil(t/4)*16;case lr:case ur:return Math.ceil(e/4)*Math.ceil(t/4)*8;case dr:case fr:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function ag(e){switch(e){case ut:case dt:return{byteLength:1,components:1};case pt:case ft:case _t:return{byteLength:2,components:1};case vt:case yt:return{byteLength:2,components:4};case ht:case mt:case gt:return{byteLength:4,components:1};case xt:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}function og(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new z,u=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function m(e,t){return p?new OffscreenCanvas(e,t):mi(`canvas`)}function h(e,t,n){let r=1,i=de(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);d===void 0&&(d=m(n,a));let o=t?m(n,a):d;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function g(e){return e.generateMipmaps}function _(t){e.generateMipmap(t)}function v(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function y(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),r===e.RGBA){let t=o?Cr:V.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function b(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function x(e,t){return g(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function S(e){let t=e.target;t.removeEventListener(`dispose`,S),w(t),t.isVideoTexture&&u.delete(t)}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),E(t)}function w(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=f.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&T(e),Object.keys(i).length===0&&f.delete(n)}r.remove(e)}function T(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=f.get(i);delete a[n.__cacheKey],o.memory.textures--}function E(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let D=0;function O(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function k(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{N(a,t,i);return}}n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let A={[tt]:e.REPEAT,[nt]:e.CLAMP_TO_EDGE,[rt]:e.MIRRORED_REPEAT},j={[it]:e.NEAREST,[at]:e.NEAREST_MIPMAP_NEAREST,[ot]:e.NEAREST_MIPMAP_LINEAR,[st]:e.LINEAR,[ct]:e.LINEAR_MIPMAP_NEAREST,[lt]:e.LINEAR_MIPMAP_LINEAR},ee={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function M(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,A[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,A[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,A[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,j[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,j[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ee[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function te(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,S));let i=n.source,a=f.get(i);a===void 0&&(a={},f.set(i,a));let s=O(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&T(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function N(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=te(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=V.getPrimaries(V.workingColorSpace),r=o.colorSpace===``?null:V.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=h(o.image,!1,i.maxTextureSize);p=ue(o,p);let m=a.convert(o.format,o.colorSpace),v=a.convert(o.type),S=y(o.internalFormat,m,v,o.colorSpace,o.isVideoTexture);M(c,o);let C,w=o.mipmaps,T=o.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=x(o,p);if(o.isDepthTexture)S=b(o.format===tn,o.type),E&&(T?n.texStorage2D(e.TEXTURE_2D,1,S,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,null));else if(o.isDataTexture){if(w.length>0){T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data);o.generateMipmaps=!1}else T?(E&&n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height),D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p.width,p.height,m,v,p.data)):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){T&&E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,w[0].width,w[0].height,p.depth);for(let t=0,r=w.length;t<r;t++)if(C=w[t],o.format!==1023){if(m!==null){if(T){if(D){if(o.layerUpdates.size>0){let r=ig(C.width,C.height,o.format,o.type);for(let i of o.layerUpdates){let a=C.data.subarray(i*r/C.data.BYTES_PER_ELEMENT,(i+1)*r/C.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,C.width,C.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,C.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,C.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,v,C.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,m,v,C.data)}else{T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,C.data):n.compressedTexImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,C.data)}}else if(o.isDataArrayTexture){if(T){if(E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,p.width,p.height,p.depth),D){if(o.layerUpdates.size>0){let t=ig(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,v,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,S,p.width,p.height,p.depth,0,m,v,p.data)}else if(o.isData3DTexture)T?(E&&n.texStorage3D(e.TEXTURE_3D,O,S,p.width,p.height,p.depth),D&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)):n.texImage3D(e.TEXTURE_3D,0,S,p.width,p.height,p.depth,0,m,v,p.data);else if(o.isFramebufferTexture){if(E){if(T)n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<O;i++)n.texImage2D(e.TEXTURE_2D,i,S,t,r,0,m,v,null),t>>=1,r>>=1}}}else if(w.length>0){if(T&&E){let t=de(w[0]);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,v,C):n.texImage2D(e.TEXTURE_2D,t,S,m,v,C);o.generateMipmaps=!1}else if(T){if(E){let t=de(p);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,v,p)}else n.texImage2D(e.TEXTURE_2D,0,S,m,v,p);g(o)&&_(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function P(t,o,s){if(o.image.length!==6)return;let c=te(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=V.getPrimaries(V.workingColorSpace),r=o.colorSpace===``?null:V.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=h(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=ue(o,m[e]);let v=m[0],b=a.convert(o.format,o.colorSpace),S=a.convert(o.type),C=y(o.internalFormat,b,S,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=x(o,v),O;if(M(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,v.width,v.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,b,S,i.data):b===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=de(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,b,S,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,b,S,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,b,S,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,b,S,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,b,S,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,b,S,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,b,S,i.image[t])}}}g(o)&&_(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ne(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=y(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ce(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function re(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=b(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=ce(n);le(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=y(o.internalFormat,c,l,o.colorSpace),d=ce(n);r&&le(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):le(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ie(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=r.get(i.depthTexture);a.__renderTarget=i,a.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),k(i.depthTexture,0);let o=a.__webglTexture,c=ce(i);if(i.depthTexture.format===1026)le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0);else if(i.depthTexture.format===1027)le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function ae(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);ie(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),re(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),re(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let oe=[],se=[];function ce(e){return Math.min(i.maxSamples,e.samples)}function le(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ue(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(V.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function de(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=D;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),D+=1,e},this.resetTextureUnits=function(){D=0},this.setTexture2D=k,this.setTexture2DArray=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?N(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?N(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?P(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ne(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ae(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,C);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&le(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=y(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=ce(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),re(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),M(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ne(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ne(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);g(i)&&_(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a);n.bindTexture(e.TEXTURE_2D,o.__webglTexture),M(e.TEXTURE_2D,a),ne(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,e.TEXTURE_2D,0),g(a)&&_(e.TEXTURE_2D)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),M(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ne(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ne(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);g(i)&&_(r),n.unbindTexture()}t.depthBuffer&&ae(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(g(a)){let t=v(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),_(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(le(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(oe.length=0,se.length=0,oe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(oe.push(l),se.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,se)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,oe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ae,this.setupFrameBufferTexture=ne,this.useMultisampledRTT=le}function sg(e,t){return{convert:function(n,r=``){let i,a=V.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1024)return e.LUMINANCE;if(n===1025)return e.LUMINANCE_ALPHA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36492)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var cg=class extends El{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},lg=class extends gs{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ug={type:`move`},dg=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new lg,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new lg,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new lg,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1);o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ug)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new lg;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},fg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,pg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,mg=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let r=new sa,i=e.properties.get(r);i.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new xl({vertexShader:fg,fragmentShader:pg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ul(new mu(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},hg=class extends ni{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=new mg,h=t.getContextAttributes(),g=null,_=null,v=[],y=[],b=new z,x=null,S=new El;S.viewport=new ca;let C=new El;C.viewport=new ca;let w=[S,C],T=new cg,E=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=v[e];return t===void 0&&(t=new dg,v[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=v[e];return t===void 0&&(t=new dg,v[e]=t),t.getGripSpace()},this.getHand=function(e){let t=v[e];return t===void 0&&(t=new dg,v[e]=t),t.getHandSpace()};function O(e){let t=y.indexOf(e.inputSource);if(t===-1)return;let n=v[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function k(){r.removeEventListener(`select`,O),r.removeEventListener(`selectstart`,O),r.removeEventListener(`selectend`,O),r.removeEventListener(`squeeze`,O),r.removeEventListener(`squeezestart`,O),r.removeEventListener(`squeezeend`,O),r.removeEventListener(`end`,k),r.removeEventListener(`inputsourceschange`,A);for(let e=0;e<v.length;e++){let t=y[e];t!==null&&(y[e]=null,v[e].disconnect(t))}E=null,D=null,m.reset(),e.setRenderTarget(g),f=null,d=null,u=null,r=null,_=null,ne.stop(),n.isPresenting=!1,e.setPixelRatio(x),e.setSize(b.width,b.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(g=e.getRenderTarget(),r.addEventListener(`select`,O),r.addEventListener(`selectstart`,O),r.addEventListener(`selectend`,O),r.addEventListener(`squeeze`,O),r.addEventListener(`squeezestart`,O),r.addEventListener(`squeezeend`,O),r.addEventListener(`end`,k),r.addEventListener(`inputsourceschange`,A),h.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(b),r.renderState.layers===void 0){let n={antialias:h.antialias,alpha:!0,depth:h.depth,stencil:h.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new ua(f.framebufferWidth,f.framebufferHeight,{format:wt,type:ut,colorSpace:e.outputColorSpace,stencilBuffer:h.stencil})}else{let n=null,a=null,o=null;h.depth&&(o=h.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=h.stencil?tn:en,a=h.stencil?bt:ht);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=new XRWebGLBinding(r,t),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new ua(d.textureWidth,d.textureHeight,{format:wt,type:ut,depthTexture:new Ed(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:h.stencil,colorSpace:e.outputColorSpace,samples:h.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ne.setContext(r),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function A(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=y.indexOf(n);r>=0&&(y[r]=null,v[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=y.indexOf(n);if(r===-1){for(let e=0;e<v.length;e++)if(e>=y.length){y.push(n),r=e;break}else if(y[e]===null){y[e]=n,r=e;break}if(r===-1)break}let i=v[r];i&&i.connect(n)}}let j=new H,ee=new H;function M(e,t,n){j.setFromMatrixPosition(t.matrixWorld),ee.setFromMatrixPosition(n.matrixWorld);let r=j.distanceTo(ee),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function te(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;m.texture!==null&&(m.depthNear>0&&(t=m.depthNear),m.depthFar>0&&(n=m.depthFar)),T.near=C.near=S.near=t,T.far=C.far=S.far=n,(E!==T.near||D!==T.far)&&(r.updateRenderState({depthNear:T.near,depthFar:T.far}),E=T.near,D=T.far),S.layers.mask=e.layers.mask|2,C.layers.mask=e.layers.mask|4,T.layers.mask=S.layers.mask|C.layers.mask;let i=e.parent,a=T.cameras;te(T,i);for(let e=0;e<a.length;e++)te(a[e],i);a.length===2?M(T,S,C):T.projectionMatrix.copy(S.projectionMatrix),N(e,T,i)};function N(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ai*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return T},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(T)};let P=null,ne=new fu;ne.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(_,f.framebuffer),e.setRenderTarget(_));let n=!1;t.length!==T.cameras.length&&(T.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(f!==null)a=f.getViewport(i);else{let t=u.getViewSubImage(d,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(_,t.colorTexture,d.ignoreDepthValues?void 0:t.depthStencilTexture),e.setRenderTarget(_))}let o=w[r];o===void 0&&(o=new El,o.layers.enable(r),o.viewport=new ca,w[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(T.matrix.copy(o.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),n===!0&&T.cameras.push(o)}let i=r.enabledFeatures;if(i&&i.includes(`depth-sensing`)){let n=u.getDepthInformation(t[0]);n&&n.isValid&&n.texture&&m.init(e,n,r.renderState)}}for(let e=0;e<v.length;e++){let t=y[e],n=v[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}P&&P(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){P=e},this.dispose=function(){}}},gg=new Eo,_g=new U;function vg(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,gg.copy(o),gg.x*=-1,gg.y*=-1,gg.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(gg.y*=-1,gg.z*=-1),e.envMapRotation.value.setFromMatrix4(_g.makeRotationFromEuler(gg)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,_l(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function yg(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var bg=class{constructor(e={}){let{canvas:t=hi(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);f=n.getContextAttributes().alpha}else f=a;let p=new Uint32Array(4),m=new Int32Array(4),h=null,g=null,_=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=xr,this.toneMapping=0,this.toneMappingExposure=1;let y=this,b=!1,x=0,S=0,C=null,w=-1,T=null,E=new ca,D=new ca,O=null,k=new W(0),A=0,j=t.width,ee=t.height,M=1,te=null,N=null,P=new ca(0,0,j,ee),ne=new ca(0,0,j,ee),re=!1,ie=new du,ae=!1,oe=!1,se=new U,ce=new U,le=new H,ue=new ca,de={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fe=!1;function pe(){return C===null?M:1}let F=n;function me(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r170`),t.addEventListener(`webglcontextlost`,pt,!1),t.addEventListener(`webglcontextrestored`,mt,!1),t.addEventListener(`webglcontextcreationerror`,ht,!1),F===null){let t=`webgl2`;if((F=me(t,e))===null)throw me(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let he,ge,I,_e,L,R,ve,ye,be,xe,Se,Ce,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct;function dt(){he=new bd(F),he.init(),ot=new sg(F,he),ge=new Su(F,he,e,ot),I=new rg(F,he),ge.reverseDepthBuffer&&d&&I.buffers.depth.setReversed(!0),_e=new Cd(F),L=new fh,R=new og(F,he,I,L,ge,ot,_e),ve=new wu(y),ye=new yd(y),be=new pu(F),st=new bu(F,be),xe=new xd(F,be,_e,st),Se=new Td(F,xe,be,_e),rt=new wd(F,ge,R),et=new Cu(L),Ce=new dh(y,ve,ye,he,ge,st,et),we=new vg(y,L),Te=new gh,Ee=new Ch(he),nt=new yu(y,ve,ye,I,Se,f,s),tt=new tg(y,Se,ge),ct=new yg(F,_e,ge,I),it=new xu(F,he,_e),at=new Sd(F,he,_e),_e.programs=Ce.programs,y.capabilities=ge,y.extensions=he,y.properties=L,y.renderLists=Te,y.shadowMap=tt,y.state=I,y.info=_e}dt();let ft=new hg(y,F);this.xr=ft,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=he.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=he.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return M},this.setPixelRatio=function(e){e!==void 0&&(M=e,this.setSize(j,ee,!1))},this.getSize=function(e){return e.set(j,ee)},this.setSize=function(e,n,r=!0){ft.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(j=e,ee=n,t.width=Math.floor(e*M),t.height=Math.floor(n*M),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(j*M,ee*M).floor()},this.setDrawingBufferSize=function(e,n,r){j=e,ee=n,M=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(E)},this.getViewport=function(e){return e.copy(P)},this.setViewport=function(e,t,n,r){e.isVector4?P.set(e.x,e.y,e.z,e.w):P.set(e,t,n,r),I.viewport(E.copy(P).multiplyScalar(M).round())},this.getScissor=function(e){return e.copy(ne)},this.setScissor=function(e,t,n,r){e.isVector4?ne.set(e.x,e.y,e.z,e.w):ne.set(e,t,n,r),I.scissor(D.copy(ne).multiplyScalar(M).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(e){I.setScissorTest(re=e)},this.setOpaqueSort=function(e){te=e},this.setTransparentSort=function(e){N=e},this.getClearColor=function(e){return e.copy(nt.getClearColor())},this.setClearColor=function(){nt.setClearColor.apply(nt,arguments)},this.getClearAlpha=function(){return nt.getClearAlpha()},this.setClearAlpha=function(){nt.setClearAlpha.apply(nt,arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(C!==null){let t=C.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=C.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=nt.getClearColor(),r=nt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(p[0]=i,p[1]=a,p[2]=o,p[3]=r,F.clearBufferuiv(F.COLOR,0,p)):(m[0]=i,m[1]=a,m[2]=o,m[3]=r,F.clearBufferiv(F.COLOR,0,m))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,pt,!1),t.removeEventListener(`webglcontextrestored`,mt,!1),t.removeEventListener(`webglcontextcreationerror`,ht,!1),Te.dispose(),Ee.dispose(),L.dispose(),ve.dispose(),ye.dispose(),Se.dispose(),st.dispose(),ct.dispose(),Ce.dispose(),ft.dispose(),ft.removeEventListener(`sessionstart`,bt),ft.removeEventListener(`sessionend`,xt),St.stop()};function pt(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),b=!0}function mt(){console.log(`THREE.WebGLRenderer: Context Restored.`),b=!1;let e=_e.autoReset,t=tt.enabled,n=tt.autoUpdate,r=tt.needsUpdate,i=tt.type;dt(),_e.autoReset=e,tt.enabled=t,tt.autoUpdate=n,tt.needsUpdate=r,tt.type=i}function ht(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function gt(e){let t=e.target;t.removeEventListener(`dispose`,gt),function(e){(function(e){let t=L.get(e).programs;t!==void 0&&(t.forEach(function(e){Ce.releaseProgram(e)}),e.isShaderMaterial&&Ce.releaseShaderCache(e))})(e),L.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=de);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=an(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=xe.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;st.setup(i,r,s,n,c);let h,g=it;if(c!==null&&(h=be.get(c),(g=at).setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*pe()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*pe()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(he.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?be.get(c).bytesPerElement:1,o=L.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function vt(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,tn(e,t,n),e.side=0,e.needsUpdate=!0,tn(e,t,n),e.side=2):tn(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),g=Ee.get(n),g.init(t),v.push(g),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),g.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];vt(a,n,e),r.add(a)}else vt(t,n,e),r.add(t)}}),v.pop(),g=null,r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){L.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}he.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let yt=null;function bt(){St.stop()}function xt(){St.start()}let St=new fu;St.setAnimationLoop(function(e){yt&&yt(e)}),typeof self<`u`&&St.setContext(self),this.setAnimationLoop=function(e){yt=e,ft.setAnimationLoop(e),e===null?St.stop():St.start()},ft.addEventListener(`sessionstart`,bt),ft.addEventListener(`sessionend`,xt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(b===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ft.enabled===!0&&ft.isPresenting===!0&&(ft.cameraAutoUpdate===!0&&ft.updateCamera(t),t=ft.getCamera()),e.isScene===!0&&e.onBeforeRender(y,e,t,C),g=Ee.get(e,v.length),g.init(t),v.push(g),ce.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ie.setFromProjectionMatrix(ce),oe=this.localClippingEnabled,ae=et.init(this.clippingPlanes,oe),h=Te.get(e,_.length),h.init(),_.push(h),ft.enabled===!0&&ft.isPresenting===!0){let e=y.xr.getDepthSensingMesh();e!==null&&Ct(e,t,-1/0,y.sortObjects)}Ct(e,t,0,y.sortObjects),h.finish(),y.sortObjects===!0&&h.sort(te,N),(fe=ft.enabled===!1||ft.isPresenting===!1||ft.hasDepthSensing()===!1)&&nt.addToRenderList(h,e),this.info.render.frame++,ae===!0&&et.beginShadows();let n=g.state.shadowsArray;tt.render(n,e,t),ae===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=h.opaque,i=h.transmissive;if(g.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)Tt(r,i,e,n[t]);fe&&nt.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];wt(h,e,r,r.viewport)}}else i.length>0&&Tt(r,i,e,t),fe&&nt.render(e),wt(h,e,t);C!==null&&(R.updateMultisampleRenderTarget(C),R.updateRenderTargetMipmap(C)),e.isScene===!0&&e.onAfterRender(y,e,t),st.resetDefaultState(),w=-1,T=null,v.pop(),v.length>0?(g=v[v.length-1],ae===!0&&et.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,_.pop(),h=_.length>0?_[_.length-1]:null};function Ct(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)g.pushLight(e),e.castShadow&&g.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||ie.intersectsSprite(e)){r&&ue.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ce);let t=Se.update(e),i=e.material;i.visible&&h.push(e,t,i,n,ue.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||ie.intersectsObject(e))){let t=Se.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),ue.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ue.copy(e.boundingSphere.center)),ue.applyMatrix4(e.matrixWorld).applyMatrix4(ce)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&h.push(e,t,s,n,ue.z,o)}}else i.visible&&h.push(e,t,i,n,ue.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Ct(i[e],t,n,r)}function wt(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;g.setupLightsView(n),ae===!0&&et.setGlobalState(y.clippingPlanes,n),r&&I.viewport(E.copy(r)),i.length>0&&Et(i,t,n),a.length>0&&Et(a,t,n),o.length>0&&Et(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function Tt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[r.id]===void 0&&(g.state.transmissionRenderTarget[r.id]=new ua(1,1,{generateMipmaps:!0,type:he.has(`EXT_color_buffer_half_float`)||he.has(`EXT_color_buffer_float`)?_t:ut,minFilter:lt,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:V.workingColorSpace}));let a=g.state.transmissionRenderTarget[r.id],o=r.viewport||E;a.setSize(o.z,o.w);let s=y.getRenderTarget();y.setRenderTarget(a),y.getClearColor(k),(A=y.getClearAlpha())<1&&y.setClearColor(0xffffff,.5),y.clear(),fe&&nt.render(n);let c=y.toneMapping;y.toneMapping=0;let l=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),g.setupLightsView(r),ae===!0&&et.setGlobalState(y.clippingPlanes,r),Et(e,n,r),R.updateMultisampleRenderTarget(a),R.updateRenderTargetMipmap(a),he.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,en(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(R.updateMultisampleRenderTarget(a),R.updateRenderTargetMipmap(a))}y.setRenderTarget(s),y.setClearColor(k,A),l!==void 0&&(r.viewport=l),y.toneMapping=c}function Et(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=r===null?a.material:r,l=a.group;o.layers.test(n.layers)&&en(o,t,n,s,c,l)}}function en(e,t,n,r,i,a){e.onBeforeRender(y,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(y,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=2):y.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(y,t,n,r,i,a)}function tn(e,t,n){t.isScene!==!0&&(t=de);let r=L.get(e),i=g.state.lights,a=g.state.shadowsArray,o=i.state.version,s=Ce.getParameters(e,i.state,a,t,n),c=Ce.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?ye:ve).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,gt),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return rn(e,s),u}else s.uniforms=Ce.getUniforms(e),e.onBeforeCompile(s,y),u=Ce.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=et.uniform),rn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function nn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=sm.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function rn(e,t){let n=L.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function an(e,t,n,r,i){t.isScene!==!0&&(t=de),R.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=C===null?y.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Sr,c=(r.isMeshStandardMaterial?ye:ve).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(m=y.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=h===void 0?0:h.length,v=L.get(r),b=g.state.lights;if(ae===!0&&(oe===!0||e!==T)){let t=e===T&&r.id===w;et.setState(r,e,t)}let x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version?x=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==et.numPlanes||v.numIntersection!==et.numIntersection)?x=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==_&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=r.version);let S=v.currentProgram;x===!0&&(S=tn(r,t,i));let E=!1,D=!1,O=!1,k=S.getUniforms(),A=v.uniforms;if(I.useProgram(S.program)&&(O=D=E=!0),r.id!==w&&(w=r.id,D=!0),E||T!==e){I.buffers.depth.getReversed()?(se.copy(e.projectionMatrix),yi(se),bi(se),k.setValue(F,`projectionMatrix`,se)):k.setValue(F,`projectionMatrix`,e.projectionMatrix),k.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(F,le.setFromMatrixPosition(e.matrixWorld)),ge.logarithmicDepthBuffer&&k.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),T!==e&&(T=e,O=D=!0)}if(i.isSkinnedMesh){k.setOptional(F,i,`bindMatrix`),k.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(F,`boneTexture`,e.boneTexture,R))}i.isBatchedMesh&&(k.setOptional(F,i,`batchingTexture`),k.setValue(F,`batchingTexture`,i._matricesTexture,R),k.setOptional(F,i,`batchingIdTexture`),k.setValue(F,`batchingIdTexture`,i._indirectTexture,R),k.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(F,`batchingColorTexture`,i._colorsTexture,R));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&rt.update(i,n,S),(D||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(F,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),D&&(k.setValue(F,`toneMappingExposure`,y.toneMappingExposure),v.needsLights&&on(A,O),a&&r.fog===!0&&we.refreshFogUniforms(A,a),we.refreshMaterialUniforms(A,r,M,ee,g.state.transmissionRenderTarget[e.id]),sm.upload(F,nn(v),A,R)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(sm.upload(F,nn(v),A,R),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(F,`center`,i.center),k.setValue(F,`modelViewMatrix`,i.modelViewMatrix),k.setValue(F,`normalMatrix`,i.normalMatrix),k.setValue(F,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ct.update(n,S),ct.bind(n,S)}}return S}function on(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return x},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(e,t,n){L.get(e.texture).__webglTexture=t,L.get(e.depthTexture).__webglTexture=n;let r=L.get(e);r.__hasExternalTextures=!0,r.__autoAllocateDepthBuffer=n===void 0,r.__autoAllocateDepthBuffer||he.has(`WEBGL_multisampled_render_to_texture`)===!0&&(console.warn(`THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided`),r.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(e,t){let n=L.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){C=e,x=t,S=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=L.get(e);if(s.__useDefaultFramebuffer!==void 0)I.bindFramebuffer(F.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)R.setupRenderTarget(e);else if(s.__hasExternalTextures)R.rebindTextures(e,L.get(e.texture).__webglTexture,L.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&L.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);R.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=L.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&R.useMultisampledRTT(e)===!1?L.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,E.copy(e.viewport),D.copy(e.scissor),O=e.scissorTest}else E.copy(P).multiplyScalar(M).floor(),D.copy(ne).multiplyScalar(M).floor(),O=re;if(I.bindFramebuffer(F.FRAMEBUFFER,i)&&r&&I.drawBuffers(e,i),I.viewport(E),I.scissor(D),I.setScissorTest(O),a){let r=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=L.get(e.texture),i=t||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,n||0,i)}w=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let s=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){I.bindFramebuffer(F.FRAMEBUFFER,s);try{let o=e.texture,s=o.format,c=o.type;if(!ge.textureFormatReadable(s)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!ge.textureTypeReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,ot.convert(s),ot.convert(c),a)}finally{let e=C===null?null:L.get(C).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let s=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){let o=e.texture,c=o.format,l=o.type;if(!ge.textureFormatReadable(c))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!ge.textureTypeReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){I.bindFramebuffer(F.FRAMEBUFFER,s);let e=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,e),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,ot.convert(c),ot.convert(l),0);let o=C===null?null:L.get(C).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,o);let u=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await vi(F,u,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,e),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.deleteBuffer(e),F.deleteSync(u),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){e.isTexture!==!0&&(_i(`WebGLRenderer: copyFramebufferToTexture function signature has changed.`),t=arguments[0]||null,e=arguments[1]);let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;R.setTexture2D(e,0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0){e.isTexture!==!0&&(_i(`WebGLRenderer: copyTextureToTexture function signature has changed.`),r=arguments[0]||null,e=arguments[1],t=arguments[2],i=arguments[3]||0,n=null);let a,o,s,c,l,u,d,f,p,m=e.isCompressedTexture?e.mipmaps[i]:e.image;n===null?(a=m.width,o=m.height,s=m.depth||1,u=l=c=0):(a=n.max.x-n.min.x,o=n.max.y-n.min.y,s=n.isBox3?n.max.z-n.min.z:1,c=n.min.x,l=n.min.y,u=n.isBox3?n.min.z:0),r===null?p=f=d=0:(d=r.x,f=r.y,p=r.z);let h=ot.convert(t.format),g=ot.convert(t.type),_;t.isData3DTexture?(R.setTexture3D(t,0),_=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(R.setTexture2DArray(t,0),_=F.TEXTURE_2D_ARRAY):(R.setTexture2D(t,0),_=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let v=F.getParameter(F.UNPACK_ROW_LENGTH),y=F.getParameter(F.UNPACK_IMAGE_HEIGHT),b=F.getParameter(F.UNPACK_SKIP_PIXELS),x=F.getParameter(F.UNPACK_SKIP_ROWS),S=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,m.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,m.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,c),F.pixelStorei(F.UNPACK_SKIP_ROWS,l),F.pixelStorei(F.UNPACK_SKIP_IMAGES,u);let C=e.isDataArrayTexture||e.isData3DTexture,w=t.isDataArrayTexture||t.isData3DTexture;if(e.isRenderTargetTexture||e.isDepthTexture){let n=L.get(e),r=L.get(t),m=L.get(n.__renderTarget),h=L.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,m.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,h.__webglFramebuffer);for(let n=0;n<s;n++)C&&F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(e).__webglTexture,i,u+n),e.isDepthTexture?(w&&F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(t).__webglTexture,i,p+n),F.blitFramebuffer(c,l,a,o,d,f,a,o,F.DEPTH_BUFFER_BIT,F.NEAREST)):w?F.copyTexSubImage3D(_,i,d,f,p+n,c,l,a,o):F.copyTexSubImage2D(_,i,d,f,p+n,c,l,a,o);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else w?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(_,i,d,f,p,a,o,s,h,g,m.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(_,i,d,f,p,a,o,s,h,m.data):F.texSubImage3D(_,i,d,f,p,a,o,s,h,g,m):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,i,d,f,a,o,h,g,m.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,i,d,f,m.width,m.height,h,m.data):F.texSubImage2D(F.TEXTURE_2D,i,d,f,a,o,h,g,m);F.pixelStorei(F.UNPACK_ROW_LENGTH,v),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,y),F.pixelStorei(F.UNPACK_SKIP_PIXELS,b),F.pixelStorei(F.UNPACK_SKIP_ROWS,x),F.pixelStorei(F.UNPACK_SKIP_IMAGES,S),i===0&&t.generateMipmaps&&F.generateMipmap(_),I.unbindTexture()},this.copyTextureToTexture3D=function(e,t,n=null,r=null,i=0){return e.isTexture!==!0&&(_i(`WebGLRenderer: copyTextureToTexture3D function signature has changed.`),n=arguments[0]||null,r=arguments[1]||null,e=arguments[2],t=arguments[3],i=arguments[4]||0),_i(`WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.`),this.copyTextureToTexture(e,t,n,r,i)},this.initRenderTarget=function(e){L.get(e).__webglFramebuffer===void 0&&R.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?R.setTextureCube(e,0):e.isData3DTexture?R.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?R.setTexture2DArray(e,0):R.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){x=0,S=0,C=null,I.reset(),st.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ti}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=V._getDrawingBufferColorSpace(e),t.unpackColorSpace=V._getUnpackColorSpace()}},xg=class extends gs{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Eo,this.environmentIntensity=1,this.environmentRotation=new Eo,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Sg=class extends sa{constructor(e=null,t=1,n=1,r,i,a,o,s,c=it,l=it,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Cg=class extends mc{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},wg=new U,Tg=new U,Eg=[],e_=new ga,t_=new U,n_=new ul,r_=new so,i_=class extends ul{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Cg(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,t_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ga),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wg),e_.copy(e.boundingBox).applyMatrix4(wg),this.boundingBox.union(e_)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new so),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wg),r_.copy(e.boundingSphere).applyMatrix4(wg),this.boundingSphere.union(r_)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(n_.geometry=this.geometry,n_.material=this.material,n_.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),r_.copy(this.boundingSphere),r_.applyMatrix4(n),e.ray.intersectsSphere(r_)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,wg),Tg.multiplyMatrices(n,wg),n_.matrixWorld=Tg,n_.raycast(e,Eg);for(let e=0,n=Eg.length;e<n;e++){let n=Eg[e];n.instanceId=i,n.object=this,t.push(n)}Eg.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Cg(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Sg(new Float32Array(r*this.count),r,this.count,nn,gt));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;i[s]=o,i.set(n,s+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:`dispose`}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}},a_=class extends sa{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},o_=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200}getPoint(){return console.warn(`THREE.Curve: .getPoint() not implemented.`),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new z:new H);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new H,r=[],i=[],a=[],o=new H,s=new U;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new H)}i[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(si(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(si(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}};function s_(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var c_=new H,l_=new s_,u_=new s_,d_=new s_,f_=class extends o_{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new H){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(c_.subVectors(r[0],r[1]).add(r[0]),c=c_);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(c_.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=c_),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),l_.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),u_.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),d_.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(l_.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),u_.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),d_.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(l_.calc(s),u_.calc(s),d_.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new H().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}},p_={triangulate:function(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=m_(e,0,i,n,!0),o=[],s,c,l,u,d,f,p;if(!a||a.next===a.prev)return o;if(r&&(a=x_(e,t,a,n)),e.length>80*n){s=l=e[0],c=u=e[1];for(let t=n;t<i;t+=n)d=e[t],f=e[t+1],d<s&&(s=d),f<c&&(c=f),d>l&&(l=d),f>u&&(u=f);p=Math.max(l-s,u-c),p=p===0?0:32767/p}return g_(a,o,n,s,c,p,0),o}};function m_(e,t,n,r,i){let a,o;if(i===_1(e,t,n,r)>0)for(a=t;a<n;a+=r)o=m1(a,e[a],e[a+1],o);else for(a=n-r;a>=t;a-=r)o=m1(a,e[a],e[a+1],o);return o&&o1(o,o.next)&&(h1(o),o=o.next),o}function h_(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(o1(n,n.next)||a1(n.prev,n,n.next)===0)){if(h1(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function g_(e,t,n,r,i,a,o){if(!e)return;!o&&a&&E_(e,r,i,a);let s=e,c,l;for(;e.prev!==e.next;)if(c=e.prev,l=e.next,a?v_(e,r,i,a):__(e))t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),h1(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=y_(h_(e),t,n),g_(e,t,n,r,i,a,2)):o===2&&b_(e,t,n,r,i,a):g_(h_(e),t,n,r,i,a,1);break}}function __(e){let t=e.prev,n=e,r=e.next;if(a1(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=i<a?i<o?i:o:a<o?a:o,d=s<c?s<l?s:l:c<l?c:l,f=i>a?i>o?i:o:a>o?a:o,p=s>c?s>l?s:l:c>l?c:l,m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&r1(i,s,a,c,o,l,m.x,m.y)&&a1(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function v_(e,t,n,r){let i=e.prev,a=e,o=e.next;if(a1(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=s<c?s<l?s:l:c<l?c:l,m=u<d?u<f?u:f:d<f?d:f,h=s>c?s>l?s:l:c>l?c:l,g=u>d?u>f?u:f:d>f?d:f,_=t1(p,m,t,n,r),v=t1(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&r1(s,u,c,d,l,f,y.x,y.y)&&a1(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&r1(s,u,c,d,l,f,b.x,b.y)&&a1(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&r1(s,u,c,d,l,f,y.x,y.y)&&a1(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&r1(s,u,c,d,l,f,b.x,b.y)&&a1(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function y_(e,t,n){let r=e;do{let i=r.prev,a=r.next.next;!o1(i,a)&&s1(i,r,r.next,a)&&d1(i,a)&&d1(a,i)&&(t.push(i.i/n|0),t.push(r.i/n|0),t.push(a.i/n|0),h1(r),h1(r.next),r=e=a),r=r.next}while(r!==e);return h_(r)}function b_(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&i1(o,e)){let s=p1(o,e);o=h_(o,o.next),s=h_(s,s.next),g_(o,t,n,r,i,a,0),g_(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function x_(e,t,n,r){let i=[],a,o,s,c,l;for(a=0,o=t.length;a<o;a++)s=t[a]*r,c=a<o-1?t[a+1]*r:e.length,(l=m_(e,s,c,r,!1))===l.next&&(l.steiner=!0),i.push(n1(l));for(i.sort(S_),a=0;a<i.length;a++)n=C_(i[a],n);return n}function S_(e,t){return e.x-t.x}function C_(e,t){let n=w_(e,t);if(!n)return t;let r=p1(n,e);return h_(r,r.next),h_(n,n.next)}function w_(e,t){let n=t,r=-1/0,i,a=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){let e=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=a&&e>r&&(r=e,i=n.x<n.next.x?n:n.next,e===a))return i}n=n.next}while(n!==t);if(!i)return null;let s=i,c=i.x,l=i.y,u=1/0,d;n=i;do a>=n.x&&n.x>=c&&a!==n.x&&r1(o<l?a:r,o,c,l,o<l?r:a,o,n.x,n.y)&&(d=Math.abs(o-n.y)/(a-n.x),d1(n,e)&&(d<u||d===u&&(n.x>i.x||n.x===i.x&&T_(i,n)))&&(i=n,u=d)),n=n.next;while(n!==s);return i}function T_(e,t){return a1(e.prev,e,t.prev)<0&&a1(t.next,e,e.next)<0}function E_(e,t,n,r){let i=e;do i.z===0&&(i.z=t1(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,e1(i)}function e1(e){let t,n,r,i,a,o,s,c,l=1;do{for(n=e,a=e=null,o=0;n;){for(o++,r=n,t=s=0;t<l&&(s++,r=r.nextZ);t++);for(c=l;s>0||c>0&&r;)s!==0&&(c===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,s--):(i=r,r=r.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;n=r}a.nextZ=null,l*=2}while(o>1);return e}function t1(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function n1(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function r1(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function i1(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!u1(e,t)&&(d1(e,t)&&d1(t,e)&&f1(e,t)&&(a1(e.prev,e,t.prev)||a1(e,t.prev,t))||o1(e,t)&&a1(e.prev,e,e.next)>0&&a1(t.prev,t,t.next)>0)}function a1(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function o1(e,t){return e.x===t.x&&e.y===t.y}function s1(e,t,n,r){let i=l1(a1(e,t,n)),a=l1(a1(e,t,r)),o=l1(a1(n,r,e)),s=l1(a1(n,r,t));return!!(i!==a&&o!==s||i===0&&c1(e,n,t)||a===0&&c1(e,r,t)||o===0&&c1(n,e,r)||s===0&&c1(n,t,r))}function c1(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function l1(e){return e>0?1:e<0?-1:0}function u1(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&s1(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function d1(e,t){return a1(e.prev,e,e.next)<0?a1(e,t,e.next)>=0&&a1(e,e.prev,t)>=0:a1(e,t,e.prev)<0||a1(e,e.next,t)<0}function f1(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function p1(e,t){let n=new g1(e.i,e.x,e.y),r=new g1(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function m1(e,t,n,r){let i=new g1(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function h1(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function g1(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function _1(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var v1=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];y1(e),b1(n,e);let a=e.length;t.forEach(y1);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,b1(n,t[e]);let o=p_.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function y1(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function b1(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var x1=class e extends Tc{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new H,d=new H,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new _c(p,3)),this.setAttribute(`normal`,new _c(m,3)),this.setAttribute(`uv`,new _c(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},S1=class extends uc{static get type(){return`MeshStandardMaterial`}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:``},this.color=new W(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new z(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Eo,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function C1(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function w1(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}var T1=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},E1=class extends T1{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:gr,endingEnd:gr}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case _r:i=e,o=2*t-n;break;case vr:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case _r:a=e,s=2*n-t;break;case vr:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},e0=class extends T1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},t0=class extends T1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},n0=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=C1(t,this.TimeBufferType),this.values=C1(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:C1(e.times,Array),values:C1(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new t0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new e0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new E1(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case pr:t=this.InterpolantFactoryMethodDiscrete;break;case mr:t=this.InterpolantFactoryMethodLinear;break;case hr:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return pr;case this.InterpolantFactoryMethodLinear:return mr;case this.InterpolantFactoryMethodSmooth:return hr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&w1(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===hr,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};n0.prototype.TimeBufferType=Float32Array,n0.prototype.ValueBufferType=Float32Array,n0.prototype.DefaultInterpolation=mr;var r0=class extends n0{constructor(e,t,n){super(e,t,n)}};r0.prototype.ValueTypeName=`bool`,r0.prototype.ValueBufferType=Array,r0.prototype.DefaultInterpolation=pr,r0.prototype.InterpolantFactoryMethodLinear=void 0,r0.prototype.InterpolantFactoryMethodSmooth=void 0;var i0=class extends n0{};i0.prototype.ValueTypeName=`color`;var a0=class extends n0{};a0.prototype.ValueTypeName=`number`;var o0=class extends T1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)pa.slerpFlat(i,0,a,c-o,a,c,s);return i}},s0=class extends n0{InterpolantFactoryMethodLinear(e){return new o0(this.times,this.values,this.getValueSize(),e)}};s0.prototype.ValueTypeName=`quaternion`,s0.prototype.InterpolantFactoryMethodSmooth=void 0;var c0=class extends n0{constructor(e,t,n){super(e,t,n)}};c0.prototype.ValueTypeName=`string`,c0.prototype.ValueBufferType=Array,c0.prototype.DefaultInterpolation=pr,c0.prototype.InterpolantFactoryMethodLinear=void 0,c0.prototype.InterpolantFactoryMethodSmooth=void 0;var l0=class extends n0{};l0.prototype.ValueTypeName=`vector`;var u0=class extends gs{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new W(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},d0=new U,f0=new H,p0=new H,m0=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new z(512,512),this.map=null,this.mapPass=null,this.matrix=new U,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new du,this._frameExtents=new z(1,1),this._viewportCount=1,this._viewports=[new ca(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;f0.setFromMatrixPosition(e.matrixWorld),t.position.copy(f0),p0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(p0),t.updateMatrixWorld(),d0.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(d0),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(d0)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},h0=class extends m0{constructor(){super(new Tu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},g0=class extends u0{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(gs.DEFAULT_UP),this.updateMatrix(),this.target=new gs,this.shadow=new h0}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},_0=RegExp(`[\\[\\]\\.:\\/]`,`g`),v0=`[^\\[\\]\\.:\\/]`,y0=`((?:WC+[\\/:])*)`.replace(`WC`,v0),b0=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,v0),x0=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,v0),S0=RegExp(`^`+y0+`([^\\[\\]:\\/]+)?`+b0+x0+`$`),C0=[`material`,`materials`,`bones`,`map`],w0=class{constructor(e,t,n){let r=n||T0.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},T0=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(_0,``)}static parseTrackName(e){let t=S0.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);C0.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};T0.Composite=w0,T0.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},T0.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},T0.prototype.GetterByBindingType=[T0.prototype._getValue_direct,T0.prototype._getValue_array,T0.prototype._getValue_arrayElement,T0.prototype._getValue_toArray],T0.prototype.SetterByBindingTypeAndVersioning=[[T0.prototype._setValue_direct,T0.prototype._setValue_direct_setNeedsUpdate,T0.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[T0.prototype._setValue_array,T0.prototype._setValue_array_setNeedsUpdate,T0.prototype._setValue_array_setMatrixWorldNeedsUpdate],[T0.prototype._setValue_arrayElement,T0.prototype._setValue_arrayElement_setNeedsUpdate,T0.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[T0.prototype._setValue_fromArray,T0.prototype._setValue_fromArray_setNeedsUpdate,T0.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var E0=new U,ev=class{constructor(e,t,n=0,r=1/0){this.ray=new go(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new es,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error(`THREE.Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return E0.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(E0),this}intersectObject(e,t=!0,n=[]){return nv(e,this,n,t),n.sort(tv),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)nv(e[r],this,n,t);return n.sort(tv),n}};function tv(e,t){return e.distance-t.distance}function nv(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)nv(r[e],t,n,!0)}}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`170`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`170`);var rv=e=>new z(e[0],e[1]),iv=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]],av=[],ov=[],sv=[];{let e={};for(let[t,n]of iv)for(let r of[-1,1])for(let i of[-1,1]){let a=[0,0,0];a[t]=n,a[(t+1)%3]=r,a[(t+2)%3]=i,e[t+`:`+a.join()]=av.length,av.push({a:t,s:a})}let t=e=>{let t=av[e];return t.s.map((e,n)=>n===t.a?e:e*.8)},n=(e,n,r,i)=>{let[a,o,s]=[t(n),t(r),t(i)],c=o.map((e,t)=>e-a[t]),l=s.map((e,t)=>e-a[t]),u=[c[1]*l[2]-c[2]*l[1],c[2]*l[0]-c[0]*l[2],c[0]*l[1]-c[1]*l[0]],d=a.map((e,t)=>e+o[t]+s[t]);u[0]*d[0]+u[1]*d[1]+u[2]*d[2]>0?e.push(n,r,i):e.push(n,i,r)},r=(t,n)=>e[t+`:`+n.join()];for(let[e,t]of iv){let i=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([n,i])=>{let a=[0,0,0];return a[e]=t,a[(e+1)%3]=n,a[(e+2)%3]=i,r(e,a)});n(ov,i[0],i[1],i[2]),n(ov,i[0],i[2],i[3])}for(let e=0;e<3;e++)for(let t of[-1,1])for(let i of[-1,1]){let a=(e+1)%3,o=(e+2)%3,s=n=>{let r=[0,0,0];return r[e]=n,r[a]=t,r[o]=i,r},c=[r(a,s(-1)),r(a,s(1)),r(o,s(1)),r(o,s(-1))];n(sv,c[0],c[1],c[2]),n(sv,c[0],c[2],c[3])}for(let e of[-1,1])for(let t of[-1,1])for(let i of[-1,1])n(sv,r(0,[e,t,i]),r(1,[e,t,i]),r(2,[e,t,i]))}var cv=class{constructor(){this.p=[],this.n=[],this.t=[],this.i=[]}get count(){return this.p.length/3}},lv=class{constructor(e=[0,0,0]){this.off=e,this.bufs=new Map,this.solids=[],this.m=null,this.stack=[]}buf(e){let t=this.bufs.get(e);return t||this.bufs.set(e,t=new cv),t}push({at:e=[0,0,0],rx:t=0,ry:n=0,rz:r=0,s:i=1}){let a=new U().makeRotationFromEuler(new Eo(t,n,r));return a.setPosition(...e),i!==1&&a.scale(new H(i,i,i)),this.stack.push(this.m),this.m=this.m?this.m.clone().multiply(a):a,this.nm=new B().setFromMatrix4(this.m),this}pop(){return this.m=this.stack.pop(),this.nm=this.m?new B().setFromMatrix4(this.m):null,this}vert(e,t,n,r,i,a,o,s,c){if(this.m){let e=this.m.elements,s=this.nm.elements,c=e[0]*t+e[4]*n+e[8]*r+e[12],l=e[1]*t+e[5]*n+e[9]*r+e[13],u=e[2]*t+e[6]*n+e[10]*r+e[14],d=s[0]*i+s[3]*a+s[6]*o,f=s[1]*i+s[4]*a+s[7]*o,p=s[2]*i+s[5]*a+s[8]*o;t=c,n=l,r=u,i=d,a=f,o=p}return e.p.push(t,n,r),e.n.push(i,a,o),e.t.push(s,c),e.p.length/3-1}solid(e,t,n,r,i,a,o=1){let s=[e,t,n],c=[e+r,t+i,n+a];if(this.m){let e=new ga(new H(...s),new H(...c)).applyMatrix4(this.m);s=e.min.toArray(),c=e.max.toArray()}this.solids.push([s[0],s[1],s[2],c[0],c[1],c[2],o])}box(e,t,n,r,i,a,o,s=.4,c=1){let l=this.buf(e),u=[i/2,a/2,o/2],d=[t+u[0],n+u[1],r+u[2]];s=Math.min(s,i*.45,a*.45,o*.45);let f=l.count,[p,m,h]=this.off;for(let e of av){let t=[0,1,2].map(t=>d[t]+e.s[t]*(t===e.a?u[t]:u[t]-s)),n=[0,0,0];n[e.a]=e.s[e.a];let r=e.a===0?t[2]+h:t[0]+p,i=e.a===1?t[2]+h:t[1]+m;this.vert(l,t[0],t[1],t[2],n[0],n[1],n[2],r,i)}for(let e of ov)l.i.push(f+e);if(s>0)for(let e of sv)l.i.push(f+e);return c&&this.solid(t,n,r,i,a,o,c),this}chip(e,t,n,r,i,a,o,s=0){return this.box(e,t,n,r,i,a,o,s,0)}face(e,t,n,r,i){let a=e.p,o=(e,t)=>a[3*e+t],s=[0,1,2].map(e=>o(n,e)-o(t,e)),c=[0,1,2].map(e=>o(r,e)-o(t,e));(s[1]*c[2]-s[2]*c[1])*i[0]+(s[2]*c[0]-s[0]*c[2])*i[1]+(s[0]*c[1]-s[1]*c[0])*i[2]>=0?e.i.push(t,n,r):e.i.push(t,r,n)}nrm(e){if(!this.nm)return e;let t=new H(...e).applyMatrix3(this.nm);return[t.x,t.y,t.z]}sheet(e,t,n,r,i,a,{fit:o=null,occ:s=1,solid:c=!0,soft:l=0}={}){let u=this.buf(e),d={xy:(e,t,n)=>[e,t,n],xz:(e,t,n)=>[e,n,t],zy:(e,t,n)=>[n,t,e]}[t],[f,p,m]=this.off,h={xy:[f,p],xz:[f,m],zy:[m,p]}[t],g=n.map(rv);v1.isClockWise(g)&&g.reverse();let _=(r||[]).map((e,t)=>{let n=Math.sin(t*7.7)*.012,r=e.map(e=>new z(e[0]+n,e[1]));return v1.isClockWise(r)||r.reverse(),r}),v=v1.triangulateShape(g,_),y=g.concat(..._),b=e=>o?[(e.x-o[0])/o[2],(e.y-o[1])/o[3]]:[e.x+h[0],e.y+h[1]];for(let e of[1,0]){let t=d(0,0,e?1:-1),n=u.count,r=this.nrm(t);for(let n of y){let r=d(n.x,n.y,e?i+a:i);this.vert(u,...r,...t,...b(n))}for(let e of v)this.face(u,n+e[0],n+e[1],n+e[2],r)}for(let e of[g,..._])for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length],o=r.x-n.x,s=r.y-n.y,c=Math.hypot(o,s)||1,f=d(s/c,-o/c,0),p=this.nrm(f),m=u.count,[h,g]=b(n),[_,v]=b(r);l&&(f=d(s/c*.62,-o/c*.62,.78*l)),this.vert(u,...d(n.x,n.y,i),...f,h,g),this.vert(u,...d(r.x,r.y,i),...f,_,v),this.vert(u,...d(r.x,r.y,i+a),...f,_,v),this.vert(u,...d(n.x,n.y,i+a),...f,h,g),this.face(u,m,m+1,m+2,p),this.face(u,m,m+2,m+3,p)}if(c){let e=[1e9,1e9],t=[-1e9,-1e9];for(let n of g)e=[Math.min(e[0],n.x),Math.min(e[1],n.y)],t=[Math.max(t[0],n.x),Math.max(t[1],n.y)];let n=d(e[0],e[1],i),r=d(t[0],t[1],i+a);this.solid(...n,r[0]-n[0],r[1]-n[1],r[2]-n[2],s)}return this}prism(e,t,n,r,i,a=.5,o=1,s=0){let c=this.buf(e),l={xy:(e,t,n)=>[e,t,n],xz:(e,t,n)=>[e,n,t],zy:(e,t,n)=>[n,t,e]}[t],[u,d,f]=this.off,p={xy:[u,d],xz:[u,f],zy:[f,d]}[t],m=n.map(rv);v1.isClockWise(m)&&m.reverse();let h=m.length,g=m.map((e,t)=>{let n=m[(t+1)%h],r=Math.hypot(n.x-e.x,n.y-e.y)||1;return[(n.y-e.y)/r,-(n.x-e.x)/r]}),_=m.map((e,t)=>{let n=g[(t+h-1)%h],r=g[t],i=[n[0]+r[0],n[1]+r[1]],o=Math.max(.5,(i[0]*i[0]+i[1]*i[1])/2);return new z(e.x-i[0]/o*a,e.y-i[1]/o*a)}),v=v1.triangulateShape(_,[]);for(let e of[1,0]){let t=l(0,0,e?1:-1),n=this.nrm(t),o=c.count,u=e?r+i:r,d=e?u-a:u+a;for(let e of _)this.vert(c,...l(e.x,e.y,u),...t,e.x+p[0],e.y+p[1]);for(let e of v)this.face(c,o+e[0],o+e[1],o+e[2],n);for(let n=0;n<h;n++){let r=(n+1)%h,i=l(g[n][0],g[n][1],0),a=c.count,o=this.nrm(i.map((e,n)=>e+t[n])),f=s&&s===(e?1:-1)?i.map((e,n)=>e*.62+t[n]*.78):i;this.vert(c,...l(_[n].x,_[n].y,u),...t,_[n].x+p[0],_[n].y+p[1]),this.vert(c,...l(_[r].x,_[r].y,u),...t,_[r].x+p[0],_[r].y+p[1]),this.vert(c,...l(m[r].x,m[r].y,d),...f,m[r].x+p[0],m[r].y+p[1]),this.vert(c,...l(m[n].x,m[n].y,d),...f,m[n].x+p[0],m[n].y+p[1]),this.face(c,a,a+1,a+2,o),this.face(c,a,a+2,a+3,o)}}for(let e=0;e<h;e++){let t=(e+1)%h,n=l(g[e][0],g[e][1],0),o=this.nrm(n),s=c.count,u=m[e].distanceTo(m[t]);for(let[o,s,d]of[[m[e],r+a,0],[m[t],r+a,u],[m[t],r+i-a,u],[m[e],r+i-a,0]])this.vert(c,...l(o.x,o.y,s),...n,d,s);this.face(c,s,s+1,s+2,o),this.face(c,s,s+2,s+3,o)}if(o){let e=m.map(e=>e.x),t=m.map(e=>e.y),n=l(Math.min(...e),Math.min(...t),r),a=l(Math.max(...e),Math.max(...t),r+i);this.solid(...n,a[0]-n[0],a[1]-n[1],a[2]-n[2],o)}return this}loft(e,t,n,r,i,a,o=!1){let s=this.buf(e),c={xy:(e,t,n)=>[e,t,n],xz:(e,t,n)=>[e,n,t],zy:(e,t,n)=>[n,t,e]}[t],l=(e,t)=>typeof e==`function`?e(...t):e,u=n.length,d=uv(n)>0==!o?1:-1;for(let e=0;e<u;e++){let t=(e+1)%u,o=[[n[e],r],[n[t],r],[i[t],a],[i[e],a]].map(([e,t])=>[e[0],e[1],l(t,e)]),f=[0,1,2].map(e=>o[1][e]-o[0][e]+o[2][e]-o[3][e]),p=[0,1,2].map(e=>o[3][e]-o[0][e]+o[2][e]-o[1][e]),m=[f[1]*p[2]-f[2]*p[1],f[2]*p[0]-f[0]*p[2],f[0]*p[1]-f[1]*p[0]],h=Math.hypot(...m);if(h<1e-9)continue;let g=[f[1]*d,-f[0]*d],_=m[0]*g[0]+m[1]*g[1];m=m.map(e=>e/h*(_<0?-1:1));let v=c(...m),y=s.count;for(let e of o)this.vert(s,...c(...e),...v,e[0]+e[2],e[1]);this.face(s,y,y+1,y+2,this.nrm(v)),this.face(s,y,y+2,y+3,this.nrm(v))}return this}relief(e,t,n){let r=this.buf(e),i=t.map(rv),a=v1.triangulateShape(i,[]),o=r.count,s=t.map(e=>[e[0],e[1],n(...e)]),c=[0,0,0];for(let[e,t,n]of a){let r=[0,1,2].map(n=>s[t][n]-s[e][n]),i=[0,1,2].map(t=>s[n][t]-s[e][t]),a=[r[1]*i[2]-r[2]*i[1],r[2]*i[0]-r[0]*i[2],r[0]*i[1]-r[1]*i[0]],o=a[2]>0?-1:1;c=c.map((e,t)=>e+a[t]*o)}let l=Math.hypot(...c);c=c.map(e=>e/l);for(let e of s)this.vert(r,...e,...c,e[0]+this.off[0],e[1]+this.off[1]);for(let e of a)this.face(r,o+e[0],o+e[1],o+e[2],this.nrm(c));return this}cyl(e,t,n,r,i,a,o=`y`,s=16,c=i,l=0,u=!0){let d=this.buf(e),f={x:(e,t,n)=>[n,e,t],y:(e,t,n)=>[e,n,t],z:(e,t,n)=>[e,t,n]}[o],p=d.count,m=(i-c)/a;for(let e=0;e<=s;e++){let o=e/s*Math.PI*2,l=Math.cos(o),u=Math.sin(o),p=f(l,u,m),h=Math.hypot(...p),g=p.map(e=>e/h);for(let[e,s]of[[0,i],[a,c]]){let a=f(l*s,u*s,e);this.vert(d,t+a[0],n+a[1],r+a[2],...g,o*i,e)}}for(let e=0;e<s;e++){let t=(e+.5)/s*Math.PI*2,n=this.nrm(f(Math.cos(t),Math.sin(t),0)),r=p+e*2;this.face(d,r,r+1,r+3,n),this.face(d,r,r+3,r+2,n)}if(u)for(let[e,o,l]of[[0,i,-1],[a,c,1]]){if(o<=0)continue;let i=f(0,0,l),a=this.nrm(i),c=f(0,0,e),u=this.vert(d,t+c[0],n+c[1],r+c[2],...i,0,0),p=d.count;for(let a=0;a<=s;a++){let c=a/s*Math.PI*2,l=f(Math.cos(c)*o,Math.sin(c)*o,e);this.vert(d,t+l[0],n+l[1],r+l[2],...i,Math.cos(c)*o,Math.sin(c)*o)}for(let e=0;e<s;e++)this.face(d,u,p+e,p+e+1,a)}if(l){let e=f(-Math.max(i,c),-Math.max(i,c),0),o=f(Math.max(i,c),Math.max(i,c),a);this.solid(t+e[0],n+e[1],r+e[2],o[0]-e[0],o[1]-e[1],o[2]-e[2],l)}return this}tube(e,t,n,{seg:r=8,step:i=6,flat:a=1,occ:o=.7,closed:s=!1,tension:c=.5}={}){let l=this.buf(e),u=new f_(t.map(e=>new H(...e)),s,`catmullrom`,c),d=Math.max(4,Math.ceil(u.getLength()/i)),f=u.computeFrenetFrames(d,s),p=l.count,m=0,h=null;for(let e=0;e<=d;e++){let t=u.getPointAt(e/d),i=f.normals[e],s=f.binormals[e];h&&(m+=t.distanceTo(h)),h=t;for(let e=0;e<=r;e++){let o=e/r*Math.PI*2,c=Math.cos(o),u=Math.sin(o),d=i.clone().multiplyScalar(c*n).addScaledVector(s,u*n);d.y*=a;let f=i.clone().multiplyScalar(c).addScaledVector(s,u);f.y/=a,f.normalize(),this.vert(l,t.x+d.x,t.y+d.y,t.z+d.z,f.x,f.y,f.z,e/r*n*6.28,m)}o&&e%2==0&&this.solid(t.x-n,t.y-n*a,t.z-n,n*2,n*2*a,n*2,o)}for(let e=0;e<d;e++)for(let t=0;t<r;t++){let n=p+e*(r+1)+t,i=n+r+1,a=[l.n[3*n]+l.n[3*i+3],l.n[3*n+1]+l.n[3*i+4],l.n[3*n+2]+l.n[3*i+5]];this.face(l,n,n+1,i+1,a),this.face(l,n,i+1,i,a)}return this}label(e,t,n,r,i,a,o,s=0,c=o.sheet??`decal`){let l=this.buf(c),[u,d,f,p]=o,m={top:[[1,0,0],[0,0,1],[0,1,0]],front:[[1,0,0],[0,1,0],[0,0,-1]],back:[[-1,0,0],[0,1,0],[0,0,1]],left:[[0,0,-1],[0,1,0],[-1,0,0]],right:[[0,0,1],[0,1,0],[1,0,0]]}[e],[h,g]=m,_=m[2],v=this.nrm(_);for(let e=0;e<s;e++)[h,g]=[g,h.map(e=>-e)];let y=l.count,b=[t,n,r];for(let[e,t]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){let n=b.map((n,r)=>n+h[r]*e*i+g[r]*t*a);this.vert(l,...n,..._,e<0?u:f,t<0?d:p)}return this.face(l,y,y+1,y+2,v),this.face(l,y,y+2,y+3,v),this}flush(){let e=[];for(let[t,n]of this.bufs){if(!n.i.length)continue;let r=new Float32Array(n.p),i=new Float32Array(n.n),a=n.count>65535?new Uint32Array(n.i):new Uint16Array(n.i);for(let e=2;e<r.length;e+=3)r[e]=-r[e],i[e]=-i[e];for(let e=0;e<a.length;e+=3){let t=a[e+1];a[e+1]=a[e+2],a[e+2]=t}let o=new Tc;o.setAttribute(`position`,new mc(r,3)),o.setAttribute(`normal`,new mc(i,3)),o.setAttribute(`uv`,new mc(new Float32Array(n.t),2)),o.setIndex(new mc(a,1)),e.push({mat:t,geo:o})}return e}},uv=e=>e.reduce((t,n,r)=>{let i=e[(r+1)%e.length];return t+n[0]*i[1]-i[0]*n[1]},0)/2,dv=(e,t)=>{let n=e.length,r=uv(e)>0?1:-1,i=e.map((t,i)=>{let a=e[(i+1)%n],o=Math.hypot(a[0]-t[0],a[1]-t[1])||1;return[-(a[1]-t[1])/o*r,(a[0]-t[0])/o*r]});return e.map((e,r)=>{let a=i[(r+n-1)%n],o=i[r],s=[a[0]+o[0],a[1]+o[1]],c=Math.max(.5,(s[0]*s[0]+s[1]*s[1])/2);return[e[0]+s[0]/c*t,e[1]+s[1]/c*t]})},fv=(e,t,n,r,i,a)=>{let o=[],s=i*.866;for(let c=0;(c+.5)*s<r;c++)for(let l=0;(l+(c%2?1:.5))*i+a<n+.4;l++){let n=e+(l+(c%2?1:.5))*i,u=t+(c+.5)*s;u+a>t+r||o.push([0,1,2,3,4,5].map(e=>[n+Math.cos((e+.5)*Math.PI/3)*a,u+Math.sin((e+.5)*Math.PI/3)*a]))}return o},q=(e,t,n,r)=>[[e,t],[e+n,t],[e+n,t+r],[e,t+r]],J=(e,t,n,r,i,a=4)=>{let o=[];i=Math.min(i,n/2,r/2);for(let[s,c,l]of[[e+n-i,t+i,-90],[e+n-i,t+r-i,0],[e+i,t+r-i,90],[e+i,t+i,180]])for(let e=0;e<=a;e++){let t=(l+90*e/a)*Math.PI/180;o.push([s+Math.cos(t)*i,c+Math.sin(t)*i])}return o},Y=(e,t,n,r=24)=>Array.from({length:r},(i,a)=>{let o=a/r*Math.PI*2;return[e+Math.cos(o)*n,t+Math.sin(o)*n]}),pv=(e,t,n,r,i,a,o,s=o,c=0)=>{let l=[],u=n/i,d=r/a;for(let n=0;n<i;n++)for(let r=0;r<a;r++){let i=e+(n+.5)*u-o/2,a=t+(r+.5)*d-s/2;l.push(c?J(i,a,o,s,c,2):q(i,a,o,s))}return l},mv=e=>()=>{e|=0,e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296},hv=(e,t)=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,n},gv=(e,t,n,r=8)=>{let i=new a_(e);return i.anisotropy=r,n&&(i.colorSpace=xr),t&&(i.wrapS=i.wrapT=tt,i.repeat.set(1/t[0],1/t[1])),i};function _v(){let e=hv(512,512),t=e.getContext(`2d`),n=t.createImageData(512,512),r=mv(7),i=[];for(let e=0;e<1500;e++)i.push([r()*512,r()*512,r(),r()*Math.PI]);let a=Array.from({length:1024},()=>[]);i.forEach((e,t)=>{for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++)a[(Math.floor(e[1]/16)+r+32)%32*32+(Math.floor(e[0]/16)+n+32)%32].push(t)});for(let e=0;e<512;e++)for(let t=0;t<512;t++){let o=1e9,s=0;for(let n of a[Math.floor(e/16)*32+Math.floor(t/16)]){let r=Math.abs(i[n][0]-t),a=Math.abs(i[n][1]-e);r=Math.min(r,512-r),a=Math.min(a,512-a);let c=r*r+a*a;c<o&&(o=c,s=n)}let c=i[s],l=Math.sin((t*Math.cos(c[3])+e*Math.sin(c[3]))*.9)*.03,u=.6+(c[2]-.5)*.06+l*.5+(r()-.5)*.05,d=(e*512+t)*4;n.data[d]=255*(.955+(c[2]-.5)*.016+Math.sin(e*1.9+Math.sin(t*.05))*.004+(r()-.5)*.012),n.data[d+1]=255*Math.min(1,u*1.5),n.data[d+2]=255,n.data[d+3]=255}t.putImageData(n,0,0);let o=hv(512,512),s=o.getContext(`2d`),c=s.createImageData(512,512);for(let e=0;e<n.data.length;e+=4){let t=n.data[e];c.data[e]=c.data[e+1]=c.data[e+2]=t,c.data[e+3]=255}return s.putImageData(c,0,0),{rough:e,col:o}}var vv=(e,t,n,r,i)=>{let a=hv(e,e),o=a.getContext(`2d`),s=o.createImageData(e,e),c=mv(r);for(let e=0;e<s.data.length;e+=4){let r=t+(n-t)*c();s.data[e]=s.data[e+1]=s.data[e+2]=r,s.data[e+3]=255}if(o.putImageData(s,0,0),!i)return a;let l=hv(e,e),u=l.getContext(`2d`);u.filter=`blur(${i}px)`;for(let t of[-e,0,e])for(let n of[-e,0,e])u.drawImage(a,t,n);return l},yv=()=>{let e=hv(64,64),t=e.getContext(`2d`);t.fillStyle=`#17181a`,t.fillRect(0,0,64,64),t.lineWidth=5;for(let e=-64;e<128;e+=16)t.strokeStyle=`#34363a`,t.beginPath(),t.moveTo(e,0),t.lineTo(e+64,64),t.stroke(),t.strokeStyle=`#25272a`,t.beginPath(),t.moveTo(e+64,0),t.lineTo(e,64),t.stroke();return e};function bv(e,t,n,{base:r=`#0d4a30`,trace:i=`rgba(46,128,84,.55)`,dense:a=1,draw:o=null}={}){let s=hv(e,t),c=s.getContext(`2d`),l=mv(n);c.fillStyle=r,c.fillRect(0,0,e,t);for(let n=0;n<26*a;n++)c.fillStyle=`rgba(${l()<.5?`6,40,26`:`26,98,62`},${.1+l()*.16})`,c.fillRect(l()*e,l()*t,e*(.05+l()*.2),t*(.04+l()*.16));let u=Math.max(e,t)/512;c.lineCap=`round`,c.lineJoin=`round`;for(let n=0;n<74*a;n++){let n=3+Math.floor(l()*11),r=u*(1.5+l()),a=l()<.5,o=l()*e,s=l()*t,d=(.12+l()*.3)*Math.max(e,t)*.6,f=(l()<.5?-1:1)*u*(6+l()*34);c.strokeStyle=i,c.lineWidth=u*.55;for(let e=0;e<n;e++){if(c.beginPath(),a){let t=s+e*r;c.moveTo(o,t),c.lineTo(o+d*.4,t),c.lineTo(o+d*.4+Math.abs(f),t+f),c.lineTo(o+d,t+f)}else{let t=o+e*r;c.moveTo(t,s),c.lineTo(t,s+d*.4),c.lineTo(t+f,s+d*.4+Math.abs(f)),c.lineTo(t+f,s+d)}c.stroke()}}for(let n=0;n<1500*a;n++){let n=l()*e,r=l()*t,i=u*(.5+l()*.35);c.fillStyle=`rgba(150,170,120,.5)`,c.beginPath(),c.arc(n,r,i,0,7),c.fill(),c.fillStyle=`rgba(4,26,16,.9)`,c.beginPath(),c.arc(n,r,i*.45,0,7),c.fill()}c.fillStyle=`rgba(226,234,222,.72)`,c.font=`${Math.round(u*3.4)}px sans-serif`;for(let n=0;n<120*a;n++)c.fillText(`CRULQ`[Math.floor(l()*5)]+Math.floor(10+l()*890),l()*e,l()*t);return o&&o(c,e,t,l),s}var xv=2048;function Sv(e){let t={},n=[],r=4,i=4,a=0,o=(e,t)=>(e[5]||0)-(t[5]||0)||t[2]*t[3]-e[2]*e[3];for(let t of[...e].sort(o)){let e=Math.round(t[1]*t[3]),o=Math.round(t[2]*t[3]);r+e+4>xv&&(r=4,i+=a+6,a=0),n.push([t,r,i,e,o]),r+=e+6,a=Math.max(a,o)}let s=Math.min(xv*2,Math.ceil((i+a+4)/256)*256),c=hv(xv,s),l=c.getContext(`2d`);for(let[[e,r,i,a,o],c,u,d,f]of n)u+f>s&&console.warn(`atlas full`,e),l.save(),l.translate(c,u),l.beginPath(),l.rect(0,0,d,f),l.clip(),l.scale(a,a),l.textBaseline=`middle`,l.textAlign=`center`,o(l,r,i),l.restore(),t[e]=[c/xv,1-(u+f)/s,(c+d)/xv,1-u/s];return{canvas:c,uv:t}}var Cv=()=>({tAo0:{value:null},tAo1:{value:null},uAoMin:{value:new H},uAoInv:{value:new H(1,1,1)}}),wv=null;function Tv(e){if(wv)return wv;let t=_v(),n={sr:gv(t.rough,[110,110]),sc:gv(t.col,[110,110],!0),pl:gv(vv(256,90,165,3,.7),[14,14]),br:gv(yv(),[7,7],!0),at:gv(e.atlas,null,!0,16),brush:gv(vv(128,120,200,5),[3,160]),tile:gv(e.tile,[70,70],!0),tile2:gv(e.tile2,[40,40],!0)};return wv=n,n}function Ev(e,t,n,r){let i=Tv(e),a={},o=(e,t)=>{a[e]=new S1(t),a[e].name=e,n&&function(e,t){e.onBeforeCompile=e=>{Object.assign(e.uniforms,t),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vMp;`).replace(`#include <project_vertex>`,`#include <project_vertex>
{ vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vMp=q.xyz; }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vMp; uniform highp sampler3D tAo0; uniform highp sampler3D tAo1; uniform vec3 uAoMin,uAoInv;
float aoCube(vec3 w, vec3 n){ vec3 p=vec3(w.x,w.y,-w.z); n.z=-n.z; vec3 c=(p-uAoMin)*uAoInv; vec3 a=texture(tAo0,c).rgb,b=texture(tAo1,c).rgb,q=n*n;
return q.x*(n.x>0.?a.r:a.g)+q.y*(n.y>0.?a.b:b.r)+q.z*(n.z>0.?b.g:b.b); }`).replace(`#include <aomap_fragment>`,`#include <aomap_fragment>
{ vec3 wn=inverseTransformDirection(normalize(vNormal)*(gl_FrontFacing?1.:-1.),viewMatrix); vec3 wm=inverseTransformDirection(normal,viewMatrix); vec3 wr=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
vec3 q=vMp+wn*2.6; float d=aoCube(q,wm); float s=aoCube(q+wr*3.,normalize(wr+wm*.35));
d=.09+.91*d; s=.08+.92*s;
reflectedLight.indirectDiffuse*=d; reflectedLight.indirectSpecular*=mix(s,s*d,.35); reflectedLight.directSpecular*=mix(.35,1.,d); }`)},e.customProgramCacheKey=()=>`ao`+(e.side||0)}(a[e],n)},s=e=>new W(e);o(`steel`,{color:s(`#c9cdcf`),metalness:.9,roughness:.6,roughnessMap:i.sr,map:i.sc}),o(`steelLight`,{color:s(`#cfd3d5`),metalness:.86,roughness:.62,roughnessMap:i.sr,map:i.sc}),o(`nickel`,{color:s(`#c6c6c3`),metalness:1,roughness:.3}),o(`screw`,{color:s(`#b9bbbb`),metalness:1,roughness:.32}),o(`fin`,{color:s(`#b7aea3`),metalness:1,roughness:.4,roughnessMap:i.brush}),o(`finDark`,{color:s(`#5d5750`),metalness:.9,roughness:.55}),o(`alu`,{color:s(`#dfe2e4`),metalness:1,roughness:.36}),o(`copper`,{color:s(`#d98a5f`),metalness:1,roughness:.27}),o(`gold`,{color:s(`#d8b45e`),metalness:1,roughness:.32}),o(`carrier`,{color:s(`#a4a19a`),metalness:.72,roughness:.36,bumpMap:i.pl,bumpScale:.2}),o(`coverSteel`,{color:s(`#c4c9ca`),metalness:.84,roughness:.66,roughnessMap:i.sr,map:i.sc}),o(`gunmetal`,{color:s(`#94969a`),metalness:.5,roughness:.42,bumpMap:i.pl,bumpScale:.25});let c=(e,t,n=.56,r=.6)=>o(e,{color:s(t),metalness:0,roughness:n,bumpMap:r?i.pl:null,bumpScale:r});c(`black`,`#1d1e20`,.52),c(`blackSoft`,`#26272a`,.7),c(`blackMat`,`#18191b`,.62,.35),c(`panel`,`#0a0b0c`,.22,0),c(`ear`,`#26272a`,.56,.9),c(`hexGrid`,`#4a4d52`,.5,.2),c(`orangeRing`,`#b9552b`,.5,.2),c(`orange`,`#d23c00`,.52,.35),c(`blue`,`#3d76c4`,.52,.35),c(`lime`,`#9fdc12`,.42,.2),c(`ivory`,`#ecece4`,.45,.2),c(`grey`,`#84878b`,.55,.3),c(`chip`,`#131416`,.5,.15),c(`dieTop`,`#26282b`,.4,0),c(`maroon`,`#5b1626`,.4,0),c(`teal`,`#0f9d9c`,.5,.2),c(`vga`,`#1c49c8`,.5,.2),c(`socket`,`#0f1012`,.42,.2),c(`sticker`,`#eeeeea`,.62,0),c(`red`,`#a51d22`,.5,0),c(`yellow`,`#d9b51c`,.5,0),c(`green`,`#1d7a37`,.5,0),c(`cableBlue`,`#2d4fae`,.5,0),o(`sleeve`,{color:s(`#ffffff`),map:i.br,roughness:.72,bumpMap:i.br,bumpScale:1.2}),o(`wire`,{color:s(`#141517`),roughness:.52}),o(`dark`,{color:s(`#050506`),roughness:.95}),o(`clear`,{color:s(`#dfe6ea`),roughness:.12,transparent:!0,opacity:.42,depthWrite:!1,side:2}),o(`blade`,{color:s(`#1c1d20`),roughness:.34,side:2}),o(`pcb`,{color:s(`#ffffff`),map:i.tile,roughness:.42}),o(`pcbDimm`,{color:s(`#1a6a3c`),roughness:.4,map:i.tile2}),t&&o(`pcbMain`,{color:s(`#ffffff`),map:gv(t,null,!0),roughness:.42}),o(`ledGreen`,{color:s(`#123c12`),emissive:s(`#54ff3c`),emissiveIntensity:1.5,roughness:.4}),o(`ledBlue`,{color:s(`#0e2348`),emissive:s(`#3a7bff`),emissiveIntensity:2.2,roughness:.4});let l=(e,t)=>o(e,{color:s(`#ffffff`),map:t,transparent:!0,roughness:.55,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-.25,polygonOffsetUnits:-4});return l(`decal`,i.at),r&&(r.texture??=gv(r.sheet().canvas,null,!0,16),l(`print`,r.texture),r.materials?.({plastic:c,make:o,textures:i})),o(`lcd`,{color:s(`#000000`),roughness:.25,polygonOffset:!0,polygonOffsetFactor:-.25,polygonOffsetUnits:-4}),a}var ey=`"Helvetica Neue",Arial,sans-serif`,X=(e,t,n,r,i,a=`#fff`,o=`center`,s=600)=>{e.fillStyle=a,e.textAlign=o,e.font=`${s} ${i}px ${ey}`,e.fillText(t,n,r)},Z=(e,t,n,r,i,a)=>{e.fillStyle=a,e.fillRect(t,n,r,i)},Q=(e,t,n,...r)=>{e.strokeStyle=t,e.lineWidth=n,e.beginPath(),r.forEach((t,n)=>n?e.lineTo(...t):e.moveTo(...t)),e.stroke()},ty=(e,t,n,r,i,a,o)=>{e.strokeStyle=a,e.lineWidth=o,e.strokeRect(t,n,r,i)},ny=(e,t,n,r,i,a,o,s)=>{let c=mv(s),l=i/a;e.fillStyle=o;for(let i=0;i<a;i++){let o=t,s=t+r*(i===a-1?.5:.93+c()*.07);for(;o<s;){let t=Math.min(s-o,l*(.8+c()*3.2));e.fillRect(o,n+i*l,t,l*.52),o+=t+l*.42}}},ry=(e,t,n,r,i,a,o=`#111`,s=`#fff`,c=!0)=>{let l=mv(a),u=r/i;Z(e,t,n,r,r,s),e.fillStyle=o;for(let r=0;r<i;r++)for(let a=0;a<i;a++)l()<.48&&e.fillRect(t+r*u,n+a*u,u*1.04,u*1.04);if(c)for(let[r,a]of[[0,0],[i-7,0],[0,i-7]])Z(e,t+(r-.5)*u,n+(a-.5)*u,8*u,8*u,s),Z(e,t+r*u,n+a*u,7*u,7*u,o),Z(e,t+(r+1)*u,n+(a+1)*u,5*u,5*u,s),Z(e,t+(r+2)*u,n+(a+2)*u,3*u,3*u,o)},iy=(e,t,n,r,i,a,o=`#111`)=>{let s=mv(a);e.fillStyle=o;for(let a=t;a<t+r;){let o=.12+s()*.3;e.fillRect(a,n,Math.min(o,t+r-a),i),a+=o+.12+s()*.3}},ay=(e,t,n,r,i)=>{e.fillStyle=i;for(let i=0;i<4;i++)e.save(),e.translate(t,n),e.rotate(i*Math.PI/2),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-r*.32,-r*.5,-r*.05,-r),e.quadraticCurveTo(r*.42,-r*.85,r*.12,-r*.12),e.fill(),e.restore()},oy=(e,t,n,r,i)=>{Q(e,i,r*.12,[t-r,n],[t+r,n]),Q(e,i,r*.1,[t-r*.4,n],[t,n-r*.45],[t+r*.35,n-r*.45]),Q(e,i,r*.1,[t-r*.1,n],[t+r*.25,n+r*.45],[t+r*.55,n+r*.45]),e.fillStyle=i,e.beginPath(),e.arc(t-r,n,r*.2,0,7),e.fill(),e.beginPath(),e.moveTo(t+r*1.25,n),e.lineTo(t+r*.9,n-r*.2),e.lineTo(t+r*.9,n+r*.2),e.fill()},sy=(e,t,n,r,i)=>Q(e,i,r*.16,[t-r,n],[t-r*.35,n],[t,n-r],[t+r*.1,n+r],[t+r*.4,n],[t+r,n]),cy=(e,t,n,r,i)=>{e.strokeStyle=i,e.lineWidth=r*.2,e.beginPath(),e.arc(t,n,r*.75,-.9,Math.PI+.9),e.stroke(),Q(e,i,r*.2,[t,n-r],[t,n-r*.1])},ly=`#b8382c`,uy=`#25262a`,dy=`#74777c`;function fy(){let e=[],t=(t,n,r,i,a)=>e.push([t,n,r,i,a]);t(`reg`,86,34,7,e=>{Z(e,0,0,86,34,`#0e0f10`),ny(e,1.6,1.6,82.8,8,7,`#d9d9d6`,3),ny(e,1.6,10.6,54,21.6,17,`#c9c9c6`,4),e.strokeStyle=`#e6e6e2`,e.lineWidth=.9,e.beginPath(),e.arc(69,20,6.6,0,7),e.stroke(),ty(e,66.8,15.8,4.4,7.4,`#e6e6e2`,.7),Z(e,67.6,21.4,2.8,2.8,`#e6e6e2`),Q(e,`#e6e6e2`,.9,[64.4,15.4],[73.6,24.6]),ny(e,60,28.6,20,4,3,`#c9c9c6`,9)}),t(`config`,157,62,6,e=>{Z(e,0,0,157,62,`#3a3d45`),Z(e,1.2,6.4,154.6,54.4,`#f1f1ee`),X(e,`Configuration and Layout`,2.6,3.5,4.3,`#fff`,`left`,700),Z(e,2.8,8.4,2,2,ly),X(e,`Hot Swap (terracotta)`,5.6,9.5,1.9,uy,`left`,500),Z(e,40,8.4,2,2,`#5f9be6`),X(e,`Touchpoint (blue)`,42.8,9.5,1.9,uy,`left`,500),X(e,`Front View`,2.8,13.6,2.4,uy,`left`,700),X(e,`Rear View`,2.8,36.4,2.4,uy,`left`,700),Q(e,`#55585e`,.35,[1.2,33.6],[116,33.6]),Q(e,`#55585e`,.35,[116,6.4],[116,60.8]),Z(e,29,17.4,64,12.4,`#dfe0de`),ty(e,29,17.4,64,12.4,dy,.25),Z(e,72,18.4,18,1.4,`#5f9be6`);for(let t=0;t<4;t++)for(let n=0;n<2;n++)Z(e,29.6+t*15.8,21.6+n*4,15.2,3.6,ly),X(e,String(t*2+n),37+t*15.8,23.5+n*4,2.3,`#fff`);X(e,`Hard Drives`,61,31.6,1.7,dy,`center`,500),ny(e,30,13.4,60,2.6,2,dy,12),Z(e,29,41,64,11.4,`#dfe0de`),ty(e,29,41,64,11.4,dy,.25);for(let t=0;t<3;t++)for(let n=0;n<9;n++)Z(e,31+t*17+n*1.55,42.2,1.1,2.4,`#a9acae`);for(let t=0;t<4;t++)Z(e,47+t*4,48.4,2.8,2.2,`#fff`);Z(e,66.6,46.6,12.6,5.4,ly),Z(e,79.8,46.6,12.6,5.4,ly),X(e,`Power Supplies`,79,54.6,1.7,dy,`center`,500),ny(e,30,37.4,58,2.4,2,dy,14),ny(e,30,54,34,4,3,dy,15),X(e,`Icon Legend`,153,9.7,2.2,uy,`right`,700),[[`Status`,0],[`System ID`,1],[`Express Service Tag`,2]].forEach(([t,n])=>{sy(e,122.5,18+n*13,1.8,uy),X(e,t,126.6,18+n*13,1.8,uy,`left`,500),ty(e,146.6,16.2+n*13,3.4,3.4,uy,.35),ny(e,151.4,17+n*13,4,2.2,2,dy,20+n)})}),t(`swap`,74,62,6,e=>{Z(e,0,0,74,62,`#f3f3f0`),Z(e,0,.6,16,2.8,ly),X(e,`Hot Swap`,8,2.1,2,`#fff`),Q(e,ly,.5,[0,3.4],[74,3.4]),[[`Power Supply`,0],[`Hard Drive`,37.6]].forEach(([t,n],r)=>{Z(e,n,5,36,2.8,ly),X(e,t,n+1.4,6.5,2,`#fff`,`left`);for(let t=0;t<2;t++){let i=10+t*26;e.strokeStyle=`#54575c`,e.lineWidth=.28,e.beginPath(),e.arc(n+2.6,i+1.6,1.5,0,7),e.stroke(),X(e,String(t+1),n+2.6,i+1.7,1.8,uy),Q(e,`#54575c`,.35,[n+5,i+15],[n+21,i+21],[n+33,i+13],[n+17,i+7.5],[n+5,i+15]),Q(e,`#54575c`,.3,[n+5,i+15],[n+5,i+18],[n+21,i+24],[n+33,i+16],[n+33,i+13]),Q(e,`#8b8e92`,.25,[n+21,i+21],[n+21,i+24]),e.fillStyle=`rgba(120,124,128,.35)`,e.beginPath(),e.moveTo(n+5,i+15),e.lineTo(n+21,i+21),e.lineTo(n+21,i+24),e.lineTo(n+5,i+18),e.fill(),Q(e,uy,.7,[n+24,i+5+r*2],[n+28,i+9+r*2])}})}),t(`qrl`,50,62,6,e=>{Z(e,0,0,50,62,`#f1f1ee`),Z(e,0,0,50,42,`#3a3d45`),X(e,`Quick Resource Locator`,25,3.4,3.5,`#fff`,`center`,700),ry(e,10,7,30,29,77),ny(e,12,38.4,26,2,1,`#d8d9da`,5);for(let t=0;t<3;t++)for(let n=0;n<2;n++)ty(e,3+t*16,45.4+n*7.4,3.2,3.2,uy,.35),ny(e,7.4+t*16,46+n*7.4,9,2.4,2,dy,40+t*2+n)}),t(`psumap`,100,110,7,e=>{let t=`#e9e9e6`;Q(e,t,.45,[.6,108.5],[.6,47.5],[46,47.5],[46,30],[64,30],[64,22],[98.6,22],[98.6,108.5],[.6,108.5]);let n=(n,r)=>r.forEach((r,i)=>{Z(e,n+i*2.6,58,1.5,40,t),X(e,String(r),n+i*2.6+.75,101,1.7,t)}),r=[3,7,11,4,8,12],i=[10,6,2,9,5,1];n(3,r),n(33.4,[...i,...r]),n(80.6,i);for(let[n,r]of[[24.4,`1`],[71,`2`]])e.fillStyle=t,e.beginPath(),e.roundRect(n-3.4,64,9.6,9.6,1),e.fill(),X(e,r,n+1.4,69,5,`#17181a`);Z(e,40.4,26,2,30,t),Z(e,46.6,26,2,30,t),X(e,`RISER 3`,35,36,2.2,t),Z(e,78,30,2,24,t),Z(e,84,30,2,24,t),X(e,`RISER 2`,71,27.4,2.2,t),X(e,`RISER 1`,92,27.4,2.2,t),e.setLineDash([1.2,.9]),ty(e,62.6,45,13,10,t,.4),e.setLineDash([]),X(e,`RAID`,69,50,2.6,t),e.fillStyle=t,e.beginPath(),e.arc(57,53,2,0,7),e.fill(),X(e,`BATTERY`,57,49,1.8,t),X(e,`SYSTEM`,53,34,1.7,t),X(e,`BOARD`,53,36.2,1.7,t),X(e,`RELEASE`,53,38.4,1.7,t),e.fillStyle=`#4a86e0`,e.beginPath(),e.arc(57.4,41.5,1,0,7),e.fill(),e.beginPath(),e.arc(25.8,81,1.3,0,7),e.fill(),X(e,`SYSTEM`,25.8,85,1.7,t),X(e,`BOARD`,25.8,87.2,1.7,t),X(e,`HANDLE`,25.8,89.4,1.7,t),Z(e,4,49,16,1.7,t),Z(e,24,49,12,1.7,t),ay(e,6,105,1.2,t)}),t(`pe`,40,5,16,e=>X(e,`PowerEdge R720`,20,2.6,4.1,`#eceeee`,`center`,700)),t(`est`,11,2.6,24,e=>{e.fillStyle=`#3d74e4`,e.beginPath(),e.roundRect(0,0,11,2.6,1.3),e.fill(),X(e,`EST`,5.5,1.42,2,`#cfe0ff`,`center`,700)}),t(`btns`,17,5,16,e=>{e.strokeStyle=`#6d7075`,e.lineWidth=.22,e.beginPath(),e.roundRect(.3,.6,16.4,3.8,.9),e.stroke(),Q(e,`#e4e6e8`,.5,[3.6,1.6],[2.4,2.5],[3.6,3.4]),Q(e,`#e4e6e8`,.5,[7.4,2.4],[8.2,3.3],[9.8,1.6]),Q(e,`#e4e6e8`,.5,[13.4,1.6],[14.6,2.5],[13.4,3.4])}),t(`pwr`,4,4,22,e=>cy(e,2,2.2,1.4,`#a8d59c`)),t(`idi`,3,3,24,e=>{e.strokeStyle=`#d8dadc`,e.lineWidth=.3,e.beginPath(),e.arc(1.5,1.5,1.15,0,7),e.stroke(),X(e,`i`,1.5,1.6,1.9,`#d8dadc`,`center`,700)}),t(`moni`,6,3.4,20,e=>{ty(e,1.4,.7,3.2,2,`#d8dadc`,.3),Q(e,`#d8dadc`,.3,[.5,.7],[.5,2.7]),Q(e,`#d8dadc`,.3,[5.5,.7],[5.5,2.7])}),t(`usb`,7,3,20,e=>oy(e,3.2,1.5,2,`#e4e6e8`)),t(`vfl`,3.4,4,22,e=>{e.strokeStyle=`#e4e6e8`,e.lineWidth=.35,e.strokeRect(.5,.4,2.4,3.2),Z(e,1,.9,1.4,1,`#e4e6e8`)}),t(`dvd`,14,7,14,e=>{e.save(),e.transform(1,0,-.18,1,.8,0),X(e,`DVD`,7,2.7,4.6,`#e8e9ea`,`center`,800),e.restore(),e.fillStyle=`#e8e9ea`,e.beginPath(),e.ellipse(7,5.1,5.4,.55,0,0,7),e.fill(),X(e,`ROM`,7,6.4,1.3,`#e8e9ea`)});for(let[e,n]of[[0,1],[2,3],[4,5],[6,7]])t(`bay`+e,2.6,6,20,t=>{X(t,e,1.3,1.6,2.5,`#e8eaec`),X(t,n,1.3,4.5,2.5,`#e8eaec`)});for(let e of[1,2])t(`sh`+e,17,9,12,t=>{Q(t,`rgba(6,6,7,.95)`,.55,[4.6,1.6],[8,4.5],[4.6,7.4],[1.2,4.5],[4.6,1.6],[6,2.8]),Q(t,`rgba(6,6,7,.95)`,.4,[4.6,3],[6.3,4.5],[4.6,6],[2.9,4.5],[4.6,3]),X(t,String(e),13,4.7,6.6,`rgba(6,6,7,.95)`,`center`,600)});for(let[e,n]of[[`lockOn`,0],[`lockOff`,1]])t(e,4,4.6,22,e=>{ty(e,.7,2.1,2.6,2,`#b9bcc0`,.35),e.beginPath(),e.arc(2+n*.9,1.9,.85,Math.PI,n?-.35:0),e.stroke()});t(`act`,3,3,24,e=>sy(e,1.5,1.5,1.2,`#dfe1e3`));for(let e=1;e<=6;e++)t(`fan`+e,13,6,14,t=>{ay(t,4,3,2.5,`#eceded`),X(t,String(e),9.6,3.2,5.4,`#eceded`,`center`,700)});t(`air`,28,24,9,e=>{e.fillStyle=`rgba(4,4,5,.85)`,e.beginPath(),e.moveTo(14,1),e.lineTo(20.6,7.4),e.lineTo(18,7.4),e.lineTo(18,15.6),e.lineTo(10,15.6),e.lineTo(10,7.4),e.lineTo(7.4,7.4),e.closePath(),e.fill(),ay(e,14,10,2.6,`rgba(74,76,81,.95)`),X(e,`AIRFLOW`,14.15,20.35,4.6,`rgba(104,107,112,.8)`,`center`,700),X(e,`AIRFLOW`,14,20.2,4.6,`rgba(3,3,4,.95)`,`center`,700)}),t(`hub`,26,26,11,e=>{e.beginPath(),e.arc(13,13,12.8,0,7),e.clip(),Z(e,0,0,26,26,`#d9dadd`),e.fillStyle=`#1a1b1d`,e.beginPath(),e.moveTo(13,2.6),e.lineTo(16.6,8.6),e.lineTo(9.4,8.6),e.fill(),X(e,`DC BRUSHLESS`,13,11,2.1,`#1a1b1d`),X(e,`DC 12 V`,13,14.2,2.3,`#1a1b1d`),X(e,`CE`,7.6,18.4,4,`#1a1b1d`),ny(e,11.4,16.6,9.4,4,3,`#33353a`,6)}),t(`tag`,24,11,9,e=>{Z(e,0,0,24,11,`#f0f0ec`),ry(e,1.2,1.2,8.6,14,5,`#111`,`#f0f0ec`,!1),ny(e,11.4,1.8,11.4,7.6,5,`#2b2d30`,8)}),t(`cpu`,13,13,12,e=>{Z(e,0,0,13,13,`#e6e8e6`),ry(e,1.2,1.2,7,12,8,`#222`,`#e6e8e6`,!1),ny(e,1.2,9,10.6,3,3,`#33353a`,2)}),t(`ndcL`,25,35,9,e=>{Z(e,0,0,25,35,`#f0f0ee`),ry(e,1.4,1.4,6,11,21,`#111`,`#f0f0ee`,!1),ny(e,9,1.8,14.6,6.4,5,`#2b2d30`,22),X(e,`CE`,6.4,14.6,6.6,`#111`,`center`,500),e.strokeStyle=`#111`,e.lineWidth=.6,e.beginPath(),e.arc(18,14.4,3.4,0,7),e.stroke(),Q(e,`#111`,.7,[16.6,14.4],[17.8,15.8],[19.8,12.8]),ny(e,1.8,21,21,12,8,`#2b2d30`,23)}),t(`ndcS`,13,22,9,e=>{Z(e,0,0,13,22,`#f0f0ee`),ry(e,1.6,1.4,9.8,16,31,`#111`,`#f0f0ee`,!1),ny(e,1.4,12.6,10.2,8,6,`#2b2d30`,32)});for(let e=1;e<=4;e++)t(`p`+e,4,5,14,t=>X(t,String(e),2,2.6,5,`#e8e8e6`));t(`raid`,47,15,9,e=>{Z(e,0,0,47,15,`#eceeee`),e.strokeStyle=`#1b1c1e`,e.lineWidth=.7,e.beginPath(),e.arc(12,7.5,5,0,7),e.stroke(),X(e,`S`,12,7.7,6.6,`#1b1c1e`),Q(e,`#1b1c1e`,.7,[8.6,4],[15.4,11]),Q(e,`#d8871c`,.8,[33,2.6],[39.4,12.4],[26.6,12.4],[33,2.6],[39.4,12.4]),X(e,`!`,33,8.8,6,`#d8871c`)}),t(`dimm`,36,12,7,e=>{Z(e,0,0,36,12,`#f0f1ee`),X(e,`DDR3 ECC REG`,12.6,2.8,3,`#1b1c1e`,`center`,700),ny(e,1.6,5.4,21,5.4,4,`#2b2d30`,51),ry(e,25,1.6,8.8,14,52,`#111`,`#f0f1ee`,!1)}),t(`riser2`,27,8,11,e=>X(e,`RISER 2`,13.5,4.2,6,`#e3e4e4`,`center`,700)),t(`riser3`,27,8,11,e=>X(e,`RISER 3`,13.5,4.2,6,`#e3e4e4`,`center`,700)),t(`spA`,15,3.6,14,e=>X(e,`BP SAS A`,7.5,1.9,2.9,`#eceded`)),t(`spB`,15,3.6,14,e=>X(e,`BP SAS B`,7.5,1.9,2.9,`#eceded`)),t(`bat`,16,16,10,e=>{e.beginPath(),e.arc(8,8,8,0,7),e.clip(),Z(e,0,0,16,16,`rgba(0,0,0,0)`),X(e,`+`,8,4,5.6,`#5a5c5f`),X(e,`3 V`,8,9.4,3.8,`#5a5c5f`)}),t(`flag`,12,9,10,e=>{Z(e,0,0,12,9,`#f2f2ef`),iy(e,1.2,1,9.6,3.6,61),ny(e,1.2,5.6,9.6,2.6,2,`#2b2d30`,62)});for(let e=1;e<=7;e++)t(`n`+e,6,7,13,t=>X(t,String(e),3,3.7,7.2,`#1d1e20`,`center`,700));t(`psu1`,14,6,13,e=>{ty(e,.5,.7,4.8,4.8,`#1d1e20`,.45),Q(e,`#1d1e20`,.7,[3.5,1.4],[2.2,3.2],[3.6,3.1],[2.4,4.9]),X(e,`1`,9,3.2,6,`#1d1e20`)}),t(`psu2`,14,6,13,e=>{ty(e,.5,.7,4.8,4.8,`#1d1e20`,.45),Q(e,`#1d1e20`,.7,[3.5,1.4],[2.2,3.2],[3.6,3.1],[2.4,4.9]),X(e,`2`,9,3.2,6,`#1d1e20`)}),t(`watt`,17,17,13,e=>{e.beginPath(),e.arc(8.5,8.5,8.5,0,7),e.clip(),Z(e,0,0,17,17,`#101113`),X(e,`750W`,8.5,8.7,5,`#ececea`,`center`,700)}),t(`idrac`,18,3.4,18,e=>X(e,`iDRAC`,9,1.8,2.7,`#e3e4e4`,`center`,600)),t(`ser`,18,3.4,18,e=>{X(e,`IOIOI`,9,1.8,2.6,`#e8f4f3`,`center`,700)}),t(`mon`,12,3.4,18,e=>{ty(e,4,.6,4,2.2,`#e6ecff`,.35),Q(e,`#e6ecff`,.35,[3,.6],[3,2.8]),Q(e,`#e6ecff`,.35,[9,.6],[9,2.8])});for(let e=1;e<=4;e++)t(`g`+e,9,3,18,t=>{ty(t,1,.6,1.8,1.8,`#1d1e20`,.25),ty(t,3.2,.6,1.8,1.8,`#1d1e20`,.25),X(t,String(e),7,1.6,2.7,`#1d1e20`)});t(`id2`,5,4,18,e=>{e.strokeStyle=`#1d1e20`,e.lineWidth=.35,e.beginPath(),e.arc(2.5,2,1.5,0,7),e.stroke(),X(e,`i`,2.5,2.1,2.5,`#1d1e20`)}),t(`side1`,80,40,5,e=>{Z(e,0,0,80,40,`#111214`),ny(e,3,2.4,50,4.4,2,`#cfcfcc`,71),X(e,`CE`,11,23,10,`#e6e6e2`,`center`,500),e.strokeStyle=`#e6e6e2`,e.lineWidth=.8;for(let[t,n,r]of[[26,13,3.4],[36,13,4.2],[47,13,3.6],[58,13,3.6],[69,10,3.2],[58,23.4,3.6],[69,21,3.8]])e.beginPath(),e.arc(t,n,r,0,7),e.stroke(),e.beginPath(),e.arc(t,n,r*.42,0,7),e.stroke();ny(e,22,19.4,30,7,4,`#c5c5c2`,75),ny(e,3,30.6,66,7,5,`#c5c5c2`,72)}),t(`side2`,82,34,5,e=>{Z(e,0,0,82,34,`#111214`),ny(e,3,3,50,28,11,`#c5c5c2`,73),X(e,`!`,62,10.4,6,`#e6e6e2`),Q(e,`#e6e6e2`,.8,[62,4],[67,13.6],[57,13.6],[62,4],[67,13.6]),e.strokeStyle=`#e6e6e2`,e.beginPath(),e.arc(74,9,4,0,7),e.stroke(),X(e,`!`,62,25,6,`#e6e6e2`),Q(e,`#e6e6e2`,.8,[62,18.6],[67,28.2],[57,28.2],[62,18.6],[67,28.2]),ny(e,70,19,9,9,5,`#c5c5c2`,74)});let n=(t,n,r,i,a)=>e.push([t,n,r,i,a,1]);n(`pexd`,18,6,13,e=>{X(e,`PowerEdge`,9,1.6,3.1,`#eceeee`,`center`,700),X(e,`R720xd`,9,4.6,3.1,`#eceeee`,`center`,700)});for(let e=0;e<24;e++)n(`d`+e,3.6,2.4,10,t=>X(t,String(e),1.8,1.3,2.5,`#e8eaec`,`center`,600));for(let[e,t]of[[12,13],[24,25]])n(`r`+e,21,2.4,10,n=>{X(n,String(e),3.8,1.3,2.6,`#1d1e20`),X(n,String(t),17.2,1.3,2.6,`#1d1e20`),Z(n,.6,.9,.8,.8,`#1d1e20`),Z(n,19.6,.9,.8,.8,`#1d1e20`)});n(`sdk`,3.4,4,12,e=>{e.strokeStyle=`#1d1e20`,e.lineWidth=.4,e.beginPath(),e.moveTo(.5,.5),e.lineTo(2.1,.5),e.lineTo(2.9,1.3),e.lineTo(2.9,3.5),e.lineTo(.5,3.5),e.closePath(),e.stroke();for(let t of[.95,1.5])Z(e,t,.8,.3,.9,`#1d1e20`)});for(let e of[`A`,`B`,`A1`])n(`sas`+e,13,2.8,10,t=>{t.fillStyle=`#eceded`,t.beginPath(),t.moveTo(1.4,.6),t.lineTo(2.5,2.2),t.lineTo(.3,2.2),t.fill(),X(t,`SAS `+e,3.4,1.5,2.6,`#eceded`,`left`,700)});let r=(e,t,n)=>{Z(e,0,0,t,n,`#f1f1ee`),Z(e,1,1,t-2,n-2,`#dfe0de`),ty(e,1,1,t-2,n-2,dy,.3)};return n(`fv12`,66,13,4,e=>{r(e,66,13);for(let t=0;t<4;t++)for(let n=0;n<3;n++)Z(e,4+t*14.6,1.7+n*3.3,14.2,3,ly),X(e,String(t*3+n),11.1+t*14.6,3.3+n*3.3,2.2,`#fff`)}),n(`fv16`,62,13,3.9,e=>{r(e,62,13),Z(e,3,2,15,2.6,`#a9acae`),Z(e,3,6,15,5,`#c3c6c8`);for(let t=0;t<16;t++)Z(e,20+t*2.42+ +(t>7),2,2.1,9,ly);for(let t of[0,7,8,15])X(e,String(t),21+t*2.42+ +(t>7),6.5,1.8,`#fff`)}),n(`fv24`,66,13,4,e=>{r(e,66,13);for(let t=0;t<24;t++)Z(e,4+t*2.43,2,2.1,9,ly);for(let t of[0,7,15,23])X(e,String(t),5+t*2.43,6.5,1.8,`#fff`)}),n(`rvxd`,66,12,4,e=>{r(e,66,12);for(let t=0;t<2;t++)for(let n=0;n<9;n++)Z(e,3+t*17+n*1.55,2.2,1.1,2.4,`#a9acae`);for(let t=0;t<4;t++)Z(e,19+t*4,7.6,2.8,2.2,`#fff`);for(let t of[38.4,51.6])Z(e,t,6.2,12.6,4.6,ly),Z(e,t,2.8,11.4,2.8,ly)}),t(`cfg16`,66,50,3,e=>{Z(e,0,0,66,50,`#f1f1ee`),X(e,`Front View`,2,3,2.6,uy,`left`,700),ny(e,26,2,34,2.2,1,dy,81);for(let[t,n]of[[6,1],[16.6,2],[27.2,2],[37.8,2]]){ty(e,2,t,62,9.4,dy,.35),Z(e,3,t+1,16.6,7.4,`#dfe0de`);for(let r=0;r<n;r++)Z(e,21+r*21.4,t+1,20.6,7.4,ly);n===1&&Z(e,42.4,t+1,20.6,7.4,`#dfe0de`),X(e,n===1?`0 - 7`:`0 - 15`,n===1?31.3:42,t+4.8,3,`#fff`)}}),Sv(e)}var py=null;function my(){if(!py){let e=fy();py={atlas:e.canvas,uv:{...e.uv,lcd:[0,0,1,1]},tile:bv(512,512,11,{base:`#0f5a37`,dense:.8}),tile2:bv(256,256,12,{base:`#7f9a86`,trace:`rgba(120,170,140,.6)`,dense:.35})}}return py}function hy(e){let t=e.parts.find(e=>e.type===`mainboard`)?.opt;if(!t)return null;let n=t.outline.map(e=>e[0]),r=t.outline.map(e=>e[1]),i=Math.min(...n),a=Math.min(...r),o=Math.max(...n)-i,s=Math.max(...r)-a,c=2048/s;return bv(Math.round(o*c),2048,21,{base:`#0f5a37`,dense:2.6,draw:t=>{t.save(),t.scale(c,c);let n=e=>e-i,r=e=>s-(e-a),o=`rgba(232,238,230,.88)`;t.textBaseline=`middle`;let l=(e,i,a,s,c=0,l=`center`)=>{t.save(),t.translate(n(i),r(a)),c&&t.rotate(-Math.PI/2*c),X(t,e,0,0,s,o,l,600),t.restore()},u=(e,i,a,s,c=.3)=>ty(t,n(e),r(i+s),a,s,o,c);for(let t of e.parts)t.type===`dimm`&&(l(t.tag,t.pos[0]+3.5,418.5,2.7),u(t.pos[0]-.4,272.4,7.8,143.2,.2)),t.type===`heatsink`&&(u(t.pos[0]-1,301,77,126),l(`CPU`+t.tag,t.pos[0]+37,429.6,3.6)),t.type===`coincell`&&l(`BATTERY`,t.pos[0]+11.5,t.pos[2]-2,2.3);for(let e=0;e<6;e++)l(`J_FAN2U_`+(e+1),42+e*64.6,268.4,2.4);l(`J_RISER3`,186,560,2.6,1),l(`J_RISER2`,318,600,2.6,1),l(`J_STORAGE`,306,505,2.6),l(`J_USB_INT`,176,462,2.2),l(`J_BP3`,58,429,2.4),l(`J_ODD_PWR`,100,446,2.2),l(`J_PERC_BAT`,366,502,2.2),l(`J_SASX8`,408,488,2.4),l(`J_IDRAC`,400,646,2.4,1);for(let[e,i]of gy)t.fillStyle=`#b9b48a`,t.beginPath(),t.arc(n(e),r(i),4.4,0,7),t.fill();t.fillStyle=`rgba(190,150,70,.75)`;for(let e=0;e<46;e++)t.fillRect(n(204+e%23*3.6),r(556-Math.floor(e/23)*4),1.6,1.2);t.restore()}})}var gy=[[26,262],[160,264],[282,264],[421,262],[26,424],[170,424],[290,426],[424,430],[206,536],[300,540],[424,540],[316,640],[424,660]],_y=44.45;function vy(e){let t=Ev(my(),null,null),n=e*_y,r=new lv,i=t=>Array.from({length:e},(e,n)=>[6.35,22.225,38.1].map(e=>q(t-4.75,n*_y+e-4.75,9.5,9.5))).flat();for(let[e,t]of[[-22,-10.55],[446,454.55]])r.sheet(`steelLight`,`xy`,q(e,0,20,n),i(t),4.5,2),r.box(`dark`,e,0,24,20,n,1);for(let e of[-80,466])r.box(`ear`,e,-8,-2,58,n+16,46,3),r.box(`blackSoft`,e<0?e+2:e+53,-8,44,3,n+16,740,.6);r.box(`ear`,-80,n+8,-2,604,44,788,4),r.box(`ear`,-80,-78,-2,604,70,788,4);for(let e of[-52,460])for(let t of[40,710])r.box(`blackMat`,e,-96,t,36,18,36,6);r.box(`dark`,-76,-8,776,596,n+16,6);let a=new lv;a.prism(`ear`,`xy`,J(-19,.5,482,43.45,1.4),1,3,.7);for(let e of[-10.55,454.55])a.cyl(`nickel`,e,_y/2,-.6,3.6,1.8,`z`,18,4.2);for(let e=0;e<4;e++)a.box(`dark`,60+e*84,_y/2-4,.96,72,8,.1,0,0);return{materials:t,meshes:r.flush(),blank:a.flush()}}function yy(e,t){let n=new lg;for(let{mat:t,geo:r}of e.meshes){let i=new ul(r,e.materials[t]);i.castShadow=t!==`dark`,i.receiveShadow=!0,n.add(i)}if(t.length===0)return n;for(let{mat:r,geo:i}of e.blank){let a=new i_(i,e.materials[r],t.length);t.forEach((e,t)=>a.setMatrixAt(t,new U().makeTranslation(0,e*_y,0))),a.receiveShadow=!0,a.computeBoundingSphere(),n.add(a)}return n}var $=Math.PI,by=(e,t,n,r,i,a=10)=>Array.from({length:a+1},(o,s)=>{let c=r+(i-r)*s/a;return[e+Math.cos(c)*n,t+Math.sin(c)*n]});function xy(e,t,n,r,i=`y`,a=1,o=2.6,s=`screw`){let c=o*.55,l={x:[a>0?0:-c,0,0],y:[0,a>0?0:-c,0],z:[0,0,a>0?0:-c]}[i];e.cyl(s,t+l[0],n+l[1],r+l[2],a>0?o:o*.82,c,i,14,a>0?o*.82:o);let u=o*1.05,d=o*.26,f=.05,p=c*a;for(let o of[0,1]){let s=o?u:d,c=o?d:u;i===`y`&&e.chip(`dark`,t-s/2,n+p-(a>0?.02:f),r-c/2,s,f,c),i===`z`&&e.chip(`dark`,t-s/2,n-c/2,r+p-(a>0?.02:f),s,c,f),i===`x`&&e.chip(`dark`,t+p-(a>0?.02:f),n-s/2,r-c/2,f,s,c)}}function Sy(e,t=!0){let n=[[-5.9,-4.6],[5.9,-4.6],[5.9,2.6],[3.2,2.6],[3.2,4.2],[1.8,4.2],[1.8,5.4],[-1.8,5.4],[-1.8,4.2],[-3.2,4.2],[-3.2,2.6],[-5.9,2.6]].map(([e,t])=>[e,-t]);e.sheet(`nickel`,`xy`,J(-7.9,-6.7,15.8,13.4,.6),[n],0,1),e.box(`blackMat`,-7.7,-6.5,8,15.4,13,7,0),e.chip(`black`,-7.7,-6.5,1,1.6,13,7),e.chip(`black`,6.1,-6.5,1,1.6,13,7),e.chip(`black`,-6.2,4.8,1,12.4,1.6,7),e.chip(`black`,-6.2,-6.4,1,12.4,1,7);for(let t=0;t<8;t++)e.chip(`gold`,-3.6+t*1.02-.2,3.1,1.6,.4,.7,6);t&&(e.chip(`ledGreen`,-7.1,4.9,-.12,2.2,1.4,.2),e.chip(`grey`,4.9,4.9,-.12,2.2,1.4,.2))}var Cy=(e,t,n)=>[...by(-e/2+2,t/2-2,2,$,$/2,4),...by(e/2-2,t/2-2,2,$/2,0,4),...by(e/2-2-n,-t/2+2,2,0,-$/2,4),...by(-e/2+2+n,-t/2+2,2,-$/2,-$,4)];function wy(e,t,n){e.sheet(`nickel`,`xy`,J(-15.4,-6.2,30.8,12.4,1),[Cy(17.6,9,1.3)],-.8,.8),e.sheet(`nickel`,`xy`,Cy(18.4,9.8,1.3),[Cy(17.4,8.8,1.3)],-5.6,5),e.sheet(n,`xy`,Cy(17.5,8.9,1.3),[],t===9?-2.4:-5,1);let r=t===9?[[5,1.5],[4,-1.5]]:[[5,2.1],[5,0],[5,-2.1]],i=t===9?2.77:2.3,a=t===9?-5:-5.06;r.forEach(([n,r],o)=>{for(let s=0;s<n;s++){let c=(s-(n-1)/2)*i+(t===15?o===1?-.6:.5:0);t===9?e.cyl(`gold`,c,r,a,.5,3,`z`,6):e.cyl(`dark`,c,r,a,.5,.1,`z`,6)}});for(let t of[-1,1])e.cyl(`nickel`,t*12.6,0,-5,2.7,4.2,`z`,6),e.cyl(`dark`,t*12.6,0,-5.06,1.3,.1,`z`,10)}function Ty(e,t=`black`){e.sheet(`nickel`,`xy`,J(-6.7,-3.1,13.4,6.2,.4),[J(-6.1,-2.5,12.2,5,.2)],0,11),e.box(`blackMat`,-6.2,-2.6,9,12.4,5.2,1,0),e.chip(t,-5.6,.2,1.4,11.2,1.9,8);for(let t=0;t<4;t++)e.chip(`gold`,-4.1+t*2.5,.1,1.8,1,.12,6)}var Ey=(e,t,n,r,i)=>{e.push({at:[t,n,r],ry:$}),i(),e.pop()};function e2(e,t,n,r,i,a){e.cyl(`maroon`,t,n,r,i,a-.5,`y`,16,i,.8),e.cyl(`nickel`,t,n+a-.5,r,i*.94,.5,`y`,16),e.chip(`maroon`,t+i*.45,n+a-.02,r-i*.6,i*.42,.06,i*1.2)}function t2(e,t,n,r,i,a,o=1.4){e.box(`grey`,t-.7,n,r-.7,i+1.4,.35,a+1.4,0,0),e.box(`chip`,t,n+.2,r,i,o,a,.25,0)}function n2(e,t,n,r,i,a,o,s,c,l){e.box(t,n,r,i,a,o,s,.4);let u=a/c,d=s/l;for(let t=0;t<c;t++)for(let a=0;a<l;a++)e.chip(`dark`,n+u*(t+.24),r+o-.02,i+d*(a+.24),u*.52,.06,d*.52)}var r2=(e,t,n,r,i,a,o)=>{for(let[s,c,l,u]of r)e.sheet(t,n,q(s,c,l-s,u-c),i.filter(e=>{let t=e.reduce((e,t)=>e+t[0],0)/e.length,n=e.reduce((e,t)=>e+t[1],0)/e.length;return t>s&&t<l&&n>c&&n<u}),a,o,{solid:!1})},i2=(e,t,n,r,i,a,o,s=.7)=>e.prism(t,`xz`,J(n,i,a,o,Math.min(a,o)/2,4),r-.1,s+.1,s,0,1),a2=([e,t,n,r],[i,a,o,s])=>[e+(n-e)*i,r-(r-t)*s,e+(n-e)*o,r-(r-t)*a],o2={chassis(e,t,n){let[r,i,a]=t.size,o=t.opt;e.sheet(`steel`,`xz`,q(0,0,r,a),[],0,1.2);for(let t of[0,1]){let n=t?r-1.2:0,s=[];s.push([0,0],[a,0],[a,i]);for(let e of[...o.hooks].reverse())s.push([e+16,i],[e+16,i-5],[e+4,i-5],[e+4,i-9],[e-6,i-9],[e-6,i]);s.push([0,i]);let c=[];for(let e=122;e<660;e+=45)c.push(Y(e,9,1.6,10));for(let e of[135,180,300,455,575,655])c.push(J(e,68,9,3.2,1.6,3));e.sheet(`steel`,`zy`,s,c,n,1.2);let l=[o.rim??112,...o.hooks.flatMap(e=>[e-6,e+16]),a-2];for(let n=0;n<l.length;n+=2)e.box(`steelLight`,t?r-5.4:0,i-1,l[n],5.4,1,l[n+1]-l[n],.3,.6);e.box(`steelLight`,t?r-9:1.2,1.2,112,7.8,1,560,.3,0);let u=t?r:0,d=t?1:-1;for(let n of o.pins)e.cyl(`nickel`,t?u:u-2.2,43,n,3.1,2.2,`x`,14),e.cyl(`nickel`,t?u+2.2:u-3.4,43,n,5.2,1.2,`x`,18);for(let[t,n]of[[96,76],[196,20],[330,70],[470,18],[560,70],[668,72],[668,14]])xy(e,u,n,t,`x`,d,2.5)}e.label(`left`,-.08,40,322,82,34,n.side2),e.label(`left`,-.08,40,480,80,40,n.side1),e.box(`steelLight`,0,0,0,r,2.2,6,.4)},frontcover(e,t,n){let[r,i,a]=t.size,o=t.opt,s=o.front??9,[c,l,u]=o.rows||[17.6,9.2,2],d=[];for(let[e,t,n]of o.vents)d.push(...pv(e,c,t,l,n,u,3.5,3.3,.5));for(let[e,t,n]of o.dots||[[173.6,21.8,2.6],[213,19,1.5],[248,23,2],[349.5,22,2],[391.5,21.8,2.6]])d.push(Y(e,t,n,n>2.5?16:12));if(o.marks)d.push(...o.marks.map(e=>q(...e)));else for(let e of[44,132,268,402])d.push(J(e,100.5,3,1.4,.7,2),J(e+4,100.5,3,1.4,.7,2));e.sheet(`steelLight`,`xz`,q(-.7,s,r+1.4,a-s),d,i-1.2,1.2),e.box(`blackMat`,2,o.under??i-14,s+3,r-4,.6,l+12.8,0,0);for(let t of[-.7,r-.5])e.box(`steelLight`,t,58,s,1.2,i-58.6,a-s,.3,.6);let f=o.lip??59;e.box(`steelLight`,1,f,a-1.4,r-2,i-.4-f,1.2,.3),s>0&&e.box(`ivory`,1.4,i-4.4,a-.3,r-2.8,3.8,.8,.2,0);for(let[t,n,r,a]of o.clips||[30,62,210,380].map(e=>[e,11.4,9,1]))e.box(`steelLight`,t,i-.1,n,r,.35,a,.1,0);for(let[t,r,a,s,c,l]of o.labels)e.label(`top`,r,i+.05,a,s,c,l?a2(n[t],l):n[t]);for(let[t,n,r,a]of o.ribs||[])e.sheet(`steelLight`,`xz`,J(t,n,r,a,2),[J(t+1.2,n+1.2,r-2.4,a-2.4,1.4)],i-.1,.45,{solid:!1,soft:1})},drivecage(e,t){let[n,,r]=t.size,i=-t.pos[0],a=-t.pos[2],o=t.opt?.drop??55,s=[J(24+i,119+a,27,23,4),J(20+i,158+a,36,13,3),J(150+i,158+a,22,13,3),J(236+i,135+a,23,32,4),Y(71+i,127+a,1.8,12),Y(131+i,123+a,1.8,12),Y(276+i,123+a,1.8,12),Y(420+i,126+a,1.8,12),J(330+i,154+a,9,3,1.4,3),J(224+i,155+a,8,3,1.4,3),J(116+i,121+a,6,2.4,1.2,2),J(121+i,121+a,6,2.4,1.2,2),J(388+i,150+a,24,18,3)];e.sheet(`steelLight`,`xz`,q(0,0,n,r),s,0,1.1);for(let[t,n,r,o]of[[17,113,42,64],[230,130,35,43],[140,153,40,23],[382,144,36,30]])e.sheet(`steelLight`,`xz`,J(t+i,n+a,r,o,6),[J(t+i+2,n+a+2,r-4,o-4,4)],1.1,.6,{solid:!1,soft:1});for(let[t,n]of[[66,66],[186,38],[272,100]])i2(e,`steelLight`,t+i,1.1,178+a,n,3,.7);for(let t of[56.8,165,273,381.2])e.box(`steel`,t+53.6+i-1.5,-o,2,1,o,r-6,0,.7);for(let[t,n,r,s]of o<55?[]:[[45,145,24,14],[161,144,19,13],[251,153,19,14]]){let o=t+i-r/2,c=n+a-s/2;e.box(`nickel`,o,14.5,c,r,.9,s,.4),e.box(`nickel`,o,1,c,.9,14,s,.3),e.box(`nickel`,o+r-.9,6,c,.9,9,s,.3),e.box(`nickel`,o-6,1.1,c+1,6.4,.8,s-2,.3)}e.box(`steelLight`,0,-1,r-1.2,n,3.4,1.2,.3,.6)},ear(e,t,n){let r=t.size[0],i=t.opt.side,a=(e,t=0)=>i<0?e:r-e-t;e.prism(`ear`,`xz`,[[0,1.5],[1.5,0],[18.8,0],[19.6,.8],[19.6,18],[0,18]].map(([e,t])=>[a(e),t]),38.7,48.5,.7),e.prism(`ear`,`zy`,[[18,.2],[1,.2],[.15,1],[.15,29.8],[3.2,38.4],[18,38.4]],a(.1,19.4),19.4,.5),e.box(`blackMat`,a(1.4,16.6),37.6,4,16.6,1.6,13,0,0),e.box(`blackMat`,a(19.4,5.8),.6,13.4,5.8,86,8,.3),e.box(`ear`,a(19.4,2.4),.8,7.4,2.4,85.6,9,.6);for(let t of[66,40,13])e.box(`ear`,a(20.4,4),t,9.6,4,7.4,6,1.1,0);e.sheet(`ear`,`zy`,[[17,.8],[42,.8],[42,57.2],[26.6,57.2],[26.6,86],[17,86]],[],a(17.8,1.4),1.4);for(let t of[12,44,78])xy(e,a(17.8),t,t>60?22.4:31,`x`,i,2.6);e.box(`grey`,a(4,9),9,17.8,9,17,.8,.3,0),e.chip(`red`,a(7,3),19.4,18.5,3,2.2,.3),t.opt.controls&&(i<0?(e.label(`front`,9.8,76.6,-.03,17.4,5.8,n.pexd),e.cyl(`blackMat`,9.6,67,-.5,4.4,.8,`z`,28),e.cyl(`panel`,9.6,67,-.9,3.5,.6,`z`,28),e.label(`front`,9.6,67,-.92,3.8,3.8,n.pwr),e.cyl(`ledGreen`,16.8,66.2,-.12,.8,.3,`z`,14),e.cyl(`dark`,16.6,63.4,-.05,.6,.2,`z`,10),e.cyl(`dark`,10,46.6,-.06,2.5,.2,`z`,20),e.cyl(`blackMat`,10,46.6,-.3,1.9,.4,`z`,18),e.label(`front`,10,51.4,-.03,2.6,2.6,n.idi)):(e.push({at:[a(7.8),69.4,1.4],rz:$/2}),wy(e,15,`blackMat`),e.pop(),e.label(`front`,a(16.4),69.4,-.03,5.4,3,n.moni,1),e.box(`dark`,a(11.6)-6.9,42,-.04,13.8,7,.1,0,0),e.push({at:[a(11.6),45.5,-.3]}),Ty(e),e.pop(),e.label(`front`,a(2),45.5,-.03,5.4,2.3,n.usb,1)))},controlpanel(e,t,n){let[r,i,a]=t.size,o=t.opt?.narrow,s=-t.pos[0]+(o?2.6:0),c=-t.pos[1];e.prism(`panel`,`zy`,[[.8,0],[a,0],[a,i],[3.4,i],[0,i-5.4],[0,2]],0,r,.4),e.box(`blackMat`,0,i-.4,4,r,.8,a-4,.3,0);let l=-.02,u=(t,r,i,a,o)=>e.label(`front`,r+s,i+c,l,a,o,n[t]);e.cyl(`blackMat`,17.6+s,72+c,-.8,4.4,1,`z`,28),e.cyl(`panel`,17.6+s,72+c,-1.1,3.5,.6,`z`,28),e.label(`front`,17.6+s,72+c,-1.12,3.8,3.8,n.pwr),e.sheet(`ledGreen`,`xy`,Y(17.6+s,72+c,4.9,28),[Y(17.6+s,72+c,4.5,28)],-.15,.2,{solid:!1}),e.cyl(`dark`,27+s,75.6+c,-.1,.9,.2,`z`,12),e.cyl(`blackMat`,27.6+s,69.4+c,-.7,1.9,.8,`z`,16),u(`idi`,27.6,65.2,2.6,2.6),e.push({at:[47+s,72+c,1.4]}),wy(e,15,`blackMat`),e.pop(),u(`moni`,47,63.6,5.4,3),u(`btns`,75,73.4,16,4.7),u(`pe`,105,81.4,33,4.1),e.label(`front`,104.5+s,73.6+c,l,33,7.8,n.lcd,0,`lcd`),e.sheet(`blackMat`,`xy`,J(86.6+s,68.8+c,35.8,9.6,1),[J(88+s,69.7+c,33,7.8,.6)],-.35,.4,{solid:!1}),e.prism(`blackSoft`,`xy`,[[88+s,62.8+c],[128+s,62.8+c],[124.6+s,66.6+c],[91.4+s,66.6+c]],-2.2,3,.4,0),e.label(`front`,108+s,64.6+c,-2.24,11,2.6,n.est),o||(u(`bay0`,9.4,62.6,2.2,5.2),u(`bay2`,129.6,62.6,2.2,5.2))},usbpanel(e,t,n){let[r,i,a]=t.size,o=-t.pos[0],s=-t.pos[1];if(t.opt?.tall){e.box(`panel`,0,0,.6,r,i,a-.6,.5),e.label(`front`,5.4,21.8,.57,3,3.6,n.vfl),e.box(`blackMat`,8.8,8,.1,4,26.4,1,.3,0),e.box(`dark`,9.4,9,.02,2.2,24.4,.2,0,0),e.box(`cableBlue`,9.9,9.8,-.02,.8,22.8,.2,0,0);for(let t of[33,11.2])e.label(`front`,18.8,t+8.8,.57,5.6,2.4,n.usb),e.box(`dark`,15.3,t-6.9,.56,7,13.8,.1,0,0),e.push({at:[18.8,t,.3],rz:$/2}),Ty(e),e.pop()}else{e.prism(`panel`,`zy`,[[.8,0],[a,0],[a,i],[3.4,i],[0,i-5.4],[0,2]],0,r,.4),e.box(`blackMat`,0,i-.4,4,r,.8,a-4,.3,0),e.label(`front`,161+o,81.6+s,-.02,3,3.6,n.vfl),e.box(`dark`,146.5+o,76.2+s,-.05,29,2.2,.2,0,0),e.box(`blackMat`,146+o,78.4+s,-.6,30,.8,1,.2,0);for(let t of[151.6,173.4])e.label(`front`,t+o,73.6+s,-.02,6.6,2.8,n.usb),e.box(`dark`,t+o-6.9,63.9+s,-.04,13.8,7,.1,0,0),e.push({at:[t+o,67.4+s,-.3]}),Ty(e),e.pop()}},ventpanel(e,t,n){let[r,i,a]=t.size;if(t.opt?.cells){let[n,o]=t.opt.cells;e.sheet(`blackSoft`,`xy`,q(0,0,r,i),pv(3,2.4,r-6,i-4.8,n,o,4.1,4,.4),.4,3),e.box(`dark`,.4,.4,7,r-.8,i-.8,2,0);for(let t of[0,i-1])e.box(`blackMat`,0,t,0,r,1,a,.3,0);e.box(`black`,-t.opt.sill,-4.4,1.4,r+t.opt.sill,4.4,9,.4)}else e.sheet(`blackSoft`,`xy`,q(0,0,r,i-4),pv(3,2,r-12,i-8,13,4,5.4,4,.4),0,3),e.sheet(`blackSoft`,`xy`,q(0,i-4,r,4),pv(2,i-3.6,r-4,3.2,19,1,3.6,2,.3),1.2,2),e.box(`dark`,.4,.4,6,r-.8,i-1,2,0),e.box(`blackMat`,0,i-.4,2,r,.8,a-2,.3,0),e.label(`front`,r-4,4.6,-.04,2.2,5.2,n.bay4)},optical(e,t,n){let[r,i]=t.size,a=-t.pos[0],o=-t.pos[1],s=-t.pos[2];if(t.opt?.slim){e.box(`blackMat`,0,0,1.4,r,i,12,.3),e.box(`black`,.8,1,-.4,r-1.6,i-2,6,.6),e.box(`blackMat`,4,1.7,-.7,r-8,i-4.4,.6,.3,0),e.label(`front`,16,i/2+.2,-.74,13,6.5,n.dvd),e.box(`blackSoft`,84,4,-1.3,9,2.8,1,.3,0),e.cyl(`ledGreen`,77,5.2,-.8,.6,.2,`z`,8),e.cyl(`dark`,98,5.2,-.8,.6,.2,`z`,8),e.box(`steelLight`,1.4,.8,13.4,r-2.8,i-1.6,134,.5);for(let t of[8,r-8])xy(e,t,i-.8,122,`y`,1,1.7);e.prism(`blackSoft`,`xz`,[[41,148],[98,148],[84,134],[54,134]],i-2,7,.8),e.cyl(`blue`,72,i+5,141,3,.8,`y`,20),e.box(`black`,12,2,147.4,26,8,6,.5)}else{e.sheet(`blackSoft`,`xy`,q(0,0,r,i),[...pv(2,i-8.6,r-6,7.8,27,2,3.8,2.7,.3),q(1.4,2.8,133,13.6)],0,3),e.box(`dark`,.4,i-9.4,5,r-1,8.6,1,0),e.box(`blackMat`,0,i-.4,2,r,.8,12.5,.3,0),e.box(`black`,1.8,3.2,-.6,132,12.8,6,.6),e.box(`blackMat`,5,3.8,-.9,122,8.4,.6,.3,0),e.label(`front`,14,9.8,-.94,12,6,n.dvd),e.box(`blackSoft`,112,5.2,-1.5,9,2.6,1,.3,0),e.cyl(`ledGreen`,106,6.4,-1,.6,.2,`z`,8),e.cyl(`dark`,101,6.4,-1,.6,.2,`z`,8),e.label(`front`,r-5.4,4.6,-.04,2.2,5.2,n.bay6),e.box(`steelLight`,286+a,59.6+o,12,128,13.4,122,.5),e.box(`steelLight`,283+a,58.8+o,112+s,3,8,21,.4);for(let[t,n]of[[292,126],[408,126]])xy(e,t+a,73+o,n+s,`y`,1,1.7);e.box(`black`,293+a,61+o,133+s,25,9,6,.5),e.box(`black`,296+a,62+o,139+s,18,7,5,.5),e.box(`steelLight`,380+a,59+o,133+s,34,1,26,.3),e.prism(`steelLight`,`xz`,[[326+a,133+s],[340+a,133+s],[336+a,146+s],[329+a,146+s]],59+o,1,.3,0),xy(e,398+a,60+o,148+s)}},drive35(e,t,n){let[r,i,a]=t.size;e.sheet(`blackSoft`,`xy`,q(0,0,r,i),[q(29.4,2.6,54,20.2)],5.4,6.6,{occ:.8}),e.box(`steel`,2.4,.6,17.6,r-4.8,i-1.6,a-19.6,.6);for(let t of[.4,r-2.4])e.box(`blackMat`,t,2,12,2,i-4,a-20,.2,0);e.sheet(`hexGrid`,`xy`,q(29,2.2,55,21),fv(30,3,53,19.4,4.7,2.3),12.2,.9,{solid:!1}),e.box(`dark`,28.6,1.8,16.6,56,21.8,.8,0,0);for(let t of[28.4,83.6])e.box(`blackMat`,t,2,12,1,21.4,5,0,0);let o=[[.8,.8],[22.7,.8],[22.7,18.7],[28.6,25.6],[.8,25.6]],s=dv(o,.9),c=[[9,18],[20,18],[19,21.8],[10,21.8]],l=[[2.9,12.2],[2.9,7.6]];e.sheet(`black`,`xy`,s,[c,J(8.4,3.2,12.2,13,1.5),...l.map(([e,t])=>J(e,t,2.3,3.1,.5,3))],1.2,4.4,{solid:!1}),e.loft(`black`,`xy`,s,1.2,o,2.1),e.loft(`black`,`xy`,o,2.1,o,5.6),e.solid(.8,.8,1.2,22,25,4.4),e.prism(`blackSoft`,`zy`,[[1.5,17.8],[5,17.8],[5,22],[4,22]],8.8,11.4,.05,0),e.prism(`black`,`xy`,J(8.9,3.7,11.2,12,1.2),.35,4,.6,0),e.sheet(`orangeRing`,`xy`,Y(14.5,9.8,3,28),[Y(14.5,9.8,2.05,28)],.2,.3,{solid:!1}),e.cyl(`dark`,14.5,9.8,.28,2,.1,`z`,20);for(let[t,n]of l)e.chip(`ledGreen`,t+.15,n+.15,1.7,2,2.8,.4);e.label(`front`,4.7,20.4,1.17,3.6,3.6,n.act);let u=18.4,d=(e,t)=>t>u?.4+(t-u)*.36:.4,f=`carrier`,p=[[25.8,.8],[104.2,.8],[105.8,2.4],[105.8,6],[103.6,7.8],[103.6,15.6],[105.8,17.4],[105.8,u],[105.8,23.8],[104.4,25.3],[29.6,25.3],[23.7,u],[23.7,3.2]],m=dv(p,.75),h=[[31,2.9],[81.7,2.9],[82.9,4.1],[82.9,17],[82.3,u],[79.4,22.5],[33.7,22.5],[30.2,u],[29.2,17.1],[29.2,4.7]],g=dv(h,1.15);e.relief(f,[m[11],m[12],...m.slice(0,8),h[4],h[3],h[2],h[1],h[0],h[9],h[8],h[7]],d),e.relief(f,[m[7],m[8],m[9],m[10],m[11],h[7],h[6],h[5],h[4]],d),e.loft(f,`xy`,m,d,p,(e,t)=>d(e,t)+.75),e.loft(f,`xy`,p,(e,t)=>d(e,t)+.75,p,6.4),e.loft(f,`xy`,h,d,g,2.9,!0),e.sheet(f,`xy`,g,[0,1,2,3].map(e=>J(31.4+e*12.65,4.8,10.9,14.6,1.3,4)),2.9,5.4,{solid:!1}),e.solid(23.7,.8,.6,7,24.5,5.6),e.solid(82.4,.8,.6,23.4,24.5,5.6),e.solid(30,.8,1.2,53,3.6,5),e.solid(30,20.4,1.6,53,5,5);for(let t=0;t<3;t++)e.solid(42.3+t*12.65,4,3,1.75,16,5);e.sheet(`finDark`,`xy`,J(86,4.4,15.2,12,1),[J(86.35,4.75,14.5,11.3,.8)],.36,.2,{solid:!1}),e.box(`blackMat`,103.4,6.8,3,2.6,10,3,.3,0),e.cyl(`nickel`,105,7,4.4,.9,9.6,`y`,10)},drive25(e,t,n){let r=t.size[2],i=t.opt.rear,a=`carrier`;i&&e.push({at:[0,0,r],ry:$}).push({rz:$/2}),e.sheet(`blackSoft`,`xy`,q(.3,.3,13.7,77),[q(2.2,25.2,9.9,27.6)],5.6,5,{occ:.8}),e.box(`steel`,1,3,16.6,12.4,70,r-30,.6);for(let t of[.5,73.6])e.box(`steel`,.5,t,10.4,13.4,2,r-18,.4);e.sheet(`hexGrid`,`xy`,q(1.8,24.8,10.8,28.4),fv(2.2,25.2,10,27.6,4.7,2.3),11,.9,{solid:!1}),e.box(`dark`,1.8,24.8,15,10.8,28.4,.8,0,0),e.box(`blackMat`,13.9,6,5,.9,58,13,.2,0);for(let t=0;t<5;t++)e.box(`nickel`,14.3,8.4+t*11,6,1.6,7.6,9,.6,0);let o=[[.2,57.9],[14,57.9],[14,75],[13,77.3],[1.2,77.3],[.2,75]],s=dv(o,.8),c=[2.8,6.6];e.sheet(`black`,`xy`,s,[J(1.9,59.1,10.4,11.6,1.2,3),...c.map(e=>J(e,72.6,2.8,2,.4,2))],1.7,4,{solid:!1}),e.loft(`black`,`xy`,s,1.7,o,2.6),e.loft(`black`,`xy`,o,2.6,o,6),e.solid(.2,57.9,1.7,13.8,19.4,4.3),e.prism(`black`,`xy`,J(2.4,59.6,9.4,10.6,1,3),.8,4,.6,0),e.sheet(`orangeRing`,`xy`,Y(7.1,65,2.8,24),[Y(7.1,65,1.9,24)],.65,.3,{solid:!1}),e.cyl(`dark`,7.1,65,.72,1.85,.1,`z`,18);for(let t of c)e.chip(`ledGreen`,t+.15,72.75,2.2,2.5,1.7,.4);e.label(`front`,11.4,73.6,1.67,2.6,2.6,n.act);let l=(e,t)=>t<=22.8?.3:t<25.4?.3+(t-22.8)*.54:t<=52.8?1.7:1.7+(t-52.8)*.42,u=[[1.2,.3],[13,.3],[13,22.8],[14.1,25.4],[14.1,52.8],[12.8,57.4],[1.4,57.4],[.1,52.8],[.1,25.4],[1.2,22.8]],d=dv(u,.7),f=(e,t)=>[d[e][0],t];e.relief(a,[d[0],d[1],f(2,22.8),f(9,22.8)],l),e.relief(a,[f(9,22.8),f(2,22.8),f(3,25.4),f(8,25.4)],l),e.relief(a,[f(7,52.8),f(4,52.8),d[5],d[6]],l);let p=[d[0],d[1],f(2,22.8),f(3,25.4),f(4,52.8),d[5],d[6],f(7,52.8),f(8,25.4),f(9,22.8)];e.sheet(a,`xy`,[f(8,25.4),f(3,25.4),f(4,52.8),f(7,52.8)],[25.9,32.7,39.5,46.3].map(e=>J(2.7,e,8.8,5.5,.7,3)),1.7,4.8,{solid:!1}),e.loft(a,`xy`,p,l,u,(e,t)=>l(e,t)+.7),e.loft(a,`xy`,u,(e,t)=>l(e,t)+.7,u,6.4),e.solid(1,.3,.5,12.2,24,5.6),e.solid(.2,52.4,2,13.8,5,4);for(let t of[.2,11.6])e.solid(t,24,1.8,2.4,29,4.6);e.sheet(`finDark`,`xy`,J(2.8,2.6,8.6,15.6,.8),[J(3.15,2.95,7.9,14.9,.6)],.26,.2,{solid:!1}),i&&e.pop().pop()},drivebay(e,t,n){let[r,i,a]=t.size,o=t.opt;if(o.columns){for(let t of o.columns)e.box(`steelLight`,t-.5,2,0,1,i-3.4,a,.2,.8);e.box(`blackMat`,2,1.4,6,r-4,.8,a-8,0,0),e.box(`dark`,1,4,a+.4,r-2,i-9,.6,0,0),e.solid(1,4,a-11,r-2,i-9,11)}else{e.prism(`black`,`zy`,[[.2,i-4],[14,i-4],[14,i-.4],[1.4,i-.4],[.2,i-1.4]],0,r,.3);for(let t=0;t<o.count;t++)e.label(`front`,o.first+t*o.pitch+7,i-2.2,.17,3.6,2.4,n[`d`+(o.from+t)]);if(o.mark){let t=i-.37,a=r/2;for(let[n,i,o,s]of[[5,8,a-9,.5],[a+4,8,r-a-9,.5],[5,3.4,.5,5],[r-5.5,3.4,.5,5],[a-2.6,6,5.2,4.2]])e.chip(`sticker`,n,t-.05,i,o,.09,s);e.chip(`black`,a-2.1,t,6.4,4.2,.08,3.4),e.label(`top`,a,t+.1,8.1,3.6,2.4,n[o.mark])}e.box(`black`,0,.4,1,r,4.4,9,.5);for(let t of[0,r-1])e.box(`steel`,t,4,3,1,i-9,a-4,.2,.8),e.box(`blackMat`,t-.1,4.6,1.2,1.2,i-9,3,.2,0);e.box(`steel`,0,2.4,8,r,1,a-10,0),e.box(`dark`,1,4,a-8,r-2,i-9,.6,0,0),e.solid(1,4,a-14,r-2,i-9,12);let t=a-.6,s=Math.round(o.count/4),c=r/s,l=[];for(let e=0;e<s;e++)l.push([e*c+1,t],[e*c+c*.3,t],[e*c+c*.3,t-4],[e*c+c*.62,t-4]),l.push([e*c+c*.62,t],[e*c+c-1,t]);e.sheet(`steelLight`,`xz`,[[.6,13],...l,[r-.6,13]],[],i-3.6,1);for(let n=0;n<o.count;n++)e.box(`blackMat`,o.first+n*o.pitch+14.6,i-6.4,t-12,2.2,2.8,11,.2,0)}if(o.tab){let[t,r,i,a]=o.tab;a&&e.box(`black`,i,r-1.9,-.5,a-i,3.6,1.4,.4,0),e.prism(`black`,`xy`,[[t-8.8,r+1.8],[t-6.2,r-1.8],[t+6.2,r-1.8],[t+8.8,r+1.8]],-1.1,5,.3,0),e.label(`front`,t,r,-1.14,9.6,2.3,n.est)}},backplane25(e,t,n){let[r,i,a]=t.size,o=t.opt,s=i-11,c=i-o.drop,l=o.count,u=mv(9),d=[];for(let e=0;e<l;e++)d.push(J(o.first+e*o.pitch+9.4,16,4,40,1.4,3));e.sheet(`pcb`,`xy`,q(0,0,r,i),d,0,2),e.box(`ivory`,.6,i-.1,.4,r-1.2,.25,1.2,0,0);for(let t=0;t<l;t++){let n=o.first+t*o.pitch;e.box(`black`,n+3.4,18,-5,5.6,42,5,.4),e.chip(`chip`,n+2,i-8+u()*2,2,2.6,2,.8),e.chip(u()<.5?`gold`:`grey`,n+6+u()*3,i-6,2,2,1.2,.7)}for(let t of o.power)e.box(`black`,t,3,2,18,9,11,.5),e.cyl(`maroon`,t-9,8,2,4,11,`z`,16),e.cyl(`nickel`,t-9,8,13,3.7,.4,`z`,16);e.box(`ivory`,r/2,3,2,20,7,9,.4);let[f,p]=o.plate,m=e=>o.gaps.flatMap(([t,n])=>[[t-e,11+e],[t-e,21+e],[n+e,21+e],[n+e,11+e]]);e.sheet(`steelLight`,`xz`,[[f,11],...m(0),[p,11],[p,23.6],[p-4.4,28],[f+4.4,28],[f,23.6]],[],s-1.2,1),e.sheet(`blackSoft`,`xz`,[[f+1,12.2],...m(1.2),[p-1,12.2],[p-1,23],[p-5,27],[f+5,27],[f+1,23]],[],s-.2,.5,{solid:!1}),e.box(`steelLight`,o.plate[0]+3,c-6,12,o.plate[1]-o.plate[0]-6,s-c+5,1,.3,.6);for(let[t,n]of o.gaps)e.box(`black`,t+1.5,s-9,2,n-t-3,7,12,.4),e.box(`steelLight`,t-9,s-4,2,1.2,4,10,.2,0);let[h,g]=o.board,_=g-h;e.sheet(`pcb`,`xz`,[[h,20],[g,20],[g,a],...(o.steps||[]).flatMap(([e,t])=>[[t,a],[t,a-5],[e,a-5],[e,a]]),[h,a]],[Y(h+9,a-8,2,12),Y(g-9,a-8,2,12)],c,1.6);let v=c+1.6;for(let t of[h+9,g-9])xy(e,t,v,a-8,`y`,1,3);for(let t=0;t<90;t++)e.chip(u()<.45?`chip`:u()<.6?`grey`:`gold`,h+4+u()*(_-10),v,30+u()*(a-20-16),.8+u()*2.4,.7,.8+u()*1.8);for(let t=0;t<7;t++)t2(e,h+20+u()*(_-46),v,32+u()*(a-20-28),4+u()*3,4+u()*3,1);t2(e,o.chip,v,a-21,15,15,1.8),e.box(`sticker`,o.chip+4,v+2,a-17,7,.1,7,0,0),e.box(`sticker`,h+6,v,34,4,.1,15,0,0);for(let t=0;t<4;t++)e.box(`nickel`,h+_*(.34+t*.07+(t>1?.14:0)),v,23,14,5,6,.4);for(let[t,r,i]of o.sas)e.box(`nickel`,t-7.4,v,a-25,14.8,7,18,.5),e.box(`dark`,t-5,v+7,a-12,10,.05,4,0,0),e.label(`top`,t+1,s+.33,25.4,14,3,n[r]),i&&(e.box(`black`,t-8.6,v+1,a-19,17.2,11,18,.7),e.box(`nickel`,t-5,v+12,a-18,10,.7,9,.3,0),e.label(`top`,t,v+12.06,a-4.6,14,3.4,n[i]));for(let t of o.tabs||[])e.prism(`blue`,`xz`,[...by(t,13,8.8,$,0,14),[t+8.8,5],[t-8.8,5]],s+.6,4.6,.9),e.box(`blue`,t-5,i-14,2.4,10,13.4,3,.6),e.sheet(`steelLight`,`xz`,by(t,13,11,$,0,14).concat(by(t,13,9.8,0,$,14)),[],s+.2,.6,{solid:!1});for(let t of o.levers||[])e.box(`blue`,t-9,i-26,4,18,24,13,1),e.prism(`blue`,`xz`,[[t-12,2],[t+12,2],[t+12,8],[t+8,21],[t-8,21],[t-12,8]],i-4,6,1),e.box(`dark`,t-4,i+2,9,8,.06,6,0,0)},backplane(e,t,n){let[r,i,a]=t.size,o=t.opt,s=[];for(let e=0;e<o.slots;e++)for(let t of o.cuts||[5,30])s.push(J(8+e*o.pitch,t,34,17,1.5,3),J(54+e*o.pitch,t,30,17,1.5,3));e.sheet(`pcb`,`xy`,q(0,0,r,i),s,0,a),e.box(`ivory`,.6,i-.1,.4,r-1.2,.25,1.2,0,0);for(let t=0;t<o.slots;t++)for(let n of o.rows)e.box(`black`,38+t*o.pitch,n-4,-7,42,7,7,.4);for(let[t,r]of o.plugs)e.box(`black`,t-9,i-13,a,18,14,5.4,.5),e.box(`nickel`,t-7,i-1,a+.4,14,5,4.6,.4),e.label(`top`,t,i+4.05,a+2.6,12,2.9,n[r],0),e.label(`back`,t,i-5,a+5.45,15,3.6,n[r]);for(let t of o.ivory||[205,262])n2(e,`ivory`,t,i-26,a,16,9,7,4,2);let c=mv(5);for(let t=0;t<60;t++)e.chip(c()<.6?`chip`:`grey`,46+c()*(r-60)*.96,i-9+c()*6,a,.8+c()*2.2,.6+c()*1.4,.7);for(let t of[168,236,300])e.box(`chip`,t,i-9.5,a,7,7,1.2,.2,0);for(let t of o.tabs)e.prism(`blue`,`xz`,[...by(t+2,3,6,$,0,8),[t+8,6.4],[t-4,6.4]],i-1,7,.9),e.box(`blue`,t-5,i-14,2.2,14,14,3,.6),e.box(`steelLight`,t-8,i-16,-3,20,16.4,2.4,.4)},fanbracket(e,t,n){let[r,i,a]=t.size,o=t.opt;-t.pos[0];let s=-t.pos[1];-t.pos[2];let c=o.count,l=e=>o.first+32.1+o.pitch*e,u=44+s,d=e=>Array.from({length:c},(t,n)=>Y(l(n),u,e,36)),f=Array.from({length:c},(e,t)=>[[-27.5,-25.5],[27.5,-25.5]].map(([e,n])=>Y(l(t)+e,u+n,1.8,10))).flat();e.sheet(`steelLight`,`xy`,q(1,4,r-2,60),[...d(29.6),...f],2.6,1,{solid:!1}),e.sheet(`steelLight`,`xy`,q(1,2,r-2,62),[...d(29.4),...f],65.6,1.2,{solid:!1}),e.box(`black`,0,63,1,r,10,9.6,.5),e.box(`steelLight`,0,62.4,0,r,10.8,1,.3),e.box(`black`,0,63,61,r,10,7,.5),e.box(`steelLight`,0,62.4,68,r,11,1.1,.3),e.box(`nickel`,0,72.4,60.6,r,.8,.7,.2,0);for(let t=0;t<c;t++)e.label(`top`,l(t),73.06,5.8,12,5.6,n[`fan`+(t+1)]);for(let t=0;t<=c;t++){let n=o.first+o.pitch*t-.6;e.box(`blackMat`,n,1,5,.8,63,60,0,.8),e.box(`nickel`,n+2,72.7,62,1,.6,5,.1,0)}e.box(`blackMat`,0,0,3,r,1.4,64,.2);for(let t of[0,1]){let n=e=>t?e.map(([e,t])=>[r-e,t]):e,i=(n,i,a,o,s,c,l,u,d)=>e.box(n,t?r-i-s:i,a,o,s,c,l,u,d);i(`black`,-20,0,2,20,66,72,.6),i(`black`,-20,66,55,20,7,18,.6),i(`steelLight`,-21.6,2,8,1.2,66,60,.3,.5),e.prism(`blue`,`xz`,n([[-21,-13],[-4.8,-13],[-4.8,6],[-.4,6],[-.4,48],[-1.6,54],[-21,54]]),66.4,8.4,.9),i(`blue`,-21,50,-13,16.2,17,3,.8),i(`blue`,-20.6,52,-10,1.6,15,40,.4,0),i(`black`,-17,74.7,52,12,.5,4,.2,0)}},fan(e,t,n){let r=32.1,i=65.6;e.push({s:t.opt?.scale||1});let a=[[.4,.8],[63.9,.8],[63.9,17],...by(56.6,27,10,-$/2,-$*1.5,12),[63.9,37],[63.9,49.6],[.4,49.6],[.4,37.4],...by(.4,27.6,9.8,$/2,-$/2,12),[.4,17.8]];e.sheet(`blackSoft`,`xz`,a,[],i,2.4,{solid:!1}),e.solid(.4,i,.8,63.5,2.4,15),e.solid(.4,i,38,63.5,2.4,11),e.solid(10,i,15,36,2.4,24),e.tube(`black`,by(56.6,27,12.6,-$*.62,-$*1.38,10).map(([e,t])=>[e,68,t]),.7,{seg:6,step:2,occ:0}),e.box(`orange`,10.6,67.8,5,41,.5,1.7,.15,0),e.label(`top`,33,68.05,27,26,22.3,n.air),e.box(`blackMat`,46,54.599999999999994,16,17.6,1,22,0,.6);for(let t=0;t<5;t++)e.chip(`black`,47+t*3.6,55.599999999999994,16,.8,1.6,22),e.chip(`black`,46,55.599999999999994,18+t*4.4,17.6,1.6,.8);e.prism(`orange`,`xz`,[[.5,18.6],...by(.5,27.6,9,-$/2,$/2,14),[.5,36.6]],56.599999999999994,9,.6),e.prism(`orange`,`xz`,[...by(.5,27.6,9.2,-$/2,$/2,14),...by(-.6,27.6,5.6,$/2.1,-$/2.1,12)],64.6,5,.9,0),e.box(`orange`,.2,2,4,1.4,58,32,.3,.6),e.label(`left`,.15,28,20,24,11,n.tag);let o=J(2.1000000000000014,0,60,60,2.4,3),s=Y(r,30,28.3,32);e.sheet(`black`,`xy`,o,[s],7,33,{solid:!1});for(let[t,n,i,a]of[[-30,-30,60,3],[-30,27,60,3],[-30,-27,3,54],[27,-27,3,54]])e.solid(r+t,30+n,7,i,a,33);e.sheet(`orange`,`xy`,o,[s],4.6,2.4,{solid:!1}),e.box(`blackMat`,2.1000000000000014,54,4,60,6.2,1.2,.3,0);let c=(t,n,i)=>e.tube(`orange`,Y(r,30,t,28).map(([e,t])=>[e,t,i]),n,{seg:6,step:5,occ:0,closed:!0});c(26.6,1.05,3.6),c(17.4,.85,3.2);for(let t=0;t<4;t++)e.tube(`orange`,Array.from({length:9},(e,n)=>{let i=n/8,a=t*$/2+i*2.5,o=26.6-i*14.6;return[r+Math.cos(a)*o,30+Math.sin(a)*o,3.4]}),.95,{seg:6,step:3,occ:0});e.cyl(`orange`,r,30,1.6,11.4,1.2,`z`,30,12.4),e.cyl(`orange`,r,30,2.8,12.4,2.4,`z`,30,12.4,1);for(let t=0;t<11;t++){let n=t/11*$*2;e.push({at:[r,30,0],rz:n});for(let t=0;t<3;t++)e.push({at:[12.6+t*5,t*t*.9,0],rz:t*.28+.12}),e.chip(`black`,0,-.45,33,6,.9,6.6),e.pop();e.pop()}e.cyl(`black`,r,30,34,13.2,6,`z`,30,13.2,1),e.label(`back`,r,30,40.1,23,23,n.hub);for(let[t,n]of[[-25.6,-25.6],[25.6,-25.6],[-25.6,25.6],[25.6,25.6]])e.cyl(`dark`,r+t,30+n,40,1.7,.1,`z`,12);[[`red`,0],[`yellow`,1.2],[`cableBlue`,2.4],[`green`,3.6]].forEach(([t,n])=>e.tube(t,[[23.1+n,21,40.4],[20.1+n,15,41.4],[15.100000000000001+n,6,41],[8.100000000000001+n*.6,0,40]],.55,{seg:5,step:4,occ:0})),e.box(`grey`,4,-4,16,9,6,9,.4),e.pop()},mainboard(e,t,n){let r=t.opt,i=r.top,a=r.outline.map(e=>e[0]),o=r.outline.map(e=>e[1]),s=[Math.min(...a),Math.min(...o),Math.max(...a)-Math.min(...a),Math.max(...o)-Math.min(...o)];e.sheet(`pcbMain`,`xz`,r.outline,[],i-1.6,1.6,{fit:s});for(let[t,n]of gy)e.cyl(`nickel`,t,1.2,n,3,i-2.8,`y`,6),xy(e,t,i,n,`y`,1,3.2);for(let[t,n]of r.cpu)e.box(`nickel`,t-28,i,n-42,56,5,72,.5,.8);for(let[t]of r.cpu)for(let n=0;n<6;n++){let r=t-30.6+n*10.4;e.box(`grey`,r,i,289,8.6,7.4,10.6,.7),e.chip(`nickel`,r+1.6,i+7.42,291,5.4,.05,6.6),e.box(`chip`,r+1.2,i,278,6,1.1,5.4,.2,0),e.chip(`chip`,r+1.2,i,271.6,6,1.1,4.6,.2),e.chip(`grey`,r+7.6,i,279,1.6,.9,1),e.chip(`grey`,r+7.6,i,282,1.6,.9,1)}for(let[t,n]of[[158.6,433],[168.4,433],[178,432],[158.8,443.4],[168.6,443.2],[200,432],[200,443]])e2(e,t,i,n,4.4,11.5);for(let[t,n,r,a]of[[330,652,3.3,8],[338,660,3.3,8],[309,640,3.6,9],[312,652,3,7],[66,452,3,7],[380,436,3.3,8]])e2(e,t,i,n,r,a);let[c,l,u,d]=r.bmc;e.box(`chip`,c-2,i,l-2,u+4,2,d+4,.2,0),e.box(`finDark`,c,i+2,l,u,2,d,.2);for(let t=0;t<9;t++)for(let n=0;n<9;n++)e.chip(`finDark`,c+.8+t*4.4,i+4,l+.8+n*4.4,3,6,3);e.solid(c,i,l,u,9,d,.8);for(let[t,n,r]of[[331.5,512,90],[331.5,606,40],[197.5,478,90],[197.5,572,34],[353.5,520,90]])e.box(`black`,t,i,n,7.4,8,r,.5),e.chip(`dark`,t+2.6,i+8,n+2,2.2,.06,r-4);n2(e,`ivory`,54,i,434,18,8,11,6,2),n2(e,`ivory`,88,i,438,14,9,8,4,2),n2(e,`black`,26,i,432,20,9,10,7,2),n2(e,`black`,112,i,434,26,8,6,12,2),n2(e,`ivory`,246,i,536,10,7,14,2,4),n2(e,`black`,270,i,530,5,6,22,1,8),n2(e,`black`,281,i,530,5,6,22,1,8),e.box(`black`,354,i,452,20,7,5,.4),e.box(`black`,392,i,508,24,5,16,.4),e.box(`nickel`,394,i+5,510,20,.6,12,.2,0);for(let t=0;t<2;t++)e.box(`nickel`,312,i+2,664+t*7,10,7,5,.3);for(let[t,n,r,a]of[[296,520,9,9],[312,506,6,10],[230,542,8,8],[208,545,6,6],[366,546,17,17],[402,560,12,18],[400,584,12,18],[392,528,9,9],[372,634,14,10],[410,616,10,10],[132,446,9,6],[36,446,7,7],[390,484,8,8],[300,436,7,7],[214,640,8,8],[258,434,8,6],[274,434,6,6]])t2(e,t,i,n,r,a);e.box(`grey`,306,i,612,12,8,12,.7),e.box(`grey`,412,i,640,10,7,10,.7),e.box(`grey`,146,i,434,7,6,7,.6),e.label(`top`,173,i+.06,423.6,12,9,n.flag),e.label(`top`,262,i+.06,423.4,22,10,n.tag),e.cyl(`blue`,312.6,i,584,7,9,`y`,28,6.6,1),e.cyl(`blue`,312.6,i+9,584,5,.8,`y`,24,4.4);let f=mv(4),p=[[84,296,82,134],[285,296,82,134],[30,270,58,150],[168,270,116,150],[364,270,58,150],[216,446,78,80],[206,560,98,122]];for(let t=0;t<1100;t++){let t=22+f()*404,n=268+f()*408;if(n>455&&t<195||n>626&&t<306||p.some(e=>t>e[0]&&t<e[0]+e[2]&&n>e[1]&&n<e[1]+e[3]))continue;let r=f(),a=.7+f()*1.5;e.chip(r<.45?`chip`:r<.62?`ivory`:r<.9?`grey`:`gold`,t,i,n,f()<.5?a*1.8:a,.5+f()*.7,f()<.5?a*1.8:a)}for(let t=0;t<26;t++){let t=296+f()*126,n=500+f()*170;e.chip(`chip`,t,i,n,2.6+f()*3,1.1,2.6+f()*3,.15)}},heatsink(e,t,n){let[r,i,a]=t.size,o=r/2;e.prism(`blackSoft`,`xz`,[[0,4],[4,0],[r-4,0],[r,4],[r,a-4],[r-4,a],[4,a],[0,a-4]],0,4,.6),e.box(`fin`,2,4,2,r-4,3,a-4,.4);let s=e=>[[1+e,3],[3+e,1],[o-7,1],...by(o,11,7,$,0,8),[o+7,1],[r-3-e,1],[r-1-e,3],[r-1-e,50],[r-3-e,52],[3+e,52],[1+e,50]];for(let t=0;t<Math.round((i-12)/2.14);t++)e.sheet(`fin`,`xz`,s(t%2?.2:0),[],9+t*2.14,.55,{solid:!1});e.solid(1,7,1,o-8,i-11,51),e.solid(o+7,7,1,o-8,i-11,51),e.solid(o-7,7,19,14,i-11,33),e.prism(`nickel`,`xz`,s(-.3),i-1.7,1.5,.35,0);for(let[t,n]of[[o-25.4,25.5],[o,34],[o+25.4,25.5]])e.cyl(`copper`,t,6,n,3.1,i-6,`y`,18),e.cyl(`copper`,t,i,n,3.6,1.7,`y`,20,3.1),e.cyl(`copper`,t,i+1.7,n,3.1,.7,`y`,20,1.3);let c=a-2;e.solid(2,7,53,r-4,20,c-53,.96);for(let t=0;t<38;t++){let n=2+t*1.92,r=Math.abs(n-o)<7.4;e.chip(`fin`,n,7,53,.5,20,(r?103:c)-53),e.chip(`fin`,n,26.55,53,1.35,.45,(r?103:c)-53)}for(let[t,n]of[[53,6],[95.6,5.4],[112,6]])for(let[i,a]of t>105?[[2,o-9.6],[o+7.6,r-2]]:[[2,r-2]]){e.box(`nickel`,i,26.9,t,a-i,.6,n,.15,0);for(let r=0;r<3;r++)e.chip(`fin`,i,27.48,t+n*(.2+r*.27),a-i,.12,.35)}for(let[t,n]of[[115,22],[11,15]]){e.cyl(`nickel`,o,4,t,2.6,n,`y`,14);for(let n=0;n<6;n++)e.cyl(`nickel`,o,7+n*2.1,t,4.3,.9,`y`,18);e.cyl(`nickel`,o,4+n,t,5.6,3,`y`,26,5.2),e.cyl(`dark`,o,7.02+n,t,3.4,.1,`y`,6)}e.label(`left`,.6,17,98,24,11,n.tag)},dimm(e,t,n){let[r,i,a]=t.size,o=t.opt,s=r/2;e.box(`socket`,.3,0,3,r-.6,7.4,a-6,.4),e.box(`socket`,.5,0,1,r-1,13,8,.6),e.box(`socket`,.5,0,a-9,r-1,13,8,.6);for(let t of[0,1]){let n=t?a-3.4:3.4,r=o.filled?0:.5;e.push({at:[s,6,n],rx:t?r:-r}),e.box(o.lever,-2,0,-2.6,4,14.4,5.2,.7,.7),e.box(o.lever,-2.6,13,t?-1.8:-4,5.2,4.2,5.8,.8,.7),e.pop()}if(!o.filled){e.chip(`dark`,s-.9,7.42,9,1.8,.06,a-18);for(let t=0;t<20;t++)e.chip(`gold`,s-1.7,7.42,11+t*6.2,.7,.05,3.4);return}let c=133.35,l=(a-c)/2;e.box(`pcbDimm`,s-.65,3.6,l,1.3,30,c,.12);for(let t of[-1,1]){let n=t<0?s-1.85:s+.65;for(let t=0;t<9;t++)t!==4&&e.chip(`chip`,n,13.4,l+5+t*13.9,1.2,11.4,9.6,.15);e.chip(`chip`,n,15,l+60,1.2,8,13,.15);for(let n=0;n<22;n++)e.chip(`grey`,t<0?s-1.1:s+.65,27.4,l+6+n*5.7,.5,.8,1.5);e.chip(`gold`,t<0?s-.72:s+.62,7.4,l+5,.1,1.6,123.35)}e.label(`left`,s-1.9,22.4,l+36,36,12,n.dimm)},coveredsink(e,t){let[n,r,i]=t.size;e.box(`blackMat`,2,0,4,n-4,6,i-8,.4);for(let t=0;t<17;t++)e.box(`black`,3+t*3.9,6,3,.9,r-9,i-8,0,0);e.solid(3,6,6,n-6,r-9,i-12,.8),e.box(`black`,0,r-3.4,0,n,3.4,i-12,.7),e.prism(`blackSoft`,`zy`,[[i-13,r-.6],[i,r-9],[i,r-12],[i-13,r-4]],0,n,.4),e.box(`black`,0,4,2,1.6,r-6,i-6,.3),e.box(`black`,n-1.6,4,2,1.6,r-6,i-6,.3),e.box(`blackSoft`,5,r-.1,5,n-10,.35,.8,.1,0),e.sheet(`blackSoft`,`xz`,J(6,i-24,7,9,1),[J(7,i-23,5,7,.6)],r,.25,{solid:!1})},cardguide(e,t){let[n,r,i]=t.size;e.sheet(`black`,`xy`,[[0,0],[n,0],[n,r-12],[n-14,r],[96,r],[96,r-11],[82,r-11],[82,r],[50,r],[50,r-11],[36,r-11],[36,r],[6,r],[0,r-6]],[J(12,8,46,14,1),J(74,8,46,14,1)],10,2);for(let t of[2,34,58,80,104,n-4])e.box(`black`,t,0,2,2,r-14,9,.3);e.box(`black`,0,r-15,1,n,1.6,10,.3),e.box(`blackMat`,0,0,1,n,3,i-2,.3);for(let t of[38,84])e.prism(`black`,`zy`,[[4,r-12],[12,r-2],[12,r-14]],t,10,.3,0)},coincell(e,t,n){let[r,,i]=t.size,a=r/2;e.cyl(`blackMat`,a,0,a,10.6,3.4,`y`,30,10.6,1),e.cyl(`nickel`,a,3.4,a,10,2.2,`y`,40),e.cyl(`nickel`,a,5.6,a,8.6,.3,`y`,36,8.3),e.label(`top`,a,5.95,a,13,13,n.bat);for(let t of[0,1])e.push({at:[a,0,a],ry:t*$+$/2}),e.prism(`ivory`,`xz`,[...by(0,0,12.6,-.8,.8,8),...by(0,0,10.7,.8,-.8,8)],0,5.4,.4),e.box(`ivory`,9.4,5,-3,4.4,1.4,6,.4),e.pop()},usbport(e,t){if(t.opt.inside){let[n,r,i]=t.size;e.push({at:[n/2,r,i/2],rx:$/2});for(let t of[-1,1])e.push({at:[0,t*3.8,0]}),Ty(e,`ivory`),e.pop();e.pop(),e.solid(0,0,0,n,r,i);return}let[n,r,i]=t.size;for(let t of[r/2-4.2,r/2+4.2])Ey(e,n/2,t,i,()=>Ty(e));e.box(`nickel`,0,0,0,n,r,i-11,.3)},perc(e,t,n){let[r,i,a]=t.size,o=11.6;e.sheet(`pcb`,`xz`,[[2,3],[r-2,3],[r-2,a-3],[2,a-3]],[Y(6,8,1.8,10),Y(6,a-8,1.8,10)],o,1.6),e.box(`black`,12,0,20,60,o,8,.4),e.box(`black`,12,0,44,60,o,8,.4),e.box(`alu`,11,14.2,11,48,3,50,.4);for(let t=0;t<12;t++)e.box(`alu`,11.4+t*4.24,16.6,11,1,i-o-6,50,.2,0);e.solid(11,16.6,11,48,i-o-6,50,.85),e.box(`ivory`,12,i-1.1,29,46,.5,15,.1,0),e.label(`top`,35,i-.55,36.5,46,14.6,n.raid),e.box(`black`,64,13.2,13,30,12,46,1.1),e.box(`blackSoft`,66,25,17,26,.8,38,.3,0),e.label(`top`,80,25.85,30,13,13,n.cpu),e.tube(`wire`,[[70,18.6,13],[66,20.6,6],[70,17.6,0],[80,6,-2]],1.5,{occ:0}),e.box(`blue`,30,13.2,2,9,8,7,.8),e.box(`blue`,28,19.6,0,13,2.4,5,.7,0),e.box(`blue`,18,13.2,a-9,10,8,7,.8),e.box(`blue`,16,19.6,a-5,14,2.4,6,.7,0);let s=mv(9);for(let t=0;t<70;t++){let t=4+s()*58,n=4+s()*60;t>10&&t<60&&n>10&&n<62||e.chip(s()<.6?`chip`:`grey`,t,13.2,n,.8+s()*2.4,.8,.8+s()*2)}for(let t of[8,a-8])e.cyl(`gold`,6,13.2,t,2.6,.3,`y`,14)},sassocket(e,t,n){let[r,,i]=t.size;e.box(`black`,2,0,12,r-4,11,i-13,.5),e.box(`nickel`,4,3,5,r-8,13,16,.6),e.box(`black`,5,5,-2,r-10,9,9,.8),e.box(`blackSoft`,6,16,6,r-12,1.4,10,.4),e.label(`top`,r/2,17.5,11,10,7.4,n.flag,0)},ndc(e,t,n){let[r,i,a]=t.size,o=-t.pos[0],s=-t.pos[2];e.sheet(`pcb`,`xz`,[[1,9],[14,9],[16,3],[30,3],[32,9],[78,9],[80,1],[95,1],[95,104],[1,104]],[Y(24.5,6.8,1.8,10),Y(87,6,1.8,10)],1.4,1.6),e.box(`black`,20,-7,14,50,7.6,7,.4),e.box(`blackSoft`,1,6,11,92,1.6,105.5,.4);for(let[t,n,r,i]of[[1,11,92,1.4],[1,11,1.4,90],[91.6,11,1.4,90]])e.box(`blackSoft`,t,3,n,r,3.4,i,.2,.6);for(let[t,n]of[[24.5,7],[87,6]])e.cyl(`blue`,t,3,n,5.2,4.6,`y`,26,5,1),e.cyl(`blue`,t,7.6,n,5,.6,`y`,26,4.2),e.chip(`cableBlue`,t-2.6,8.15,n-.4,5.2,.1,.8),e.chip(`cableBlue`,t-.4,8.15,n-2.6,.8,.1,5.2);e.cyl(`blue`,219+o,7.6,610+s,4.6,.25,`y`,26),e.sheet(`cableBlue`,`xz`,Y(219+o,610+s,3.2,24),[Y(219+o,610+s,2.5,24)],7.9,.06,{solid:!1}),e.label(`top`,70,7.66,36,24,33.6,n.ndcL),e.label(`top`,17,7.66,24,12,20.3,n.ndcS),e.label(`top`,63,7.66,80,11.6,19.6,n.ndcS,2);let c=[153,177,199,223].map(e=>444-e+o);c.forEach((t,r)=>{Ey(e,t,-3,a,()=>Sy(e)),e.label(`top`,t,7.66,107,3.4,4.2,n[`p`+(r+1)],2)}),e.box(`nickel`,c[3]-9,-9.8,105,c[0]-c[3]+18,13.6,13,.4)},boardhandle(e,t){let[n,r,i]=t.size;e.prism(`blue`,`xy`,[[3.6,0],[11.4,0],[11.4,r-11],[n,r-7],[n,r],[0,r],[0,r-7],[3.6,r-11]],1,i-2,1.2),e.box(`cableBlue`,4,r-.1,3,n-8,.2,i-6,0,0),e.box(`blue`,2,0,0,11,3,i,.8)},riser(e,t,n){let[r,i,a]=t.size,o=t.opt,s=o.face,c=s<0?12:.6,[l,u]=o.board,d=s<0?c-10.6:c+1.6;e.sheet(`pcb`,`zy`,[[l,6],[l+8,6],[l+8,0],[l+100,0],[l+100,6],[u,6],[u,i-2],[l,i-2]],[],c,1.6);let f=mv(a);for(let t=0;t<90;t++)e.chip(f()<.5?`chip`:`grey`,s<0?c+1.6:c-.8,10+f()*(i-18),l+4+f()*(u-l-8),.8,.8+f()*1.6,.8+f()*2.4);for(let[t,n]of o.slots)e.box(`black`,d,n-3.8,t,10.6,7.6,89,.5),e.chip(`dark`,s<0?d-.04:d+10.55,n-1,t+2,.1,2,85),e.box(`black`,d+(s<0?-1.5:8),n-3,t-3.4,4,6,4,.4,0);o.label?(e.box(`black`,c-4.6,i-6,l-1,4,6,u-l+2,.5),e.box(`black`,c+2,i-6,l-1,3,6,u-l+2,.5),e.box(`steelLight`,c+.2,i-2.1,l+24,1.2,.6,u-l-26,.1,0),e.prism(`black`,`xz`,[[1,a-33],[r,a-33],[r,a-.5],[1,a-.5]],i-8,8.4,.7),e.label(`top`,r/2+.6,i+.43,a-17,25,7.4,n[o.label],3),e.prism(`black`,`xz`,[[2,l+12],[6,l-4],[r,l-4],[r,l+34],[9,l+34],[2,l+26]],i-9.2,9.6,.7),e.cyl(`blue`,r-4,i+.4,l+25,2.4,.3,`y`,20),o.power&&n2(e,`ivory`,1,i-14,l-2,10,13,18,2,4)):e.box(`black`,s<0?4:0,i-3,l,9,3,u-l,.5)},risercage(e,t){let[n,r,i]=t.size,a=-t.pos[0],o=-t.pos[2],s=e=>e.map(([e,t])=>[e+a,t+o]),c=[Y(369+a,637+o,13.4,34),Y(369+a,515+o,13.4,34)];e.sheet(`steelLight`,`xz`,s([[350,494],[431,494],[431,513],[424,522],[386,543],[386,606],[424,652],[431,658],[431,676],[425,676],[425,684],[416,684],[416,680],[356,680],[356,686],[350,686]]),c,r-1.2,1.2);for(let t of[637,515])e.sheet(`blue`,`xz`,by(369+a,t+o,15.6,-$*.42,$*.42,14).concat(by(369+a,t+o,14,$*.42,-$*.42,14)).map(([e,t])=>[e,t]),[],r,.12,{solid:!1});e.sheet(`steelLight`,`zy`,[[14,2],[i-1,2],[i-1,r],[14,r],[14,40],[22,32],[22,16],[14,8]],[J(60,40,46,16,4),Y(180,60,2.4,14)],.6,1.1),e.box(`steelLight`,n-1,r-7,14,1.1,7,18,.2,.5),e.box(`steelLight`,n-1,r-7,178,1.1,7,16,.2,.5),e.box(`steelLight`,36,r-6,62,1.1,5,64,.2,.4);for(let[t,n]of[[422,500],[424,668],[360,672],[408,672]])xy(e,t+a,r,n+o,`y`,1,1.8);e.chip(`dark`,418+a,r-.02,498+o,5,.05,1.6),e.box(`black`,0,r-15,1,n-2,15,3,.5),e.box(`black`,0,r-3,0,n+4,3,14,.7),e.box(`black`,8,r-16,3,n-16,2,10,.4);for(let t of[4,28,50])e.box(`black`,t,r-15,3,2,13,9,.3,.5);e.box(`black`,0,4,2,5,r-18,8,.6),e.cyl(`blue`,417+a,r,487+o,4.6,.3,`y`,26),e.box(`black`,n-14,6,2,10,r-38,6,.5)},intrusion(e,t){let[n,r,i]=t.size;e.box(`black`,0,0,0,n,r-1.6,i,.5),e.box(`grey`,n/2-1.2,r-1.8,1,2.4,2.2,i-2,.5,0)},psucage(e,t,n){let[r,i,a]=t.size,o=t.opt;e.sheet(`steelLight`,`xz`,q(0,23,r,a-23),[J(105,186,38,16,1.4)],i-1.2,1.2),e.box(`dark`,104,i-2,185,40,.4,18,0,0),e.box(`blackMat`,108,i-1.7,188,32,.5,11,.2,0);for(let t of[0,91.4,r-1.2])e.box(`steel`,t,0,8,1.2,i-1,a-8,.2,1);if(o.cover){let[t,r,a,s]=o.cover;e.prism(`blackMat`,`xz`,J(t,r,a,s,1,2),i,.5,.2,0),e.label(`top`,o.label[0],i+.55,o.label[1],o.label[2],o.label[3],n.psumap)}for(let[t,n,r,a]of[[46,160,40,4],[150,160,30,4],[58,178,30,4],[16,176,34,26],[150,196,26,4]])i2(e,`steelLight`,t,i,n,r,a,.6);e.box(`steelLight`,-1,i,a-14,r+2,1.4,13,.4);for(let t of[18,60,120,168])xy(e,t,i+1.4,a-8,`y`,1,2.4);e.box(`dark`,124,i+.02,164,2,.05,1.4,0,0),e.box(`dark`,129,i+.02,164,2,.05,1.4,0,0),e.sheet(`black`,`xy`,q(0,0,r,i-1),pv(2,2,r-4,i-5,14,3,10.6,10.6,.8),3,2.4,{solid:!1}),e.solid(0,0,3,r,i-1,2,.45),e.box(`black`,0,i-2.4,2,r,2.6,21,.5);for(let t of[8,62,116,170])e.box(`blackSoft`,t,i+.1,4,12,.5,16,.2,0);e.box(`pcb`,2,3,12,r-4,i-9,1.6,0);let s=mv(3);for(let t=0;t<26;t++)e.chip(s()<.5?`chip`:`maroon`,6+s()*(r-14),6+s()*26,8.4,3+s()*5,3+s()*5,3.6,.3)},rearbay(e,t,n){let[r,i,a]=t.size;t.opt;let o=i;e.box(`steelLight`,0,0,4,r,1.2,a-5,.2,.6),e.box(`steelLight`,27.6,1,52,1.2,i-1,a-53,.2,.6),e.box(`steelLight`,r-1.2,1,52,1.2,i-1,a-53,.2,.6),e.box(`steelLight`,108,1,62,1.2,i+1.6,a-63,.2,.7),e.box(`steelLight`,108,o+1.6,62,6.6,1,a-63,.3,.6);for(let t of[80,118,156,190])e.box(`dark`,110,o+2.62,t,3,.05,5,0,0);let s=(t,n,r)=>{e.sheet(`steelLight`,`xz`,q(t-2,70,n-t+4,a-72),[],o-1,1),e.sheet(`blackSoft`,`xz`,q(t,71.6,n-t,a-85),r.map(e=>J(...e,.8,2)),o,.5,{solid:!1})};s(30.6,107.6,[[74,160,15,18],[48.5,131,12.2,19]]),s(115.6,r-2.4,[[134,160,13,18],[159,160,15,18],[133,131,12.2,19],[116,165,10,3.4]]),e.label(`top`,68.5,o+.56,112,61,67,n.psumap);for(let t of[44,98,126,180])xy(e,t,o+.5,a-9,`y`,1,1.7);let c=o-6,l=c+1.6;e.sheet(`pcb`,`xz`,[[93.6,4],[r-3,4],[r-3,78],[29,78],[29,49],[93.6,49]],[],c,1.6);let u=mv(17);for(let t=0;t<120;t++){let t=32+u()*(r-40),n=8+u()*58;t<97&&n<53||e.chip(u()<.45?`chip`:u()<.6?`grey`:`gold`,t,l,n,.8+u()*2.4,.7,.8+u()*1.8)}for(let[t,n,r,i]of[[150,40,7,7],[128,46,5,5],[170,52,6,6],[104,58,6,5],[172,20,8,6],[78,56,5,5]])t2(e,t,l,n,r,i);e.box(`nickel`,135.6,l,5,18,7,21,.5),e.box(`chip`,135,l,21,19.2,7.6,6,.4,0),e.box(`sticker`,121,l,24,8,.1,6,0,0),e.box(`sticker`,94.6,l,41,12,.1,9,0,0),e.cyl(`lime`,127,l,34.6,3,.1,`y`,16),n2(e,`ivory`,99,l,27,18,9,7,8,2),e.box(`black`,90,l+1,28,14,7,6,.6),e.box(`nickel`,111.6,c-8,17.4,6,9.6,6,.4,0),e.cyl(`blue`,114.6,l,20.4,4.4,7,`y`,24),e2(e,34.6,l,56,4,11),e2(e,118,l,56,4,10);for(let t of[48,116])e.box(`black`,t,l,68,34,5,8,.5);e.box(`black`,40,l,52,14,8,9,.5)},cardslot(e,t){let[n,r,i]=t.size;e.box(`pcb`,0,0,0,n,1.6,i-2,.2),e.box(`nickel`,7,1.6,i-34,26.6,3,32,.4),e.box(`cableBlue`,9,2,i-9,22.6,2,7.6,.2,0),e.box(`black`,6,1.6,3,27,r-2,8,.6);for(let t=0;t<10;t++)e.chip(`gold`,8.6+t*2.4,1.6,11,1,.5,3);for(let[t,r]of[[3.6,10],[n-4,i-12]])xy(e,t,1.6,r,`y`,1,2.6)},psu(e,t,n){let[r,i,a]=t.size;e.box(`steel`,0,0,0,r,i,a-15,.7),e.sheet(`steel`,`xy`,q(0,0,r,i),[q(1,1,r-2,i-2)],a-15,13.6),e.sheet(`steelLight`,`xy`,J(0,0,r,i,1,2),[Y(24.6,20,18.6,40),J(50,5,30,30,2)],a-1.4,1.4),e.cyl(`dark`,24.6,20,a-14,18.6,.6,`z`,36),e.sheet(`black`,`xy`,Y(24.6,20,19.4,40),[Y(24.6,20,18.4,40)],a-13,11.8,{solid:!1}),e.cyl(`black`,24.6,20,a-12,9,8,`z`,28);for(let t=0;t<7;t++)e.push({at:[24.6,20,a-7],rz:t/7*$*2}),e.push({at:[8,0,0],rx:.75}),e.box(`blackSoft`,0,-4.6,-.5,10,9.2,1,.3,0),e.pop(),e.pop();for(let t=0;t<4;t++)e.push({at:[24.6,20,a],rz:$/4+t*$/2}),e.box(`nickel`,7,-1.2,-.2,15.4,2.4,1,.4,0),e.pop();e.cyl(`black`,24.6,20,a-.4,9,1.8,`z`,34,8.6),t.opt?.plain||e.label(`back`,24.6,20,a+1.44,16.4,16.4,n.watt);for(let[t,n]of[[-15.6,-15.6],[15.6,-15.6],[-15.6,15.6],[15.6,15.6]])xy(e,24.6+t,20+n,a+.5,`z`,1,2.7);e.box(`black`,50.4,5.4,a-12,29.2,29.2,12.4,.6),e.box(`dark`,53,9,a+.36,24,20,.1,0,0),e.prism(`black`,`xy`,[[55,10.6],[75,10.6],[75,23.6],[70.4,27.6],[59.6,27.6],[55,23.6]],a-1.4,2.2,.3,0);for(let[t,n]of[[65,22.4],[59.4,17],[70.6,17]])e.box(`nickel`,t-1,n-2.4,a+.6,2,4.8,.3,0,0);e.cyl(`ledGreen`,47,34.6,a,1.3,.5,`z`,14),e.prism(`orange`,`zy`,[[a-1,8],[a+13,5],[a+18,8],[a+18,20],[a+13,24],[a-1,24]],80.6,3,.8),e.prism(`orange`,`xy`,J(76.4,7,9,15,2),a+14,3.4,.8),e.prism(`clear`,`zy`,[[a,3],[a+3,3],[a+20,9],[a+34,9],[a+38,13],[a+38,23],[a+34,27],[a+20,27],[a+3,37],[a,37]],42.6,2.6,.6,0),e.prism(`clear`,`xy`,[[36,4],[48,4],[48,36],[36,36]],a,1.2,.3,0),e.prism(`blackSoft`,`zy`,J(a+23,7,13,22,4,4),39,10,1.8);for(let t=0;t<6;t++)e.chip(`dark`,4+t*6,i-.02,10,3,.05,20);e.box(`gold`,14,8,-9,58,1.6,9,.1,0)},cardholder(e,t){let[n,r,i]=t.size;e.box(`blackSoft`,0,0,0,n,2,i,.6),e.box(`blackSoft`,0,2,2,3,r-6,i-4,.6),e.box(`blackSoft`,2,2,4,30,14,9,.7),e.prism(`blackSoft`,`xz`,[[30,20],[68,20],[70,23],[70,50],[67,53],[30,53]],2,24,1),e.sheet(`black`,`xz`,J(33,24,33,25,1.4),[J(36,27,14,11,1),Y(58,42,2.4,14)],26,1.2,{solid:!1}),e.box(`black`,35,26,27,14,5,6,.8,0),e.cyl(`blue`,58,26.1,31,2.4,.3,`y`,18),e.push({at:[14,2,1],ry:-.67}),e.box(`blackSoft`,0,0,0,30,25,2.2,.5),e.pop(),e.box(`blackSoft`,62,2,52,26,22,3,.6),e.box(`steelLight`,66,2,5,20,6,14,.5),e.box(`blackSoft`,4,2,58,58,10,2.6,.5),e.prism(`blue`,`zy`,[[52,14],[56,14],[66,30],[66,33],[62,33]],8,4,.7)},cableguide(e,t,n){let[r,i,a]=t.size,o=t.opt.side,s=o<0?0:r-1.6,c=a-2;e.box(`blackMat`,s,2,2,1.6,i-6,c-2,.3),e.box(`blackMat`,0,0,2,r,1.6,c-2,.3),e.box(`blackMat`,o<0?0:r-4,i-6,2,4,2,c-2,.4);for(let t of[16,74,132])t<a-12&&(e.box(`blackMat`,o<0?r-1.8:0,30,t,1.6,12,9,.4),e.box(`blackMat`,0,40.4,t,r,1.8,9,.4));o<0&&e.box(`blue`,r-3.4,i-9,32,3.4,11,36,.8)},cable(e,t){for(let n of t.opt.runs)e.tube(n.m,n.p,n.r,{seg:10,step:5,flat:n.flat||1,occ:.6})},cover(e,t,n){let[r]=t.size,i=t.opt,[a,o]=i.z,s=i.latch;e.sheet(`coverSteel`,`xz`,q(-1.5,a,r+3,o-a),[J(s[0],s[1],s[2],s[3],1.6,3)],86.85,.9);for(let t of[0,1]){let n=t?r+.5:-1.5;e.box(`coverSteel`,n,76.6,a,1,10.449999999999989,o-a,.3,.7),e.box(`coverSteel`,t?r+1.3:-1.9,79.6,a+2,.6,1,o-a-4,.25,0);for(let n of i.hooks)for(let i of[-5,9])e.chip(`dark`,t?r+1.46:-1.54,83.4,n+i,.08,1.7,3.6)}e.box(`coverSteel`,0,82.4,o-1,r,4.6499999999999915,1,.3,0),e.box(`coverSteel`,0,85.25,a+.2,r,1.8,.8,.2,0);let[c,l,u,d]=s;e.box(`blackMat`,c-1,82.85,l-1,u+2,3.6,d+2,.4,0),e.prism(`black`,`xz`,J(c+.7,l+6.4,u-1.4,d-7.1,1.6),85.44999999999999,2.2,.5,0),e.box(`black`,c+.7,85.25,l+.7,u-1.4,2.2,1.4,.3,0),e.chip(`dark`,c+2.4,86.47,l+2.2,u-4.8,.1,4),e.cyl(`black`,c+u/2,87.35,l+25,5,.5,`y`,28),e.cyl(`nickel`,c+u/2,87.44999999999999,l+25,3.4,.6,`y`,24,3.2),e.chip(`dark`,c+u/2-2.6,88.03,l+24.6,5.2,.06,.8),e.label(`top`,c+u/2-9.4,87.69,l+25,4,4.6,n.lockOn),e.label(`top`,c+u/2+9.4,87.69,l+25,4,4.6,n.lockOff),e.box(`black`,c+3,87.35,l+d-6,u-6,.5,1,.2,0)},rearwall(e,t,n){let[r,i,a]=t.size,o=t.opt,s=o.openings.map(([e,t,n,r])=>J(e,t,n,r,.8,2));for(let e of o.slots)s.push(q(e.x,e.y,e.w,e.h));for(let[e,t,n,r,i,a,c,l=c]of o.vents)s.push(...pv(e,t,n,r,i,a,c,l,.4));for(let e of[436.5])for(let t of[83,66,63,45,42,24])s.push(q(e-1.6,t-1.6,3.2,3.2));r2(e,`steelLight`,`xy`,o.tiles,s,0,a);for(let[t,n,r,i]of[[0,0,4,87],[186,0,22,87],[208,0,236,7],[208,23,150,20],[208,83,236,4],[4,83,204,4],[4,43,88,3],[428,7,16,80]])e.solid(t,n,0,r,i,a,.8);e.box(`steelLight`,0,i-1.2,-9,r,1.2,9,.3,.6),e.box(`steelLight`,0,0,-12,r,1.6,12,.3,0);for(let t of o.slots){let n=t.n<4,r=t.y+t.h/2,i=n?t.x+t.w-8.6:t.x+2.4,a=n?t.x+4:t.x+14,o=n?t.w-17:t.w-26,s=n?8:13;e.sheet(`steelLight`,`xy`,q(t.x+.4,t.y+.4,t.w-.8,t.h-.8),[...pv(i,r-5,7,10,2,2,2.7,3.4,.2),J(a,r-5.4,o,10.8,3,4)],-.8,1,{occ:.9}),e.sheet(`steelLight`,`xy`,J(a-.4,r-5.8,o+.8,11.6,3.2,4),pv(a+3,r-2,o-6,4,s,1,3.5,3.7,.2),-.2,1.2,{solid:!1,soft:1}),e.box(`steelLight`,n?t.x+t.w-1:t.x-6,t.y+3,-7,n?1:6,t.h-6,6,.3,.3)}for(let[t,r,i,s,c]of o.labels)e.label(`back`,r,i,a+.05,s,c,n[t]);for(let t of o.latches){let r=!t.b,i=r?63:43,o=r?21:0;e.sheet(`steelLight`,`xy`,q(t.x,i,21.4,86-i),[q(t.x+14.6,72,3.4,11),...r?[]:[q(t.x+14.6,51,3.4,11)],...(r?[69]:[69,47.4]).flatMap(e=>[q(t.x+4.2,e,3.2,2.6),q(t.x+9,e,3.2,2.6)])],a+.2,1,{solid:!1}),e.box(`cableBlue`,t.x+14,50+o,a-.6,4.6,34-o,.7,0,0),e.label(`back`,t.x+7.8,77.6,a+1.25,5.6,6.6,n[t.a]),r||e.label(`back`,t.x+7.8,56.4,a+1.25,5.6,6.6,n[t.b]),e.prism(`blue`,`xz`,[[t.x+1.6,-17],[t.x+15,-17],[t.x+15,6],[t.x+10,6],[t.x+10,9.4],[t.x+1.6,9.4]],82.4,4.2,.8),e.box(`blue`,t.x+2,66,-15,12,18,4,.7),e.prism(`blue`,`zy`,[[a,42+o],[a+4,38+o],[a+5,40+o],[a+3,52+o],[a,54+o]],t.x+.4,3,.4,0)}o.supplies?o.supplies.forEach(([t,r,i],o)=>{let s=n[`psu`+(o+1)];e.label(`back`,t,r,a+.05,7,7.2,a2(s,[0,0,.415,1])),e.label(`back`,t,i,a+.05,5.6,6.4,a2(s,[.45,0,.836,1]))}):(e.label(`back`,199,40.4,a+.05,11.6,5,n.psu1),e.label(`back`,24,47,a+.05,11.6,5,n.psu2)),[153,177,199,223].forEach((t,r)=>e.label(`back`,444-t,4,a+.05,8.4,2.8,n[`g`+(r+1)]));for(let[t,n]of[[8,8],[190,82],[356,82],[438,14]])e.cyl(`screw`,t,n,a,1.7,.7,`z`,12)},handle(e,t){let[n,r]=t.size,i=r/2;for(let t of[2,n-2])e.cyl(`blackMat`,t,i,0,6.4,5,`z`,24,5.6),e.cyl(`steelLight`,t,i,1,7.4,1.4,`z`,24);e.tube(`blackMat`,[[2,i,2],[2,i,12],[3.4,i,20],[9,i,25],[18,i,26],[n/2,i,26],[n-18,i,26],[n-9,i,25],[n-3.4,i,20],[n-2,i,12],[n-2,i,2]],4.2,{seg:14,step:3,occ:.8})},rj45(e,t,n){let[r,i,a]=t.size;Ey(e,r/2,i/2,a,()=>Sy(e)),e.box(`nickel`,.6,.4,0,r-1.2,i-.8,9,.3),e.sheet(`blackMat`,`xy`,q(-1.6,-3.8,r+3.4,20.2),[q(.8,.4,r-1.6,i-.8)],a-.3,.3,{solid:!1}),e.label(`back`,r/2,-1.9,a+.06,15,2.8,n[t.opt.label])},dsub(e,t,n){let[r,i]=t.size;e.box(t.material,0,-.6,4.3,r,i,.8,.1),Ey(e,r/2,i/2+1.4,5.1000000000000005,()=>wy(e,t.opt.pins,t.material===`vga`?`vga`:`teal`)),e.label(`back`,r/2,2.2,5.16,t.opt.pins===9?15:10,2.8,n[t.opt.label])},idbutton(e,t,n){let r=14.6,i=7.4;e.cyl(`nickel`,r,i,2.4,4.8,1.2,`z`,28),e.sheet(`ledBlue`,`xy`,Y(r,i,4,28),[Y(r,i,2.9,28)],3.5,.5,{solid:!1}),e.cyl(`nickel`,r,i,3.4,2.8,1.8,`z`,24,2.4),e.cyl(`blackMat`,4.8,i,1.7999999999999998,2.4,.9,`z`,18),e.cyl(`dark`,4.8,i,2.6799999999999997,1.4,.1,`z`,14),e.label(`back`,7,1.4,2.4499999999999997,4.4,3.5,n.id2)},plainfront(e,t){let[n,r,i]=t.size,a=Math.max(1,Math.floor((r-8)/26)),o=(r-a*26)/2+1,s=[0,1,2,3].flatMap(e=>Array.from({length:a},(t,n)=>[7+e*100.5,o+n*26,97.5,24])),c=r>60,l=c?r-86:-4;e.sheet(`black`,`xy`,J(0,0,n,r,1.6),[...s.map(([e,t,n,r])=>J(e,t,n,r,1)),...c?[J(413,l+46,24,33,2)]:[]],0,6),e.box(`dark`,1,1,14,n-2,r-2,i-14,0);for(let[t,n,r,i]of s)e.sheet(`blackSoft`,`xy`,J(t+.6,n+.6,r-1.2,i-1.2,.8),pv(t+5,n+4.5,66,i-9,13,3,3.9,3.9,.5),2.6,2),e.box(`black`,t+74,n+2.4,1,21,i-4.8,3,1),e.box(`grey`,t+77,n+i/2-1,.4,14,2,1,.4,0),e.chip(`ledGreen`,t+71.4,n+i-5.4,2.4,1.4,1.4,.4);c&&e.sheet(`blackSoft`,`xy`,q(413.6,l+46.6,22.8,31.8),pv(415,l+48,20,29,4,6,3.6,3.6,.5),3,1.6);let u=l+31;e.cyl(`nickel`,425,u,-.5,7,1.4,`z`,32,7.4),e.sheet(`ledGreen`,`xy`,Y(425,u,5.6,28),[Y(425,u,4.7,28)],-.75,.4,{solid:!1}),e.cyl(`ledBlue`,419.5,l+15,-.3,1.3,.6,`z`,12),e.cyl(`ledGreen`,430.5,l+15,-.3,1.3,.6,`z`,12)},plainear(e,t){let[n,r]=t.size,i=t.opt.side,a=(e,t)=>i<0?e:n-e-t;e.box(`ear`,a(0,19.6),.6,0,19.6,r-1.2,16,.8),e.box(`blackMat`,a(3.4,12.8),3,-.3,12.8,r-6,1,1),e.box(`ear`,a(17.8,1.6),.8,14,1.6,r-1.6,28,.3);for(let t=12;t<r;t+=32)xy(e,a(17.8,0),t,31,`x`,i,2.6)},plaincase(e,t){let[n,r,i]=t.size,a=[];e.sheet(`steel`,`xz`,q(0,0,n,i),[],0,1.2);for(let e=122;e<660;e+=45)a.push(Y(e,9,1.6,10),J(e+12,r-14,12,3,1.5,3));for(let t of[0,n-1.2])e.sheet(`steel`,`zy`,q(0,0,i,r),a,t,1.2),e.box(`steelLight`,t?n-5.4:0,r-1,20,5.4,1,i-22,.3,.6);e.box(`steelLight`,0,0,0,n,2.2,6,.4)},plainboard(e,t){let[n,r,i]=t.size,a=mv(Math.round(n+i));e.box(`pcb`,0,0,0,n,r,i,.2);for(let t=10;t<n-12;t+=13+a()*9)a()<.6?e2(e,t,r,5+a()*5,3.4,8+a()*3):t2(e,t-4,r,4,7,7);for(let t=0;t<16;t++)t2(e,8+a()*(n-26),r,i-12-a()*26,5+a()*7,5+a()*6,1.1)},plainrear(e,t){let[n,r,i]=t.size,{bays:a,vent:o}=t.opt,s=r>60?50:27,c=r-s-4.8,l=[226,246,292,340,366,392],u=[J(l[0]-8,9,16,14,.6),J(l[1]-8,9,16,14,.6),J(l[2]-16,9,32,13,.8),...l.slice(3).map(e=>J(e-7,12,14,7,.6))],[d,f]=o;e.sheet(`steelLight`,`xy`,q(0,0,n,r),[...a.map(([e,t,n,r])=>J(e,t,n,r,.8,2)),...u,...pv(d,s,f,c,Math.round(f/7),Math.round(c/6.2),4.6,4.6,.5)],0,i);for(let t of l.slice(0,2))Ey(e,t,16,i,()=>Sy(e));Ey(e,l[2],15.5,i,()=>wy(e,15,`vga`));for(let t of l.slice(3))Ey(e,t,15.5,i,()=>Ty(e))},bulkhead(e,t){let[n,r,i]=t.size;e.box(`steelLight`,0,0,0,n,1.2,i,.2);for(let t of[0,i-1.6])e.box(`steelLight`,0,0,t,n,r,1.6,.3)},pebezel(e,t){let[n,r,i]=t.size,a=r<60,[o,s]=a?[0,19.6]:[r/2-21.6,r/2+21.6],c=a?26:27,l=Math.asin(14/Math.hypot(62,14)),u=e=>14*Math.max(0,1-Math.min(e,n-e)/62),d=a?[1]:[1,-1],f=(e,t)=>e>0?t:r-t,p=(t,n,r,i)=>e.sheet(t,`xz`,i,[],n,r,{solid:!1});e.prism(`gunmetal`,`xy`,q(62,o,n-124,s-o),0,2.4,.7),e.box(`black`,62,o+.4,2.2,n-124,s-o-.8,1,.2,0);for(let t of[0,1]){let m=e=>t?n-e:e,h=e=>(t?1:-1)*(62-e)/Math.cos(l),g=a?[[62,0],[62,s],[c,r],[0,r],[0,0]]:[[62,o],[62,s],[c,r],[0,r],[0,0],[c,0]];e.push({at:[m(62),0,0],ry:t?-l:l}),e.sheet(`gunmetal`,`xy`,g.map(([e,t])=>[h(e),t]),[],0,2.4),e.sheet(`black`,`xy`,g.map(([e,t])=>[h(e),t]),[],2.4,.8,{solid:!1});for(let t of d){let n=[[62,f(t,s)],[c,f(t,r)],[c-2.6,f(t,r)],[61.2,f(t,s-2)],[62,f(t,s-2)]];e.sheet(`black`,`xy`,n.map(([e,t])=>[h(e),t]),[],-.25,.4,{solid:!1})}if(!t){let t=a?18.6:r/2-1,n=a?11:13.4,i=h(a?18:20),o=[[h(3),t-n],[i,t-n]];for(let e=1;e<14;e++)o.push([i+Math.sin(e/14*$)*n,t-Math.cos(e/14*$)*n]);o.push([i,t+n],[h(3),t+n]),e.sheet(`black`,`xy`,o,[],-.6,.8,{solid:!1}),e.box(`dark`,h(6.4),t-n*.68,-.72,3,n*1.36,.2,0,0),e.box(`nickel`,h(6.9),t-n*.2,-.8,2,n*.5,.2,0,0),e.cyl(`blackMat`,i+1,t,-2,7.8,1.6,`z`,36,8.4),e.cyl(`black`,i+1,t,-2.2,6,.3,`z`,30),e.sheet(`nickel`,`xy`,Y(i+1,t,3.8,24),[Y(i+1,t,2.7,20)],-2.3,.2,{solid:!1}),e.box(`nickel`,i+.4,t+3.4,-2.3,1.2,2,.2,0,0)}e.pop(),e.box(`gunmetal`,t?n-2:0,0,14,2,r,i-14,.3);for(let t of[0,r-2]){p(`gunmetal`,t,2,[[m(0),14],[m(c),u(c)],[m(c),i],[m(0),i]]);for(let n of[7,17])e.cyl(`dark`,m(n),t?r:-.05,i-5,1.5,.05,`y`,12)}for(let t of d){let n=[[m(c),f(t,r)],[m(62),f(t,s)]];e.loft(`black`,`xy`,n,u,n,e=>Math.abs(e-m(62))<1?7:i)}}a&&p(`gunmetal`,0,1.8,[[c,u(c)],[62,0],[n-62,0],[n-c,u(c)],[n-c,i],[c,i]]);for(let t of d){let a=f(t,s),o=f(t,r);e.box(`black`,62,t>0?a-2:a-.4,-.25,n-124,2.4,7.2,.5,0),e.box(`black`,c,t>0?o-2.2:o,i-6,n-2*c,2.2,6,.4);let l=r-s,u=[[1,-1],[1.4,1],[4,l*.42],[9,l*.8],[15,l],[i,l],[i,l-2.6],[16,l-2.6],[11.6,l*.72],[7,l*.36],[5,-1]].map(([e,n])=>[e,f(t,s+n)]);for(let t of[-136,-50,50,136])e.prism(`black`,`zy`,u,n/2+t-6,12,.6)}let m=a?s+.6:r/2,h=a?13:14;e.cyl(`nickel`,n/2,m,-1.8,h-.5,a?15:2,`z`,48,h),e.cyl(`panel`,n/2,m,-2,h-1.9,.4,`z`,44)}},s2={fan:{center:[32.1,30,0],build(e){let t=12.6,n=e.buf(`blade`),r=(e,n,r)=>{let i=e/7*$*2+r*.92-(n-t)/14.700000000000001*.5,a=9+r*19+(n-t)/14.700000000000001*2;return[Math.cos(i)*n,Math.sin(i)*n,a]};for(let i=0;i<7;i++){let a=n.count;for(let a=0;a<=6;a++)for(let o=0;o<=6;o++){let s=t+14.700000000000001*a/6,c=o/6,l=r(i,s,c),u=r(i,s+.1,c),d=r(i,s,c+.02),f=u.map((e,t)=>e-l[t]),p=d.map((e,t)=>e-l[t]),m=[f[1]*p[2]-f[2]*p[1],f[2]*p[0]-f[0]*p[2],f[0]*p[1]-f[1]*p[0]],h=Math.hypot(...m);e.vert(n,...l,...m.map(e=>e/h),0,0)}for(let t=0;t<6;t++)for(let r=0;r<6;r++){let i=a+t*7+r,o=[n.n[3*i],n.n[3*i+1],n.n[3*i+2]];e.face(n,i,i+1,i+6+2,o),e.face(n,i,i+6+2,i+6+1,o)}}e.cyl(`black`,0,0,7.6,12.8,21,`z`,30,12.8)}}},c2={proliant:()=>d(()=>import(`./proliant-DiDDBZ9q.js`).then(e=>e.t),__vite__mapDeps([0,1,2])),"poweredge-r620":()=>d(()=>import(`./poweredge-r620-Bz76xYo8.js`),[]),"poweredge-r710":()=>d(()=>import(`./poweredge-r710-Bq8XvBFY.js`).then(e=>e.t),__vite__mapDeps([3,1,2])),"poweredge-r730":()=>d(()=>import(`./poweredge-r730-CArIhDpi.js`),[]),"supermicro-846":()=>d(()=>import(`./supermicro-846-v__4jlr2.js`).then(e=>e.t),__vite__mapDeps([4,1,2])),"supermicro-5018d":()=>d(()=>import(`./supermicro-5018d-DcWodX3i.js`),[]),"poweredge-r740":()=>d(()=>import(`./poweredge-r740-BzWXHUxZ.js`),[]),"poweredge-r510":()=>d(()=>import(`./poweredge-r510-CXCOQlOU.js`),__vite__mapDeps([5,3,1,2,6])),"proliant-dl360":()=>d(()=>import(`./proliant-dl360-BuW45Fa1.js`),__vite__mapDeps([7,0,1,2])),"supermicro-826":()=>d(()=>import(`./supermicro-826-xp3kosHZ.js`),__vite__mapDeps([8,4,1,2])),"system-x3650":()=>d(()=>import(`./system-x3650-BLQtakVs.js`),[]),"poweredge-r770":()=>d(()=>import(`./poweredge-r770-jY2b-qrZ.js`),[])};function l2({default:e}){let t=null;return{...e,sheet(){if(t)return t;let n=[];e.labels?.((...e)=>n.push(e)),t=Sv(n);for(let e of Object.values(t.uv))e.sheet=`print`;return t}}}var u2=new Map;async function d2(e){if(!e)return null;if(!u2.has(e)){let t=c2[e]().then(l2);t.catch(()=>u2.delete(e)),u2.set(e,t)}return u2.get(e)}async function f2(e,t,n,r,i,a){let o=[0,1,2].map(e=>Math.ceil((r[e]-n[e])/i)),[s,c,l]=o,u=s*c*l,d=s,f=s*c,p=new Float32Array(u).fill(1);for(let[e,r,a,s,c,l,u]of t){let t=[[e,s],[r,c],[a,l]].map(([e,t],r)=>{let a=(e-n[r])/i,s=(t-n[r])/i,c=Math.round(a),l=Math.round(s);return l<=c&&(c=Math.floor((a+s)/2),l=c+1),[Math.max(0,c),Math.min(o[r],l)]}),m=Math.min(1,Math.max(.25,Math.min(s-e,c-r,l-a)/i+.55))*u,h=1-Math.min(1,m);for(let e=t[2][0];e<t[2][1];e++)for(let n=t[1][0];n<t[1][1];n++){let r=e*f+n*d+t[0][0];for(let e=t[0][0];e<t[0][1];e++,r++)p[r]=Math.min(p[r],h+0)}}let m=Array.from({length:6},()=>new Float32Array(u)),h=new Float64Array(6),g=new Float32Array(u);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++){if(!e&&!t&&!n)continue;n===-1&&await a();let r=Math.hypot(e,t,n),i=t>0?1:t===0?.72:.3,o=1/(r*r),_=+e+t*d+n*f,v=[e,-e,t,-t,n,-n].map(e=>Math.max(0,e)/r*o*1),y=n>0?[l-1,-1,-1]:[0,l,1],b=t>0?[c-1,-1,-1]:[0,c,1],x=e>0?[s-1,-1,-1]:[0,s,1];for(let r=y[0];r!==y[1];r+=y[2])for(let a=b[0];a!==b[1];a+=b[2])for(let o=x[0];o!==x[1];o+=x[2]){let u=r*f+a*d+o,m=o+e,h=a+t,v=r+n;g[u]=m<0||h<0||v<0||m>=s||h>=c||v>=l?i:g[u+_]*p[u+_]}for(let e=0;e<6;e++)if(v[e]){h[e]+=v[e]*(i||1);let t=m[e],n=v[e];for(let e=0;e<u;e++)t[e]+=g[e]*n}}let _=(e,t,n)=>{let r=new Uint8Array(u*4),i=[e,t,n].map(e=>255/h[e]);for(let a=0;a<u;a++)r[a*4]=m[e][a]*i[0],r[a*4+1]=m[t][a]*i[1],r[a*4+2]=m[n][a]*i[2],r[a*4+3]=255;let a=new fa(r,s,c,l);return a.format=wt,a.type=ut,a.minFilter=a.magFilter=st,a.unpackAlignment=1,a.needsUpdate=!0,a};e.tAo0.value=_(0,1,2),e.tAo1.value=_(3,4,5),e.uAoMin.value.set(...n),e.uAoInv.value.set(1/(s*i),1/(c*i),1/(l*i))}var p2=new Set([`decal`,`print`,`lcd`,`clear`,`dark`]),m2=new Set([`chassis`,`front-cover`,`cover`]),h2=e=>e.pos[2]<0||m2.has(e.id),g2=(e,t)=>e.id===`bezel`?`bezel`:e.id===`cover`&&!t?`cover`:`body`,_2=e=>{let{n:t,...n}=e.opt||{};return e.type+JSON.stringify([e.size,n,e.material])};function v2(e){let t=e.reduce((e,t)=>e+t.geo.attributes.position.count,0),n=new Float32Array(t*3),r=new Float32Array(t*3),i=new Float32Array(t*2),a=e.reduce((e,t)=>e+t.geo.index.count,0),o=t>65535?new Uint32Array(a):new Uint16Array(a),s=new Tc,c=0,l=0;for(let{geo:t,item:a}of e){n.set(t.attributes.position.array,c*3),r.set(t.attributes.normal.array,c*3),i.set(t.attributes.uv.array,c*2);let e=t.index.array;for(let t=0;t<e.length;t++)o[l+t]=e[t]+c;a.draw.push({geo:s,start:l,count:e.length,matrix:null}),c+=t.attributes.position.count,l+=e.length}return s.setAttribute(`position`,new mc(n,3)),s.setAttribute(`normal`,new mc(r,3)),s.setAttribute(`uv`,new mc(i,2)),s.setIndex(new mc(o,1)),s}async function y2(e,{closed:t=!1,cell:n=3.2,pause:r=()=>null}={}){let[i,a,o]=e.size,s=t?e.parts.filter(h2):e.parts,c=await d2(e.family),l={...o2,...c?.parts},u={...s2,...c?.spin},d=my();await r();let f=c?{...d.uv,own:c.sheet().uv}:d.uv;await r();let p=t?null:c?.board?.(e)??hy(e);await r();let m=Cv(),h=Ev(d,p,m,c);await r();let g=new Map;for(let e of s){let t=_2(e);g.has(t)||g.set(t,[]),g.get(t).push(e)}let _=[],v=[],y=[],b=[],x={body:new Map,cover:new Map,bezel:new Map};for(let e of g.values()){let[n]=e,i=new lv(n.pos);l[n.type](i,n,f);let a=i.flush(),o=g2(n,t),s=e.map(e=>{let[t,n,r]=e.pos,a=i.solids.map(e=>[e[0]+t,e[1]+n,e[2]+r,e[3]+t,e[4]+n,e[5]+r,e[6]]);o===`body`&&b.push(...a);let s=new ga;for(let e of a)s.expandByPoint(new H(e[0],e[1],e[2])),s.expandByPoint(new H(e[3],e[4],e[5]));return{part:e,boxes:a,box:s,layer:o,draw:[]}});if(_.push(...s),e.length===1){let e=x[o];for(let{mat:t,geo:r}of a)r.translate(n.pos[0],n.pos[1],-n.pos[2]),e.has(t)||e.set(t,[]),e.get(t).push({geo:r,item:s[0]})}else{let t=e.map(({pos:e})=>new U().makeTranslation(e[0],e[1],-e[2]));for(let{mat:e,geo:n}of a)v.push({geo:n,mat:e,at:t,layer:o}),s.forEach((e,r)=>e.draw.push({geo:n,start:0,count:n.index.count,matrix:t[r]}))}let c=!t&&u[n.type];if(c){let t=n.opt?.scale||1,r=new lv(n.pos);r.push({s:t}),c.build(r);let[i,a,o]=c.center,s=e.map(({pos:e})=>new H(e[0]+i*t,e[1]+a*t,-e[2]-o*t));for(let{mat:t,geo:n}of r.flush())y.push({geo:n,mat:t,at:s,ids:e.map(e=>e.id)})}await r()}for(let[e,t]of Object.entries(x))for(let[n,r]of t)v.push({geo:v2(r),mat:n,at:null,layer:e});return await r(),await f2(m,b,[-24,-4,-24],[i+24,Math.round(a+9),t?130:o+46],n,r),{spec:e,items:_,meshes:v,blades:y,materials:h,occlusion:[m.tAo0.value,m.tAo1.value]}}function b2(e){for(let{geo:t}of[...e.meshes,...e.blades])t.dispose();for(let t of Object.values(e.materials))t.dispose();for(let t of[e.materials.pcbMain?.map,...e.occlusion])t?.dispose()}function x2(e){let t=new lg,n=new lg,r=new lg;t.add(n,r);let i={body:t,cover:n,bezel:r},a=[],o=(e,t,n)=>{e.castShadow=!p2.has(t),e.receiveShadow=!0,(t===`decal`||t===`print`||t===`lcd`)&&(e.renderOrder=2),t===`clear`&&(e.renderOrder=3),a.push({mesh:e,mat:t}),n.add(e)};for(let{geo:t,mat:n,at:r,layer:a}of e.meshes){let s=r?new i_(t,e.materials[n],r.length):new ul(t,e.materials[n]);r&&(r.forEach((e,t)=>s.setMatrixAt(t,e)),s.computeBoundingSphere()),o(s,n,i[a])}let s=e.blades.map(({geo:n,mat:r,at:i,ids:a})=>{let s=new i_(n,e.materials[r],i.length);return s.instanceMatrix.setUsage(ei),s.frustumCulled=!1,o(s,r,t),{mesh:s,at:i,ids:a}}),c=new U,l=e=>{for(let{mesh:t,at:n,ids:r}of s)r.forEach((r,i)=>{c.makeRotationZ(-(e[r]??0)+i*1.7),c.setPosition(n[i]),t.setMatrixAt(i,c)}),t.instanceMatrix.needsUpdate=!0};return l({}),{root:t,cover:n,bezel:r,spin:l,paint:t=>{for(let{mesh:n,mat:r}of a)n.material=t[r]??e.materials[r]}}}function S2(e,t,{on:n=[]}={}){let{origin:r,direction:i}=t,a=[r.x,r.y,-r.z],o=[1/(i.x||1e-9),1/(i.y||1e-9),-1/(i.z||1e-9)],s=null,c=1/0;for(let t of e.items)if(t.layer===`body`||n.includes(t.layer))for(let e of t.boxes){let n=-1/0,r=1/0;for(let t=0;t<3;t++){let i=(e[t]-a[t])*o[t],s=(e[t+3]-a[t])*o[t];n=Math.max(n,Math.min(i,s)),r=Math.min(r,Math.max(i,s))}r>=Math.max(n,0)&&n<c&&(c=n,s=t)}return s&&{item:s,distance:Math.max(c,0)}}var C2=Math.PI/180,w2=222,T2=26,E2=34,e4=720,t4=1384,n4=44,r4=19,i4=1500,a4={azimuth:-22,elevation:8},o4=18,s4=420,c4=(e,t,n)=>Math.min(n,Math.max(t,e)),l4=(e,t,n)=>e+(t-e)*n,u4=e=>e<.5?4*e*e*e:1-(2-2*e)**3/2,d4=()=>({target:new H,azimuth:0,elevation:10,distance:2400}),f4=(e,t)=>{e.target.copy(t.target),e.azimuth=t.azimuth,e.elevation=t.elevation,e.distance=t.distance};function p4(e,t,n,r){e.target.lerpVectors(t.target,n.target,r);let i=((n.azimuth-t.azimuth)%360+540)%360-180;e.azimuth=t.azimuth+i*r,e.elevation=l4(t.elevation,n.elevation,r),e.distance=Math.exp(l4(Math.log(t.distance),Math.log(n.distance),r))}var m4=new Map,h4=6,g4=new Map,_4=0;function v4(){return performance.now()-_4<20?null:new Promise(e=>setTimeout(()=>{_4=performance.now(),e()}))}function y4(e,t){let n=`${e.id}${t?` closed`:``}`,r=m4.get(n);return r||(r=y2(e,{closed:t,cell:t?5:3.2,pause:v4})).catch(()=>m4.delete(n)),m4.delete(n),m4.set(n,r),r}function b4(){let e=[...m4].filter(([e])=>!e.endsWith(` closed`));for(let[t,n]of e.slice(0,-6))m4.delete(t),n.then(b2).catch(()=>{})}function x4(){let e=new xg,t=(t,n,r,i,a=[0,0,0])=>{let o=new ul(new mu(...t),new dc({color:new W(n).multiplyScalar(r),side:2}));o.position.set(...i),o.rotation.set(...a),e.add(o)},n=new x1(30,32,24),r=n.attributes.position,i=[];for(let e=0;e<r.count;e++){let t=r.getY(e)/30,n=t>0?.7-.2*t*t:.7+.5*t;i.push(n,n,n*1.01)}return n.setAttribute(`color`,new _c(i,3)),e.add(new ul(n,new dc({vertexColors:!0,side:1}))),t([12,9],`#fffaf3`,2.9,[-10,15,7],[Math.PI/2.6,-.5,0]),t([5,15],`#f0f5ff`,2.9,[17,9,-4],[0,-Math.PI/2,0]),t([3,17],`#ffffff`,4.2,[-18,9,-6],[0,Math.PI/2,0]),t([17,2.6],`#ffffff`,3.4,[2,12,-19]),t([20,4],`#fff8ee`,2.2,[0,9,20],[0,Math.PI,0]),t([30,7],`#3a3b3d`,1,[0,3,24],[0,Math.PI,0]),t([7,30],`#2c2d2f`,1,[10,21,0],[Math.PI/2,0,0]),e}function S4(e,t){let n=Math.max(e,t)*1.8,r=document.createElement(`canvas`);r.width=r.height=256;let i=r.getContext(`2d`),a=e/n*256,o=t/n*256;i.fillStyle=`#000`;for(let[e,t,n]of[[21,.5,5],[8,.55,1],[2.5,.65,-1]])i.filter=`blur(${e}px)`,i.globalAlpha=t,i.fillRect(128-a/2-n,128-o/2-n,a+n*2,o+n*2);let s=new ul(new mu(n,n),new dc({map:new a_(r),transparent:!0,depthWrite:!1,toneMapped:!1}));return s.rotation.x=-Math.PI/2,s.renderOrder=-2,s}function C4(e,{lit:t,alarm:n,lines:r}){let i=e.getContext(`2d`),{width:a,height:o}=e;i.fillStyle=t?n?`#f0920e`:`#2563c9`:`#0b0d10`,i.fillRect(0,0,a,o),t&&(i.fillStyle=n?`#241300`:`#f2f7ff`,i.textBaseline=`middle`,r.forEach((e,t)=>{let n=28;do i.font=`600 ${n--}px ui-monospace, Consolas, monospace`;while(n>14&&i.measureText(e).width>a-20);i.fillText(e,10,o*(t?.73:.29))}))}var w4=(e,t)=>new xl({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-.5,polygonOffsetUnits:-1,uniforms:{c:{value:new W(e)},k:{value:t}},vertexShader:`varying vec3 n; varying vec3 v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; v=-p.xyz; gl_Position=projectionMatrix*p; }`,fragmentShader:`uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f=1.-abs(dot(normalize(n),normalize(v))); gl_FragColor=vec4(c,k*(.3+.5*f*f));
#include <colorspace_fragment>
}`}),T4=`#2f7bff`,E4=`#a9d3ff`;function e3(e,t,n){let r=new lg;for(let i of e){n.has(i)||n.set(i,i.draw.map(({geo:e,start:t,count:n})=>{let r=new Tc;return r.setAttribute(`position`,e.attributes.position),r.setAttribute(`normal`,e.attributes.normal),r.setIndex(e.index),r.setDrawRange(t,n),r}));for(let[e,{matrix:a}]of i.draw.entries()){let o=new ul(n.get(i)[e],t);o.frustumCulled=!1,o.renderOrder=5,a&&(o.matrix.copy(a),o.matrixAutoUpdate=!1),r.add(o)}}return r}function t3(e){for(let t=e.parentElement;t;t=t.parentElement){if(getComputedStyle(t).position===`fixed`)return!1;if(t.scrollHeight>t.clientHeight+1&&/auto|scroll/.test(getComputedStyle(t).overflowY))return!0}return!1}function n3(e){e.traverse(e=>{if(e instanceof ul){e.geometry.dispose();for(let t of[e.material].flat()){for(let e of Object.values(t))e instanceof sa&&e.dispose();t.dispose()}e instanceof i_&&e.dispose()}})}var r3=class{holder;events;renderer;scene=new xg;camera=new El(26,1,40,9e3);light=new g0(`#fff7ec`,1.8);fill=new g0(`#eaf1ff`,0);environment;rack=new lg;rackShadow=null;serverShadow=S4(482,700);units=new Map;layout=et([]);calm=matchMedia(`(prefers-reduced-motion: reduce)`);stopWatching;width=1;height=1;ratio=Math.min(devicePixelRatio||1,2);slowFrames=0;padding={rack:{top:0,right:0,bottom:0,left:0},beside:{top:0,right:0,bottom:0,left:0},between:{top:0,right:0,bottom:0,left:0}};current=d4();goal=d4();rackPose=d4();serverPose=d4();byHand=!1;framed=[1,1];progress=0;direction=0;wanted=null;opened=null;bezels=!0;unbezelled=0;hoveredUnit=null;hoveredPart=null;selected=[];groups=[];glows=new Map;outlines=new WeakMap;marks={};dark=new S1({color:`#1b1d1f`,roughness:.4});speeds={};turning={};angles={};labels=new Map;pointers=new Map;moved=0;panning=!1;pointerAt=null;caster=new ev;needed=!0;frame=0;lastTick=0;lastDrawn=0;visible=!0;disposed=!1;building=0;canvas=document.createElement(`canvas`);constructor(e,t){this.holder=e,this.events=t;let{canvas:n}=this;n.style.cssText=`display:block;width:100%;height:100%;touch-action:pan-y;user-select:none`,n.setAttribute(`aria-hidden`,`true`),this.renderer=new bg({canvas:n,antialias:!0,alpha:!0,powerPreference:`high-performance`}),e.prepend(n);let{renderer:r,scene:i,light:a}=this;r.toneMapping=7,r.shadowMap.enabled=!0,r.shadowMap.type=1,r.shadowMap.autoUpdate=!1;let o=new dd(r),s=x4();this.environment=o.fromScene(s,.025,.1,100),i.environment=this.environment.texture,o.dispose(),n3(s),a.castShadow=!0,a.shadow.mapSize.set(2048,2048),a.shadow.radius=4,a.shadow.normalBias=.9,a.shadow.bias=-4e-4,this.fill.position.set(500,700,1600),i.add(a,a.target,this.fill,this.rack),this.serverShadow.visible=!1;let c=new ResizeObserver(()=>this.resize());c.observe(e);let l=new IntersectionObserver(([e])=>{this.visible=e.isIntersecting,this.wake()});l.observe(n);let u=new MutationObserver(()=>this.applyTheme());u.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let d=()=>this.wake();document.addEventListener(`visibilitychange`,d);let f=this.listen();this.stopWatching=()=>{c.disconnect(),l.disconnect(),u.disconnect(),document.removeEventListener(`visibilitychange`,d),f()},this.applyTheme(),this.resize()}async setUnits(e){if(e.length===this.units.size&&[...this.units.values()].every(({data:t},n)=>t.id===e[n].id&&t.spec.id===e[n].spec.id)){for(let t of e)this.dress(this.units.get(t.id),t);return}let t=++this.building,n=await Promise.all(e.map(({spec:e})=>y4(e,!0)));if(this.disposed||t!==this.building)return;let r=this.wanted;this.finish(null);for(let e of this.units.values())this.scene.remove(e.root),e.picture.dispose(),e.display.dispose();if(this.units.clear(),this.layout=et(e.map(({spec:e})=>e.units)),e.forEach((e,t)=>{let r=x2(n[t]),i=new lg;i.add(r.root),i.position.copy(this.placeOf(t,e.spec)),this.scene.add(i);let a=document.createElement(`canvas`);a.width=264,a.height=62;let o=new a_(a);o.colorSpace=xr,o.anisotropy=8;let s={data:e,root:i,drawing:r,picture:o,display:new dc({map:o,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-.25,polygonOffsetUnits:-4}),nudge:0};this.units.set(e.id,s),this.dress(s,e,!0)}),this.drawRack(),this.byHand=!1,this.refit(!0),r&&this.units.has(r)&&await this.open(r,!0),this.renderer.shadowMap.needsUpdate=!0,await this.renderer.compileAsync(this.scene,this.camera),this.disposed||t!==this.building)return;this.wake(),this.events.onReady();let i=new Set(e.map(e=>e.spec));for(let e of i.size>h4?[]:i){if(this.disposed)return;await y4(e,!1).catch(()=>{})}}async open(e,t=!1){if(this.wanted=e,this.opened&&this.opened.unit.data.id!==e){this.start(-1,t);return}if(e===null)return;let n=this.units.get(e);if(n){if(!this.opened){let t=await y4(n.data.spec,!1);if(this.disposed||this.wanted!==e||this.opened||this.units.get(e)!==n)return;b4();let r=x2(t);n.root.add(r.root,this.serverShadow);let[i,,a]=n.data.spec.size;this.serverShadow.scale.y=(a+16)/700,this.serverShadow.position.set(i/2,-1.6,-a/2),n.drawing.root.visible=!1,this.opened={unit:n,model:t,drawing:r},this.dress(n,n.data,!0),this.setHover(null,null)}this.start(1,t)}}showBezels(e,t=!1){this.bezels=e,(t||this.calm.matches)&&(this.unbezelled=+!e),this.arrange(),this.wake()}setFans(e){this.speeds=e,this.wake()}select(e){this.selected=e,this.mark(`select`,[{color:T4,parts:e}])}setGroups(e){this.groups=e,this.mark(`groups`,e)}highlightPart(e){this.mark(`hover`,e?[{color:E4,parts:[e]}]:[])}highlightUnit(e){this.hoveredUnit=e,this.wake()}setPadding(e,t,n){this.padding={rack:e,beside:t,between:n},this.refit(!0)}get serverPadding(){let{beside:e,between:t}=this.padding;if(!this.opened)return e;let[n,,r]=this.boxOf(`server`).size,i=e=>Math.min((this.width-e.left-e.right)/n,(this.height-e.top-e.bottom)/r);return i(t)>i(e)?t:e}track(e,t){return this.labels.set(e,t),this.wake(),()=>this.labels.delete(e)}zoom(e){this.byHand=!0,this.goal.distance*=e,this.keepInside(),this.wake()}resetView(){this.byHand=!1,this.refit(!1)}dispose(){this.disposed=!0,cancelAnimationFrame(this.frame),this.stopWatching(),this.unmark(),n3(this.scene),n3(this.serverShadow);for(let{picture:e,display:t}of this.units.values())e.dispose(),t.dispose();for(let e of this.glows.values())e.dispose();this.environment.dispose();for(let e of m4.values())e.then(({occlusion:e})=>e.forEach(e=>e.dispose())).catch(()=>{});this.renderer.dispose(),this.renderer.forceContextLoss(),this.canvas.remove()}columnX=e=>(e-(this.layout.racks-1)/2)*e4-w2;placeOf(e,t){let{rack:n,unit:r}=this.layout.places[e];return new H(this.columnX(n)+w2-t.size[0]/2,r*_y+1,0)}drawRack(){this.rack.clear(),this.rackShadow&&n3(this.rackShadow);let{units:e,racks:t,empty:n}=this.layout;g4.has(e)||g4.set(e,vy(e));for(let r=0;r<t;r++){let t=yy(g4.get(e),n[r]);t.position.x=this.columnX(r),this.rack.add(t)}this.rackShadow=S4(604+(t-1)*e4,788),this.rackShadow.position.set(0,-97,-392),this.rack.add(this.rackShadow),this.applyTheme()}dress(e,t,n=!1){let r=e.data;e.data=t;let i=({lit:e,alarm:t,lines:n})=>JSON.stringify([e,t,n]);if(!n&&i(r)===i(t))return;C4(e.picture.image,t),e.picture.needsUpdate=!0;let a=[e.drawing,...this.opened?.unit===e?[this.opened.drawing]:[]];for(let n of a)n.paint({lcd:e.display,...t.lit?{}:{ledGreen:this.dark,ledBlue:this.dark}});this.wake()}mark(e,t){if(this.marks[e]?.removeFromParent(),delete this.marks[e],this.opened){let{model:n,drawing:r}=this.opened,i=new lg;for(let{color:r,parts:a}of t){let t=n.items.filter(e=>a.includes(e.part.id)),o=this.glows.get(r);o||this.glows.set(r,o=w4(r,e===`hover`?.9:1.3)),t.length>0&&i.add(e3(t,o,this.outlines))}r.root.add(i),this.marks[e]=i}this.wake()}unmark(){this.mark(`hover`,[]),this.mark(`select`,[]),this.mark(`groups`,[])}applyTheme(){let e=document.documentElement.classList.contains(`dark`);this.renderer.toneMappingExposure=e?.92:1.06,this.scene.environmentIntensity=e?.86:1,this.light.intensity=e?1.7:1.8;for(let t of[this.rackShadow,this.serverShadow])t&&(t.material.opacity=e?.95:.62);this.wake()}start(e,t){e===1?(this.progress===0&&f4(this.rackPose,this.current),f4(this.serverPose,this.fit(`server`))):(this.progress===1&&f4(this.serverPose,this.current),f4(this.rackPose,this.fit(`rack`))),this.byHand=!1,this.direction=e,this.rack.visible=!0,this.mark(`hover`,[]),(t||this.calm.matches)&&this.finish(e===1?this.wanted:null),this.wake()}finish(e){if(this.direction=0,this.progress=e===null?0:1,e===null&&this.opened){this.unmark();let{unit:e,drawing:t}=this.opened;t.root.removeFromParent(),this.serverShadow.removeFromParent(),e.drawing.root.visible=!0,this.opened=null}this.arrange(),this.offset(),f4(this.goal,e===null?this.rackPose:this.serverPose),f4(this.current,this.goal),this.needed=!0,e===null?this.wanted&&this.open(this.wanted):(this.select(this.selected),this.setGroups(this.groups))}arrange(){let e=this.progress;for(let[t,n]of this.units)n.root.position.z=n.nudge,n.root.visible=e<1||this.opened?.unit.data.id===t;for(let{bezel:e}of[...[...this.units.values()].map(e=>e.drawing),...this.opened?[this.opened.drawing]:[]]){let t=this.unbezelled**2;e.visible=t<1,e.position.z=t*220,e.rotation.x=t*1.3,e.scale.setScalar(Math.max(.01,1-this.unbezelled**5))}if(this.rack.visible=e<1,this.opened){let{unit:t,drawing:n}=this.opened;t.root.position.z=l4(t.nudge,t4,u4(c4(e/.7,0,1)));let r=c4((e-.38)/.5,0,1)**2.4;n.cover.visible=r<1,n.cover.position.set(0,Math.min(1,r*9)*40+r*1300,-r*2200),this.serverShadow.visible=e>.3}let t=u4(e),n=this.layout.units*_y,r=l4(Math.max(n,this.layout.racks*e4)*.62+120,540,t),i=this.light.shadow.camera;Object.assign(i,{left:-r,right:r,top:r,bottom:-r,near:100,far:2600+n}),i.updateProjectionMatrix(),this.fill.intensity=l4(2.2,.5,t);let[a,o,s]=this.opened?this.boxOf(`server`).center:[0,0,0];this.light.target.position.set(l4(0,a,t),l4(n/2,o,t),l4(-120,s,t)),this.light.position.set(l4(-620,-420,t),l4(900,980,t),l4(1250,520,t)).add(this.light.target.position),this.renderer.shadowMap.needsUpdate=!0}place(e){let{camera:t}=this,n=e.elevation*C2,r=e.azimuth*C2;t.position.set(Math.sin(r)*Math.cos(n),Math.sin(n),Math.cos(r)*Math.cos(n)).multiplyScalar(e.distance).add(e.target),t.up.set(-Math.sin(r)*Math.sin(n),Math.cos(n),-Math.cos(r)*Math.sin(n)),t.lookAt(e.target),t.near=Math.max(8,e.distance*.08),t.far=e.distance+4200,t.updateProjectionMatrix(),t.updateMatrixWorld()}boxOf(e){if(e===`server`){let{root:e,data:t}=this.opened.unit,[n,r,i]=t.spec.size,{x:a,y:o}=e.position;return{center:[a+n/2,o+r*.46,t4-(i+E2-T2)/2],size:[484,r*.92,i+T2+E2]}}let t=this.layout.units*_y;return{center:[0,t/2-22,-388],size:[604+(this.layout.racks-1)*e4,t+148,792]}}fit(e){let{camera:t,width:n,height:r}=this,{center:i,size:a}=this.boxOf(e),o=e===`server`?this.serverPadding:this.padding.rack,s=d4();s.target.set(...i),s.azimuth=e===`server`?0:n<640?a4.azimuth/2:a4.azimuth,s.elevation=e===`rack`?a4.elevation:89.5;let c=[-.5,.5].flatMap(e=>[-.5,.5].flatMap(t=>[-.5,.5].map(n=>new H(i[0]+e*a[0],i[1]+t*a[1],i[2]+n*a[2])))),l=Math.max(.2,(n-o.left-o.right)/n),u=Math.max(.2,(r-o.top-o.bottom)/r),d=new H,f=new H,p=new H;t.clearViewOffset();for(let e=0;e<14;e++){this.place(s);let[e,n,r,i]=[9,9,-9,-9];for(let a of c)d.copy(a).project(t),e=Math.min(e,d.x),n=Math.min(n,d.y),r=Math.max(r,d.x),i=Math.max(i,d.y);let a=Math.max((r-e)/2/l,(i-n)/2/u),o=Math.tan(t.fov/2*C2)*s.distance;f.setFromMatrixColumn(t.matrixWorld,0),p.setFromMatrixColumn(t.matrixWorld,1),s.target.addScaledVector(f,(e+r)/2*o*t.aspect).addScaledVector(p,(n+i)/2*o),s.distance*=.25+.75*a}return this.offset(),s}offset(){let{rack:e}=this.padding,t=this.serverPadding,n=u4(this.progress),r=l4(e.right-e.left,t.right-t.left,n)/2,i=l4(e.bottom-e.top,t.bottom-t.top,n)/2;this.camera.setViewOffset(this.width,this.height,r,i,this.width,this.height)}refit(e){this.direction===0?this.byHand||(this.framed=[this.width,this.height],f4(this.goal,this.fit(this.progress===1?`server`:`rack`)),e&&f4(this.current,this.goal)):(f4(this.rackPose,this.fit(`rack`)),f4(this.serverPose,this.fit(`server`))),this.arrange(),this.wake()}keepInside(){let{goal:e}=this,t=this.progress===1;e.elevation=c4(e.elevation,t?4:-4,t?89.5:60),t||(e.azimuth=c4(e.azimuth,-75,75)),e.distance=c4(e.distance,t?220:500,7e3);let{center:n,size:r}=this.boxOf(t?`server`:`rack`);e.target.x=c4(e.target.x,n[0]-r[0]/2,n[0]+r[0]/2),e.target.y=c4(e.target.y,n[1]-r[1]/2,n[1]+r[1]/2),e.target.z=c4(e.target.z,n[2]-r[2]/2,n[2]+r[2]/2)}resize(){let e=this.holder.getBoundingClientRect();this.width=Math.max(1,e.width),this.height=Math.max(1,e.height),this.renderer.setPixelRatio(this.ratio),this.renderer.setSize(this.width,this.height,!1),this.camera.aspect=this.width/this.height,this.camera.fov=this.width<this.height?34:26;let[t,n]=this.framed;(Math.abs(this.width/t-1)>.12||Math.abs(this.height/n-1)>.12)&&(this.byHand=!1),this.refit(!0),this.units.size>0&&this.draw(performance.now())}listen(){let{canvas:e,pointers:t}=this,n=()=>{let[e,n]=[...t.values()];return{x:(e.x+n.x)/2,y:(e.y+n.y)/2,spread:Math.hypot(e.x-n.x,e.y-n.y)||1}},r=null,i=i=>{e.setPointerCapture(i.pointerId),t.set(i.pointerId,{x:i.clientX,y:i.clientY}),t.size===1?(this.moved=0,this.panning=i.button!==0||i.shiftKey):(r=n(),this.moved=99)},a=i=>{let a=t.get(i.pointerId);if(!a){i.pointerType===`mouse`&&(this.pointerAt=[i.clientX,i.clientY],this.wake());return}let o=i.clientX-a.x,s=i.clientY-a.y;if(a.x=i.clientX,a.y=i.clientY,this.moved+=Math.hypot(o,s),!(this.moved<5||this.direction!==0)){if(this.byHand=!0,t.size===1)this.panning?this.pan(o,s):(this.goal.azimuth-=o*.28,this.goal.elevation+=s*.24),this.setHover(null,null),e.style.cursor=`grabbing`;else if(r){let e=n();this.pan(e.x-r.x,e.y-r.y),this.zoomAt(r.spread/e.spread,e.x,e.y),r=e}this.keepInside(),this.wake()}},o=n=>{if(!t.delete(n.pointerId))return;e.style.cursor=``,r=null;let i=n.type===`pointerup`&&this.moved<5&&t.size===0&&n.button===0;if(t.size>0&&(this.moved=99),i&&this.direction===0){let{unit:e,part:t}=this.hit(n.clientX,n.clientY);this.progress===1?this.events.onPickPart(t):e&&this.events.onOpen(e)}this.wake()},s=()=>{this.pointerAt=null,this.setHover(null,null)},c=e=>{if(this.direction!==0||!e.ctrlKey&&t3(this.holder))return;e.preventDefault();let t=c4(e.deltaY*(e.deltaMode===1?18:1),-90,90);this.byHand=!0,this.zoomAt(Math.exp(t*(e.ctrlKey?.009:.0022)),e.clientX,e.clientY),this.wake()},l=e=>e.preventDefault();return e.addEventListener(`pointerdown`,i),e.addEventListener(`pointermove`,a),e.addEventListener(`pointerup`,o),e.addEventListener(`pointercancel`,o),e.addEventListener(`pointerleave`,s),e.addEventListener(`wheel`,c,{passive:!1}),e.addEventListener(`contextmenu`,l),()=>{e.removeEventListener(`pointerdown`,i),e.removeEventListener(`pointermove`,a),e.removeEventListener(`pointerup`,o),e.removeEventListener(`pointercancel`,o),e.removeEventListener(`pointerleave`,s),e.removeEventListener(`wheel`,c),e.removeEventListener(`contextmenu`,l)}}pan(e,t){let{camera:n,goal:r}=this,i=2*Math.tan(n.fov/2*C2)*r.distance/this.height,a=new H;r.target.addScaledVector(a.setFromMatrixColumn(n.matrixWorld,0),-e*i),r.target.addScaledVector(a.setFromMatrixColumn(n.matrixWorld,1),t*i)}zoomAt(e,t,n){let{goal:r}=this,i=r.distance;r.distance*=e,this.keepInside();let a=1-r.distance/i,{distance:o}=this.hit(t,n),s=this.caster.ray.at(o??this.current.distance,new H);r.target.lerp(s,a*(a>0?1:.4)),this.keepInside()}hit(e,t){let n=this.canvas.getBoundingClientRect();this.caster.setFromCamera(new z((e-n.left)/this.width*2-1,1-(t-n.top)/this.height*2),this.camera);let{ray:r}=this.caster;if(this.progress===1&&this.opened){let{unit:e,model:t}=this.opened,n=S2(t,new go(r.origin.clone().sub(e.root.position),r.direction),{on:this.bezels?[`bezel`]:[]});return{unit:e.data.id,part:n?.item.part.kind?n.item.part.id:null,distance:n?.distance??null}}let i=new H,a=null,o=null;for(let[e,{root:t,data:n}]of this.units){let{x:s,y:c,z:l}=t.position,u=new ga(new H(s-20,c-1,l-600),new H(s+n.spec.size[0]+20,c+n.spec.units*_y-1,l+20));if(!r.intersectBox(u,i))continue;let d=i.distanceTo(r.origin);(o===null||d<o)&&(o=d,a=e)}return{unit:a,part:null,distance:o}}setHover(e,t){e!==this.hoveredUnit&&this.progress===0&&(this.hoveredUnit=e,this.events.onHoverUnit(e)),t!==this.hoveredPart&&(this.hoveredPart=t,this.events.onHoverPart(t))}wake(){this.needed=!0,!this.frame&&!this.disposed&&this.visible&&!document.hidden&&(this.frame=requestAnimationFrame(this.tick))}tick=e=>{if(this.frame=0,this.disposed)return;let t=Math.min(.1,this.lastTick?(e-this.lastTick)/1e3:.016);this.lastTick=e;let n=this.moveBezels(t),r=this.moveCamera(t)||this.moveUnits(t)||n,i=this.spinUp(t);if(r||this.needed||i&&e-this.lastDrawn>=30){if(this.pointerAt&&this.pointers.size===0&&this.direction===0){let{unit:e,part:t}=this.hit(...this.pointerAt);this.setHover(this.progress===1?null:e,t),this.canvas.style.cursor=(this.progress===1?t:e)?`pointer`:``,r||(this.pointerAt=null)}let t=e-this.lastDrawn;this.draw(e),r&&t<400&&this.keepUp(t)}(r||this.needed||i)&&this.visible&&!document.hidden?this.frame=requestAnimationFrame(this.tick):this.lastTick=0};moveCamera(e){let{current:t,goal:n}=this;if(this.direction!==0){if(this.progress=c4(this.progress+this.direction*e*1e3/i4,0,1),this.progress===0||this.progress===1)this.finish(this.progress===1?this.wanted:null);else{let e=u4(this.progress);p4(t,this.rackPose,this.serverPose,e),t.distance*=1+.45*Math.sin(Math.PI*e),f4(n,t),this.arrange()}return this.offset(),!0}if(Math.abs(n.azimuth-t.azimuth)+Math.abs(n.elevation-t.elevation)+(Math.abs(n.distance-t.distance)+n.target.distanceTo(t.target))/t.distance*60<.01)return f4(t,n),!1;let r=this.calm.matches?1:1-Math.exp(-e*15);return t.target.lerp(n.target,r),t.azimuth=l4(t.azimuth,n.azimuth,r),t.elevation=l4(t.elevation,n.elevation,r),t.distance=l4(t.distance,n.distance,r),!0}moveUnits(e){if(this.progress===1)return!1;let t=!1;for(let[n,r]of this.units){let i=n===this.hoveredUnit&&this.direction===0?o4:0;Math.abs(i-r.nudge)<.1?r.nudge=i:(r.nudge=this.calm.matches?i:l4(r.nudge,i,1-Math.exp(-e*14)),t=!0)}return t&&this.arrange(),t}moveBezels(e){let t=+!this.bezels;if(this.unbezelled===t)return!1;let n=e*1e3/s4;return this.unbezelled=c4(this.unbezelled+(this.bezels?-n:n),0,1),this.arrange(),!0}spinUp(e){if(!this.opened||this.calm.matches)return!1;let t=!1;for(let{id:n,kind:r}of this.opened.model.spec.parts){if(r!==`fan`)continue;let i=this.speeds[n]??0,a=i>0?.5+Math.min(i,15e3)/6e3:0,o=l4(this.turning[n]??0,a,Math.min(1,e*1.6));this.turning[n]=a===0&&o<.01?0:o,this.angles[n]=((this.angles[n]??0)+o*e*Math.PI*2)%(Math.PI*2),t||=this.turning[n]>0}return t&&this.current.elevation<80}draw(e){this.opened?.drawing.spin(this.angles),this.place(this.current),this.renderer.render(this.scene,this.camera),this.layLabels(),this.needed=!1,this.lastDrawn=e}keepUp(e){this.slowFrames=e>30?this.slowFrames+1:Math.max(0,this.slowFrames-.5),this.slowFrames<=14||this.ratio<=.9||(this.ratio=Math.max(.85,this.ratio*.8),this.slowFrames=0,this.renderer.setPixelRatio(this.ratio),this.renderer.setSize(this.width,this.height,!1),this.needed=!0)}layLabels(){let e=new H,t=t=>t*this.height/(2*Math.tan(this.camera.fov/2*C2)*Math.max(1,e.distanceTo(this.camera.position))),n=c4(1-this.progress*8,0,1),r=c4((this.progress-.85)/.15,0,1)*c4((this.current.elevation-22)/14,0,1);for(let[i,a]of this.labels){let o=0,s=0;if(`unit`in a){let r=this.units.get(a.unit);if(r){o=n;let{units:s,size:c}=r.data.spec,l=s*_y;e.copy(r.root.position),e.add(new H(c[0]/2+(a.at===`side`?314:0),l/2,6));let u=t(l);i.dataset.lines=u>=n4?`2`:u>=r4?`1`:`0`}}else if(this.opened){let{model:t,unit:n}=this.opened;if(`part`in a){let n=t.items.find(e=>e.part.id===a.part)?.box;n&&(o=r,n.getCenter(e),e.y=n.max.y,s=n.max.x-n.min.x)}else{o=r;let[t,i,s]=n.data.spec.size;e.set(t/2,i,a.edge===`intake`?-40:s+16)}e.z=-e.z,e.add(n.root.position)}if(i.style.visibility=o>.02?`visible`:`hidden`,o<=.02)continue;s>0&&i.style.setProperty(`--part-width`,`${t(s).toFixed(1)}px`),e.project(this.camera);let c=(e.x+1)/2*this.width,l=(1-e.y)/2*this.height;i.style.opacity=String(o),i.style.transform=`translate(${c.toFixed(1)}px, ${l.toFixed(1)}px)`}}};function i3(e){let t=f(`(min-width: 1280px)`),n=f(`(min-width: 1024px)`);return e?.on?n:t}function a3({units:e,openId:t,onOpen:n,onPickPart:r,room:i}){let a=f(`(min-width: 640px)`),o=N.useRef(null),s=N.useRef(null),c=N.useRef(null),[l,u]=N.useState(null),[d,p]=N.useState(!1),[m,h]=N.useState(!1),[g,_]=N.useState(!1),[v,y]=N.useState(null),[b,x]=N.useState(null),[S,C]=N.useState(null),w=N.useRef({onOpen:n,onPickPart:r});w.current={onOpen:n,onPickPart:r},N.useEffect(()=>{let e;try{e=new r3(o.current,{onReady:()=>p(!0),onOpen:e=>w.current.onOpen(e),onHoverUnit:y,onHoverPart:x,onPickPart:e=>{C(e),w.current.onPickPart?.(e)}})}catch{h(!0);return}return u(e),()=>e.dispose()},[]);let T=JSON.stringify(e?.map(({spec:e,...t})=>[e.id,t]));N.useEffect(()=>{l&&e&&l.setUnits(e).catch(()=>h(!0))},[l,T]);let E=N.useRef(!0);N.useEffect(()=>{if(!l||!d)return;let e=setTimeout(()=>_(t!==null),150),n=()=>{clearTimeout(e),_(!1)},r=!0;return l.open(t,E.current&&t!==null).catch(()=>{}).then(()=>r&&n()),E.current=!1,()=>{r=!1,n()}},[l,d,t]);let D=e?.filter(({spec:e})=>e.parts.some(e=>e.id===`bezel`))??[],O=D.length>0,k=fe(e=>e.shown),A=N.useRef(!1);N.useEffect(()=>{l?.showBezels(k,!A.current),A.current=l!==null},[l,k]);let j=et(e?.map(({spec:e})=>e.units)??[]).racks>1,{names:ee,notes:M}=i;N.useEffect(()=>{let e=a?20:8,t=O||!a?68:20;l?.setPadding({top:a?e:56,bottom:a?e:t,left:e,right:a?j?60:ee:e},a?{top:e,bottom:e,left:M??176,right:M===void 0?60:32}:{top:64,bottom:t,left:e,right:e},{top:a&&M!==void 0?176:64,bottom:t,left:e,right:a?60:e})},[l,a,j,ee,M,O]);let te=b??S;N.useEffect(()=>l?.highlightPart(te),[l,te]);let P=N.useRef(t);return N.useEffect(()=>{let e=P.current;P.current=t,C(null),x(null),t!==e&&(t?(s.current?.focus({preventScroll:!0}),o.current?.scrollIntoView?.({block:`nearest`,behavior:`smooth`})):c.current?.querySelector(`[data-unit="${e}"]`)?.focus({preventScroll:!0}))},[t]),N.useEffect(()=>{if(!t)return;let e=e=>{let t=e.target;e.key===`Escape`&&!e.defaultPrevented&&!t.closest(`[role=dialog], input, select`)&&w.current.onOpen(null)};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[t]),{stage:l,ready:d,failed:m,opening:g,wide:a,several:j,hoveredUnit:v,pointUnit:e=>{y(e),l?.highlightUnit(e)},shownPart:te,holder:o,heading:s,rows:c,bezels:t?D.some(({id:e})=>e===t):O}}export{oy as A,Se as B,iy as C,ny as D,ay as E,dv as F,le as G,me as H,q as I,re as J,de as K,mv as L,Y as M,pv as N,cy as O,fv as P,J as R,X as S,ry as T,_e as U,pe as V,F as W,Ty as _,$ as a,Q as b,t2 as c,n2 as d,Ey as f,r2 as g,xy as h,s2 as i,bv as j,sy as k,Cy as l,Sy as m,a3 as n,by as o,i2 as p,ie as q,o2 as r,e2 as s,i3 as t,wy as u,dy as v,ty as w,Z as x,uy as y,et as z};