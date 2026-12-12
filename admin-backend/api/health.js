module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ok:false}); }
  return res.status(200).json({ok:true, service:'ecotrack-admin', version:'1.1.0-dev', mode:'health-only'});
};
