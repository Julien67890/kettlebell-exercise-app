// Builds the static website (English at the root, French in /fr/) and the installable web app in /app/.
// Usage: node build.mjs [output folder]. Set SITE_URL to the public address (used for canonical links and the sitemap).
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import * as en from './content/content.en.mjs';import * as fr from './content/content.fr.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.resolve(process.argv[2]||path.join(here,'dist'));
const cfg=JSON.parse(fs.readFileSync(path.join(here,'config.json'))),BASE=(process.env.SITE_URL||cfg.siteUrl).replace(/\/?$/,'/');
const data=l=>JSON.parse(fs.readFileSync(path.join(here,`content/data.${l}.json`))),D={en:data('en'),fr:data('fr')},C={en,fr};
const REF={F:[[6,8,12],[8,12,16],[12,16,24]],H:[[8,12,16],[12,16,24],[16,24,32]]};
const ZONES=JSON.parse(fs.readFileSync(path.join(here,'content/zones.json')));const DET=Object.keys(en.ex);
// The app's "Popular" list, with the choice it makes when the visitor has a single kettlebell.
const POP=JSON.parse(/const POP=(\[[^\]]*\])/.exec(fs.readFileSync(path.join(here,'app-src/index.html'),'utf8'))[1].replaceAll("'",'"')).map(i=>i=='fermier'?'marche':i);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nb=(s,l)=>l=='fr'?s.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'):s;
const cap=s=>s[0].toUpperCase()+s.slice(1);
fs.rmSync(out,{recursive:true,force:true});fs.cpSync(path.join(here,'static'),out,{recursive:true});
const FONTS=fs.readFileSync(path.join(here,'content/fonts.css'),'utf8');
const css=FONTS.replaceAll('FONTS/','fonts/')+fs.readFileSync(path.join(here,'content/site.css'),'utf8');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,10);
fs.writeFileSync(path.join(out,'assets/site.css'),css);const V=hash(css);
const urls=[];
const P=(l,kind,slug='')=>{const s=C[l].T.slugs;return (l=='fr'?'fr/':'')+({home:'',ex:s.ex+'/',wo:s.wo+'/',guide:s.guide+'/',priv:s.priv+'/',exp:`${s.ex}/${slug}/`,wop:`${s.wo}/${slug}/`}[kind])};
const APP='app/';
function page(l,kind,key,o){
 const T=C[l].T,slug=k=>kind=='exp'?C[k].ex[key].slug:kind=='wop'?C[k].wo[key].slug:'',me=P(l,kind,slug(l)),alt={en:P('en',kind,slug('en')),fr:P('fr',kind,slug('fr'))};
 const up='../'.repeat(me.split('/').length-1)||'./',u=p=>up+p||'./',ol=T.otherCode;
 const body=o.body(u),ld=o.ld||[];if(o.crumbs)ld.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:o.crumbs.map(([n,p],i)=>({'@type':'ListItem',position:i+1,name:n,item:BASE+p}))});
 const og=BASE+(o.og||`assets/og-${l}.jpg`),nav=(k,p)=>`<a href="${u(p)}"${k==o.cur?' aria-current="page"':''}>${T.nav[k]}</a>`;
 const html=`<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.d)}">
<link rel="canonical" href="${BASE+me}"><link rel="alternate" hreflang="en" href="${BASE+alt.en}"><link rel="alternate" hreflang="fr" href="${BASE+alt.fr}"><link rel="alternate" hreflang="x-default" href="${BASE+alt.en}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${T.name}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.d)}"><meta property="og:url" content="${BASE+me}"><meta property="og:image" content="${og}"><meta property="og:locale" content="${l=='fr'?'fr_FR':'en_US'}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#141416"><link rel="icon" href="${u('assets/icon-192.png')}"><link rel="apple-touch-icon" href="${u('assets/icon-180.png')}">
<link rel="preload" href="${u('assets/fonts/barlow-condensed-700-latin.woff2')}" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${u('assets/site.css')}?v=${V}">
${ld.map(x=>`<script type="application/ld+json">${JSON.stringify(x).replace(/</g,'\\u003c')}</script>`).join('')}</head><body>
<a class="skip" href="#main">${T.skip}</a>
<header class="top"><div class="w"><a class="logo" href="${u(P(l,'home'))}"><img src="${u('assets/icon-192.png')}" width="36" height="36" alt="">${T.name}</a>
<nav aria-label="${l=='fr'?'Menu principal':'Main menu'}">${nav('ex',P(l,'ex'))}${nav('wo',P(l,'wo'))}${nav('guide',P(l,'guide'))}</nav>
<a class="lang" href="${u(alt[ol])}" hreflang="${ol}" lang="${ol}">${T.other}</a><a class="btn sm" href="${u(APP)}?lang=${l}">${T.nav.app}</a></div></header>
<main id="main">${o.crumbs?`<nav class="w crumbs" aria-label="${l=='fr'?'Fil d’Ariane':'Breadcrumb'}">${o.crumbs.slice(0,-1).map(([n,p])=>`<a href="${u(p)}">${n}</a>`).join(' <span aria-hidden="true">/</span> ')}</nav>`:''}
${body}</main>
<footer><div class="w"><p><b>${T.name}</b><br>${T.foot}</p><nav aria-label="${l=='fr'?'Pied de page':'Footer'}"><a href="${u(P(l,'ex'))}">${T.nav.ex}</a><a href="${u(P(l,'wo'))}">${T.nav.wo}</a><a href="${u(P(l,'guide'))}">${T.nav.guide}</a><a href="${u(P(l,'priv'))}">${T.priv.h1}</a><a href="${u(alt[ol])}" lang="${ol}" hreflang="${ol}">${T.other}</a></nav><p class="safe">${T.safe}</p></div></footer></body></html>`;
 const f=path.join(out,me,'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,nb(html,l));if(l=='en')urls.push(alt);
}
const faqLd=q=>({'@context':'https://schema.org','@type':'FAQPage',mainEntity:q.map(([a,b])=>({'@type':'Question',name:a,acceptedAnswer:{'@type':'Answer',text:b}}))});
const faq=(h,q)=>`<section><h2>${h}</h2><div class="faq">${q.map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></section>`;
const li=a=>a.map(x=>`<li>${x}</li>`).join('');
for(const l of ['en','fr']){
 const {T,ex,wo}=C[l],d=D[l],by=Object.fromEntries(d.EX.map(e=>[e.id,e])),mus=a=>a.map(m=>d.MUS[m]).join(', ');
 const appEx=(u,id)=>`${u(APP)}?lang=${l}#ex-${id}`,link=(u,id)=>ex[id]?u(P(l,'exp',ex[id].slug)):appEx(u,id);
 const img=(u,id,alt='')=>`<img src="${u(`assets/ex/${id}.webp`)}" width="360" height="360" loading="lazy" decoding="async" alt="${esc(alt)}">`;
 const anim=(u,id,alt,eager)=>`<picture><source media="(prefers-reduced-motion:reduce)" srcset="${u(`assets/anim/${id}-2.webp`)}"><img src="${u(`assets/anim/${id}.webp`)}" width="480" height="480" alt="${esc(alt)}"${eager?' fetchpriority="high"':' loading="lazy"'}></picture>`;
 const card=(u,id)=>{const e=by[id],T2=T.exl;return`<a class="card" href="${link(u,id)}">${img(u,id)}<b>${e.n}</b><span>${d.LV[e.lv]}${e.two?' · '+T2.two:''}${e.bn?' · '+T2.bench:''}</span><em>${ex[id]?T2.guide:T2.inapp}</em></a>`};
 const wcard=(u,k)=>{const w=wo[k],p=d.PR[w.i];return`<a class="wcard" href="${u(P(l,'wop',w.slug))}"><span class="mins">${p[2]}<small>${T.wop.min}</small></span><span><b>${w.h}</b>${[...new Set(p[4])].map(i=>by[i].n).join(', ')}</span></a>`};
 const kg=k=>T.kg(k),home=[T.crumb,P(l,'home')];
 page(l,'home',0,{title:T.home.title,d:T.home.d,ld:[{'@context':'https://schema.org','@type':'WebApplication',name:T.name,url:BASE+APP,applicationCategory:'HealthApplication',operatingSystem:'Any',inLanguage:['en','fr'],description:T.home.d,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'}}],body:u=>{const h=T.home;return`
<section class="hero"><div class="w"><div><h1>${h.h1}</h1><p class="lead">${h.p}</p><p class="acts"><a class="btn" href="${u(APP)}?lang=${l}">${h.cta}</a><a class="btn ghost" href="${u(P(l,'ex'))}">${h.cta2}</a></p><p class="free">${h.free}</p></div><div class="body"><div class="figs">${[['H','man'],['F','woman']].map(([k,f])=>`<svg viewBox="45 0 450 1180" aria-hidden="true"><image x="40" y="0" width="960" height="1180" preserveAspectRatio="none" href="${u(`assets/muscles-${f}.webp`)}"/>${Object.entries(ZONES[k]).map(([g,p])=>`<a href="${u(P(l,'ex'))}#${g}" tabindex="-1" data-z="${g}"><title>${d.GRP[g][0]}</title><path d="${p}"/></a>`).join('')}</svg>`).join('')}</div>
<div class="view"><p>${h.pick}</p><div role="group" aria-label="${h.side}"><button type="button" aria-pressed="true" data-v="45">${h.front}</button><button type="button" aria-pressed="false" data-v="${555}">${h.back}</button></div></div>
<nav class="chips" aria-label="${T.exl.jump}">${Object.entries(d.GRP).map(([g,[n]])=>`<a href="${u(P(l,'ex'))}#${g}" data-z="${g}">${n}</a>`).join('')}</nav></div></div></section>
<script>(()=>{const b=document.querySelector('.body'),z=g=>b.querySelectorAll('[data-z]').forEach(a=>a.classList.toggle('on',a.dataset.z==g));
b.querySelectorAll('button').forEach(t=>t.addEventListener('click',()=>{b.querySelectorAll('svg').forEach(s=>s.setAttribute('viewBox',t.dataset.v+' 0 450 1180'));b.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o==t))}));
for(const e of ['mouseover','focusin'])b.addEventListener(e,v=>z(v.target.closest('[data-z]')?.dataset.z));b.addEventListener('mouseleave',()=>z())})()</script>
<section class="w feats">${[1,2,3].map(i=>`<div class="feat"><div class="shot"><img src="${u(`assets/app-${l}-${i}.webp`)}" width="390" height="700" loading="lazy" alt=""></div><h2>${h['f'+i]}</h2><p>${h[`f${i}p`]}</p></div>`).join('')}</section>
<section class="w"><h2>${h.start}</h2><p>${h.startp}</p><div class="grid">${POP.map(i=>card(u,i)).join('')}</div><p><a class="more" href="${u(P(l,'ex'))}">${h.cta2}</a></p></section>
<section class="band"><div class="w"><h2>${h.wo}</h2><p>${h.wop}</p><div class="wos">${wo.map((_,k)=>wcard(u,k)).join('')}</div></div></section>
<section class="w"><h2>${h.inst}</h2><p>${h.instp}</p><dl class="inst">${h.instl.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
<div class="w txt">${faq(h.faqh,h.faq)}</div>`}});
 page(l,'ex',0,{cur:'ex',title:T.exl.title,d:T.exl.d,crumbs:[home,[T.nav.ex,P(l,'ex')]],body:u=>{const G=Object.entries(d.GRP).map(([k,[n,m]])=>[k,n,d.EX.filter(e=>m.includes(e.p[0]))]);return`
<div class="w"><h1>${T.exl.h1}</h1><p class="lead">${T.exl.p}</p><nav class="chips" aria-label="${T.exl.jump}">${G.map(([k,n,e])=>`<a href="#${k}">${n} <small>${e.length}</small></a>`).join('')}</nav>
${G.map(([k,n,e])=>`<section id="${k}"><h2>${n}</h2><div class="grid">${e.sort((a,b)=>!!ex[b.id]-!!ex[a.id]||a.lv-b.lv).map(x=>card(u,x.id)).join('')}</div></section>`).join('')}</div>`}});
 for(const id of DET){const x=ex[id],e=by[id],t=T.exp,used=wo.map((w,k)=>[w,k]).filter(([w])=>d.PR[w.i][4].includes(id));
 page(l,'exp',id,{cur:'ex',title:l=='fr'?`${x.h} : technique, erreurs et poids`:`${x.h}: form, mistakes and starting weight`,d:x.d,crumbs:[home,[T.nav.ex,P(l,'ex')],[x.h,P(l,'exp',x.slug)]],ld:[faqLd(x.faq)],body:u=>`
<article class="w"><div class="two"><div class="stage">${anim(u,id,t.anim+x.h,1)}</div><div><h1>${x.h}</h1><p class="lead">${x.intro}</p>
<dl class="facts"><div><dt>${t.main}</dt><dd class="m1">${mus(e.p)}</dd></div><div><dt>${t.sec}</dt><dd class="m2">${mus(e.s)}</dd></div><div><dt>${t.level}</dt><dd>${d.LV[e.lv]}</dd></div><div><dt>${t.reps}</dt><dd>${e.r}</dd></div></dl></div></div>
<h2>${t.how}</h2><p><b>${t.setup}.</b> ${e.set}</p>
<ol class="steps">${e.c.map((c,k)=>`<li><img src="${u(`assets/anim/${id}-${k+1}.webp`)}" width="480" height="480" loading="lazy" alt="${esc(x.h)}, ${t.step} ${k+1}"><p>${c}</p></li>`).join('')}</ol><p><b>${t.breath}.</b> ${e.br}</p>
<div class="cta"><div><b>${t.open}</b><span>${t.openp}</span></div><a class="btn" href="${appEx(u,id)}">${T.nav.app}</a></div>
<div class="txt"><h2>${t.mist}</h2><ul class="bad">${li(e.e)}</ul><h2>${t.learn}</h2><ol>${li(x.learn)}</ol>
<h2>${t.weight}</h2><div class="tb"><table><thead><tr><th></th>${d.LV.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${[['F',t.women],['H',t.men]].map(([s,n])=>`<tr><th scope="row">${n}</th>${[0,1,2].map(v=>`<td>${v<e.lv&&e.lv==2?'–':kg(REF[s][v][e.w])}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>${t.wnote} <a href="${u(P(l,'guide'))}">${T.guide.h1}</a></p>
<h2>${t.plan}</h2><div class="tb"><table><tbody>${x.plan.map((p,v)=>`<tr><th scope="row">${d.LV[v]}</th><td>${p}</td></tr>`).join('')}</tbody></table></div></div>
<h2>${t.alt}</h2><div class="alts">${x.alt.map(([i,s])=>`<a href="${link(u,i)}">${img(u,i)}<span><b>${by[i].n}</b>${s}</span></a>`).join('')}</div>
${used.length?`<h2>${t.used}</h2><div class="wos">${used.map(([,k])=>wcard(u,k)).join('')}</div>`:''}
<div class="txt">${faq(t.faq,x.faq)}</div></article>`})}
 page(l,'wo',0,{cur:'wo',title:T.wol.title,d:T.wol.d,crumbs:[home,[T.nav.wo,P(l,'wo')]],body:u=>`<div class="w"><h1>${T.wol.h1}</h1><p class="lead">${T.wol.p}</p><div class="wos">${wo.map((_,k)=>wcard(u,k)).join('')}</div><div class="cta"><div><b>${T.wol.also}</b><span>${T.wol.alsop}</span></div><a class="btn" href="${u(APP)}?lang=${l}#seances">${T.nav.app}</a></div></div>`});
 wo.forEach((w,k)=>{const p=d.PR[w.i],t=T.wop,n=p[4].length;page(l,'wop',k,{cur:'wo',title:l=='fr'?`${w.h} : ${p[2]} minutes`:`${w.h}: ${p[2]} minutes`,d:w.d,crumbs:[home,[T.nav.wo,P(l,'wo')],[w.h,P(l,'wop',w.slug)]],body:u=>`
<article class="w"><h1>${w.h}</h1><p class="lead">${w.intro}</p><div class="cta"><div><b>${t.open}</b><span>${t.openp} ${l=="fr"?`« ${p[0]} »`:`“${p[0]}”`}</span></div><a class="btn" href="${u(APP)}?lang=${l}#seances">${T.nav.app}</a></div>
<h2>${t.circuit}</h2><ol class="circ">${p[4].map(i=>`<li><a href="${link(u,i)}">${img(u,i)}<span><b>${by[i].n}</b>${by[i].c.at(-1)}</span></a></li>`).join('')}</ol>
<div class="txt"><h2>${t.how}</h2><p>${t.howp(n,t.rnd(p[2]/n))}</p><div class="tb"><table><thead><tr>${t.tbl.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[[30,30],[40,20],[45,15]].map(([a,b],v)=>`<tr><th scope="row">${d.LV[v]}</th><td>${a} s</td><td>${b} s</td></tr>`).join('')}</tbody></table></div>
<h2>${t.warm}</h2>${d.guide.match(/<ol>.*?<\/ol>/s)[0]}<h2>${t.who}</h2><p>${w.who}</p><h2>${t.prog}</h2><ol>${li(w.prog)}</ol><h2>${t.tip}</h2><p>${w.tip}</p></div>
<h2>${T.nav.wo}</h2><div class="wos">${wo.map((_,j)=>j==k?'':wcard(u,j)).join('')}</div></article>`})});
 const g=T.guide;page(l,'guide',0,{cur:'guide',title:g.title,d:g.d,crumbs:[home,[T.nav.guide,P(l,'guide')]],ld:[faqLd(g.faq)],body:u=>`<article class="w txt"><h1>${g.h1}</h1><p class="lead">${g.p}</p>
${[['F',T.exp.women],['H',T.exp.men]].map(([s,n])=>`<h2>${n}</h2><div class="tb"><table><thead><tr><th></th>${d.LV.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${g.types.map((y,i)=>`<tr><th scope="row">${y}<small>${g.typex[i]}</small></th>${[0,1,2].map(v=>`<td>${kg(REF[s][v][i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')}<p>${T.exp.wnote}</p>
<h2>${g.one}</h2>${g.onep.map(x=>`<p>${x}</p>`).join('')}<h2>${g.two}</h2><p>${g.twop[0]}</p><h2>${g.test}</h2><ol>${li(g.testl)}</ol><h2>${g.up}</h2>${g.upp.map(x=>`<p>${x}</p>`).join('')}<h2>${g.adj}</h2><p>${g.adjp[0]}</p><h2>${g.shape}</h2><ul>${li(g.shapel)}</ul>${faq(T.exp.faq,g.faq)}
<div class="cta"><div><b>${T.home.f2}</b><span>${T.home.f2p}</span></div><a class="btn" href="${u(APP)}?lang=${l}">${T.nav.app}</a></div></article>`});
 page(l,'priv',0,{title:T.priv.title,d:T.priv.d,body:()=>`<article class="w txt"><h1>${T.priv.h1}</h1><p>${T.priv.date}</p>${T.priv.s.map(([a,b])=>`<h2>${a}</h2><p>${b}</p>`).join('')}</article>`});
}
/* ---------- App (PWA) ---------- */
const A=path.join(out,'app');fs.mkdirSync(A,{recursive:true});
let h=fs.readFileSync(path.join(here,'app-src/index.html'),'utf8');const rep=(a,b)=>{if(h.split(a).length!=2)throw Error('app patch: '+String(a).slice(0,60));h=h.replace(a,()=>b)};
rep(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/.exec(h)[0],`<style>${FONTS.replaceAll('FONTS/','../assets/fonts/')}</style>`);
rep(/<meta name="claude:search"[^>]*>\n?/.exec(h)[0],'');
rep('<title>Kettlebell Coach</title>',`<title>Kettlebell Exercise: the free app</title><meta name="description" content="Free kettlebell app: 50 animated exercises, timed workouts, progress calendar. No account, no ads, works offline."><link rel="canonical" href="${BASE+APP}"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="../assets/icon-192.png"><link rel="apple-touch-icon" href="../assets/icon-180.png"><meta name="apple-mobile-web-app-title" content="Kettlebell">`);
rep("if(s&&s.lang)return s.lang}catch{}","if(s&&s.lang)return s.lang}catch{}const u=new URLSearchParams(location.search).get('lang');if(u=='fr'||u=='en')return u;");
rep("SEX=S.sex||'H';charger();\n","SEX=S.sex||'H';charger();if(!S.lang&&/[?&]lang=(fr|en)\\b/.test(location.search))S.lang=LANG;\n");
rep('</body></html>',`<script>${fs.readFileSync(path.join(here,'content/pwa.js'),'utf8').replace('__PLAY__',JSON.stringify(cfg.playUrl||''))}</script></body></html>`);
fs.writeFileSync(path.join(A,'index.html'),h);
const man={id:'./',name:'Kettlebell Exercise',short_name:'Kettlebell',description:'50 animated kettlebell exercises, timed workouts and progress tracking.',start_url:'./',scope:'./',display:'standalone',background_color:'#141416',theme_color:'#141416',categories:['fitness','health'],icons:[192,512].map(s=>({src:`../assets/icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png',purpose:'any'})).concat({src:'../assets/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'})};
fs.writeFileSync(path.join(A,'manifest.webmanifest'),JSON.stringify(man,null,1));
const pre=['./','manifest.webmanifest','../assets/icon-192.png','../assets/icon-512.png',...[...FONTS.matchAll(/FONTS\/([\w-]+-latin\.woff2)/g)].map(m=>'../assets/fonts/'+m[1])];
fs.writeFileSync(path.join(A,'sw.js'),fs.readFileSync(path.join(here,'content/sw.js'),'utf8').replace('__VER__',hash(h+JSON.stringify(man)+JSON.stringify(pre))).replace('__PRE__',JSON.stringify(pre)));
/* ---------- Sitemap, 404 ---------- */
const all=[...urls.flatMap(a=>['en','fr'].map(l=>[a[l],a])),[APP]];
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${all.map(([p,a])=>`<url><loc>${BASE+p}</loc>${a?['en','fr'].map(l=>`<xhtml:link rel="alternate" hreflang="${l}" href="${BASE+a[l]}"/>`).join(''):''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);fs.writeFileSync(path.join(out,'.nojekyll'),'');
if(cfg.domain)fs.writeFileSync(path.join(out,'CNAME'),cfg.domain+'\n');
fs.writeFileSync(path.join(out,'404.html'),`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${en.T.nf[0]}</title><link rel="stylesheet" href="${BASE}assets/site.css"></head><body><main class="w txt nf"><h1>${en.T.nf[0]}</h1><p>${en.T.nf[1]}</p><p><a class="btn" href="${BASE}">${en.T.name}</a></p><div lang="fr"><h2>${fr.T.nf[0]}</h2><p>${fr.T.nf[1]}</p><p><a class="btn" href="${BASE}fr/">${fr.T.name}</a></p></div></main></body></html>`);
console.log(all.length+' URLs, '+BASE);
