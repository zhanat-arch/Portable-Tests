import {readFile,writeFile} from 'node:fs/promises';
import {arcadeRules} from '../workers/game-api/arcade-rules.mjs';
import {catalogCopy} from '../workers/arcade-local/catalog-copy.mjs';
const root=new URL('../',import.meta.url);
const data='const roomGameRules='+JSON.stringify(arcadeRules)+';const roomGameNames='+JSON.stringify(Object.fromEntries(Object.entries(catalogCopy).map(([lang,copy])=>[lang,Object.fromEntries(Object.entries(copy).filter(([key])=>key.startsWith('game.')).map(([key,value])=>[key.slice(5),value]))])))+';\n';
const source=(await readFile(new URL('scripts/account.source.js',root),'utf8')).replace('/* ACCOUNT_RECORDS */',data+await readFile(new URL('scripts/account-records.source.js',root),'utf8'));
await writeFile(new URL('account/app.js',root),(await readFile(new URL('game-cloud.js',root),'utf8'))+'\n'+source);
console.log('Built shared account and rooms page.');
