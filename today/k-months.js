/* DELO k-months.js — 2027 month scores (numbers only), same rules as the paid Year Ahead report. Built 2026-12-23 by nb08-pipeline tools/kmonths/build_k_months.js; do not edit by hand.
 Load /today/t-engine.js first. K_MONTHS({y,m,d,h,mi,tz,lon,gender:'F'|'M',hourUnknown}) -> {months:[{m,sc,L,W,C}],best:[m1,m2],care:[m...]}
 best = the report's two brightest months (highest sc, ties -> earlier month). hourUnknown: hour pillar left out (three pillars), as in the report. */
(function(){'use strict';var G=typeof window!=='undefined'?window:globalThis;
var S='甲乙丙丁戊己庚辛壬癸',B='子丑寅卯辰巳午未申酉戌亥',MP=[[7,1],[8,2],[9,3],[0,4],[1,5],[2,6],[3,7],[4,8],[5,9],[6,10],[7,11],[8,0]];
var bMain=[9,5,0,1,4,2,3,5,6,7,4,8],rel=function(dm,s){return (Math.floor(s/2)-Math.floor(dm/2)+5)%5};
var PEACH={0:9,4:9,8:9,2:3,6:3,10:3,5:6,9:6,1:6,11:0,3:0,7:0},TRIO=[[8,0,4],[2,6,10],[5,9,1],[11,3,7]],HARM={0:1,1:0,2:11,11:2,3:10,10:3,4:9,9:4,5:8,8:5,6:7,7:6};
const LD_HID=[[9,8],[5,9,7],[0,2,4],[1,0],[4,1,9],[2,4,6],[3,5,2],[5,3,1],[6,8,4],[7,6],[4,7,3],[8,0,4]];
function ldYong(P){const dm=P[2].s,dE=Math.floor(dm/2),W=[[8,8],[12,30],[0,16],[12,14]],g=[0,0,0,0,0],q=[0,0,0,0,0],ok=r=>r===0||r===4;let sup=0,tot=0;P.forEach((p,i)=>{if(!p)return;if(i!==2){const w=W[i][0],r=rel(dm,p.s);tot+=w;g[r]+=w;if(ok(r))sup+=w;q[Math.floor(p.s/2)]+=w}const w=W[i][1],h=LD_HID[p.b],r=rel(dm,h[0]);tot+=w;g[r]+=w;if(ok(r))sup+=w;else if(h.slice(1).some(s=>ok(rel(dm,s))))sup+=w*.3;const m=Math.floor(h[0]/2);q[m]+=w;[...new Set(h.slice(1).map(s=>Math.floor(s/2)))].forEach(e=>{if(e!==m)q[e]+=w*.3})});const score=Math.round(sup/tot*100),strong=score>=50;let use;if(strong)use=g[4]>g[0]?2:g[3]>0?3:1;else{const top=[3,1,2].sort((a,b)=>g[b]-g[a])[0];use=top===2?0:4}const eb=(dE+use)%5;let el=eb,hee=(dE+[4,2,1,2,0][use])%5,tg=-1;for(let a=0;a<5;a++){const b=(a+2)%5;if(g[a]>=35&&g[b]>=35&&Math.min(g[a],g[b])/Math.max(g[a],g[b])>=.75){tg=(a+1)%5;break}}if(tg>=0&&tg!==use){el=(dE+tg)%5;hee=eb}const mb=P[1].b,cold=[11,0,1].includes(mb),hot=[5,6,7].includes(mb);if(cold||hot){const need=cold?1:4,qi=Math.round(q[need]*10)/10;if(score>=45&&score<=55&&qi>0&&qi<=20&&el!==need)return{score,strong,use:[need,eb],johu:true}}return{score,strong,use:[el,hee],johu:false,tonggwan:el!==eb}}
function ldSupport(P){const sc=ldYong(P).score;return sc>55?'strong':sc>=45?'balanced':'light'}
function toP(q){return ['year','month','day','hour'].map(function(k){var v=q[k];return v?{s:S.indexOf(v[0]),b:B.indexOf(v[1])}:null})}
function K(inp){var T=G.TIMING;if(!T||!T.pillars)throw new Error('load /today/t-engine.js first');
 var P=toP(T.pillars(inp)),male=String(inp.gender||'').toUpperCase()==='M',dm=P[2].s,db=P[2].b,pol=dm%2,pr=male?2:3,peach=new Set([PEACH[db],PEACH[P[0].b]]);
 var offN=0;P.forEach(function(p,i){if(!p)return;if(i!==2&&rel(dm,p.s)===3)offN++;if(rel(dm,bMain[p.b])===3)offN++});
 var sup=ldSupport(P),use=ldYong(P).use,own=Math.floor(dm/2),rv=sup==='light'&&use[0]===own,st=sup==='strong'&&use[0]===(own+1)%5,out=[];
 for(var m=1;m<=12;m++){var q={s:MP[m-1][0],b:MP[m-1][1]},rs=rel(dm,q.s),rb=rel(dm,bMain[q.b]),L=0,W=0,C=0;
  if(peach.has(q.b))L+=2;if(rs===pr||rb===pr)L+=1.5;if(HARM[db]===q.b)L+=1.5;else if(TRIO.some(function(t){return t.indexOf(db)>=0&&t.indexOf(q.b)>=0&&db!==q.b&&(t[1]===db||t[1]===q.b)}))L+=1;if((db+6)%12===q.b)L-=2;
  if(rs===2)W+=2;else if(rb===2)W+=1.5;if(rs===1||rb===1)W+=1;if(rs===0&&q.s%2!==pol)W-=1.5;if((db+6)%12===q.b)W-=1;else if(HARM[db]===q.b)W+=1;
  if(rv&&Math.floor(q.s/2)===own&&q.s%2!==pol)W+=1.5;
  if(rs===3)C+=2;else if(rb===3)C+=1.5;if(rs===4||rb===4)C+=1;if(rs===1&&q.s%2!==pol&&offN)C-=1;if((db+6)%12===q.b)C-=1;else if(HARM[db]===q.b)C+=1;
  if(st&&(rs===1||rb===1))C+=1;
  out.push({m:m,sc:(L+W+C)/2,L:L,W:W,C:C})}
 var best=out.slice().sort(function(a,b){return b.sc-a.sc||a.m-b.m}).slice(0,2).map(function(o){return o.m});
 return {months:out,best:best,care:out.filter(function(o){return o.sc<0}).map(function(o){return o.m})}}
G.K_MONTHS=K;})();
