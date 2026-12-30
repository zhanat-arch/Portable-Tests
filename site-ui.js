const PT_LIVE_ROOT = 'https://zhanat-arch.github.io/Portable-Tests/';
const PT_ROOT = (() => {
  if (location.protocol === 'file:') return PT_LIVE_ROOT;
  const scriptUrl = document.currentScript?.src;
  if (scriptUrl) return new URL('./', scriptUrl).href;
  const projectPath = '/Portable-Tests/';
  return new URL(location.pathname.includes(projectPath) ? projectPath : '/', location.origin).href;
})();
const PT_ONLINE_ROOT = location.protocol === 'file:' ? PT_LIVE_ROOT : PT_ROOT;
const PT_HOME = PT_ONLINE_ROOT;
globalThis.PT_CONFIG = Object.freeze({
  liveRoot: PT_LIVE_ROOT,
  appRoot: PT_ROOT,
  onlineRoot: PT_ONLINE_ROOT,
  url(path = '') { return new URL(path, PT_ROOT).href; },
  onlineUrl(path = '') { return new URL(path, PT_ONLINE_ROOT).href; }
});
const PT_VERSION = '1.17.33';
const PT_ANALYTICS_ONLY = document.currentScript?.hasAttribute('data-pt-analytics-only');
const PT_GA_ID = 'G-37RB6NC78X';
const PT_SUPPORT = { boosty:'https://boosty.to/zhanat-arch', kofi:'https://ko-fi.com/zhanat_arch' };
const PT_LANGS = ['ru','kk','en','fr'];
try{
  const requestedLanguage=(new URLSearchParams(location.search).get('lang')||'').slice(0,2).toLowerCase();
  if(PT_LANGS.includes(requestedLanguage)){
    localStorage.setItem('pt.lang',requestedLanguage);
    document.documentElement.lang=requestedLanguage;
  }
}catch{}
let ptInstallPrompt = null;
let ptReloading = false;
let ptReloadOnUpdate = false;
const PT_COPY = {
  ru:{title:'Portable Tests остаётся бесплатным',text:'Установите всё приложение, поделитесь им или поддержите разработчика. Личный результат и ответы не передаются.',install:'Установить приложение',installed:'Приложение уже установлено',update:'Проверить обновление',updating:'Устанавливаем новую версию…',current:'У вас уже свежая версия',boosty:'Поддержать проект',kofi:'Угостить кофе',share:'Поделиться приложением',privacy:'Устанавливается главный каталог Portable Tests. При отправке откроется обычная ссылка — без вашего результата.',theme:'Оформление',normal:'Обычная тема',readable:'Читаемая тема',ambassador:'Ищем эксперта по Сюцай и астрологии для сотрудничества.',copied:'Ссылка на приложение скопирована',installTitle:'Как установить Portable Tests',iosSteps:'Откройте страницу в Safari, нажмите «Поделиться» внизу экрана и выберите «На экран Домой».',browserSteps:'Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран».',close:'Понятно'},
  kk:{title:'Portable Tests тегін болып қалады',text:'Толық қолданбаны орнатыңыз, бөлісіңіз немесе әзірлеушіні қолдаңыз. Жеке нәтиже мен жауаптар берілмейді.',install:'Қолданбаны орнату',installed:'Қолданба орнатылған',update:'Жаңартуды тексеру',updating:'Жаңа нұсқа орнатылуда…',current:'Сізде соңғы нұсқа орнатылған',boosty:'Жобаны қолдау',kofi:'Кофеге қолдау',share:'Қолданбамен бөлісу',privacy:'Portable Tests басты каталогы орнатылады. Нәтижеңізсіз қарапайым сілтеме жіберіледі.',theme:'Көрініс',normal:'Қалыпты тақырып',readable:'Оқуға ыңғайлы',ambassador:'Сюцай және астрология маманын ынтымақтастыққа шақырамыз.',copied:'Қолданба сілтемесі көшірілді',installTitle:'Portable Tests орнату жолы',iosSteps:'Бетті Safari-де ашыңыз, төмендегі «Бөлісу» батырмасын басып, «Басты экранға» таңдаңыз.',browserSteps:'Браузер мәзірін ашып, «Қолданбаны орнату» немесе «Басты экранға қосу» таңдаңыз.',close:'Түсінікті'},
  en:{title:'Portable Tests stays free',text:'Install the full app, share it, or support the developer. Your personal result and answers are not included.',install:'Install the app',installed:'App is already installed',update:'Check for updates',updating:'Installing the new version…',current:'You already have the latest version',boosty:'Support the project',kofi:'Buy a coffee',share:'Share the app',privacy:'This installs the main Portable Tests catalog. Sharing uses the regular link without your result.',theme:'Appearance',normal:'Standard theme',readable:'Readable theme',ambassador:'We are looking for a Syutsai and astrology expert to collaborate with.',copied:'App link copied',installTitle:'How to install Portable Tests',iosSteps:'Open this page in Safari, tap Share at the bottom, then choose “Add to Home Screen”.',browserSteps:'Open the browser menu and choose “Install app” or “Add to Home screen”.',close:'Got it'},
  fr:{title:'Portable Tests reste gratuit',text:'Installez l’application complète, partagez-la ou soutenez le développeur. Votre résultat et vos réponses ne sont pas transmis.',install:'Installer l’application',installed:'Application déjà installée',update:'Vérifier les mises à jour',updating:'Installation de la nouvelle version…',current:'Vous avez déjà la dernière version',boosty:'Soutenir le projet',kofi:'Offrir un café',share:'Partager l’application',privacy:'Le catalogue principal Portable Tests sera installé. Le partage utilise le lien normal, sans votre résultat.',theme:'Affichage',normal:'Thème standard',readable:'Thème lisible',ambassador:'Nous cherchons une personne experte en Syutsai et en astrologie pour collaborer.',copied:'Lien de l’application copié',installTitle:'Installer Portable Tests',iosSteps:'Ouvrez cette page dans Safari, touchez Partager en bas, puis « Sur l’écran d’accueil ».',browserSteps:'Ouvrez le menu du navigateur et choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».',close:'Compris'}
};
const PT_METRICS_COPY={
  ru:'Анонимная статистика помогает улучшать приложение. Имена, даты, ответы, тексты снов и результаты не отправляются.',
  kk:'Анонимді статистика қолданбаны жақсартуға көмектеседі. Есімдер, күндер, жауаптар, түс мәтіндері және нәтижелер жіберілмейді.',
  en:'Anonymous usage statistics help improve the app. Names, dates, answers, dream text and results are never sent.',
  fr:'Des statistiques anonymes nous aident à améliorer l’application. Noms, dates, réponses, rêves et résultats ne sont jamais envoyés.'
};
const PT_LEGAL_COPY={ru:'Конфиденциальность и условия',kk:'Құпиялылық және шарттар',en:'Privacy and terms',fr:'Confidentialité et conditions'};
const PT_BRAND_TAGLINE={ru:'Твой порт в мир развлечений',kk:'Ойын-сауық әлеміне апарар портыңыз',en:'Your port to entertainment',fr:'Votre porte vers le divertissement'};
const PT_SUPPORT_COPY={
  ru:{title:'🤖 ИИ съел токены — PortHub просит добавки',text:'Новые тесты, игры и исправления требуют времени, кофе и платных сервисов. Если PortHub вас развлёк, поддержите проект через Boosty или Ko-fi — любая сумма приблизит следующее обновление. Не готовы донатить? Просто поделитесь приложением: это тоже большая помощь. Возможно, PortHub зайдёт вашему другу, и кофе разработчику прилетит уже от него 🙂',boosty:'Поддержать через Boosty',kofi:'Поддержать через Ko-fi'},
  kk:{title:'🤖 ЖИ токендерді жеп қойды — PortHub-қа қосымша қуат керек',text:'Жаңа тесттер, ойындар мен түзетулерге уақыт, кофе және ақылы сервистер қажет. PortHub ұнаса, жобаны Boosty немесе Ko-fi арқылы қолдаңыз — кез келген сома келесі жаңартуды жақындатады. Донат жасауға дайын емессіз бе? Қолданбамен бөлісудің өзі үлкен көмек.',boosty:'Boosty арқылы қолдау',kofi:'Ko-fi арқылы қолдау'},
  en:{title:'🤖 AI ate the tokens — PortHub needs a refill',text:'New tests, games and fixes take time, coffee and paid tools. If PortHub entertained you, support the project through Boosty or Ko-fi — any amount helps the next update arrive sooner. Not ready to donate? Sharing the app helps too. A friend may love PortHub and buy the developer that coffee 🙂',boosty:'Support via Boosty',kofi:'Support via Ko-fi'},
  fr:{title:'🤖 L’IA a mangé les jetons — PortHub en redemande',text:'Les nouveaux tests, jeux et correctifs demandent du temps, du café et des services payants. Si PortHub vous a diverti, soutenez le projet via Boosty ou Ko-fi : chaque don rapproche la prochaine mise à jour. Pas prêt à donner ? Partager l’application nous aide aussi.',boosty:'Soutenir via Boosty',kofi:'Soutenir via Ko-fi'}
};
function ptCopy(){return Object.fromEntries(Object.entries(PT_COPY[ptLanguage()]).map(([key,value])=>[key,typeof value==='string'?value.replaceAll('Portable Tests','PortHub'):value]))}

