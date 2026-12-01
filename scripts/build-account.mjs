import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
await writeFile(new URL('account/app.js',root),(await readFile(new URL('game-cloud.js',root),'utf8'))+'\n'+await readFile(new URL('scripts/account.source.js',root),'utf8'));
console.log('Built shared account and rooms page.');
