const { put, get } = require('@vercel/blob');
const validId = id => typeof id === 'string' && /^[a-f0-9]{24}$/.test(id);
const validPhotos = photos => Array.isArray(photos) && photos.length === 4 && photos.every(p => typeof p === 'string' && p.length <= 750000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p));
const path = (id, side) => `jchristmas/${id}/${side}.json`;
async function read(id, side) {
  const result = await get(path(id, side), { access: 'private', useCache: false });
  if (!result) return null;
  if (result.statusCode !== 200 || !result.stream) throw new Error('Storage read failed');
  return JSON.parse(await new Response(result.stream).text());
}
async function write(id, side, data) {
  await put(path(id, side), JSON.stringify(data), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
}
function body(req) { return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
function fail(res, error) { console.error("JChristmas storage:", error.name); return res.status(500).json({error: "Photo storage unavailable. Check Vercel function logs."}); }
module.exports = { validId, validPhotos, read, write, body, fail };