function ptSafeValue(value){return String(value||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,48)}
function ptModuleId(){
  const path=location.pathname.replace(/\/+$/,'').split('/').filter(Boolean);
  const test=ptSafeValue(new URLSearchParams(location.search).get('test'));
  if(test)return `quick_${test}`;
  const rootIndex=path.indexOf('Portable-Tests');
  const parts=path.slice(rootIndex>=0?rootIndex+1:0).filter(part=>!part.endsWith('.html'));
  if(PT_LANGS.includes(parts[0]))parts.shift();
  return ptSafeValue(parts.join('_'))||'home';
}
function ptSafePage(){
  const test=ptSafeValue(new URLSearchParams(location.search).get('test'));
  return `${location.origin}${location.pathname}${test?`?test=${test}`:''}`;
}
function ptTrack(eventName,parameters={}){
  if(typeof window.gtag!=='function')return;
  if(new URLSearchParams(location.hash.slice(1)).has('gift'))return;
  const safe={module_id:ptModuleId(),language:ptAnalyticsLanguage(),page_location:ptSafePage()};
  for(const [key,value] of Object.entries(parameters))safe[key]=typeof value==='number'?value:ptSafeValue(value);
  window.gtag('event',eventName,safe);
}
function ptAnalyticsLanguage(){return PT_ANALYTICS_ONLY ? window.WG?.current() || ptLanguage() : ptLanguage()}
function ptAnalytics(){
  if(new URLSearchParams(location.hash.slice(1)).has('gift')){window['ga-disable-'+PT_GA_ID]=true;return;}
  window.addEventListener('hashchange',()=>{if(new URLSearchParams(location.hash.slice(1)).has('gift'))window['ga-disable-'+PT_GA_ID]=true;});
  if(location.protocol!=='https:'||document.querySelector(`script[data-pt-ga="${PT_GA_ID}"]`))return;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag('js',new Date());
  window.gtag('config',PT_GA_ID,{send_page_view:false,anonymize_ip:true,allow_google_signals:false,page_location:ptSafePage()});
  const script=document.createElement('script');script.async=true;script.dataset.ptGa=PT_GA_ID;script.src=`https://www.googletagmanager.com/gtag/js?id=${PT_GA_ID}`;document.head.appendChild(script);
  window.gtag('event','page_view',{page_title:document.title,page_location:ptSafePage(),page_path:location.pathname,module_id:ptModuleId(),language:ptAnalyticsLanguage()});
  document.addEventListener('click',event=>{
    const target=event.target.closest('button,a,[data-object],[data-pin]');if(!target)return;
    let name='',extra={};
    if(target.matches('.ph-arcade-share'))name='game_share';
    else if(PT_ANALYTICS_ONLY&&target.matches('[data-i18n="common.shareScore"]'))name='game_score_share';
    else if(PT_ANALYTICS_ONLY&&target.matches('[data-i18n="common.start"],[data-i18n="common.playAgain"]'))name='game_start';
    else if(target.matches('[data-pt-install]'))name='app_install_click';
    else if(target.matches('[data-pt-share]'))name='app_share';
    else if(target.matches('[data-pt-update]'))name='app_update_check';
    else if(target.matches('[data-pin]')){name='module_pin';extra.item_id=target.dataset.pin}
    else if(target.matches('.open-card,.retake-card')){name='module_open';extra.item_id=target.closest('[data-id]')?.dataset.id}
    else if(target.matches('#start'))name='test_start';
    else if(target.matches('#share,#shareResult'))name='result_share';
    else if(target.matches('#again'))name='test_restart';
    else if(target.matches('#interpret'))name='dream_interpret';
    else if(target.matches('[data-object]'))name='dream_symbol_select';
    else if(target.matches('#throw'))name='dice_throw';
    else if(target.matches('#calculate'))name='calculation_start';
    if(name)ptTrack(name,extra);
  },{capture:true});
  document.addEventListener('change',event=>{if(event.target.matches('[data-played]'))ptTrack('game_known_toggle',{item_id:event.target.dataset.played})});
  const seenResults=new WeakSet(),markResults=()=>document.querySelectorAll('.result-card,.result-page,.result-hero,.meme-result,.gamer-result,.result-head,#result:not([hidden])').forEach(node=>{if(seenResults.has(node))return;seenResults.add(node);ptTrack('result_view',{shared:location.hash.startsWith('#r=')?'yes':'no'})});
  markResults();new MutationObserver(markResults).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  window.ptAnalytics={track:ptTrack,moduleId:ptModuleId};
}

