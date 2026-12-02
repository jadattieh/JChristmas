const crypto = require('node:crypto');
const storage = require('../lib/storage');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  try {
    const id = crypto.randomBytes(12).toString('hex');
    const owner = crypto.randomBytes(24).toString('hex');
    const data = storage.body(req);
    if (!storage.validPhotos(data?.photos)) return res.status(400).json({error:'Four photos required'});
    await storage.write(id, 'left', {photos:data.photos, owner});
    return res.status(201).json({id, owner});
  } catch (e) { return storage.fail(res,e); }
};
