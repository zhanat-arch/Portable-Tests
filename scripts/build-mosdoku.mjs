import {readFile,writeFile} from 'node:fs/promises';
import {arcadeRules} from '../workers/game-api/arcade-rules.mjs';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const source=(await read('scripts/mosdoku.source.js')).replace('/* MOSDOKU_BUILDER */',await read('scripts/mosdoku-builder.source.js')).replace('/* MOSDOKU_PERFORMANCE */',await read('scripts/mosdoku-performance.source.js')).replace('/* MOSDOKU_ZOOM */',await read('scripts/mosdoku-zoom.source.js')).replace('/* MOSDOKU_HISTORY */',await read('scripts/mosdoku-history.source.js')).replace('/* MOSDOKU_CLOUD */',await read('scripts/mosdoku-cloud.source.js'));
const transport=await read('game-cloud.js');
const friends=await read('workers/arcade-local/friends.js');
const adapter=`
window.PHArcadeRules=${JSON.stringify(arcadeRules)};
window.WG={current:()=>document.documentElement.lang,onChange:callback=>document.querySelector('#lang').addEventListener('change',callback),t:key=>key};
`;
await writeFile(new URL('games/cat-mosaic/app.js',root),source+'\n'+transport+'\n'+adapter+'\n'+friends);
console.log('Built Mosdoku with the shared transport, rooms and leaderboard.');