function ptEnsureSeo(){
  const url=ptSafePage(),image=`${PT_HOME}og-cover.webp`,description=document.querySelector('meta[name="description"]')?.content||'PortHub — тесты, игры и личные разборы без регистрации, прямо на вашем устройстве.';
  const ensure=(selector,tag,attributes)=>{let node=document.head.querySelector(selector);if(!node){node=document.createElement(tag);for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);document.head.appendChild(node)}return node};
  ensure('link[rel="canonical"]','link',{rel:'canonical',href:url}).href=url;
  const metas=[['meta[property="og:type"]',{property:'og:type',content:'website'}],['meta[property="og:url"]',{property:'og:url',content:url}],['meta[property="og:title"]',{property:'og:title',content:document.title}],['meta[property="og:description"]',{property:'og:description',content:description}],['meta[property="og:image"]',{property:'og:image',content:image}],['meta[name="twitter:card"]',{name:'twitter:card',content:'summary_large_image'}]];
  metas.forEach(([selector,attributes])=>{const node=ensure(selector,'meta',attributes);node.content=attributes.content});
  if(!document.querySelector('script[data-pt-schema]')){const schema=document.createElement('script');schema.type='application/ld+json';schema.dataset.ptSchema='';schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'WebApplication',name:document.title,url,description,applicationCategory:'LifestyleApplication',operatingSystem:'Any',isAccessibleForFree:true,inLanguage:ptLanguage(),offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}});document.head.appendChild(schema)}
}

