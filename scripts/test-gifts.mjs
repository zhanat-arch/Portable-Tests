import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdtemp,readFile,stat,rm} from 'node:fs/promises';
import os from 'node:os';import path from 'node:path';import {createHash,randomBytes} from 'node:crypto';
import {createGiftService,GIFT_TTL_MS} from '../workers/game-api/gifts.mjs';
const temp=await mkdtemp(path.join(os.tmpdir(),'porthub-gift-test-')),db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE sessions(token_hash TEXT,user_id TEXT,expires_at INTEGER)');let time=Date.now();
const service=await createGiftService({db,directory:path.join(temp,'gifts'),now:()=>time,cleanupEveryMs:0,minFreeBytes:0});
const server=createServer({requestTimeout:120000},async(req,res)=>{if(await service.handle(req,res))return;res.writeHead(200,{'content-type':'application/json'});res.end('{"oldRoutes":"unchanged"}');});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
const hash=data=>createHash('sha256').update(data).digest('hex'),claim=()=>randomBytes(32).toString('base64url');
async function call(route,{method='GET',token,claim:claimToken,body,origin='https://porthub.fyi'}={}){return fetch(base+'/v1'+route,{method,headers:{origin,...(token?{authorization:'Bearer '+token}:{}),...(claimToken?{'x-gift-claim':claimToken}:{}),...(body?{'content-type':Buffer.isBuffer(body)?'application/octet-stream':'application/json'}:{})},body:body?Buffer.isBuffer(body)?body:JSON.stringify(body):undefined});}
async function create(payload){const response=await call('/gifts',{method:'POST',body:{bytes:payload.length,sha256:hash(payload)}});assert.equal(response.status,201);const gift=await response.json();assert.equal(gift.expiresAt,time+GIFT_TTL_MS);assert.equal((await call('/gifts/'+gift.id+'/data',{method:'PUT',token:gift.manageToken,body:payload})).status,200);return gift;}
try{
 assert.deepEqual(await(await fetch(base+'/health')).json(),{oldRoutes:'unchanged'});
 const payload=randomBytes(256*1024),gift=await create(payload),receiver=claim(),other=claim();
 assert.equal((await call('/gifts/'+gift.id+'/info',{token:claim()})).status,404);
 const results=await Promise.all([call('/gifts/'+gift.id+'/claim',{method:'POST',token:gift.readToken,body:{claimToken:receiver}}),call('/gifts/'+gift.id+'/claim',{method:'POST',token:gift.readToken,body:{claimToken:other}})]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);const actual=results[0].status===200?receiver:other;
 const bytes=Buffer.from(await(await call('/gifts/'+gift.id+'/data',{token:gift.readToken,claim:actual})).arrayBuffer());assert.deepEqual(bytes,payload);
 assert.equal((await call('/gifts/'+gift.id+'/finish',{method:'POST',token:gift.readToken,claim:actual,body:{outcome:'solved'}})).status,409);
 assert.equal((await call('/gifts/'+gift.id+'/ack',{method:'POST',token:gift.readToken,claim:actual,body:{sha256:hash(payload)}})).status,200);
 assert((await(await call('/gifts/'+gift.id+'/status',{token:gift.manageToken})).json()).downloadedAt);assert.equal((await stat(path.join(service.directory,gift.id+'.bin'))).size,payload.length,'Receipt must not delete the file');
 assert.equal((await call('/gifts/'+gift.id+'/data',{token:gift.readToken,claim:actual})).status,200,'Same recipient can retry after acknowledgement');
 assert.equal((await call('/gifts/'+gift.id+'/finish',{method:'POST',token:gift.readToken,claim:actual,body:{outcome:'solved'}})).status,200);await assert.rejects(()=>stat(path.join(service.directory,gift.id+'.bin')));assert.equal((await call('/gifts/'+gift.id+'/data',{token:gift.readToken,claim:actual})).status,410);
 const expiring=await create(payload);time+=GIFT_TTL_MS+1;await service.cleanup();await assert.rejects(()=>stat(path.join(service.directory,expiring.id+'.bin')));assert.equal((await call('/gifts/'+expiring.id+'/info',{token:expiring.readToken})).status,410);
 const interrupted=await create(payload);const receipt=claim();assert.equal((await call('/gifts/'+interrupted.id+'/claim',{method:'POST',token:interrupted.readToken,body:{claimToken:receipt}})).status,200);time+=600001;assert.equal((await call('/gifts/'+interrupted.id+'/claim',{method:'POST',token:interrupted.readToken,body:{claimToken:claim()}})).status,200,'Unacknowledged lease may be recovered');
 assert.equal((await call('/gifts',{method:'POST',body:{bytes:1,sha256:hash(payload)}})).status,400);assert.equal((await call('/gifts/'+interrupted.id+'/status',{token:interrupted.manageToken,origin:'https://evil.invalid'})).status,403);
 assert.equal((await call('/gifts/'+interrupted.id,{method:'DELETE',token:interrupted.manageToken})).status,200);await assert.rejects(()=>stat(path.join(service.directory,interrupted.id+'.bin')));
 const failed=await create(payload),failedClaim=claim();await call('/gifts/'+failed.id+'/claim',{method:'POST',token:failed.readToken,body:{claimToken:failedClaim}});await call('/gifts/'+failed.id+'/ack',{method:'POST',token:failed.readToken,claim:failedClaim,body:{sha256:hash(payload)}});assert.equal((await call('/gifts/'+failed.id+'/finish',{method:'POST',token:failed.readToken,claim:failedClaim,body:{outcome:'failed'}})).status,200);await assert.rejects(()=>stat(path.join(service.directory,failed.id+'.bin')));
 const stored=db.prepare('SELECT read_hash,manage_hash,claim_hash FROM gift_transfers WHERE id=?').get(gift.id);assert(!Object.values(stored).includes(gift.readToken));assert(!Object.values(stored).includes(gift.manageToken));
 console.log('Gift API: streamed upload/hash, single-recipient claim, durable acknowledgement without deletion, retry, solved/failed deletion, 72-hour expiry, recovery lease, CORS and old routes passed.');
}finally{await new Promise(resolve=>server.close(resolve));await service.close();db.close();const resolved=path.resolve(temp);assert(resolved.startsWith(path.resolve(os.tmpdir())+path.sep)&&path.basename(resolved).startsWith('porthub-gift-test-'));await rm(resolved,{recursive:true,force:true});}
