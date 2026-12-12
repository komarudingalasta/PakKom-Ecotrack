const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('main.js','utf8');
const code=source.slice(source.indexOf('async function deleteTeacherAccount(uid){'),source.indexOf('function renderPendingApprovals'));
function fixture(role='admin',targetRole='guru',persist=true){
 let writes=0,audits=0,active=true;
 const ctx={state:{profile:{role}},auth:{currentUser:{uid:'admin-test'}},window:{masterUsers:[{uid:'teacher-test',role:'guru',name:'Test'}]},confirm:()=>true,toast:()=>{},console:{error:()=>{}},db:{},doc:(_db,_collection,id)=>id,getDoc:async()=>({exists:()=>true,data:()=>({role:targetRole,active})}),setDoc:async()=>{writes++;if(persist)active=false;},addAdminAudit:async()=>{audits++;},master:async()=>{}};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 return {run:()=>ctx.deleteTeacherAccount('teacher-test'),counts:()=>[writes,audits]};
}
test('non-admin cannot deactivate teacher',async()=>{const f=fixture('guru');await f.run();assert.deepEqual(f.counts(),[0,0]);});
test('changed target role prevents write',async()=>{const f=fixture('admin','admin');await f.run();assert.deepEqual(f.counts(),[0,0]);});
test('verified deactivation records audit',async()=>{const f=fixture();await f.run();assert.deepEqual(f.counts(),[1,1]);});
test('unverified deactivation does not record success audit',async()=>{const f=fixture('admin','guru',false);await f.run();assert.deepEqual(f.counts(),[1,0]);});
