const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const original = Module._load;
let firebaseCalls=0;
let identity=null, profile=null;
Module._load=function(name,...args){
 if(name==='../lib/firebase')return {getFirebaseApp(){firebaseCalls++;return {};}};
 if(name==='firebase-admin/auth')return {getAuth:()=>({verifyIdToken:async()=>{if(!identity)throw Error('Invalid token');return identity;}})};
 if(name==='firebase-admin/firestore')return {getFirestore:()=>({collection:()=>({doc:()=>({get:async()=>({data:()=>profile})})})})};
 return original.call(this,name,...args);
};
let handler;
try{handler=require('../api/firebase-health');}finally{Module._load=original;}
function response(){
 return {headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(v){this.body=v;return this;},end(){return this;}};
}
test('anonymous request denied without contacting Firebase',async()=>{
 const res=response();await handler({method:'GET',headers:{}},res);
 assert.equal(res.statusCode,401);assert.deepEqual(res.body,{ok:false});assert.equal(firebaseCalls,0);
});
test('unsupported method rejected',async()=>{
 const res=response();await handler({method:'POST',headers:{}},res);assert.equal(res.statusCode,405);
});
test('CORS permits intended frontend and rejects other preflight origins',async()=>{
 const good=response(),bad=response();
 await handler({method:'OPTIONS',headers:{origin:'https://komarudingalasta.github.io'}},good);
 await handler({method:'OPTIONS',headers:{origin:'https://example.org'}},bad);
 assert.equal(good.statusCode,204);assert.equal(good.headers['Access-Control-Allow-Origin'],'https://komarudingalasta.github.io');
 assert.equal(bad.statusCode,403);assert.equal(bad.headers['Access-Control-Allow-Origin'],undefined);
});

test('invalid token rejected',async()=>{identity=null;const res=response();await handler({method:'GET',headers:{authorization:'Bearer test'}},res);assert.equal(res.statusCode,401);});
test('non-admin and inactive admin rejected',async()=>{identity={uid:'test'};for(const p of [{role:'guru',active:true},{role:'admin',active:false},undefined]){profile=p;const res=response();await handler({method:'GET',headers:{authorization:'Bearer test'}},res);assert.equal(res.statusCode,403);}});
test('active admin receives only health status',async()=>{identity={uid:'test'};profile={role:'admin',active:true};const res=response();await handler({method:'GET',headers:{authorization:'Bearer test'}},res);assert.equal(res.statusCode,200);assert.deepEqual(res.body,{ok:true,auth:'verified',firestore:'connected'});});
