/* Web version only: offline support and "install" block at the top of the Guide tab */
(()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const PLAY=__PLAY__,fr=document.documentElement.lang=='fr',ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||navigator.maxTouchPoints>1&&/Mac/.test(ua),and=/Android/.test(ua);
/* back to the website: first tab at the bottom left; on the first-launch screen, which hides the tabs, a bar at the top */
const st=document.createElement('style');st.textContent='body>nav{grid-template-columns:repeat(5,1fr)}#site{display:none}body:has(#play.first:not([hidden])) #site{display:flex}#site{align-items:center;gap:9px;min-height:46px;padding:0 16px;background:#141416;color:#fff;border-bottom:1px solid #3c3c42;font-weight:600;font-size:15px;text-decoration:none}#site:hover{text-decoration:underline;text-underline-offset:4px}#site svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#play.first{top:46px}';
const home=document.createElement('a');home.id='site';home.href=fr?'../fr/':'../';home.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'+(fr?'Accueil du site':'Website home');
document.head.append(st);document.body.prepend(home);
const tab=document.createElement('a');tab.id='hometab';tab.href=home.href;tab.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-6h4v6"/></svg>'+(fr?'Accueil':'Home');document.querySelector('nav').prepend(tab);
const seul=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;if(seul())return;
const d=document.createElement('div');d.className='opt';let ev=null;
const show=()=>{const play=and&&PLAY;d.innerHTML=`<h2>${fr?'Installer l’appli':'Install the app'}</h2><p style="font-weight:400">${play?(fr?'L’appli est aussi sur le Play Store.':'The app is also on the Play Store.'):ios?(fr?'Dans Safari : Partager, puis « Sur l’écran d’accueil ». L’appli marche ensuite sans connexion.':'In Safari: Share, then “Add to Home Screen”. The app then works without a connection.'):(fr?'Ajoute-la à ton écran d’accueil : elle marche ensuite sans connexion.':'Add it to your home screen: it then works without a connection.')}${!play&&!ios&&!ev?(fr?' Dans Chrome ou Edge, ouvre le menu du navigateur, puis « Installer ».':' In Chrome or Edge, open the browser menu, then “Install”.'):''}</p>${play?`<a class="go" style="display:inline-grid;place-items:center;text-decoration:none" href="${PLAY}">Google Play</a>`:ev?`<button class="go" id="inst">${fr?'Installer':'Install'}</button>`:''}`};
document.querySelector('#v-guide h1').after(d);show();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;show()});
addEventListener('appinstalled',()=>d.remove());
d.addEventListener('click',e=>{if(e.target.id=='inst'&&ev){ev.prompt();ev=null;show()}});
})();
