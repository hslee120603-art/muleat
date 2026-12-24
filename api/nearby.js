// POST /api/nearby { lat, lng, menus: [...], radius } → { results: { 메뉴: { count, nearest } } }
// 메뉴마다 반경 안의 음식점(FD6)을 키워드로 찾아 개수와 가장 가까운 곳을 돌려준다.
const { kakao, fail } = require("./_kakao");

// "유명 짬뽕집", "인도 커리 전문점" 같은 이름을 검색어로 다듬는다
function keyword(menu) {
  if (/편의점/.test(menu)) return null;            // 편의점은 음식점 분류가 아니라 검색하지 않는다
  let k = menu.split("+")[0].replace(/(원조|유명|단골|수제|신상|1인|오늘의)\s*/g, "").trim();
  let prev;
  do { prev = k; k = k.replace(/\s*(전문점|레스토랑|음식점|정식|세트|런치|맛집|집|요리|카페)$/, "").trim(); } while (k !== prev);
  return k || menu;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const lat = Number(body.lat), lng = Number(body.lng);
  const radius = Math.min(Math.max(Number(body.radius) || 300, 100), 2000);
  const menus = Array.isArray(body.menus) ? body.menus.map(String).slice(0, 30) : [];
  if (!isFinite(lat) || !isFinite(lng) || !menus.length) return res.status(400).json({ error: "bad_request" });
  try {
    const results = {};
    await Promise.all(menus.map(async menu => {
      const q = keyword(menu);
      if (!q) { results[menu] = { count: -1, nearest: null }; return; }   // -1 = 확인 안 함(항상 후보)
      const d = await kakao("/v2/local/search/keyword.json", {
        query: q, x: lng, y: lat, radius, category_group_code: "FD6", sort: "distance", size: 1
      });
      const p = d.documents && d.documents[0];
      results[menu] = {
        count: d.meta ? d.meta.total_count : 0,
        nearest: p ? { name: p.place_name, distance: Number(p.distance), url: p.place_url, lat: Number(p.y), lng: Number(p.x) } : null
      };
    }));
    res.setHeader("Cache-Control", "s-maxage=3600");
    res.json({ radius, results });
  } catch (e) { fail(res, e); }
};
module.exports.keyword = keyword;
