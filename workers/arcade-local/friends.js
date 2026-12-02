// Preview integration with the same account, rooms and score API as 2048.
(() => {
  const copy = {
    ru: ['Комната друзей', 'Рекорды друзей', 'Выбери комнату', 'Войти и настроить комнаты', 'В этой комнате пока нет рекордов.', 'Не удалось загрузить рейтинг. Попробуй ещё раз.', 'Закрыть', 'Загрузка…'],
    kk: ['Достар бөлмесі', 'Достар рекордтары', 'Бөлмені таңда', 'Кіру және бөлмелерді баптау', 'Бұл бөлмеде әзірге рекорд жоқ.', 'Рейтинг жүктелмеді. Қайта көр.', 'Жабу', 'Жүктелуде…'],
    en: ['Friends room', 'Friends leaderboard', 'Choose a room', 'Sign in and manage rooms', 'No scores in this room yet.', 'Could not load the leaderboard. Try again.', 'Close', 'Loading…'],
    fr: ['Salon d’amis', 'Classement des amis', 'Choisir un salon', 'Se connecter et gérer les salons', 'Aucun record dans ce salon.', 'Impossible de charger le classement. Réessayez.', 'Fermer', 'Chargement…']
  };
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const base = 'https://backend.porthub.fyi/v1';
  const roomPreference = 'ph.arcade.room';
  const token = () => localStorage.getItem('ph.auth.session.v1');
  const words = () => copy[WG.current()] || copy.en;
  const node = (tag, value) => Object.assign(document.createElement(tag), { textContent: value ?? '' });
  const saved = key => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };
  const roomsUrl = () => {
    const lang = copy[WG.current()] ? WG.current() : 'en';
    return new URL(`/${lang}/account/`, location.origin).href;
  };
  async function api(path, options) {
    if(window.PHGameCloud)return window.PHGameCloud.request(path,options);
    const authorization = token();
    if (!authorization) throw new Error('unauthorized');
    const response = await fetch(base + path, {
      ...options,
      headers: { authorization: `Bearer ${authorization}`, ...(options?.headers || {}) },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) {if(response.status===401&&authorization===token())localStorage.removeItem('ph.auth.session.v1');throw new Error(String(response.status));}
    return response.json();
  }

  const games = window.PHArcadeRules;
  const modeKey = game => game === 'snake' ? 'ph.snake.mode.v1' : 'ph.arcade.mode.' + game;
  function gameMode(game) {
    if(game==='mosdoku')return document.querySelector('#play-mode')?.value||'lives';
    const mode = localStorage.getItem(modeKey(game)) || 'classic';
    if (game !== 'snake') return mode;
    const speed = localStorage.getItem('ph.snake.speed.v1');
    const combined = mode + '-' + speed;
    return games.snake.modes.includes(combined) ? combined : games.snake.modes.includes(mode) ? mode : 'classic';
  }
  const metricLabels = {
    ru: ['очки', 'м', 'ходы', 'сек.', 'победы', 'уровень', 'клетки', 'удары', 'голы', 'шаги', 'броски', 'блоки', 'разница счёта', 'удары'],
    kk: ['ұпай', 'м', 'жүріс', 'сек.', 'жеңіс', 'деңгей', 'ұяшық', 'соққы', 'гол', 'қадам', 'лақтыру', 'блок', 'есеп айырмасы', 'соққы'],
    en: ['points', 'm', 'moves', 'sec', 'wins', 'level', 'tiles', 'hits', 'goals', 'steps', 'rolls', 'blocks', 'goal difference', 'strokes'],
    fr: ['points', 'm', 'coups', 's', 'victoires', 'niveau', 'cases', 'frappes', 'buts', 'étapes', 'lancers', 'blocs', 'écart de score', 'coups']
  };
  const metrics = ['points', 'metres', 'moves', 'seconds', 'wins', 'level', 'tiles', 'hits', 'goals', 'steps', 'rolls', 'blocks', 'lead', 'strokes'];
  const modeWords = {
    ru: ['Классика', 'Легко', 'Средне', 'Сложно', 'Эксперт', 'Уровень', 'Сложность', 'Режим рейтинга'],
    kk: ['Классика', 'Оңай', 'Орташа', 'Қиын', 'Сарапшы', 'Деңгей', 'Қиындық', 'Рейтинг режімі'],
    en: ['Classic', 'Easy', 'Medium', 'Hard', 'Expert', 'Level', 'Difficulty', 'Leaderboard mode'],
    fr: ['Classique', 'Facile', 'Moyen', 'Difficile', 'Expert', 'Niveau', 'Difficulté', 'Mode du classement']
  };
  function modeLabel(game, mode) {
    const labels = modeWords[WG.current()] || modeWords.en;
    if(game==='mosdoku')return ({ru:['3 жизни','Хардкор'],kk:['3 өмір','Хардкор'],en:['3 lives','Hardcore'],fr:['3 vies','Hardcore']}[WG.current()]||['3 lives','Hardcore'])[mode==='hardcore'?1:0];
    if (game === 'snake') {
      const [type, speed = 'normal'] = mode.split('-');
      return WG.t({ classic:'snake.modeClassic', wrap:'snake.modeWrap', turbo:'snake.modeTurbo' }[type]) + ' · ' +
        WG.t({ slow:'snake.speedSlow', normal:'snake.speedNormal', fast:'snake.speedFast' }[speed]);
    }
    if (mode.startsWith('size-')) {
      const size = mode.slice(5);
      return game === 'hanoi' ? size : `${size}×${size}`;
    }
    if (mode.startsWith('level-')) return labels[5] + ' ' + mode.slice(6);
    if (mode.startsWith('difficulty-')) return labels[6] + ' ' + (Number(mode.slice(11)) + 1);
    return labels[{ classic:0, easy:1, medium:2, normal:2, hard:3, expert:4 }[mode]] || mode;
  }
  const pendingKey = (game, mode) => {
    const id = saved('ph.auth.google.v1')?.id;
    return token() && id ? `ph.arcade.${game}.${mode}.pending.${id}` : '';
  };
  const sending = new Map();
  async function sendPending(game, mode) {
    const key = pendingKey(game, mode);
    const score = key && saved(key);
    if (!key || !Number.isSafeInteger(score)) return;
    if (sending.has(key)) return sending.get(key);
    const request = api(`/arcade/${game}/best`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ mode, score })
    }).then(() => {
      if (saved(key) === score) localStorage.removeItem(key);
    }).catch(() => {}).finally(() => sending.delete(key));
    sending.set(key, request);
    return request;
  }
  window.PHArcadeRoom = {
    record(game, mode, score) {
      if (!Object.hasOwn(games, game)) return;
      const validMode = games[game].modes
        ? games[game].modes.includes(mode)
        : /^(classic|easy|medium|normal|hard|expert|(level|size|difficulty)-\d{1,3})$/.test(mode);
      if (!validMode) return;
      const key = pendingKey(game, mode);
      if(!key){window.PHGuest?.record({game,mode,score,minWins:!!games[game].minWins});return;}
      if (!Number.isSafeInteger(score) || score < 0) return;
      if (game !== 'snake') localStorage.setItem(modeKey(game), mode);
      const previous = saved(key);
      const best = previous == null ? score : games[game].minWins ? Math.min(score, previous) : Math.max(score, previous);
      localStorage.setItem(key, JSON.stringify(best));
      void sendPending(game, mode);
    }
  };

  function scoresList(records, game) {
    const list = document.createElement('ol');
    for (const record of records) {
      const rule = games[game];
      const value = game==='mosdoku'?record.score/1000:(rule.minWins ? -record.score : record.score) / (rule.scale || 1);
      const score = new Intl.NumberFormat(WG.current(),{maximumFractionDigits:2}).format(value);
      const unit = (metricLabels[WG.current()] || metricLabels.en)[game==='mosdoku'?3:metrics.indexOf(rule.metric)];
      list.append(node('li', `${record.name} · ${score} ${unit}`));
    }
    return list;
  }

  function mount() {
    const catalog = document.querySelector('#games-grid');
    const toolbar = document.querySelector('.ph-arcade-toolbar');
    const game = document.body.dataset.phGame;
    if (!catalog && !Object.hasOwn(games, game)) return;
    const chooser = node('select');
    const modeChooser = node('select');
    modeChooser.hidden = true;
    const manage = node('a');
    const message = node('p');
    const list = node('div');
    const panel = node('section');
    panel.className = 'ph-friends-panel';
    chooser.hidden = true;
    manage.href = roomsUrl();
    manage.dataset.ptKeepPath = '';manage.addEventListener('click',()=>{try{sessionStorage.setItem('ph.account.return',location.pathname+location.search+location.hash);}catch{}});
    panel.append(chooser, modeChooser, message, list, manage);
    let dialog, button;
    if (catalog) catalog.before(panel);
    else {
      dialog = node('dialog');
      dialog.className = 'ph-friends-dialog';
      const heading = node('h2');
      heading.id = 'ph-friends-title';
      dialog.setAttribute('aria-labelledby', heading.id);
      const close = node('button');
      close.type = 'button';
      close.addEventListener('click', () => dialog.close());
      dialog.append(heading, panel, close);
      document.body.append(dialog);
      button = node('button', '👥');
      button.type = 'button';
      toolbar.append(button);
      button.addEventListener('click', async () => {
        localize();dialog.showModal();
        await sendPending(game, gameMode(game));
        await loadRooms();
      });
      WG.onChange(() => {
        heading.textContent = words()[1];
        close.textContent = words()[6];
      });
      heading.textContent = words()[1];
      close.textContent = words()[6];
    }
    const authWords=()=>({ru:['Аккаунт и комнаты','Вы вошли. Комнат пока нет: создайте комнату или откройте приглашение друга.','Сессия закончилась. Войдите снова — сохранения игры остаются на устройстве.','Войдите, чтобы создать комнату и видеть рекорды друзей.','Создать комнату'],kk:['Аккаунт және бөлмелер','Сіз кірдіңіз. Әзірге бөлме жоқ: бөлме жасаңыз не досыңыздың шақыруын ашыңыз.','Сессия аяқталды. Қайта кіріңіз — ойын құрылғыда сақталады.','Бөлме ашып, достар рекордын көру үшін кіріңіз.','Бөлме жасау'],en:['Account and rooms','You are signed in. No rooms yet: create one or open a friend’s invitation.','Session expired. Sign in again — saved games remain on this device.','Sign in to create a room and see friends’ records.','Create a room'],fr:['Compte et salons','Vous êtes connecté. Aucun salon : créez-en un ou ouvrez une invitation.','Session expirée. Reconnectez-vous — vos parties restent sur cet appareil.','Connectez-vous pour créer un salon et voir les records des amis.','Créer un salon']})[WG.current()]||['Account and rooms','No rooms yet','Session expired','Sign in','Create a room'];
    let records = [];
    let requestNumber = 0;
    function renderRecords() {
      if (!catalog) {
        list.replaceChildren(scoresList(records, game));
        return;
      }
      for (const card of catalog.querySelectorAll('.card')) {
        card.querySelector('.ph-friends-top')?.remove();
        const gameId = new URL(card.href).pathname.split('/').filter(Boolean).at(-1);
        const choices = records.filter(record => record.game === gameId);
        const preferred = gameMode(gameId);
        const mode = gameId === 'snake' || choices.some(record => record.mode === preferred) ? preferred : choices[0]?.mode;
        const top = records.filter(record => record.game === gameId && record.mode === mode);
        if (!top.length) continue;
        const block = node('div');
        block.className = 'ph-friends-top';
        block.append(node('strong', mode === 'classic' && gameId !== 'snake' ? words()[1] : words()[1] + ' · ' + modeLabel(gameId, mode)), scoresList(top, gameId));
        card.prepend(block);
      }
    }
    let availableModes = [];
    async function loadTop(preserveMode = false) {
      const current = ++requestNumber;
      const roomId = chooser.value;
      if (!roomId) return;
      records = [];
      renderRecords();
      message.textContent = words()[7];
      try {
        const roomPath = `/rooms/${encodeURIComponent(roomId)}`;
        if (!catalog && !preserveMode) {
          const top = await api(roomPath + '/arcade-top');
          if (current !== requestNumber) return;
          const preferred = gameMode(game);
          availableModes = [...new Set([preferred, ...top.records.filter(record => record.game === game).map(record => record.mode)])];
          modeChooser.replaceChildren(...availableModes.map(mode => new Option(modeLabel(game, mode), mode)));
          modeChooser.hidden = availableModes.length < 2 && preferred === 'classic' && game !== 'snake';
          modeChooser.value = preferred === 'classic' && game !== 'snake' && availableModes.length > 1 ? availableModes[1] : preferred;
        }
        const result = await api(catalog ? roomPath + '/arcade-top' : `${roomPath}/arcade-board?game=${game}&mode=${encodeURIComponent(modeChooser.value)}${game==='mosdoku'?'&level='+document.querySelector('#jump-level').value:''}`);
        if (current !== requestNumber) return;
        if(game==='mosdoku'&&dialog)dialog.querySelector('h2').textContent=words()[1]+' · '+document.querySelector('#level').textContent;
        records = result.records;
        renderRecords();
        message.textContent = records.length ? '' : words()[4];
      } catch(error) {
        if (current === requestNumber){localize();message.textContent = error.status===401||!token()?authWords()[2]:words()[5];}
      }
    }
    async function loadRooms() {
      localize();if (!token()){chooser.hidden=true;message.textContent=authWords()[saved('ph.auth.google.v1')?2:3];return;}
      message.textContent = words()[7];
      try {
        const { rooms } = await api('/rooms');
        chooser.replaceChildren(...rooms.map(room => new Option(room.name, room.roomId)));
        chooser.hidden = rooms.length === 0;localize();
        const preferred = localStorage.getItem(roomPreference) || saved('ph.room.v2')?.roomId;
        if (rooms.some(room => room.roomId === preferred)) chooser.value = preferred;
        if (rooms.length) await loadTop();
        else message.textContent = authWords()[1];
      } catch (error) {
        localize();message.textContent = (error.status===401||error.message==='401')?authWords()[2]:words()[5];
      }
    }
    function localize() {
      if (button) {
        button.setAttribute('aria-label', words()[0]);
        button.title = words()[0];
      }
      chooser.setAttribute('aria-label', words()[2]);
      modeChooser.setAttribute('aria-label', (modeWords[WG.current()] || modeWords.en)[7]);
      for (const option of modeChooser.options) option.textContent = modeLabel(game, option.value);
      manage.textContent = token()?authWords()[chooser.options.length?0:4]:words()[3];manage.classList.toggle('ph-friends-create',!!token()&&!chooser.options.length);
      manage.href = roomsUrl();
      renderRecords();
    }
    chooser.addEventListener('change', () => {
      localStorage.setItem(roomPreference, chooser.value);
      void loadTop();
    });
    modeChooser.addEventListener('change', () => { void loadTop(true); });
    const authRefresh=()=>{localize();if(catalog||dialog?.open)loadRooms();};window.addEventListener('storage',event=>{if(['ph.auth.session.v1','ph.auth.google.v1','ph.room.v2','ph.arcade.room'].includes(event.key))authRefresh();});window.addEventListener('ph-auth-changed',authRefresh);window.addEventListener('ph-session-expired',()=>{localize();message.textContent=authWords()[2];});
    WG.onChange(localize);
    localize();
    const profileId = saved('ph.auth.google.v1')?.id;
    const updates = [];
    if (profileId && token()) for (const key of Object.keys(localStorage)) {
      const match = /^ph\.arcade\.([a-z0-9-]+)\.([a-z0-9-]+)\.pending\.(.+)$/.exec(key);
      if (match && match[3] === profileId && Object.hasOwn(games, match[1])) updates.push(sendPending(match[1], match[2]));
    }
    if (catalog) void Promise.all(updates).then(loadRooms);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
