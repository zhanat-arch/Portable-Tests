import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../workers/game-api/worker.js';
const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../workers/game-api/schema.sql',import.meta.url),'utf8'));
function prepare(sql){const st=db.prepare(sql),bind=(...v)=>({first:()=>st.get(...v)??null,all:()=>({results:st.all(...v)}),run:()=>st.run(...v)});return {...bind(),bind};}
const env={ALLOWED_ORIGIN:'https://porthub.fyi',DB:{prepare,batch:xs=>{db.exec('BEGIN');try{const r=xs.map(s=>s.run());db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}}};
const digest=async x=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))).toString('hex');
for(const id of ['a','b','outsider']){db.prepare('INSERT INTO users VALUES(?,?,?,?,?,?,?)').run(id,id,id+'@test.invalid',id,'',1,1);db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(await digest(id),id,Date.now()+60000,1);}
db.prepare('INSERT INTO rooms VALUES(?,?,?,?,?,?)').run('room','Test','invite','a',1,1);for(const id of ['a','b'])db.prepare('INSERT INTO room_members VALUES(?,?,?,?)').run('room',id,id,1);
async function call(path,method='GET',body,token='a'){return worker.fetch(new Request('https://backend.porthub.fyi/v1'+path,{method,headers:{origin:env.ALLOWED_ORIGIN,'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);}
assert.equal((await call('/rooms','GET',null,'expired')).status,401);
assert.equal((await call('/rooms')).status,200);assert.equal((await call('/rooms/room/members','GET',null,'outsider')).status,404);const members=await (await call('/rooms/room/members')).json();assert.equal(members.members.length,2);assert.equal(members.room.ownerUserId,'a');
assert.equal((await call('/arcade/snake/best','PUT',{mode:'wrap',score:60})).status,200);
assert.equal((await call('/arcade/snake/best','PUT',{mode:'wrap',score:40})).status,200);
assert.equal((await call('/rooms/room/arcade-board?game=snake&mode=wrap','GET',null,'outsider')).status,404);
let board=await (await call('/rooms/room/arcade-board?game=snake&mode=wrap')).json();assert.equal(board.records[0].score,60);
for(const errors of [2,0,1])assert.equal((await call('/mosdoku/completions','POST',{level:40,mode:'lives',errors})).status,200);
const stats=await (await call('/mosdoku/stats?level=40&mode=lives','GET',null,null)).json();assert.deepEqual(stats,{players:1,perfect:1,bestMs:null,perfectBestMs:null});
assert.equal((await call('/mosdoku/completions','POST',{level:40,mode:'hardcore',errors:1})).status,400);
board=await (await call('/rooms/room/arcade-board?game=mosdoku&mode=lives')).json();assert.equal(board.records[0].score,1);
assert.equal((await call('/rooms/room?game=2048&mode=expand')).status,200);
for(const [token,elapsedMs,errors] of [['a',50000,2],['a',80000,0],['a',90000,1],['b',45000,0]])assert.equal((await call('/mosdoku/completions','POST',{level:40,mode:'lives',errors,elapsedMs},token)).status,200);
const timed=await (await call('/rooms/room/arcade-board?game=mosdoku&mode=lives&level=40')).json();assert.deepEqual(timed.records.map(x=>x.name),['b','a']);assert.equal(timed.records[0].score,45000);assert.equal(timed.records[1].score,50000);assert.equal(timed.records[1].errors,2);
const timedStats=await (await call('/mosdoku/stats?level=40&mode=lives','GET',null,null)).json();assert.equal(timedStats.players,2);assert.equal(timedStats.bestMs,45000);assert.equal(timedStats.perfectBestMs,45000);
assert.equal((await call('/mosdoku/completions','POST',{level:40,mode:'lives',errors:0,elapsedMs:-1})).status,400);
console.log('Shared rooms, membership isolation, best score, expired session, deduplicated Mosdoku completions, modes, and 2048 routes passed.');db.close();
