const LANGS = ['ru', 'kk', 'en', 'fr'];
const UI = {
  ru:{language:'Язык',eyebrow:'ИГРЫ В БРАУЗЕРЕ',title:'Играть можно сразу.',lead:'Полноценные игры, которые работают на компьютере и телефоне. Без регистрации и обязательной установки.',all:'Все',towerDefense:'Tower Defense',puzzle:'Головоломки',catalog:'КАТАЛОГ',open:'Играть',details:'Об игре и лицензии',author:'Автор',source:'Исходный код',license:'Лицензия',version:'Версия исходника',changes:'Что изменено у нас',principlesLabel:'КАК МЫ ДОБАВЛЯЕМ ИГРЫ',principlesTitle:'Открытый код — с честным авторством',principlesText:'Если игра основана на открытом проекте, рядом всегда указаны автор, исходный код, лицензия и наши изменения.',loading:'Загрузка…',error:'Каталог не загрузился. Обновите страницу.'},
  kk:{language:'Тіл',eyebrow:'БРАУЗЕРДЕГІ ОЙЫНДАР',title:'Бірден ойнауға болады.',lead:'Компьютер мен телефонда жұмыс істейтін толық ойындар. Тіркелу және міндетті орнату жоқ.',all:'Барлығы',towerDefense:'Tower Defense',puzzle:'Басқатырғыштар',catalog:'КАТАЛОГ',open:'Ойнау',details:'Ойын және лицензия туралы',author:'Автор',source:'Бастапқы код',license:'Лицензия',version:'Бастапқы нұсқа',changes:'Бізде не өзгерді',principlesLabel:'ОЙЫНДАРДЫ ҚАЛАЙ ҚОСАМЫЗ',principlesTitle:'Ашық код — авторы анық көрсетіледі',principlesText:'Ойын ашық жобаға негізделсе, авторы, бастапқы коды, лицензиясы және біздің өзгерістеріміз әрдайым көрсетіледі.',loading:'Жүктелуде…',error:'Каталог жүктелмеді. Бетті жаңартыңыз.'},
  en:{language:'Language',eyebrow:'BROWSER GAMES',title:'Play right away.',lead:'Complete games that work on desktop and mobile. No registration or mandatory installation.',all:'All',towerDefense:'Tower Defense',puzzle:'Puzzles',catalog:'CATALOG',open:'Play',details:'About the game and license',author:'Author',source:'Source code',license:'License',version:'Upstream version',changes:'What we changed',principlesLabel:'HOW WE ADD GAMES',principlesTitle:'Open source with clear credit',principlesText:'When a game is based on an open project, we always show the author, source, license, and our changes.',loading:'Loading…',error:'The catalog could not load. Refresh the page.'},
  fr:{language:'Langue',eyebrow:'JEUX DANS LE NAVIGATEUR',title:'Jouez tout de suite.',lead:'Des jeux complets sur ordinateur et mobile, sans inscription ni installation obligatoire.',all:'Tout',towerDefense:'Tower Defense',puzzle:'Puzzles',catalog:'CATALOGUE',open:'Jouer',details:'À propos du jeu et de la licence',author:'Auteur',source:'Code source',license:'Licence',version:'Version d’origine',changes:'Nos modifications',principlesLabel:'COMMENT NOUS AJOUTONS LES JEUX',principlesTitle:'Open source avec une attribution claire',principlesText:'Lorsqu’un jeu repose sur un projet ouvert, nous indiquons toujours l’auteur, la source, la licence et nos modifications.',loading:'Chargement…',error:'Le catalogue n’a pas pu se charger. Actualisez la page.'}
};

const state = { lang:'ru', category:'all', games:[] };
const $ = (selector) => document.querySelector(selector);
const arcadeLabel = {ru:'47 браузерных игр',kk:'47 браузерлік ойын',en:'47 browser games',fr:'47 jeux sur navigateur'};
const arcadeCategory={ru:'Аркады',kk:'Аркадалар',en:'Arcade',fr:'Arcade'};
const retroLabel = {ru:'Ретро',kk:'Ретро',en:'Retro',fr:'Rétro'};

function initialLanguage(){
  const saved = localStorage.getItem('pt.lang');
  if(LANGS.includes(saved)) return saved;
  const browser = (navigator.language || 'ru').slice(0,2).toLowerCase();
  return LANGS.includes(browser) ? browser : 'ru';
}

