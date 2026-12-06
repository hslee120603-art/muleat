// GET /api/geocode?q=강남역 → { lat, lng, label }
const { kakao, fail } = require("./_kakao");
module.exports = async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 40);
  if (!q) return res.status(400).json({ error: "q_required" });
  try {
    const d = await kakao("/v2/local/search/keyword.json", { query: q, size: 1 });
    const p = d.documents && d.documents[0];
    if (!p) return res.status(404).json({ error: "not_found" });
    res.setHeader("Cache-Control", "s-maxage=86400");
    res.json({ lat: Number(p.y), lng: Number(p.x), label: p.place_name });
  } catch (e) { fail(res, e); }
};
