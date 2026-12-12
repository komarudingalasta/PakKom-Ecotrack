// Read-only diagnostic; no password or account mutations.
async function auditTeacher(auth, profile, uid) {
 if (!profile || profile.role !== 'guru' || !uid) return {status:'invalid-profile'};
 try {
  const account = await auth.getUser(uid);
  if (account.disabled) return {status:'auth-disabled'};
  if (!account.providerData.some(p=>p.providerId==='password')) return {status:'password-provider-missing'};
  return {status:'present'};
 } catch (error) {
  if (error.code==='auth/user-not-found') return {status:'auth-missing'};
  return {status:'unverified'};
 }
}
module.exports={auditTeacher};