function escapeHtml(value){
  return String(value).replace(/[&<>'"]/g,(symbol)=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[symbol]));
}

function renderFilters(){
  const t = UI[state.lang];
  $('#filters').innerHTML = [
    ['all', t.all],
    ['puzzle', `🔢 ${t.puzzle}`],
    ['arcade', `🌌 ${arcadeCategory[state.lang]}`],
    ['tower-defense', `🏰 ${t.towerDefense}`],
    ['retro', `🕹️ ${retroLabel[state.lang]}`]
  ].map(([id,label])=>`<button type="button" class="filter ${state.category===id?'active':''}" data-category="${id}" aria-pressed="${state.category===id}">${label}</button>`).join('');
}

function renderGames(){
  const t = UI[state.lang];
  const visible = state.games.filter((game)=>state.category==='all'||game.category===state.category);
  $('#games').innerHTML = visible.map((game)=>{
    const copy = game.copy?.[state.lang] || game.copy?.ru || {};
    const features = (Array.isArray(copy.features) ? copy.features : []).map((feature)=>`<li>${escapeHtml(feature)}</li>`).join('');
    const upstreamVersion = typeof game.upstreamCommit === 'string' ? game.upstreamCommit.trim().slice(0,7) : '';
    const path = game.category==='retro' ? `${game.path}?lang=${state.lang}` : game.path;
    const keepPath = game.category==='retro' ? ' data-pt-keep-path' : '';
    const category = game.category==='arcade'?`🌌 ${arcadeCategory[state.lang]}`:game.category==='retro' ? `🕹️ ${retroLabel[state.lang]}`
      : game.category==='puzzle' ? `🔢 ${t.puzzle}` : `🏰 ${t.towerDefense}`;
    const title = copy.title || game.title;
    return `<article class="game-card">
      <a class="game-image" href="${path}"${keepPath} aria-label="${escapeHtml(t.open)} — ${escapeHtml(title)}"><img src="${game.image}" alt="${escapeHtml(title)}" loading="eager"></a>
      <div class="game-content">
        <div class="chips"><span>${escapeHtml(category)}</span><span>📱 + 🖥️</span><span class="license-chip">${escapeHtml(game.license)}</span></div>
        <h3>${escapeHtml(title)}</h3>
        ${copy.notice?`<p class="platform-notice">🖥️ ${escapeHtml(copy.notice)}</p>`:''}
        <p>${escapeHtml(copy.description)}</p>
        <ul class="features">${features}</ul>
        <a class="play" href="${path}"${keepPath}>${escapeHtml(t.open)} <span aria-hidden="true">→</span></a>
        <details class="attribution">
          <summary>${escapeHtml(t.details)}</summary>
          <dl>
            <div><dt>${escapeHtml(t.author)}</dt><dd>${escapeHtml(game.author)}</dd></div>
            <div><dt>${escapeHtml(t.source)}</dt><dd><a href="${game.source}" target="_blank" rel="noopener">${game.source?.startsWith('https://github.com/')?'GitHub':escapeHtml(t.source)} ↗</a></dd></div>
            <div><dt>${escapeHtml(t.license)}</dt><dd><a href="${game.licensePath||game.playPath+'LICENSE'}" target="_blank">${escapeHtml(game.license)} ↗</a></dd></div>
            ${upstreamVersion ? `<div><dt>${escapeHtml(t.version)}</dt><dd><code>${escapeHtml(upstreamVersion)}</code></dd></div>` : ''}
          </dl>
          <p><strong>${escapeHtml(t.changes)}:</strong> ${escapeHtml(copy.changes)}</p>
        </details>
      </div>
    </article>`;
  }).join('');
}

function renderCopy(){
  const t = UI[state.lang];
  const arcadeLink = $('#arcadeLink');
  arcadeLink.href = `./arcade/?lang=${state.lang}`;
  arcadeLink.textContent = `🎮 ${arcadeLabel[state.lang]} →`;
  document.documentElement.lang = state.lang;
  document.title = `${state.lang==='ru'?'Игры':state.lang==='kk'?'Ойындар':state.lang==='fr'?'Jeux':'Games'} — PortHub`;
  $('#language').value = state.lang;
  $('#languageLabel').textContent = t.language;
  $('#eyebrow').textContent = t.eyebrow;
  $('#title').textContent = t.title;
  $('#lead').textContent = t.lead;
  $('#catalogKicker').textContent = t.catalog;
  $('#catalogTitle').textContent = state.category==='arcade'?arcadeCategory[state.lang]:state.category==='puzzle' ? t.puzzle : state.category==='tower-defense' ? t.towerDefense : t.all;
  $('#principlesLabel').textContent = t.principlesLabel;
  $('#principlesTitle').textContent = t.principlesTitle;
  $('#principlesText').textContent = t.principlesText;
  renderFilters();
  renderGames();
}

$('#language').addEventListener('change',(event)=>{
  state.lang = LANGS.includes(event.target.value) ? event.target.value : 'ru';
  localStorage.setItem('pt.lang',state.lang);
  window.dispatchEvent(new CustomEvent('pt-language-change',{detail:{lang:state.lang}}));
  renderCopy();
});

$('#filters').addEventListener('click',(event)=>{
  const button = event.target.closest('[data-category]');
  if(!button) return;
  state.category = button.dataset.category;
  renderFilters();
  renderGames();
});

async function init(){
  state.lang = initialLanguage();
  try{
    const response = await fetch('./games-registry.json',{cache:'no-store'});
    if(!response.ok) throw new Error(`HTTP ${response.status}`);
    state.games = await response.json();
    renderCopy();
  }catch(error){
    console.error(error);
    $('#games').innerHTML = `<p class="error">${escapeHtml(UI[state.lang].error)}</p>`;
  }
}

init();
