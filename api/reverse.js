// GET /api/reverse?lat=..&lng=.. → { label: "서초구 서초동" }
const { kakao, fail } = require("./_kakao");
module.exports = async (req, res) => {
  const lat = Number(req.query.lat), lng = Number(req.query.lng);
  if (!isFinite(lat) || !isFinite(lng)) return res.status(400).json({ error: "bad_request" });
  try {
    const d = await kakao("/v2/local/geo/coord2regioncode.json", { x: lng, y: lat });
    const docs = d.documents || [];
    const r = docs.find(x => x.region_type === "H") || docs[0];
    if (!r) return res.status(404).json({ error: "not_found" });
    const label = [r.region_2depth_name, r.region_3depth_name].filter(Boolean).join(" ") || r.address_name;
    res.setHeader("Cache-Control", "s-maxage=86400");
    res.json({ label, full: r.address_name });
  } catch (e) { fail(res, e); }
};
