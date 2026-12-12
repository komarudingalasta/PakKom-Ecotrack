const test=require('node:test');
const assert=require('node:assert/strict');
const Module=require('node:module');
const original=Module._load;
let admin={role:'admin',active:true},target={role:'guru'},calls=0;
Module._load=function(name,...args){
 if(name==='../lib/firebase')return {getFirebaseApp:()=>({})};
 if(name==='firebase-admin/auth')return {getAuth:()=>({verifyIdToken:async t=>{if(t!=='valid')throw Error('invalid');return {uid:'admin'};},getUser:async()=>{calls++;return {disabled:false,providerData:[{providerId:'password'}]};}})};
 if(name==='firebase-admin/firestore')return {getFirestore:()=>({collection:()=>({doc:uid=>({get:async()=>({data:()=>uid==='admin'?admin:target})})})})};
 return original.call(this,name,...args);
};
let handler;try{handler=require('../api/account-audit');}finally{Module._load=original;}
async function request(token,uid){
 const res={setHeader(){},status(n){this.code=n;return this;},json(v){this.body=v;return this;}};
 await handler({method:'GET',headers:token?{authorization:'Bearer '+token}:{},query:{uid}},res);return res;
}
test('reject unauthorized and invalid targets without querying target auth',async()=>{
 assert.equal((await request(null,'teacher')).code,401);
 assert.equal((await request('bad','teacher')).code,401);
 admin={role:'guru',active:true};assert.equal((await request('valid','teacher')).code,403);
 admin={role:'admin',active:true};assert.equal((await request('valid','a/b')).code,400);
 target={role:'siswa'};assert.equal((await request('valid','teacher')).code,404);
 assert.equal(calls,0);
});
test('active admin receives only diagnostic status',async()=>{
 admin={role:'admin',active:true};target={role:'guru'};
 const res=await request('valid','teacher');assert.equal(res.code,200);assert.deepEqual(res.body,{ok:true,status:'present'});assert.equal(calls,1);
});
