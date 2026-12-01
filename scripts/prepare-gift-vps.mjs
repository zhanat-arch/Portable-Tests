import {readFile,writeFile} from 'node:fs/promises';
export function integrateGifts(source){
 if(source.includes('createGiftService'))throw Error('Gift integration already present');
 function once(before,after){if(source.split(before).length!==2)throw Error('Unexpected VPS entry; review required: '+before.slice(0,60));source=source.replace(before,after);}
 once("import worker from './worker.js';","import worker from './worker.js';\nimport path from 'node:path';\nimport {createGiftService} from './gifts.mjs';");
 once("db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));","db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));\nconst giftService=await createGiftService({db,directory:process.env.PORTHUB_GIFT_DIR||path.join(path.dirname(PORTHUB_DB),'gifts'),allowedOrigin:ALLOWED_ORIGIN});");
 once('createServer({ requestTimeout: 15_000 }','createServer({ requestTimeout: 120_000 }');
 once("    const url = new URL(req.url, 'http://127.0.0.1');","    if(await giftService.handle(req,res))return;\n    const url = new URL(req.url, 'http://127.0.0.1');");
 return source;
}
if(process.argv[2]&&process.argv[3]){await writeFile(process.argv[3],integrateGifts((await readFile(process.argv[2],'utf8')).replaceAll('\r\n','\n')));console.log('Prepared reviewed VPS entry; unrelated routes and tank socket code preserved.');}