function ptLanguage(){
  const rootPath=new URL(PT_ROOT).pathname,relative=location.pathname.startsWith(rootPath)?location.pathname.slice(rootPath.length):'';
  const pathLanguage=relative.split('/').filter(Boolean)[0]?.slice(0,2).toLowerCase();
  if(PT_LANGS.includes(pathLanguage))return pathLanguage;
  try{const saved=(localStorage.getItem('pt.lang')||'').slice(0,2).toLowerCase();if(PT_LANGS.includes(saved))return saved}catch{}
  const html=(document.documentElement.lang||'').slice(0,2).toLowerCase();
  if(PT_LANGS.includes(html)&&html!=='ru')return html;
  const browser=(navigator.language||'').slice(0,2).toLowerCase();
  if(PT_LANGS.includes(browser))return browser;
  return 'ru';
}

function ptTheme(){
  try{return localStorage.getItem('pt.theme')==='readable'?'readable':'normal'}catch{return 'normal'}
}

function ptApplyTheme(theme){
  const value=theme==='readable'?'readable':'normal';
  document.documentElement.dataset.ptTheme=value;
  try{localStorage.setItem('pt.theme',value)}catch{}
  document.querySelectorAll('[data-pt-theme-choice]').forEach(button=>{
    const active=button.dataset.ptThemeChoice===value;
    button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',String(active));
  });
}

function ptApplyBranding(){
  const lang=ptLanguage(),tagline=PT_BRAND_TAGLINE[lang];
  document.querySelectorAll('header.top,header.topbar').forEach(header=>{
    header.classList.add('pt-site-header');
    const brand=header.querySelector('a.brand');
    if(!brand)return;
    brand.href=PT_CONFIG.url(`${lang}/`);
    brand.setAttribute('aria-label',`PortHub — ${tagline}`);
    if(brand.dataset.ptBrandLang===lang)return;
    brand.dataset.ptBrandLang=lang;
    brand.innerHTML=`<span class="brand-wordmark"><span class="brand-port">Port</span><span class="brand-hub">Hub</span></span><span class="brand-tagline">${tagline}</span>`;
  });
}

function ptLocalizeLinks(root=document){
  const lang=ptLanguage(),rootUrl=new URL(PT_ROOT),rootPath=rootUrl.pathname;
  root.querySelectorAll?.('a[href]').forEach(link=>{
    const raw=link.getAttribute('href');
    if(!raw||raw.startsWith('#')||link.hasAttribute('download')||link.hasAttribute('data-pt-keep-path')||/^(?:mailto:|tel:|javascript:)/i.test(raw))return;
    let url;try{url=new URL(raw,document.baseURI)}catch{return}
    if(url.origin!==rootUrl.origin||!url.pathname.startsWith(rootPath))return;
    const relative=url.pathname.slice(rootPath.length).replace(/^\/+/,''),first=relative.split('/')[0];
    if(PT_LANGS.includes(first))return;
    const leaf=relative.split('/').pop()||'',extension=/\.([a-z0-9]+)$/i.exec(leaf)?.[1]?.toLowerCase();
    if(extension&&extension!=='html')return;
    url.pathname=`${rootPath}${lang}/${relative}`.replace(/\/{2,}/g,'/');
    link.href=url.href;
  });
}

