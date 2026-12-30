import test from 'node:test';import assert from 'node:assert/strict';import {createServer} from 'node:http';import {createReefRooms} from '../workers/game-api/reef-rooms.mjs';
test('Reef signaling, CORS, bidirectional relay and polling preserve room isolation',async()=>{
 const service=createReefRooms({allowedOrigin:'https://porthub.fyi',maxRooms:2});
 const server=createServer((q,s)=>service.handle(q,s).then(handled=>{if(!handled)s.writeHead(404).end()}));
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+server.address().port+'/v1/reef/room/';
 const request=(id,key='',body,suffix='',origin='https://porthub.fyi')=>fetch(base+id+suffix,{method:body===undefined?'GET':'POST',headers:{origin,key,'content-type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(3000)});
 try{
  const a='a'.repeat(32),b='b'.repeat(32);assert.equal((await request(a,'',undefined,'','https://other.invalid')).status,403);
  const offer={type:'offer',sdp:'test-offer'},answer={type:'answer',sdp:'test-answer'};
  const key=await (await request(a,'',offer)).text();assert(key.length>20);assert.deepEqual(await (await request(a)).json(),offer);
  assert.equal((await request(a,'',answer)).status,200);assert.deepEqual(await (await request(a,key)).json(),answer);
  assert.equal((await request(b)).status,404);
  for(const [from,to,data] of [[key,'',{g:{wave:1},events:[]}],['',key,{i:2,t:0}]]){
   const stream=(await request(a,to,undefined,'?stream')).body.getReader();await stream.read();
   assert.equal((await request(a,from,data,'?send')).status,200);
   const packet=new TextDecoder().decode((await stream.read()).value);assert(packet.includes(JSON.stringify(data)));await stream.cancel();
  }
  const state={g:{wave:2},events:[]};await request(a,key,state,'?tick');assert.deepEqual(await (await request(a,'',[],'?tick')).json(),state);
  await request(a,'',[{i:3,t:1}],'?tick');const cmds=await (await request(a,key,state,'?tick')).json();assert(cmds.some(c=>c.i===3));
  assert.equal((await request(a,'',{g:{}},'?send')).status,400);
  assert.equal((await request(a,'',{type:'offer',sdp:'duplicate'})).status,409);
  assert.equal((await request(b,'',{type:'offer',sdp:'b'})).status,200);
  assert.equal((await request('c'.repeat(32),'',{type:'offer',sdp:'c'})).status,429);
 }finally{service.close();server.closeAllConnections();await new Promise(done=>server.close(done))}
});
