// Adapted from the owner's Reef-TD-PortHub src/server.js: RAM signaling/SSE.
// No static-file serving, persisted photos, account tables or extra listener.
import {randomUUID} from 'node:crypto';
export function createReefRooms({allowedOrigin='https://porthub.fyi',maxRooms=100,ttl=180000}={}){
 const rooms=new Map(),rates=new Map();
 const cleanup=setInterval(()=>{const now=Date.now();for(const [id,r] of rooms)if(now>r.until){r.host?.end();r.guest?.end();rooms.delete(id)}for(const [ip,r] of rates)if(now-r.at>60000)rates.delete(ip)},15000);cleanup.unref();
 const close=()=>{clearInterval(cleanup);for(const r of rooms.values()){r.host?.end();r.guest?.end()}rooms.clear()};
 async function handle(q,s){
  const url=new URL(q.url,'http://localhost');if(!url.pathname.startsWith('/v1/reef/'))return false;
  const end=(code,data='')=>{s.writeHead(code,{'cache-control':'no-store'});s.end(data);return true};
  s.setHeader('Vary','Origin');s.setHeader('X-Content-Type-Options','nosniff');
  if(q.headers.origin&&q.headers.origin!==allowedOrigin)return end(403);
  s.setHeader('Access-Control-Allow-Origin',allowedOrigin);s.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');s.setHeader('Access-Control-Allow-Headers','content-type,key');
  if(q.method==='OPTIONS')return end(204);
  if(url.pathname==='/v1/reef/health')return end(200,'{"ok":true,"service":"reef-rooms"}');
  if(!/^\/v1\/reef\/room\/[a-f0-9]{32}$/.test(url.pathname))return end(404);
  const id=url.pathname,now=Date.now(),ip=String(q.headers['cf-connecting-ip']||q.socket.remoteAddress);
  let budget=rates.get(ip);if(!budget||now-budget.at>60000){budget={at:now,requests:0,creates:0};rates.set(ip,budget)}
  if(++budget.requests>12000)return end(429);
  let r=rooms.get(id);if(r&&r.until<now){r.host?.end();r.guest?.end();rooms.delete(id);r=null}
  const host=r&&q.headers.key===r.key,role=host?'host':'guest';
  if(r&&url.searchParams.has('stream')&&q.method==='GET'){
   r[role]?.end();r[role]=s;
   s.writeHead(200,{'Content-Type':'text/event-stream','X-Accel-Buffering':'no','Cache-Control':'no-store, no-transform'});s.write(': ready\n\n');
   const beat=setInterval(()=>{if(!s.destroyed)s.write(': keepalive\n\n')},15000);beat.unref();
   s.on('close',()=>{clearInterval(beat);if(r[role]===s)delete r[role]});return true;
  }
  if(q.method==='GET')return r?end(200,host?r.answer:r.offer):end(404);
  if(q.method!=='POST'||q.headers['content-type']?.split(';')[0]!=='application/json')return end(400);
  let body='';try{
   for await(const chunk of q){body+=chunk;if(Buffer.byteLength(body)>64000)return end(413)}
   if(r&&(url.searchParams.has('send')||url.searchParams.has('tick'))){
    if(body){const parsed=JSON.parse(body);
     if(host){if(!parsed||typeof parsed!=='object'||!parsed.g)return end(400);r.latest=body}
     else{const cmds=url.searchParams.has('tick')?parsed:[parsed];if(!Array.isArray(cmds)||cmds.length>10)return end(400);for(const cmd of cmds){if(!cmd||typeof cmd!=='object'||!Number.isInteger(cmd.i)||JSON.stringify(cmd).length>1024)return end(400);if(r.commands.length>=100)r.commands.shift();r.commands.push(cmd)}}
    }
    r.until=Date.now()+ttl;
    if(url.searchParams.has('tick'))return end(200,host?JSON.stringify(r.commands.splice(0,100)):r.latest);
    const out=host?r.guest:r.host;if(out&&!out.writableNeedDrain)out.write('data: '+body+'\n\n');
    return end(200);
   }
   const {type,sdp}=JSON.parse(body);if(typeof sdp!=='string'||sdp.length>60000)return end(400);
   if(type==='offer'&&!r){
    if(rooms.size>=maxRooms||++budget.creates>20)return end(429);
    const key=randomUUID();rooms.set(id,{key,offer:body,answer:'',until:now+ttl,latest:'',commands:[]});return end(200,key);
   }
   if(type==='answer'&&r&&!host&&!r.answer){r.answer=body;return end(200)}
   return end(409);
  }catch{return end(400)}
 }
 return {handle,close};
}
