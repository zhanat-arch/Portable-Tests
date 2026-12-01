import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const preamble=read('mosdoku.source.js').split('/* Puzzle data')[0];
const {puzzle,bank}=vm.runInNewContext(preamble+';({puzzle:mosdokuPuzzle,bank:CAT_PUZZLES})');
function solve(regions){let count=0;function walk(row,cols,areas,previous){if(row===9){count++;return;}for(let c=0;c<9&&count<2;c++){const area=regions[row*9+c];if(cols&(1<<c)||areas&(1<<area)||(row&&Math.abs(c-previous)<=1))continue;walk(row+1,cols|(1<<c),areas|(1<<area),c);}}walk(0,0,0,-2);return count;}
for(const index of [...bank.keys(),36,39,99,9999]){const p=puzzle(index);assert.equal(solve(p.regions),1);for(let area=0;area<9;area++){const queue=[p.regions.indexOf(area)],seen=new Set(queue);for(const i of queue)for(const j of [i-9,i+9,...(i%9?[i-1]:[]),...(i%9<8?[i+1]:[])])if(j>=0&&j<81&&p.regions[j]===area&&!seen.has(j)){seen.add(j);queue.push(j);}assert.equal(seen.size,p.regions.filter(x=>x===area).length);}}
// The first three must have a complete chain of forced-cell deductions, with no lookahead.
for(const p of bank.slice(0,3)){const remaining=new Set(Array.from({length:81},(_,i)=>i));let placed=0;while(placed<9){let forced=-1;for(let family=0;family<3&&forced<0;family++)for(let group=0;group<9;group++){const candidates=[...remaining].filter(i=>(family===0?Math.floor(i/9):family===1?i%9:p.regions[i])===group);if(candidates.length===1){forced=candidates[0];break;}}assert.notEqual(forced,-1,'Easy board unexpectedly needs lookahead');placed++;for(const i of remaining)if(Math.floor(i/9)===Math.floor(forced/9)||i%9===forced%9||p.regions[i]===p.regions[forced]||(Math.abs(Math.floor(i/9)-Math.floor(forced/9))<=1&&Math.abs(i%9-forced%9)<=1))remaining.delete(i);}}
const builder=read('mosdoku-builder.source.js');
const cryptoSource=builder.slice(builder.indexOf('async function rewardKey'),builder.indexOf('function orderedDraft'));
const {seal,open}=vm.runInNewContext(cryptoSource+';({seal:sealPhoto,open:openPhoto})',{crypto:webcrypto,TextEncoder,Blob,Uint8Array,MOSDOKU_MAX_LEVELS:10000,mosdokuPuzzle:puzzle});
const bytes=new Uint8Array([255,216,255,1,2,3,4]),sealed=await seal({data:new Blob([bytes]),ratio:9/16},39);
assert.notDeepEqual(new Uint8Array(await sealed.data.arrayBuffer()),bytes);assert.deepEqual(new Uint8Array(await (await open(sealed)).data.arrayBuffer()),bytes);
const tampered=new Uint8Array(await sealed.data.arrayBuffer());tampered[0]^=1;await assert.rejects(()=>open({...sealed,data:new Blob([tampered])}));
const zip=vm.runInNewContext(read('mosdoku-archives.source.js')+';MOSDOKU_ARCHIVES',{TextEncoder,TextDecoder,Blob,DecompressionStream});
const archive=zip.write([{name:'1/1.bin',data:new Uint8Array(await sealed.data.arrayBuffer())},{name:'mosdoku.json',data:new TextEncoder().encode('{"version":2}')}]);
assert((await zip.read(archive)).has('1/1.bin'));
console.log('Mosdoku: unique/connected boards, easy human deduction chains, encrypted photo round trip/tampering and ZIP v2 passed.');
