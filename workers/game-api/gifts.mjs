// PortHub private gift delivery. Files are opaque browser-encrypted bytes.
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {mkdir,open,rename,unlink,statfs,readdir,stat,readFile,writeFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import path from 'node:path';

export const GIFT_TTL_MS=3*24*60*60*1000;
export const GIFT_MAX_BYTES=20*1024*1024;
const LEASE_MS=10*60*1000,DAY_MS=24*60*60*1000;
const hash=value=>createHash('sha256').update(value).digest('hex');
const token=()=>randomBytes(32).toString('base64url');
const goodToken=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{43}$/.test(value);
const equal=(raw,digest)=>goodToken(raw)&&typeof digest==='string'&&digest.length===64&&timingSafeEqual(Buffer.from(hash(raw),'hex'),Buffer.from(digest,'hex'));
const schema=`
CREATE TABLE IF NOT EXISTS gift_transfers (
 id TEXT PRIMARY KEY,read_hash TEXT NOT NULL,manage_hash TEXT NOT NULL,owner_user_id TEXT,
 bytes INTEGER NOT NULL,sha256 TEXT NOT NULL,state TEXT NOT NULL,
 created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,
 claim_hash TEXT,claim_until INTEGER,downloaded_at INTEGER,finished_at INTEGER
);
CREATE INDEX IF NOT EXISTS gift_transfers_expiry ON gift_transfers(expires_at,state);
CREATE TABLE IF NOT EXISTS gift_upload_events(ip_hash TEXT NOT NULL,created_at INTEGER NOT NULL,bytes INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS gift_upload_events_ip ON gift_upload_events(ip_hash,created_at);
`;

export async function createGiftService({db,directory,allowedOrigin='https://porthub.fyi',now=Date.now,maxBytes=GIFT_MAX_BYTES,maxStorageBytes=512*1024*1024,dailyUploads=20,minFreeBytes=256*1024*1024,cleanupEveryMs=60000}={}){
 if(!db||!path.isAbsolute(directory||''))throw Error('gift_configuration');
 const root=path.resolve(directory);await mkdir(root,{recursive:true,mode:0o700});
 db.exec(schema);
 const saltFile=path.join(root,'.quota-salt');let quotaSalt;
 try{quotaSalt=await readFile(saltFile);}catch(error){if(error.code!=='ENOENT')throw error;quotaSalt=randomBytes(32);try{await writeFile(saltFile,quotaSalt,{flag:'wx',mode:0o600});}catch(other){if(other.code!=='EEXIST')throw other;quotaSalt=await readFile(saltFile);}}
 const filename=(id,suffix='.bin')=>{if(!/^[A-Za-z0-9_-]{32}$/.test(id))throw Error('gift_id');return path.join(root,id+suffix);};
 const row=id=>db.prepare('SELECT * FROM gift_transfers WHERE id=?').get(id);
 const bearer=req=>String(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
 const fail=(status,code)=>{const error=Error(code);error.status=status;throw error;};
 const json=(res,status,data)=>{if(res.destroyed||res.writableEnded)return;res.writeHead(status,{'content-type':'application/json;charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(data));};
 const remove=async file=>{try{await unlink(file);}catch(error){if(error.code!=='ENOENT')throw error;}};
 async function smallBody(req){let size=0;const chunks=[];for await(const chunk of req.iterator({destroyOnReturn:false})){size+=chunk.length;if(size>2048)fail(413,'body_too_large');chunks.push(chunk);}try{return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');}catch{fail(400,'invalid_body');}}
 async function destroyGift(gift,state){db.prepare('UPDATE gift_transfers SET state=?,finished_at=COALESCE(finished_at,?),updated_at=? WHERE id=?').run(state,now(),now(),gift.id);await remove(filename(gift.id));}
 async function cleanup(){
  const time=now();const expired=db.prepare("SELECT * FROM gift_transfers WHERE (expires_at<=? AND state IN ('ready','reserved','uploading')) OR (state IN ('reserved','uploading') AND updated_at<=?) OR state IN ('solved','failed','deleted','expired')").all(time,time-LEASE_MS);
  for(const gift of expired){if(['ready','reserved','uploading'].includes(gift.state))await destroyGift(gift,'expired');else await remove(filename(gift.id));}
  // Temp files are created only here and never contain user-supplied filenames.
  for(const name of await readdir(root)){if(!/^[A-Za-z0-9_-]{32}\.upload-[a-f0-9]{16}$/.test(name))continue;const file=path.join(root,name),info=await stat(file).catch(()=>null);if(info&&info.mtimeMs<time-LEASE_MS)await remove(file);}
  db.prepare("DELETE FROM gift_transfers WHERE expires_at<? AND state IN ('solved','failed','deleted','expired')").run(time-DAY_MS);
  db.prepare('DELETE FROM gift_upload_events WHERE created_at<?').run(time-DAY_MS);
 }
 let cleaning=null;
 const clean=()=>cleaning||(cleaning=cleanup().finally(()=>{cleaning=null;}));
 await clean();const interval=cleanupEveryMs?setInterval(()=>{clean().catch(error=>console.error('gift_cleanup',error.name));},cleanupEveryMs):null;interval?.unref();
 async function owner(req,gift){if(equal(bearer(req),gift.manage_hash))return true;if(!gift.owner_user_id)return false;const user=db.prepare('SELECT user_id FROM sessions WHERE token_hash=? AND expires_at>?').get(hash(bearer(req)),now());return user?.user_id===gift.owner_user_id;}
 async function handle(req,res){
  const url=new URL(req.url,'http://localhost');if(!/^\/v1\/gifts(?:\/|$)/.test(url.pathname))return false;
  const origin=req.headers.origin;if(origin&&origin!==allowedOrigin&&!/^http:\/\/(localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin)){json(res,403,{error:'origin'});return true;}
  res.setHeader('access-control-allow-origin',origin||allowedOrigin);res.setHeader('vary','Origin');res.setHeader('access-control-allow-headers','authorization,content-type,x-gift-claim');res.setHeader('access-control-allow-methods','GET,POST,PUT,DELETE,OPTIONS');res.setHeader('cache-control','no-store');res.setHeader('x-content-type-options','nosniff');
  if(req.method==='OPTIONS'){res.writeHead(204);res.end();return true;}
  try{
   const parts=url.pathname.split('/').filter(Boolean),id=parts[2],action=parts[3];
   if(parts.length===2&&req.method==='POST'){
    const input=await smallBody(req),bytes=input.bytes,digest=input.sha256;
    if(!Number.isSafeInteger(bytes)||bytes<29||bytes>maxBytes||typeof digest!=='string'||!/^[a-f0-9]{64}$/.test(digest))fail(400,'invalid_upload');
    await clean();const disk=await statfs(root);if(Number(disk.bavail)*Number(disk.bsize)<bytes+minFreeBytes)fail(507,'storage_full');
    const ip=String(req.headers['cf-connecting-ip']||req.socket.remoteAddress||'unknown'),ipHash=hash(Buffer.concat([quotaSalt,Buffer.from(ip)]));
    const count=db.prepare('SELECT COUNT(*) n FROM gift_upload_events WHERE ip_hash=? AND created_at>?').get(ipHash,now()-DAY_MS).n;
    const storage=db.prepare("SELECT COALESCE(SUM(bytes),0) n,COUNT(*) objects FROM gift_transfers WHERE state IN ('ready','reserved','uploading')").get();
    if(count>=dailyUploads)fail(429,'upload_limit');if(storage.n+bytes>maxStorageBytes||storage.objects>=1000)fail(507,'storage_full');
    const manageToken=token(),readToken=token(),giftId=randomBytes(24).toString('base64url'),time=now();let ownerId=null;
    if(bearer(req)){const session=db.prepare('SELECT user_id FROM sessions WHERE token_hash=? AND expires_at>?').get(hash(bearer(req)),time);ownerId=session?.user_id||null;}
    db.exec('BEGIN IMMEDIATE');try{db.prepare('INSERT INTO gift_transfers(id,read_hash,manage_hash,owner_user_id,bytes,sha256,state,created_at,expires_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run(giftId,hash(readToken),hash(manageToken),ownerId,bytes,digest,'reserved',time,time+GIFT_TTL_MS,time);db.prepare('INSERT INTO gift_upload_events VALUES(?,?,?)').run(ipHash,time,bytes);db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}
    json(res,201,{id:giftId,readToken,manageToken,expiresAt:time+GIFT_TTL_MS,maxBytes});return true;
   }
   if(!id||!/^[A-Za-z0-9_-]{32}$/.test(id)||parts.length>4)fail(404,'not_found');
   let gift=row(id);if(!gift)fail(404,'not_found');
   const manager=(req.method==='DELETE'||action==='status')?await owner(req,gift):false;
   if(action==='status'&&req.method==='GET'){
    if(!manager)fail(404,'not_found');if(gift.expires_at<=now()&&['ready','reserved','uploading'].includes(gift.state)){await destroyGift(gift,'expired');gift=row(id);}
    json(res,200,{id,state:gift.state,bytes:gift.bytes,expiresAt:gift.expires_at,downloadedAt:gift.downloaded_at||null,finishedAt:gift.finished_at||null});return true;
   }
   if(req.method==='DELETE'&&parts.length===3){if(!manager)fail(404,'not_found');await destroyGift(gift,'deleted');json(res,200,{ok:true});return true;}
   if(!(action==='data'&&req.method==='PUT')&&!equal(bearer(req),gift.read_hash))fail(404,'not_found');
   if(action==='data'&&req.method==='PUT'&&!equal(bearer(req),gift.manage_hash))fail(404,'not_found');
   if(gift.expires_at<=now()){if(['ready','reserved','uploading'].includes(gift.state))await destroyGift(gift,'expired');fail(410,'expired');}
   if(action==='data'&&req.method==='PUT'){
    if(!equal(bearer(req),gift.manage_hash))fail(404,'not_found');
    if(gift.state==='ready'){json(res,200,{ok:true});return true;}
    const locked=db.prepare("UPDATE gift_transfers SET state='uploading',updated_at=? WHERE id=? AND state='reserved'").run(now(),id);if(locked.changes!==1)fail(409,'upload_busy');
    const temp=filename(id,'.upload-'+randomBytes(8).toString('hex'));let file;
    try{file=await open(temp,'wx',0o600);let bytes=0;const digest=createHash('sha256');for await(const chunk of req.iterator({destroyOnReturn:false})){bytes+=chunk.length;if(bytes>gift.bytes||bytes>maxBytes)fail(413,'body_too_large');digest.update(chunk);await file.writeFile(chunk);}await file.sync();await file.close();file=null;if(bytes!==gift.bytes||digest.digest('hex')!==gift.sha256)fail(400,'upload_checksum');
     gift=row(id);if(!gift||gift.state!=='uploading'||gift.expires_at<=now())fail(410,'expired');await rename(temp,filename(id));const committed=db.prepare("UPDATE gift_transfers SET state='ready',updated_at=? WHERE id=? AND state='uploading'").run(now(),id);if(committed.changes!==1){await remove(filename(id));fail(410,'expired');}json(res,200,{ok:true});
    }catch(error){await file?.close().catch(()=>{});await remove(temp);db.prepare("UPDATE gift_transfers SET state='reserved',updated_at=? WHERE id=? AND state='uploading'").run(now(),id);throw error;}return true;
   }
   if(!equal(bearer(req),gift.read_hash))fail(404,'not_found');
   if(gift.state!=='ready')fail(['solved','failed','deleted','expired'].includes(gift.state)?410:409,gift.state==='reserved'||gift.state==='uploading'?'not_ready':'finished');
   if(action==='info'&&req.method==='GET'){json(res,200,{id,bytes:gift.bytes,sha256:gift.sha256,expiresAt:gift.expires_at});return true;}
   if(action==='claim'&&req.method==='POST'){
    const {claimToken}=await smallBody(req);if(!goodToken(claimToken))fail(400,'invalid_claim');const claimHash=hash(claimToken),time=now();
    const updated=db.prepare("UPDATE gift_transfers SET claim_hash=?,claim_until=?,updated_at=? WHERE id=? AND state='ready' AND expires_at>? AND (claim_hash IS NULL OR claim_hash=? OR (downloaded_at IS NULL AND claim_until<?))").run(claimHash,time+LEASE_MS,time,id,time,claimHash,time);
    if(updated.changes!==1)fail(409,'already_claimed');json(res,200,{id,bytes:gift.bytes,sha256:gift.sha256,expiresAt:gift.expires_at});return true;
   }
   const claimToken=req.headers['x-gift-claim'];if(!equal(claimToken,gift.claim_hash))fail(409,'claim_required');
   if(action==='data'&&req.method==='GET'){
    res.writeHead(200,{'content-type':'application/octet-stream','content-length':gift.bytes,'cache-control':'no-store, no-transform'});try{await pipeline(createReadStream(filename(id)),res);}catch(error){if(!res.destroyed)throw error;}return true;
   }
   if(action==='ack'&&req.method==='POST'){
    const input=await smallBody(req);if(input.sha256!==gift.sha256)fail(400,'download_checksum');db.prepare('UPDATE gift_transfers SET downloaded_at=COALESCE(downloaded_at,?),updated_at=? WHERE id=?').run(now(),now(),id);json(res,200,{ok:true});return true;
   }
   if(action==='finish'&&req.method==='POST'){
    const {outcome}=await smallBody(req);if(!['solved','failed'].includes(outcome))fail(400,'invalid_outcome');if(!gift.downloaded_at)fail(409,'download_not_confirmed');await destroyGift(gift,outcome);json(res,200,{ok:true});return true;
   }
   fail(404,'not_found');
  }catch(error){if(res.headersSent){res.destroy();return true;}if(!req.complete)res.setHeader('connection','close');json(res,error.status||500,{error:error.status?error.message:'server_error'});if(!error.status)console.error('gift_request',error.name);}
  return true;
 }
 return {handle,cleanup:clean,async close(){if(interval)clearInterval(interval);await cleaning;},directory:root};
}
