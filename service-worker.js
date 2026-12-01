const CACHE='porthub-v1.17.28';
const ASSETS=[
  './','./index.html','./ru/','./ru/index.html','./kk/','./kk/index.html','./en/','./en/index.html','./fr/','./fr/index.html','./language-route.js','./styles.css','./brand.css','./app.js','./site-ui.js','./loader-overlay.js','./tests-registry.json','./hub-locales.json','./manifest.webmanifest','./icon-porthub-192.png','./icon-porthub-512.png','./og-cover.webp','./robots.txt','./sitemap.xml','./privacy/','./privacy/index.html','./privacy/styles.css','./privacy/app.js','./blog/','./blog/index.html','./blog/styles.css','./blog/app.js','./ru/blog/','./ru/blog/index.html','./kk/blog/','./kk/blog/index.html','./en/blog/','./en/blog/index.html','./fr/blog/','./fr/blog/index.html','./hero-career.webp','./hero-team.webp','./hero-decisions.webp','./hero-environment.webp','./assets/fly-meme.webp','./assets/fly-sprite.png','./assets/fly-sprite-walk2.png','./assets/fly-sprite-groom.png','./modules/dice-fate.html','./modules/dice-variants.js','./modules/fly-game.html','./modules/fly-game.js','./modules/fly-engine.js','./games/','./games/index.html','./games/styles.css','./games/app.js','./games/game-page.js','./games/games-registry.json','./games/last-stand/','./games/last-stand/index.html','./games/tower-defense/last-stand/docs/hero.png','./games/flatland-td/','./games/flatland-td/index.html','./games/tower-defense/flatland-td/branding/flatland-logo-large.png',
  './game-cloud.js','./games/2048/','./games/2048/index.html','./games/2048/styles.css','./games/2048/app.js','./games/2048/cover.svg','./games/2048/LICENSE',
  './tests/career/index.html','./tests/career/styles.css','./tests/career/app.js','./tests/career/data.js',
  './tests/anti-iq/','./tests/anti-iq/index.html','./tests/anti-iq/styles.css','./tests/anti-iq/app.js','./tests/matrix-iq/','./tests/matrix-iq/index.html','./tests/matrix-iq/styles.css','./tests/matrix-iq/svg-safety.css','./tests/matrix-iq/app.js',
  './tests/face-mix/','./tests/face-mix/index.html','./tests/face-mix/styles.css','./tests/face-mix/layout-fix.css','./tests/face-mix/app.js',
  './comics/','./comics/index.html','./comics/styles.css','./comics/bubbles.css','./comics/app.js','./comics/lost-sketchbook.js','./comics/night-noir/frame-01.webp','./comics/night-noir/frame-02.webp','./comics/night-noir/frame-03.webp','./comics/night-noir/frame-04.webp','./comics/night-noir/frame-05.webp','./comics/night-noir/frame-06.webp','./comics/eclipse-protocol/frame-01.webp','./comics/eclipse-protocol/frame-02.webp','./comics/eclipse-protocol/frame-03.webp','./comics/eclipse-protocol/frame-04.webp','./comics/eclipse-protocol/frame-05.webp','./comics/eclipse-protocol/frame-06.webp','./comics/anatomy-of-feelings/frame-01.webp','./comics/anatomy-of-feelings/frame-02.webp','./comics/anatomy-of-feelings/frame-03.webp','./comics/anatomy-of-feelings/frame-04.webp','./comics/anatomy-of-feelings/frame-05.webp','./comics/anatomy-of-feelings/frame-06.webp','./comics/lost-sketchbook/frame-01.webp','./comics/lost-sketchbook/frame-02.webp','./comics/lost-sketchbook/frame-03.webp','./comics/lost-sketchbook/frame-04.webp','./comics/lost-sketchbook/frame-05.webp','./comics/lost-sketchbook/frame-06.webp','./comics/lost-sketchbook/frame-07.webp','./comics/lost-sketchbook/frame-08.webp','./comics/lost-sketchbook/frame-09.webp','./comics/lost-sketchbook/frame-10.webp','./comics/lost-sketchbook/frame-11.webp','./comics/lost-sketchbook/frame-12.webp',
  './tests/insight/index.html','./tests/insight/styles.css','./tests/insight/app.js','./tests/insight/data.js',
  './tests/quick/index.html','./tests/quick/app.js','./tests/quick/library.js','./tests/quick/app-1.4.3.js','./tests/quick/library-1.4.3.js','./tests/quick/app-1.4.4.js','./tests/quick/library-1.4.4.js',
  './meme-animal-cat.webp','./meme-animal-capybara.webp','./meme-animal-raccoon.webp','./meme-animal-owl.webp','./meme-life-wolf.webp','./meme-life-fox.webp','./meme-life-bear.webp','./meme-life-dolphin.webp',
  './compatibility/index.html','./compatibility/styles.css','./compatibility/app.bundle.js','./compatibility/locales/ru.json','./compatibility/locales/kk.json','./compatibility/locales/en.json','./compatibility/locales/fr.json',
  './astro/dreams/index.html','./astro/dreams/styles.css','./astro/dreams/app.js','./astro/dreams/engine.mjs','./astro/dreams/data/objects.json','./astro/dreams/data/rules.json','./astro/dreams/locales/ru.json','./astro/dreams/locales/kk.json','./astro/dreams/locales/en.json','./astro/dreams/locales/fr.json',
  './syutsai/index.html','./syutsai/styles.css','./syutsai/app.js','./syutsai/engine.mjs','./syutsai/locales/ru.json','./syutsai/locales/kk.json','./syutsai/locales/en.json','./syutsai/locales/fr.json','./syutsai/data/cycles/numbers.json','./syutsai/data/forecast/rules.json','./syutsai/data/share/cards.json',
  './horoscope/index.html','./horoscope/styles.css','./horoscope/journal.css','./horoscope/app.js','./horoscope/engine.mjs','./horoscope/locales/ru.json','./horoscope/locales/kk.json','./horoscope/locales/en.json','./horoscope/locales/fr.json','./horoscope/locales/ru.journal.json','./horoscope/locales/kk.journal.json','./horoscope/locales/en.journal.json','./horoscope/locales/fr.journal.json','./horoscope/vendor/astronomy-engine-2.1.19.min.js','./horoscope/vendor/astronomy-engine.LICENSE.txt','./horoscope/vendor/leaflet-1.9.4.css','./horoscope/vendor/leaflet-1.9.4.js','./horoscope/vendor/leaflet.LICENSE.txt','./horoscope/vendor/tz-lookup-6.1.25.js','./horoscope/vendor/tz-lookup.LICENSE.txt'
];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>Promise.allSettled(ASSETS.map(asset=>cache.add(asset))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{
  if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
  if(event.data?.type==='MOSDOKU_OFFLINE' && event.ports[0]){
    event.waitUntil((async()=>{
      try{
        const cache=await caches.open(CACHE),root=self.registration.scope;
        const assets=['games/cat-mosaic/','games/cat-mosaic/index.html','games/cat-mosaic/styles.css','games/cat-mosaic/app.js','site-ui.js','language-route.js','icon-porthub-192.png','privacy/','privacy/index.html','privacy/app.js','privacy/styles.css'];
        for(const lang of ['ru','kk','en','fr'])assets.push(lang+'/games/cat-mosaic/',lang+'/games/cat-mosaic/index.html',lang+'/privacy/',lang+'/privacy/index.html');
        for(const id of ['smile','heart','star','gift'])assets.push('games/cat-mosaic/stickers/'+id+'.svg');
        for(const kind of ['beach','cats'])for(let i=1;i<=10;i++){assets.push('games/cat-mosaic/rewards/'+kind+'-'+String(i).padStart(2,'0')+'.jpg');assets.push('games/cat-mosaic/rewards/thumbs/'+kind+'-'+String(i).padStart(2,'0')+'.webp');}
        // Bounded concurrency keeps the download light on phones and old laptops.
        for(let i=0;i<assets.length;i+=2)await Promise.all(assets.slice(i,i+2).map(async path=>{
          const url=new URL(path,root).href;if(await cache.match(url))return;
          const response=await fetch(url);if(!response.ok)throw Error('offline');await cache.put(url,response);
        }));
        event.ports[0].postMessage({ok:true});
      }catch{event.ports[0].postMessage({ok:false});}
    })());
  }
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
  if(/\/(?:ru\/|kk\/|en\/|fr\/)?games\/cat-mosaic(?:\/|$)/.test(new URL(request.url).pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE),cached=await cache.match(request,{ignoreSearch:true});
      if(['localhost','127.0.0.1'].includes(self.location.hostname)){
        try{const fresh=await fetch(request,{cache:'no-store'});if(fresh.ok)await cache.put(request,fresh.clone());return fresh;}
        catch{if(cached)return cached;throw Error('offline');}
      }
      if(cached)return cached;
      const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;
    })());
    return;
  }
  if(request.mode==='navigate'){
    event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));return response}).catch(()=>caches.match(request,{ignoreSearch:true}).then(hit=>hit||caches.match('./index.html'))));
    return;
  }
  event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy))}return response}).catch(()=>caches.match(request,{ignoreSearch:true})));
});
