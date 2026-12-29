var e=e=>e instanceof Date?e.toISOString():e==null?``:String(e);function t(t,n){let r=t=>{let n=e(t);return typeof t!=`number`&&/^[=+\-@\t\r]/.test(n)&&(n=`'${n}`),/[",\n\r]/.test(n)?`"${n.replace(/"/g,`""`)}"`:n};return[n.map(e=>r(e.header)).join(`,`),...t.map(e=>n.map(t=>r(t.value(e))).join(`,`))].join(`\r
`)}function n(e,t){return JSON.stringify(e.map(e=>Object.fromEntries(t.map(t=>[t.header,t.value(e)]))),null,2)}function r(e,t,n){let r=new Blob([typeof t==`string`&&n.startsWith(`text/csv`)?`﻿`+t:t],{type:n}),i=URL.createObjectURL(r),a=Object.assign(document.createElement(`a`),{href:i,download:e});document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(i),1e3)}var i=e=>e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);function a(t,n,r){let a=`<!doctype html><html><head><meta charset="utf-8"><title>${i(t)}</title>
<style>
body{font:12px system-ui,sans-serif;color:#111;margin:24px}
h1{font-size:16px;margin:0 0 4px} p{color:#555;margin:0 0 12px}
table{border-collapse:collapse;width:100%} th,td{border:1px solid #ccc;padding:4px 6px;text-align:left;vertical-align:top}
th{background:#f2f2f2} tr:nth-child(even) td{background:#fafafa}
</style></head><body>
<h1>${i(t)}</h1><p>${n.length} rows · printed ${i(new Date().toLocaleString(`en-IN`))}</p>
<table><thead><tr>${r.map(e=>`<th>${i(e.header)}</th>`).join(``)}</tr></thead>
<tbody>${n.map(t=>`<tr>${r.map(n=>`<td>${i(e(n.value(t)))}</td>`).join(``)}</tr>`).join(``)}</tbody></table>
</body></html>`,o=document.createElement(`iframe`);o.setAttribute(`aria-hidden`,`true`),Object.assign(o.style,{position:`fixed`,width:`0`,height:`0`,border:`0`,right:`0`,bottom:`0`}),document.body.appendChild(o);let s=o.contentDocument;s.open(),s.write(a),s.close(),o.contentWindow.focus(),o.contentWindow.print(),setTimeout(()=>o.remove(),1e3)}export{n as i,a as n,t as r,r as t};