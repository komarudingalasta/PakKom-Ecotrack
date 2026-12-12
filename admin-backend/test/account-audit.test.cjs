const test=require('node:test');
const assert=require('node:assert/strict');
const {auditTeacher}=require('../lib/account-audit');
const profile={role:'guru'};
test('invalid profiles never query auth',async()=>{
 const auth={getUser(){throw Error('unexpected call');}};
 for(const p of [null,{role:'admin'},{role:'siswa'}])assert.deepEqual(await auditTeacher(auth,p,'uid'),{status:'invalid-profile'});
 assert.deepEqual(await auditTeacher(auth,profile,''),{status:'invalid-profile'});
});
test('existing account states',async()=>{
 for(const [account,status] of [
 [{disabled:false,providerData:[{providerId:'password'}]},'present'],
 [{disabled:true,providerData:[]},'auth-disabled'],
 [{disabled:false,providerData:[]},'password-provider-missing']
 ])assert.deepEqual(await auditTeacher({getUser:async uid=>{assert.equal(uid,'uid');return account;}},profile,'uid'),{status});
});
test('missing account distinguished from service failure',async()=>{
 for(const [code,status] of [['auth/user-not-found','auth-missing'],['auth/internal-error','unverified']]){
 const auth={getUser:async()=>{throw Object.assign(Error('simulated'),{code});}};
 assert.deepEqual(await auditTeacher(auth,profile,'uid'),{status});
 }
});