function ptInstallStyles(){
  if(document.getElementById('pt-global-ui-styles'))return;
  const style=document.createElement('style');
  style.id='pt-global-ui-styles';
  style.textContent=`
    html,body,button,input,select,textarea{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased;font-synthesis:none}
    body{overflow-wrap:break-word}
    .pt-site-header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;width:min(1180px,calc(100% - 20px))!important;margin:10px auto 18px!important;padding:11px 14px!important;border:1px solid #2e2a39!important;border-radius:18px!important;background:#15131c!important;color:#fff!important;box-shadow:0 14px 35px #17121f33!important}.pt-site-header .brand{display:grid!important;gap:4px!important;color:#fff!important;text-decoration:none!important}.pt-site-header .brand-wordmark{display:flex!important;align-items:center!important;width:max-content!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:#fff!important;font-size:1.52rem!important;font-weight:950!important;line-height:1!important;letter-spacing:-.055em!important;box-shadow:none!important}.pt-site-header .brand-port{display:inline!important;color:#fff!important}.pt-site-header .brand-hub{display:inline!important;margin-left:2px!important;padding:5px 7px 6px!important;border-radius:7px!important;background:linear-gradient(145deg,#a77bff,#7c45ed)!important;color:#0d0b13!important;box-shadow:0 7px 18px #6634df32!important}.pt-site-header .brand-tagline{display:block!important;max-width:none!important;color:#bdb7c7!important;font-size:.52rem!important;font-weight:850!important;line-height:1.1!important;letter-spacing:.055em!important;text-transform:uppercase!important;white-space:nowrap!important}.pt-site-header .tools,.pt-site-header .header-tools{color:#fff}.pt-site-header select,.pt-site-header button,.pt-site-header .tools a{border-color:#494354!important;background:#24212d!important;color:#fff!important}
    .pt-global-footer{position:relative;z-index:7;width:min(980px,calc(100% - 20px));margin:48px auto max(90px,env(safe-area-inset-bottom));padding:clamp(22px,5vw,38px);border:1px solid #36314a;border-radius:28px;background:linear-gradient(145deg,#211b3a,#141222);color:#fff;box-shadow:0 26px 80px #08061155}
    .pt-global-footer *{box-sizing:border-box}.pt-global-footer h2{margin:5px 0 10px;color:#fff;font-size:clamp(1.55rem,5vw,2.35rem);line-height:1.08;letter-spacing:-.025em}.pt-global-footer p{max-width:760px;margin:0;color:#d6d0df;font-size:1rem;line-height:1.65}.pt-footer-kicker{color:#f2cb75;font-size:.75rem;font-weight:850;letter-spacing:.13em;text-transform:uppercase}
    .pt-footer-brand{display:flex;align-items:center;gap:10px;margin-bottom:12px;text-decoration:none}.pt-footer-wordmark{display:flex;align-items:center;padding:7px 8px 7px 11px;border-radius:10px;background:#0d0c11;color:#fff;font-size:1.5rem;font-weight:950;line-height:1;letter-spacing:-.055em}.pt-footer-wordmark b{margin-left:2px;padding:5px 7px 6px;border-radius:7px;background:linear-gradient(145deg,#a77bff,#7c45ed);color:#0d0b13}.pt-footer-tagline{color:#aaa2b8;font-size:.72rem;font-weight:750;line-height:1.25}.pt-footer-version{color:#f2cb75;font-size:.68rem;font-weight:850}
    .pt-support-callout{margin:18px 0;padding:18px;border:1px solid #7c5cb7;border-radius:18px;background:linear-gradient(145deg,#34244d,#241b36);box-shadow:0 14px 32px #0b071533}.pt-support-callout h2{margin:0 0 8px;color:#fff}.pt-support-callout p{margin:0;color:#d8d0e4}.pt-support-actions,.pt-footer-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:14px}.pt-footer-actions{margin-top:22px}.pt-footer-button{display:flex;align-items:center;justify-content:center;min-height:50px;padding:11px 14px;border:1px solid #514964;border-radius:15px;background:#2c2643;color:#fff!important;font-size:.92rem;font-weight:800;text-align:center;text-decoration:none;cursor:pointer}.pt-footer-button.primary{border-color:#f2cb75;background:#f2cb75;color:#20182d!important}.pt-support-callout .pt-footer-button{border-color:#f2cb75;background:#f2cb75;color:#20182d!important}.pt-support-callout .pt-support-share{grid-column:1/-1;border-color:#67577f;background:#2c2643;color:#fff!important}.pt-footer-button:hover,.pt-footer-button:focus-visible{outline:3px solid #9c8aff55;outline-offset:2px}.pt-footer-button[data-pt-update]{grid-column:1/-1}
    .pt-footer-privacy{display:block;margin-top:12px;color:#aaa2b8;font-size:.8rem;line-height:1.5}.pt-footer-legal{display:inline-flex;margin-top:11px;color:#f2cb75!important;font-size:.84rem;font-weight:800;text-decoration:none}.pt-footer-legal:hover{text-decoration:underline}.pt-footer-bottom{display:flex;align-items:center;justify-content:space-between;gap:15px;margin-top:24px;padding-top:18px;border-top:1px solid #3b354c}.pt-footer-theme{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.pt-footer-theme>span{margin-right:3px;color:#bdb6c8;font-size:.82rem}.pt-theme-choice{min-height:42px;padding:8px 11px;border:1px solid #4b455b;border-radius:12px;background:#201c31;color:#dcd6e4;font-weight:750;cursor:pointer}.pt-theme-choice.active{border-color:#f2cb75;background:#3a3043;color:#fff}.pt-ambassador{max-width:420px!important;color:#aaa2b8!important;font-size:.8rem!important;text-align:right}
    .pt-global-toast{position:fixed;z-index:10000;left:50%;bottom:90px;transform:translate(-50%,130px);max-width:calc(100% - 24px);padding:12px 16px;border-radius:14px;background:#171321;color:#fff;font-weight:800;text-align:center;transition:.22s}.pt-global-toast.show{transform:translate(-50%,0)}.pt-install-dialog{width:min(500px,calc(100% - 24px));padding:0;border:1px solid #49415c;border-radius:24px;background:#1d1830;color:#fff;box-shadow:0 30px 90px #08061199}.pt-install-dialog::backdrop{background:#0d0a18bb;backdrop-filter:blur(6px)}.pt-install-card{padding:25px}.pt-install-card h2{margin:0 0 12px;color:#fff;font-size:1.65rem}.pt-install-card p{margin:0 0 19px;color:#d6d0df;line-height:1.65}.pt-install-card button{width:100%;min-height:50px;border:0;border-radius:14px;background:#f2cb75;color:#20182d;font-weight:850;cursor:pointer}
    .pt-scroll-top{position:fixed;z-index:22;right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:46px;height:46px;padding:0;border:1px solid #b499ee;border-radius:15px;background:#362464;color:#fff;font:900 1.4rem/1 system-ui;box-shadow:0 5px 16px #180b3d66;cursor:pointer}
    .pt-scroll-top[hidden]{display:none!important}.pt-scroll-top:focus-visible{outline:3px solid #c5a7ff;outline-offset:3px}
    @media(max-width:640px){.pt-scroll-top{bottom:calc(86px + env(safe-area-inset-bottom))}}
    html[data-pt-theme="readable"]{font-size:18px}
    html[data-pt-theme="readable"] body{font-size:1rem}
    html[data-pt-theme="readable"] :where(p,li,label,small,.lead,.muted){line-height:1.72!important;letter-spacing:.002em!important;opacity:1!important}
    html[data-pt-theme="readable"] :where(h1,h2,h3){line-height:1.1!important;letter-spacing:-.025em!important;font-weight:800!important}
    html[data-pt-theme="readable"] :where(button,.btn,a.open-card,a.link-btn){min-height:50px;font-weight:750!important}
    html[data-pt-theme="readable"] :where(.panel,.card,.catalog-card,.block,.feature){backdrop-filter:none!important}
    @media(max-width:680px){.pt-site-header{padding:9px 10px!important;border-radius:15px!important}.pt-site-header .brand-wordmark{font-size:1.3rem!important}.pt-site-header .brand-hub{padding:4px 6px 5px!important}.pt-site-header .brand-tagline{font-size:.42rem!important;max-width:145px!important;overflow:hidden!important;text-overflow:ellipsis!important}.pt-global-footer{border-radius:22px;padding:22px 18px}.pt-support-actions,.pt-footer-actions{grid-template-columns:1fr}.pt-footer-button[data-pt-update]{grid-column:auto}.pt-footer-bottom{align-items:flex-start;flex-direction:column}.pt-footer-theme{width:100%}.pt-theme-choice{flex:1}}
    @media(prefers-reduced-motion:reduce){.pt-global-toast{transition:none}}
  `;
  document.head.appendChild(style);
}

