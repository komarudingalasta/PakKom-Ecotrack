const {getFirebaseApp}=require('../lib/firebase');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore}=require('firebase-admin/firestore');
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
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
 return res.status(200).json({ok:true,auth:'verified',firestore:'connected'});
 }catch{return res.status(503).json({ok:false,error:'Service unavailable'});}
};
