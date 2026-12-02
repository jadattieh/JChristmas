const storage = require('../../lib/storage');
module.exports = async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  const id = req.query.id;
  if (!storage.validId(id)) return res.status(400).json({error:'Invalid invitation'});
  try {
    const left = await storage.read(id,'left');
    if (!left) return res.status(404).json({error:'Invitation not found'});
    if (req.method === 'POST') {
      const data = storage.body(req);
      if (!['left','right'].includes(data?.side) || !storage.validPhotos(data.photos)) return res.status(400).json({error:'Invalid photos'});
      if (data.side === 'left' && data.owner !== left.owner) return res.status(403).json({error:'Only the creator can edit the left photos'});
      await storage.write(id,data.side,{photos:data.photos,...(data.side === 'left' ? {owner:left.owner}: {})});
      return res.json({ok:true});
    }
    if (req.method !== 'GET') return res.status(405).json({error:'Method not allowed'});
    const right = await storage.read(id,'right');
    return res.json({left:left.photos,right:right?.photos || []});
  } catch(e) { return storage.fail(res,e); }
};
