import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const folder=new URL('../games/galaxy-4/',import.meta.url),html=readFileSync(new URL('play.html',folder),'utf8').replace(/\r\n/g,'\n'),locales=JSON.parse(readFileSync(new URL('locales.json',folder),'utf8'));
test('Galaxy keeps 26 stages, seven worlds and real production WebGL',()=>{
 assert.deepEqual(Object.keys(locales).sort(),['en','fr','kk','ru']);
 for(const value of Object.values(locales)){assert.equal(value.names.length,26);assert.equal(value.zones.length,7);assert(value.title&&value.unavailable&&value.steer)}
 const types=html.match(/const types=(\[[^\n]+?\]),quota=26/);assert(types);assert.equal(JSON.parse(types[1]).length,26);
 assert(html.includes('const bounds=[0,2,6,10,16,21,24,26]'));assert(html.includes('stage=0;lap++'));
 assert(html.includes('new T.WebGLRenderer'));assert(!html.includes('galaxyTest'));assert(!html.includes('WebGLRenderer=class'));assert(!html.includes('window.requestAnimationFrame='));
 for(const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(script[1]));
});
test('Galaxy normalizes malformed and older progress without invalid scale values',()=>{
 const begin=html.indexOf('try{\n let save=JSON.parse(galaxyStore.galaxyJourney)'),end=html.indexOf('\nconst bounds=',begin);assert(begin>0&&end>begin);
 const normalize=value=>JSON.parse(JSON.stringify(runInNewContext('let stage=0,lap=1,eaten=0;const quota=26,types=Array(26);'+html.slice(begin,end)+';({stage,lap,eaten})',{galaxyStore:{galaxyJourney:value}})));
 for(const value of ['null','{bad','{"stage":999}','{"stage":2,"lap":null,"eaten":"bad"}']){
  const p=normalize(value);assert(Number.isFinite(p.stage));assert.equal(p.lap,1);assert.equal(p.eaten,0);
 }
 assert.deepEqual(normalize('{"stage":25,"lap":4,"eaten":9}'),{stage:25,lap:4,eaten:9});
});
