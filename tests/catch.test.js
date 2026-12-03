import test from 'node:test';
import assert from 'node:assert/strict';
import {readCollection,nextEncounter,throwHits} from '../src/catch-logic.js';
test('collection tolerates missing/corrupt storage and rejects foreign IDs',()=>{
 for(const s of [null,'nope','{}','42'])assert.deepEqual(readCollection(s),[]);
 assert.deepEqual(readCollection('["riolu","gible","riolu","mew",3]'),['riolu','gible']);
});
test('encounters complete the collection before offering repeats',()=>{
 for(const n of [0,.5,.99])assert.equal(nextEncounter(['riolu','gible'],()=>n).id,'eevee');
 assert.equal(nextEncounter(['riolu','gible','eevee'],()=>0).id,'riolu');
});
test('throw geometry accepts aimed upward throws and direct hits, but rejects misses',()=>{
 const rect={left:100,right:200,top:30,bottom:130},start={x:150,y:250};
 assert.equal(throwHits(start,{x:150,y:180},rect),true);
 assert.equal(throwHits(start,{x:110,y:100},rect),true);
 assert.equal(throwHits(start,{x:250,y:180},rect),false);
 assert.equal(throwHits(start,{x:150,y:280},rect),false);
 assert.equal(throwHits(start,start,rect),false);
});
