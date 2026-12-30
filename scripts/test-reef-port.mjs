import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../games/reef-td/',import.meta.url);
const html=readFileSync(new URL('play.html',root),'utf8');
const dictionaries=JSON.parse(readFileSync(new URL('locales-kk-fr.json',root),'utf8'));
const stories=JSON.parse(readFileSync(new URL('story-kk-fr.json',root),'utf8'));
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const original=scripts.find(s=>s.startsWith('const translations = '));
const translations=runInNewContext(original+';translations');
const additions=scripts.find(s=>s.startsWith('Object.assign(translations,'));
runInNewContext(additions.split("const languageKey=")[0],{translations});
const params=s=>[...s.matchAll(/\{\w+\}/g)].map(m=>m[0]).sort();
test('all game labels and substitution parameters exist in all four languages',()=>{
 const expected=Object.keys(translations.en).sort();assert.equal(expected.length,319);
 for(const lang of ['ru','kk','en','fr']){
  assert.deepEqual(Object.keys(translations[lang]).sort(),expected);
  for(const key of expected){
   assert.equal(typeof translations[lang][key],'string');assert(translations[lang][key].trim());
   assert.deepEqual(params(translations[lang][key]),params(translations.en[key]),lang+': '+key);
  }
 }
 for(const lang of ['kk','fr'])assert.deepEqual(JSON.parse(JSON.stringify(translations[lang])),dictionaries[lang]);
});
test('localized long help is bundled in the game and has complete navigation',()=>{
 for(const lang of ['kk','fr']){
  const story=stories[lang];assert.equal(story.chapters.length,7);assert.equal(story.captions.length,2);
  for(const key of ['intro','why','more','contents','title','lead'])assert(story[key]?.trim());
  for(const chapter of story.chapters)assert(chapter.length>=2&&chapter.every(x=>typeof x==='string'&&x.trim()));
  assert(html.includes(JSON.stringify(story)),'Embedded story matches authoring source');
 }
});
test('saved progress tolerates null, malformed JSON and an invalid resumed map',()=>{
 const read=html.slice(html.indexOf('const readProgress='),html.indexOf('\nconst progress=readProgress()'));
 const load=value=>JSON.parse(JSON.stringify(runInNewContext(read+';readProgress()', {reefStore:{reefProgress:value}})));
 for(const value of ['null','[]','{bad','42','{"stars":null,"losses":null}']){
  const p=load(value);assert.equal(p.unlocked,1);assert.deepEqual(p.stars,{});assert.deepEqual(p.losses,{});
 }
 const valid=load('{"unlocked":3,"stars":{"1":2},"run":{"stage":9,"seed":8243,"mode":2}}');
 assert.equal(valid.unlocked,3);assert.equal(valid.stars['1'],2);assert.equal(valid.run.stage,9);
 for(const mode of [-1,0,9,100])assert(!load(JSON.stringify({run:{stage:2,seed:8243,mode}})).run);
});
