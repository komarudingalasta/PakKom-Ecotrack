const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const original = Module._load;
let firebaseCalls=0;
Module._load=function(name,...args){
 if(name==='../lib/firebase')return {getFirebaseApp(){firebaseCalls++;throw Error('Unexpected Firebase call');}};
 if(name==='firebase-admin/auth'||name==='firebase-admin/firestore')return {};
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