function ptRemoveLegacySupport(){
  document.querySelectorAll('.support-card').forEach(element=>element.hidden=true);
  document.querySelectorAll('#support').forEach(button=>button.closest('.support')?.setAttribute('hidden',''));
  document.querySelectorAll('p.support').forEach(element=>element.hidden=true);
}

const PT_GAME_SHARE_COPY={
  ru:{share:'Поделиться страницей',copied:'Ссылка на страницу скопирована',manual:'Скопируйте ссылку на страницу'},
  kk:{share:'Бетпен бөлісу',copied:'Бет сілтемесі көшірілді',manual:'Бет сілтемесін көшіріңіз'},
  en:{share:'Share this page',copied:'Page link copied',manual:'Copy the page link'},
  fr:{share:'Partager cette page',copied:'Lien de la page copié',manual:'Copiez le lien de la page'}
};

function ptGameShareUrl(){
  // Use the public page path, never its query/fragment or an invitation URL.
  let current=new URL(location.href);
  try{if(window.parent!==window&&window.parent.location.origin===location.origin)current=new URL(window.parent.location.href)}catch{}
  const rootPath=new URL(PT_ROOT).pathname;
  if(!current.pathname.startsWith(rootPath))return null;
  let relative=current.pathname.slice(rootPath.length).replace(/^\/+/,''),localized=/^(ru|kk|en|fr)\//.test(relative);
  if(!/^(?:(?:ru|kk|en|fr)\/)?games\/.+/.test(relative))return null;
  relative=relative.replace(/\/(?:index|play)\.html$/i,'/');
  if(/^(?:(?:ru|kk|en|fr)\/)?games\/$/.test(relative))return null;
  if(!relative.endsWith('/')&&!/\.[a-z0-9]+$/i.test(relative))relative+='/';
  const url=new URL('/'+relative,'https://porthub.fyi');
  // Existing unprefixed games (e.g. arcade/snake) use ?lang= rather than invented routes.
  if(!localized)url.searchParams.set('lang',ptLanguage());
  return url.href;
}

function ptFooterMarkup(){
  const copy=ptCopy(),theme=ptTheme(),support=PT_SUPPORT_COPY[ptLanguage()];
  return `<a class="pt-footer-brand" href="${PT_CONFIG.url(`${ptLanguage()}/`)}" aria-label="PortHub — ${PT_BRAND_TAGLINE[ptLanguage()]}"><span class="pt-footer-wordmark">Port<b>Hub</b></span><span class="pt-footer-tagline">${PT_BRAND_TAGLINE[ptLanguage()]}<br><span class="pt-footer-version">v${PT_VERSION}</span></span></a><div class="pt-support-callout"><h2>${support.title}</h2><p>${support.text}</p><div class="pt-support-actions"><a class="pt-footer-button" href="${PT_SUPPORT.boosty}" target="_blank" rel="noopener">☕ ${support.boosty}</a><a class="pt-footer-button" href="${PT_SUPPORT.kofi}" target="_blank" rel="noopener">☕ ${support.kofi}</a><button class="pt-footer-button pt-support-share" type="button" data-pt-share>↗ ${copy.share}</button>${ptGameShareUrl()?`<button class="pt-footer-button" type="button" data-pt-share-page>↗ ${PT_GAME_SHARE_COPY[ptLanguage()].share}</button>`:''}</div></div><div class="pt-footer-actions"><button class="pt-footer-button primary" type="button" data-pt-install>📲 ${copy.install}</button><button class="pt-footer-button" type="button" data-pt-update aria-label="${copy.update}">↻ v${PT_VERSION}</button></div><small class="pt-footer-privacy">🔒 ${copy.privacy.replaceAll('Portable Tests','PortHub')}<br>📊 ${PT_METRICS_COPY[ptLanguage()]}</small><a class="pt-footer-legal" href="${PT_CONFIG.url(`${ptLanguage()}/privacy/`)}">🛡️ ${PT_LEGAL_COPY[ptLanguage()]}</a><div class="pt-footer-bottom"><div class="pt-footer-theme"><span>Аа · ${copy.theme}</span><button class="pt-theme-choice ${theme==='normal'?'active':''}" type="button" data-pt-theme-choice="normal" aria-pressed="${theme==='normal'}">${copy.normal}</button><button class="pt-theme-choice ${theme==='readable'?'active':''}" type="button" data-pt-theme-choice="readable" aria-pressed="${theme==='readable'}">${copy.readable}</button></div></div>`;
}

