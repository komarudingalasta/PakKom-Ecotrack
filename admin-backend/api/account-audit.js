const {auditTeacher}=require('../lib/account-audit');
const {getFirebaseApp}=require('../lib/firebase');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore}=require('firebase-admin/firestore');
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Vary','Origin');
 const origin=req.headers.origin;
 if(origin==='https://komarudingalasta.github.io'){
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Authorization');
 }
 if(req.method==='OPTIONS')return res.status(origin==='https://komarudingalasta.github.io'?204:403).end();
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({ok:false});}
 const match=/^Bearer (\S+)$/.exec(req.headers.authorization||'');
 if(!match)return res.status(401).json({ok:false});
 try{
 const app=getFirebaseApp();
 let identity;
 try{identity=await getAuth(app).verifyIdToken(match[1],true);}catch{return res.status(401).json({ok:false});}
 const profile=await getFirestore(app).collection('users').doc(identity.uid).get();
 const data=profile.data();
 if(!data||data.role!=='admin'||data.active!==true)return res.status(403).json({ok:false});
 const uid=req.query?.uid;
 if(typeof uid!=='string'||!uid.length||uid.length>128||uid.includes('/'))return res.status(400).json({ok:false});
 const target=(await getFirestore(app).collection('users').doc(uid).get()).data();
 if(!target||target.role!=='guru')return res.status(404).json({ok:false});
 const result=await auditTeacher(getAuth(app),target,uid);
 return res.status(200).json({ok:true,status:result.status});
 }catch{return res.status(503).json({ok:false,error:'Service unavailable'});}
};