function ptToast(message){
  let toast=document.querySelector('.pt-global-toast');
  if(!toast){toast=document.createElement('div');toast.className='pt-global-toast';toast.setAttribute('role','status');document.body.appendChild(toast)}
  toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1900);
}

async function ptShareApp(){
  const copy=ptCopy();
  return ptShareData({title:'PortHub',text:copy.text,url:PT_CONFIG.url(`${ptLanguage()}/`)},copy.copied,copy.share);
}

async function ptSharePage(){
  const url=ptGameShareUrl();if(!url)return;
  const copy=PT_GAME_SHARE_COPY[ptLanguage()];
  return ptShareData({title:copy.share+' · PortHub',url},copy.copied,copy.manual);
}

async function ptShareData(data,copiedLabel,manualLabel){
  const copy=ptCopy();
  if(navigator.share){try{await navigator.share(data);return}catch(error){if(error?.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(data.url);ptToast(copiedLabel);return}catch{}
  const input=document.createElement('textarea');input.value=data.url;input.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(input);input.select();
  let copied=false;try{copied=document.execCommand('copy')}catch{}input.remove();
  if(copied){ptToast(copiedLabel);return}
  let dialog=document.querySelector('.pt-share-link-dialog');
  if(!dialog){dialog=document.createElement('dialog');dialog.className='pt-install-dialog pt-share-link-dialog';document.body.append(dialog)}
  dialog.replaceChildren();const card=document.createElement('div');card.className='pt-install-card';
  const title=document.createElement('h2');title.textContent=manualLabel;
  const field=document.createElement('input');field.readOnly=true;field.value=data.url;field.setAttribute('aria-label',title.textContent);field.style.cssText='width:100%;padding:12px';field.onclick=()=>field.select();
  const close=document.createElement('button');close.textContent=copy.close;close.onclick=()=>dialog.close();card.append(title,field,close);dialog.append(card);dialog.showModal();field.focus();field.select();
}

function ptIsInstalled(){
  return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

function ptInstallHelp(){
  const copy=ptCopy(),isIos=/iphone|ipad|ipod/i.test(navigator.userAgent);
  let dialog=document.querySelector('.pt-install-dialog');
  if(!dialog){dialog=document.createElement('dialog');dialog.className='pt-install-dialog';document.body.appendChild(dialog)}
  dialog.innerHTML=`<div class="pt-install-card"><h2>📲 ${copy.installTitle}</h2><p>${isIos?copy.iosSteps:copy.browserSteps}</p><button type="button">${copy.close}</button></div>`;
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.showModal();
}

async function ptInstallApp(){
  const copy=ptCopy();
  if(ptIsInstalled())return ptToast(copy.installed);
  if(!ptInstallPrompt)return ptInstallHelp();
  ptInstallPrompt.prompt();
  await ptInstallPrompt.userChoice;
  ptInstallPrompt=null;
}

async function ptUpdateApp(){
  const copy=ptCopy();
  try{
    const registration=await navigator.serviceWorker?.register(`${PT_ROOT}service-worker.js?v=11733`,{scope:PT_ROOT,updateViaCache:'none'});
    await registration?.update();
    const installing=registration?.installing;
    if(installing&&!['installed','redundant'].includes(installing.state))await new Promise(resolve=>{
      const ready=()=>{if(['installed','redundant'].includes(installing.state)){installing.removeEventListener('statechange',ready);resolve()}};
      installing.addEventListener('statechange',ready);
    });
    if(registration?.waiting){ptReloadOnUpdate=true;ptToast(copy.updating);registration.waiting.postMessage({type:'SKIP_WAITING'});return}
  }catch{}
  ptToast(copy.current);
}

function ptEnsurePwa(){
  if(!document.querySelector('link[rel="manifest"]')){const link=document.createElement('link');link.rel='manifest';link.href=`${PT_ROOT}manifest.webmanifest`;document.head.appendChild(link)}
  if(!document.querySelector('link[rel="apple-touch-icon"]')){const link=document.createElement('link');link.rel='apple-touch-icon';link.href=`${PT_ROOT}icon-porthub-192.png`;document.head.appendChild(link)}
  if(!document.querySelector('meta[name="apple-mobile-web-app-capable"]')){const meta=document.createElement('meta');meta.name='apple-mobile-web-app-capable';meta.content='yes';document.head.appendChild(meta)}
  navigator.serviceWorker?.register(`${PT_ROOT}service-worker.js?v=11733`,{scope:PT_ROOT,updateViaCache:'none'}).catch(()=>{});
}

function ptRenderFooter(){
  ptInstallStyles();ptRemoveLegacySupport();
  let footer=document.querySelector('.pt-global-footer');
  if(!footer){footer=document.createElement('footer');footer.className='pt-global-footer';document.body.appendChild(footer)}
  footer.innerHTML=ptFooterMarkup();
  const blogLink=document.createElement('a');
  blogLink.className='pt-footer-button';
  blogLink.href=PT_CONFIG.url(`${ptLanguage()}/blog/development/`);
  blogLink.textContent={ru:'📖 Блог разработки',kk:'📖 Әзірлеу блогы',en:'📖 Development blog',fr:'📖 Blog du développement'}[ptLanguage()];
  footer.querySelector('.pt-footer-actions').prepend(blogLink);
  const accountLink=document.createElement('a');accountLink.className='pt-footer-button';accountLink.href=PT_CONFIG.url(`${ptLanguage()}/account/`);accountLink.textContent={ru:'👤 Аккаунт и друзья',kk:'👤 Аккаунт және достар',en:'👤 Account and friends',fr:'👤 Compte et amis'}[ptLanguage()];accountLink.addEventListener('click',()=>{try{sessionStorage.setItem('ph.account.return',location.pathname+location.search+location.hash)}catch{}});footer.querySelector('.pt-footer-actions').prepend(accountLink);
  footer.querySelector('[data-pt-share]').addEventListener('click',ptShareApp);
  footer.querySelector('[data-pt-share-page]')?.addEventListener('click',ptSharePage);
  footer.querySelector('[data-pt-install]').addEventListener('click',ptInstallApp);
  footer.querySelector('[data-pt-update]').addEventListener('click',ptUpdateApp);
  footer.querySelectorAll('[data-pt-theme-choice]').forEach(button=>button.addEventListener('click',()=>ptApplyTheme(button.dataset.ptThemeChoice)));
  ptApplyTheme(ptTheme());
  ptMountGameShareActions();
}

function ptMountGameShareActions(){
  // Fullscreen game shells may hide the body footer and expose a menu instead.
  const menu=document.querySelector('.menu-list'),footer=document.querySelector('.pt-global-footer');
  if(!menu||!footer||!ptGameShareUrl()||getComputedStyle(footer).display!=='none')return;
  let group=menu.querySelector('[data-pt-game-share-actions]');
  if(!group){
    group=document.createElement('div');group.dataset.ptGameShareActions='';group.style.cssText='display:grid;gap:8px';
    for(const [attribute,action] of [['data-pt-share',ptShareApp],['data-pt-share-page',ptSharePage]]){const button=document.createElement('button');button.type='button';button.className='pt-footer-button';button.setAttribute(attribute,'');button.onclick=action;group.append(button)}
    menu.append(group);
  }
  for(const [selector,label] of [['[data-pt-share]',ptCopy().share],['[data-pt-share-page]',PT_GAME_SHARE_COPY[ptLanguage()].share]]){const button=group.querySelector(selector);if(button.textContent!=='↗ '+label)button.textContent='↗ '+label}
}

function ptFollowLanguageSelect(event){
  const select=event.target.closest?.('select#lang');
  if(!select)return;
  const lang=String(select.value||'').slice(0,2).toLowerCase();
  if(!PT_LANGS.includes(lang))return;
  try{localStorage.setItem('pt.lang',lang)}catch{}
  document.documentElement.lang=lang;
  const rootPath=new URL(PT_ROOT).pathname,relative=location.pathname.startsWith(rootPath)?location.pathname.slice(rootPath.length):'';
  const parts=relative.split('/').filter(Boolean);
  if(PT_LANGS.includes(parts[0]))parts.shift();
  const next=`${rootPath}${lang}/${parts.join('/')}${location.pathname.endsWith('/')||!parts.length?'/':''}`.replace(/\/{2,}/g,'/');
  if(next!==location.pathname)location.assign(`${next}${location.search}${location.hash}`);
}

function ptStart(){
  if(PT_ANALYTICS_ONLY){ptAnalytics();return}
  document.documentElement.lang=ptLanguage();
  ptEnsureSeo();
  ptAnalytics();
  ptEnsurePwa();
  ptApplyBranding();
  ptRenderFooter();
  ptLocalizeLinks();
  document.addEventListener('change',ptFollowLanguageSelect);
  let scheduled=false;
  const refresh=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;ptApplyBranding();ptRemoveLegacySupport();ptLocalizeLinks();ptMountGameShareActions()})};
  new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
  const scrollTopButton=ptMountScrollTop();
  new MutationObserver(()=>{ptRenderFooter();scrollTopButton?.localize()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}

function ptMountScrollTop(){
  if(!document.body.hasAttribute('data-pt-scroll-top'))return;
  const button=document.createElement('button');
  button.type='button';
  button.className='pt-scroll-top';
  button.textContent='↑';
  const localize=()=>{
    const label={ru:'Наверх',kk:'Жоғарыға',en:'Back to top',fr:'Retour en haut'}[ptLanguage()];
    button.setAttribute('aria-label',label);
    button.title=label;
  };
  const refresh=()=>{button.hidden=window.scrollY<420};
  button.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  window.addEventListener('scroll',refresh,{passive:true});
  localize();
  refresh();
  document.body.append(button);
  return {localize};
}

window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();ptInstallPrompt=event});
window.addEventListener('appinstalled',()=>{ptInstallPrompt=null;ptToast(ptCopy().installed)});
navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(!ptReloadOnUpdate||ptReloading)return;ptReloading=true;location.reload()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ptStart,{once:true});else ptStart();
